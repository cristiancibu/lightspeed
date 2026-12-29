// The picture that chat apps and social sites show for a link: one for each
// page, with its component running. Chrome takes them from the built site.
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { withChrome } from "./chrome.ts"
import { base, serve } from "./serve.ts"

export type Card = {
  /** The page's address in the site, without a slash first. */
  path: string
  title: string
  summary: string
  /** A demo to show. Without one, the card shows the bolt. */
  demo?: { slug: string; height: number; open?: string }
  /** Whether it shows the wall of examples, from the app in apps/showcase. */
  wall?: boolean
}
/** What Lightspeed is, in a few words: under the logo on every card but the one that has it as its title. */
export const motto = "The UI system made for Exact"
export const size = { width: 1200, height: 630 }
export const cardOf = (path: string) => `cards/${path || "home"}.png`

/** The component alone, see-through, for the links to the next and the previous page. */
export const peekOf = (path: string, scheme: "light" | "dark") => `cards/peek/${path}-${scheme}.webp`
export const peek = { width: 480, height: 320 }

const escape = (s: string) => s.replace(/`/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;")

// The panel leans like the bars of the logo, which run beside it.
const page = (card: Card) => {
  return `<!doctype html><meta charset="utf-8"><style>
${[["Regular", 400], ["SemiBold", 600]].map(([name, weight]) => `@font-face{font-family:Inter;src:url("${base}/assets/fonts/Inter-${name}.woff2");font-weight:${weight}}`).join("")}
*{box-sizing:border-box}:root{color-scheme:light}
body{position:relative;width:1200px;height:630px;margin:0;overflow:hidden;background:#000;color:#fff;font-family:Inter}
.words{position:absolute;inset:60px auto 60px 60px;width:372px;display:flex;flex-direction:column}
.words img{width:270px}.words small{margin-top:14px;font-size:19px;line-height:1.3;color:#8f8f98}h1{margin:auto 0 18px;font-size:${/\w{11}/.test(card.title) ? 45 : 53}px;line-height:1.02;letter-spacing:-.04em;font-weight:600;text-wrap:balance}
p{width:350px;margin:0 0 4px;font-size:24px;line-height:1.35;color:#c9c9d0;text-wrap:pretty}
.bar,.panel{position:absolute;inset:0;background:#fff}
.bar.a{clip-path:polygon(585px 0,597px 0,447px 100%,435px 100%)}.bar.b{clip-path:polygon(611px 0,633px 0,483px 100%,461px 100%)}
.panel{clip-path:polygon(647px 0,100% 0,100% 100%,497px 100%);background:radial-gradient(closest-side,#fff 60%,transparent) 583px 0/617px 630px no-repeat,radial-gradient(#c8c8c8 1.2px,transparent 1.2px) 0 0/22px 22px #fff}
iframe{position:absolute;left:590px;top:0;width:600px;height:630px;border:0;transform-origin:0 0}
.all{background:#f1f1f3}iframe.wall{left:707px;top:-172px;width:920px;height:1600px;transform:rotate(13.4deg) scale(.62)}
.bolt{position:absolute;left:660px;top:75px;width:480px}
.peek,.peek .panel{background:none}.peek .panel{clip-path:none}.peek :is(.bar,.words){display:none}
</style><div class="bar a"></div><div class="bar b"></div><div class="panel${card.wall ? " all" : ""}">${card.wall ? `<iframe class="wall" src="${base}/demo/app-examples"></iframe>` : card.demo ? `<iframe src="${base}/demo/${card.demo.slug}"></iframe>` : `<img class="bolt" src="${base}/assets/lightspeed-bolt-black.svg">`}</div>
<div class="words"><img src="${base}/assets/lightspeed-logo-white.svg">${card.title === motto ? "" : `<small>${motto}</small>`}<h1>${escape(card.title)}</h1><p>${escape(card.summary)}</p></div>`
}

// The examples on the home page's card, column by column. The first and the last of a column are partly out of the picture.
const wall = [
  ["profile", "ticket", "upload", "files", "sound", "welcome"],
  ["bill", "invoices", "tag", "danger", "questions"],
  ["reviews", "editor", "trip", "invite", "finder"],
]

// Waits for the demo, then opens what the page is about.
const ready = (height = 630, open?: string) => `(async () => {
  await document.fonts.ready
  const frame = document.querySelector("iframe")
  if (!frame) return "ok"
  const until = async test => { for (let i = 0; i < 100; i++) { const found = test(); if (found) return found; await new Promise(r => setTimeout(r, 50)) } }
  const page = () => frame.contentDocument
  if (!(await until(() => page().readyState === "complete" && page().querySelector("main")?.innerText !== undefined && page().querySelector("main *")))) return "the demo didn't start"
  page().body.style.setProperty("background", "transparent", "important")
  page().documentElement.style.background = "transparent"
  await page().fonts.ready
  if (frame.className === "wall") {
    // The examples alone, without the app's bar and the round buttons on their corners, in columns that lean like the bars.
    const order = ${JSON.stringify(wall)}
    const example = id => page().querySelector("[data-testid=look-" + id + "]")?.parentElement.parentElement
    if (!(await until(() => order.flat().every(example)))) return "an example is missing: " + order.flat().filter(id => !example(id)).join(", ")
    page().head.insertAdjacentHTML("beforeend", "<style>header,[data-testid^=look-]{display:none!important}*{animation:none!important}#page,[data-testid=content]{overflow:visible!important;padding:0!important}.example>:first-child{background:#fff!important;box-shadow:0 1px 2px rgb(0 0 0/.05),0 10px 24px rgb(0 0 0/.06)!important}</style>")
    const row = example(order[0][0]).parentElement.parentElement
    row.style.flexWrap = "nowrap"
    for (const [i, column] of [...row.children].entries()) {
      if (!order[i]) column.style.display = "none"
      else for (const id of order[i]) { example(id).classList.add("example"); column.append(example(id)) }
    }
    await new Promise(r => setTimeout(r, 900))
    return "ok"
  }
  // Small components are drawn larger, up to twice their size.
  const middle = [...page().querySelectorAll("main *")].find(e => frame.contentWindow.getComputedStyle(e).justifyContent === "center")
  const box = middle.firstElementChild.getBoundingClientRect()
  const scale = Math.min(${open ? 1.7 : 2}, 560 / (box.width + 24), ${open ? 630 / height : "630 / (box.height + 90)"})
  Object.assign(frame.style, { width: 610 / scale + "px", height: 630 / scale + "px", transform: "scale(" + scale + ")" })
  await new Promise(r => setTimeout(r, 500))
  const name = ${JSON.stringify(open ?? "")}
  if (name) {
    const button = [...page().querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.innerText).trim() === name || b.innerText.trim() === name)
    if (!button) return "no button is called " + name + ": " + [...page().querySelectorAll("button")].map(b => b.getAttribute("aria-label") ?? b.innerText).join(", ")
    const before = page().body.innerHTML
    button.click()
    if (!(await until(() => page().body.innerHTML !== before))) return "pressing " + name + " showed nothing"
    page().activeElement?.blur()
    if (page().querySelector("dialog[open]")) {
      // The shade behind a dialog also fills the corner that the lean leaves.
      const extra = 100 / scale + "px"
      Object.assign(frame.style, { left: "490px", width: 710 / scale + "px" })
      page().head.insertAdjacentHTML("beforeend", "<style>dialog[open]{width:calc(100vw - " + extra + ")!important;margin-left:" + extra + "!important;overflow:visible!important}dialog[open] [aria-hidden]{left:-" + extra + "!important}</style>")
    }
    await new Promise(r => setTimeout(r, 500))
  }
  // Pictures that load, and what fades or slides in. A spinner never ends, so it isn't waited for.
  const moving = () => page().getAnimations().filter(a => a.effect.getComputedTiming().endTime !== Infinity && a.playState !== "finished")
  if (!(await until(() => [...page().images].every(i => i.complete) && !moving().length))) return "it didn't finish appearing"
  await new Promise(r => frame.contentWindow.requestAnimationFrame(() => frame.contentWindow.requestAnimationFrame(r)))
  return "ok"
})()`

// Leaves only the component, in one scheme. A frame is see-through only while its page has its own scheme.
const alone = (scheme: string) => `(async () => {
  document.body.classList.add("peek")
  const page = document.querySelector("iframe").contentDocument.documentElement
  document.documentElement.style.colorScheme = page.style.colorScheme = "${scheme}"
  await new Promise(r => setTimeout(r, 300))
})()`

export async function drawCards(folder: string, cards: Card[]) {
  const server = serve(folder, 0, path => (path.startsWith("/card/") ? page(cards[Number(path.slice(6))]) : undefined))
  const problems: string[] = []
  const queue = cards.map((card, i) => [card, i] as const)
  try {
    await withChrome(async open => {
      const worker = async () => {
        const tab = await open()
        await tab.send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false })
        await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] })
        for (let next = queue.shift(); next; next = queue.shift()) {
          const [card, i] = next
          await tab.go(`http://127.0.0.1:${server.port}/card/${i}`)
          const answer = await tab.run(ready(card.demo?.height, card.demo?.open))
          if (answer !== "ok") {
            problems.push(`${card.path || "the home page"}: ${answer}`)
            continue
          }
          const to = join(folder, cardOf(card.path))
          mkdirSync(dirname(to), { recursive: true })
          writeFileSync(to, Buffer.from((await tab.send("Page.captureScreenshot", { format: "png" })).data, "base64"))
          if (!card.demo) continue
          await tab.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })
          for (const scheme of ["light", "dark"] as const) {
            await tab.run(alone(scheme))
            const { data } = await tab.send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 590, y: 115, width: 600, height: 400, scale: peek.width / 600 } })
            const file = join(folder, peekOf(card.path, scheme))
            mkdirSync(dirname(file), { recursive: true })
            writeFileSync(file, Buffer.from(data, "base64"))
          }
          await tab.send("Emulation.setDefaultBackgroundColorOverride")
        }
        tab.close()
      }
      await Promise.all(Array.from({ length: 5 }, worker))
    })
    if (problems.length) throw new Error(`Some link pictures failed.\n${problems.join("\n")}`)
  } finally {
    server.stop(true)
  }
}
