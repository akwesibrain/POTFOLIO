# Box For Less

A static wholesale portfolio for Box For Less. The public build serves six pages and has no server-side dependencies.

## Develop

1. Run `npm ci` and `npm run build`.
2. Run `npm run dev` (Python 3 is required for the local preview).
3. Open http://127.0.0.1:5173/. Deploy only `dist/` at the site root.

Edit `content.json` for company and service copy, `build.mjs` for page templates, and the assets in `preview/` for styles, scripts and photos. Rebuild after changes. Run `npm run lint` and `node --test tests/site-smoke.mjs` before pushing.

`pending.json` and partner review assets are local only. Only the approved entries in approved-partners.json and their dedicated public logo assets are published. Do not copy the review directory or pending.json to the public build. The site directs customers to the contact page; it does not submit online enquiries.

## Credits

- Products & Brands globe: [NASA Earth Observatory, Blue Marble: Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/). The Lebanon–Ghana line illustrates the distribution relationship; it is not a plotted shipping itinerary.
- Ghana regional boundaries: [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/GHA/ADM1/), with OpenStreetMap contributor attribution in the site footer.
