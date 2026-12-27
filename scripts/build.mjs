import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const { siteUrl, profile, projects, experience, skills, education } =
  JSON.parse(await readFile(resolve(root, "content/portfolio.json"), "utf8"));
const check = process.argv[2] === "--check";
const output = resolve(root, check ? "." : process.argv[2] ?? ".");

const esc = (value) => String(value).replace(/[&<>"']/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]
);

const dateFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

function dateRange({ start, end, expected }) {
  for (const value of [start, end].filter(Boolean)) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new Error("Invalid date: " + value);
  }
  if (!start || (end && end < start) || (expected && !end)) {
    throw new Error("Invalid timeline: " + start + " to " + end);
  }
  const time = (value) => `<time datetime="${value}">${dateFormat.format(new Date(value + "-01T00:00:00Z"))}</time>`;
  return `${time(start)} <span aria-hidden="true">–</span><span class="sr-only"> to </span> ${end ? time(end) : "Present"}${expected ? " (expected)" : ""}`;
}

function tags(items) {
  return `<ul class="tags" role="list">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

function layout({ title, description, route = "", image, body }) {
  const assetPrefix = route ? "../" : "";
  const home = route ? "../index.html" : "";
  const url = siteUrl + "/" + route;
  const photo = esc(siteUrl + "/" + image);
  return `<!doctype html>
<!-- Generated from content/portfolio.json by scripts/build.mjs. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0f14">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(profile.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${photo}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="${assetPrefix}style.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${home}#pintu"><span class="brand-mark" aria-hidden="true">PK</span>${esc(profile.name)}</a>
      <nav aria-label="Primary">
        <ul class="nav-list" role="list">
          <li><a href="${home}#projects">Work</a></li>
          <li><a href="${home}#experience">Experience</a></li>
          <li><a href="${home}#education">Education</a></li>
          <li><a href="#footer">Contact</a></li>
        </ul>
      </nav>
    </div>
  </header>
  ${body}
  <footer class="site-footer" id="footer">
    <div class="shell footer-inner">
      <div>
        <h2>Get in touch</h2>
        <p>${esc(profile.name)} <span aria-hidden="true">·</span> ${esc(profile.role)}</p>
      </div>
      <div class="contact-links">
        <a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
        <a href="tel:${esc(profile.phone.replace(/\s/g, ""))}">${esc(profile.phone)}</a>
        <a href="${esc(profile.github)}">GitHub <span aria-hidden="true">↗</span></a>
        <a href="${esc(profile.linkedin)}">LinkedIn <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function renderHomepage() {
  const cards = projects.map((project) => `
        <article class="project-card">
          <img class="project-image" src="${esc(project.image)}" alt="${esc(project.imageAlt)}" width="1200" height="800" loading="lazy">
          <div class="project-copy">
            <p class="section-label">${esc(project.category)}</p>
            <h3>${esc(project.title)}</h3>
            <p>${esc(project.description)}</p>
            ${tags(project.tags)}
            <a class="text-link" href="projects/${project.slug}.html">Read case study <span class="sr-only">for ${esc(project.title)}</span> <span aria-hidden="true">↗</span></a>
          </div>
        </article>`).join("");

  const roles = experience.map((role) => `
        <article class="role-row">
          <div class="role-meta">
            <p class="date">${dateRange(role)}</p>
            <p>${esc(role.location)}</p>
          </div>
          <div class="role-copy">
            <h3>${esc(role.company)}</h3>
            <p class="role-title">${esc(role.role)}</p>
            <ul class="highlights">${role.highlights.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>
        </article>`).join("");

  const groups = skills.map((group) => `
        <article><h3>${esc(group.title)}</h3>${tags(group.items)}</article>`).join("");

  const schools = education.map((school) => `
        <article class="education-card">
          <p class="date">${dateRange(school)}</p>
          <h3>${esc(school.program)}</h3>
          <p>${esc(school.institution)}</p>
          <p class="location">${esc(school.location)}</p>
        </article>`).join("");

  return layout({
    title: profile.name + " · " + profile.role,
    description: profile.summary,
    image: projects[0].image,
    body: `<main id="main" tabindex="-1">
    <section id="pintu" class="hero shell" aria-labelledby="intro-title">
      <div class="hero-copy">
        <p class="section-label hero-role">${esc(profile.role)}</p>
        <h1 id="intro-title">${esc(profile.name)}</h1>
        <p class="hero-summary">${esc(profile.summary)}</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#projects">View selected work <span aria-hidden="true">↓</span></a>
          <a class="button button-secondary" href="${esc(profile.resume.url)}" target="_blank" rel="noopener noreferrer">Download résumé <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>
        </div>
        <p class="location hero-location">${esc(profile.location)}</p>
      </div>
    </section>
    <section class="section shell" id="projects" aria-labelledby="work-title">
      <div class="section-heading"><h2 id="work-title">Selected work</h2></div>
      <div class="project-grid">${cards}
      </div>
    </section>
    <section class="section shell" id="experience" aria-labelledby="experience-title">
      <div class="section-heading"><h2 id="experience-title">Experience</h2></div>
      <div class="timeline">${roles}
      </div>
    </section>
    <section class="section shell" id="skills" aria-labelledby="skills-title">
      <div class="section-heading"><h2 id="skills-title">Technical skills</h2></div>
      <div class="skill-grid">${groups}
      </div>
    </section>
    <section class="section shell education" id="education" aria-labelledby="education-title">
      <div class="section-heading"><h2 id="education-title">Education</h2></div>
      <div class="education-grid">${schools}
      </div>
    </section>
  </main>`
  });
}

function renderProject(project, next) {
  const sections = project.sections.map(({ title, body }) =>
    `<section><h2>${esc(title)}</h2><p>${esc(body)}</p></section>`
  ).join("\n        ");
  const flow = project.flow.map((step) => `<li>${esc(step)}</li>`).join("");
  const nextLink = next ? `<a class="text-link" href="${next.slug}.html">${esc(next.title)} <span aria-hidden="true">↗</span></a>` : "";
  return layout({
    title: project.title + " · " + profile.name,
    description: project.description,
    route: "projects/" + project.slug + ".html",
    image: project.image,
    body: `<main id="main" class="shell case-page" tabindex="-1">
    <a class="text-link back-link" href="../index.html#projects"><span aria-hidden="true">←</span> Selected work</a>
    <article>
      <header class="case-heading">
        <div>
          <p class="section-label">${esc(project.category)}</p>
          <h1>${esc(project.title)}</h1>
          <p class="hero-summary">${esc(project.description)}</p>
          ${tags(project.tags)}
        </div>
        <img class="case-image" src="../${esc(project.image)}" alt="${esc(project.imageAlt)}" width="1200" height="800" fetchpriority="high">
      </header>
      <div class="case-content">
        <div class="case-sections">${sections}</div>
        <aside class="flow" aria-labelledby="flow-title">
          <h2 id="flow-title">Processing flow</h2>
          <ol>${flow}</ol>
        </aside>
      </div>
    </article>
    <nav class="case-nav" aria-label="More work">
      <a class="text-link" href="../index.html#projects"><span aria-hidden="true">←</span> All selected work</a>
      ${nextLink}
    </nav>
  </main>`
  });
}

const slugs = new Set();
for (const { slug } of projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error("Invalid or duplicate project slug: " + slug);
  }
  slugs.add(slug);
}

