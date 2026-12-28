// The home page: the phone that plays short scenes in the real app, and the screens to choose from under it.
import { hold } from "./hand.ts"
import { tile } from "./tile.ts"
import { command, looks, scenes, type Move } from "./works.ts"
import { createTheme } from "../packages/ui/theme/theme.ts"

type Page = { isDark: () => boolean; onScheme: (listener: () => void) => void; still: MediaQueryList }

export function home({ isDark, onScheme, still }: Page) {
  // These frames load as the page comes near them. With `loading="lazy"`, Safari gives the app inside no history entry, and it stops.
  const near = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      near.unobserve(target)
      const view = target as HTMLIFrameElement
      if (!view.getAttribute("src")) view.src = view.dataset.src!
    }
  }, { rootMargin: "900px 0px" })
  for (const view of document.querySelectorAll("iframe[data-src]")) near.observe(view)
  phone({ isDark, onScheme, still })
  tile(document.querySelector<HTMLCanvasElement>(".expo canvas")!, still)
  screens()
  carousel({ isDark, onScheme, still })
  glide(document.querySelector<HTMLElement>(".acts")!)
  glide(document.querySelector<HTMLElement>(".tabs")!)
  // The mark lights when it can be seen, once.
  const bolt = document.querySelector(".bolt")!
  const wake = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    wake.disconnect()
    bolt.classList.add("on")
  }, { threshold: 0.3 })
  wake.observe(document.querySelector(".case")!)
}

/** Puts what is chosen in a row of buttons on a piece of its own, which slides to the next choice. The piece lies over
 *  the row and holds the row's words in its own colour, cut to the place it has reached: so a word changes colour letter
 *  by letter as the piece comes over it, and never before. */
