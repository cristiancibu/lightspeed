// Turns a few choices into a full set of Lightspeed tokens. No dependencies and
// no file access, so the docs run the same code in the browser.

export type Neutral = "zinc" | "slate" | "stone"
export type Radius = "none" | "small" | "medium" | "large" | "round"
export type Density = "compact" | "default" | "comfortable"
export type ThemeOptions = { accent?: string; neutral?: Neutral; radius?: Radius; density?: Density }
/** A token's value in light and dark. Sizes have one value. */
export type Tokens = Record<string, [string, string] | string>
export type Check = { text: string; on: string; scheme: "light" | "dark"; ratio: number; least: number }

// Steps 50 to 950 of Tailwind's neutral ramps (MIT).
const ramps: Record<Neutral, string[]> = {
  zinc: ["#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8", "#a1a1aa", "#71717a", "#52525b", "#3f3f46", "#27272a", "#18181b", "#09090b"],
  slate: ["#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155", "#1e293b", "#0f172a", "#020617"],
  stone: ["#fafaf9", "#f5f5f4", "#e7e5e4", "#d6d3d1", "#a8a29e", "#78716c", "#57534e", "#44403c", "#292524", "#1c1917", "#0c0a09"],
}
const radii: Record<Radius, [number, number, number, number]> = {
  none: [0, 0, 0, 0], small: [4, 6, 3, 2], medium: [8, 12, 6, 5], large: [12, 18, 8, 6], round: [26, 24, 999, 6],
}
const heights: Record<Density, [number, number, number]> = { compact: [32, 40, 48], default: [36, 44, 52], comfortable: [40, 48, 56] }
const spaces: Record<Density, [number, number, number, number]> = { compact: [4, 6, 12, 20], default: [4, 8, 16, 24], comfortable: [6, 10, 20, 32] }

export const choices = {
  neutral: Object.keys(ramps) as Neutral[],
  radius: Object.keys(radii) as Radius[],
  density: Object.keys(heights) as Density[],
}

type Rgb = [number, number, number]
const parse = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const format = (c: Rgb) => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("")
const mix = (a: string, b: string, share: number) => {
  const [x, y] = [parse(a), parse(b)]
  return format(x.map((v, i) => v + (y[i] - v) * share) as Rgb)
}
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

