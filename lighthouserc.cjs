const fs = require("fs");
const path = require("path");

const {
  lighthouseSample,
  postTraits,
} = require("./scripts/lib/lighthouse-sample.ts");
const {
  missingPosts,
  publishedPostSlugs,
} = require("./scripts/lib/lighthouse-guard.ts");

const assertions = {
  "largest-contentful-paint": [
    "error",
    { maxNumericValue: 2000, aggregationMethod: "median" },
  ],
  "cumulative-layout-shift": [
    "error",
    { maxNumericValue: 0.05, aggregationMethod: "median" },
  ],
  "categories:performance": [
    "error",
    { minScore: 0.95, aggregationMethod: "median" },
  ],
  "categories:accessibility": [
    "error",
    { minScore: 0.95, aggregationMethod: "median" },
  ],
  "categories:best-practices": [
    "error",
    { minScore: 0.95, aggregationMethod: "median" },
  ],
  "categories:seo": ["error", { minScore: 0.95, aggregationMethod: "median" }],
};

function collectDir(distName) {
  if (path.isAbsolute(distName) || distName.startsWith(".")) return distName;
  return `./${distName}`;
}

function postSlugs(distDir) {
  const blogDir = path.join(distDir, "blog");
  if (!fs.existsSync(blogDir)) return [];
  return fs
    .readdirSync(blogDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        fs.existsSync(path.join(blogDir, entry.name, "index.html")),
    )
    .map((entry) => entry.name)
    .sort();
}

// Os dois idiomas (RNF-01, T-189): cada post medido em pt-BR e, quando tem
// tradução no dist/, também em /en/blog/.
function postUrls(distDir, slugs) {
  const english = new Set(postSlugs(path.join(distDir, "en")));
  return [
    ...slugs.map((slug) => `http://localhost/blog/${slug}/`),
    ...slugs
      .filter((slug) => english.has(slug))
      .map((slug) => `http://localhost/en/blog/${slug}/`),
  ];
}

const HOMES = ["http://localhost/", "http://localhost/en/"];

function sampledSlugs(distDir, slugs) {
  const sample = lighthouseSample(
    slugs.map((slug) => ({
      slug,
      traits: postTraits(
        fs.readFileSync(path.join(distDir, "blog", slug, "index.html"), "utf8"),
      ),
    })),
  );
  console.log("Amostra do Lighthouse (T-137):");
  for (const { slug, reasons } of sample) {
    console.log(`  ${slug}: ${reasons.join(", ")}`);
  }
  return sample.map(({ slug }) => slug).sort();
}

function configFor(staticDistDir, urls, outputDir) {
  return {
    ci: {
      collect: {
        staticDistDir,
        url: urls,
        numberOfRuns: 5,
      },
      assert: { assertions },
      upload: {
        target: "filesystem",
        outputDir,
      },
    },
  };
}

const scope = process.env.LIGHTHOUSE_SCOPE;

if (scope === undefined) {
  const distDir = path.join(__dirname, "dist");

  if (!fs.existsSync(path.join(distDir, "index.html"))) {
    throw new Error(
      "O Lighthouse precisa de dist/index.html. Rode o build de produção antes.",
    );
  }

  const slugs = postSlugs(distDir);

  // T-198: todo post publicado do disco precisa estar no dist/; sem nenhum
  // publicado, o Lighthouse mede só as homes.
  const missing = missingPosts(
    publishedPostSlugs(path.join(__dirname, "src/content/posts")),
    slugs,
  );
  if (missing.length > 0) {
    throw new Error(
      `O Lighthouse não achou em dist/blog/ estes posts publicados: ${missing.join(", ")}. Rode o build de produção antes.`,
    );
  }

  // T-86: no modo posts, só as homes e os posts tocados que estão no dist/.
  // T-137: no sample (sem a variável ou vazia), as homes e a amostra por
  // traço; no all, que só o workflow semanal usa, as homes e todos os posts.
  // A amostra sai do HTML em pt-BR e é medida nos dois idiomas: até 10 URLs.
  const mode = process.env.LIGHTHOUSE_MODE || "sample";
  let measured;
  if (mode === "all") {
    measured = slugs;
  } else if (mode === "sample") {
    measured = sampledSlugs(distDir, slugs);
  } else if (mode === "posts") {
    const touched = new Set(
      (process.env.LIGHTHOUSE_POSTS ?? "").split(/\s+/).filter(Boolean),
    );
    measured = slugs.filter((slug) => touched.has(slug));
  } else {
    throw new Error(
      `LIGHTHOUSE_MODE=${mode} não é um modo do Lighthouse. Os modos são sample, posts e all.`,
    );
  }

  module.exports = configFor(
    "./dist",
    [...HOMES, ...postUrls(distDir, measured)],
    "./lhci-report",
  );
} else if (scope === "fixtures") {
  const distName = process.env.LIGHTHOUSE_DIST ?? "dist";
  const distDir = path.resolve(distName);
  const slugs = postSlugs(distDir).filter((slug) =>
    slug.startsWith("fixture-"),
  );

  if (slugs.length === 0) {
    throw new Error(
      `O Lighthouse de fixtures precisa de ao menos um post em ${distName}/blog/fixture-*/. Não há autodescoberta.`,
    );
  }

  module.exports = configFor(
    collectDir(distName),
    postUrls(distDir, slugs),
    "./lhci-report/fixtures",
  );
} else {
  throw new Error(
    `LIGHTHOUSE_SCOPE=${scope} não é um escopo do Lighthouse. O escopo conhecido é fixtures.`,
  );
}
