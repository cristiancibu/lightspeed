// What coding agents read. `bun docs/agents.ts` writes it into the package, so that it is in every app beside the code it
// describes: a short guide with a list, a small file for each component, and what the server in `cli/mcp.ts` answers from.
// An agent reads the guide and the two or three files it needs, not everything. The docs site has it all in one file too.
import { mkdirSync, readdirSync, rmSync } from "node:fs"
import { join } from "node:path"
import { blocks, components, type Page } from "./content.ts"
import { tasks } from "./prompts.ts"
import { entry, example, root } from "./source.ts"
import { words } from "./words.ts"
import type { Known } from "../packages/ui/cli/mcp.ts"

const line = (name: string) => {
  const e = entry(name)
  if (e.kind === "enum") return `${name}: ${e.values.map(v => `${name}.${v}`).join(" | ")}`
  const props = e.props.map(p => `${p.name}: ${p.type}${p.fallback ? ` = ${p.fallback}` : ""}`).join(", ")
  if (e.kind === "record") return `${name}(${props})  // a record`
  return `${name}(${props})${[e.bind && `bind replaces ${e.bind} and its action`, e.slot && "takes indented content"].filter(Boolean).map((t, i) => `${i ? ", " : "  // "}${t}`).join("")}`
}
/** The whole description: what it is, and where it fits. */
export const told = (p: Page) => (p.use ? `${p.summary} ${p.use}` : p.summary)
export const pageText = (p: Page, level = 1) => {
  const { use, body } = example(p)
  return `${"#".repeat(level)} ${p.title}

${told(p)}

\`\`\`contract
${level === 1 ? `${use}\n\n` : ""}${body}
\`\`\`
${level === 1 ? (p.more ?? []).map(m => `\n## ${m.title}\n${m.text ? `\n${m.text}\n` : ""}\n\`\`\`contract\n${example(m).use}\n\n${example(m).body}\n\`\`\`\n`).join("") : ""}${p.notes ? `\n${p.notes.map(n => `- ${n}`).join("\n")}\n` : ""}
\`\`\`text
${p.of.map(line).join("\n")}
\`\`\`
`
}

const rules = `## Rules

- Read a component's own file before you use it. Don't guess props.
- Import from the package: \`use { Button, Card } from "@lightspeed/ui"\`.
- Look here before you draw something yourself. If a block fits, start from it.
- Pass arguments by name: \`Button(label="Save", press=save)\`. Variants are enums: \`ButtonVariant.Outline\`, not a string.
- Controls keep no value of their own. Give them your state with \`bind\`: \`Input(bind=email, label="Email")\`.
- Every control takes a \`label\`. Leave it in: it is also the name for screen readers.
- Use tokens for colours, corners and gaps: \`background-color="ui.card"\`, \`gap="ui.space-xl"\`. Don't write hex colours, or light and dark versions of your own.
- A ground and its text go together: \`ui.primary\` with \`ui.primary-foreground\`, and so on.
- One \`Default\` button to a view. Use \`Outline\`, \`Secondary\` or \`Ghost\` for the rest, and \`Destructive\` only for what can't be undone.
- \`id\` in Menu, Select, Dialog, AlertDialog and Tabs is written out, and unique on the page.
- Content you want to hide goes in an \`if\` that you write: a library can't hide what it is given.
- Lightspeed's texts keep their last two or three words together, so no line has one word alone. For a sentence that you draw with \`text\`, do the same: \`text(tidy(body))\`. In a test, those spaces are \`\\u00A0\`: \`"Enter your email\\u00A0address."\`. Texts under 18 characters have none.
- A size comes from a \`style\` of your own: \`style=[Wide]\`. It takes sizes, not colours.
- A \`task\`, and so Toast, belongs in the app's root.
- Controls that change a value vibrate by themselves, so don't add \`haptic(…)\` to their actions. Give a Button that matters a \`feedback\`, such as \`Haptic.Success\`, and leave the rest still. An app with \`app App uses [...]\` needs \`haptics\` in that list. \`haptics = false\` under \`provide:\` in the root turns them all off.
- While something is sent, set \`busy\` on the Button or the block, with a \`busyLabel\` such as "Saving…". Don't put a Spinner beside it or disable it yourself.
- Say how something went with one Toast: \`variant=ToastVariant.Success\`, \`Info\`, \`Warning\` or \`Destructive\`, and \`Loading\` while it lasts. Give it \`actionLabel="Undo"\` when people can take it back.
- \`icon\` in a TabOption is optional, so write \`icon=some(IconName.Star)\`.
- A page with fields: \`interactive-widget="resizes-visual"\` on the root \`main\`, and \`keyboardDismissMode="interactive"\` on the scroller. A bar at the bottom needs \`padding-bottom="var(--exact-keyboard-inset-bottom, 0px)"\`. Without these, iOS shows a plain strip behind the keys.
- For content that blurs softly under the bars of iOS, put \`-exact-scroll-edge-effect-style="top bottom soft"\` on the scroller.
- Don't build switches, menus or alerts for iOS and macOS. Lightspeed shows the platform's own there.
- For Android, list it in \`app.json\` (\`"host": { "android": {} }\`) and run \`sync\` again: the app then gets a Slider that Lightspeed draws, on every platform. Android draws text fields over everything else, so keep them out from under a Popover, HoverCard, Tooltip, ContextMenu or UserMenu.

## Coming from shadcn/ui or React Native Reusables

- The names of colours are the same, without the dashes in front: \`--muted-foreground\` is \`ui.muted-foreground\`.
- Parts are props: \`CardTitle\` and \`CardDescription\` are \`Card(title=…, description=…)\`, and \`SelectItem\` is \`SelectOption(value="free", label="Free")\`.
- DropdownMenu is \`Menu\`. \`className\` has no counterpart.
- Spaces: ${["2xs", "xs", "sm", "md", "lg", "xl", "2xl"].map((n, i) => `\`ui.space-${n}\` ${[3, 4, 6, 8, 12, 16, 24][i]}px`).join(", ")}. Corners: \`ui.radius-xs\` 4px to \`ui.radius-xl\` 12px, and \`ui.radius-full\`.
`

