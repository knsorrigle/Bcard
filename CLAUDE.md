# Bcard

Rohith A's business card website. Its one job: a business, startup or org lands here, remembers him and messages him.
This is not the portfolio. The portfolio is https://singularity0.vip and stays separate.

## Git: hard rules
- NEVER add `Co-Authored-By`, "Generated with Claude Code" or any AI attribution to commits, PRs or code. No exceptions.
- Commit as the repo owner (`git config user.name` / `user.email` must be his, never Claude).
- Short, lowercase commit messages that say what changed.

## Files
Vite, React and TypeScript. `npm run dev` to work, `npm run build` for `dist/`. Vercel detects it as a Vite project.
- `index.html` head, fonts and the script that turns motion on. The build prerenders the page into it.
- `src/sections/` one component per section, each with its own markup and motion
- `src/components/` shared parts: stickers, tapes, menu, Nog in the corner, click spark, smooth scroll
- `src/art/` every drawing in its own file. `Sprite.tsx` mounts the shared ones once, and `<use href="#id">` reuses them. `generated.ts` is the art drawn by code: one seed, fixed order.
- `src/lib/` GSAP setup, the one Lenis instance, looping motion, site state (toast, copy, form choice, business name), sound, balloons, sticker peel, panel print-in
- `src/sections/projects.ts` every project's facts and comic captions. Only facts from his own project pages.
- `src/art/pixels.ts` fat pixel lettering traced from a grid. `PixelTitle.tsx`, `Banners.tsx` and the speech bubbles are made with it
- `src/sections/Computer.tsx` shrinks the headline section onto the old computer, blows that up, and grows the card section out of the same screen. The pop-ups around it are `src/art/Junk.tsx`
- `src/sections/Rush.tsx` the one camera move over the hero, the tunnel (`src/art/Tunnel.tsx`) and the rooftop. All three are pinned on top of each other
- `src/lib/hit.ts` the impact frame, `src/lib/again.ts` the loop from "Run it back", `src/lib/rest.ts` puts far sections to sleep
- `src/components/lanyard/` the 3D card on a strap. Desktop with a mouse only, loaded when the section is near. Physics from React Bits, its licence sits next to it. The CSS card in `Card.tsx` is the phone version and the fallback.
- `api/message.ts` the form's function on Vercel: checks, limits, then emails through Resend. `npm run dev` runs it too. It needs `RESEND_API_KEY`, which never goes in git
- `src/lib/message.ts` the form's options, rules and wording, shared by the page and the function. Imports from `api/` end in `.js`
- `src/lib/count.ts` the three things that get counted, on Vercel only
- `public/rohith-a.vcf` the contact card behind "Save contact". Same details as the QR code, plus Nog as the photo
- `src/fonts/` the three fonts, Latin only, served from here
- `src/styles.css` all styles, tokens on `:root`
- `PROMPT.md` the build brief for the next version

## Design
- Colours: lilac #B9A0FF (lead floods), lime #B8FF1F (accent on ink, main buttons), ink #0B0A12, pink #FF2D6F, cyan #35D6FF, blue #4F9BFF (small accents), white. Flat lilac only. No yellow, no cream, no orange, no purple gradients.
- Change colours through the role tokens at the top of `src/styles.css` (`--lead`, `--pop`, `--card`, `--spray`, `--cta`, `--balloon`).
- Type: Dela Gothic One (display), Onest (body), Sedgwick Ave Display (spray tags only).
- Art is flat SVG with thick ink outlines and one shadow plane. Buttons have a 4px ink border and a hard offset shadow.
- Nog is the mascot: black hole head, pink accretion ring, deadpan eyes, pink hoodie. He is always unimpressed.

## Motion
- The page is one flow edit: the camera never stops, and each scene leaves in the direction the next one arrives. No scene may start with an empty colour.
- Pinned scenes last 3 screens at most, and the tunnel and the rooftop share theirs.
- Sections far from the screen get `.far`: not drawn, loops paused, height kept. A section's bottom margin must sit on the section itself, not leak out of a child, or its neighbours jump.
- `will-change` only while something moves. On something that scales up it keeps the biggest size in memory, and the browser starts dropping backgrounds.
- Never scale a big layer far up. The browser keeps the largest version, and on a sharp screen that is a gigabyte: on the way back the hero came back black. The O in the hero grows as `.rim`, an SVG the size of the screen, and the hero itself stays under 2x.
- One clock: scroll-tied motion uses `scrub: true`. Lenis already smooths the wheel, and any extra delay makes parts drift against each other.
- Something that must stand still while the page scrolls is sticky (`.stage`, `#hi`, `.deck`). Never move it against the scroll with JavaScript, that shakes on phones.
- No scene may show a space before its content: headings, rows and banners come in tied to the scroll, not on a timer.
- Pinned scenes use `--vh`, which is `100lvh` with motion. With `svh` a phone shows an empty strip once its address bar hides.
- Nothing draws to a canvas while the page scrolls. `printIn` draws its frames ahead, and the 3D card is only built while the page stands still.
- Pinned scenes are a tall `.scene` with a sticky `.stage` (`--len` = height in svh). Do not use ScrollTrigger `pin`.
- Motion goes in `useScene` (below the first screen, set up in turn so phones stay responsive) or `useGSAP` (hero and intro), with a scope, behind `canMove()`. Return a cleanup for listeners and tickers.
- Inside a scope, string selectors only find children. Use the ref for the section itself.
- Anything that loops forever goes through `src/lib/loops.ts`, so the pause button can stop it.
- Ids are shared by the whole page, so a duplicate id breaks things far away.
- GSAP folds CSS `rotate` / `translate` into its own transform, so set absolute start and end values on elements that have them.
- Animate transform, opacity and clip-path only.
- On SVG parts, set `transformOrigin` or `svgOrigin` before the first transform. Changing it later leaves an offset.
- Sounds go through `play()` in `src/lib/sound.ts`. They are made in the browser, off until the visitor turns them on.
- React Bits: copy the idea, redraw it flat with ink outlines. Nothing may look like the stock demo.
- `prefers-reduced-motion` gets a complete static page. Everything must work with `.mo` removed.
- The pause button in the top tape must stop every looping animation.

## Facts: do not invent more
- Third-year CSE student in Bangalore. Works solo.
- 1st Krishimanthan (36h) with Moulya. Won the local NASA Space Apps 2026 event with Earth Jukebox. 2nd in a 24h hackathon at Rajeev Institute of Technology with SentinelAI.
- Client work that may be shown: Malnad Mist café only. Never name other clients without asking.
- Contact: alph4nog@gmail.com, github.com/knsorrigle, linkedin.com/in/rohith-a-alpharnog. Never publish a phone number.
- No fake testimonials, stats, logos or client names.
