// Makes one Exact app of every example in the docs, with a page for each. The
// code shown under a demo is the code that runs in it.
import { blocks, components, type Example, type Page } from "./content.ts"
import { example, indent } from "./source.ts"

export const name = (slug: string) => slug.replace(/-/g, "")
export const pascal = (slug: string) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())
/** The example in the middle of its page. */
const stage = (p: Example) =>
  `column(min-height="100vh", box-sizing="border-box", padding="40px 20px", align-items="center", justify-content="center"):
  column(${p.width ? `width="100%", max-width=${p.width}` : `max-width="100%", align-items="center"`}, gap=16):
${indent(p.view, 4)}`

/** Timers read only the root's state. So these demos keep theirs there, and each gets names of its own: `message` becomes `toastUndoMessage`. */
const apart = (p: { slug: string; state?: string }, code: string) => {
  const names = new Set([...(p.state ?? "").matchAll(/^(?:state|derive|action|task|resource) (\w+)/gm)].map(m => m[1]))
  const own = (text: string): string =>
    // Texts stay, except for what a template puts in. `busy=` is a prop's name, and `.length` a field's.
    text.replace(/"(?:[^"\\]|\\.)*"|\/\/.*|`[^`]*`|(?<![\w.])[a-z]\w*(?!=(?!=)|\w)/g, t =>
      t[0] === "`" ? t.replace(/\$\{([^}]*)\}/g, (_, inner) => `\${${own(inner)}}`) : names.has(t) ? name(p.slug) + t[0].toUpperCase() + t.slice(1) : t)
  return own(code)
}
type Demo = Example & { root?: boolean }
/** The demos, shared out over a few apps. A page carries the whole app it is part of, so one app of all of them would be slow to open. */
export const demoGroups = (count: number) => {
  const all: Demo[] = [...components, ...blocks].flatMap((p): Demo[] => [p, ...(p.more ?? [])])
  return Array.from({ length: count }, (_, n) => all.filter((_, i) => i % count === n))
}
/** The app's source, with its routes under `place`. What needs a timer is outside of the routes. */
export function demoApp(place: string, pages: Demo[]) {
  const inRoot = pages.filter(p => p.root)
  return `use { ${[...new Set(pages.flatMap(p => example(p).used))].sort().join(", ")} } from "@lightspeed/ui"

font "Inter":
  400 = "assets/Inter-Regular.ttf"
  500 = "assets/Inter-Medium.ttf"
  600 = "assets/Inter-SemiBold.ttf"
  800 = "assets/Inter-ExtraBold.ttf"

routes nav:
  home "${place}" render=build Nothing:
${pages.map(p => `    ${name(p.slug)} "${place}/${p.slug}" render=build ${p.root ? "Nothing" : `${pascal(p.slug)}Demo`}`).join("\n")}
  notfound render=build Nothing

component App:
${inRoot.map(p => indent(apart(p, p.state ?? ""), 2)).join("\n")}
  view:
    main(navigationKey=\`\${top(nav).id}\`, width="100%", min-height="100%", color="ui.foreground", font-family="Inter, sans-serif"):
      outlet
${inRoot.map(p => `      if top(nav).name == "${name(p.slug)}":\n${indent(apart(p, stage(p)), 8)}`).join("\n")}

${pages.filter(p => p.styles).map(p => p.styles).join("\n\n")}

component Nothing:
  view:
    box()

${pages.filter(p => !p.root).map(p => `component ${pascal(p.slug)}Demo:\n${p.state ? indent(p.state, 2) + "\n" : ""}  view:\n${indent(stage(p), 4)}\n`).join("\n")}`
}
