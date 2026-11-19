# Sailingbuddy branding (draft v0.1)

Draft for review. Everything here is proposed; change what you don't like and the image-prompt skill will follow it.

## Essence
A calm, clear study companion for the Swiss boat exams (Kat. A Motor, Kat. D Segel). Dry theory made visual. Think "friendly sailing instructor with a whiteboard", not "exam stress".

- **Personality:** calm, clear, quietly confident, a little playful.
- **Voice:** German (Swiss spelling, no ß: "Strasse", "gross"). Direct and encouraging. "Genau so: das Boot auf Steuerbord hat Vortritt." rather than "Falsch!".
- **Never:** exam-panic tone, red failure screens, shaming for wrong answers, cluttered nautical clichés (ship wheels and anchors everywhere), photorealism.

## Name and mark
- Wordmark: **Sailingbuddy**, set in Nunito, one word, mixed case.
- Symbol idea: a simple sailboat silhouette (one sail, one hull) on a single wave line. Clear boat shape, no hidden second image.

## Color
| Role | Light | Dark | Use |
|---|---|---|---|
| Sea (primary) | `#0B4F8A` | `#5AA9E6` | Primary actions, links, headers |
| Sea soft | `#DCEBF8` | `#17304A` | Tints, chips, selected states |
| Sail (accent) | `#F28C28` | `#F5A54F` | Highlights, the boat you are asked about |
| Sail soft | `#FDEBD6` | `#4A3218` | Tints |
| Background | `#F4F8FB` | `#0E1620` | App background |
| Surface | `#FFFFFF` | `#16212E` | Cards |
| Ink | `#14212E` | `#EAF1F7` | Text |
| Correct | `#1F9D55` | `#4CC380` | Right answer |
| Try again | `#C27803` | `#E5A93F` | Wrong answer. No red. |

Animation colors (used in code, not images): your boat is Sail orange, the other boat is Sea blue, wind arrows are mid grey-blue, buoys follow the official Swiss/IALA colors where a lesson depends on them. Color is never the only signal: pair it with shape or label.

## Type
- Display and body: **Nunito** (rounded, friendly, very readable at small sizes).
- Minimum body size 16px; German compound words wrap, so avoid fixed-width buttons.

## Illustration style
- Flat vector look: soft rounded shapes, clean outlines in a darker shade of the fill (not black), gentle two-tone shading, no heavy gradients.
- Simple, schematic boats seen from above or from the side, readable at small size. Accurate to the lesson: a drawing must never show a rule wrongly.
- Setting: open water, calm sky, occasional harbour, buoy or lighthouse. Sunny day and dusk variants.
- Mascot (optional, undecided): none for now. Lessons use diagrams, not characters.
- Lighting: soft, bright, low contrast. Backgrounds use `#F4F8FB` (light) or `#0E1620` (dark).

## Asset types and sizes
| Asset | Aspect | Notes |
|---|---|---|
| App icon | 1:1, 1024x1024 | Single bold symbol, no text, full bleed, no rounded corners (the OS rounds them) |
| Chapter header art | 16:9 | Calm, low detail, room for the chapter title |
| Spot illustration (empty states, onboarding) | 4:3 | Room around the subject for UI text |
| Splash | 9:16 | Keep the top 20% and bottom 25% calm |
| Store screenshots background | 9:16 | Soft, low detail |

Lesson animations (boats, wind, buoys, right-of-way scenes) are built in code as SVG, not generated images.

## Open questions
1. Mascot or no mascot?

## Decisions
- Font: Nunito for display and body.
- Dark/light mode follows the system setting.
- Mascot should be a pirats parrot
