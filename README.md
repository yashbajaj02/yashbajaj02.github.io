# Yash Bajaj portfolio

A static portfolio with a featured work section, full project catalog, and a viewable and downloadable resume.

## Run locally

From this directory, run `python3 -m http.server 8000`, then open http://localhost:8000.

- Home: `/`
- All projects: `/projects.html`
- Resume: `/resume.html`
- Resume PDF: `/public/assets/Yash-Bajaj-Resume.pdf`

## Update projects

Edit the `projects` array in `content.json`. Each project has a unique `id`, name, description, category, status, technology list, and optional live and repository links. Set `featured` to `true` to make an eligible project appear on Home. In-progress projects appear only in the full catalog. Add screenshots under `public/assets/` and set the project's `image` path.

The complete catalog reads `content.json` and needs no database or login. Edit the same file for profile text, experience, education, and skills.

## Resume

`resume.html` is the viewable resume. The downloadable PDF is at `public/assets/Yash-Bajaj-Resume.pdf`. Keep both in sync after content changes.

## Deploy

Push the folder to GitHub and use the included Pages workflow. Read [DEPLOYMENT.md](DEPLOYMENT.md) for repository setup, Pages settings, and `yashbajaj.me` DNS steps.
