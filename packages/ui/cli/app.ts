// What `lightspeed sync` and `lightspeed setup` do in an app.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import { run as theme } from "../theme/cli.ts"
import { read, replace } from "./files.ts"

const own = "node_modules/@lightspeed/ui"
type Json = Record<string, any>
const json = (file: string): Json => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {})
const app = (folder: string) => {
  if (!existsSync(join(folder, "app.contract"))) throw new Error(`${folder === "." ? "This folder" : folder} has no app.contract, so it isn't an Exact app. Run this in your app's folder.`)
  if (!existsSync(join(folder, own, "index.contract"))) throw new Error("Lightspeed isn't installed in this app. See https://cristiancibu.github.io/lightspeed/installation")
}

/** Fits the installed copy to the app: the parts for Android if it lists Android, and its theme. Safe to run at any time. */
export function sync(folder = ".", say = console.log) {
  app(folder)
  // Exact has no way to write a part for one platform, and refuses the platform's own slider anywhere in an app that runs
  // on Android. Such an app gets the ones that Lightspeed draws. What they replace is kept, for an app that leaves Android.
  const [parts, kept, used] = ["android/components", "android/replaced", "components"].map(name => join(folder, own, name))
  const wanted = !!json(join(folder, "app.json")).host?.android
  if (existsSync(parts)) for (const name of readdirSync(parts)) {
    const [part, before, now] = [join(parts, name), join(kept, name), join(used, name)]
    if (!existsSync(before) && existsSync(now)) replace(before, readFileSync(now))
    const next = wanted ? part : before
    if (existsSync(next)) replace(now, readFileSync(next))
  }
  if (wanted) say("Android is in app.json: this copy has the parts for it.")
  if (existsSync(join(folder, "lightspeed.theme.json"))) theme([folder])
}

/** The two servers, as Claude Code, Cursor and VS Code each write them. */
export const servers = (root = "") => ({
  lightspeed: { command: "bun", args: [`${root}${own}/cli/index.ts`, "mcp"] },
  "exact-docs": { type: "http", url: "https://exact.expo.dev/mcp" },
})
const mark = ["<!-- lightspeed -->", "<!-- /lightspeed -->"]
const lines = `${mark[0]}
This app is made with Exact (https://exact.expo.dev) and Lightspeed, its UI system. Before you write UI, read
\`${own}/AGENTS.md\`: it is short, and lists one small file for each component. Read only the ones you need.
After a change, run \`exact check\` and \`exact test\`.
${mark[1]}`

/** Puts Lightspeed's lines in a file for agents, or brings them up to date. The rest of the file is left as it is. */
const tell = (file: string) => {
  const text = read(file)
  const [from, to] = mark.map(m => text.indexOf(m))
  replace(file, from >= 0 && to > from ? text.slice(0, from) + lines + text.slice(to + mark[1].length) : `${text.trimEnd()}${text.trim() ? "\n\n" : ""}${lines}\n`)
}
/** Adds the servers to a file of settings. One that is there already stays as it is. */
const connect = (file: string, key: string, added: Json) => {
  const settings = json(file)
  settings[key] = { ...added, ...settings[key], lightspeed: added.lightspeed }
  replace(file, `${JSON.stringify(settings, null, 2)}\n`)
}

export function agents(folder = ".", args: string[] = [], say = console.log) {
  app(folder)
  const at = (name: string) => join(folder, name)
  const done: string[] = []
  const attempt = (name: string, work: () => void) => {
    try {
      work()
      done.push(name)
    } catch {
      say(`${name} couldn't be read, so it was left alone. Add Lightspeed to it by hand: https://cristiancibu.github.io/lightspeed/ai#connect`)
    }
  }
  attempt("AGENTS.md", () => tell(at("AGENTS.md")))
  // Claude Code reads CLAUDE.md. A new one only points to the other file.
  attempt("CLAUDE.md", () => (existsSync(at("CLAUDE.md")) ? /@AGENTS\.md/.test(read(at("CLAUDE.md"))) || tell(at("CLAUDE.md")) : replace(at("CLAUDE.md"), "@AGENTS.md\n")))
  attempt(".mcp.json", () => connect(at(".mcp.json"), "mcpServers", servers()))
  if (args.includes("--cursor") || existsSync(at(".cursor"))) attempt(".cursor/mcp.json", () => {
    const { lightspeed, "exact-docs": docs } = servers("${workspaceFolder}/")
    connect(at(".cursor/mcp.json"), "mcpServers", { lightspeed, "exact-docs": { url: docs.url } })
  })
  if (args.includes("--vscode") || existsSync(at(".vscode"))) attempt(".vscode/mcp.json", () => {
    const { lightspeed, "exact-docs": docs } = servers("${workspaceFolder}/")
    connect(at(".vscode/mcp.json"), "servers", { lightspeed: { type: "stdio", ...lightspeed }, "exact-docs": docs })
  })
  // Codex reads this file in folders that you told it to trust.
  if (args.includes("--codex") || existsSync(at(".codex"))) attempt(".codex/config.toml", () => {
    const text = read(at(".codex/config.toml"))
    const { lightspeed, "exact-docs": docs } = servers()
    const table = (name: string, body: string) => (text.includes(`[mcp_servers.${name}]`) ? "" : `[mcp_servers.${name}]\n${body}\n`)
    const added = [table("lightspeed", `command = "${lightspeed.command}"\nargs = ${JSON.stringify(lightspeed.args)}`), table("exact-docs", `url = "${docs.url}"`)].filter(Boolean).join("\n")
    if (added) replace(at(".codex/config.toml"), `${text.trimEnd()}${text.trim() ? "\n\n" : ""}${added}`)
  })
  say(`Your coding agent can find Lightspeed now: ${done.join(", ")}.`)
}

