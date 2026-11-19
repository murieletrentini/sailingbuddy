---
name: "image-prompt"
description: "Write an on-brand prompt for Gemini image generation whenever Sailingbuddy needs a graphic (app icon, mascot, illustration, lesson artwork, splash, store art). Claude never creates the graphic itself."
argument-hint: "What the graphic is for, e.g. 'app icon' or 'header art for the right-of-way chapter'"
user-invocable: true
disable-model-invocation: false
---

# image-prompt

Sailingbuddy graphics are made by Gemini, not by Claude. When any task needs a graphic, **do not** draw it, hand-write decorative SVG, or generate image files. Write a prompt the user pastes into Gemini.

Exception: simple functional UI glyphs (a chevron, a checkmark) can be done in code. Anything illustrative, character, icon art or scenery goes through this skill. Animated lesson scenes (boats, buoys, wind arrows) are built in code, so only surrounding artwork comes from here.

## Steps
1. Read `docs/branding.md` for palette, style and asset sizes. Treat it as the source of truth. If it conflicts with the request, follow the request and mention the conflict.
2. Work out the asset type, aspect ratio, where it is used, and what UI text will sit on it. Ask one short question only if something essential is missing.
3. Write the prompt using the template below.
4. Save it to `design/prompts/<asset-name>.md` (create the folder if needed) and show it in chat too. Include a status line `Status: not generated` so the user can update it later.
5. Tell the user the exact settings to use in Gemini (aspect ratio, whether to attach a reference image).

## Gemini prompt rules
- Write **natural, descriptive prose** (2 to 5 sentences), not comma-separated keyword lists or Midjourney flags.
- Describe the scene positively. Gemini has no negative-prompt field, so phrase exclusions as statements ("the background is a plain flat color with no scenery", "no text or letters in the image").
- Put aspect ratio in the settings note, and also state it in the prompt ("square composition").
- Name colors with hex codes from the brand guide alongside a plain word ("deep sea blue #0B4F8A").
- Transparent backgrounds are not reliable. For sprites and icons ask for a **plain flat solid background** in a color absent from the subject (the brand background from `docs/branding.md`, or flat magenta `#FF00FF` for easy background removal) and say so in the notes.
- Consistency: for a series (mascot poses, icon variants), tell the user to attach the previous approved image as a reference and include the sentence "Keep the same character design, proportions and art style as the reference image."
- Pick one unambiguous subject. Never blend two things in a descriptor. State what it is and what it is not.
- Decorative shapes such as trails or ribbons should either run off the edge of the canvas or be fully enclosed. Say which, otherwise they tend to get hard cropped edges.
- If text must appear (rare), give the exact string in quotes. Prefer adding text in the app instead.
- Always respect the brand's tone rules from `docs/branding.md`.

## Template
Save and display in this format:

```markdown
# <Asset name>
Status: not generated
Used for: <screen / purpose>
Gemini settings: aspect ratio <e.g. 1:1>; reference image: <none | which file>

## Prompt
<Subject and action.> <Setting / background.> <Style: flat vector storybook illustration, soft rounded shapes, clean darker-shade outlines, gentle two-tone shading.> <Palette with hex codes.> <Composition and where to leave empty space.> <Exclusions stated positively.>

## After generating
- <e.g. remove magenta background, export 1024x1024 PNG, save to assets/...>
- Variants to try: <1-2 alternates>
```
