// Compiles every example in the docs on web, iOS and macOS, and on Android as an
// app that lists Android, and looks for exports that have no page. Needs EXACT_ROOT, as `exact` does.
// With --next it counts how many pass on Linux and Windows instead, for the graph on the Roadmap page.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { blocks, components, type Example } from "./content.ts"
import { slides } from "./works.ts"
import { barCode, sampleBars } from "./menus.ts"
import { samples, tabsCode } from "./tabs.ts"
import { entry, example, exported, root } from "./source.ts"

const pages = [...components, ...blocks]
const documented = new Set(pages.flatMap(p => p.of))
// `tidy` is a function: the page of Text and the guide tell about it.
const hidden = ["BrandIcon", "BrandName", "tidy"]
const missing = exported.filter(n => !documented.has(n) && !hidden.includes(n))
if (missing.length) throw new Error(`These have no page: ${missing.join(", ")}`)
for (const name of documented) entry(name)

const app = await Bun.file(join(root, "apps/gallery/app.json")).text()
const listed = JSON.parse(app)
const android = JSON.stringify({ ...listed, host: { ...listed.host, android: {} } })
const folder = mkdtempSync(join(tmpdir(), "lightspeed-docs-"))
process.on("exit", () => rmSync(folder, { recursive: true, force: true }))
let failed = false
const next = process.argv.includes("--next")
/** What stands in the way on Linux and Windows, by example. */
const waiting: Record<string, Record<string, string[]>> = { linux: {}, windows: {} }
const run = async (page: Example & { whole?: string }) => {
  const dir = join(folder, page.slug)
  mkdirSync(dir)
  const { use, body } = example(page)
  const lines = (page.state ? body : `view:\n${body.split("\n").map(l => "  " + l).join("\n")}`).replace(/view:\n([\s\S]*)$/, (_, view: string) =>
    `view:\n  main:\n${view.split("\n").map(l => "  " + l).join("\n")}`)
  writeFileSync(join(dir, "app.json"), app)
  writeFileSync(join(dir, "app.contract"), page.whole ?? `${use}\n\ncomponent App:\n${lines.split("\n").map(l => "  " + l).join("\n")}\n`)
  await Bun.$`${join(root, "scripts/sync.sh")} ${dir}`.quiet()
  const check = async (host: string) => {
    const out = await Bun.$`exact check ${host}`.cwd(dir).quiet().nothrow()
    if (out.exitCode) {
      failed = true
      console.error(`${page.slug} on ${host}:\n${`${out.stdout}${out.stderr}`.split("\n").filter(l => /^  \S/.test(l)).slice(0, 4).join("\n")}`)
    }
  }
  if (next) {
    for (const host of Object.keys(waiting)) {
      const found = await Bun.$`exact check ${host}`.cwd(dir).quiet().nothrow()
      if (found.exitCode) waiting[host][page.slug] = `${found.stdout}${found.stderr}`.split(/^error/m).slice(1).map(e => e.split("\n")[1]?.trim() ?? "")
    }
    return
  }
  for (const host of ["web", "ios", "macos"]) await check(host)
  // An app that lists Android gets the drawn sliders when the library goes in.
  writeFileSync(join(dir, "app.json"), android)
  await Bun.$`${join(root, "scripts/sync.sh")} ${dir}`.quiet()
  await check("android")
}
const examples = [...pages.flatMap((p): Example[] => [p, ...(p.more ?? [])]), ...slides]
// What "Create your tabs" and "Create your menubar" write, as whole apps.
const written = next ? [] : [...samples.map(tabsCode), ...sampleBars.map(barCode)].map((text, i) => {
  return { slug: `made-${i}`, title: "", view: "", whole: `${text}\n\ncomponent App:\n  view:\n    main:\n      ${text.match(/^component (\w+)/m)![1]}()\n` }
})
const queue: (Example & { whole?: string })[] = [...examples, ...written]
await Promise.all(Array.from({ length: 6 }, async () => { for (let p; (p = queue.shift()); ) await run(p) }))
if (next) {
  for (const [host, those] of Object.entries(waiting)) {
    const why: Record<string, number> = {}
    for (const reasons of Object.values(those)) for (const reason of new Set(reasons)) why[reason] = (why[reason] ?? 0) + 1
    console.log(`${host}: ${examples.length - Object.keys(those).length} of ${examples.length}\n${Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([reason, n]) => `  ${n} ${reason.slice(0, 160)}`).join("\n")}`)
  }
  const count = (host: string) => examples.length - Object.keys(waiting[host]).length
  const exact = (await Bun.file(join(root, "packages/ui/package.json")).json()).exact
  writeFileSync(join(root, "docs/platforms.json"), `${JSON.stringify({ exact: exact.commit, examples: examples.length, linux: count("linux"), windows: count("windows") }, null, 2)}\n`)
  process.exit(0)
}
if (failed) process.exit(1)
console.log(`${examples.length} examples and ${written.length} tabs and menubars that the docs write pass on web, iOS, macOS and Android.`)
