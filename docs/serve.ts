// Shows docs/dist the way GitHub Pages serves it.
import { join } from "node:path"
const base = (process.env.BASE ?? "/lightspeed").replace(/\/$/, "")
const dist = join(import.meta.dir, "dist")
const server = Bun.serve({
  port: Number(process.env.PORT ?? 4321),
  hostname: "127.0.0.1",
  async fetch(request) {
    const path = decodeURIComponent(new URL(request.url).pathname)
    if (path === base || (path === "/" && base)) return Response.redirect(`${base}/`)
    const name = path.startsWith(`${base}/`) ? path.slice(base.length + 1) : ""
    for (const file of name ? [name, `${name}.html`] : path === `${base}/` ? ["index.html"] : []) {
      const found = Bun.file(join(dist, file))
      if (!file.includes("..") && (await found.exists())) return new Response(found)
    }
    return new Response(Bun.file(join(dist, "404.html")), { status: 404 })
  },
})
console.log(`http://127.0.0.1:${server.port}${base}/`)
