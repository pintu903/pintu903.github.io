# Pintu Kumar · Java Backend Engineer

A static portfolio with experience, education, and two project case studies.

## Preview

Open `index.html` in a browser. The checked-in pages work without a server or JavaScript.

## Update

Edit `content/portfolio.json` to update profile details, the timeline, skills, and case studies. The résumé button opens the Google Drive link in `profile.resume.url`. The direct PDF URL uses the file in `profile.resume.file`.

With Node.js 22 or newer, regenerate and check the pages:

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

Include the content and regenerated pages in the same commit. The GitHub Pages workflow checks those pages and builds a clean `_site` artifact containing the public HTML and its referenced assets.
