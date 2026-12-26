// Reads the library's own source for the docs.
import { Glob } from "bun"
import { join } from "node:path"

export const root = join(import.meta.dir, "..")
const ui = join(root, "packages/ui")

let text = ""
for (const file of [...new Glob("{components,blocks}/*.contract").scanSync(ui)].sort()) text += (await Bun.file(join(ui, file)).text()) + "\n"
const index = await Bun.file(join(ui, "index.contract")).text()
/** Every name an app can import. */
export const exported = [...index.matchAll(/^use \{([^}]*)\}/gm)].flatMap(m => m[1].split(",").map(n => n.trim()))

export type Prop = { name: string; type: string; fallback: string }
export type Entry = { name: string; kind: "component" | "record" | "enum"; props: Prop[]; values: string[]; slot: boolean; bind: string }

const split = (list: string) => {
  const out: string[] = []
  let depth = 0
  let quoted = false
  let part = ""
  for (const c of list) {
    if (c === '"') quoted = !quoted
    if (!quoted && "([{".includes(c)) depth++
    if (!quoted && ")]}".includes(c)) depth--
    if (c === "," && !depth && !quoted) {
      out.push(part)
      part = ""
    } else part += c
  }
  return [...out, part].map(p => p.trim()).filter(Boolean)
}
const prop = (part: string): Prop => {
  const [, name, type, fallback = ""] = part.match(/^(\w+): (.*?)(?: = (.*))?$/) ?? []
  if (!name) throw new Error(`Can't read the prop "${part}".`)
  return { name, type, fallback }
}

export function entry(name: string): Entry {
  const none = { name, props: [], values: [], slot: false, bind: "" }
  const component = text.match(new RegExp(`^component ${name}(?:\\((.*)\\))?:\\n((?:  .*\\n|\\n)*)`, "m"))
  if (component) return { ...none, kind: "component", props: split(component[1] ?? "").map(prop), slot: /^  slot$/m.test(component[2]), bind: component[2].match(/^  bind (\w+) =/m)?.[1] ?? "" }
  const record = text.match(new RegExp(`^type ${name} = \\{(.*)\\}$`, "m"))
  if (record) return { ...none, kind: "record", props: split(record[1]).map(prop) }
  const choice = text.match(new RegExp(`^enum ${name} = (.*)$`, "m"))
  if (choice) return { ...none, kind: "enum", values: choice[1].split("|").map(v => v.trim()) }
  throw new Error(`The library has no ${name}.`)
}

export const indent = (code: string, by: number) => code.split("\n").map(l => (l ? " ".repeat(by) + l : l)).join("\n")
/** An example as it reads in an app: its import, then a component's body. */
export function example(page: { styles?: string; state?: string; view: string }) {
  const used = exported.filter(n => new RegExp(`\\b${n}\\b[(.]`).test(`${page.state ?? ""}\n${page.view}`)).sort()
  const body = page.state ? `${page.state}\nview:\n${indent(page.view, 2)}` : page.view
  return { use: `use { ${used.join(", ")} } from "@lightspeed/ui"${page.styles ? `\n\n${page.styles}` : ""}`, used, body }
}
