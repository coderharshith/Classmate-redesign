# Motion and product checks

The production build and nine Node tests passed on Windows using Node.js 24. The checks cover catalogue IDs, source images, ordering status, ten animated notebook models and five static exterior models and the proportions of thirteen published cover images, each of the 36 scroll positions and the cover, writing and roll boundaries.

The Playwright suite passed in installed Google Chrome against the production Node server. It exercised the following flows.

- At 1366 × 820 and 390 × 844, cross the second and third notebook thresholds repeatedly with small wheel reversals. Reverse a partial turn, make a fast jump to the paper, check the hold and download stop, unroll and return to the first cover.
- Compare collections, play the peacock reveal again and drag each pen and the geometry box on desktop and mobile layouts. Switch each model to its catalogue photo. Compare the gallery and sorted list views.
- Scroll into the diary, place the kite using the next-piece control, scroll forward and back to verify that the correct cutouts lift off, and check that all images on the completed spread have loaded. Turn pages with the chapter controls and jump to the writing sheet.
- Inspect the first book on the left, the subsequent arrivals from the right, rear cover turns and exits to the left. Reverse through both transitions and return to the first cover.
- Draw with blue, glitter and black inks. Clear and undo. Add a rainbow, drag, rotate and enlarge it. Roll up the page, download the flat composition and unroll it. Restore strokes and stickers after navigation.
- Use touch input on the full sheet in the narrow layout with reduced motion. Check marks on both sides of the sheet, add and rotate a sticker, roll and unroll the paper and continue to the collection.
- Drag four cutouts directly from the tray, write with a mouse and export a page. Test a partial roll, then unroll, nudge a sticker with the keyboard, delete and undo. See [editing](Artwork.png), [partial roll](Rolling.png) and [download](Artwork-export.png).
- Follow the collection links, navigate products, filter notebooks, use keyboard search and save a product.
- Exercise WebGL and the lightweight product fallback. Save and restore a personalised cover and export both previews.
- Open the remaining catalogue, campaign, paper, contact and case-study routes.

Screenshots cover 1440 × 900 desktop and 390 × 844 mobile layouts. Additional checks included a short phone, 768 × 1024 tablet and landscape phone. These checks use browser emulation. Physical iOS and Android devices, real-world performance, lifetime data retention and conformance to a specific accessibility standard have not been certified. The writing experience uses local browser storage. Download a PNG to keep a copy.

FFprobe confirmed the 45-second Artwork film has 1,080 frames of H.264 video at 1080 × 1920, 24 fps, and 45 seconds of AAC audio. The film predates the latest collection, peacock and desk scenes. See [cover animation](Painting.png), [3D stationery](More.png) and [collection](Collections.png) for these additions. The current campaign set uses the memories artwork for A Page to Keep.

See [Sources](../SOURCES.md) for the editorial image credits, product data limits and scope of this independent concept.


