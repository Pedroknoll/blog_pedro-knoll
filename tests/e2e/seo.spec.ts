import { expect, test, type Page } from "@playwright/test";

import { diskPosts, tagsOf } from "./disk-posts";
import { fixtureMd, fixtureMdx } from "./fixtures";
import { englishPosts, isPostPath, publishedPosts } from "./published-posts";
import { authorName, homeTitle, titled } from "./site-literals";

function normalize(text: string | null) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

async function visit(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
}

// Toda página do site: a home, os posts, as tags (lidas do disco) e as listas.
async function discover(page: Page) {
  const posts = await publishedPosts(page);
  const tags = tagsOf(diskPosts()).map((tag) => `/tags/${tag}/`);
  expect(tags.length).toBeGreaterThan(0);
  const lists = [
    "/comece-aqui/",
    "/blog/",
    "/artigos/",
    "/prototipos/",
    "/mais-votados/",
  ];
  const paths = ["/", ...posts.map((post) => post.href), ...tags, ...lists];
  return { posts, paths };
}

async function canonicalHref(page: Page) {
  const link = page.locator('link[rel="canonical"]');
  await expect(link).toHaveCount(1);
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();
  return href as string;
}

function sharedOrigin(href: string, origin: string) {
  const url = new URL(href);
  expect(url.origin).toBe(origin);
  expect(url.hostname).not.toBe("localhost");
  expect(url.hostname).not.toBe("127.0.0.1");
  return url;
}

async function metaContent(page: Page, property: string) {
  const meta = page.locator(`meta[property="${property}"]`);
  await expect(meta).toHaveCount(1);
  const content = await meta.getAttribute("content");
  expect(content).toBeTruthy();
  return content as string;
}

type Feed = {
  parserError: boolean;
  channelLink: string;
  language: string;
  items: { link: string; guid: string }[];
  atomSelf: string[];
};

async function readFeed(page: Page, source: string): Promise<Feed> {
  return page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const channel = doc.querySelector("channel");
    let channelLink = "";
    let language = "";
    if (channel) {
      for (const child of channel.children) {
        if (child.localName === "link" && child.namespaceURI === null) {
          channelLink = child.textContent ?? "";
        }
        if (child.localName === "language" && child.namespaceURI === null) {
          language = child.textContent ?? "";
        }
      }
    }
    const items = [...doc.querySelectorAll("item")].map((item) => {
      let link = "";
      let guid = "";
      for (const child of item.children) {
        if (child.localName === "link" && child.namespaceURI === null) {
          link = child.textContent ?? "";
        }
        if (child.localName === "guid") guid = child.textContent ?? "";
      }
      return { link, guid };
    });
    const atomSelf = [
      ...doc.getElementsByTagNameNS("http://www.w3.org/2005/Atom", "link"),
    ]
      .filter((element) => element.getAttribute("rel") === "self")
      .map((element) => element.getAttribute("href") ?? "");
    return {
      parserError: doc.querySelector("parsererror") !== null,
      channelLink,
      language,
      items,
      atomSelf,
    };
  }, source);
}

async function locsOf(page: Page, source: string) {
  return page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    return [...doc.getElementsByTagName("loc")].map((element) =>
      (element.textContent ?? "").trim(),
    );
  }, source);
}

async function expectTitle(page: Page, path: string) {
  if (path === "/") {
    await expect(page).toHaveTitle(homeTitle);
    return;
  }
  await expect(page.locator("h1"), path).toHaveCount(1);
  const heading = normalize(await page.locator("h1").innerText());
  await expect(page).toHaveTitle(titled(heading));
}

async function expectCanonical(page: Page, path: string, origin: string) {
  const href = await canonicalHref(page);
  const url = sharedOrigin(href, origin);
  expect(url.pathname).toBe(path);
  expect(url.pathname.endsWith("/")).toBe(true);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    href,
  );
}

// RSS e sitemap no head (RF-10).
async function expectFeedLinks(page: Page, origin: string) {
  const alternate = page.locator(
    'link[rel="alternate"][type="application/rss+xml"]',
  );
  await expect(alternate).toHaveCount(1);
  const href = await alternate.getAttribute("href");
  expect(sharedOrigin(href ?? "", origin).pathname).toBe("/rss.xml");
  await expect(page.locator('link[rel="sitemap"]')).toHaveAttribute(
    "href",
    "/sitemap-index.xml",
  );
}

