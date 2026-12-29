// A server for coding agents, over standard input and output (https://modelcontextprotocol.io). It answers from the files
// in this very copy, so an agent hears about the version that the app has. It reads nothing else, writes nothing and
// doesn't use the network.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { checkTheme, choices, themeOf, type ThemeFile } from "../theme/theme.ts"

const home = join(import.meta.dir, "..")
const file = (name: string) => readFileSync(join(home, name), "utf8")
export type Known = { slug: string; title: string; group: "component" | "block"; summary: string; names: string[]; words: string }
export type Prompt = { name: string; title: string; about: string; text: string; asks?: { name: string; about: string }[] }
type Message = { id?: string | number | null; method?: string; params?: any }

const spoken = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
const text = (type: string, description: string) => ({ type, description })
const object = (properties: object, required: string[] = []) => ({ type: "object", properties, required, additionalProperties: false })
const quiet = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

const tools = [
  { name: "get_guide", title: "Lightspeed's rules", description: "The rules for writing UI with Lightspeed in an Exact app, and the list of components. Read it once, before you write UI.", inputSchema: object({}) },
  { name: "find_components", title: "Find components", description: "Finds components and blocks for what you need, such as \"pick a date\" or \"sign in\". Without a query it lists them all.", inputSchema: object({ query: text("string", "What you need, in a few words.") }) },
  { name: "get_components", title: "Read components", description: "An example that compiles, the notes and every prop, for up to 6 components or blocks. Read this before you use one: don't guess its props.", inputSchema: object({ names: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 6, description: "Names, such as \"Button\" or \"sign-in-form\"." } }, ["names"]) },
  { name: "check_theme", title: "Try a theme", description: "Works out a theme without changing anything: its main colours, whether its text is easy to read, and the command that applies it.", inputSchema: object({
    accent: text("string", "The colour of main buttons, as hex: #2563eb."),
    ...Object.fromEntries((["neutral", "radius", "density", "contrast"] as const).map(name => [name, { type: "string", enum: [...choices[name]] }])),
  }) },
].map(tool => ({ ...tool, annotations: quiet }))

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")
const row = (k: Known) => `- ${k.title} (${k.slug}${k.group === "block" ? ", a block" : ""}): ${k.summary}`

export function find(known: Known[], query: string) {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1 && !/^(an?|the|to|of|for|with|and|or|in|on|my|me|that|is|are|you|it|some|something|show|add|make)$/.test(w))
  const score = (k: Known) => words.reduce((sum, word) => {
    const stem = word.length > 4 ? word.replace(/(ing|es|s)$/, "") : word
    // From the start of a word, so that "are" doesn't find a textarea. Names such as SignInForm are taken apart.
    const has = (s: string) => ` ${s.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()}`.replace(/[^a-z0-9]+/g, " ").includes(` ${stem}`)
    return sum + (plain(k.title) === plain(query) ? 20 : 0) + (has(k.title) ? 6 : 0) + (has(k.names.join(" ")) ? 3 : 0) + (has(k.words) ? 4 : 0) + (has(k.summary) ? 2 : 0)
  }, 0)
  return known.map(k => [score(k), k] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, k]) => k)
}

