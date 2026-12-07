# Atelier Portfolio Studio — Static Portfolio & Local-First Admin Dashboard

A complete, responsive personal portfolio website and integrated `/admin` workspace built with **React + TypeScript + Vite + Tailwind CSS**, using **Firebase Authentication (Google Sign-In)** for admin access, **Firebase Storage** for media uploads, **LocalStorage + IndexedDB** for local content persistence, and **Cloudflare Pages** for static hosting.

---

## Architecture & Strict Boundaries

- **Zero Custom Backend**: No Express/Node APIs, no Cloudflare Workers, no SQL/NoSQL database, and no SSR.
- **Firebase Authentication**: Exclusively for `/admin` login via Google Sign-In (`signInWithPopup`).
- **Firebase Storage**: Exclusively for uploading, listing, replacing, and deleting images under `portfolio-media/`.
- **LocalStorage & IndexedDB**:
  - `localStorage` (`atelier_portfolio_v1`) stores live portfolio content, appearance settings, and page builder layouts with instant auto-save.
  - `IndexedDB` (`atelier_portfolio_db`) stores timestamped revision snapshots for one-click restore.

---

## Important Security & Architectural Limitations

1. **Client-Side Email Allowlist Is a UI Gate, Not Server Authorization**
   Checking `user.email === VITE_ADMIN_EMAIL` inside React prevents casual unauthorized access to the `/admin` interface, **but frontend code can always be inspected or bypassed by someone targeting external APIs directly**. Real server-side enforcement happens inside **Firebase Storage Security Rules** (`storage.rules`), which verify the Google-signed ID token (`request.auth.token.email == '...' && request.auth.token.email_verified == true`) on Firebase servers.
2. **Local Browser Persistence Does Not Auto-Publish**
   Changes made in `/admin` exist only in the administrator's browser (`LocalStorage` / `IndexedDB`). Visitors on other devices continue seeing the bundled static snapshot until you export and redeploy.
3. **Static SPA SEO Limitations**
   Because this is a client-rendered Vite SPA without server-side rendering, social link previews (LinkedIn, X, Discord, Slack) and non-JS crawlers read the static `<meta>` and JSON-LD tags inside `index.html`. Update `index.html`, `public/sitemap.xml`, and `public/robots.txt` prior to production builds.

---

## Firebase Setup Instructions

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. **Enable Google Authentication**:
   - Go to **Build → Authentication → Sign-in method**.
   - Enable **Google** provider and set a support email.
   - Under **Settings → Authorized domains**, add your Cloudflare Pages domain (`your-site.pages.dev` and custom domain) plus `localhost`.
3. **Enable Firebase Storage & Deploy Security Rules**:
   - Go to **Build → Storage** and create a Storage bucket.
   - Open the **Rules** tab and paste the contents of `storage.rules` from this repository, replacing `your-admin-email@gmail.com` with your exact Gmail address:
     - Public reads allowed for published images in `/portfolio-media/**`.
     - Create, update, and delete allowed **only** when authenticated with your verified admin Gmail, file size `< 5 MB`, and MIME type matching an allowed image format.
     - Never deploy unrestricted `allow write: if true;` rules.
4. **Register a Web App & Copy Environment Variables**:
   - In **Project Settings → General → Your apps**, register a Web App (`</>`).
   - Copy the public Web SDK values into `.env` (for local dev) or Cloudflare Pages Environment Variables:
     ```env
     VITE_FIREBASE_API_KEY="..."
     VITE_FIREBASE_AUTH_DOMAIN="..."
     VITE_FIREBASE_PROJECT_ID="..."
     VITE_FIREBASE_STORAGE_BUCKET="..."
     VITE_FIREBASE_MESSAGING_SENDER_ID="..."
     VITE_FIREBASE_APP_ID="..."
     VITE_ADMIN_EMAIL="your-admin-email@gmail.com"
     ```
   - Never place Firebase service-account private keys in `VITE_*` variables or frontend code.

---

## Static Redeployment Workflow (Publishing Local Edits Globally)

1. Open `/admin`, sign in with your authorized Google account, and edit your content, appearance, or homepage sections.
2. Go to **Admin → Settings & Backup** and click **Export Portfolio JSON**.
3. Open `src/data/defaultPortfolio.ts` and replace `DEFAULT_PORTFOLIO_DATA` with your exported JSON payload (or update the desired sections).
4. Commit and push to your GitHub repository.
5. Cloudflare Pages automatically runs `npm run build` and deploys the updated `dist/` directory globally.

---

## Deploying to Cloudflare Pages (GitHub Integration)

1. Push this repository to GitHub.
2. Log in to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Add your `VITE_FIREBASE_*` and `VITE_ADMIN_EMAIL` environment variables under **Settings → Environment variables**.
5. SPA routing is handled automatically by `public/_redirects` (`/* /index.html 200`), which Vite copies into `dist/_redirects`.
