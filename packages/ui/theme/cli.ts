#!/usr/bin/env bun
// Writes a theme into an app's own copy of Lightspeed. The choices stay in the
// app's lightspeed.theme.json. Only AccentColor goes in app.forma: an override of
// a `ui.` token there stops Exact 0.1.0's web preview ("corrupt table").
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { replace } from "../cli/files.ts"
import { accentInto, applyTo, checkTheme, choices, fromShadcn, themeOf, type ThemeFile } from "./theme.ts"

const usage = `Usage: bun run lightspeed theme [options]

  --accent <hex>      the colour of main buttons, switches and focus rings
  --neutral <name>    ${choices.neutral.join(", ")}
  --radius <name>     ${choices.radius.join(", ")}
  --density <name>    ${choices.density.join(", ")}
  --contrast <name>   ${choices.contrast.join(", ")}: high makes edges, greys and reds easier to see
  --from <file>       a shadcn/ui theme: CSS with :root and .dark
  --reset             go back to Lightspeed's own look

Choices add to those in lightspeed.theme.json. With no options it applies that file.`

export function run(args: string[]) {
  const options: Record<string, string> = {}
  let folder = "."
  let reset = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--help" || arg === "-h") return console.log(usage)
    if (arg === "--reset") reset = true
    else if (/^--(accent|neutral|radius|density|contrast|from)$/.test(arg)) {
      const value = args[++i]
      if (value === undefined || value.startsWith("--")) throw new Error(`${arg} needs a value.`)
      options[arg.slice(2)] = value
    } else if (arg.startsWith("-")) throw new Error(`There is no option ${arg}.\n\n${usage}`)
    else folder = arg
  }
  const installed = join(folder, "node_modules/@lightspeed/ui/ui.forma")
  if (!existsSync(installed)) throw new Error(`${folder} has no Lightspeed in it. Install it first.`)
  const file = join(folder, "lightspeed.theme.json")
  const saved: ThemeFile = existsSync(file) && !reset ? JSON.parse(readFileSync(file, "utf8")) : {}
  const { from, ...picked } = options
  const chosen = { ...saved, ...picked } as ThemeFile
  if (from) chosen.tokens = { ...chosen.tokens, ...fromShadcn(readFileSync(from, "utf8")) }
  // `ui.base.forma` keeps the original, so that a theme never builds on another.
  const base = join(dirname(installed), "theme/ui.base.forma")
  if (!existsSync(base)) replace(base, readFileSync(installed, "utf8"))
  const original = readFileSync(base, "utf8")
  const own = join(folder, "app.forma")
  const brand = existsSync(own) ? readFileSync(own, "utf8") : ""
  if (!Object.keys(chosen).length) {
    replace(installed, original)
    if (brand) replace(own, accentInto(brand, {}))
    if (reset && existsSync(file)) replace(file, "{}\n")
    return console.log("Lightspeed has its own look.")
  }
  const theme = themeOf(chosen)
  const bad = checkTheme(theme).filter(c => c.ratio < c.least)
  const complaint = bad.map(c => `${c.text} on ${c.on} is ${c.ratio.toFixed(2)}:1 in ${c.scheme}, and needs ${c.least}:1.`).join("\n")
  // Someone else's theme is used as it is, with a warning.
  if (bad.length && !from) throw new Error(complaint)
  if (bad.length) console.warn(`This theme is hard to read in places:\n${complaint}`)
  const forma = applyTo(original, theme)
  replace(file, `${JSON.stringify(chosen, null, 2)}\n`)
  replace(installed, forma)
  const branded = accentInto(brand, theme)
  if (branded !== brand) replace(own, branded)
  const least = Math.min(...checkTheme(theme).filter(c => c.least === 4.5).map(c => c.ratio))
  console.log(`Themed ${resolve(folder)}. The lowest text contrast is ${least.toFixed(1)}:1.`)
}

if (import.meta.main) try {
  run(process.argv.slice(2))
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
