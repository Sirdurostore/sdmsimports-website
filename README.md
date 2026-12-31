# sdmsimports.com

Website for SDMS Imports. Plain HTML, CSS and one small JS file. No build step, no dependencies, fonts self-hosted.

## Pages

```
index.html      HOME
about.html      ABOUT
services.html   SERVICES
operation.html  OPERATION: six steps, delivery options, sea transit times
team.html       TEAM
contact.html    CONTACT: quote form, email, WhatsApp, social links
support.html    SUPPORT: help with an order, common questions
privacy.html    Privacy notice (linked in the footer)
404.html        Not found page
_redirects      Sends old /how-it-works links to /operation
assets/         css, js, fonts, favicons, share image, email signature logo
```

The header and footer are repeated in each page. To change a nav link, email, phone or social link, search and replace across all `.html` files.

## Before going live

1. **Contact details** are set to order@sdmsimports.com (orders and quotes), support@sdmsimports.com (support) and WhatsApp +1 (613) 702-1050. To change them, edit the config block at the top of the build script, or search and replace across the `.html` files.
2. **Social links.** Search for `sdmsimports` in the social links and swap in the real handles. Delete any platform not used.
3. **Quote form.** It opens the visitor's WhatsApp or email with the request filled in, so it needs no account. To receive requests straight in the inbox instead, create a form at https://formspree.io and replace `YOUR_FORM_ID` in `contact.html`.
4. **Copy check.** Read the About page and FAQ (fees, payment terms, team in China) and adjust anything that does not match how the business runs.

## How it is hosted

- **GitHub** (`Sirdurostore/sdmsimports-website`) holds the files. This is the master copy.
- **Cloudflare Pages** watches the `main` branch and publishes every change within a minute or two. No build step: output directory is the repo root.
- **Cloudflare DNS** serves sdmsimports.com and www, with free HTTPS.
- **Network Solutions** is only the registrar. Renew the domain there each year; its nameservers point to Cloudflare.

To change the site, edit the files on GitHub (or push from a computer) and Cloudflare redeploys automatically.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Design notes

- Fonts: Sora for headings (rounded and friendly, matches the logo wordmark) and IBM Plex Sans for text (clear at small sizes, built for technical detail like trade terms and dates). IBM Plex Mono for order codes.
- Colours are tokens at the top of `assets/css/styles.css`, light and dark. Every text colour passes WCAG AA against its background: muted text 5.1:1 on sand, green text 5.3:1 on sand, white on the green button 6.1:1. Form borders (`--field-line`) pass 3:1.
- The one highlight on the site is a dashed green route line under a phrase (`.hl`). Use it once per page at most.
- Green marks actions and routes only. Headings, icons and links stay neutral.
- Section headings stand on their own: no small labels above them, no 01/02/03. The numbered steps on How it works are a real sequence.
- Motion is limited to the map routes drawing in and small button hovers, and it switches off for visitors who turn motion off.

## Credits

Fonts: Sora, IBM Plex Sans, IBM Plex Mono (SIL Open Font License). Social icons: Font Awesome Free 6.5.2 (CC BY 4.0).