function glide(row: HTMLElement) {
  const glider = document.createElement("span")
  glider.className = "glider"
  glider.setAttribute("aria-hidden", "true")
  const pairs = [...row.querySelectorAll<HTMLElement>("button")].filter(button => !button.childElementCount).map(button => {
    const twin = document.createElement("span")
    twin.textContent = button.textContent
    glider.append(twin)
    return [button, twin] as const
  })
  row.append(glider)
  const move = () => {
    const on = row.querySelector<HTMLElement>("[aria-current],[aria-selected=true]")
    if (!on) return
    const first = !row.classList.contains("glides")
    if (first) glider.style.transition = "none"
    row.classList.add("glides")
    const frame = row.getBoundingClientRect()
    const [left, top] = [frame.left + row.clientLeft - row.scrollLeft, frame.top + row.clientTop - row.scrollTop]
    let [width, height] = [0, 0]
    for (const [button, twin] of pairs) {
      const box = button.getBoundingClientRect()
      const look = getComputedStyle(button)
      Object.assign(twin.style, { left: `${box.left - left}px`, top: `${box.top - top}px`, width: `${box.width}px`, height: `${box.height}px`, fontFamily: look.fontFamily, fontSize: look.fontSize, fontWeight: look.fontWeight, lineHeight: look.lineHeight, letterSpacing: look.letterSpacing })
      width = Math.max(width, box.right - left)
      height = Math.max(height, box.bottom - top)
    }
    const box = on.getBoundingClientRect()
    glider.style.width = `${width}px`
    glider.style.height = `${height}px`
    glider.style.clipPath = `inset(${box.top - top}px ${width - (box.right - left)}px ${height - (box.bottom - top)}px ${box.left - left}px round 99px)`
    if (first) requestAnimationFrame(() => (glider.style.transition = ""))
  }
  new MutationObserver(move).observe(row, { subtree: true, attributes: true, attributeFilter: ["aria-current", "aria-selected"] })
  const size = new ResizeObserver(move)
  for (const button of row.querySelectorAll("button")) size.observe(button)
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
  const WIDTH = 402

  // The hand, on computers that can draw it, and fast enough. The phone leans a little with its thumb.
  const device = box.querySelector<HTMLElement>(".case")!
  const grasp = box.querySelector<HTMLElement>(".grasp")!
  const drawn = box.querySelector<HTMLCanvasElement>(".hand")!
  const assets = box.querySelector<HTMLImageElement>(".device img")!.getAttribute("src")!.replace(/[^/]*$/, "")
  const hand = hold(drawn, {
    model: assets + "hand.bin",
    skin: assets + "hand.webp",
    ready: () => box.classList.add("held-up"),
    // Without the hand the page is as it is where there never was one: the round mark does the taps.
    lost: () => {
      box.classList.remove("held-up")
      grasp.style.transform = ""
    },
    dark: isDark,
    still: () => still.matches,
    moved: (lean, shift) => (grasp.style.transform = `translate(${(lean * 2.5).toFixed(2)}px,${(shift * 0.02).toFixed(2)}px) rotate(${(lean * 0.9).toFixed(3)}deg)`),
  })
  if (hand) {
    // The arm fades out where the section ends, and nothing is drawn below that.
    const hero = box.closest<HTMLElement>(".hero")!
    const cut = () => {
      const top = device.getBoundingClientRect().top + (40 * device.offsetWidth) / 450
      const height = Math.max(0, Math.min(drawn.offsetHeight, hero.getBoundingClientRect().bottom - top))
      drawn.style.setProperty("--cut", `${height}px`)
      hand.clip(height)
    }
    new ResizeObserver(cut).observe(hero)
    cut()
  }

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
  onScheme(() => hand?.redraw())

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
    // A thumb goes to the near end of what it presses.
    hand?.to(24 + Math.min(Math.max(250, r.left + Math.min(26, r.width / 2)), r.right - Math.min(34, r.width / 2)), 85 + r.top + r.height * 0.55)
    await wait(still.matches ? 60 : 620, mine)
  }
  const tap = async (mine: number) => {
    finger.classList.remove("tap")
    void finger.offsetWidth
    finger.classList.add("tap")
    hand?.tap()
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
      await wait(120, mine)
      hand?.lift()
      return wait(140, mine)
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
    hand?.lift()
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
        hand?.rest()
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
    hand?.rest()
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

/** A link in a screen to a page of these docs opens that page here, not inside the frame. */
const SITE = "https://cristiancibu.github.io/lightspeed/"
const follow = (page: Document) =>
  page.addEventListener("click", event => {
    const a = (event.target as Element).closest?.<HTMLAnchorElement>(`a[href^="${SITE}"]`)
    if (!a) return
    event.preventDefault()
    event.stopImmediatePropagation()
    const to = new URL(a.getAttribute("href")!.slice(SITE.length), document.baseURI).href
    if (event.metaKey || event.ctrlKey || event.shiftKey) open(to)
    else location.href = to
  }, { capture: true })

function carousel({ isDark, onScheme, still }: Page) {
  const box = document.querySelector<HTMLElement>(".show")!
  const bars = [...box.querySelectorAll<HTMLButtonElement>(".bars button:not(.hush)")]
  const hush = box.querySelector<HTMLButtonElement>(".hush")!
  const [says, sides] = [".says", ".stage"].map(part => [...box.querySelectorAll<HTMLElement>(`${part} .turn`)])
  const views = [...box.querySelectorAll("iframe")]
  let now = 0
  let since = 0 // When this slide came.
  let playing = !still.matches

  const mark = () => {
    box.classList.toggle("playing", playing)
    hush.setAttribute("aria-label", playing ? "Pause the slides" : "Play the slides")
  }
  const stop = () => {
    playing = false
    mark()
  }
  const show = (at: number) => {
    if (at === now) return
    now = at
    since = performance.now()
    bars.forEach((bar, i) => {
      bar.classList.toggle("past", i < at)
      if (i === at) bar.setAttribute("aria-current", "true")
      else bar.removeAttribute("aria-current")
    })
    for (const turns of [says, sides]) turns.forEach((turn, i) => (turn.inert = i !== at))
  }
  bars.forEach((bar, i) => {
    bar.onclick = () => show(i)
    // A full bar hands over to the next one.
    bar.addEventListener("animationend", event => event.animationName === "fill" && show((i + 1) % bars.length))
  })
  hush.onclick = () => {
    playing = !playing
    mark()
  }
  hush.hidden = false
  mark()

  // It waits while nobody sees it, and while a mouse or a keyboard is in it.
  let near = false
  let over = false
  const hold = () => box.classList.toggle("wait", !near || over || document.hidden)
  // Its time starts when it is in full view, or fills the window where it can't be. Each arrival gets the whole of it.
  new IntersectionObserver(([entry]) => {
    const seen = entry.intersectionRatio >= 0.9 || entry.intersectionRect.height >= innerHeight * 0.8
    if (seen && !near) {
      const fill = bars[now].querySelector("i")!
      fill.style.animation = "none"
      void fill.offsetWidth
      fill.style.animation = ""
    }
    near = seen
    hold()
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(box.querySelector(".stage")!)
  document.addEventListener("visibilitychange", hold)
  const stage = box.querySelector<HTMLElement>(".stage")!
  stage.addEventListener("pointerenter", event => {
    over = event.pointerType === "mouse"
    hold()
  })
  stage.addEventListener("pointerleave", () => {
    over = false
    hold()
  })
  box.addEventListener("focusin", event => (event.target as Element).matches(":focus-visible") && !(event.target as Element).closest(".bars") && stop())

  // The second slide goes through its looks for as long as it plays.
  const buttons = [...box.querySelectorAll<HTMLButtonElement>(".looks button")]
  const line = box.querySelectorAll<HTMLElement>(".stage .turn")[1].querySelector("code")!
  let look = 0
  const wear = (at: number) => {
    look = at
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === at)))
    line.textContent = command(looks[at].theme)
    const page = views[1].contentDocument
    if (!page?.head) return
    let sheet = page.getElementById("theme")
    if (!sheet) {
      sheet = page.createElement("style")
      sheet.id = "theme"
      page.head.append(sheet)
    }
    sheet.textContent = `:root{${Object.entries(createTheme(looks[at].theme)).map(([name, value]) => `--${name.replace(".", "-")}:${typeof value === "string" ? value : `light-dark(${value.join(",")})`}`).join(";")}}main *{transition:background-color .4s,border-color .4s,border-radius .4s}`
  }
  buttons.forEach((button, i) => (button.onclick = () => {
    wear(i)
    stop()
  }))
  setInterval(() => {
    if (now !== 1 || !playing || box.classList.contains("wait") || performance.now() - since < 2200) return
    since = performance.now()
    wear((look + 1) % looks.length)
  }, 200)

  const tone = () => {
    for (const view of views) if (view.contentDocument?.documentElement) view.contentDocument.documentElement.style.colorScheme = isDark() ? "dark" : "light"
  }
  onScheme(tone)
  views.forEach((view, i) => {
    const settle = () => {
      if (!view.contentDocument?.body) return
      tone()
      if (i === 1) wear(look)
      // Less room around an example than on its own page.
      const sheet = view.contentDocument.createElement("style")
      sheet.textContent = "main>*{padding-block:16px!important}"
      view.contentDocument.head.append(sheet)
      // Whoever uses an example keeps it.
      view.contentWindow!.addEventListener("pointerdown", stop)
      view.contentWindow!.addEventListener("keydown", stop)
    }
    view.addEventListener("load", settle)
    if (view.contentDocument?.readyState === "complete") settle()
  })
}

