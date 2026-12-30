# Prompt for Claude Code

Paste everything below the line into Claude Code, opened in this repo.

---

Read `CLAUDE.md` first, then `index.html`, `styles.css` and `main.js`. Run the site and scroll it top to bottom at 1440, 820 and 390px before you change anything. It already works. Your job is to take it from great to "who made this", without losing what's there.

**Goal:** a business owner opens this on their phone, grins, and messages me within a minute.

**References**
- https://mew.xyz: colour floods, giant type, attitude
- https://warhol-arts.webflow.io: signature over type, throwable stickers, grain, 3D gallery room
- Style mix: red-lit giant type, acid Y2K stickers, manga tape collage, warped print type, comic explosion around an old computer, balloon letters on grid paper

Take the energy, never the assets. Do not copy their characters, logos, art or copy.

## Phase 1: port to Vite + React + TypeScript
- One component per section, SVG art in its own files, `@gsap/react` `useGSAP` with a scope and cleanup, one Lenis instance synced to the GSAP ticker.
- Install `gsap` and `lenis` from npm and delete `vendor/`.
- It must look and move the same as now. Screenshot before and after at all three widths and compare. Commit.

## Phase 2: React Bits, only where it beats what's there
Install with `npx shadcn@latest add https://reactbits.dev/r/<Name>-TS-CSS`, then restyle to our tokens so nothing looks like a stock demo.
- `Lanyard`: my card hangs from a strap you can grab and swing. Clicking it still flips to the QR side. Lazy-load it, and keep the current CSS card on phones and as the fallback.
- `StickerPeel`: corner peel on the stickers. Keep the throw and inertia they have now.
- `VariableProximity` or `WarpText`: compare against the current letter stretch in "Your website is talking". Keep whichever feels better.
- `HalftoneReveal` or `PixelTransition`: project panels print themselves in as they arrive.
- Skip any other component unless you can say what it adds.

## Phase 3: new moments
1. **Hero:** clicking the O sucks the letters, Nog and stickers into it, then spits them back out. Hidden, no hint.
2. **Night scene:** the sky moves from night to sunrise as you scroll, windows switch off one by one, and Nog's laptop light flickers on his visor.
3. **Computer:** on the "right now" screen, visitors can type their own business name and the boring site shows it. After the explosion, the loud version shows it too. Text only, escaped, max 24 characters, no network calls.
4. **Work:** opening a panel expands it into a full-screen comic page with the problem, what I built and a link. Use GSAP Flip, Esc closes it, and focus returns to the panel.
5. **Podium:** Nog climbs onto the 2nd place block, looks at 1st, looks at you.
6. **Balloon letters:** real squash physics when they bump into each other. Dragging one stretches it, and letting go snaps it back.
7. **Footer:** the signature redraws in the visitor's cursor trail when they hold and drag.
8. **Sound:** off by default, one toggle beside the pause button. Short pops, slams and tape noise. Nothing plays before a click.

## Phase 4: make it earn clients
- Real form: a Vercel function that emails me through Resend, with a honeypot, rate limit and server-side validation. Keep "Open in email" and "Copy message" as fallbacks. Ask me for the key and never commit it.
- Success state: Nog stamps the message SENT.
- "Save contact" button that downloads a `.vcf`, for people already on their phone.
- Absolute `og:image` URL once the domain is set. `og.png` is in the repo.
- Privacy-friendly analytics on three events: card flipped, message sent, email copied.

## Rules
- No Co-Authored-By and no AI attribution anywhere.
- Copy stays short, blunt and funny. If a sentence could sit on any agency's site, delete it.
- Contact is reachable within one tap at every scroll position.
- Never hijack scroll speed or trap the visitor. Pinned scenes last 3 screens at most.
- Phones get their own composition, not a shrunk desktop. Nothing overflows at 360px.
- Keyboard works everywhere, focus is visible, contrast is at least 4.5:1 for text.
- Reduced motion gets a complete static page.

## Done means
- 60fps scrolling on a mid-range Android. Profile it and show me the numbers.
- Lighthouse mobile: performance 85+, accessibility 95+.
- No console errors. Tested in Chrome, Safari and Firefox.
- The QR code still scans from a phone.
- Screenshots of every section at 1440, 820 and 390px, reviewed by you before you say it's finished.

Work one phase at a time. After each one, show me what changed, tell me honestly what still looks weak, and wait for my go.
