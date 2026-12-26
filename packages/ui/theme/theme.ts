// Turns a few choices into a full set of Lightspeed tokens. No dependencies and
// no file access, so the docs run the same code in the browser.

export type Neutral = "neutral" | "zinc" | "slate" | "stone" | "gray" | "exact"
export type Radius = "none" | "small" | "medium" | "large" | "round"
export type Density = "compact" | "default" | "comfortable"
export type Contrast = "default" | "high"
export type ThemeOptions = { accent?: string; neutral?: Neutral; radius?: Radius; density?: Density; contrast?: Contrast }
/** A token's value in light and dark. Sizes have one value. */
export type Tokens = Record<string, [string, string] | string>
export type Check = { text: string; on: string; scheme: "light" | "dark"; ratio: number; least: number }

// Steps 50 to 950 of Tailwind's neutral ramps (MIT).
const tailwind = {
  neutral: ["#fafafa", "#f5f5f5", "#e5e5e5", "#d4d4d4", "#a3a3a3", "#737373", "#525252", "#404040", "#262626", "#171717", "#0a0a0a"],
  zinc: ["#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8", "#a1a1aa", "#71717a", "#52525b", "#3f3f46", "#27272a", "#18181b", "#09090b"],
  slate: ["#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155", "#1e293b", "#0f172a", "#020617"],
  stone: ["#fafaf9", "#f5f5f4", "#e7e5e4", "#d6d3d1", "#a8a29e", "#78716c", "#57534e", "#44403c", "#292524", "#1c1917", "#0c0a09"],
  gray: ["#f9fafb", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937", "#111827", "#030712"],
}
type Ramp = { light: string[]; dark: string[]; edge: [string, string] }
const ramps = {
  ...Object.fromEntries(Object.entries(tailwind).map(([name, n]) => [name, { light: n, dark: n, edge: [n[2], n[8]] }])),
  // The colours of Exact's own docs, exact.expo.dev. Its light and dark greys are two sets, and its dark borders are lighter than its fills.
  exact: {
    light: ["#f9f9fb", "#f0f0f3", "#d9d9e0", "#c7c8d1", "#8b8d98", "#60646c", "#60646c", "#60646c", "#2e3135", "#1c2024", "#1c2024"],
    dark: ["#edeef0", "#edeef0", "#b0b4ba", "#b0b4ba", "#b0b4ba", "#777b84", "#696e77", "#474c54", "#272a2d", "#18191b", "#18191b"],
    edge: ["#d9d9e0", "#363a3f"],
  },
} as Record<Neutral, Ramp>
const radii: Record<Radius, number[]> = { none: [0, 0, 0, 0, 0], small: [3, 4, 4, 6, 8], medium: [4, 6, 8, 10, 12], large: [6, 8, 12, 14, 18], round: [6, 14, 26, 18, 24] }
const heights: Record<Density, number[]> = { compact: [28, 32, 36], default: [32, 36, 40], comfortable: [36, 40, 46] }
const spaces: Record<Density, number[]> = { compact: [3, 3, 5, 6, 10, 12, 18], default: [3, 4, 6, 8, 12, 16, 24], comfortable: [3, 5, 8, 10, 14, 20, 30] }

export const choices = {
  neutral: Object.keys(ramps) as Neutral[],
  radius: Object.keys(radii) as Radius[],
  density: Object.keys(heights) as Density[],
  contrast: ["default", "high"] as Contrast[],
}

type Rgb = [number, number, number]
const parse = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const alphaOf = (hex: string) => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1)
const byte = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")
const format = (c: Rgb) => "#" + c.map(byte).join("")
const mix = (a: string, b: string, share: number) => {
  const [x, y] = [parse(a), parse(b)]
  return format(x.map((v, i) => v + (y[i] - v) * share) as Rgb)
}
/** The colour at a share of its own opacity, as Tailwind's `/50` does. */
const fade = (hex: string, share: number) => hex.slice(0, 7) + byte(alphaOf(hex) * share * 255)
/** What the eye sees of a see-through colour on a solid one. */
const over = (top: string, ground: string) => mix(ground, top, alphaOf(top))
const luminance = (hex: string) => {
  const [r, g, b] = parse(hex).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** WCAG contrast, from 1 to 21. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** The nearest colour to `from`, going towards `to`, that passes. */
const until = (from: string, to: string, passes: (c: string) => boolean) => {
  for (let i = 0; i <= 100; i++) {
    const c = mix(from, to, i / 100)
    if (passes(c)) return c
  }
  return to
}

/** `#abc` and `ABCDEF` become `#aabbcc` and `#abcdef`. Eight digits keep their opacity. */
export function readHex(value: string): string {
  let hex = value.trim().replace(/^#/, "").toLowerCase()
  if (/^[0-9a-f]{3}$/.test(hex)) hex = [...hex].map(c => c + c).join("")
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(hex)) throw new Error(`"${value}" is not a hex colour such as #1d4ed8.`)
  return "#" + hex
}

const both = (value: Tokens[string]) => value as [string, string]
const pairOf = (light: string, dark: string): [string, string] => [light, dark]

/** The accent of iOS and macOS controls: 3:1 under white, and against the page. */
const nativeAccent = (accent: string, page: string): [string, string] => {
  const bright = until(accent, "#000000", c => contrast(c, "#ffffff") >= 3)
  return [bright, until(contrast(accent, "#ffffff") >= 3 ? accent : bright, "#ffffff", c => contrast(c, page) >= 3)]
}

/** The colours a person or a shadcn/ui theme sets. The rest follow from them: see `derive`. */
function baseOf(options: ThemeOptions): Tokens {
  const pick = <T extends string>(name: keyof typeof choices, fallback: T): T => {
    const value = (options[name] ?? fallback) as T
    if (!(choices[name] as string[]).includes(value)) throw new Error(`${name} is one of ${choices[name].join(", ")}, not "${value}".`)
    return value
  }
  const { light: n, dark: d, edge: line } = ramps[pick<Neutral>("neutral", "neutral")]
  const corners = radii[pick<Radius>("radius", "medium")]
  const density = pick<Density>("density", "default")
  const high = pick<Contrast>("contrast", "default") === "high"
  const [white, ink, page] = ["#ffffff", n[10], d[10]]

  // The accent must stand out from the page, and text must be readable on it.
  const inkOn = (fill: string, r: string[]) => (contrast(r[0], fill) >= contrast(r[9], fill) ? r[0] : r[9])
  // Also under the pointer, where a little of the page shows through.
  const readable = (fill: string, ground: string, r: string[]) => [fill, over(fade(fill, 0.9), ground)].every(c => contrast(inkOn(fill, r), c) >= 4.5)
  const accent = options.accent ? readHex(options.accent).slice(0, 7) : ""
  const light = accent ? until(accent, "#000000", c => readable(c, white, n) && contrast(c, white) >= 3) : n[9]
  const dark = accent ? until(accent, "#ffffff", c => readable(c, page, d) && contrast(c, page) >= 4.5) : d[0]
  // shadcn/ui's own red, border and grey. High contrast moves each until it is easy to see.
  const red = high ? pairOf(until("#ef4444", "#000000", c => contrast(c, white) >= 4.6), until("#e14e4e", "#ffffff", c => contrast(c, page) >= 7)) : pairOf("#ef4444", "#e14e4e")
  const edge = high ? pairOf(until(n[4], "#000000", c => contrast(c, white) >= 3.2), until(d[6], "#ffffff", c => contrast(c, page) >= 3.2)) : pairOf(...line)
  const quiet = high ? pairOf(until(n[5], "#000000", c => contrast(c, white) >= 7), until(d[4], "#ffffff", c => contrast(c, page) >= 9)) : pairOf(until(n[5], "#000000", c => contrast(c, white) >= 4.6), d[4])

  const theme: Tokens = {
    "ui.background": [white, page],
    "ui.foreground": [ink, d[0]],
    "ui.card": [white, page],
    "ui.card-foreground": [ink, d[0]],
    "ui.popover": [white, page],
    "ui.popover-foreground": [ink, d[0]],
    "ui.primary": [light, dark],
    "ui.primary-foreground": [inkOn(light, n), inkOn(dark, d)],
    "ui.secondary": [n[1], d[8]],
    "ui.secondary-foreground": [n[9], d[0]],
    "ui.muted": [n[1], d[8]],
    "ui.muted-foreground": quiet,
    "ui.accent": [n[1], d[8]],
    "ui.accent-foreground": [n[9], d[0]],
    "ui.destructive": red,
    "ui.destructive-foreground": high ? [white, d[10]] : [white, white],
    "ui.border": [line[0], high ? d[7] : line[1]],
    "ui.input": edge,
    "ui.ring": accent ? [light, dark] : ["#a1a1a1", "#737373"],
  }
  const put = (names: string[], sizes: number[]) => names.forEach((name, i) => (theme[`ui.${name}`] = `${sizes[i]}px`))
  put(["radius-xs", "radius-sm", "radius-md", "radius-lg", "radius-xl"], corners)
  put(["control-sm", "control-md", "control-lg"], heights[density])
  put(["space-2xs", "space-xs", "space-sm", "space-md", "space-lg", "space-xl", "space-2xl"], spaces[density])
  if (accent) theme["AccentColor"] = nativeAccent(accent, page)
  return theme
}

/** Adds the states and see-through fills, with the same shares as React Native Reusables. */
function derive(theme: Tokens, high: boolean): Tokens {
  const [page, primary, secondary, accent, red, ring, input, ink] = ["background", "primary", "secondary", "accent", "destructive", "ring", "input", "foreground"].map(n => both(theme[`ui.${n}`]))
  const each = (colour: [string, string], light: number, dark = light) => pairOf(light === 1 ? colour[0] : fade(colour[0], light), dark === 1 ? colour[1] : fade(colour[1], dark))
  return {
    ...theme,
    "ui.primary-hover": each(primary, 0.9),
    "ui.primary-soft": each(primary, 0.2),
    "ui.secondary-hover": each(secondary, 0.8),
    "ui.accent-soft": each(accent, 1, 0.5),
    "ui.accent-faint": each(accent, 0.5),
    "ui.destructive-fill": each(red, 1, high ? 1 : 0.6),
    "ui.destructive-hover": each(red, 0.9),
    "ui.destructive-soft": each(red, 0.1, 0.2),
    "ui.ring-soft": each(ring, high ? 1 : 0.5),
    "ui.field": [page[0], fade(input[1], 0.3)],
    "ui.field-hover": [accent[0], fade(input[1], 0.5)],
    "ui.tab": [page[0], fade(input[1], 0.3)],
    "ui.tab-border": [fade(page[0], 0), fade(ink[1], 0.1)],
    "ui.tab-quiet": [ink[0], both(theme["ui.muted-foreground"])[1]],
    "ui.switch-off": each(input, 1, 0.8),
    "ui.switch-thumb": [page[0], ink[1]],
  }
}

export const createTheme = (options: ThemeOptions = {}): Tokens => derive(baseOf(options), options.contrast === "high")

/** Every pair that people have to read or find, with its contrast. */
export function checkTheme(theme: Tokens): Check[] {
  const pairs: [string, string, number][] = [
    ...["background", "card", "popover"].flatMap(g => [[g === "background" ? "ui.foreground" : `ui.${g}-foreground`, `ui.${g}`, 4.5], ["ui.muted-foreground", `ui.${g}`, 4.5]] as [string, string, number][]),
    ...["primary", "primary-hover", "secondary", "accent"].map(g => [`ui.${g.replace("-hover", "")}-foreground`, `ui.${g}`, 4.5] as [string, string, number]),
    // White on shadcn/ui's red is 3.8:1. High contrast passes 4.5.
    ["ui.destructive-foreground", "ui.destructive-fill", 3], ["ui.destructive", "ui.background", 3], ["ui.primary", "ui.background", 3],
  ]
  if (theme["AccentColor"]) pairs.push(["AccentColor", "ui.background", 3])
  return pairs.flatMap(([text, on, least]) =>
    (["light", "dark"] as const).map((scheme, i) => {
      const page = both(theme["ui.background"])[i]
      const ground = over(both(theme[on])[i], page)
      return { text, on, scheme, least, ratio: contrast(over(both(theme[text])[i], ground), ground) }
    }))
}

/** What an app keeps in `lightspeed.theme.json`. `tokens` are its own values, by name. */
export type ThemeFile = ThemeOptions & { tokens?: Record<string, string | [string, string]> }

/** The theme a file asks for: its choices, then its own tokens, then what follows from both. */
export function themeOf(file: ThemeFile): Tokens {
  const known = ["accent", "neutral", "radius", "density", "contrast", "tokens"]
  for (const key of Object.keys(file)) if (!known.includes(key)) throw new Error(`lightspeed.theme.json has "${key}". It takes ${known.join(", ")}.`)
  const { tokens = {}, ...options } = file
  const own: Tokens = {}
  for (const [name, value] of Object.entries(tokens)) {
    if (Array.isArray(value)) {
      if (value.length !== 2) throw new Error(`${name} needs two colours, for light and dark.`)
      own[name] = [readHex(value[0]), readHex(value[1])]
    } else if (/^\d+(\.\d+)?px$/.test(value)) own[name] = value
    else throw new Error(`${name} is "${value}". Write a size such as "10px", or two colours such as ["#1d4ed8", "#93c5fd"].`)
  }
  const theme: Tokens = { ...derive({ ...baseOf(options), ...own }, options.contrast === "high"), ...own }
  // A main colour that isn't a grey also colours the native controls.
  if (own["ui.primary"] && !options.accent) {
    const main = both(own["ui.primary"])[0].slice(0, 7)
    const parts = parse(main)
    if (Math.max(...parts) - Math.min(...parts) > 40) theme["AccentColor"] = nativeAccent(main, both(theme["ui.background"])[1])
  }
  return theme
}

/** Any colour a shadcn/ui theme uses: hex, `0 0% 98%`, `hsl(…)`, `oklch(…)` or `rgb(…)`. */
export function readColour(value: string): string {
  const text = value.trim().toLowerCase()
  if (text.startsWith("#")) return readHex(text)
  const numbers = [...text.matchAll(/(-?[\d.]+)(%?)/g)].map(m => ({ n: Number(m[1]), percent: m[2] === "%" }))
  if (numbers.length < 3 || numbers.some(v => Number.isNaN(v.n))) throw new Error(`"${value}" is not a colour Lightspeed can read.`)
  const [a, b, c, d] = numbers
  const alpha = d ? (d.percent ? d.n / 100 : d.n) : 1
  let rgb: Rgb
  if (text.startsWith("oklch")) {
    const [l, h] = [a.percent ? a.n / 100 : a.n, (c.n * Math.PI) / 180]
    const chroma = b.percent ? (b.n / 100) * 0.4 : b.n
    const [x, y] = [chroma * Math.cos(h), chroma * Math.sin(h)]
    const [L, M, N] = [l + 0.3963377774 * x + 0.2158037573 * y, l - 0.1055613458 * x - 0.0638541728 * y, l - 0.0894841775 * x - 1.291485548 * y].map(v => v ** 3)
    rgb = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * N, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * N, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * N]
      .map(v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)) as Rgb
  } else if (text.startsWith("rgb")) rgb = [a, b, c].map(v => (v.percent ? v.n * 2.55 : v.n)) as Rgb
  else if (text.startsWith("hsl") || (b.percent && c.percent)) {
    const [s, l] = [b.n / 100, c.n / 100]
    const part = (k: number) => (k = (k + a.n / 30) % 12, 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
    rgb = [part(0), part(8), part(4)]
  } else throw new Error(`"${value}" is not a colour Lightspeed can read.`)
  return format(rgb) + (alpha < 1 ? byte(alpha * 255) : "")
}

