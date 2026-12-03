# Hannah’s Hair Studio

A sample hair salon website by Ricky Li, built with Astro and hosted on Cloudflare.
Hannah’s Hair Studio is an invented salon in Richmond, Virginia: its name, address, phone
number and prices are made up, and the pages ask search engines not to index them.

The site is a before-and-after makeover. The new site (`/` and `/services/`) is the main
build, and the old site (`/before/` and `/before/services/`) shows the dated site the
salon is meant to have outgrown, with a banner saying so. Each page links to its
counterpart on the other site.

Live at https://hannahs-hair-studio.rickyli0321.workers.dev/ (the old site is at
https://hannahs-hair-studio.rickyli0321.workers.dev/before/)

## Setup

Needs Node 24, the version in `.nvmrc` (22.23.4 or later also works).

```bash
git clone https://github.com/rickyli1010/hannahs-hair-studio.git
cd hannahs-hair-studio
nvm use
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Live preview at http://localhost:4321/ |
| `npm test` | Tests for the business details, opening hours, booking times, price list and stylists |
| `npm run build` | Builds into `dist/` |
| `npm run preview` | Serves the built site at http://localhost:4321/ |
| `npm run deploy` | Tests, builds, and publishes to Cloudflare from this computer |

## Where things are

| To change | Edit |
| --- | --- |
| Name, phone, address, parking, stylist levels and booking steps | `src/data/business.json` |
| Opening hours | `src/data/hours.json` |
| Services, prices and lengths, used by both sites | `src/data/services.json` |
| The stylists | `src/data/stylists.json` |
| The new home page | `src/pages/index.astro` |
| The new services page | `src/pages/services/index.astro` |
| The new site’s frame, notice bar and phone call bar | `src/layouts/Page.astro` |
| Header, footer, booking form, photos and icons | `src/components/` |
| The booking picker, open-or-closed tag and today’s hours | `src/scripts/site.js` |
| Colors and fonts | `src/styles/tokens.css` |
| New site styles | `src/styles/style.css` |
| The old home and services pages | `src/pages/before/` |
| The old site’s frame, header, menu and footer | `src/layouts/OldSite.astro` |
| Old site styles | `public/before/css/style.css` (unminified on purpose) |
| The old site’s phone number picture | `public/before/images/call-today.png` |
| Photos for the new site | `src/assets/photos/` (each as `<name>-<width>.webp`) |
| Photos for the old site | `public/before/images/` (large JPEGs, left as an old site would serve them) |
| Photo authors and licenses | `src/data/photos.json` |
| Hosting | `wrangler.jsonc` |

A missing field in `business.json`, a phone number outside the never-assigned 555-01xx
range, a service without a price or length, or a stylist with an unknown level stops the
build with a message naming it.

### The new site

The booking form offers the next six days with a free start time, every 30 minutes from
opening until a visit of the chosen length would run past closing, starting at least an
hour from now. It works this out in the browser on Richmond time
(`src/lib/hours.js`), so it is right whatever the visitor’s time zone. It shows the price
for the chosen stylist’s level, then checks the fields and says plainly that nothing was
sent. Without JavaScript the pages still work: the open-or-closed tag is left out and the
form stays disabled with a note saying so.

### The old site

`/before/` and `/before/services/` copy a typical 2014 salon template, and their flaws
are deliberate and real, so measurements of the two sites compare honestly: no phone
viewport tag (phones show the desktop page shrunk), a fixed 960px layout, Google Fonts
and jQuery 1.11.3 loaded from Google's servers before the page can draw, a slideshow of
full-size photos, the phone number as a picture, color prices only by phone, and no way
to book online. A banner at the top, added for the comparison, says it is the old site
and links to the new one.

Two things on the old site are typed by hand, as they would have been: the hours in the
top bar, and the services that say “Call for pricing”. If `hours.json` changes, update the
top bar in `src/layouts/OldSite.astro` too.

## Hosting

Cloudflare Workers serves the built site as static files, from a Worker named
`hannahs-hair-studio` (set in `wrangler.jsonc`). Use these settings when connecting the
repository in Cloudflare:

| Setting | Value |
| --- | --- |
| Build command | `npm test && npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler versions upload` |
| Root directory | empty |

A failing test stops the build, and the live site stays as it was. `npm run deploy` does
the same from this computer, and needs `npx wrangler login` once.

## Photographs

From Wikimedia Commons. The new site's copies are cropped, resized and compressed; the
old site's are the 1920px copies, uncompressed on purpose. Authors and licenses are in
`src/data/photos.json`, and those credits must appear on the site with the photos.
