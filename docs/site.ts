// The site's own script: copy buttons, light and dark, the demos, the list of headings, the search and the theme builder.
import { player, type Kind, type Player } from "./logo.ts"
import { checkTheme, fromShadcn, themeOf, type ThemeFile, type Tokens } from "../packages/ui/theme/theme.ts"
import { paint } from "./paint.ts"
import { startWith, themePrompt } from "./prompts.ts"
import { barCode, barPrompt, readBar } from "./menus.ts"
import { readMade, tabsCode, tabsPrompt } from "./tabs.ts"
import { home } from "./home.ts"

/** Changes the words of a button and leaves its icon. */
const label = (button: Element, text: string) => (button.querySelector("span")!.textContent = text)
/** Copies what `text` gives, and says so on the button for a moment. */
const copies = (button: HTMLButtonElement, text: () => string | Promise<string>) => {
  const word = button.querySelector("span")!.textContent!
  let back = 0
  button.onclick = async () => {
    try {
      // Safari only lets a page copy what it fetches when the promise is handed over during the press.
      const what = text()
      await (typeof what === "string" ? navigator.clipboard.writeText(what) : navigator.clipboard.write([new ClipboardItem({ "text/plain": what.then(t => new Blob([t], { type: "text/plain" })) })]))
      button.classList.add("done")
      label(button, "Copied")
    } catch {
      label(button, button.matches(".copy") ? "Select it to copy" : "Couldn't copy")
    }
    clearTimeout(back)
    back = window.setTimeout(() => {
      button.classList.remove("done")
      label(button, word)
    }, 1600)
  }
}
for (const button of document.querySelectorAll<HTMLButtonElement>(".copy")) copies(button, () => button.parentElement!.querySelector("code")!.textContent!)
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) copies(button, () => document.querySelector(button.dataset.copy!)!.textContent!)
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-say]")) copies(button, () => button.dataset.say!)
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-fetch]")) copies(button, () => fetch(button.dataset.fetch!).then(answer => (answer.ok ? answer.text() : Promise.reject())))

// The installation page writes the prompt as you type your idea.
const idea = document.querySelector<HTMLElement>(".idea")
if (idea) {
  const wish = idea.querySelector("textarea")!
  const code = idea.querySelector("code")!
  const chosen = [...idea.querySelectorAll<HTMLButtonElement>("[data-place]")]
  const seeds = [...idea.querySelectorAll<HTMLButtonElement>("[data-seed]")]
  const write = () => {
    code.textContent = startWith(wish.value, chosen.filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.place!))
    for (const b of seeds) b.setAttribute("aria-pressed", String(wish.value === b.dataset.seed))
    idea.classList.toggle("full", !!wish.value.trim())
  }
  wish.oninput = write
  for (const b of chosen) b.onclick = () => (b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")), write())
  for (const b of seeds) b.onclick = () => ((wish.value = b.dataset.seed!), write())
  // The browser may bring back what was typed before a reload.
  write()
}

const said = document.querySelector<HTMLElement>(".said")!
let hush = 0
const say = (text: string) => {
  said.textContent = text
  said.classList.add("on")
  clearTimeout(hush)
  hush = window.setTimeout(() => said.classList.remove("on"), 1800)
}
for (const hash of document.querySelectorAll<HTMLAnchorElement>(".hash"))
  hash.addEventListener("click", event => {
    // The title's link is the page itself, which must not load again.
    if (!hash.hash) event.preventDefault()
    const address = new URL(hash.getAttribute("href")!, location.href.replace(/(\.html)?([?#].*)?$/, "")).href
    navigator.clipboard.writeText(address).then(() => say("Link copied"), () => say("The link is in the address bar"))
  })

// A link to the page that is already open goes to its top. It doesn't load the page again.
const bare = (path: string) => path.replace(/(\/index)?\.html$/, "").replace(/\/$/, "")
addEventListener("click", event => {
  const a = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]")
  if (!a || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || a.target) return
  if (a.hash || a.origin !== location.origin || bare(a.pathname) !== bare(location.pathname)) return
  event.preventDefault()
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search)
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
})

// The page follows the system until the switch says otherwise. Switching back to the system's own scheme follows it again.
const root = document.documentElement
const system = matchMedia("(prefers-color-scheme: dark)")
const KEY = "lightspeed-scheme"
const kept = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const isDark = () => root.dataset.scheme === "dark"
const toggle = document.querySelector<HTMLButtonElement>(".scheme")!
const schemeListeners: (() => void)[] = [() => toggle.setAttribute("aria-checked", String(isDark()))]
const setDark = (dark: boolean) => {
  // Nothing fades from one scheme to the other.
  root.classList.add("switching")
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("switching")))
  root.dataset.scheme = dark ? "dark" : "light"
  for (const listener of schemeListeners) listener()
}
toggle.onclick = () => {
  setDark(!isDark())
  try {
    if (isDark() === system.matches) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, root.dataset.scheme!)
  } catch {}
}
const follow = () => setDark(kept() ? kept() === "dark" : system.matches)
system.addEventListener("change", follow)
addEventListener("storage", follow) // Another tab changed it.
addEventListener("pageshow", follow)

