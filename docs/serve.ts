// Shows docs/dist the way GitHub Pages serves it.
import { join } from "node:path"

export const base = (process.env.BASE ?? "/lightspeed").replace(/\/$/, "")
/** Serves the site in `folder`. `extra` answers first, for pages that aren't in it. */
export const serve = (folder: string, port: number, extra?: (path: string) => string | undefined | Promise<string | undefined>) =>
  Bun.serve({
    port,
    hostname: "127.0.0.1",
    async fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname)
      const made = await extra?.(path)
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

// The logo's entrances, to compare them. Only here: it isn't part of the site.
const preview = async () => {
  const built = await Bun.build({ entrypoints: [join(import.meta.dir, "logo-preview.ts")] })
  const part = (kind: string, title: string) => `<section><header><h2>${title}</h2><button data-play="${kind}">Play</button><input type="range" max="1000" value="1000" data-kind="${kind}" aria-label="${title}, moment by moment"></header>
${["light", "dark"].map(s => `<div class="${s}"><a class="logo big" data-kind="${kind}"><span></span></a></div>`).join("")}<div class="light small"><a class="logo" data-kind="${kind}"><span></span></a></div><div class="dark small"><a class="logo" data-kind="${kind}"><span></span></a></div></section>`
  return `<!doctype html><meta charset="utf-8"><title>Logo entrances</title><link rel="stylesheet" href="fonts.css"><style>
body{margin:0;padding:28px;font:15px Inter;background:#e9e9e9;color:#111}section{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 34px}header{grid-column:1/-1;display:flex;gap:14px;align-items:center}h2{margin:0;font-size:20px}input{flex:1}
button{padding:8px 16px;border:0;border-radius:99px;background:#fff;font:500 14px Inter;cursor:pointer}[aria-pressed=true],[data-play]{background:#111;color:#fff}nav{display:flex;gap:8px;align-items:center;margin-bottom:24px}
section>div{display:grid;place-items:center;height:210px;border-radius:14px;overflow:hidden}.light{background:rgb(255,255,255);color:rgb(10,10,10)}.dark{background:rgb(10,10,10);color:rgb(250,250,250)}section>.small{height:84px}
.logo{position:relative;display:inline-flex}.logo span{width:180px;height:22px;background:currentColor;mask:url("assets/lightspeed-logo-black.svg") 0 50%/calc(100%*179/180) 100% no-repeat}.big span{width:360px;height:44px}@media(min-width:1300px){.big span{width:540px;height:66px}}
</style><nav>Speed <button data-speed="1" aria-pressed="true">Real</button><button data-speed="0.4">Slow</button><button data-speed="0.15">Very slow</button></nav>
${part("bullet", "1. Bullet")}${part("line", "2. Line")}<script type="module">${await built.outputs[0].text()}</script>`
}
if (import.meta.main) console.log(`http://127.0.0.1:${serve(join(import.meta.dir, "dist"), Number(process.env.PORT ?? 4321), path => (path === `${base}/logo` ? preview() : undefined)).port}${base}/`)
