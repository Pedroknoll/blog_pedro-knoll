---
title: "Why this blog exists"

description: "Study notes on machine learning, with notebooks that run in your browser and interactive charts."

coverAlt: "Black background with text"

sourceHash: "adc109cf2838f5e6a0467a86e38afffa8be41f820b7e5986e40312131a4a5bb7"
---

This blog is my study notebook, kept in public. I write about machine learning the way I wish I'd learned it: with the text, the code and the result in the same place.

## Why write

Explaining an idea in writing is the most honest test I know for whether I've understood it. When a paragraph doesn't hold together, what's missing is almost always in my understanding, not in the text. Publishing makes me see it through. When the math is a square, I write $x_i^2$.

## How it differs from a regular notebook

Some posts will come with marimo notebooks that run in your browser. Python runs right there, via WebAssembly, with nothing to install and no server. You can move a control and watch the result change, instead of just reading about it.

Others will have interactive charts. The chart arrives already drawn on the page; the interactivity only loads when it scrolls into view.

When an example depends on heavy training, on a GPU, the training runs ahead of time on my machine, and the post comes with the results ready. The light parts stay interactive.

## What to expect

- Long, unhurried posts, instead of lots of short ones.
- Code that runs, with pinned dependency versions.
- Corrections made in the open, in the blog's own repository.
  If you want to see how all of this is put together under the hood, the post "How the blog is built" walks through the architecture.
