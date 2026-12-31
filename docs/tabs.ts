// What "Create your tabs" on the Tabs page makes: the code of the tabs, and a prompt for them.
// `tabmaker.ts` is the app people make them in. `site.ts` reads their choices from it and shows these.
import { site } from "./prompts.ts"

export type Tab = { label: string; icon: string; about: string }
export type Made = { name: string; icons: boolean; motion: string; words: string; tabs: Tab[] }

/** The motions to choose from. Those with a `frames` are written out in the app's own code. */
export const motions: { value: string; title: string; text: string; time?: string; frames?: [string, string] }[] = [
  { value: "None", title: "None", text: "the content changes at once" },
  { value: "Slide", title: "Slide", text: "the content comes from the side of the tab you go to" },
  { value: "Rise", title: "Rise", text: "the content comes up from a little below" },
  { value: "Zoom", title: "Zoom", text: "the content grows from a little smaller" },
  { value: "Fade", title: "Fade", text: "the content fades in where it is" },
  { value: "drop", title: "Drop", text: "the content falls into its place", time: "280ms", frames: ['opacity=0.01 translate="0px -28px"', 'opacity=1 translate="0px 0px"'] },
  { value: "tumble", title: "Tumble", text: "the content turns as it lands", time: "320ms", frames: ['opacity=0.01 rotate="-6deg" scale=0.9', 'opacity=1 rotate="0deg" scale=1'] },
  { value: "swing", title: "Swing", text: "the content swings in from the side", time: "360ms", frames: ['opacity=0.01 translate="36px 0px" rotate="5deg"', 'opacity=1 translate="0px 0px" rotate="0deg"'] },
  { value: "settle", title: "Settle", text: "the content comes from a little too large", time: "260ms", frames: ["opacity=0.01 scale=1.08", "opacity=1 scale=1"] },
]
/** The motion that people describe, and their agent writes. */
export const described = "words"

/** What stands between the parts of a choice, on its way from the app to the page. */
export const between = { part: "\u241f", tab: "\u241e" }
export const readMade = (text: string): Made | undefined => {
  const [head, ...rows] = text.split(between.tab)
  const [name, icons, motion, words] = head.split(between.part)
  if (words === undefined || !rows.length) return
  return { name: name.trim(), icons: icons === "yes", motion, words: words.trim(), tabs: rows.map(r => r.split(between.part)).map(([label, icon, about], i) => ({ label: label.trim() || `Tab ${i + 1}`, icon, about: about.trim() })) }
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
/** A value for each tab, made of its name, and never the same one twice. */
const valuesOf = (tabs: Tab[]) => {
  const taken = new Set<string>()
  return tabs.map((t, i) => {
    let value = plain(t.label) || `tab-${i + 1}`
    while (taken.has(value)) value += `-${i + 1}`
    taken.add(value)
    return value
  })
}
const quoted = (text: string) => JSON.stringify(text)

export const tabsCode = (made: Made) => {
  const values = valuesOf(made.tabs)
  const id = plain(made.name) || "my-tabs"
  const component = `${`${/^[a-z]/.test(id) ? "" : "my-"}${id}`.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}${/tabs$/.test(id) ? "" : "Tabs"}`
  const own = motions.find(m => m.value === made.motion && m.frames)
  const words = made.motion === described
  const custom = own || words
  const motion = custom ? "Custom" : made.motion
  const frames = own?.frames ?? ["opacity=0.01", "opacity=1"]
  const frame = `${own?.value ?? "arrive"}in`
  const used = ["TabOption", "Tabs", "Text", ...(made.icons ? ["IconName"] : []), ...(motion === "None" ? [] : ["TabMotion"])].sort()
  const views = values.map((v, i) => `case ${i === values.length - 1 ? "_" : quoted(v)}:\n  Text(value=${quoted(made.tabs[i].about || made.tabs[i].label)})`).join("\n")
  const inset = (text: string, by: number) => text.split("\n").map(l => " ".repeat(by) + l).join("\n")
  // `Tabs` itself is the library's, so a set without a name of its own is called MyTabs.
  return `use { ${used.join(", ")} } from "@lightspeed/ui"
${custom ? `
${words ? "// A plain fade, until the motion is written here.\n" : ""}keyframes ${frame}:
  from ${frames[0]}
  to ${frames[1]}

type Reader = { prefersReducedMotion: bool }
` : ""}
component ${component === "Tabs" ? "MyTabs" : component}:
  state tab = ${quoted(values[0])}
${custom ? "  resource reader = exactViewport() as shape Reader\n" : ""}  view:
    Tabs(bind=tab, id=${quoted(id)}, label=${quoted(made.name || "Tabs")}${motion === "None" ? "" : `, motion=TabMotion.${motion}`}, tabs=[
${made.tabs.map((t, i) => `      TabOption(value=${quoted(values[i])}, label=${quoted(t.label)}${made.icons ? `, icon=some(IconName.${t.icon})` : ""})`).join(",\n")}
    ]):
${custom ? `      column(animation=(reader.prefersReducedMotion ? "none" : "${frame} ${own?.time ?? "240ms"} ease-out")):\n${inset(`match tab:\n${inset(views, 2)}`, 8)}` : inset(`match tab:\n${inset(views, 2)}`, 6)}`
}

export const tabsPrompt = (made: Made) => {
  const motion = motions.find(m => m.value === made.motion)
  return `Add these tabs to my Exact app with Lightspeed${made.name ? `. They are called "${made.name}"` : ""}.

${made.tabs.map((t, i) => `${i + 1}. ${t.label}${made.icons ? `, with the icon ${t.icon}` : ""}${t.about ? `: ${t.about}` : ""}`).join("\n")}

${made.motion === described
    ? `When the tab changes, the content should move like this: ${made.words || "<say how it moves>"}. Write that in the keyframes below, and keep it under half a second.`
    : `When the tab changes, ${motion!.text}.`}

If the app doesn't have Lightspeed yet, follow ${site}/installation.md. Then read node_modules/@lightspeed/ui/agents/tabs.md before you start.

\`\`\`contract
${tabsCode(made)}
\`\`\`

Put the tabs on the screen where they fit best, and ask me if it isn't clear which one that is. Each text in them only says what belongs there: build the real content, with my app's own state and actions. Keep what people type in the state of the screen, because the content is made anew when the tab changes.

Then run exact check and exact test, and fix what they report.`
}

const tabs: Tab[] = [
  { label: "Overview", icon: "Star", about: "What the project is about, and how far it is." },
  { label: "Activity", icon: "Clock", about: "What happened lately, newest first." },
  { label: "Files", icon: "Package", about: "Every file, with a way to add one." },
]
/** What the maker starts with. */
export const first: Made = { name: "Project", icons: true, motion: "Slide", words: "", tabs }
/** Choices whose code `check.ts` compiles: every motion, and names that are hard to turn into code. */
export const samples: Made[] = [
  ...[...motions.map(m => m.value), described].map(motion => ({ ...first, motion })),
  { name: "", icons: false, motion: "None", words: "", tabs: [{ label: "Día \"1\"", icon: "Sun", about: "A \\ and a \"quote\" and ${this}" }, { label: "Día 1", icon: "Moon", about: "" }, { label: "日本", icon: "Star", about: "" }] },
  { name: "2 tabs", icons: true, motion: "tumble", words: "", tabs: tabs.slice(0, 2) },
]
