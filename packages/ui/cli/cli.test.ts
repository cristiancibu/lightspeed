import { afterAll, expect, test } from "bun:test"
import { cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { agents, fresh, setup, sync } from "./app.ts"
import { answer, type Known } from "./mcp.ts"

const here = join(import.meta.dir, "..")
const made: string[] = []
afterAll(() => made.forEach(folder => rmSync(folder, { recursive: true, force: true })))
const quiet = () => {}
/** A folder with Lightspeed in it, and these files. */
const place = (files: Record<string, string> = {}) => {
  const folder = mkdtempSync(join(tmpdir(), "lightspeed-test-"))
  made.push(folder)
  cpSync(here, join(folder, "node_modules/@lightspeed/ui"), { recursive: true })
  for (const [name, text] of Object.entries({ "package.json": "{}", ...files })) {
    mkdirSync(join(folder, name, ".."), { recursive: true })
    writeFileSync(join(folder, name), text)
  }
  return { folder, text: (name: string) => readFileSync(join(folder, name), "utf8"), json: (name: string) => JSON.parse(readFileSync(join(folder, name), "utf8")) }
}
const app = { "app.contract": "component App:\n  view:\n    text \"Hi\"\n" }
const slider = "node_modules/@lightspeed/ui/components/slider.contract"

test("setup leaves what is there, and a second run changes nothing", () => {
  const { folder, text, json } = place({ ...app, "package.json": '{"scripts":{"postinstall":"echo hi"}}', "AGENTS.md": "# Mine\n\nBe kind.\n", "CLAUDE.md": "Be brief.\n", ".mcp.json": '{"mcpServers":{"mine":{"command":"x"}}}' })
  setup(folder, ["--cursor", "--vscode", "--codex"], quiet)
  expect(json("package.json").scripts.postinstall).toBe("echo hi && lightspeed sync")
  expect(text("AGENTS.md")).toStartWith("# Mine\n\nBe kind.\n\n<!-- lightspeed -->")
  expect(text("CLAUDE.md")).toStartWith("Be brief.\n\n<!-- lightspeed -->")
  expect(Object.keys(json(".mcp.json").mcpServers).sort()).toEqual(["exact-docs", "lightspeed", "mine"])
  const names = ["package.json", "AGENTS.md", "CLAUDE.md", ".mcp.json", ".cursor/mcp.json", ".vscode/mcp.json", ".codex/config.toml"]
  const before = names.map(text)
  setup(folder, ["--cursor", "--vscode", "--codex"], quiet)
  expect(names.map(text)).toEqual(before)
  expect(Bun.TOML.parse(text(".codex/config.toml"))).toEqual({ mcp_servers: { lightspeed: { command: "bun", args: ["node_modules/@lightspeed/ui/cli/index.ts", "mcp"] }, "exact-docs": { url: "https://exact.expo.dev/mcp" } } })
})

test("settings that can't be read are left alone", () => {
  const { folder, text } = place({ ...app, ".mcp.json": "{ // mine\n}" })
  const said: string[] = []
  agents(folder, [], line => said.push(line))
  expect(text(".mcp.json")).toBe("{ // mine\n}")
  expect(said[0]).toContain(".mcp.json couldn't be read")
})

test("an app on Android gets the drawn slider, and gives it back", () => {
  const { folder, text } = place({ ...app, "app.json": '{"host":{"android":{}}}' })
  const [own, drawn] = [text(slider), text("node_modules/@lightspeed/ui/android/components/slider.contract")]
  sync(folder, quiet)
  sync(folder, quiet)
  expect(text(slider)).toBe(drawn)
  writeFileSync(join(folder, "app.json"), "{}")
  sync(folder, quiet)
  expect(text(slider)).toBe(own)
})

test("a file that is shared with the installer's cache is never written into", () => {
  const { folder, text } = place({ ...app, "app.json": '{"host":{"android":{}}}', "lightspeed.theme.json": '{"accent":"#2563eb"}' })
  const shared = ["components/slider.contract", "ui.forma"].map((name, i) => {
    const kept = join(folder, `cache-${i}`)
    linkSync(join(folder, "node_modules/@lightspeed/ui", name), kept)
    return [kept, readFileSync(kept, "utf8")]
  })
  const log = console.log
  console.log = quiet
  sync(folder, quiet)
  console.log = log
  for (const [kept, before] of shared) expect(readFileSync(kept, "utf8")).toBe(before)
  expect(text("node_modules/@lightspeed/ui/ui.forma")).not.toBe(shared[1][1])
})

test("a new app has all its files, and never replaces one", () => {
  const { folder, json } = place()
  fresh(folder, [], quiet)
  expect(json("app.json").app.id).toMatch(/^com\.example\.[a-z][a-z0-9]*$/)
  for (const name of ["app.contract", "app.test.contract", ".gitignore", "AGENTS.md", ".mcp.json"]) expect(existsSync(join(folder, name))).toBe(true)
  expect(() => fresh(folder, [], quiet)).toThrow("already")
})

const ask = (method: string, params?: object) => answer({ id: 1, method, params }) as any
const use = (name: string, args: object = {}) => ask("tools/call", { name, arguments: args }).result

test("the server says who it is, and answers in the client's version", () => {
  expect(ask("initialize", { protocolVersion: "2025-06-18" }).result.protocolVersion).toBe("2025-06-18")
  expect(ask("initialize", { protocolVersion: "1999-01-01" }).result.protocolVersion).toBe("2025-06-18")
  expect(answer({ method: "notifications/initialized" })).toBeUndefined()
  expect(ask("resources/list").error.code).toBe(-32601)
  expect(use("get_guide").content[0].text).toContain("## Rules")
})

test("it finds what people ask for", () => {
  const first = (query: string) => use("find_components", { query }).content[0].text.match(/\((.+?)[,)]/)?.[1]
  expect(Object.fromEntries(["date picker", "login", "dropdown", "are you sure question", "loading", "switch", "notification", "faq", "a modal"].map(q => [q, first(q)]))).toEqual({
    "date picker": "calendar", login: "sign-in-form", dropdown: "menu", "are you sure question": "alert-dialog", loading: expect.stringMatching(/skeleton|spinner|progress/), switch: "switch", notification: "toast", faq: "accordion", "a modal": expect.stringMatching(/dialog/),
  })
  expect(use("find_components", { query: "zzz" }).content[0].text).toContain("Nothing in Lightspeed fits")
})

test("every component can be read by its page, its title and its own names", () => {
  const known: Known[] = JSON.parse(readFileSync(join(here, "agents/index.json"), "utf8"))
  for (const k of known) for (const name of [k.slug, k.title, ...k.names]) expect(use("get_components", { names: [name] }).content[0].text).toStartWith("# ")
  expect(use("get_components", { names: ["Buton"] }).content[0].text).toContain('There is no "Buton"')
  expect(use("get_components", { names: ["../package"] }).content[0].text).toContain("There is no")
  expect(use("get_components", {}).isError).toBe(true)
})

test("a theme comes with its command, and a wrong one with the reason", () => {
  expect(use("check_theme", { accent: "#2563eb", radius: "large" }).content[0].text).toContain('bun run lightspeed theme --accent "#2563eb" --radius large')
  expect(use("check_theme", { accent: "blue" }).isError).toBe(true)
  expect(use("check_theme", { neutral: "mud" }).isError).toBe(true)
})

test("prompts take what they ask for", () => {
  const { prompts } = ask("prompts/list").result
  expect(prompts.length).toBeGreaterThan(5)
  for (const p of prompts) for (const a of p.arguments) {
    const said = (args: object) => ask("prompts/get", { name: p.name, arguments: args }).result.messages[0].content.text
    expect(said({ [a.name]: "THIS" })).toContain("THIS")
    expect(said({})).toContain(`<${a.description}>`)
  }
})

test("it speaks one message to a line", async () => {
  const server = Bun.spawn(["bun", join(here, "cli/index.ts"), "mcp"], { stdin: "pipe", stdout: "pipe" })
  server.stdin.write('{"jsonrpc":"2.0","id":1,"method":"ping"}\n{"jsonrpc":"2.0","method":"notifications/initialized"}\nnot json\n{"jsonrpc":"2.0","id":"b","method":"tools/')
  await Bun.sleep(50)
  server.stdin.write('list"}\n')
  server.stdin.end()
  const lines = (await new Response(server.stdout).text()).trim().split("\n").map(l => JSON.parse(l))
  expect(lines.map(l => l.id)).toEqual([1, null, "b"])
  expect(lines[2].result.tools.map((t: any) => t.name)).toEqual(["get_guide", "find_components", "get_components", "check_theme"])
})
