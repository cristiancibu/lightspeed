// Draws the README's pictures into assets/: the banner, where the logo makes its entrance over and over, and the
// examples in light and dark. It needs a built site (bun run docs:build), Chrome, and img2webp and cwebp from libwebp.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { withChrome } from "./chrome.ts"
import { motto } from "./cards.ts"
import { length } from "./logo.ts"
import { base, serve } from "./serve.ts"

const root = join(import.meta.dir, "..")
const assets = join(root, "assets")
const frames = mkdtempSync(join(tmpdir(), "lightspeed-readme-"))
const run = (...command: string[]) => {
  const done = Bun.spawnSync(command)
  if (!done.success) throw new Error(`${command[0]} failed: ${done.stderr}`)
}

// The banner. In between two entrances the name goes back into the bolt, so that the next one starts where this one ends.
const banner = { width: 1280, height: 400, scale: 1.5 }
const fps = 50
const leave = 0.5
/** How long the finished logo stays, and how long the bolt stands alone, in milliseconds. */
const [stay, rest] = [5200, 420]
const script = await Bun.build({
  entrypoints: ["banner"],
  plugins: [{
    name: "banner",
    setup(build) {
      build.onResolve({ filter: /^banner$/ }, () => ({ path: join(import.meta.dir, "banner.ts"), namespace: "made" }))
      build.onLoad({ filter: /.*/, namespace: "made" }, () => ({
        resolveDir: import.meta.dir,
        loader: "ts",
        contents: `import { player } from "${join(import.meta.dir, "logo.ts")}"
const logo = document.querySelector(".logo"), plain = logo.querySelector("span")
const ready = player(logo, "${base}/assets/lightspeed-logo-white.svg", 8)
const painted = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
window.enter = async t => { (await ready).draw("line", t); await painted(); return "ok" }
// The name is cut along the lean of the bars. At 0 all of it shows, at 1 only the bolt.
window.leave = async k => {
  logo.querySelector("canvas")?.remove()
  plain.style.opacity = ""
  const x = 108 - k * 92
  plain.style.clipPath = k ? "polygon(-5% -20%," + (x + 3) + "% -20%," + (x - 3) + "% 120%,-5% 120%)" : ""
  await painted()
  return "ok"
}`,
      }))
    },
  }],
})
const bannerPage = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url("${base}/assets/fonts/Inter-Medium.woff2");font-weight:500}
*{box-sizing:border-box}body{margin:0}main{position:relative;width:1280px;height:400px;overflow:hidden;border-radius:24px;background:#000;color:#fff;font-family:Inter}
.big{position:absolute;left:789px;top:-28px;width:456px}
.logo{position:absolute;left:72px;top:117px;color:rgb(255,255,255);display:flex}
.logo span{width:563.1px;height:69px;background:currentColor;mask:url("${base}/assets/lightspeed-logo-white.svg") 0 50%/calc(100%*179/180) 100% no-repeat}
p{position:absolute;left:76px;top:222px;margin:0;font:500 28px/38px Inter;letter-spacing:-.01em;color:#d1d1d6}
</style><main><img class="big" src="${base}/assets/lightspeed-bolt-white.svg"><div class="logo"><span></span></div><p>${motto}</p></main><script type="module">${await script.outputs[0].text()}</script>`

// The examples, as the app shows them, without its bar and the round buttons on the cards.
// What is around the cards is see-through, and the last ones fade out, so they stand on GitHub's own page.
const wall = { width: 1000, height: 940, scale: 2 }
const columns = [
  ["invite", "files", "questions", "profile"],
  ["ticket", "upload", "sound", "welcome"],
  ["tag", "invoices", "danger", "trip"],
]
const arrange = `(async () => {
  const until = async test => { for (let i = 0; i < 100; i++) { const found = test(); if (found) return found; await new Promise(r => setTimeout(r, 50)) } }
  const order = ${JSON.stringify(columns)}
  const example = id => document.querySelector("[data-testid=look-" + id + "]")?.parentElement.parentElement
  if (!(await until(() => order.flat().every(example)))) return "an example is missing: " + order.flat().filter(id => !example(id)).join(", ")
  await document.fonts.ready
  document.head.insertAdjacentHTML("beforeend", "<style>header,[data-testid^=look-]{display:none!important}*{animation:none!important}#page,[data-testid=content]{overflow:visible!important;padding:0!important}[data-testid=content]{max-width:none!important}html,body{background:transparent!important}body{overflow:hidden!important;-webkit-mask:linear-gradient(#000 calc(100vh - 190px),transparent calc(100vh - 6px))}.card{border-radius:13px;background:var(--fill)}</style>")
  document.documentElement.style.setProperty("--fill", matchMedia("(prefers-color-scheme: dark)").matches ? "#0a0a0a" : "#fff")
  const row = example(order[0][0]).parentElement.parentElement
  for (let e = row; e; e = e.parentElement) e.style.setProperty("background", "transparent", "important")
  Object.assign(row.style, { flexWrap: "nowrap", padding: "2px", gap: "20px" })
  for (const [i, column] of [...row.children].entries()) {
    column.style.gap = "20px"
    const mine = (order[i] ?? []).map(example)
    if (!mine.length) column.style.display = "none"
    for (const card of [...column.children]) if (!mine.includes(card)) card.dataset.out = ""
    for (const card of mine) { delete card.dataset.out; card.firstElementChild.classList.add("card"); column.append(card) }
  }
  for (const card of document.querySelectorAll("[data-out]")) card.style.display = "none"
  await new Promise(r => setTimeout(r, 900))
  return "ok"
})()`

const server = serve(join(import.meta.dir, "dist"), 0, path => (path === "/banner" ? bannerPage : undefined))
const at = `http://127.0.0.1:${server.port}`
try {
  await withChrome(async open => {
    const tab = await open()
    const ok = async (code: string) => {
      const answer = await tab.run(code)
      if (answer !== "ok") throw new Error(String(answer))
    }
    const shoot = async (file: string) => writeFileSync(file, Buffer.from((await tab.send("Page.captureScreenshot", { format: "png" })).data, "base64"))
    const size = ({ width, height, scale }: typeof wall) => tab.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false })

    await size(wall)
    await tab.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })
    for (const scheme of ["light", "dark"]) {
      await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] })
      await tab.go(`${at}${base}/demo/app-examples`)
      await ok(arrange)
      const png = join(frames, `${scheme}.png`)
      await shoot(png)
      run("cwebp", "-quiet", "-q", "88", "-m", "6", "-sharp_yuv", png, "-o", join(assets, `examples-${scheme}.webp`))
    }

    await size(banner)
    await tab.go(`${at}/banner`)
    await ok(`document.fonts.ready.then(() => "ok")`)
    const film: string[] = []
    const add = async (ms: number) => {
      const file = join(frames, `${String(film.length).padStart(4, "0")}.png`)
      await shoot(file)
      film.push("-d", String(ms), file)
    }
    const tick = Math.round(1000 / fps)
    // It begins with the finished logo, which is also what a reader sees who has motion turned off.
    await ok("leave(0)")
    await add(stay)
    run("cwebp", "-quiet", "-lossless", "-m", "6", join(frames, "0000.png"), "-o", join(assets, "banner-still.webp"))
    const out = Math.round(leave * fps)
    for (let i = 1; i <= out; i++) {
      await ok(`leave(${(i / out) ** 2.2})`)
      await add(i === out ? rest : tick)
    }
    for (let i = Math.round(0.2 * fps); i / fps < length.line; i++) {
      await ok(`enter(${i / fps})`)
      await add(tick)
    }
    run("img2webp", "-loop", "0", "-min_size", ...film.flatMap((part, i) => (i % 3 === 0 ? ["-lossy", "-q", "90", "-m", "4", part] : [part])), "-o", join(assets, "banner.webp"))
  })
} finally {
  server.stop(true)
  if (process.env.KEEP) console.log(frames)
  else rmSync(frames, { recursive: true, force: true })
}
for (const name of ["banner", "banner-still", "examples-light", "examples-dark"]) console.log(`${name}.webp  ${Math.round(Bun.file(join(assets, `${name}.webp`)).size / 1024)} KB`)