async function expectOpenGraph(page: Page, isPost: boolean) {
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    isPost ? "article" : "website",
  );
  await metaContent(page, "og:title");
  await metaContent(page, "og:description");
  await metaContent(page, "og:site_name");
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
    "content",
    "pt_BR",
  );
  if (!isPost) {
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  }
}

// O X lê título, descrição e imagem do og:; o tipo de cartão não tem
// equivalente no Open Graph.
async function expectTwitter(page: Page, path: string, isPost: boolean) {
  const card = page.locator('meta[name="twitter:card"]');
  await expect(card, path).toHaveAttribute(
    "content",
    isPost ? "summary_large_image" : "summary",
  );
  const imageAlt = page.locator('meta[name="twitter:image:alt"]');
  if (isPost) {
    await expect(imageAlt).toHaveAttribute(
      "content",
      await metaContent(page, "og:image:alt"),
    );
  } else {
    await expect(imageAlt).toHaveCount(0);
  }
  for (const name of [
    "twitter:title",
    "twitter:description",
    "twitter:image",
  ]) {
    await expect(
      page.locator(`meta[name="${name}"], meta[property="${name}"]`),
      `${path} ${name}`,
    ).toHaveCount(0);
  }
}

type PostData = {
  "@type"?: string;
  headline?: string;
  url?: string;
  datePublished?: string;
  author?: { name?: string };
  dateModified?: string;
  image?: string[];
};

// JSON-LD (E4) e a imagem do Open Graph do post (E3): a capa ou a ficha
// gerada (RF-16).
async function expectPostData(page: Page): Promise<PostData> {
  const script = page.locator('script[type="application/ld+json"]');
  await expect(script).toHaveCount(1);
  const data = JSON.parse((await script.textContent()) ?? "") as PostData;
  expect(data["@type"]).toBe("BlogPosting");
  expect(data.headline).toBe(normalize(await page.locator("h1").innerText()));
  expect(data.url).toBe(await canonicalHref(page));
  const datetime = await page
    .getByRole("article")
    .locator("time")
    .first()
    .getAttribute("datetime");
  expect(String(data.datePublished).slice(0, 10)).toBe(
    String(datetime).slice(0, 10),
  );
  expect(data.author?.name).toBe(authorName);
  await expect(
    page.locator('meta[property="article:published_time"]'),
  ).toHaveAttribute("content", data.datePublished ?? "");

  expect(data.image).toHaveLength(1);
  const imageUrl = data.image?.[0] ?? "";
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    imageUrl,
  );
  expect((await metaContent(page, "og:image:alt")).length).toBeGreaterThan(0);
  for (const property of ["og:image:width", "og:image:height"]) {
    expect(await metaContent(page, property)).toMatch(/^\d+$/);
  }
  const image = await page.request.get(new URL(imageUrl).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"] ?? "").toContain("image/");
  return data;
}

// E1 title, E2 canonical, E3 Open Graph, E4 JSON-LD, E6 RSS e sitemap no head
// e E11 cartão do X, numa abertura por página.
test("E1-E4, E6, E11 o head de cada página [RF-10, RF-12]", async ({
  page,
}) => {
  const { paths } = await discover(page);
  await visit(page, "/");
  const origin = new URL(await canonicalHref(page)).origin;
  const modified = { with: 0, without: 0 };

  for (const path of paths) {
    await test.step(path, async () => {
      await visit(page, path);
      const isPost = isPostPath(path);
      await expect(page.locator("main")).toHaveCount(1);
      await expectTitle(page, path);
      await expectCanonical(page, path, origin);
      await expectFeedLinks(page, origin);
      await expectOpenGraph(page, isPost);
      await expectTwitter(page, path, isPost);
      const script = page.locator('script[type="application/ld+json"]');
      if (!isPost) {
        await expect(script).toHaveCount(0);
        return;
      }
      const data = await expectPostData(page);
      if ("dateModified" in data) modified.with += 1;
      else modified.without += 1;
    });
  }

  expect(modified.with).toBeGreaterThan(0);
  expect(modified.without).toBeGreaterThan(0);
});

// Largura e altura do PNG, lidas do IHDR (bytes 16 a 23).
function pngSize(body: Buffer) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  expect([...body.subarray(0, 8)]).toEqual(signature);
  return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) };
}

