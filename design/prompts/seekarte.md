# Seekarte background
Status: generated (v2; v1 came out as a plain pale circle without a map feeling)
Used for: background of the Seekarte (start screen), one image behind every chapter's stretch of the route; buoys, the dashed route and the boat are drawn on top in code. In dark mode the app lays a dark overlay over it.
Gemini settings: aspect ratio 3:4 (portrait), set in the aspect-ratio option, not only in the text; reference image: none

## Prompt
A modern illustrated sea chart in the spirit of an old pirate treasure map, filling the entire rectangular portrait canvas from edge to edge in a 3:4 composition. Seen straight from above: a wide bay of open water runs down the middle of the picture, framed by an irregular coastline with small islands, rocky points and a sandy cove entering from the left and right edges and running off the canvas. The water shows real nautical-chart detail done in a clean, flat vector style: soft depth bands that get lighter towards the shore, thin dotted depth-contour lines following the coastlines, and a small, simple compass rose tucked into the lower right corner. The paper has a warm, aged parchment feel, rendered modern and flat with a very subtle texture and no stains, burns or torn edges. Palette: parchment cream #F6EBD6 for the land, sea blues from light #DCEBF8 near the coast to deeper #9CC3E6 in the middle, coastline and contour lines in deep sea blue #0B4F8A at low strength, with small warm accents in sail orange #F28C28 only on the compass rose. The style is a flat vector storybook illustration with soft rounded shapes, clean outlines in a darker shade of each fill, gentle two-tone shading, low contrast and calm. The central band of water from top to bottom stays open and quiet, so a dashed route with small buoys drawn on top remains easy to read. The image is a full rectangle with no frame, border, vignette or rounded mask, and it contains no ships, boats, buoys, people, sea monsters, treasure marks, routes, arrows, text, letters or numbers.

## After generating
- Export at least 1080x1440, convert to WebP, and save it to `public/seekarte.webp` (the app picks it up from there; until then it shows a plain Sea soft background).
- Check it behind the route on a phone in both light and dark mode. If the coast takes too much room, ask Gemini to "keep the coastline to a thin band along the left and right edges".
- Variants to try: no compass rose, if it competes with the buoys; a slightly stronger parchment texture for more of the treasure-map look.

## Brand note
`docs/branding.md` warns against nautical clichés (ship wheels and anchors everywhere). This prompt asks for the treasure-map feel on request but keeps it to one small compass rose, with no other props.