/** Everything an app needs once, after Lightspeed is added to it. Running it again changes nothing that is right. */
export function setup(folder = ".", args: string[] = [], say = console.log) {
  app(folder)
  const file = join(folder, "package.json")
  const settings = json(file)
  // An install puts a fresh copy in, so the theme and the parts for Android go in again after each one.
  const after: string = settings.scripts?.postinstall ?? ""
  if (!/\blightspeed sync\b/.test(after)) {
    settings.scripts = { ...settings.scripts, postinstall: after ? `${after} && lightspeed sync` : "lightspeed sync" }
    replace(file, `${JSON.stringify(settings, null, 2)}\n`)
    say("package.json: `lightspeed sync` runs after each install.")
  }
  sync(folder, say)
  if (!args.includes("--no-agents")) agents(folder, args, say)
  say(`\nReady. Import a component:\n\n  use { Button } from "@lightspeed/ui"\n`)
}

const first = `use { Button, ButtonVariant, Heading, Text, TextTone } from "@lightspeed/ui"

component App:
  state count = 0
  action add:
    count = count + 1
  action reset:
    count = 0
  view:
    main:
      column(min-height="100vh", align-items="center", justify-content="center", gap="ui.space-xl", padding="ui.space-2xl", background-color="ui.background"):
        Heading(value="Hello, light")
        Text(value=\`Presses: \${count}\`, tone=TextTone.Muted, testId="count")
        row(gap="ui.space-md"):
          Button(label="Press me", press=add, testId="add")
          Button(label="Start over", press=reset, variant=ButtonVariant.Outline, disabled=count == 0, testId="reset")
`
const firstTest = `test "the button counts":
  tap "add"
  tap "add"
  expect text "count" == "Presses: 2"
  tap "reset"
  expect text "count" == "Presses: 0"
`
/** Turns a folder that has only Lightspeed in it into a small app that runs. */
export function fresh(folder = ".", args: string[] = [], say = console.log) {
  if (!existsSync(join(folder, own, "index.contract"))) throw new Error("Lightspeed isn't in this folder. Add it first: https://cristiancibu.github.io/lightspeed/installation")
  const taken = ["app.contract", "app.json", "app.test.contract"].filter(name => existsSync(join(folder, name)))
  if (taken.length) throw new Error(`This folder has ${taken.join(" and ")} already. For an app you have, run: bun run lightspeed setup`)
  const slug = basename(resolve(folder)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "my-app"
  const name = slug.replace(/-/g, " ").replace(/^./, c => c.toUpperCase())
  // An id is made of parts that start with a letter.
  const id = `com.example.${slug.replace(/-/g, "").replace(/^(?=\d)/, "app")}`
  replace(join(folder, "app.json"), `${JSON.stringify({ name, app: { id, name }, host: { ios: { minimumOS: "17.0" } }, web_mounted_references: true, web_shortcuts: {} }, null, 2)}\n`)
  replace(join(folder, "app.contract"), first)
  replace(join(folder, "app.test.contract"), firstTest)
  if (!existsSync(join(folder, ".gitignore"))) replace(join(folder, ".gitignore"), "node_modules/\n.exact/\ndist/\n")
  setup(folder, args, () => {})
  say(`${name} is ready.\n\n  exact dev web      open it in a browser\n  exact dev ios      or in the iPhone simulator\n  exact test         run its test\n\nThe app is in app.contract. Change its id in app.json before you ship it.`)
}
