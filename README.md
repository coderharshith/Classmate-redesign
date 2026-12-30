# Classmate — Reimagined

Independent interactive redesign concept for Classmate, a brand of ITC Limited. No commission, partnership or endorsement is implied. This project contains no payments, ordering, fake reviews or live inventory.

## Start locally

Use Node.js 22.12 or later. This project was developed with Node.js 24 and npm 11. Run these commands from the project root.

```sh
npm ci
npm run dev
```

Vite prints the local URL, usually [localhost on port 5173](http://localhost:5173/). For a production build and local Node server, run the following.

```sh
npm run build
npm start
```

The Node server listens on [127.0.0.1 port 4173](http://127.0.0.1:4173/), or a port specified in `PORT`. It serves the production files, compressed responses, product data at `/api/products` and `/api/products/:id`, and React Router deep links. Restart after changing the product JSON. For static hosting, send unknown application routes to `index.html` and serve `assets/` and `models/` as files. The React application imports its local catalogue and also runs without the API. Use a web server to open the build.

## Explore

| Route | Experience |
| --- | --- |
| / | Scroll through three scrapbook spreads, write a memory and explore four notebook collections |
| /notebooks, /school, /pulse, /spiral, /practical, /drawing | Catalogue, themes and format filters |
| /writing, /stationery, /creativity | Writing, geometry, rulers, art supplies and creative books |
| /products/pulse-desert | Detailed 3D example with zoom, inspection markers, opening, page turns and layers |
| /personalise | Local image import, composition, preview, save, restore and PNG exports |
| /paper, /our-story | Ruling demonstration, illustrative manufacturing process, brand timeline and student stories |
| /search, /collection | Search and browser-local favourites |
| /campaigns, /case-study, /reel | Five creative proposals, design rationale and 45-second interactive presentation |
| /contact, /bulk | Compose an enquiry in the visitor’s own email app |

Use **/** for search. Navigate suggestions or adjacent products with arrow keys. Escape dismisses search, menus and focused products. On the homepage, use the scroll wheel, swipe outside the writing area or use the chapter buttons. Each story has twelve placements. Scroll down to stick the pieces on the paper, then scroll up to lift them. Use the centre scroll hint or **Stick next** on small screens to move a step at a time. The round arrows move between stories. Choose **Write a memory** on the cover to skip the stories. The first cover slides in from the left. Continue down to open it, turn through the back cover and move it off the left edge. Subsequent books enter from the right. Reverse the scroll to trace the journey back. Reduced motion skips moving transitions.

The second and third notebooks follow a reversible GSAP timeline. Small scroll reversals near a chapter boundary keep the current spread. A fast downward gesture pauses briefly on the writing sheet and again at the download. Scroll up at any time or use the on-screen buttons to move immediately.

## Explore the new scenes

- In **Find your Classmate**, move over a collection or use the preview arrows to change the cover pair. Follow the category link to compare formats.
- Scroll past Pulse to paint the peacock notebook or choose **Replay** to watch the sequence again.
- Under **Little tools. Big ideas.**, drag the closed case and pens to change the viewing angle. Product pages for Octane, Loop, Spin and the geometry case also have a catalogue photo switch.
- Shop by format using the gallery or list view. Sort by name, catalogue MRP or pages when the data is available. These previews do not take orders.

## Make your page

On **Your page**, write with a mouse, finger or stylus. Choose an ink or the eraser on the right. **Stickers** opens 25 cutouts taken from the supplied journals. Drag a sticker straight from the tray on desktop, or tap to add one. You can then drag it, nudge it with the arrow keys, resize, rotate or remove it. The ink sits below the sticker layer. The blank edges of the page allow touch scrolling. Scroll down or select **Roll up** to wind the sheet onto a cylinder. Use **Unroll** to keep editing or **Find your Classmate** to reach the collection.

Local storage keeps the strokes and placements in classmate.memory.v1 and classmate.stickers.v1. Anyone with access to this browser profile can see them on this origin. Clear page removes the artwork. Undo can recover the last 48 changes during the editing session. Clearing browser storage removes both records. No handwriting or sticker positions are sent to the server. Download the flat page as a PNG before clearing your data. Its aspect ratio follows the viewport. The longer side measures 2,400 to 3,200 pixels.

## Implementation

- React JSX, Vite, Node.js, Express and React Router. Fonts, photos, audio clips and models are local.
- src/Journal.jsx and src/journalMotion.js use GSAP to move the covers and turn the front and rear hinges. src/scrapTrack.js maps the scroll position to placements and the paper roll. src/Scrapbook.jsx animates the cutouts. src/Artwork.jsx handles editing, persistence and export. src/Ink.jsx draws pressure-sensitive strokes and projects the composite onto a rolling cylinder. src/Story.jsx uses ScrollTrigger for the editorial sections. src/editions.js identifies published artwork separately from catalogue SKUs.
- `src/Model.jsx` and `src/Viewer.jsx` load React Three Fiber and Three.js on demand. The viewer maps real artwork onto shared metric GLB templates. A Three.js AnimationMixer animates the front hinge. Five subdivided sheets curl procedurally. The colour backs and lined paper are illustrative. GLB files contain reusable materials with artwork supplied at runtime. CSS offers a lightweight fallback without WebGL.
- `src/StudioScenes.jsx`, `src/craft3d.js` and `src/deskGeometry.js` create the scroll-driven cover, pens and closed case. Three.js loads on approach, renders changes on demand and falls back to product images without WebGL. The page uses these procedural meshes directly. Five static GLB exports live in `models/exteriors/`. Run `npm run exteriors` to rebuild and validate the exports. Dimensions are illustrative.
- `src/Story.jsx` contains the portfolio, history and campaign pages.
- `src/Studio.jsx` paints a canvas texture for the selected layout. A saved design, including a resized copy of any imported image, stays in localStorage on the current origin. Reset clears the working design. Save locally replaces the stored design. Clear site data to remove browser-local saves. The app has no photo upload endpoint.
- `src/data/products.json` holds the product records. See `src/data/product.d.ts` for the shape. A missing measurement or commercial field is represented by null.
- `models/` contains five editable Blender 4.5 scenes imported from the generated glTF templates. `public/models/` contains detailed and lightweight GLB variants. Use `npm run models` to recreate and validate the GLBs. Blender 4.5 can then rebuild its scenes with `blender --background --python scripts/blender.py`. WebGL page deformation is implemented in the viewer.
- The on-screen designer credit is Harsh, an editable project credit inferred from the local workspace. Update the credit in the site, captures and video before sharing if needed.

## Portfolio files

The interactive film is available at `/reel` and supports landscape and portrait. Rendered MP4 files and ZIP archives stay local. The export scripts below create `portfolio/Classmate-Artwork.mp4` with H.264 video, AAC audio and timed page-turn accents at 1080 × 1920, 24 fps for 45 seconds. `portfolio/campaigns/` contains a 1080 × 1350 poster and a 1600 × 900 banner for each proposal.

With the local server on port 4173, run `node scripts/banners.mjs` for campaign PNGs. For new screenshots or video frames, run the dev server on port 5173 and use `node scripts/captures.mjs` or `node scripts/record.mjs`. These scripts use Playwright and Chrome. The capture scripts accept a base URL ending in a slash in `URL`. Do not edit source files during frame capture. Run `scripts/encode.ps1` with FFmpeg installed to encode the captured frames. Move the previous Artwork film aside first if you want another export. FFmpeg will preserve an existing file.

## Checks

```sh
npm test
npm run build
npm start
```

With that server running, use `npm run motion` to verify scroll reversals, fast wheel pauses and the return to the first cover. Execute `node scripts/smoke.mjs` in another terminal. The smoke suite defaults to installed Chrome and the default production port. Set `BROWSER` to `msedge`, `firefox` or `webkit` for another engine. Install the latter two with `npx playwright install firefox webkit`. For smoke tests set `URL` without a trailing slash. Generated screenshots and download checks go to `test-results/`.

## Release boundaries

Read [Sources and accuracy](SOURCES.md) before any public use. Verify rights and replace catalogue crops with approved high-resolution masters. Recheck current products, exact cover-to-format matches, prices, service status, contacts, identity and brand guidelines. The paper demo is illustrative. Collection filters use the sample 2025 range and never report current availability. Commercial integrations are intentionally absent.



