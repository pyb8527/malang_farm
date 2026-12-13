# v6 "도트 마을" 픽셀 아트 가이드

The game "말랑 우편부 농장" is switching from smooth vector drawing to **pixel art**. The look is a cozy farming sim in the style of popular Steam pixel farm games: 3/4 top-down view, warm, readable and handcrafted.

All art must be **original**. Do not reproduce sprites, characters or UI from Stardew Valley or any other game. Use the genre conventions only.

## How it works

- Core file: `tools/pixel/px.js`. Read it fully.
  - Register a sprite with `pxDef(name, w, h, ax, ay, p => {...})`.
  - `w`, `h` are the art-pixel size. `ax`, `ay` is the anchor point in art pixels.
    - World objects: the anchor is the point that sits on the ground (bottom centre of the footprint).
    - Icons: the anchor is the centre.
  - `p` is a pixel painter:
    - Drawing: `px`, `rect`, `hl`, `vl`, `line`, `oval`, `disc`, `dith`.
    - String grids: `map(rows, legend, ox, oy)`.
    - Utilities: `outline(c)`, `shadow(cx, cy, rx, ry, a)`, `symX()`, `swap(a, b)`, `rnd()` (seeded).
  - Colours are **palette keys** from `PAL`, such as `'g3'` or `'w2'`. Use raw hex only when there is a strong reason.
- Scale: **1 map tile = 16 art pixels**. The game shows art at integer zoom (×3 to ×5 on screen).
- Preview your work with:
  `node tools/pixel/sheet.js tools/pixel/<yourfile>.js <prefix|all> <out.png> 4`
  - Then look at the PNG with the Read tool.
  - Iterate until it looks like a polished commercial pixel game.
  - Fix every error the tool prints.
- Signs and nameplates must have **no text** in the pixels. Draw a blank wooden plate and register where it is with `pxLabel(name, x, y, w)` (the plate centre in sprite pixel coordinates). The engine writes the text in a pixel font.

## Style rules (strict)

1. **No anti-aliasing, no gradients, no blur.** Use flat palette colours only. Use dithering sparingly (texture on large surfaces only).
2. **Light comes from the top-left.**
   - Shadows shift toward cool or purple hues; highlights shift toward warm or yellow hues.
   - Use 3–4 shades per material.
3. **Outlines:**
   - The outer silhouette gets a 1px dark outline. Use `'o'`, or the darkest shade of the local ramp for softer objects such as foliage.
   - Interior detail lines use a darker shade of the local colour, not black (selective outlining).
4. **Readability first:**
   - Chunky, clear silhouettes.
   - Avoid single-pixel noise everywhere.
   - Keep the highest contrast on focal points (doors, faces, produce).
5. **Ground contact:**
   - World objects get a soft ground shadow: `p.shadow(...)`, called **after** `p.outline()`, so the shadow is not outlined.
   - Ground shadows fall slightly to the bottom-right.
6. **Materials:**
   - **Wood:** visible plank lines and grain specks.
   - **Roofs:** shingle or tile rows with a lighter top edge per row and a dark eave shadow.
   - **Stone:** irregular blocks with highlight top-left.
   - **Glass:** dark blue with one or two light reflection pixels.
   - **Foliage:** clustered leaf blobs with lighter tops, not uniform noise.
7. **Night variants** (suffix `:n`): the same sprite, with windows lit warm yellow (`y4`/`y5`) and a 1px glow frame. The rest is unchanged; the engine tints the night itself.
8. Keep a **consistent scale**:
   - A person is about 16×28 px.
   - A robot is about 20×24 px.
   - A cottage is about 60–90 px wide.
   - One crop is about 16 px wide.

## Game context

- Robots ("말랑" postal robots) are the heroes. They are soft and round, with a postman cap and a satchel, and a dark screen face with glowing eyes.
- The village is a cosy riverside postal village with farm fields, cottages, a workshop, a fishing dock and a hot-air "sky post" balloon station.
- Content IDs (crops, goods, fish, deco, robots with colours and species, residents with colours, buildings) are in `tools/pixel/SPEC.json`.
- The existing vector drawing code is in `www/index.html`. Search for `function drawX`. It shows the intended look, details and colours of each object, so match its identity and content.
