// What "Create your menubar" on the Menubar page makes: the code of the menus, and a prompt for them.
// `menumaker.ts` is the app people make them in. `site.ts` reads their choices from it and shows these.
import { site } from "./prompts.ts"
import { between } from "./tabs.ts"

/** A row that is `within` sits in the menu of its own that the row above it opens. `tick`: "" for an action, or "on" or "off". */
export type Row = { label: string; icon: string; keys: string; tick: string; within: boolean; line: boolean; red: boolean; off: boolean }
export type Bar = { name: string; menus: { label: string; rows: Row[] }[] }

export const readBar = (text: string): Bar | undefined => {
  const [name, ...parts] = text.split(between.tab)
  const bar: Bar = { name: name.trim(), menus: [] }
  for (const part of parts) {
    const [kind, label, icon, keys, tick, flags] = part.split(between.part)
    if (kind === "menu") bar.menus.push({ label: label.trim() || `Menu ${bar.menus.length + 1}`, rows: [] })
    else if (flags === undefined || !bar.menus.length) return
    else bar.menus.at(-1)!.rows.push({ label: label.trim() || "Untitled", icon, keys, tick, within: flags.includes("w"), line: flags.includes("l"), red: flags.includes("r"), off: flags.includes("o") })
  }
  return bar.menus.length ? bar : undefined
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const quoted = (text: string) => JSON.stringify(text)
/** A name nobody has taken yet. */
const only = (taken: Set<string>, name: string) => {
  let free = name
  for (let n = 2; taken.has(free); n++) free = `${name}-${n}`
  taken.add(free)
  return free
}
const camel = (id: string) => id.replace(/-(\w)/g, (_, c) => c.toUpperCase())
/** ⇧⌘S, as the menu shows it. */
export const cap = (keys: string) => `${keys.includes("Shift+") ? "⇧" : ""}⌘${keys.split("+").at(-1)}`

/** Each menu's rows, with those of a menu inside it under their own row. */
const nested = (bar: Bar) => {
  const taken = new Set<string>()
  return bar.menus.map(menu => {
    const rows: (Row & { value: string; inner: (Row & { value: string })[] })[] = []
    for (const row of menu.rows) {
      const made = { ...row, value: only(taken, plain(row.label) || "row"), inner: [] }
      if (row.within && rows.length) rows.at(-1)!.inner.push(made)
      else rows.push(made)
    }
    return { label: menu.label, rows }
  })
}

export const barCode = (bar: Bar) => {
  const menus = nested(bar)
  const base = plain(bar.name).replace(/-?menubar$/, "") || "my"
  const id = /^[a-z]/.test(base) ? base : `my-${base}`
  const all = menus.flatMap(m => m.rows.flatMap(r => (r.inner.length ? r.inner : [r])))
  const ticks = all.filter(r => r.tick)
  // Exact's own words can't be the name of a state, and `On` can.
  const held = (value: string) => `${camel(/^[a-z]/.test(value) ? value : `row-${value}`)}On`
  const parts = (r: Row & { value: string }) => [
    `value=${quoted(r.value)}`, `label=${quoted(r.label)}`,
    r.icon && `icon=some(IconName.${r.icon})`, r.line && "divider=true", r.red && "destructive=true", r.off && "disabled=true",
  ]
  const leaf = (r: Row & { value: string }) => [...parts(r), r.keys && `shortcut=${quoted(r.keys)}`, r.tick && `checked=some(${held(r.value)})`].filter(Boolean).join(", ")
  const ids = new Set<string>()
  const drawn = menus.map(m => ({ ...m, id: only(ids, `${id}-${plain(m.label) || "menu"}`) }))
  const used = ["Menubar", "MenubarMenu", "MenuItem", "Text", ...(all.some(r => r.icon) || menus.some(m => m.rows.some(r => r.icon)) ? ["IconName"] : []), ...(menus.some(m => m.rows.some(r => r.inner.length)) ? ["SubMenuItem"] : [])].sort()
  return `use { ${used.join(", ")} } from "@lightspeed/ui"

component ${camel(`-${id}`)}Menubar:
  state did = "Nothing yet"
${ticks.map(r => `  state ${held(r.value)} = ${r.tick === "on"}\n`).join("")}  action act(value: string):
${ticks.length ? `    match value:
${ticks.map(r => `      case ${quoted(r.value)}:\n        ${held(r.value)} = !${held(r.value)}\n`).join("")}      case _:
        did = value` : "    did = value"}
  view:
    column(gap=12):
      Menubar(label=${quoted(bar.name || "Menus")}, order=[${drawn.map(m => quoted(m.id)).join(", ")}]):
${drawn.map(m => `        MenubarMenu(id=${quoted(m.id)}, label=${quoted(m.label)}, select=act, items=[
${m.rows.map(r => r.inner.length
    ? `          MenuItem(${parts(r).filter(Boolean).join(", ")}, items=[\n${r.inner.map(s => `            SubMenuItem(${leaf(s)})`).join(",\n")}\n          ])`
    : `          MenuItem(${leaf(r)})`).join(",\n")}
        ])`).join("\n")}
      Text(value=did)`
}

export const barPrompt = (bar: Bar) => {
  const menus = nested(bar)
  const told = (r: Row) => `${r.label}${[r.keys && cap(r.keys), r.tick && `on or off, and ${r.tick} at first`, r.red && "in red", r.off && "disabled for now"].filter(Boolean).map(t => `, ${t}`).join("")}`
  const keys = menus.some(m => m.rows.some(r => (r.inner.length ? r.inner : [r]).some(x => x.keys)))
  return `Add this menubar to my Exact app with Lightspeed${bar.name ? `. It is for "${bar.name}"` : ""}.

${menus.map(m => `${m.label}\n${m.rows.map(r => `- ${told(r.inner.length ? { ...r, keys: "", tick: "", red: false } : r)}${r.inner.length ? `, which opens:\n${r.inner.map(s => `  - ${told(s)}`).join("\n")}` : ""}`).join("\n")}`).join("\n\n")}

If the app doesn't have Lightspeed yet, follow ${site}/installation.md. Then read node_modules/@lightspeed/ui/agents/menubar.md before you start.

\`\`\`contract
${barCode(bar)}
\`\`\`

Put it at the top of the screen it belongs to, and ask me if it isn't clear which one that is. Then make every row do its work with my app's own state and actions, and take out the \`did\` text. A row that can't do anything at the moment should be disabled. Before a row deletes something, ask with an AlertDialog.
${keys ? `
For the shortcuts to work in a browser, app.json needs "web_shortcuts": {}. If my app uses one of them already, tell me and suggest another.
` : ""}
Then run exact check and exact test, and fix what they report.`
}

const row = (label: string, more: Partial<Row> = {}): Row => ({ label, icon: "", keys: "", tick: "", within: false, line: false, red: false, off: false, ...more })
/** What the maker starts with. */
export const firstBar: Bar = {
  name: "Editor",
  menus: [
    { label: "File", rows: [
      row("New note", { icon: "Plus", keys: "Mod+J" }),
      row("Save", { keys: "Mod+S" }),
      row("Share", { icon: "Share", line: true }),
      row("Mail", { icon: "Mail", within: true }),
      row("Copy link", { icon: "Link", keys: "Mod+Shift+L", within: true }),
      row("Delete", { icon: "Trash", line: true, red: true }),
    ] },
    { label: "Edit", rows: [row("Undo", { keys: "Mod+Z" }), row("Redo", { keys: "Mod+Shift+Z", off: true })] },
    { label: "View", rows: [row("Word count", { tick: "on" }), row("Reload", { keys: "Mod+R", line: true })] },
  ],
}
/** Menubars whose code `check.ts` compiles: the first one, and names that are hard to turn into code. */
export const sampleBars: Bar[] = [
  firstBar,
  { name: "", menus: [{ label: "Día \"1\"", rows: [row("A \\ and ${this}", { tick: "off" }), row("日本", { tick: "on" }), row("日本")] }] },
  { name: "2 menubar", menus: [{ label: "A", rows: [row("2", { tick: "on", icon: "Sun" }), row("In", { within: true, tick: "off", red: true, off: true, line: true })] }, { label: "A", rows: [row("2")] }] },
  { name: "Plain", menus: [{ label: "One", rows: [row("Just this")] }] },
]