// Each demo can be seen at a phone's width and in the other colour scheme.
for (const figure of document.querySelectorAll<HTMLElement>("figure.demo")) {
  const view = figure.querySelector("iframe")!
  const [phone, scheme, restart, full] = ["phone", "scheme", "restart", "full"].map(name => figure.querySelector<HTMLButtonElement>(`[data-do=${name}]`)!)
  let other = false
  const tone = () => {
    label(scheme, isDark() ? "Light" : "Dark")
    const page = view.contentDocument?.documentElement
    if (page) page.style.colorScheme = isDark() !== other ? "dark" : "light"
  }
  phone.onclick = () => phone.setAttribute("aria-pressed", String(figure.classList.toggle("phone")))
  scheme.onclick = () => {
    other = !other
    scheme.setAttribute("aria-pressed", String(other))
    tone()
  }
  restart.onclick = () => {
    // The builder keeps its choices. Starting over forgets them.
    if (full) for (const key of Object.keys(localStorage)) if (key.startsWith("exact:persist:") && key.includes(":dev.lightspeed.builder:")) localStorage.removeItem(key)
    view.contentWindow!.location.reload()
  }
  view.addEventListener("load", tone)
  schemeListeners.push(tone)
  if (full) {
    // It fills the window rather than the screen: iPhones have no full screen for pages.
    const shut = figure.querySelector<HTMLButtonElement>("[data-do=close]")!
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    let round = 0
    // Stays in the page while the builder is out of it, so that nothing behind it moves.
    const place = document.createElement("div")
    place.className = "place"
    const fill = (on: boolean) => {
      if (on === figure.classList.contains("full")) return
      const turn = () => {
        if (on) {
          place.style.height = `${figure.offsetHeight}px`
          figure.before(place)
        } else place.remove()
        figure.classList.toggle("full", on)
        root.classList.toggle("held", on)
        // The button that was pressed leaves, and the one that undoes it takes over.
        ;(on ? shut : full).focus({ preventScroll: true })
      }
      if (calm.matches || !document.startViewTransition) return turn()
      // The browser draws the box as it was and as it will be, and grows one into the other. The builder itself is laid
      // out once, not at every step. A press on the way there turns it round.
      const mine = ++round
      root.classList.add("growing")
      document.startViewTransition(turn).finished.finally(() => {
        if (mine === round) root.classList.remove("growing")
      })
    }
    full.onclick = () => fill(true)
    shut.onclick = () => fill(false)
    const leave = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) fill(false)
    }
    addEventListener("keydown", leave)
    // Inside the builder, Escape first closes what is open there.
    const inside = () => {
      const page = view.contentDocument
      page?.addEventListener("keydown", event => {
        if (!page.querySelector("dialog[open],:popover-open,[aria-expanded=true]")) leave(event)
      }, true)
    }
    view.addEventListener("load", inside)
    if (view.contentDocument?.readyState === "complete") inside()
  }
  // The choice of platform. There is one for now, so it only opens and closes.
  const place = figure.querySelector<HTMLElement>(".platform")!
  const [chooser, choices] = [place.querySelector("button")!, place.querySelector<HTMLElement>("[role=menu]")!]
  const items = [...choices.querySelectorAll("button")]
  const reveal = (on: boolean) => {
    choices.hidden = !on
    chooser.setAttribute("aria-expanded", String(on))
    if (on) items[0].focus({ preventScroll: true })
  }
  chooser.onclick = () => reveal(choices.hidden)
  for (const item of items) item.onclick = () => {
    if (item.getAttribute("aria-disabled") === "true") return
    reveal(false)
    chooser.focus()
  }
  place.onkeydown = event => {
    if (choices.hidden) return
    if (event.key === "Escape") {
      event.preventDefault()
      reveal(false)
      chooser.focus()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      items[(items.indexOf(document.activeElement as HTMLButtonElement) + 1) % items.length].focus()
    }
  }
  place.addEventListener("focusout", event => {
    if (event.relatedTarget && !place.contains(event.relatedTarget as Node)) reveal(false)
  })
  addEventListener("pointerdown", event => {
    if (!place.contains(event.target as Node)) reveal(false)
  })
  addEventListener("blur", () => reveal(false)) // A press inside a demo.
  // A dialog belongs over the whole page, not over its demo's box. While one is open, the frame covers the window, see-through,
  // and the demo in it stays exactly where it was.
  if (!figure.classList.contains("builder")) {
    const hold = document.createElement("div")
    hold.className = "hold"
    const lift = (page: Document, on: boolean) => {
      page.getElementById("lift")?.remove()
      if (on) {
        const { left, top, width, height } = view.getBoundingClientRect()
        const sheet = page.createElement("style")
        sheet.id = "lift"
        sheet.textContent = `html,body{background:none!important}body{position:fixed!important;left:${left}px;top:${top}px;width:${width}px;height:${height}px;overflow:hidden}[style*="min-height:100vh"],[style*="min-height: 100vh"]{min-height:${height}px!important}`
        page.head.append(sheet)
        hold.style.height = `${height}px`
        hold.style.colorScheme = view.style.colorScheme = page.documentElement.style.colorScheme
        root.style.paddingRight = `${innerWidth - root.clientWidth}px`
        view.before(hold)
      } else {
        hold.remove()
        view.style.colorScheme = root.style.paddingRight = ""
      }
      view.classList.toggle("lifted", on)
      root.classList.toggle("held", on)
    }
    const watch = () => {
      const page = view.contentDocument
      if (!page?.body) return
      if (view.classList.contains("lifted")) lift(page, false)
      new MutationObserver(() => {
        const on = !!page.querySelector("dialog[open]") && !figure.matches(".phone,.full")
        if (on !== view.classList.contains("lifted")) lift(page, on)
      }).observe(page.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] })
    }
    view.addEventListener("load", watch)
    if (view.contentDocument?.readyState === "complete") watch()
  }
  figure.querySelector<HTMLElement>(".bar")!.inert = false
}
follow()

