// The site's own script: copy buttons, finding a page, and the theme builder.
import { checkTheme, createTheme, readHex, type ThemeOptions, type Tokens } from "../packages/ui/theme/theme.ts"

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

const side = document.querySelector<HTMLDetailsElement>(".side")
if (side && matchMedia("(max-width: 860px)").matches) side.open = false
side?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" })
scrollTo(0, 0)
const find = document.querySelector<HTMLInputElement>("#find")
if (find && side)
  find.oninput = () => {
    const words = find.value.trim().toLowerCase()
    let any = false
    for (const section of side.querySelectorAll("section")) {
      let shown = false
      for (const link of section.querySelectorAll("a")) {
        link.hidden = !link.textContent!.toLowerCase().includes(words)
        shown ||= !link.hidden
      }
      section.hidden = !shown
      any ||= shown
    }
    side.querySelector<HTMLElement>(".none")!.hidden = any
  }

const builder = document.querySelector<HTMLFormElement>("#builder")
if (builder) {
  const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const [accent, color, wrong] = [get<HTMLInputElement>("accent"), get<HTMLInputElement>("swatch"), get("wrong")]
  const panel = (scheme: 0 | 1) => `<div class="panel" data-scheme="${scheme}"><strong>${scheme ? "Dark" : "Light"}</strong><span class="field">m@example.com</span><span class="main">Continue</span><span class="other">Cancel</span><small>Renews on 1 March</small></div>`
  get("preview").innerHTML = panel(0) + panel(1)
  const draw = () => {
    const picked = Object.fromEntries(new FormData(builder)) as Record<string, string>
    const options: ThemeOptions = { neutral: picked.neutral as never, radius: picked.radius as never, density: picked.density as never }
    try {
      options.accent = readHex(accent.value)
      wrong.textContent = ""
      accent.removeAttribute("aria-invalid")
    } catch (error) {
      wrong.textContent = (error as Error).message
      accent.setAttribute("aria-invalid", "true")
      return
    }
    color.value = options.accent
    const theme: Tokens = createTheme(options)
    for (const el of document.querySelectorAll<HTMLElement>(".panel"))
      for (const [name, value] of Object.entries(theme)) el.style.setProperty(`--${name.replace(".", "-")}`, typeof value === "string" ? value : value[Number(el.dataset.scheme)])
    const checks = checkTheme(theme)
    const text = Math.min(...checks.filter(c => c.least === 4.5).map(c => c.ratio))
    const moved = [theme["ui.primary"][0], theme["ui.primary"][1]].some(c => c !== options.accent)
    get("ratio").textContent = `The lowest text contrast is ${text.toFixed(1)} to 1, and 4.5 is the least for reading.${moved ? " The accent is shifted where text on it would be hard to read." : ""}`
    const extra = ([["neutral", "zinc"], ["radius", "medium"], ["density", "default"]] as const).filter(([k, d]) => options[k] !== d).map(([k]) => ` --${k} ${options[k]}`).join("")
    get("command").querySelector("code")!.textContent = `bun run theme ../my-app --accent "${options.accent}"${extra}`
  }
  color.oninput = () => {
    accent.value = color.value
    draw()
  }
  builder.oninput = draw
  builder.onsubmit = event => event.preventDefault()
  draw()
}
