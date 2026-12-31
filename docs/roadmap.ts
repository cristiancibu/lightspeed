// The Roadmap page: what is out, what comes next, and drawings of it. The words and the plan are here, and
// the graphs count from them, from the docs themselves and from platforms.json (`bun docs/check.ts --next`).
import { join } from "node:path"
import { blocks, components } from "./content.ts"
import { root } from "./source.ts"

const checked: { exact: string; examples: number; linux: number; windows: number } = await Bun.file(join(root, "docs/platforms.json")).json()

type State = "Out" | "Next" | "Later"
type Planned = { slug: string; title: string; text: string }
type Stop = { version: string; title: string; state: State; text: string; points: string[]; components?: Planned[] }
export const stops: Stop[] = [
  { version: "0.1", title: "First version", state: "Out", text: "The base: components, blocks and themes.", points: ["43 components and 7 blocks for the web, iOS, macOS and Android", "Themes, with a builder and any shadcn/ui theme", "A guide, prompts and a server for coding agents"] },
  { version: "0.2", title: "Touch and motion", state: "Out", text: "Controls that answer when you use them.", points: ["Haptics in every control that changes a value", "Tabs with icons and motion, and more kinds of Toast", "Buttons that show they are working", "Tested on an iPhone"] },
  { version: "0.3", title: "Forms and reviews", state: "Next", text: "The fields that forms still miss.", points: ["A number kind for Input, with the platform's own keypad and stepper", "Two blocks: reviews, and a settings page"], components: [
    { slug: "rating", title: "Rating", text: "Stars to give, or to show a review's score." },
    { slug: "combobox", title: "Combobox", text: "A list you search by typing, for one choice or a few." },
    { slug: "code-input", title: "Code Input", text: "A box for each digit of a code." },
    { slug: "tag-input", title: "Tag Input", text: "Words that turn into tags as you type." },
    { slug: "date-field", title: "Date Field", text: "The platform's own date and time pickers, dressed like our other fields." },
    { slug: "button-group", title: "Button Group", text: "Buttons that belong together, joined." },
  ] },
  { version: "0.4", title: "Bigger apps", state: "Later", text: "For apps with many screens, on a phone or a computer.", points: ["Two blocks: a first visit, and an app frame around Exact's own tab bar and sidebar", "The motion of 0.2 on Android too, as Exact brings it there"], components: [
    { slug: "command", title: "Command Menu", text: "Everything an app can do, found by typing." },
    { slug: "split-view", title: "Split View", text: "Panes you can resize, for the Mac and the web." },
    { slug: "steps", title: "Steps", text: "How far you are in a longer task." },
  ] },
  { version: "0.5", title: "Data", state: "Later", text: "For apps with a lot to look at.", points: ["A Table you can sort and pick rows in", "Two blocks: a dashboard, and a chat"], components: [
    { slug: "charts", title: "Charts", text: "Lines, bars and rings in your theme's chart colours." },
    { slug: "timeline", title: "Timeline", text: "What happened, in order." },
    { slug: "tree-view", title: "Tree View", text: "Folders in folders." },
    { slug: "carousel", title: "Carousel", text: "Cards to swipe through." },
  ] },
  { version: "1.0", title: "Stable", state: "Later", text: "After this, only a new first number may break your code.", points: ["Exact at a version that keeps its promises between updates", "An app in the stores that is made with Lightspeed", "Tests on real phones for each release, Android ones too"] },
]
const beside: { title: string; state: State; text: string }[] = [
  { title: "npm", state: "Next", text: "Today you install Lightspeed from its GitHub release. A package on npm makes that line shorter and updates easier." },
  { title: "New versions of Exact", state: "Next", text: "We try Lightspeed on them as they come, and each release says which one it was tested with." },
  { title: "Lightspeed UI, the app", state: "Later", text: "The Gallery and the Showcase in one app for the App Store and Google Play, to try every component on your own phone." },
]
const left: [string, string][] = [
  ["Tab bars, sidebars and going back", "Exact uses the platform's own. Our blocks will be built around them."],
  ["Sheets", "Exact has them, and our Dialog is already one on iOS."],
  ["Long lists", "Exact's list handles thousands of rows. Our List is for short ones."],
  ["Breadcrumbs, page numbers and floating buttons", "They belong to websites or to Material Design. Most Exact apps won't need them."],
]

