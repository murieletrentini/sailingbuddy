# Seekarte background
Status: not generated
Used for: background of the Seekarte (start screen), one image behind every chapter's stretch of the route; buoys, the dashed route and the boat are drawn on top in code. In dark mode the app lays a dark overlay over it.
Gemini settings: aspect ratio 3:4 (portrait); reference image: none (optionally attach `public/favicon.png` for the style)

## Prompt
A calm, top-down view of a sunny Swiss lake, shown as a soft illustrated chart: open water fills the whole picture, with a gentle strip of green shoreline and a small sandy beach entering from the left and right edges and running off the canvas. The style is a flat vector storybook illustration with soft rounded shapes, clean outlines in a darker shade of each fill, and gentle two-tone shading, very low in detail and low in contrast. The water is a light sea blue #DCEBF8 with a few faint, lighter ripple lines; the shores use muted sage green and soft sand tones with outlines in deep sea blue #0B4F8A at low strength, and the overall light is soft and bright like the app background #F4F8FB. The broad centre of the picture, from top to bottom, is open, almost empty water, so that a dashed route with small buoys can be drawn on top and stay easy to read. The image contains only water and shore, seen straight from above: there are no boats, buoys, people, lighthouses, routes, arrows, compass roses, grid lines, text or letters anywhere in the image.

## After generating
- Export as PNG, at least 1080x1440, and save it to `public/seekarte.png` (the app picks it up from there; until then it shows a plain Sea soft background).
- Check it behind the route on a phone in both light and dark mode; if the shores take too much room, ask Gemini to make them thinner.
- Variants to try: a harbour corner with a short stone pier at one edge; an evening (dusk) version with warmer light.