/** Turns a shadcn/ui theme, the CSS with `:root` and `.dark`, into Lightspeed tokens. */
export function fromShadcn(css: string): NonNullable<ThemeFile["tokens"]> {
  const read = (selector: RegExp) => {
    const found: Record<string, string> = {}
    for (const [, who, body] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (selector.test(who.trim())) for (const [, name, value] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+)/g)) found[name] = value.trim()
    return found
  }
  const [light, dark] = [read(/^(?!.*\.dark).*:root/), read(/\.dark/)]
  const names = ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground",
    "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "destructive-foreground", "border", "input", "ring"]
  const tokens: NonNullable<ThemeFile["tokens"]> = {}
  for (const name of names) if (light[name] || dark[name]) tokens[`ui.${name}`] = [readColour(light[name] ?? dark[name]), readColour(dark[name] ?? light[name])]
  if (!tokens["ui.background"] || !tokens["ui.primary"]) throw new Error("That has no shadcn/ui theme in it: it needs :root and .dark with --background and --primary.")
  const radius = light["radius"]?.match(/^([\d.]+)(rem|px)$/)
  if (radius) {
    const size = Number(radius[1]) * (radius[2] === "rem" ? 16 : 1)
    const put = (name: string, value: number) => (tokens[`ui.radius-${name}`] = `${Math.max(0, Math.round(value * 100) / 100)}px`)
    put("xs", size - 6), put("sm", size - 4), put("md", size - 2), put("lg", size), put("xl", size ? size + 2 : 0)
  }
  return tokens
}

