# Bcard

Rohith A's business card website. Vite, React and TypeScript, with GSAP and Lenis.

```sh
npm install
npm run dev      # work on it
npm run build    # type-check, build and prerender into dist/
npm run preview  # look at the build
```

## Setting up the contact form

`api/message.ts` checks each message and emails it through [Resend](https://resend.com). Until it has a key, the form tells people to use their own email instead.

1. Sign up at Resend with the address in `src/lib/env.ts`. Without a verified domain, Resend only delivers to the address you signed up with.
2. Make an API key with "Sending access" only. Never commit it.
3. In Vercel, open the project's Environment Variables and add `RESEND_API_KEY`. Redeploy.
4. To test on your own machine, put `RESEND_API_KEY=...` in a file called `.env.local`. Git ignores it.

Optional: `MAIL_TO` sends messages somewhere else. `MAIL_FROM` changes the sender once a domain is verified, like `Bcard <hi@example.com>`.

## Two switches in the Vercel dashboard

- **Rate limit.** The function allows 3 messages per person and 20 in total every ten minutes, but each running copy counts for itself. For a limit nobody gets around, open Firewall, Configure, New Rule: if Request Path equals `/api/message`, then Rate Limit, 600 seconds, 5 requests, by IP. The free plan includes one rule like this.
- **Counting.** Turn on Web Analytics, then redeploy. No cookies. Named events cost money, so card flips, sent messages and copied emails show up in the Pages list as `/card-flipped`, `/message-sent` and `/email-copied`.

`PROMPT.md` is the brief for the next version. `CLAUDE.md` holds the design and git rules.

The hanging card uses the physics of the [React Bits](https://reactbits.dev) Lanyard, see `src/components/lanyard/LICENSE.md`.
Fonts: Dela Gothic One, Onest and Sedgwick Ave Display, all under the SIL Open Font License.