const side = document.querySelector<HTMLElement>(".side")
if (side) {
  const menu = side.querySelector("details")!
  const narrow = matchMedia("(max-width: 860px)")
  // On a phone the menu comes down over the page, and goes back up before it closes.
  const drop = (on: boolean) => {
    clearTimeout(going)
    if (on) {
      root.style.setProperty("--head", `${side.getBoundingClientRect().bottom}px`)
      menu.open = true
      void menu.offsetHeight
    } else going = window.setTimeout(() => (menu.open = !narrow.matches), still.matches ? 0 : 300)
    side.classList.toggle("shown", on)
    root.classList.toggle("held", on)
  }
  let going = 0
  menu.querySelector("summary")!.addEventListener("click", event => {
    event.preventDefault()
    drop(!side.classList.contains("shown"))
  })
  menu.querySelector("nav")!.addEventListener("click", event => {
    if (narrow.matches && (event.target as Element).closest("a")) drop(false)
  })
  addEventListener("keydown", event => {
    if (event.key === "Escape" && side.classList.contains("shown")) drop(false)
  })
  const fit = () => {
    if (side.classList.contains("shown")) drop(false)
    menu.open = !narrow.matches
  }
  narrow.addEventListener("change", fit)
  fit()
  const here = side.querySelector<HTMLElement>("[aria-current]")
  // The list stays where the last page left it: `stay` in build.ts puts it there. It moves only if this page's name is out of view.
  if (here && !narrow.matches) {
    const [top, bottom] = [here.offsetTop, here.offsetTop + here.offsetHeight]
    if (bottom > menu.scrollTop + menu.clientHeight || top < menu.scrollTop) menu.scrollTop = top - menu.clientHeight / 2
  }
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem("lightspeed-list", String(menu.scrollTop))
    } catch {}
  })
  // The sidebar folds to a rail and stays so, on the next page and the next visit. The page's head sets it before anything is drawn.
  const fold = side.querySelector<HTMLButtonElement>(".fold")!
  const slim = (on: boolean) => {
    root.classList.toggle("slim", on)
    const text = on ? "Expand the sidebar" : "Collapse the sidebar"
    fold.setAttribute("aria-expanded", String(!on))
    fold.setAttribute("aria-label", text)
    fold.title = text
  }
  const keep = (on: boolean) => {
    slim(on)
    try {
      if (on) localStorage.setItem("lightspeed-side", "closed")
      else localStorage.removeItem("lightspeed-side")
    } catch {}
    dispatchEvent(new Event("resize")) // "On this page" may have come or gone.
  }
  slim(root.classList.contains("slim"))
  fold.onclick = () => keep(!root.classList.contains("slim"))
  for (const button of side.querySelectorAll<HTMLButtonElement>(".rail button")) button.onclick = () => {
    keep(false)
    menu.scrollTop = document.getElementById(button.dataset.list!)!.offsetTop - 10
    fold.focus({ preventScroll: true })
  }
  const shade = () => side.classList.toggle("moved", menu.scrollTop > 2)
  menu.addEventListener("scroll", shade, { passive: true })
  shade()
}

const bar = document.querySelector<HTMLElement>(".float")!