const show = (value: Tokens[string]) => (typeof value === "string" ? value : `light-dark(${value[0]}, ${value[1]})`)

/** Lightspeed's own `ui.forma` with the theme's values in it. `AccentColor` is the app's: see `accentInto`. */
export function applyTo(forma: string, theme: Tokens): string {
  let out = forma
  for (const [name, value] of Object.entries(theme)) {
    const line = new RegExp(`^(  ${name.replace(/\./g, "\\.")} = )(light-dark\\([^)]*\\)|\\S+)`, "m")
    const old = out.match(line)
    if (old) {
      if (old[2].startsWith("light-dark") !== Array.isArray(value)) throw new Error(`${name} is ${Array.isArray(value) ? "a size, not a pair of colours" : "a pair of colours, not a size"}.`)
      out = out.replace(line, `$1${show(value)}`)
    } else if (name !== "AccentColor") throw new Error(`Lightspeed has no token ${name}. They are listed in ui.forma.`)
  }
  return out
}

const mark = "  // lightspeed-theme"

/** An app's `app.forma` with the theme's AccentColor in it, for native controls and focus rings. */
export function accentInto(file: string, theme: Tokens): string {
  const kept = file.split("\n").filter(line => !line.endsWith(mark)).join("\n")
  const accent = theme["AccentColor"]
  if (!accent) return kept
  if (/^\s*AccentColor\s*=/m.test(kept)) return kept
  const line = `  AccentColor = ${show(accent)}${mark}`
  if (!kept.trim()) return `forma app\n\ntheme\n${line}\n`
  const section = kept.match(/^theme[ \t]*$/m)
  if (!section) return `${kept.trimEnd()}\n\ntheme\n${line}\n`
  const at = section.index! + section[0].length
  return `${kept.slice(0, at)}\n${line}${kept.slice(at)}`
}
