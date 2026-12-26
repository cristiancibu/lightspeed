// Shows docs/dist the way GitHub Pages serves it.
import { join } from "node:path"

export const base = (process.env.BASE ?? "/lightspeed").replace(/\/$/, "")
/** Serves the site in `folder`. `extra` answers first, for pages that aren't in it. */
export const serve = (folder: string, port: number, extra?: (path: string) => string | undefined) =>
  Bun.serve({
    port,
    hostname: "127.0.0.1",
    async fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname)
      const made = extra?.(path)
      if (made) return new Response(made, { headers: { "content-type": "text/html; charset=utf-8" } })
      if (path === base || (path === "/" && base)) return Response.redirect(`${base}/`)
      const name = path.startsWith(`${base}/`) ? path.slice(base.length + 1) : ""
      for (const file of name ? [name, `${name}.html`] : path === `${base}/` ? ["index.html"] : []) {
        const found = Bun.file(join(folder, file))
        if (!file.includes("..") && (await found.exists())) return new Response(found)
      }
      return new Response(Bun.file(join(folder, "404.html")), { status: 404 })
    },
  })

if (import.meta.main) console.log(`http://127.0.0.1:${serve(join(import.meta.dir, "dist"), Number(process.env.PORT ?? 4321)).port}${base}/`)