const look = `## Theme

Never edit files in \`node_modules/@lightspeed/ui\`, and don't redefine \`ui.\` tokens in \`app.forma\`.
The app's look is in \`lightspeed.theme.json\`. In the app's folder:

\`\`\`sh
bun run lightspeed theme --from theme.css      # any shadcn/ui theme: CSS with :root and .dark
bun run lightspeed theme --accent "#2563eb" --neutral zinc --radius large --density compact --contrast high
bun run lightspeed theme --reset
\`\`\`

It works out hover, focus and see-through shades, and says which pairs are hard to read.

## Check your work

Run \`exact check web\`, \`exact check ios\` and \`exact check macos\`, then \`exact test\`. Find things in tests by \`testId\`.
Exact's own docs: https://exact.expo.dev/llms.txt, or the \`exact-docs\` server.`

const lines = (list: Page[]) => list.map(p => `- [${p.title}](agents/${p.slug}.md): ${p.summary}`).join("\n")
/** The guide in the package: what to know, and where the rest is. */
export const guide = () => `# Lightspeed for coding agents

The UI system made for Exact, Expo's framework: components and blocks. Read the rules, then open only the files of the
components you need. Each has an example that compiles, notes and every prop.

${rules}
${look}

## Components

${lines(components)}

## Blocks

${lines(blocks)}

<!-- Made from the source by \`bun run agents\`. -->
`
/** All of it in one file, for the docs site. */
export const everything = () => `# Lightspeed for coding agents

The UI system made for Exact, Expo's framework: components and blocks, all in one file. It is long. In an app that has
Lightspeed, node_modules/@lightspeed/ui/AGENTS.md is the short way in.

${rules}
${look}

## Components

${components.map(p => pageText(p, 3)).join("\n")}
## Blocks

${blocks.map(p => pageText(p, 3)).join("\n")}`

const known: Known[] = ([["component", components], ["block", blocks]] as const).flatMap(([group, list]) =>
  list.map(p => ({ slug: p.slug, title: p.title, group, summary: told(p), names: p.of, words: words[p.slug] ?? "" })))
const files: Record<string, string> = {
  "AGENTS.md": guide(),
  "agents/index.json": `${JSON.stringify(known, null, 1)}\n`,
  "agents/prompts.json": `${JSON.stringify(tasks, null, 1)}\n`,
  ...Object.fromEntries([...components, ...blocks].map(p => [`agents/${p.slug}.md`, pageText(p)])),
  "CHANGELOG.md": await Bun.file(join(root, "CHANGELOG.md")).text(),
}
if (import.meta.main) {
  const ui = join(root, "packages/ui")
  const old = readdirSync(ui, { recursive: true }).map(String).filter(f => f.startsWith("agents/") && !files[f])
  if (process.argv.includes("--check")) {
    const behind = old
    for (const [name, text] of Object.entries(files)) if (!(await Bun.file(join(ui, name)).exists()) || (await Bun.file(join(ui, name)).text()) !== text) behind.push(name)
    if (behind.length) throw new Error(`Behind the source in packages/ui: ${behind.join(", ")}. Run \`bun run agents\`.`)
    const readme = await Bun.file(join(root, "README.md")).text()
    const missing = known.filter(k => !readme.includes(`/${k.group}s/${k.slug}"`)).map(k => k.title)
    if (missing.length) throw new Error(`The README doesn't list ${missing.join(", ")}.`)
  } else {
    mkdirSync(join(ui, "agents"), { recursive: true })
    for (const name of old) rmSync(join(ui, name))
    for (const [name, text] of Object.entries(files)) await Bun.write(join(ui, name), text)
  }
}
