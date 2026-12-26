import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { accentInto, applyTo, checkTheme, choices, contrast, createTheme, fromShadcn, readColour, readHex, themeOf } from "./theme.ts"

test("contrast matches WCAG's own examples", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5)
  expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2)
})

test("every accent stays readable, in every neutral", () => {
  const steps = [0, 51, 102, 153, 204, 255].map(v => v.toString(16).padStart(2, "0"))
  for (const neutral of choices.neutral) for (const contrast of choices.contrast)
    for (const r of steps) for (const g of steps) for (const b of steps) {
      const accent = `#${r}${g}${b}`
      const bad = checkTheme(createTheme({ accent, neutral, contrast })).filter(c => c.ratio < c.least)
      expect({ accent, neutral, bad }).toEqual({ accent, neutral, bad: [] })
    }
})

test("the default and every choice pass too", () => {
  for (const neutral of choices.neutral) for (const radius of choices.radius) for (const density of choices.density)
    expect(checkTheme(createTheme({ neutral, radius, density })).filter(c => c.ratio < c.least)).toEqual([])
})

test("the exact choice has the colours of Exact's docs", () => {
  const theme = createTheme({ neutral: "exact" })
  expect(theme["ui.background"]).toEqual(["#ffffff", "#18191b"])
  expect(theme["ui.foreground"]).toEqual(["#1c2024", "#edeef0"])
  expect(theme["ui.muted"]).toEqual(["#f0f0f3", "#272a2d"])
  expect(theme["ui.muted-foreground"]).toEqual(["#60646c", "#b0b4ba"])
  expect(theme["ui.border"]).toEqual(["#d9d9e0", "#363a3f"])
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
  expect(out).toContain("ui.radius-md = 0px")
  expect(out).toMatch(/ui\.primary-foreground = .*pair=ui\.primary$/m)
  const names = (forma: string) => [...forma.matchAll(/^  (ui\.\S+) =/gm)].map(m => m[1])
  expect(names(out)).toEqual(names(own))
})

test("own tokens go on top, and mistakes are named", () => {
  expect(themeOf({ tokens: { "ui.radius-xl": "20px" } })["ui.radius-xl"]).toBe("20px")
  const poor = checkTheme(themeOf({ tokens: { "ui.muted-foreground": ["#cccccc", "#a1a1aa"] } })).filter(c => c.ratio < c.least)
  expect(poor.map(c => c.scheme)).toEqual(["light", "light", "light"])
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

test("the look in ui.forma is the one the engine makes", () => {
  expect(applyTo(own, createTheme())).toBe(own)
})

test("reads every way a shadcn/ui theme writes a colour", () => {
  expect(readColour("0 0% 98%")).toBe("#fafafa")
  expect(readColour("hsl(0 84.2% 60.2%)")).toBe("#ef4444")
  expect(readColour("oklch(0.205 0 0)")).toBe("#171717")
  expect(readColour("oklch(0.577 0.245 27.325)")).toBe("#e7000b")
  expect(readColour("oklch(1 0 0 / 10%)")).toBe("#ffffff1a")
  expect(readColour("rgb(29, 78, 216)")).toBe("#1d4ed8")
  expect(() => readColour("var(--x)")).toThrow("not a colour")
})

test("a shadcn/ui theme becomes tokens, and the states follow", () => {
  const tokens = fromShadcn(":root { --background: 0 0% 100%; --primary: 221.2 83.2% 53.3%; --radius: 0.5rem; } .dark:root { --background: 222.2 84% 4.9%; --primary: 217.2 91.2% 59.8%; }")
  expect(tokens["ui.primary"]).toEqual(["#2563eb", "#3b82f6"])
  expect(tokens["ui.radius-md"]).toBe("6px")
  expect(themeOf({ tokens })["ui.primary-hover"]).toEqual(["#2563ebe6", "#3b82f6e6"])
  expect(themeOf({ tokens })["AccentColor"]?.[0]).toBe("#2563eb")
  expect(themeOf({ tokens: { "ui.primary": ["#171717", "#fafafa"] } })["AccentColor"]).toBeUndefined()
  expect(() => fromShadcn("body { color: red }")).toThrow("no shadcn/ui theme")
})
