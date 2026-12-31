import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Runs the functions in api/ inside `npm run dev`, so the form works on localhost too. Vercel runs them itself. */
const functions = (): Plugin => ({
  name: 'functions',
  apply: 'serve',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), ['RESEND_', 'MAIL_']))
    server.middlewares.use('/api/message', async (req, res) => {
      const chunks: Buffer[] = []
      for await (const chunk of req) chunks.push(chunk)
      const api = (await server.ssrLoadModule('/api/message.ts')) as typeof import('./api/message')
      const response =
        req.method === 'POST'
          ? await api.POST(
              new Request(`http://${req.headers.host}/api/message`, {
                method: 'POST',
                headers: req.headers as Record<string, string>,
                body: Buffer.concat(chunks),
              }),
            )
          : new Response(null, { status: 405 })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    })
  },
})

/** Link previews need full addresses. Vercel knows the site's own, so they are filled in at build time. */
const address = (): Plugin => ({
  name: 'address',
  transformIndexHtml(html) {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
    if (!host) return
    const site = `https://${host}`
    return {
      html: html.replace('content="/og.png"', `content="${site}/og.png"`),
      tags: [
        { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' },
        { tag: 'meta', attrs: { property: 'og:url', content: `${site}/` }, injectTo: 'head' },
      ],
    }
  },
})

export default defineConfig({
  plugins: [react(), functions(), address()],
  define: {
    // Counting only happens on Vercel. Its build says where the script lives, so ad blockers miss it less often.
    __ON_VERCEL__: JSON.stringify(!!process.env.VERCEL),
    __COUNTER__: JSON.stringify(
      process.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG ?? process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG ?? '',
    ),
  },
  // Bundle everything into the prerender build, so Node never has to resolve gsap's files itself.
  ssr: { noExternal: true },
})
