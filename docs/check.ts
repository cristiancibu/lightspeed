// Compiles every example in the docs on web, iOS and macOS, and on Android as an
// app that lists Android, and looks for exports that have no page. Needs EXACT_ROOT, as `exact` does.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { blocks, components, type Example } from "./content.ts"
import { slides } from "./works.ts"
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
const run = async (page: Example) => {
  const dir = join(folder, page.slug)
  mkdirSync(dir)
  const { use, body } = example(page)
  const lines = (page.state ? body : `view:\n${body.split("\n").map(l => "  " + l).join("\n")}`).replace(/view:\n([\s\S]*)$/, (_, view: string) =>
    `view:\n  main:\n${view.split("\n").map(l => "  " + l).join("\n")}`)
  writeFileSync(join(dir, "app.json"), app)
  writeFileSync(join(dir, "app.contract"), `${use}\n\ncomponent App:\n${lines.split("\n").map(l => "  " + l).join("\n")}\n`)
  await Bun.$`${join(root, "scripts/sync.sh")} ${dir}`.quiet()
  const check = async (host: string) => {
    const out = await Bun.$`exact check ${host}`.cwd(dir).quiet().nothrow()
    if (out.exitCode) {
      failed = true
      console.error(`${page.slug} on ${host}:\n${`${out.stdout}${out.stderr}`.split("\n").filter(l => /^  \S/.test(l)).slice(0, 4).join("\n")}`)
    }
  }
  for (const host of ["web", "ios", "macos"]) await check(host)
  // An app that lists Android gets the drawn sliders when the library goes in.
  writeFileSync(join(dir, "app.json"), android)
  await Bun.$`${join(root, "scripts/sync.sh")} ${dir}`.quiet()
  await check("android")
}
const examples = [...pages.flatMap((p): Example[] => [p, ...(p.more ?? [])]), ...slides]
const queue = [...examples]
await Promise.all(Array.from({ length: 6 }, async () => { for (let p; (p = queue.shift()); ) await run(p) }))
if (failed) process.exit(1)
console.log(`${examples.length} examples pass on web, iOS, macOS and Android.`)
