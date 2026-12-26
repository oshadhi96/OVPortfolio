# Publishing to GitHub Pages

The site is static and served from the repository root — `index.html` is
already there, so Pages needs no build step.

## 1 · DNS — and the thing that trips people up

`ux-oshi.me` is an **apex** domain (no `www.`), and the DNS spec does not
allow a CNAME record on an apex. So despite the name, the `CNAME` *file* in
this repo is not a DNS CNAME record — it only tells GitHub which custom
domain to answer for. The apex itself needs **A records**.

At your registrar, for `ux-oshi.me`:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Optionally the IPv6 equivalents, so the site answers on v6 too:

| Type | Name | Value |
|---|---|---|
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

A real CNAME record *is* correct for the `www` subdomain, which GitHub will
then redirect to the apex:

| Type | Name | Value |
|---|---|---|
| CNAME | `www` | `oshadhi96.github.io` |

Some registrars offer ALIAS/ANAME at the apex. Either works; A records are
the documented path.

## 2 · Push and switch Pages on

```bash
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin git@github.com:oshadhi96/<repo>.git
git push -u origin main
```

Then **Settings → Pages**: source `Deploy from a branch`, branch `main`,
folder `/ (root)`. The custom domain fills itself in from the `CNAME` file.

Wait for the DNS check to pass, then tick **Enforce HTTPS**. The certificate
is issued by GitHub and can take up to an hour after DNS propagates; until
then the site is reachable but the padlock may not appear.

## 3 · Files that exist only for Pages

| File | Why |
|---|---|
| `CNAME` | tells Pages the custom domain. Do not delete — Pages rewrites it from the UI, and losing it reverts the site to `*.github.io` |
| `.nojekyll` | Pages runs Jekyll by default; this skips it. Nothing here is a Jekyll site, and Jekyll silently drops paths starting with `_` |
| `.gitignore` | keeps `.DS_Store` out of the repo |

## 4 · Once it is live

- Submit `https://ux-oshi.me/sitemap.xml` in Google Search Console. The
  canonical tags and structured data do nothing until Google crawls them.
- Check GA4 Realtime registers a visit — it will not fire from `localhost`
  if the property has a domain filter.
- The Supabase schema lives at `../oshi-home-supabase/kv_store.sql`, outside
  this repo on purpose: GitHub Pages publishes every file in the branch, and
  keeping it out is simpler than trying to exclude it. Run it from there in
  the Supabase SQL editor.