function call(name: string, args: any = {}): string {
  const known: Known[] = JSON.parse(file("agents/index.json"))
  if (name === "get_guide") return file("AGENTS.md")
  if (name === "find_components") {
    const query = String(args.query ?? "").trim()
    if (!query) return known.map(row).join("\n")
    const found = find(known, query)
    return found.length ? `${found.map(row).join("\n")}\n\nRead one with get_components before you use it.` : `Nothing in Lightspeed fits "${query.slice(0, 80)}". Here is all there is:\n${known.map(row).join("\n")}`
  }
  if (name === "get_components") {
    if (!Array.isArray(args.names) || !args.names.length) throw new Error("Give `names`, a list such as [\"Button\"].")
    return args.names.slice(0, 6).map((wanted: unknown) => {
      const key = plain(String(wanted))
      const hit = known.find(k => plain(k.slug) === key || plain(k.title) === key) ?? known.find(k => k.names.some(n => plain(n) === key))
      if (hit) return file(`agents/${hit.slug}.md`)
      const near = find(known, String(wanted)).slice(0, 3).map(k => k.title)
      return `There is no "${String(wanted).slice(0, 60)}" in Lightspeed.${near.length ? ` Closest: ${near.join(", ")}.` : ""}\n`
    }).join("\n")
  }
  if (name === "check_theme") {
    const options = Object.fromEntries((["accent", "neutral", "radius", "density", "contrast"] as const).filter(k => args[k]).map(k => [k, String(args[k])])) as ThemeFile
    const theme = themeOf(options)
    const hard = checkTheme(theme).filter(c => c.ratio < c.least)
    const pair = (token: string) => [theme[token as keyof typeof theme]].flat().join(" in light, ")
    return `${["ui.primary", "ui.primary-foreground", "ui.background", "ui.ring"].map(t => `${t}: ${pair(t)}${Array.isArray(theme[t as keyof typeof theme]) ? " in dark" : ""}`).join("\n")}

${hard.length ? `Hard to read, so the command will refuse it:\n${hard.map(c => `- ${c.text} on ${c.on} is ${c.ratio.toFixed(2)} to 1 in ${c.scheme}, and needs ${c.least}`).join("\n")}` : "All its text is easy to read."}

Apply it in the app's folder:
bun run lightspeed theme${Object.entries(options).map(([k, v]) => ` --${k} ${/^[\w-]+$/.test(v as string) ? v : `"${v}"`}`).join("")}`
  }
  throw Object.assign(new Error(`There is no tool "${name}".`), { code: -32602 })
}

/** The answer to one message, or nothing for one that asks for none. */
export function answer(message: Message): object | undefined {
  const { id, method, params = {} } = message
  if (id === undefined || id === null) return
  const reply = (result: object) => ({ jsonrpc: "2.0", id, result })
  const refuse = (code: number, why: string) => ({ jsonrpc: "2.0", id, error: { code, message: why } })
  const prompts = (): Prompt[] => JSON.parse(file("agents/prompts.json"))
  if (method === "initialize") return reply({
    protocolVersion: spoken.includes(params.protocolVersion) ? params.protocolVersion : spoken[1],
    capabilities: { tools: {}, prompts: {} },
    serverInfo: { name: "lightspeed", title: "Lightspeed", version: JSON.parse(file("package.json")).version },
    instructions: "Lightspeed is the UI system for apps made with Exact. Call get_guide once before you write UI, then get_components for each component you use. Exact's own docs are on another server, https://exact.expo.dev/mcp.",
  })
  if (method === "ping") return reply({})
  if (method === "tools/list") return reply({ tools })
  if (method === "tools/call") {
    try {
      return reply({ content: [{ type: "text", text: call(params.name, params.arguments) }] })
    } catch (error) {
      const { code, message: why } = error as Error & { code?: number }
      // The agent sees what went wrong with a tool, and can put it right.
      return code === -32602 ? refuse(code, why) : reply({ content: [{ type: "text", text: why }], isError: true })
    }
  }
  if (method === "prompts/list") return reply({ prompts: prompts().map(p => ({ name: p.name, title: p.title, description: p.about, arguments: (p.asks ?? []).map(a => ({ name: a.name, description: a.about, required: false })) })) })
  if (method === "prompts/get") {
    const prompt = prompts().find(p => p.name === params.name)
    if (!prompt) return refuse(-32602, `There is no prompt "${params.name}".`)
    const said = prompt.text.replace(/<([^<>\n]+)>/g, (whole, about) => {
      const ask = prompt.asks?.find(a => a.about === about)
      return (ask && params.arguments?.[ask.name]) || whole
    })
    return reply({ description: prompt.about, messages: [{ role: "user", content: { type: "text", text: said } }] })
  }
  return refuse(-32601, `Lightspeed's server doesn't know ${method}.`)
}

export async function serve() {
  let rest = ""
  const decoder = new TextDecoder()
  const send = (message: object) => process.stdout.write(`${JSON.stringify(message)}\n`)
  for await (const chunk of Bun.stdin.stream()) {
    rest += decoder.decode(chunk, { stream: true })
    const lines = rest.split("\n")
    rest = lines.pop()!
    for (const line of lines) {
      if (!line.trim()) continue
      let message: Message
      try {
        message = JSON.parse(line)
      } catch {
        send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "That line isn't JSON." } })
        continue
      }
      const said = answer(message)
      if (said) send(said)
    }
  }
}
