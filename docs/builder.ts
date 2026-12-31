// The theme builder on the Customization page: an Exact app made of Lightspeed,
// where people choose a look, put components in a view and see them in it.
// `site.ts` reads the choices from it, and sets the look with CSS variables.
import { blocks, components, type Page } from "./content.ts"
import { indent, example, exported } from "./source.ts"
import { pascal } from "./demo.ts"
import { choices, createTheme, type Neutral, type Radius, type Tokens } from "../packages/ui/theme/theme.ts"

/** Timers run only in an app's root, so what needs one can't be added and removed. The forms do without: they only wait for a server that isn't there. */
const pause = "task answer when busy\n  after(1800, answered)\n"
export const parts = [...components, ...blocks].filter(p => !p.root || (p.state?.includes(pause) && !p.state.includes("every(")))
  .map(p => (p.root ? { ...p, state: p.state!.replace(pause, "").replace("  busy = true\n", "  answered()\n") } : p))
const start = ["card", "input", "switch", "badge", "tabs"]
const round: Record<Radius, number> = { none: 0, small: 4, medium: 8, large: 12, round: 18 }
const grey = { neutral: "#737373", zinc: "#71717a", slate: "#64748b", stone: "#78716c", gray: "#6b7280" }
/** The page, a fill and the text of a set of greys, in light and in dark. */
const sample = (neutral: Neutral) => {
  const theme: Tokens = createTheme({ neutral })
  return ["light", "dark"].map((scheme, i) => ["background", "muted", "foreground"].map((name, j) => `${scheme}${["Page", "Fill", "Ink"][j]}="${theme[`ui.${name}`][i]}"`).join(", ")).join(", ")
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const own = `use { AlertVariant, Button, ButtonVariant, Collapsible, ColorPicker, EmptyState, Heading, Icon, IconButton, IconName, Input, InputKind, Switch, TabOption, Tabs, Text, TextSize, TextTone, Textarea, ToggleGroup, ToggleOption }`

const part = (p: Page) => `component ${pascal(p.slug)}Part:
${p.state ? indent(p.state, 2) + "\n" : ""}  view:
    column(gap=16, width="100%"${p.width ? `, max-width=${p.width}` : `, align-items="flex-start"`}):
${indent(p.view, 6)}
`

export function builderApp() {
  const used = [...new Set([...own.match(/\{(.*)\}/)![1].split(",").map(n => n.trim()), ...parts.flatMap(p => example(p).used)])].filter(n => exported.includes(n)).sort()
  const list = (pages: Page[]) => pages.map(p => `Part(slug="${p.slug}", title="${p.title}")`).join(", ")
  return `use { ${used.join(", ")} } from "@lightspeed/ui"

font "Inter":
  400 = "assets/Inter-Regular.ttf"
  500 = "assets/Inter-Medium.ttf"
  600 = "assets/Inter-SemiBold.ttf"
  800 = "assets/Inter-ExtraBold.ttf"

type Part = { slug: string, title: string }
type Window = { width: number, height: number }

fn componentParts() -> Part[] = [${list(parts.filter(p => components.some(c => c.slug === p.slug)))}]
fn blockParts() -> Part[] = [${list(parts.filter(p => blocks.some(b => b.slug === p.slug)))}]
fn titleOf(slug: string) -> string = match componentParts().concat(blockParts()).find(p => p.slug == slug) { case some(p) => p.title, case none => slug }

component App:
  state side = "theme"
  state shown: string[100] = [${start.map(s => `"${s}"`).join(", ")}] persist
  state tinted = true persist
  state accent = "#2563eb" persist
  state greys = "neutral" persist
  state corners = "medium" persist
  state density: string[1] = ["default"] persist
  state strong = false persist
  state pasting = false persist
  state pasted = "" persist
  state find = ""
  resource window = exactViewport() as shape Window
  derive wide = window.width >= 640
  derive needle = find.trim().toLowerCase()
  action add:
    side = "components"
  action clear:
    shown = []
  action flip(slug: string):
    let now = shown.slice(0, 100)
    shown = now.includes(slug) ? now.filter(s => s != slug) : now.concat([slug]).slice(0, 100)
  action drop(slug: string):
    shown = shown.slice(0, 100).filter(s => s != slug)
  action move(slug: string, by: number):
    let now = shown.slice(0, 100)
    let from = now.indexOf(slug)
    let to = from + by
    if from >= 0 && to >= 0 && to < now.length:
      let rest = now.filter(s => s != slug)
      shown = rest.slice(0, to).concat([slug]).concat(rest.slice(to))
  action setDensity(values: string[]):
    density = values.isEmpty() ? density : values.slice(0, 1)
  action pickGrey(value: string):
    greys = value
  // Exact's docs have no accent on their buttons. One can be added again.
  action pickExact:
    greys = "exact"
    tinted = false
  action pickCorners(value: string):
    corners = value
  view:
    main(width="100%", min-height="100vh", box-sizing="border-box", color="ui.foreground", background-color="ui.background", font-family="Inter, sans-serif"):
      text(\`\${tinted ? accent : ""}|\${greys}|\${corners}|\${density.join("")}|\${strong ? "high" : "default"}|\${shown.join(",")}\`, testId="choices", aria-hidden=true, position="absolute", width=1, height=1, overflow="hidden", opacity=0.01, pointer-events="none")
      text(pasting ? pasted : "", testId="pasted", aria-hidden=true, position="absolute", width=1, height=1, overflow="hidden", opacity=0.01, pointer-events="none")
      column(flex-direction=(wide ? "row" : "column"), align-items=(wide ? "flex-start" : "stretch")):
        column(position=(wide ? "sticky" : "relative"), top=0, z-index=2, box-sizing="border-box", width=(wide ? "17.5rem" : "100%"), height=(wide ? "100vh" : "auto"), overflow-y=(wide ? "auto" : "visible"), flex-shrink=0, padding=16, gap=20, border-color="ui.border", border-style="solid", border-width=0, border-right-width=(wide ? 1 : 0), border-bottom-width=(wide ? 0 : 1)):
          Tabs(bind=side, id="side", label="Builder", tabs=[TabOption(value="theme", label="Theme"), TabOption(value="components", label="Components")]):
            if side == "theme":
              column(gap=20, padding-top=8):
                if pasted == "" || !pasting:
                  Choice(label="Colours"):
                    Look(label="Lightspeed", ${sample("neutral")}, on=(greys != "exact"), pick=pickGrey(greys == "exact" ? "neutral" : greys), testId="look-lightspeed")
                    Look(label="Exact docs", ${sample("exact")}, on=(greys == "exact"), pick=pickExact, testId="look-exact")
                  column(gap=12):
                    Switch(bind=tinted, label="Accent colour", testId="tinted")
                    if tinted:
                      ColorPicker(bind=accent, label="Accent", testId="accent", swatches=["#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#16a34a", "#0d9488", "#0891b2"])
                  Choice(label="Greys"):
${(Object.keys(grey) as (keyof typeof grey)[]).map(v => `                    Dot(label="${cap(v)}", colour="${grey[v]}", on=(greys == "${v}"), pick=pickGrey("${v}"), testId="greys-${v}")`).join("\n")}
                  Choice(label="Corners"):
${choices.radius.map(v => `                    Corner(label="${cap(v)}", size=${round[v]}, on=(corners == "${v}"), pick=pickCorners("${v}"), testId="corners-${v}")`).join("\n")}
                column(gap=8):
                  text("Density", aria-hidden=true, font-size="0.875rem", font-weight=500)
                  ToggleGroup(label="Density", values=density, change=setDensity, testId="density", options=[ToggleOption(value="compact", label="Compact"), ToggleOption(value="default", label="Default"), ToggleOption(value="comfortable", label="Roomy")])
                Switch(bind=strong, label="High contrast", testId="strong")
                Collapsible(bind=pasting, title="Paste a shadcn/ui theme"):
                  if pasting:
                    Textarea(bind=pasted, label="Theme", rows=5, placeholder=":root { --background: … } .dark { … }", help="It brings its own colours and corners.", testId="paste")
            else:
              column(gap=16, padding-top=8):
                Input(bind=find, label="Find a component", kind=InputKind.Search, placeholder="Button, table, sign in…", testId="find")
                Shelf(title="Components", parts=componentParts().filter(p => p.title.toLowerCase().includes(needle)), shown=shown, flip=flip)
                Shelf(title="Blocks", parts=blockParts().filter(p => p.title.toLowerCase().includes(needle)), shown=shown, flip=flip)
        column(testId="canvas", flex=1, min-width=0, min-height=(wide ? "100vh" : "480px"), box-sizing="border-box", padding=20, gap=16, color="ui.foreground", background-color="ui.muted"):
          row(align-items="center", justify-content="space-between", gap=12):
            text(shown.length == 1 ? "1 component" : \`\${shown.length} components\`, font-size="0.875rem", color="ui.muted-foreground", testId="count")
            row(gap=8):
              if !shown.isEmpty():
                Button(label="Clear", variant=ButtonVariant.Ghost, press=clear, testId="clear")
              Button(label="Add", variant=ButtonVariant.Outline, press=add, testId="add")
          if shown.isEmpty():
            column(flex=1, justify-content="center"):
              EmptyState(title="An empty view", description="Add components to see them in your theme.")
          for slug, i in shown.slice(0, 100) key=slug:
            column(testId=\`part-\${slug}\`, border-width=1, border-style="solid", border-color="ui.border", border-radius="ui.radius-xl", background-color="ui.background", animation="arrive 220ms ease-out"):
              row(align-items="center", justify-content="space-between", padding-left=16, padding-right=6, padding-top=6):
                text(titleOf(slug), font-size="0.75rem", font-weight=500, color="ui.muted-foreground")
                row:
                  Tool(label=\`Move \${titleOf(slug)} up\`, icon=IconName.ChevronUp, press=move(slug, -1), disabled=(i == 0), testId=\`up-\${slug}\`)
                  Tool(label=\`Move \${titleOf(slug)} down\`, icon=IconName.ChevronDown, press=move(slug, 1), disabled=(i == shown.length - 1), testId=\`down-\${slug}\`)
                  Tool(label=\`Remove \${titleOf(slug)}\`, icon=IconName.Close, press=drop(slug), disabled=false, testId=\`drop-\${slug}\`)
              column(padding=20, padding-top=10, align-items="center"):
                match slug:
${parts.map(p => `                  case "${p.slug}":\n                    ${pascal(p.slug)}Part()`).join("\n")}
                  case _:
                    box()

keyframes arrive:
  from opacity=0.01 scale=0.97
  to opacity=1 scale=1

component Tool(label: string, icon: IconName, press: action(), disabled: bool, testId: string):
  view:
    button(press=press, disabled=disabled, aria-label=label, title=label, testId=testId, appearance="none", display="flex", align-items="center", justify-content="center", width=30, height=30, padding=0, border-width=0, border-radius="ui.radius-sm", background-color="ui.clear", color="ui.muted-foreground", opacity=(disabled ? 0.35 : 1), cursor=(disabled ? "default" : "pointer"), class=ToolFace):
      match icon:
        case IconName.ChevronUp:
          Icon(name=IconName.ChevronUp, size=16)
        case IconName.ChevronDown:
          Icon(name=IconName.ChevronDown, size=16)
        case _:
          Icon(name=IconName.Close, size=16)

style ToolFace:
  :hover:
    background-color="ui.accent"
  :focus-visible:
    outline="2px solid ui.ring"

// The components that can be added, with a tick on those in the view.
component Shelf(title: string, parts: Part[], shown: string[], flip: action(string)):
  view:
    column(gap=4):
      if !parts.isEmpty():
        text(title, font-size="0.75rem", font-weight=500, color="ui.muted-foreground")
      for part in parts.slice(0, 100) key=part.slug:
        button(press=flip(part.slug), aria-pressed=shown.slice(0, 100).includes(part.slug), testId=\`shelf-\${part.slug}\`, appearance="none", display="flex", align-items="center", justify-content="space-between", min-height=34, padding-left=10, padding-right=10, border-width=0, border-radius="ui.radius-md", background-color=(shown.slice(0, 100).includes(part.slug) ? "ui.accent" : "ui.clear"), color="ui.foreground", cursor="pointer", class=ToolFace):
          text(part.title, font-size="0.875rem", font-weight=500)
          row(aria-hidden=true, color="ui.muted-foreground"):
            if shown.slice(0, 100).includes(part.slug):
              Icon(name=IconName.Check, size=16)
            else:
              Icon(name=IconName.Plus, size=16)

component Choice(label: string):
  slot
  view:
    column(gap=8):
      text(label, aria-hidden=true, font-size="0.875rem", font-weight=500)
      row(role="group", aria-label=label, gap=8):
        children

style ChoiceFace(on: bool):
  appearance="none"
  display="flex"
  align-items="center"
  justify-content="center"
  width=40
  height=40
  padding=0
  cursor="pointer"
  border-width=1
  border-style="solid"
  border-color=(on ? "ui.primary" : "ui.input")
  border-radius="ui.radius-md"
  background-color=(on ? "ui.accent" : "ui.field")
  :focus-visible:
    outline="3px solid ui.ring-soft"

// A set of colours, as it is in light and in dark.
component Look(label: string, lightPage: string, lightFill: string, lightInk: string, darkPage: string, darkFill: string, darkInk: string, on: bool, pick: action(), testId: string):
  view:
    button(press=pick, aria-label=label, aria-pressed=on, testId=testId, appearance="none", display="flex", flex-direction="column", align-items="stretch", gap=8, flex=1, min-width=0, padding=5, padding-bottom=8, border-width=1, border-style="solid", border-color=(on ? "ui.primary" : "ui.input"), border-radius="ui.radius-md", background-color=(on ? "ui.accent" : "ui.field"), color="ui.foreground", cursor="pointer", class=LookFace):
      row(aria-hidden=true, height=44, border-radius="ui.radius-xs", overflow="hidden", border-width=1, border-style="solid", border-color="ui.border"):
        Half(page=lightPage, fill=lightFill, ink=lightInk)
        Half(page=darkPage, fill=darkFill, ink=darkInk)
      text(label, font-size="0.75rem", font-weight=500, text-align="center")

style LookFace:
  :focus-visible:
    outline="3px solid ui.ring-soft"

component Half(page: string, fill: string, ink: string):
  view:
    column(flex=1, gap=5, padding=8, box-sizing="border-box", justify-content="center", background-color=page):
      box(width="60%", height=4, border-radius=2, background-color=ink)
      box(width="100%", height=12, border-radius=3, background-color=fill)

component Dot(label: string, colour: string, on: bool, pick: action(), testId: string):
  view:
    button(press=pick, aria-label=label, title=label, aria-pressed=on, testId=testId, style=[ChoiceFace(on)]):
      box(width=18, height=18, border-radius=9, background-color=colour)

// One corner of a box, as round as the choice makes it.
component Corner(label: string, size: number, on: bool, pick: action(), testId: string):
  view:
    button(press=pick, aria-label=label, title=label, aria-pressed=on, testId=testId, style=[ChoiceFace(on)]):
      box(width=18, height=18, box-sizing="border-box", border-color="ui.foreground", border-style="solid", border-width=0, border-top-width=2, border-left-width=2, border-top-left-radius=size)

${parts.map(part).join("\n")}`
}

// A size's marker. Exact works out sums such as "36px - 2px" itself, so there is room between two markers to tell what was added.
const SIZES = 10000
const STEP = 100

/** The library's tokens with a marker for each value, so that the built page can take them from CSS variables. */
export function marked(forma: string) {
  const found: { name: string; value: string }[] = []
  const text = forma.replace(/^  (ui\.\S+) = (light-dark\([^)]*\)|\S+)(.*)$/gm, (line, name: string, value: string, rest: string) => {
    if (rest.includes("scheme=fixed") || name === "ui.radius-full") return line
    const n = found.push({ name, value })
    return value.startsWith("light-dark") ? `  ${name} = light-dark(#a1b2${byte(n)}, #a1c3${byte(n)})` : `  ${name} = ${SIZES + n * STEP}px`
  })
  return { text, found }
}
const byte = (n: number) => n.toString(16).padStart(2, "0")
export const variable = (name: string) => `--${name.replace(".", "-")}`

/** Puts a CSS variable where each marker is. */
export function unmark(html: string, found: { name: string; value: string }[]) {
  const at = (n: number) => `var(${variable(found[n - 1].name)})`
  const text = html
    .replace(/light-dark\(#a1b2([0-9a-f]{2})ff, #a1c3\1ff\)/g, (_, n) => at(parseInt(n, 16)))
    .replace(/(-?)\b(1\d{4}(?:\.\d+)?)px/g, (all, minus, size) => {
      const n = Math.round((Number(size) - SIZES) / STEP)
      if (n < 1 || n > found.length || found[n - 1].value.startsWith("light-dark")) return all
      const extra = Number(size) - SIZES - n * STEP
      const value = extra ? `calc(${at(n)} + ${extra}px)` : at(n)
      return minus ? `calc(-1*${value})` : value
    })
  const left = text.match(/.{30}#a1[bc][23][0-9a-f]{2}.{10}/)
  if (left) throw new Error(`A theme value in the builder has no variable: ${left[0]}`)
  return text.replace("</head>", `<style>:root{${found.map(t => `${variable(t.name)}:${t.value}`).join(";")}}</style></head>`)
}