// The pointer is a lamp held a little above the page. It follows the mouse on a spring, and each piece of glass turns its
// rim to face it: the closer to overhead the lamp is, the dimmer the turn, so the light swings round and never jumps.
const HEIGHT = 140 // How far above the page the lamp is, in pixels.
const PACE = 2400 // The fastest the lamp's goal moves, in pixels a second. Slower than this, the goal is the mouse itself.
const still = matchMedia("(prefers-reduced-motion: reduce)")
const panes = [...bar.querySelectorAll<HTMLElement>(".glass")]
let mouse: { x: number; y: number } | undefined
let sway = 0
/** Where the lamp hangs without a mouse: up to the left, or swung round by scrolling. */
const rest = () => {
  const box = bar.getBoundingClientRect()
  return { x: box.x + box.width / 2 - 700 * Math.cos(sway + 0.44), y: box.y + box.height / 2 - 700 * Math.sin(sway + 0.44) }
}
const lamp = { ...rest(), vx: 0, vy: 0 }
// What the lamp heads for. A mouse that is shaken wildly leaves it behind, so the light stays calm and then catches up.
const goal = { ...rest() }
let frame = 0
let before = 0
/** Turns each piece of glass to the lamp. The page's first lines of script do the same: see `carry` in build.ts. */
const shine = (now: number) => {
  const step = Math.min(32, now - before) / 1000
  before = now
  const to = mouse ?? rest()
  const [gx, gy] = [to.x - goal.x, to.y - goal.y]
  const share = !mouse ? 1 : Math.min(1, (PACE * step) / (Math.hypot(gx, gy) || 1))
  goal.x += gx * share
  goal.y += gy * share
  lamp.vx += ((goal.x - lamp.x) * 130 - lamp.vx * 18) * step
  lamp.vy += ((goal.y - lamp.y) * 130 - lamp.vy * 18) * step
  lamp.x += lamp.vx * step
  lamp.y += lamp.vy * step
  const boxes = panes.map(pane => pane.getBoundingClientRect())
  panes.forEach((pane, i) => {
    const box = boxes[i]
    const [x, y] = [lamp.x - box.x, lamp.y - box.y]
    const [dx, dy] = [x - box.width / 2, y - box.height / 2]
    pane.style.setProperty("--turn", `${Math.atan2(dx, -dy).toFixed(3)}rad`)
    pane.style.setProperty("--near", (Math.hypot(dx, dy) / Math.hypot(dx, dy, HEIGHT)).toFixed(3))
    pane.style.setProperty("--x", `${x.toFixed(1)}px`)
    pane.style.setProperty("--y", `${y.toFixed(1)}px`)
  })
  const moving = Math.hypot(to.x - lamp.x, to.y - lamp.y) > 0.5 || Math.hypot(lamp.vx, lamp.vy) > 5
  frame = moving ? requestAnimationFrame(shine) : 0
}
const light = () => {
  if (frame || still.matches) return
  before = performance.now()
  frame = requestAnimationFrame(shine)
}
const follows = (page: EventTarget, corner: () => { x: number; y: number }) =>
  page.addEventListener("pointermove", event => {
    const { pointerType, clientX, clientY } = event as PointerEvent
    if (pointerType !== "mouse") return
    const { x, y } = corner()
    const now = { x: x + clientX, y: y + clientY }
    if (!mouse) Object.assign(goal, now)
    mouse = now
    light()
  }, { passive: true })
follows(window, () => ({ x: 0, y: 0 }))
// The light goes on from page to page: each one leaves the lamp where it is for the next.
const LAMP = "lightspeed-lamp"
const take = () => {
  try {
    const left = JSON.parse(sessionStorage.getItem(LAMP) ?? "null")
    if (!left) return
    Object.assign(lamp, left.lamp)
    Object.assign(goal, left.goal)
    mouse = left.mouse
    light()
  } catch {}
}
addEventListener("pagehide", () => {
  try {
    if (!still.matches && bar.querySelector<HTMLElement>(".glass")!.style.length) sessionStorage.setItem(LAMP, JSON.stringify({ lamp, goal, mouse }))
  } catch {}
})
addEventListener("pageshow", event => {
  if (event.persisted) take() // Back and Forward show a page as it was left.
})
take()
// A demo is a page of its own, and keeps the mouse to itself.
for (const view of document.querySelectorAll<HTMLIFrameElement>(".demo iframe,.live iframe")) {
  const join = () => {
    if (!view.contentWindow) return
    follows(view.contentWindow, () => view.getBoundingClientRect())
    view.contentWindow.addEventListener("keydown", event => shortcut(event))
    view.contentWindow.addEventListener("pointerdown", () => shut())
  }
  view.addEventListener("load", join)
  if (view.contentDocument?.readyState === "complete") join()
}
// A mouse that leaves the window leaves the light where it went out.
addEventListener("scroll", () => {
  if (mouse) return
  sway = scrollY / 260
  light()
}, { passive: true })