// The drawings. `b` is a box, `t` a line of text, `d` a path and `o` a circle. A class of `s` is solid, `m` is soft.
const b = (x: number, y: number, w: number, h: number, r = 6, c = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${c && ` class="${c}"`}/>`
const t = (x: number, y: number, w: number, c = "m") => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2.5" class="${c}"/>`
const d = (path: string, c = "") => `<path d="${path}"${c && ` class="${c}"`}/>`
const o = (x: number, y: number, r: number, c = "") => `<circle cx="${x}" cy="${y}" r="${r}"${c && ` class="${c}"`}/>`
const word = (x: number, y: number, text: string, more = "") => `<text x="${x}" y="${y}"${more}>${text}</text>`
const times = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("")
const starAt = (x: number, y: number, r: number, c = "") => d(`M${times(10, i => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return `${i ? "L" : ""}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}` })}Z`, c)
const art: Record<string, string> = {
  rating: times(5, i => starAt(32 + i * 24, 42, 10, i < 4 ? "s" : "")) + t(52, 68, 56),
  "date-field": b(26, 12, 108, 20) + t(34, 20, 40) + d("M118 17v10M113 22h10") + b(26, 38, 108, 52) + times(15, i => o(42 + (i % 5) * 19, 51 + Math.floor(i / 5) * 13, i === 7 ? 6 : 2, i === 7 ? "s" : "m")),
  combobox: b(26, 12, 108, 20) + t(34, 20, 26, "s") + d("M64 17v10") + d("m118 20 4 4 4-4") + b(26, 38, 108, 50) + b(31, 43, 98, 16, 4, "m") + t(38, 49, 44, "s") + t(38, 66, 56) + t(38, 77, 36),
  "code-input": times(5, i => b(20 + i * 25, 34, 20, 32, 5)) + word(30, 55, "4", ' text-anchor="middle"') + word(55, 55, "7", ' text-anchor="middle"') + word(80, 55, "1", ' text-anchor="middle"') + d("M105 42v16"),
  "button-group": b(24, 36, 112, 28, 7) + d("M61 36v28M99 36v28") + b(24.7, 36.7, 36, 26.6, 6, "m") + d("M38 44h10M38 50h10M38 56h6M75 44h10M77 50h6M75 56h10M112 44h10M112 50h10M116 56h6"),
  steps: d("M44 42h24M92 42h24") + o(32, 42, 12, "s") + d("m26.500 42 4 4 7-8", "i") + o(80, 42, 12) + o(80, 42, 4, "s") + o(128, 42, 12) + t(20, 66, 24, "s") + t(68, 66, 24, "s") + t(116, 66, 24),
  command: b(24, 14, 112, 72, 9) + o(37, 28, 4) + d("m40 31 4 4M24 42h112") + t(50, 26, 36, "s") + b(30, 48, 100, 15, 4, "m") + t(38, 53, 46, "s") + d("M116 52v6h-6") + t(38, 72, 60),
  charts: d("M24 14v70h114") + times(5, i => b(34 + i * 21, 84 - [22, 36, 28, 50, 44][i], 12, [22, 36, 28, 50, 44][i], 3, i === 3 ? "s" : "m")) + d("M40 52l21-15 21 8 21-23 21 5"),
  timeline: d("M36 18v64") + times(3, i => o(36, 22 + i * 28, 6, i < 2 ? "s" : "w") + t(54, 16 + i * 28, 40 - i * 4, "s") + t(54, 26 + i * 28, 70 - i * 14)),
  "tree-view": d("m24 20 4 4 4-4M46 42l4 4 4-4") + t(40, 20, 40, "s") + d("M28 32v52M50 54v12") + t(62, 42, 40, "s") + t(62, 62, 52) + t(46, 80, 44) + b(116, 40, 0, 0),
  carousel: b(46, 16, 68, 56, 8) + b(8, 24, 30, 40, 7) + b(122, 24, 30, 40, 7) + d("m52 62 16-18 12 12 8-8 20 18") + o(96, 32, 5) + times(4, i => o(68 + i * 8, 84, 2.4, i === 1 ? "s" : "m")),
  "tag-input": b(22, 28, 116, 44) + b(29, 35, 42, 13, 6.5, "s") + t(36, 39, 20, "i") + d("m61.500 39.500 4 4m0-4-4 4", "i") + b(76, 35, 34, 13, 6.5, "s") + t(83, 39, 12, "i") + d("m100.500 39.500 4 4m0-4-4 4", "i") + t(30, 57, 30) + d("M65 53v13"),
  "split-view": b(18, 16, 124, 68, 8) + d("M66 16v68") + b(63, 42, 6, 16, 3, "s") + times(4, i => t(27, 27 + i * 12, 28 - (i % 2) * 8, i === 1 ? "s" : "m")) + t(78, 27, 40, "s") + times(3, i => t(78, 41 + i * 11, 54 - i * 9)) + d("m55 50-4 0m2-2-2 2 2 2M77 50h4m-2-2 2 2-2 2"),
}
const drawing = (name: string) => `<svg class="sketch" viewBox="0 0 160 100" aria-hidden="true">${art[name]}</svg>`

