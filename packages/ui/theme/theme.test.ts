import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { accentInto, applyTo, checkTheme, choices, contrast, createTheme, readHex, themeOf } from "./theme.ts"

test("contrast matches WCAG's own examples", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5)
  expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2)
})

test("every accent stays readable, in every neutral", () => {
  const steps = [0, 51, 102, 153, 204, 255].map(v => v.toString(16).padStart(2, "0"))
  for (const neutral of choices.neutral)
    for (const r of steps) for (const g of steps) for (const b of steps) {
      const accent = `#${r}${g}${b}`
      const bad = checkTheme(createTheme({ accent, neutral })).filter(c => c.ratio < c.least)
      expect({ accent, neutral, bad }).toEqual({ accent, neutral, bad: [] })
    }
})

test("the default and every choice pass too", () => {
  for (const neutral of choices.neutral) for (const radius of choices.radius) for (const density of choices.density)
    expect(checkTheme(createTheme({ neutral, radius, density })).filter(c => c.ratio < c.least)).toEqual([])
})

test("wrong choices say what is allowed", () => {
  expect(() => readHex("blue")).toThrow("not a hex colour")
  expect(readHex("1AF")).toBe("#11aaff")
  expect(() => createTheme({ radius: "huge" as never })).toThrow("none, small, medium, large, round")
})

const own = readFileSync(new URL("../ui.forma", import.meta.url), "utf8")

test("a theme changes values in ui.forma and keeps the rest", () => {
  const out = applyTo(own, createTheme({ accent: "#1d4ed8", radius: "none" }))
  expect(out).toContain("ui.primary = light-dark(#1d4ed8, ")
  expect(out).toContain("ui.radius-control = 0px")
  expect(out).toMatch(/ui\.on-primary = .*pair=ui\.primary$/m)
  const names = (forma: string) => [...forma.matchAll(/^  (ui\.\S+) =/gm)].map(m => m[1])
  expect(names(out)).toEqual(names(own))
})

test("own tokens go on top, and mistakes are named", () => {
  expect(themeOf({ tokens: { "ui.radius-card": "20px" } })["ui.radius-card"]).toBe("20px")
  const poor = checkTheme(themeOf({ tokens: { "ui.text-muted": ["#cccccc", "#a1a1aa"] } })).filter(c => c.ratio < c.least)
  expect(poor.map(c => c.scheme)).toEqual(["light", "light"])
  expect(() => applyTo(own, { "ui.nope": "1px" })).toThrow("no token ui.nope")
  expect(() => applyTo(own, { "ui.primary": "1px" })).toThrow("a pair of colours")
  expect(() => themeOf({ colour: "red" } as never)).toThrow('has "colour"')
})

test("the accent goes in app.forma once, and leaves the app's own lines alone", () => {
  const theme = createTheme({ accent: "#1d4ed8" })
  const app = "forma app\n\ntheme\n  brand.fill = #c8102e  scheme=fixed\n\nicons\n  icon.play = icon(sf \"play.fill\")\n"
  const once = accentInto(app, theme)
  expect(once.match(/AccentColor/g)).toHaveLength(1)
  expect(accentInto(once, theme)).toBe(once)
  expect(accentInto(once, {})).toBe(app)
  expect(accentInto("", theme)).toStartWith("forma app\n\ntheme\n  AccentColor")
  const theirs = "forma app\n\ntheme\n  AccentColor = #ff0000\n"
  expect(accentInto(theirs, theme)).toBe(theirs)
})
