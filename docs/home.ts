// The home page: the phone that plays short scenes in the real app, and the screens to choose from under it.
import { scenes, type Move } from "./works.ts"

type Page = { isDark: () => boolean; onScheme: (listener: () => void) => void; still: MediaQueryList }

export function home({ isDark, onScheme, still }: Page) {
  phone({ isDark, onScheme, still })
  screens()
}

const find = (page: Document, id: string) => page.querySelector<HTMLElement>(`[data-testid="${id}"]`)

/** Opens an address in a frame, from the start. The app's router would take the change for a step inside it, so an empty page goes between. */
const load = (view: HTMLIFrameElement, address: string) =>
  new Promise<void>(done => {
    const next = () => {
      if (view.contentWindow!.location.href === "about:blank") return view.contentWindow!.location.replace(new URL(address, location.href).href)
      view.removeEventListener("load", next)
      done()
    }
    view.addEventListener("load", next)
    view.contentWindow!.location.replace("about:blank")
  })

function phone({ isDark, onScheme, still }: Page) {
  const box = document.querySelector<HTMLElement>(".handset")!
  const view = box.querySelector("iframe")!
  const cover = box.querySelector<HTMLElement>(".cover")!
  const finger = box.querySelector<HTMLElement>(".finger")!
  const acts = [...box.querySelectorAll<HTMLButtonElement>(".acts button:not(.play)")]
  const toggle = box.querySelector<HTMLButtonElement>(".play")!
  const place = view.getAttribute("src")!.replace(/[^/]*$/, "")
  const WIDTH = 390

  let run = 0 // Which playing this is. An older one stops at its next step.
  let act = 0
  let playing = false
  let seen = false
  class Over extends Error {}

  const tone = () => {
    const page = view.contentDocument?.documentElement
    if (page) page.style.colorScheme = isDark() ? "dark" : "light"
  }
  onScheme(tone)

  /** Waits, for as long as the phone can be seen. */
  const wait = async (ms: number, mine: number) => {
    let left = ms
    while (left > 0 || !seen || document.hidden) {
      const from = performance.now()
      await new Promise(done => setTimeout(done, Math.min(60, Math.max(8, left))))
      if (mine !== run) throw new Over()
      if (seen && !document.hidden) left -= Math.min(200, performance.now() - from)
    }
  }

  const open = async (work: string, mine: number) => {
    view.classList.add("away")
    await wait(220, mine)
    await load(view, `${place}app-${work}`)
    if (mine !== run) throw new Over()
    settle()
    await wait(120, mine)
    view.classList.remove("away")
    await wait(500, mine)
  }
  /** A new page in the frame gets the site's colours, and tells when someone types in it. */
  const settle = () => {
    tone()
    const page = view.contentDocument!
    const style = page.createElement("style")
    style.textContent = "[data-live]{outline:3px solid light-dark(#a1a1a180,#73737380)!important}::-webkit-scrollbar{display:none}*{scrollbar-width:none}"
    page.head.append(style)
    page.addEventListener("focusin", () => playing && take())
  }

  /** Scrolls the app, and only the app, until something can be seen well. */
  const show = async (thing: HTMLElement, mine: number, top = false) => {
    const roll = thing.closest<HTMLElement>("#page,#thread")
    if (!roll) return
    const [a, b] = [thing.getBoundingClientRect(), roll.getBoundingClientRect()]
    if (!top && a.top > b.top + 30 && a.bottom < b.bottom - 90) return
    const goal = top ? a.top - b.top - 20 : a.top + a.height / 2 - b.top - b.height * 0.55
    const before = roll.scrollTop
    roll.scrollTo({ top: before + goal, behavior: still.matches ? "auto" : "smooth" })
    await wait(650, mine)
  }
  const go = async (thing: HTMLElement, mine: number) => {
    await show(thing, mine)
    const r = thing.getBoundingClientRect()
    const scale = cover.clientWidth / WIDTH
    finger.style.translate = `${(r.left + Math.min(r.width / 2, 130)) * scale}px ${(r.top + r.height / 2) * scale}px`
    finger.classList.add("on")
    await wait(still.matches ? 60 : 620, mine)
  }
  const tap = async (mine: number) => {
    finger.classList.remove("tap")
    void finger.offsetWidth
    finger.classList.add("tap")
    await wait(150, mine)
  }

  const act1 = async (move: Move, mine: number) => {
    const page = view.contentDocument!
    if ("wait" in move) return wait(move.wait, mine)
    if ("until" in move) {
      for (let i = 0; i < 90 && !find(page, move.until); i++) {
        await wait(100, mine)
        const thread = page.getElementById("thread")
        if (thread) thread.scrollTop = thread.scrollHeight
      }
      const thing = find(page, move.until)
      if (thing) await show(thing, mine)
      return
    }
    if ("see" in move) {
      const thing = find(page, move.see)
      if (thing) await show(thing, mine, true)
      return
    }
    const thing = find(page, "press" in move ? move.press : move.type)
    if (!thing) return
    await go(thing, mine)
    await tap(mine)
    if ("press" in move) {
      thing.click()
      return wait(260, mine)
    }
    // Typing goes to the field's own setter, so that the app hears of it as it would from a keyboard.
    const field = thing as HTMLInputElement
    const set = Object.getOwnPropertyDescriptor((view.contentWindow as unknown as typeof globalThis).HTMLInputElement.prototype, "value")!.set!
    field.toggleAttribute("data-live", true)
    try {
      for (const letter of move.text) {
        set.call(field, field.value + letter)
        field.dispatchEvent(new (view.contentWindow as unknown as typeof globalThis).InputEvent("input", { bubbles: true, data: letter, inputType: "insertText" }))
        await wait(38 + Math.random() * 46, mine)
      }
    } finally {
      field.toggleAttribute("data-live", false)
    }
    await wait(240, mine)
  }

  const mark = () => {
    acts.forEach((a, i) => (i === act ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")))
    box.classList.toggle("playing", playing)
    toggle.querySelector("span")!.textContent = playing ? "Pause" : "Play"
  }
  const play = async (from: number) => {
    const mine = ++run
    playing = true
    act = from
    cover.hidden = false
    try {
      for (;;) {
        mark()
        const scene = scenes[act]
        // The next page comes ahead of its turn, so the phone is never empty for long.
        void fetch(`${place}app-${scenes[(act + 1) % scenes.length].work}`).catch(() => {})
        await open(scene.work, mine)
        for (const move of scene.moves) await act1(move, mine)
        finger.classList.remove("on")
        act = (act + 1) % scenes.length
      }
    } catch (error) {
      if (!(error instanceof Over)) {
        take()
        throw error
      }
    }
  }
  /** Stops, and leaves the phone to whoever wants to use it. */
  const take = () => {
    run++
    playing = false
    cover.hidden = true
    finger.classList.remove("on")
    view.classList.remove("away")
    mark()
  }
  cover.addEventListener("click", event => {
    const r = cover.getBoundingClientRect()
    take()
    const thing = view.contentDocument?.elementFromPoint(((event.clientX - r.left) * WIDTH) / r.width, ((event.clientY - r.top) * WIDTH) / r.width)
    const own = thing?.closest<HTMLElement>("button,a,input,textarea,label")
    own?.focus({ preventScroll: true })
    if (own && !own.matches("input:not([type=checkbox]),textarea")) own.click()
  })
  toggle.onclick = () => (playing ? take() : void play(act))
  acts.forEach((a, i) => (a.onclick = () => void play(i)))

  const start = () => {
    settle()
    mark()
    toggle.hidden = false
    if (still.matches) take()
    else void play(0)
  }
  new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { threshold: 0.35 }).observe(view)
  if (view.contentDocument?.readyState === "complete" && view.contentWindow!.location.href !== "about:blank") start()
  else view.addEventListener("load", start, { once: true })
}

function screens() {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>(".works [role=tab]")]
  const view = document.querySelector<HTMLIFrameElement>(".works iframe")!
  const figure = view.closest<HTMLElement>("figure")!
  const words = document.querySelector<HTMLElement>(".works .about p")!
  const code = document.querySelector<HTMLAnchorElement>(".works .about a")!
  const place = view.getAttribute("src")!.replace(/[^/]*$/, "")
  let now = tabs[0]
  let watch: ResizeObserver | undefined
  let toast: HTMLElement | null = null

  // A message sits at the bottom of the app's window. When that is out of sight, it moves up to where people look.
  const lift = () => {
    if (!toast) return
    const r = view.getBoundingClientRect()
    toast.style.translate = `0 ${-Math.max(0, Math.min(r.height - 120, r.bottom - innerHeight + (innerWidth <= 860 ? 84 : 0)))}px`
  }
  // The frame is as tall as its screen, so that the page has one scroller. At a phone's width it is a phone's height.
  const fit = () => {
    const page = view.contentDocument
    const content = page && find(page, "content")
    const narrow = view.clientWidth < 600
    view.style.height = `${narrow ? 760 : content ? Math.max(620, content.offsetHeight + content.closest<HTMLElement>("#page")!.offsetTop) : Number(now.dataset.height ?? 740)}px`
    lift()
  }
  const settle = () => {
    const page = view.contentDocument
    if (!page?.body || view.contentWindow!.location.href === "about:blank") return
    toast = find(page, "toast")?.parentElement?.parentElement ?? null
    watch?.disconnect()
    watch = new ResizeObserver(fit)
    watch.observe(page.documentElement)
    const content = find(page, "content")
    if (content) watch.observe(content)
    fit()
    requestAnimationFrame(() => view.classList.remove("away"))
  }
  view.addEventListener("load", settle)
  if (view.contentDocument?.readyState === "complete") settle()
  addEventListener("scroll", lift, { passive: true })
  addEventListener("resize", lift)

  const pick = (tab: HTMLButtonElement) => {
    if (tab === now) return
    now = tab
    for (const t of tabs) {
      t.setAttribute("aria-selected", String(t === tab))
      t.tabIndex = t === tab ? 0 : -1
    }
    figure.setAttribute("aria-labelledby", tab.id)
    words.textContent = tab.dataset.text!
    code.href = code.href.replace(/[\w-]+\.contract$/, `${tab.dataset.work}.contract`)
    view.title = `${tab.textContent}, running`
    view.classList.add("away")
    setTimeout(() => tab === now && void load(view, `${place}app-${tab.dataset.work}`), 160)
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => pick(tab)
    tab.onkeydown = event => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key]
      if (to === undefined) return
      event.preventDefault()
      const next = tabs[(to + tabs.length) % tabs.length]
      next.focus()
      pick(next)
    }
  })
}