// Every component as a ray of light, flying to the right. The ones that are out are lit, each in its own colour
// and leading to its page. The planned ones leave the bundle, lose their colour and end at their names: the
// further away, the later. It is drawn twice, for a wide page and for a phone.
const rays = (href: (path: string) => string, name: string, w: number, end: number, columns: number[]) => {
  const planned = stops.filter(x => x.components)
  const [row, pitch, last] = [22, 5, components.length - 1]
  const h = planned.reduce((sum, x) => sum + (x.components!.length + 1) * row + 14, 0) - 8
  const top = (h - last * pitch) / 2
  const hue = (i: number) => Math.round((i / last) * 275 + 22)
  const count = planned.reduce((sum, x) => sum + x.components!.length, 0)
  let y = 14, n = 0
  const ahead = planned.map((x, k) => {
    const at = columns[k]
    const head = word(at, y, x.version, ' class="v"')
    y += row
    const lines = x.components!.map(c => {
      const from = Math.round((n++ / (count - 1)) * last)
      const [a, z] = [top + from * pitch, y - 4.5]
      const bend = columns[0] - 24
      const id = `${name}-${from}`
      y += row
      return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${end}" y1="0" x2="${bend}" y2="0"><stop class="near" style="--at:${hue(from)}"/><stop offset="1" class="far"/></linearGradient><path d="M${end} ${a}C${(end + bend) / 2} ${a} ${(end + bend) / 2} ${z} ${bend} ${z}H${at - 8}" stroke="url(#${id})"/>${word(at, z + 4.5, c.title)}`
    }).join("")
    y += 14
    return `<g class="is-${x.state.toLowerCase()}">${head}${lines}</g>`
  }).join("\n")
  return `<svg class="rays ${name}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${ahead}
<text class="out" x="0" y="${top - 16}"><tspan class="v">${components.length}</tspan> out today</text>
${components.map((c, i) => `<a href="${href(`components/${c.slug}`)}" tabindex="-1" style="--at:${hue(i)}"><path class="hit" d="M0 ${top + i * pitch}H${end}"/><path d="M0 ${top + i * pitch}H${end}"/><text class="v" x="0" y="${top - 16}">${c.title}</text></a>`).join("")}</svg>`
}

/** No line of a card, a list or a heading has one word alone. */
const tie = (text: string) => text.replace(/ (\S+)$/, "&nbsp;$1")
const pill = (state: State) => `<span class="pill is-${state.toLowerCase()}">${state}</span>`
// The same lines for the platforms: one for each example in the docs, lit when it passes.
const reach = () => `<ul class="reach">${[["Web", checked.examples], ["iOS", checked.examples], ["macOS", checked.examples], ["Android", checked.examples], ["Windows", checked.windows], ["Linux", checked.linux]].map(([name, n]) =>
  `<li><span>${name}</span><svg viewBox="0 0 ${checked.examples * 4 - 2} 10" preserveAspectRatio="none" aria-hidden="true">${times(checked.examples, i => `<path d="M${i * 4 + 1} 0v10"${i < +n ? ' class="on"' : ""}/>`)}</svg><b>${n} of ${checked.examples}</b></li>`).join("")}</ul>`
const rows = (list: [string, string][]) => `<dl class="rows">${list.map(([name, text]) => `<div><dt>${name}</dt><dd>${tie(text)}</dd></div>`).join("")}</dl>`

export const roadmap = ({ href, repo, discord }: { href: (path: string) => string; repo: string; discord: string }) => `<h1>Roadmap</h1><p class="lead">What is out, what we make next, and what comes after. It has no dates: Lightspeed and Exact are both young, and the order can change with what you ask for.</p>
<div data-pagefind-ignore>${rays(href, "wide-rays", 728, 330, [462, 548, 634])}${rays(href, "slim-rays", 350, 118, [206, 230, 254])}</div><p class="key">Each ray is a component. The bright ones are out, and lead to their&nbsp;pages.</p>
<h2 id="versions">Version by version</h2>
<ol class="stops">${stops.map(x => `<li class="is-${x.state.toLowerCase()}"><h3 id="v${x.version.replace(".", "-")}">${tie(`${x.version} ${x.title}`)}</h3>${pill(x.state)}<p>${x.text}</p><ul>${x.components ? `<li>${x.components.length} components: ${tie(x.components.map(c => c.title).join(", "))}</li>` : ""}${x.points.map(p => `<li>${tie(p)}</li>`).join("")}</ul></li>`).join("")}</ol>
<h2 id="platforms">Linux and Windows</h2><p>Exact is growing onto both, and Lightspeed goes where Exact goes. We run every example in these docs through Exact's check on each platform. This is how many pass today, with Exact at <code>${checked.exact}</code>.</p>
${reach()}<p>Lightspeed's controls move, vibrate and speak to screen readers, and those parts are still arriving on the two new platforms. We count again with each new Exact. The day everything passes and looks right on a screen, we add them to the list of platforms we support.</p>
<h2 id="components">Components on the&nbsp;way</h2><p>Exact draws many controls itself, and it leaves others to libraries. We went through that list, and through what Material UI and shadcn/ui have, and kept what an Exact app would really miss. These are sketches, not final designs.</p>
${stops.filter(x => x.components).map(x => `<h3 id="plan-${x.version.replace(".", "-")}">${x.title}, in&nbsp;${x.version}</h3><ul class="plans${x.components!.length === 4 ? " four" : ""}">${x.components!.map(c => `<li>${drawing(c.slug)}<strong>${c.title}</strong><span>${tie(c.text)}</span></li>`).join("")}</ul>`).join("\n")}
<h2 id="left">What we leave&nbsp;out</h2><p>Some things that other libraries have aren't on this page on&nbsp;purpose.</p>${rows(left)}
<h2 id="beside">Beside the&nbsp;components</h2>${rows(beside.map(x => [`${x.title} ${pill(x.state)}`, x.text]))}
<h2 id="say">Have a say</h2><p>Is something missing, or should it come sooner? <a href="${repo}/issues/new">Open an issue</a> and say what you'd use it for, or tell us in <a href="${discord}">our Discord</a>. If you'd like to make one of these yourself, read <a href="${href("contributing")}">Contributing</a> first. What is already out is in <a href="${href("releases")}">Releases</a>.</p>`

/** The same as text, for agents. */
export const roadmapText = () => `# Lightspeed's roadmap

What is out and what is planned. There are no dates, and the order can change. Don't use a planned component: it doesn't exist yet.

${stops.map(x => `## ${x.version} ${x.title} (${x.state.toLowerCase()})\n\n${x.text}\n\n${[...(x.components ?? []).map(c => `${c.title}: ${c.text}`), ...x.points].map(p => `- ${p}`).join("\n")}`).join("\n\n")}

## Platforms

Examples of the docs that pass Exact's check, with Exact at ${checked.exact}: ${checked.examples} of ${checked.examples} on the web, iOS, macOS and Android, ${checked.windows} on Windows and ${checked.linux} on Linux. Lightspeed doesn't support Linux and Windows yet.

## Left out on purpose

${left.map(([name, text]) => `- ${name}: ${text}`).join("\n")}

## Beside the components

${beside.map(x => `- ${x.title} (${x.state.toLowerCase()}): ${x.text}`).join("\n")}

Today Lightspeed has ${components.length} components and ${blocks.length} blocks.
`
