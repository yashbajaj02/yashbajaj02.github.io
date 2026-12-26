# GitHub Pages deployment

This portfolio is a static site. It does not need Python or a database when deployed.

## 1. Create the repository

Create a GitHub repository for the site. A repository named `yashbajaj02.github.io` publishes at the root of that address. A different repository can publish through a custom domain after the DNS step below.

From this folder:

```bash
git init
git add .
git commit -m "Prepare portfolio for GitHub Pages"
git branch -M main
git remote add origin https://github.com/yashbajaj02/REPOSITORY-NAME.git
git push -u origin main
```

The workflow in `.github/workflows/deploy-pages.yml` deploys every push to `main`.

## 2. Enable Pages

In GitHub, open the repository settings, choose **Pages**, set **Source** to **GitHub Actions**, then wait for the workflow to finish under the **Actions** tab.

## 3. Connect the `.me` domain

Use the exact domain you purchased. In repository settings under **Pages**, enter it as the custom domain. GitHub will show the DNS records it expects.

For a root domain such as `example.me`, the usual records are GitHub's current Pages A records. For `www.example.me`, use the CNAME target GitHub shows in the Pages settings. Follow the records displayed for your account because GitHub can change the recommended values.

This project includes a `CNAME` file for `yashbajaj.me`. The workflow includes it in each deployment.

## 4. Verify

After DNS propagates, check the custom domain in Pages settings and enable HTTPS when GitHub makes it available. Test the home page, `/projects.html`, `/resume.html`, and the resume PDF link.

## Updating content

Edit `content.json` for profile and project text. Add images under `public/assets` and set the matching project `image` path. Commit and push to `main` to publish the update.