test("E9 imagem OG gerada sem capa [RF-16]", async ({ page }) => {
  await visit(page, fixtureMdx.href);
  const ogUrl = await metaContent(page, "og:image");
  const url = sharedOrigin(ogUrl, new URL(await canonicalHref(page)).origin);
  expect(url.pathname).toBe(`${fixtureMdx.href}og.png`);
  expect(await metaContent(page, "og:image:width")).toBe("1200");
  expect(await metaContent(page, "og:image:height")).toBe("630");
  expect(await metaContent(page, "og:image:alt")).toBe(fixtureMdx.title);

  const script = page.locator('script[type="application/ld+json"]');
  const data = JSON.parse((await script.textContent()) ?? "") as {
    image?: string[];
  };
  expect(data.image).toEqual([ogUrl]);

  const response = await page.request.get(url.pathname);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"] ?? "").toContain("image/png");
  expect(pngSize(await response.body())).toEqual({ width: 1200, height: 630 });
});

test("E10 com capa, a capa ganha [RF-16]", async ({ page }) => {
  await visit(page, fixtureMd.href);
  const ogUrl = await metaContent(page, "og:image");
  expect(new URL(ogUrl).pathname).not.toBe(`${fixtureMd.href}og.png`);
  expect(new URL(ogUrl).pathname).toMatch(/^\/_astro\/.+\.jpe?g$/);

  const response = await page.request.get(`${fixtureMd.href}og.png`);
  expect(response.status()).toBe(404);
});

test("E5 RSS [RF-10]", async ({ page }) => {
  const response = await page.request.get("/rss.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"] ?? "").toContain("xml");

  const { posts } = await discover(page);
  await visit(page, "/");
  const homeCanonical = await canonicalHref(page);

  const feed = await readFeed(page, await response.text());
  expect(feed.parserError).toBe(false);
  expect(feed.items).toHaveLength(posts.length);
  expect(feed.channelLink).toBe(homeCanonical);
  expect(feed.language).toBe("pt-br");
  expect(feed.atomSelf.some((href) => href.endsWith("/rss.xml"))).toBe(true);

  // O link de cada item é o canonical do post: a origem do site mais o
  // caminho, que o teste do head confere página a página.
  const origin = new URL(homeCanonical).origin;
  for (const item of feed.items) {
    expect(item.guid).toBe(item.link);
  }
  expect(feed.items.map((item) => item.link).sort()).toEqual(
    posts.map((post) => `${origin}${post.href}`).sort(),
  );
});

test("E7 sitemap [RF-10]", async ({ page }) => {
  const index = await page.request.get("/sitemap-index.xml");
  expect(index.status()).toBe(200);

  const { paths } = await discover(page);
  await visit(page, "/");
  const origin = new URL(await canonicalHref(page)).origin;
  const indexLocs = await locsOf(page, await index.text());
  expect(indexLocs.length).toBeGreaterThan(0);

  const found = new Set<string>();
  for (const loc of indexLocs) {
    const indexUrl = sharedOrigin(loc, origin);
    const child = await page.request.get(indexUrl.pathname);
    expect(child.status()).toBe(200);
    for (const childLoc of await locsOf(page, await child.text())) {
      found.add(sharedOrigin(childLoc, origin).pathname);
    }
  }

  // Em pt-BR, as mesmas páginas do teste do head, que abre cada uma e confere
  // o canonical.
  const ptBr = [...found].filter((pathname) => !pathname.startsWith("/en/"));
  expect(ptBr.sort()).toEqual([...paths].sort());

  // Os dois idiomas (RF-10, T-189): o /en/, as listas e cada post traduzido,
  // e toda URL em inglês abre. Os alternativos de cada URL são da T-190.
  const english = [...found].filter((pathname) => pathname.startsWith("/en/"));
  expect(english).toEqual(
    expect.arrayContaining([
      "/en/",
      "/en/blog/",
      "/en/most-voted/",
      "/en/start-here/",
      ...(await englishPosts(page)),
    ]),
  );
  expect(english).not.toContain("/en/404/");
  for (const pathname of english) {
    const response = await page.request.get(pathname);
    expect(response.status(), pathname).toBe(200);
  }
});

test("E8 robots.txt [RF-10]", async ({ page }) => {
  const response = await page.request.get("/robots.txt");
  expect(response.status()).toBe(200);
  await visit(page, "/");
  const origin = new URL(await canonicalHref(page)).origin;
  const lines = (await response.text())
    .split(/\r?\n/)
    .filter((line) => line.startsWith("Sitemap:"));
  expect(lines).toEqual([`Sitemap: ${origin}/sitemap-index.xml`]);
});
