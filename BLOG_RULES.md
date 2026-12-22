# TypeFlow Blog Rules

These rules apply to every post in `content/blog/`. Read this file, `keywords.md`, and existing posts before writing.

## Content rules

1. One post targets one unused keyword from `keywords.md`. Never repeat a topic or keyword.
2. Answer the search question in the first two sentences.
3. Use the keyword naturally in the title, H1, slug, description, and intro. No keyword stuffing.
4. Use short sentences and simple English. No filler. Length depends on the topic, not a word count.
5. Include something useful: a practice plan, table, example, or exercise on TypeFlow.
6. Never invent statistics, job requirements, or experiences. Cite official sources for job requirements. If you cannot verify one, leave it out and tell the site owner.
7. Add 2-3 internal links.

## Post format

- Save each post as `content/blog/<slug>.md`.
- Required frontmatter: `title`, `description`, `slug`, `date`, `keyword`.
- Optional frontmatter: `updated`, `tags`, `ctaLabel`, `ctaHref`, `ctaTitle`, `ctaText`.
- The post title is the page H1. Do not use `#` or a raw `<h1>` in the Markdown body.
- Keep `title` to 70 characters or fewer, `description` to 170 characters or fewer, and `date` in `YYYY-MM-DD` format.
- Use a lowercase, hyphenated `slug` (for example: `40-wpm-typing-test-practice`).
- Every post must have a unique title, description, slug, and keyword. The build fails if two posts repeat any of them.
- The target keyword must appear in the title, description, slug, and intro paragraph. The build fails if it is missing.
- The CTA button should point to the most relevant TypeFlow typing test or lesson. Default: `/typing-test`.
- Use 2-3 unique internal links in total, including the CTA button. The build fails if the count is outside 2-3.

## Publishing workflow

1. Pick the next unused keyword (`[ ]`) that no existing post targets.
2. Write the post and add it to `content/blog/`.
3. Keep the keyword `[ ]` while the post is a draft, and add it under "Drafts awaiting publish" in `keywords.md` so it is not reused.
4. Run `npm run build` and fix any errors.
5. Show the draft and any facts the owner should check.
6. Only after the owner replies "publish", mark the keyword `[x]` in `keywords.md`, remove it from the drafts list, then commit and push to `main`.

## How the blog is built

- `scripts/blog/` reads the Markdown files and generates static HTML at `/blog` and `/blog/<slug>` during `npm run build`.
- The generated pages contain the full article HTML without requiring JavaScript.
- The build validates the keyword rules, unique fields, and internal link count. Fix the reported file if the build stops.
- `sitemap.xml` and `robots.txt` are generated from the same posts and the site URL in `src/config/site.js`.
- Do not edit files in `dist/` by hand.