function screens() {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>(".works [role=tab]")]
  const view = document.querySelector<HTMLIFrameElement>(".works iframe")!
  const figure = view.closest<HTMLElement>("figure")!
  const words = document.querySelector<HTMLElement>(".works .about p")!
  const code = document.querySelector<HTMLAnchorElement>(".works .about a")!
  const place = view.dataset.src!.replace(/[^/]*$/, "")
  let now = tabs[0]
  let watch: ResizeObserver | undefined
  let toast: HTMLElement | null = null

  // A message sits at the bottom of the app's window. When that is out of sight, it moves up to where people look.
  const lift = () => {
    if (!toast) return
    const r = view.getBoundingClientRect()
    toast.style.translate = `0 ${-Math.max(0, Math.min(r.height - 120, r.bottom - innerHeight + (innerWidth <= 860 ? 140 : 0)))}px`
  }
  // The frame is as tall as its screen, so that the page has one scroller. At a phone's width it is a phone's height.
  const fit = () => {
    if (view.classList.contains("lifted")) return // It covers the window for a dialog, and comes back.
    const page = view.contentDocument
    const content = page && find(page, "content")
    const narrow = view.clientWidth < 600
    const roll = content?.closest<HTMLElement>("#page")
    if (content && !roll) return void requestAnimationFrame(fit) // The app is still being put together.
    view.style.height = `${narrow ? 760 : content ? Math.max(620, content.offsetHeight + roll!.offsetTop) : Number(now.dataset.height ?? 740)}px`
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
    follow(page)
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