// "On this page" marks the heading being read, or the one just picked, which may be too low to reach the top.
const marks = [...document.querySelectorAll<HTMLAnchorElement>(".toc li > a:first-child")]
if (marks.length) {
  const heads = marks.map(a => document.getElementById(a.hash.slice(1))!)
  let picked = -1
  const line = document.querySelector<HTMLElement>(".toc ul")!
  let last = -1
  // Moves the mark beside the line to an entry. The first time, it is just there.
  const run = (at: number) => {
    const { offsetTop: top, offsetHeight: height } = marks[at].parentElement!
    line.classList.toggle("up", at < last)
    line.style.setProperty("--from", `${top}px`)
    line.style.setProperty("--to", `${line.clientHeight - top - height}px`)
    if (last < 0) requestAnimationFrame(() => requestAnimationFrame(() => line.classList.add("run")))
    last = at
  }
  const mark = () => {
    const end = scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 2
    const at = picked >= 0 ? picked : end ? heads.length - 1 : Math.max(0, heads.findLastIndex(h => h.getBoundingClientRect().top < 140))
    marks.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")))
    run(at)
  }
  const pick = () => {
    picked = heads.findIndex(h => h.id === decodeURIComponent(location.hash.slice(1)))
    mark()
  }
  const free = () => (picked = -1)
  for (const kind of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(kind, free, { passive: true })
  addEventListener("hashchange", pick)
  for (const a of document.querySelectorAll(".toc a")) a.addEventListener("click", () => setTimeout(pick))
  addEventListener("scroll", mark, { passive: true })
  addEventListener("resize", mark)
  pick()
}

// The card about Exact asks for attention once, the first time it is seen, and whenever someone points at or selects the footer's words about it.
const early = document.querySelector<HTMLElement>(".early:not(.star)")
if (early) {
  const SEEN = "lightspeed-early"
  let calm = 0
  const glow = (ms: number) => {
    early.classList.add("lit")
    clearTimeout(calm)
    calm = window.setTimeout(() => early.classList.remove("lit", "new"), ms)
  }
  const words = document.querySelector("footer p")!
  words.addEventListener("pointerenter", () => glow(3800))
  document.addEventListener("selectionchange", () => {
    const picked = getSelection()
    if (picked && !picked.isCollapsed && picked.containsNode(words, true)) glow(3800)
  })
  let seen = true // Where nothing can be kept, it would ask on every page.
  try {
    seen = !!localStorage.getItem(SEEN)
  } catch {}
  if (!seen) {
    const watch = new IntersectionObserver(([card]) => {
      if (!card.isIntersecting) return
      watch.disconnect()
      // After the logo has made its entrance.
      setTimeout(() => {
        early.classList.add("new")
        glow(7600)
        try {
          localStorage.setItem(SEEN, "1")
        } catch {}
      }, 1600)
    }, { threshold: 0.7 })
    watch.observe(early)
  }
}

// The card that asks for a star. Once closed, it stays away: the page's head sees to that.
document.querySelector<HTMLButtonElement>(".star button")?.addEventListener("click", () => {
  const card = document.querySelector<HTMLElement>(".star")!
  try {
    localStorage.setItem("lightspeed-star", "closed")
  } catch {}
  card.classList.add("shut")
  setTimeout(() => root.classList.add("starless"), still.matches ? 0 : 260)
})

type Result = { url: string; excerpt: string; meta: Record<string, string>; sub_results: { title: string; url: string }[] }
type Pagefind = {
  options(options: object): Promise<void>
  init(): Promise<void>
  debouncedSearch(words: string, options: object, wait: number): Promise<{ results: { data(): Promise<Result> }[] } | null>
}
const finder = bar.querySelector<HTMLElement>(".find")!
const field = finder.querySelector("input")!
const status = finder.querySelector("p")!
const list = finder.querySelector("ul")!
finder.querySelector("kbd")!.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"

let engine: Promise<Pagefind> | undefined
const load = () =>
  (engine ??= (async () => {
    const pagefind: Pagefind = await import(new URL("pagefind/pagefind.js", import.meta.url).href)
    await pagefind.options({ excerptLength: 18, ranking: { metaWeights: { title: 8, also: 4, group: 0.2 } } })
    await pagefind.init()
    return pagefind
  })())
const clean = (url: string) => url.replace(/\.html(?=#|$)/, "")
const link = (url: string, text: string) => {
  const a = document.createElement("a")
  a.href = clean(url)
  a.textContent = text
  return a
}
let turn = 0
/** Before anything is typed: a few places to start. */
const suggest = () => {
  const home = new URL(".", import.meta.url).pathname
  status.textContent = "Start here"
  list.replaceChildren(...[["installation", "Installation", "Add Lightspeed to an app"], ["customization", "Customization", "Build your own theme"], ["components/button", "Button", "The first component"], ["blocks/sign-in-form", "Sign in form", "A whole block"]].map(([path, title, about]) => {
    const item = document.createElement("li")
    const main = link(home + path, title)
    const text = document.createElement("small")
    text.textContent = about
    main.append(text)
    item.append(main)
    return item
  }))
}
const look = async () => {
  const words = field.value.trim()
  const mine = ++turn
  if (!words) {
    suggest()
    return
  }
  try {
    const answer = await (await load()).debouncedSearch(words, {}, 120)
    if (!answer) return
    const pages = await Promise.all(answer.results.slice(0, 8).map(r => r.data()))
    if (mine !== turn) return
    list.replaceChildren(...pages.map(page => {
      const item = document.createElement("li")
      const main = link(page.url, page.meta.title)
      const group = document.createElement("small")
      group.textContent = page.meta.group
      const text = document.createElement("span")
      text.innerHTML = page.excerpt // Pagefind escapes it, and adds only <mark>.
      main.append(group, text)
      item.append(main, ...page.sub_results.filter(s => /#(?!(use|notes|props)$)/.test(s.url)).slice(0, 2).map(s => link(s.url, s.title)))
      return item
    }))
    list.scrollTop = 0
    status.textContent = pages.length ? `${answer.results.length} ${answer.results.length === 1 ? "page" : "pages"}${answer.results.length > 8 ? ", showing the best 8" : ""}` : `Nothing found for "${words}".`
  } catch {
    engine = undefined
    if (mine !== turn) return
    list.replaceChildren()
    status.textContent = "The search didn't load. Check your connection and type again."
  }
}
// Its height follows what is shown, from a few places to start to a full list.
const found = finder.querySelector<HTMLElement>(".results")!
new ResizeObserver(() => finder.style.setProperty("--tall", `${found.offsetHeight}px`)).observe(found)
// The bar itself opens: it grows, and shows what it finds under the field.
const open = () => {
  if (bar.classList.contains("open")) return
  bar.classList.add("open")
  if (!field.value) suggest()
  load().catch(() => (engine = undefined))
}
const shut = () => {
  bar.classList.remove("open")
  if (finder.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
}
const seek = () => {
  field.focus()
  field.select()
}
// Some browser extensions keep `focus` from the page, so any sign of someone at the field opens it.
for (const kind of ["focusin", "click"]) field.addEventListener(kind, open)
if (document.activeElement === field) open() // Pressed before this script was here.
finder.querySelector<HTMLButtonElement>(".shut")!.onclick = shut
let latest = Promise.resolve()
field.oninput = () => {
  open()
  latest = look()
}
// A press elsewhere, or on a link to this same page, closes it, and so does moving on with Tab.
addEventListener("pointerdown", event => {
  if (!finder.contains(event.target as Node)) shut()
})
finder.addEventListener("click", event => {
  if ((event.target as Element).closest("a")) shut()
})
finder.addEventListener("focusout", event => {
  if (event.relatedTarget && !finder.contains(event.relatedTarget as Node)) shut()
})
finder.onkeydown = event => {
  if (event.key === "Escape") {
    event.preventDefault()
    shut()
    return
  }
  const links = [...list.querySelectorAll("a")]
  const at = links.indexOf(document.activeElement as HTMLAnchorElement)
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault()
    const next = at + (event.key === "ArrowDown" ? 1 : -1)
    if (next < 0) field.focus()
    else links[Math.min(next, links.length - 1)]?.focus()
  } else if (event.key === "Enter" && document.activeElement === field && !event.isComposing) latest.then(() => list.querySelector("a")?.click())
}
// Glass gives like a drop of water. Pressed, it swells. Held and pulled, it stretches after the pointer, and what is in
// it with it, less and less the further it goes. Let go, it springs back. A pull is no press: it does nothing more.
const SLACK = 8 // How far a pointer may move, in pixels, and still be a press.
const liquid = (pane: HTMLElement, free = () => true) => {
  const rest = { x: 0, y: 0, w: 1, h: 1 }
  const [at, to, speed] = [{ ...rest }, { ...rest }, { x: 0, y: 0, w: 0, h: 0 }]
  const sides = ["x", "y", "w", "h"] as const
  let [held, pulled, pointer, ended, run, last] = [false, false, -1, -1e9, 0, 0]
  let from = { x: 0, y: 0 }
  const give = (far: number, most: number) => Math.sign(far) * most * (1 - 1 / ((Math.abs(far) / most) * 0.6 + 1))
  const aim = (dx: number, dy: number) => {
    const [w, h] = [pane.offsetWidth, pane.offsetHeight]
    const swell = 1 + Math.min(0.07, 6 / Math.sqrt(w * h))
    const [mx, my] = [12 + w * 0.07, 10 + h * 0.1]
    const [px, py] = [give(dx, mx), give(dy, my)]
    Object.assign(to, { x: px * 0.6, y: py * 0.6, w: (swell + Math.abs(px) / w) * (1 - (0.07 * Math.abs(py)) / my), h: (swell + Math.abs(py) / h) * (1 - (0.1 * Math.abs(px)) / mx) })
  }
  const draw = (now: number) => {
    const step = Math.min(32, now - last) / 1000
    last = now
    const [pull, drag] = held ? [420, 30] : [250, 13]
    let moving = held
    for (const side of sides) {
      speed[side] += ((to[side] - at[side]) * pull - speed[side] * drag) * step
      at[side] += speed[side] * step
      const size = side === "x" || side === "y" ? 1 : 200
      if (Math.abs(to[side] - at[side]) * size > 0.1 || Math.abs(speed[side]) * size > 3) moving = true
    }
    pane.style.transform = moving ? `translate(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px) scale(${at.w.toFixed(4)},${at.h.toFixed(4)})` : ""
    run = moving ? requestAnimationFrame(draw) : 0
  }
  const start = () => {
    if (run) return
    last = performance.now()
    run = requestAnimationFrame(draw)
  }
  const drop = (event: Event) => {
    if (!held || (event instanceof PointerEvent && event.pointerId !== pointer)) return
    held = false
    if (pulled) ended = performance.now()
    pane.classList.remove("held")
    Object.assign(to, rest)
    start()
  }
  pane.classList.add("liquid")
  pane.draggable = false
  pane.addEventListener("pointerdown", event => {
    if (held || !event.isPrimary || event.button || !free()) return
    held = true
    pointer = event.pointerId
    pulled = false
    from = { x: event.clientX, y: event.clientY }
    pane.classList.add("held")
    aim(0, 0)
    start()
  })
  addEventListener("pointermove", event => {
    if (!held || event.pointerId !== pointer) return
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y]
    if (Math.hypot(dx, dy) > SLACK) pulled = true
    aim(dx, dy)
  }, { passive: true })
  for (const kind of ["pointerup", "pointercancel", "blur"]) addEventListener(kind, drop)
  // The press that ends a pull is not a press on what was pulled.
  pane.addEventListener("click", event => {
    if (performance.now() - ended > 500) return
    ended = 0
    event.preventDefault()
    event.stopImmediatePropagation()
  }, true)
  pane.addEventListener("dragstart", event => event.preventDefault())
  pane.addEventListener("contextmenu", event => held && (event as PointerEvent).pointerType !== "mouse" && event.preventDefault())
}
if (!still.matches) {
  for (const pane of bar.querySelectorAll<HTMLElement>(".scheme, .round")) liquid(pane)
  // The field waits for the press to end before it opens, so that it can be pulled first. Open, it is a field and no more.
  const glass = finder.querySelector<HTMLElement>(".search")!
  const shutNow = () => !bar.classList.contains("open")
  let pressed = false
  liquid(glass, shutNow)
  glass.addEventListener("mousedown", event => {
    pressed = shutNow()
    if (pressed) event.preventDefault()
  })
  glass.addEventListener("click", () => {
    if (pressed) field.focus()
    pressed = false
  })
}
const shortcut = (event: KeyboardEvent) => {
  const typing = (event.target as Element).closest?.("input, textarea, select, [contenteditable]")
  if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
    event.preventDefault()
    window.focus()
    seek()
  }
}
addEventListener("keydown", shortcut)

// The logo makes one of its two entrances on arrival, and once a minute after that. Chance picks which.
{
  const mark = document.querySelector<HTMLElement>(".logo")!
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  const LAST = "lightspeed-logo"
  const EVERY = 60_000
  const last = () => {
    try {
      return Number(sessionStorage.getItem(LAST))
    } catch {
      return 0
    }
  }
  let ready: Promise<Player | null> | undefined
  let busy = false
  const enter = async () => {
    busy = true
    const kind: Kind = Math.random() < 0.5 ? "bullet" : "line"
    try {
      sessionStorage.setItem(LAST, String(Date.now()))
    } catch {}
    const show = await (ready ??= player(mark, new URL("assets/lightspeed-logo-black.svg", import.meta.url).href).catch(() => null))
    const played = show?.play(kind)
    // The logo stops waiting once the first frame is there.
    if (played) requestAnimationFrame(() => root.classList.remove("arriving"))
    else root.classList.remove("arriving")
    await played
    busy = false
  }
  // There is no room for it on the rail, which shows only the bolt.
  const folded = () => root.classList.contains("slim") && !!side && innerWidth > 860
  if (folded()) root.classList.remove("arriving")
  if (root.classList.contains("arriving")) enter()
  setInterval(() => {
    // Not while nobody looks, or while someone searches.
    if (busy || document.hidden || calm.matches || folded() || bar.classList.contains("open") || Date.now() - last() < EVERY) return
    enter()
  }, 1000)
}

// The theme builder. It is an app in a frame: this reads the choices it holds, gives its canvas their colours and sizes, and writes out the command and the code.
type Recipe = { name: string; used: string[]; state?: string; view: string }
const recipes = document.querySelector("#recipes")
if (recipes) {
  const parts: Record<string, Recipe> = JSON.parse(recipes.textContent!)
  const frame = document.querySelector<HTMLIFrameElement>(".builder iframe")!
  const get = (id: string) => document.getElementById(id)!
  const show = (id: string, html: string) => (get(id).querySelector("code")!.innerHTML = html)
  const inset = (text: string, by: number) => text.split("\n").map(l => (l ? " ".repeat(by) + l : l)).join("\n")
  const write = (slugs: string[]) => {
    const picked = slugs.map(s => parts[s]).filter(Boolean)
    if (!picked.length) return "// Add a component in the builder to see its code here."
    const names = [...new Set(picked.flatMap(p => p.used))].sort()
    return `use { ${names.join(", ")} } from "@lightspeed/ui"

component App:
  view:
    main:
      column(padding=24, gap=32):
${picked.map(p => `        ${p.name}()`).join("\n")}

${picked.map(p => `component ${p.name}:
${p.state ? inset(p.state, 2) + "\n" : ""}  view:
    column(gap=16):
${inset(p.view, 6)}`).join("\n\n")}`
  }
  const defaults = { neutral: "neutral", radius: "medium", density: "default", contrast: "default" } as const
  const draw = (page: Document) => {
    const text = (id: string) => page.querySelector(`[data-testid=${id}]`)?.textContent ?? ""
    const [accent, neutral, radius, density, contrast, shown] = text("choices").split("|")
    if (shown === undefined) return
    const built = write(shown.split(","))
    show("code", paint(built))
    const options = { neutral, radius, density, contrast } as ThemeFile
    const css = text("pasted").trim()
    get("wrong").textContent = ""
    try {
      if (css) options.tokens = fromShadcn(css)
      else if (accent) options.accent = accent
    } catch (error) {
      get("wrong").textContent = (error as Error).message
      return
    }
    const theme: Tokens = themeOf(options)
    let sheet = page.getElementById("theme")
    if (!sheet) {
      sheet = page.createElement("style")
      sheet.id = "theme"
      page.head.append(sheet)
    }
    sheet.textContent = `[data-testid=canvas]{${Object.entries(theme).map(([name, value]) => `--${name.replace(".", "-")}:${typeof value === "string" ? value : `light-dark(${value.join(",")})`}`).join(";")}}`
    const least = Math.min(...checkTheme(theme).filter(c => c.least === 4.5).map(c => c.ratio))
    const moved = !!options.accent && [theme["ui.primary"][0], theme["ui.primary"][1]].some(c => c !== options.accent)
    get("ratio").textContent = `The lowest text contrast is ${least.toFixed(1)} to 1, and 4.5 is the least for reading.${least < 4.5 ? " This theme is hard to read in places." : ""}${moved ? " The accent is shifted where text on it would be hard to read." : ""}`
    const extra = (Object.keys(defaults) as (keyof typeof defaults)[]).filter(k => options[k] !== defaults[k] && !(css && (k === "neutral" || k === "radius"))).map(k => ` --${k} ${options[k]}`).join("")
    const command = `bun run lightspeed theme${css ? " --from theme.css" : accent ? ` --accent "${accent}"` : ""}${extra}`
    // With nothing chosen, the command goes back to the standard look.
    const whole = css || accent || extra ? command : `${command} --reset`
    get("command").querySelector("code")!.textContent = whole
    get("handover").querySelector("code")!.textContent = themePrompt({ command: whole, css, code: built.startsWith("//") ? "" : built })
  }
  const watch = () => {
    const page = frame.contentDocument
    if (!page?.body) return
    let last = ""
    const check = () => {
      const now = ["choices", "pasted"].map(id => page.querySelector(`[data-testid=${id}]`)?.textContent).join("\0")
      if (now !== last) {
        last = now
        draw(page)
      }
    }
    new MutationObserver(check).observe(page.body, { subtree: true, childList: true, characterData: true })
    check()
  }
  frame.addEventListener("load", watch)
  if (frame.contentDocument?.readyState === "complete") watch()
}

// The tabs and the menubar that people put together on their pages. These are apps in a frame too.
const making = document.querySelector<HTMLIFrameElement>('iframe[src$="/tab-maker"], iframe[src$="/menu-maker"]')
if (making) {
  const menus = making.src.endsWith("/menu-maker")
  const tall = making.height
  const watch = () => {
    const page = making.contentDocument
    if (!page?.body) return
    let last = ""
    // Side by side it has room for everything. One above the other, the frame is as tall as what is in it, or as the open icons.
    const fit = () => {
      const end = (id: string) => page.querySelector(`[data-testid=${id}]`)?.getBoundingClientRect().bottom ?? 0
      const height = making.clientWidth >= 600 ? +tall : Math.ceil(Math.max(end("maker"), end("icon-panel") + 16) + (page.scrollingElement?.scrollTop ?? 0))
      if (height > 300 && making.height !== `${height}`) making.height = `${height}`
    }
    new ResizeObserver(fit).observe(page.querySelector("[data-testid=maker]") ?? page.body)
    const check = () => {
      fit()
      const now = page.querySelector("[data-testid=made]")?.textContent ?? ""
      if (now === last) return
      last = now
      const bar = menus ? readBar(now) : undefined
      const tabs = menus ? undefined : readMade(now)
      if (!bar && !tabs) return
      document.querySelector("#made-prompt code")!.textContent = bar ? barPrompt(bar) : tabsPrompt(tabs!)
      document.querySelector("#made-code code")!.innerHTML = paint(bar ? barCode(bar) : tabsCode(tabs!))
    }
    new MutationObserver(check).observe(page.body, { subtree: true, childList: true, characterData: true })
    check()
  }
  making.addEventListener("load", watch)
  if (making.contentDocument?.readyState === "complete") watch()
}

if (document.querySelector(".handset")) home({ isDark, onScheme: listener => schemeListeners.push(listener), still })
