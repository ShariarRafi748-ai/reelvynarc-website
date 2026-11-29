# ReelvynARC.tech — GitHub, Custom Domain & Launch Guide

This guide covers publishing the standalone `reelvynarc-website` repository on GitHub (`main` branch), enabling GitHub Pages, connecting `ReelvynARC.tech`, activating the Windows `.exe` download and social links, and configuring Google Search Console.

> **Important:** Keep this website repository separate from the Reelvyn ARC Windows desktop application (`D:\ReelvynARC`). Never commit API keys, tokens, credentials, or desktop application internals here.

---

## 1. Local Website Folder

Path: `C:\Users\WALTON\.gemini\antigravity\scratch\reelvynarc-website\`

Included files:
- `index.html` — Complete landing page, SEO metadata, Open Graph/Twitter cards, and JSON-LD structured data
- `styles.css` — Responsive dark-purple neon stylesheet (desktop, tablet, mobile)
- `script.js` — Vanilla JS for sticky header, mobile menu, scroll reveal, and disabled-link guards
- `CNAME` — Contains `reelvynarc.tech` for GitHub Pages custom domain binding
- `.nojekyll` — Prevents Jekyll processing so all static files and folders are served verbatim
- `.gitignore` — Excludes OS metadata, editor folders, logs, and secret files
- `README.md` — Repository overview
- `robots.txt` & `sitemap.xml` — Search engine crawl and sitemap directives
- `site.webmanifest` & `favicon.ico` — Browser/PWA manifest and multi-size favicon
- `assets/` — `ra-logo-512.png`, `ra-logo-256.png`, `icon-192.png`, `apple-touch-icon.png`, `favicon-32.png`, `favicon-16.png`, `og-image.png`

---

## 2. Phase 4 — GitHub Repository Setup (`reelvynarc-website`)

Neither `git` nor the GitHub CLI (`gh`) is currently installed on this PC. Choose either method below to publish.

### Option A: Using Git & GitHub CLI (Recommended)
1. Install Git and GitHub CLI in PowerShell:
   ```powershell
   winget install Git.Git GitHub.cli
   ```
   Open a new PowerShell window, then sign in:
   ```powershell
   gh auth login
   ```
2. Initialize the standalone repository on `main` and push:
   ```powershell
   cd C:\Users\WALTON\.gemini\antigravity\scratch\reelvynarc-website
   git init -b main
   git add .
   git commit -m "Initial ReelvynARC.tech official website"
   gh repo create reelvynarc-website --public --source=. --remote=origin --push
   ```

### Option B: Direct Upload via GitHub Web UI
1. Create a new **public** repository named `reelvynarc-website` on GitHub (do **not** initialize with a README or license so it stays empty).
2. Choose **uploading an existing file** and drag all files and the `assets/` folder from `C:\Users\WALTON\.gemini\antigravity\scratch\reelvynarc-website\` into the repository root on branch `main`.
3. Commit directly to `main`.

### Enable GitHub Pages
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment → Source**, select **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. GitHub Pages automatically reads `CNAME` (`reelvynarc.tech`).
   - *Note:* If you want to preview the site at `https://<your-username>.github.io/reelvynarc-website/` **before** pointing your DNS records, temporarily clear the Custom domain field in GitHub Pages settings (otherwise GitHub redirects to `reelvynarc.tech`). Relative asset paths ensure both URLs work cleanly.

---

## 3. Phase 5 — Custom Domain Configuration (`ReelvynARC.tech`)

Add the following DNS records at your domain registrar / DNS provider for `ReelvynARC.tech`:

### A. Root Domain (`A` Records & Optional `AAAA` Records)
| Type | Host / Name | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `185.199.108.153` | Auto / 300 |
| **A** | `@` | `185.199.109.153` | Auto / 300 |
| **A** | `@` | `185.199.110.153` | Auto / 300 |
| **A** | `@` | `185.199.111.153` | Auto / 300 |

Optional IPv6 (`AAAA` records for `@`):
- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

### B. `www` Subdomain (`CNAME` Record)
| Type | Host / Name | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **CNAME** | `www` | `<your-github-username>.github.io.` | Auto / 300 |

*(Remove any conflicting parking/default `A`, `AAAA`, or `CNAME` records on `@` or `www`.)*

### C. DNS Verification & Domain Ownership Protection
1. To verify DNS propagation from Windows PowerShell:
   ```powershell
   Resolve-DnsName reelvynarc.tech -Type A
   Resolve-DnsName www.reelvynarc.tech -Type CNAME
   ```
2. **Recommended (GitHub Domain Verification):** In your GitHub profile **Settings → Pages → Verified domains**, add `reelvynarc.tech` and add the `TXT` record GitHub provides (host `_github-pages-challenge-<your-username>.reelvynarc.tech`) at your DNS provider. This prevents domain takeover if Pages settings ever change.

### D. Enforce HTTPS
1. After DNS propagates, go to repository **Settings → Pages**.
2. Wait for GitHub to finish **DNS check successful** and provision the Let's Encrypt TLS certificate (can take up to an hour after DNS propagation).
3. Check **Enforce HTTPS**.

---

## 4. Activating the Windows Installer Download Button

Currently both **Download for Windows** buttons in `index.html` are safely disabled (`aria-disabled="true" data-pending="true"` with no `href`).

Once you publish `ReelvynARC-Setup-1.0.0-win64.exe` as a release asset on GitHub:
1. Copy the direct `.exe` release asset URL, for example:
   `https://github.com/<owner>/<repo>/releases/download/v1.0.0/ReelvynARC-Setup-1.0.0-win64.exe`
2. In `index.html`, update **both** `<a class="btn btn-primary js-download" ...>` elements (Hero section and `#download` section):
   ```html
   <a class="btn btn-primary js-download" href="https://github.com/<owner>/<repo>/releases/download/v1.0.0/ReelvynARC-Setup-1.0.0-win64.exe">
   ```
   (Remove `role="button"`, `aria-disabled="true"`, `data-pending="true"`, and `title="Official Windows installer release link coming soon"`.)

---

## 5. Activating Social Media Links

Currently all 6 social placeholder links (3 in `#community` and 3 in `<footer>`) are non-clickable (`role="link" aria-disabled="true" data-placeholder="true"` with no `href`).

When your official Facebook, YouTube, and Instagram pages are ready:
1. In `index.html`, add `href="https://..." target="_blank" rel="noopener"` to each link and remove `role="link"`, `aria-disabled="true"`, and `data-placeholder="true"`.
2. Update each `aria-label` in `#community` to remove `(link coming soon)`, and update or remove `<p class="social-note" id="social-note">Official social channels are launching soon.</p>`.

---

## 6. Google Search Console Verification

1. After `https://reelvynarc.tech/` is live over HTTPS, open [Google Search Console](https://search.google.com/search-console).
2. Add property `https://reelvynarc.tech/` (URL prefix) or `reelvynarc.tech` (Domain).
3. Verify ownership using either:
   - **DNS TXT record** provided by Search Console, **or**
   - **HTML tag:** paste `<meta name="google-site-verification" content="..." />` into the placeholder on line 14 of `index.html` and push to `main`.
4. Submit `https://reelvynarc.tech/sitemap.xml` under **Sitemaps**.
5. Use **URL Inspection** on `https://reelvynarc.tech/` and click **Request Indexing**. (Google controls crawling, indexing, and ranking schedules.)