/** `#abc` and `ABCDEF` become `#aabbcc` and `#abcdef`. */
export function readHex(value: string): string {
  let hex = value.trim().replace(/^#/, "").toLowerCase()
  if (/^[0-9a-f]{3}$/.test(hex)) hex = [...hex].map(c => c + c).join("")
  if (!/^[0-9a-f]{6}$/.test(hex)) throw new Error(`"${value}" is not a hex colour such as #1d4ed8.`)
  return "#" + hex
}

export function createTheme(options: ThemeOptions = {}): Tokens {
  const pick = <T extends string>(name: "neutral" | "radius" | "density", fallback: T): T => {
    const value = (options[name] ?? fallback) as T
    if (!(choices[name] as string[]).includes(value)) throw new Error(`${name} is one of ${choices[name].join(", ")}, not "${value}".`)
    return value
  }
  const n = ramps[pick<Neutral>("neutral", "zinc")]
  const [control, card, badge, check] = radii[pick<Radius>("radius", "medium")]
  const density = pick<Density>("density", "default")
  const [sm, md, lg] = heights[density]
  const [xs, s, m, l] = spaces[density]
  const [white, ink] = ["#ffffff", n[9]]
  const [page, surface] = [mix(n[10], n[9], 0.4), n[9]]

  // The accent must stand out from the page, and text must be readable on it.
  const inkOn = (fill: string) => (contrast(white, fill) >= contrast(ink, fill) ? white : ink)
  const readable = (fill: string) => contrast(inkOn(fill), fill) >= 4.5
  const accent = options.accent ? readHex(options.accent) : ""
  const light = accent ? until(accent, "#000000", c => readable(c) && contrast(c, white) >= 3) : n[9]
  const dark = accent ? until(accent, "#ffffff", c => readable(c) && contrast(c, surface) >= 4.5) : n[0]
  const hover = (fill: string, ground: string) => {
    const text = inkOn(fill)
    const away = [mix(fill, "#000000", 0.14), mix(fill, "#ffffff", 0.14)]
    if (ground !== white) away.reverse()
    return away.find(c => contrast(text, c) >= 4.5) ?? away[0]
  }
  // Native controls and the focus ring: 3:1 under white and against the page.
  const tint = accent || "#2563eb"
  const nativeLight = until(tint, "#000000", c => contrast(c, white) >= 3)
  const nativeDark = until(contrast(tint, white) >= 3 ? tint : nativeLight, "#ffffff", c => contrast(c, page) >= 3)

  const theme: Tokens = {
    "ui.background": [white, page],
    "ui.surface": [white, surface],
    "ui.text": [ink, n[0]],
    "ui.text-muted": [until(n[5], "#000000", c => contrast(c, white) >= 5), until(n[4], "#ffffff", c => contrast(c, surface) >= 5)],
    "ui.primary": [light, dark],
    "ui.primary-hover": [hover(light, white), hover(dark, page)],
    "ui.on-primary": [inkOn(light), inkOn(dark)],
    "ui.secondary": [n[1], n[8]],
    "ui.secondary-hover": [n[2], n[7]],
    "ui.on-secondary": [ink, n[0]],
    "ui.border": [n[3], n[7]],
    "ui.border-control": [until(n[4], "#000000", c => contrast(c, white) >= 3.2), until(n[6], "#ffffff", c => contrast(c, surface) >= 3.2)],
    "ui.radius-control": `${control}px`,
    "ui.radius-card": `${card}px`,
    "ui.radius-badge": `${badge}px`,
    "ui.radius-check": `${check}px`,
    "ui.control-sm": `${sm}px`,
    "ui.control-md": `${md}px`,
    "ui.control-lg": `${lg}px`,
    "ui.space-xs": `${xs}px`,
    "ui.space-sm": `${s}px`,
    "ui.space-md": `${m}px`,
    "ui.space-lg": `${l}px`,
  }
  if (accent) theme["AccentColor"] = [nativeLight, nativeDark]
  return theme
}

/** Every pair that people have to read or find, with its contrast. */
export function checkTheme(theme: Tokens): Check[] {
  const pairs: [string, string, number][] = [
    ["ui.text", "ui.background", 4.5], ["ui.text", "ui.surface", 4.5], ["ui.text-muted", "ui.background", 4.5], ["ui.text-muted", "ui.surface", 4.5],
    ["ui.on-primary", "ui.primary", 4.5], ["ui.on-primary", "ui.primary-hover", 4.5], ["ui.on-secondary", "ui.secondary", 4.5],
    ["ui.on-secondary", "ui.secondary-hover", 4.5], ["ui.primary", "ui.background", 3], ["ui.border-control", "ui.background", 3], ["ui.border-control", "ui.surface", 3],
  ]
  for (const tone of ["danger", "success-soft", "warning-soft", "danger-soft"]) if (theme[`ui.on-${tone}`] && theme[`ui.${tone}`]) pairs.push([`ui.on-${tone}`, `ui.${tone}`, 4.5])
  if (theme["AccentColor"]) pairs.push(["AccentColor", "ui.background", 3])
  return pairs.flatMap(([text, on, least]) =>
    (["light", "dark"] as const).map((scheme, i) => ({ text, on, scheme, least, ratio: contrast(theme[text][i], theme[on][i]) })))
}

/** What an app keeps in `lightspeed.theme.json`. `tokens` are its own values, by name. */
export type ThemeFile = ThemeOptions & { tokens?: Record<string, string | [string, string]> }

/** The theme a file asks for: its choices, then its own tokens on top. */
export function themeOf(file: ThemeFile): Tokens {
  const known = ["accent", "neutral", "radius", "density", "tokens"]
  for (const key of Object.keys(file)) if (!known.includes(key)) throw new Error(`lightspeed.theme.json has "${key}". It takes ${known.join(", ")}.`)
  const { tokens = {}, ...options } = file
  const theme = createTheme(options)
  for (const [name, value] of Object.entries(tokens)) {
    if (Array.isArray(value)) {
      if (value.length !== 2) throw new Error(`${name} needs two colours, for light and dark.`)
      theme[name] = [readHex(value[0]), readHex(value[1])]
    } else if (/^\d+(\.\d+)?px$/.test(value)) theme[name] = value
    else throw new Error(`${name} is "${value}". Write a size such as "10px", or two colours such as ["#1d4ed8", "#93c5fd"].`)
  }
  return theme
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
