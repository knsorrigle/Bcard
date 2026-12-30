# Bcard

Rohith A's business card website. Its one job: a business, startup or org lands here, remembers him and messages him.
This is not the portfolio. The portfolio is https://singularity0.vip and stays separate.

## Git: hard rules
- NEVER add `Co-Authored-By`, "Generated with Claude Code" or any AI attribution to commits, PRs or code. No exceptions.
- Commit as the repo owner (`git config user.name` / `user.email` must be his, never Claude).
- Short, lowercase commit messages that say what changed.

## Files
- `index.html` markup plus every SVG symbol (Nog, stickers, project scenes, the computer)
- `styles.css` all styles, tokens on `:root`
- `main.js` generated art, always-on behaviour, then everything motion inside `if (mo)`
- `vendor/` GSAP 3.15.1 (+ ScrollTrigger, SplitText, DrawSVG, Draggable, Inertia, CustomEase) and Lenis 1.3.32
- `PROMPT.md` the build brief for the next version

No build step. Run with `npx serve .`, deploy by pointing Vercel at the repo.

## Design
- Colours: yellow #FFE600 (lead), ink #0B0A12, pink #FF2D6F, cyan #35D6FF, lime #B8FF1F, balloon blue #4F9BFF, white. No orange, no purple gradients.
- Type: Dela Gothic One (display), Onest (body), Sedgwick Ave Display (spray tags only).
- Art is flat SVG with thick ink outlines and one shadow plane. Buttons have a 4px ink border and a hard offset shadow.
- Nog is the mascot: black hole head, pink accretion ring, deadpan eyes, pink hoodie. He is always unimpressed.

## Motion
- Pinned scenes are a tall `.scene` with a sticky `.stage` (`--len` = height in svh). Do not use ScrollTrigger `pin`.
- GSAP folds CSS `rotate` / `translate` into its own transform, so set absolute start and end values on elements that have them.
- Animate transform, opacity and clip-path only.
- `prefers-reduced-motion` gets a complete static page. Everything must work with `.mo` removed.
- The pause button in the top tape must stop every looping animation.

## Facts: do not invent more
- Third-year CSE student in Bangalore. Works solo.
- 1st Krishimanthan (36h) with Moulya. Won the local NASA Space Apps 2026 event with Earth Jukebox. 2nd in a 24h hackathon at Rajeev Institute of Technology with SentinelAI.
- Client work that may be shown: Malnad Mist café only. Never name other clients without asking.
- Contact: alph4nog@gmail.com, github.com/knsorrigle, linkedin.com/in/rohith-a-alpharnog. Never publish a phone number.
- No fake testimonials, stats, logos or client names.
