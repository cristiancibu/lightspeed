// The site's own script: copy buttons, the search, and the theme builder.
import { checkTheme, fromShadcn, readHex, themeOf, type ThemeFile, type Tokens } from "../packages/ui/theme/theme.ts"

for (const button of document.querySelectorAll<HTMLButtonElement>(".copy"))
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(button.parentElement!.querySelector("code")!.textContent!)
      button.textContent = "Copied"
    } catch {
      button.textContent = "Select it to copy"
    }
    setTimeout(() => (button.textContent = "Copy"), 1600)
  }

// Each demo can be seen at a phone's width and in the other colour scheme.
const dark = matchMedia("(prefers-color-scheme: dark)")
for (const figure of document.querySelectorAll<HTMLElement>("figure.demo")) {
  const view = figure.querySelector("iframe")!
  const [phone, scheme, restart] = figure.querySelectorAll<HTMLButtonElement>(".bar button")
  let other = false
  const paint = () => {
    scheme.textContent = dark.matches ? "Light" : "Dark"
    const page = view.contentDocument?.documentElement
    if (page) page.style.colorScheme = other ? (dark.matches ? "light" : "dark") : ""
  }
  phone.onclick = () => phone.setAttribute("aria-pressed", String(figure.classList.toggle("phone")))
  scheme.onclick = () => {
    other = !other
    scheme.setAttribute("aria-pressed", String(other))
    paint()
  }
  restart.onclick = () => view.contentWindow!.location.reload()
  view.addEventListener("load", paint)
  dark.addEventListener("change", paint)
  paint()
  figure.querySelector<HTMLElement>(".bar")!.hidden = false
}

const side = document.querySelector<HTMLDetailsElement>(".side")
if (side && matchMedia("(max-width: 860px)").matches) side.open = false
side?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" })
scrollTo(0, 0)

type Result = { url: string; excerpt: string; meta: Record<string, string>; sub_results: { title: string; url: string }[] }
type Pagefind = {
  options(options: object): Promise<void>
  init(): Promise<void>
  debouncedSearch(words: string, options: object, wait: number): Promise<{ results: { data(): Promise<Result> }[] } | null>
}
const finder = document.querySelector<HTMLDialogElement>(".finder")!
const opener = document.querySelector<HTMLButtonElement>(".search")!
const field = finder.querySelector("input")!
const status = finder.querySelector("p")!
const list = finder.querySelector("ul")!
opener.querySelector("kbd")!.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"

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
const look = async () => {
  const words = field.value.trim()
  const mine = ++turn
  if (!words) {
    list.replaceChildren()
    status.textContent = ""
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
const open = () => {
  if (finder.open) return
  finder.showModal()
  field.select()
  load().catch(() => (engine = undefined))
}
opener.onclick = open
finder.querySelector<HTMLButtonElement>(".shut")!.onclick = () => finder.close()
let latest = Promise.resolve()
field.oninput = () => (latest = look())
// A press on the backdrop, or on a link to this same page, closes it.
finder.onclick = event => {
  if (event.target === finder || (event.target as Element).closest("a")) finder.close()
}
finder.onkeydown = event => {
  const links = [...list.querySelectorAll("a")]
  const at = links.indexOf(document.activeElement as HTMLAnchorElement)
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault()
    const next = at + (event.key === "ArrowDown" ? 1 : -1)
    if (next < 0) field.focus()
    else links[Math.min(next, links.length - 1)]?.focus()
  } else if (event.key === "Enter" && document.activeElement === field && !event.isComposing) latest.then(() => list.querySelector("a")?.click())
}
addEventListener("keydown", event => {
  const typing = (event.target as Element).closest?.("input, textarea, select, [contenteditable]")
  if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
    event.preventDefault()
    open()
  }
})

const builder = document.querySelector<HTMLFormElement>("#builder")
if (builder) {
  const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const [accent, color, wrong] = [get<HTMLInputElement>("accent"), get<HTMLInputElement>("swatch"), get("wrong")]
  const [paste, wrongTheme] = [get<HTMLTextAreaElement>("paste"), get("wrong-theme")]
  const panel = (scheme: 0 | 1) => `<div class="panel" data-scheme="${scheme}"><strong>${scheme ? "Dark" : "Light"}</strong><span class="field">m@example.com</span><span class="main">Continue</span><span class="other">Cancel</span><span class="danger">Delete</span><small>Renews on 1 March</small></div>`
  get("preview").innerHTML = panel(0) + panel(1)
  const draw = () => {
    const picked = Object.fromEntries(new FormData(builder)) as Record<string, string>
    const options: ThemeFile = { neutral: picked.neutral as never, radius: picked.radius as never, density: picked.density as never, contrast: picked.contrast as never }
    const css = paste.value.trim()
    // A pasted theme brings its own colours and corners.
    wrongTheme.textContent = ""
    if (css) {
      try {
        options.tokens = fromShadcn(css)
      } catch (error) {
        wrongTheme.textContent = (error as Error).message
        return
      }
    }
    for (const el of builder.querySelectorAll<HTMLInputElement>("#accent, #swatch, [name=neutral], [name=radius]")) el.disabled = !!css
    if (!css) try {
      options.accent = accent.value.trim() ? readHex(accent.value) : undefined
      wrong.textContent = ""
      accent.removeAttribute("aria-invalid")
    } catch (error) {
      wrong.textContent = (error as Error).message
      accent.setAttribute("aria-invalid", "true")
      return
    }
    if (options.accent) color.value = options.accent
    const theme: Tokens = themeOf(options)
    for (const el of document.querySelectorAll<HTMLElement>(".panel"))
      for (const [name, value] of Object.entries(theme)) el.style.setProperty(`--${name.replace(".", "-")}`, typeof value === "string" ? value : value[Number(el.dataset.scheme)])
    const checks = checkTheme(theme)
    const text = Math.min(...checks.filter(c => c.least === 4.5).map(c => c.ratio))
    const moved = !!options.accent && [theme["ui.primary"][0], theme["ui.primary"][1]].some(c => c !== options.accent)
    get("ratio").textContent = `The lowest text contrast is ${text.toFixed(1)} to 1, and 4.5 is the least for reading.${text < 4.5 ? " This theme is hard to read in places." : ""}${moved ? " The accent is shifted where text on it would be hard to read." : ""}`
    const defaults = { neutral: "neutral", radius: "medium", density: "default", contrast: "default" } as const
    const extra = (Object.keys(defaults) as (keyof typeof defaults)[]).filter(k => options[k] && options[k] !== defaults[k]).map(k => ` --${k} ${options[k]}`).join("")
    get("command").querySelector("code")!.textContent = `bun run theme ../my-app${css ? " --from theme.css" : options.accent ? ` --accent "${options.accent}"` : ""}${extra}`
  }
  color.oninput = () => {
    accent.value = color.value
    draw()
  }
  builder.oninput = draw
  builder.onsubmit = event => event.preventDefault()
  draw()
}