const pages = new Map([["index.html", renderHomepage()]]);
for (const [index, project] of projects.entries()) {
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;
  pages.set("projects/" + project.slug + ".html", renderProject(project, next));
}

const entries = [...pages.keys()].map((page) =>
  `  <url><loc>${esc(siteUrl)}/${page === "index.html" ? "" : page}</loc></url>`
).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

const assets = new Set(["style.css", profile.resume.file, ...projects.map(({ image }) => image)]);
for (const asset of assets) await readFile(resolve(root, asset));

for (const [page, html] of pages) {
  for (const [, attribute] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^[a-z]+:/i.test(attribute)) continue;
    const [target, anchor] = attribute.split("#");
    const file = target ? posix.join(posix.dirname(page), target) : page;
    const destination = pages.get(file);
    if (destination === undefined && !assets.has(file)) {
      throw new Error(page + " links to missing file " + attribute);
    }
    if (anchor && !destination?.includes('id="' + anchor + '"')) {
      throw new Error(page + " links to missing section " + attribute);
    }
  }
}

const generated = new Map([
  ...pages,
  ["sitemap.xml", sitemap],
  ["robots.txt", "User-agent: *\nAllow: /\nSitemap: " + siteUrl + "/sitemap.xml\n"]
]);

for (const [file, body] of generated) {
  const destination = resolve(output, file);
  if (check) {
    const existing = (await readFile(destination, "utf8")).replace(/\r\n/g, "\n");
    if (existing !== body) throw new Error("Regenerate " + file + " with node scripts/build.mjs");
  } else {
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, body);
  }
}

if (!check && output !== resolve(root)) {
  for (const file of assets) {
    const destination = resolve(output, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(resolve(root, file), destination);
  }
}
console.log((check ? "Checked " : "Built ") + pages.size + " pages and " + assets.size + " assets.");
