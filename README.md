# Visions: Pralay — Bootstrap static site

This is a static Bootstrap 5 website based on the Django Pralay frontend. It
uses HTML, CSS, and vanilla JavaScript modules; it does not require Django,
Python, a database, or the chatbot.

## Preview locally

Serve this folder with a static web server (for example, VS Code Live Server)
and open its local URL. JavaScript modules and video assets should be served
over HTTP rather than opened directly from `file://`.

## Deploy from GitHub to Hostinger

1. Open this folder in VS Code, initialize a Git repository in Source Control,
   and use **Publish to GitHub** (or initialize it with `git init -b main`,
   then add, commit, and push the files). Keep `index.html`, `.htaccess`, and
   `assets/` at the repository root. The obsolete source snapshot `v.html` is
   intentionally excluded.
2. In Hostinger hPanel, open the target website's **Git** deployment settings
   (under **Advanced**, if shown there) and connect the GitHub repository and
   deployment branch.
3. Set the deployment directory to that website's document root, normally
   `public_html`. After deployment, verify the files are at
   `public_html/index.html` and `public_html/assets/`; don't deploy the project
   into an extra nested folder.
4. Deploy the branch. Once the domain points to Hostinger and SSL is enabled,
   open the HTTPS site and check navigation, event filters, modals, images,
   brochure, and video playback.

The root `.htaccess` selects `index.html`, disables directory listings, sets
the media MIME types, and applies cache headers. Keep it alongside
`index.html` in the deployed document root.

The site uses Bootstrap 5.3.3, Google Fonts, and Three.js from public CDNs.
The theme video is served from `assets/videos/`; both desktop and mobile
versions are included. Photo assets have been resized and recompressed for
faster loading. The official brochure is available from the home-page
**Brochure** button.

The complete project is approximately 128 MB. Both video files are below
GitHub's 100 MB per-file limit, so Git LFS is not required for this bundle.
The video sources load when a visitor presses Play.

## Update content

- Event details, team bios, navigation cards, and sponsor placeholders are in
  `assets/js/config.js` and `assets/js/events.js`.
- Image and video files live under `assets/`.
- The site has no server-side endpoints; registration, email, phone, and
  external social links navigate directly to their configured destinations.
- After pushing changes to the connected branch, trigger a new deployment in
  hPanel if automatic deployment is not enabled.
