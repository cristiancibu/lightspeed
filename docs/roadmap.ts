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
  { version: "0.1", title: "Lift-off", state: "Out", text: "The first version with a number.", points: ["43 components and 7 blocks for the web, iOS, macOS and Android", "Themes, with a builder and any shadcn/ui theme", "A guide, prompts and a server for coding agents"] },
  { version: "0.2", title: "Feel", state: "Out", text: "Things answer when you touch them.", points: ["Haptics in every control that changes a value", "Tabs with icons and motion, and a Toast for every kind of news", "Buttons that show they are working", "Tested on a real iPhone"] },
  { version: "0.3", title: "Choosing and typing", state: "Next", text: "The fields that forms still miss, and stars.", points: ["A block for reviews: the average, how the stars are spread, and a form to write one", "A block for settings"], components: [
    { slug: "rating", title: "Rating", text: "Stars to give, or to show a review's score." },
    { slug: "date-picker", title: "Date Picker", text: "A field that opens the Calendar." },
    { slug: "time-picker", title: "Time Picker", text: "An hour and a minute." },
    { slug: "combobox", title: "Combobox", text: "A list you search by typing, for one choice or a few." },
    { slug: "number-field", title: "Number Field", text: "A number with a minus and a plus." },
    { slug: "code-input", title: "Code Input", text: "A box for each digit of a code." },
    { slug: "chip", title: "Chip", text: "A small choice or filter that can be taken away." },
    { slug: "button-group", title: "Button Group", text: "Buttons that belong together, joined." },
  ] },
  { version: "0.4", title: "Getting around", state: "Later", text: "What an app with many screens needs.", points: ["Blocks for a first visit and for a whole app frame, with a sidebar when wide and tabs on a phone", "Motion on Android, where Exact plays it"], components: [
    { slug: "sheet", title: "Sheet", text: "A panel that comes in from an edge." },
    { slug: "sidebar", title: "Sidebar", text: "An app's pages, folded away when there is no room." },
    { slug: "bottom-navigation", title: "Bottom Navigation", text: "The main places of an app, under the thumb." },
    { slug: "breadcrumbs", title: "Breadcrumbs", text: "Where you are, and the way back up." },
    { slug: "pagination", title: "Pagination", text: "A long list, a page at a time." },
    { slug: "stepper", title: "Stepper", text: "How far you are in a task of several steps." },
    { slug: "command", title: "Command Menu", text: "Everything an app can do, found by typing." },
    { slug: "floating-button", title: "Floating Button", text: "The one main action, always in reach." },
  ] },
  { version: "0.5", title: "Showing things", state: "Later", text: "For apps with a lot to look at.", points: ["Blocks for a dashboard, a chat and prices"], components: [
    { slug: "charts", title: "Charts", text: "Lines, bars and rings that follow your theme." },
    { slug: "data-table", title: "Data Table", text: "A table to sort, filter and pick rows in." },
    { slug: "timeline", title: "Timeline", text: "What happened, in order." },
    { slug: "tree-view", title: "Tree View", text: "Folders in folders." },
    { slug: "carousel", title: "Carousel", text: "Cards to swipe through." },
    { slug: "chat", title: "Chat", text: "Bubbles for people, and for assistants." },
    { slug: "avatar-group", title: "Avatar Group", text: "Who is here, in a small stack." },
    { slug: "image-grid", title: "Image Grid", text: "Pictures of any shape, fitted together." },
  ] },
  { version: "1.0", title: "A promise", state: "Later", text: "From here on, only a new first number may break your code.", points: ["Exact at a version that keeps its promises between updates", "An app in the stores that is made with Lightspeed", "Tests on real phones for each release, Android ones too"] },
]
const beside: { title: string; state: State; text: string; art: string }[] = [
  { title: "Lightspeed UI, the app", state: "Later", text: "The Gallery and the Showcase in one app, on the App Store and Google Play, so that you can try every component on your own phone.", art: "store" },
  { title: "On npm", state: "Next", text: "Today you install Lightspeed from its GitHub release. A package on npm makes that a shorter line, and updates easier.", art: "box" },
  { title: "Each new Exact", state: "Next", text: "Exact moves fast. We try Lightspeed on its new versions, and say in each release which one it was tested with.", art: "turn" },
  { title: "The hand, for your site", state: "Later", text: "The hand that holds the phone on our home page, as a small library of its own.", art: "hand" },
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
  "date-picker": b(26, 12, 108, 20) + t(34, 20, 40) + d("M118 17v10M113 22h10") + b(26, 38, 108, 52) + times(15, i => o(42 + (i % 5) * 19, 51 + Math.floor(i / 5) * 13, i === 7 ? 6 : 2, i === 7 ? "s" : "m")),
  "time-picker": o(54, 50, 28) + d("M54 32v18l12 8") + b(96, 34, 22, 32) + b(122, 34, 22, 32) + word(107, 55, "09", ' text-anchor="middle"') + word(133, 55, "41", ' text-anchor="middle"'),
  combobox: b(26, 12, 108, 20) + t(34, 20, 26, "s") + d("M64 17v10") + d("m118 20 4 4 4-4") + b(26, 38, 108, 50) + b(31, 43, 98, 16, 4, "m") + t(38, 49, 44, "s") + t(38, 66, 56) + t(38, 77, 36),
  "number-field": b(28, 34, 104, 32) + d("M60 34v32M100 34v32M40 50h8M112 50h8M116 46v8") + word(80, 55, "12", ' text-anchor="middle"'),
  "code-input": times(5, i => b(20 + i * 25, 34, 20, 32, 5)) + word(30, 55, "4", ' text-anchor="middle"') + word(55, 55, "7", ' text-anchor="middle"') + word(80, 55, "1", ' text-anchor="middle"') + d("M105 42v16"),
  chip: b(18, 24, 58, 22, 11, "s") + d("M27 35l4 4 7-8", "i") + t(43, 33, 24, "i") + b(82, 24, 60, 22, 11) + t(92, 33, 28) + d("m127 32 6 6m0-6-6 6") + b(18, 54, 46, 22, 11) + t(29, 63, 24) + b(70, 54, 66, 22, 11) + t(81, 63, 44),
  "button-group": b(24, 36, 112, 28, 7) + d("M61 36v28M99 36v28") + b(24.7, 36.7, 36, 26.6, 6, "m") + d("M38 44h10M38 50h10M38 56h6M75 44h10M77 50h6M75 56h10M112 44h10M112 50h10M116 56h6"),
  sheet: b(50, 8, 60, 84, 10) + d("M50 46a8 8 0 0 1 8-8h44a8 8 0 0 1 8 8", "") + b(50.7, 38, 58.6, 53.3, 9, "m") + d("M73 45h14") + t(60, 56, 40, "s") + t(60, 66, 32, "h") + b(60, 76, 40, 9, 4, "s"),
  sidebar: b(20, 14, 120, 72, 8) + d("M58 14v72") + b(26, 22, 26, 9, 3, "s") + times(4, i => t(28, 39 + i * 10, 20 - (i % 2) * 5)) + t(68, 24, 40, "s") + b(68, 38, 62, 38, 5),
  "bottom-navigation": b(46, 6, 68, 88, 11) + d("M46 74h68") + o(80, 84, 5, "s") + o(61, 84, 4) + o(99, 84, 4) + t(56, 20, 34, "s") + b(56, 32, 48, 30, 5),
  breadcrumbs: t(20, 47, 24) + d("m51 45 5 5-5 5") + t(63, 47, 28) + d("m98 45 5 5-5 5") + t(110, 47, 32, "s"),
  pagination: d("m26 45-5 5 5 5M134 45l5 5-5 5") + times(5, i => b(36 + i * 18, 42, 15, 16, 4, i === 1 ? "s" : "")) + times(5, i => o(43.5 + i * 18, 50, 1.4, i === 1 ? "i" : "k")),
  stepper: d("M44 42h24M92 42h24") + o(32, 42, 12, "s") + d("m26.500 42 4 4 7-8", "i") + o(80, 42, 12) + o(80, 42, 4, "s") + o(128, 42, 12) + t(20, 66, 24, "s") + t(68, 66, 24, "s") + t(116, 66, 24),
  command: b(24, 14, 112, 72, 9) + o(37, 28, 4) + d("m40 31 4 4M24 42h112") + t(50, 26, 36, "s") + b(30, 48, 100, 15, 4, "m") + t(38, 53, 46, "s") + d("M116 52v6h-6") + t(38, 72, 60),
  "floating-button": b(46, 6, 68, 88, 11) + t(56, 20, 34, "s") + times(3, i => t(56, 34 + i * 11, 48 - i * 8)) + o(98, 76, 11, "s") + d("M98 71v10M93 76h10", "i"),
  charts: d("M24 14v70h114") + times(5, i => b(34 + i * 21, 84 - [22, 36, 28, 50, 44][i], 12, [22, 36, 28, 50, 44][i], 3, i === 3 ? "s" : "m")) + d("M40 52l21-15 21 8 21-23 21 5"),
  "data-table": b(20, 14, 120, 72, 8) + d("M20 32h120M20 50h120M20 68h120") + t(46, 21, 22, "s") + d("m76 25 3-4 3 4") + t(100, 21, 26, "s") + times(3, i => b(28, 36.5 + i * 18, 9, 9, 2.5, i === 1 ? "s" : "") + t(46, 38.500 + i * 18, 34 - i * 5) + t(100, 38.500 + i * 18, 18 + i * 4)),
  timeline: d("M36 18v64") + times(3, i => o(36, 22 + i * 28, 6, i < 2 ? "s" : "w") + t(54, 16 + i * 28, 40 - i * 4, "s") + t(54, 26 + i * 28, 70 - i * 14)),
  "tree-view": d("m24 20 4 4 4-4M46 42l4 4 4-4") + t(40, 20, 40, "s") + d("M28 32v52M50 54v12") + t(62, 42, 40, "s") + t(62, 62, 52) + t(46, 80, 44) + b(116, 40, 0, 0),
  carousel: b(46, 16, 68, 56, 8) + b(8, 24, 30, 40, 7) + b(122, 24, 30, 40, 7) + d("m52 62 16-18 12 12 8-8 20 18") + o(96, 32, 5) + times(4, i => o(68 + i * 8, 84, 2.4, i === 1 ? "s" : "m")),
  chat: b(22, 14, 72, 24, 11) + t(33, 23, 48) + b(78, 44, 60, 20, 10, "s") + t(89, 52, 38, "i") + b(22, 70, 44, 18, 9) + times(3, i => o(36 + i * 8, 79, 2.2, "m")),
  "avatar-group": times(4, i => o(46 + i * 22, 50, 17, i === 3 ? "s w" : "w")) + times(3, i => o(46 + i * 22, 45, 5) + d(`M${37 + i * 22} 61a9 8 0 0 1 18 0`)) + word(112, 54.500, "+5", ' text-anchor="middle" class="i"'),
  "image-grid": b(22, 12, 36, 46, 6) + b(22, 64, 36, 24, 6, "m") + b(64, 12, 34, 26, 6, "m") + b(64, 44, 34, 44, 6) + b(104, 12, 34, 52, 6) + b(104, 70, 34, 18, 6, "m") + d("m22 50 12-14 24 20M104 54l14-16 20 20") + o(48, 24, 4) + o(80, 58, 5),
  store: b(52, 6, 56, 88, 11) + d("M72 13h16") + d("M83 28 68 50h11l-3 16 16-23H81z", "s") + b(62, 74, 36, 11, 5.5) + t(71, 77, 18, "s"),
  box: d("M80 16l40 18v36L80 88 40 70V34z") + d("m40 34 40 18 40-18M80 52v36M60 25l40 18v14"),
  turn: d("M112 34a36 36 0 1 0 4 28") + d("M114 18v18H96") + d("M85 32 68 54h11l-3 16 16-22H81z", "s"),
  hand: b(64, 10, 46, 74, 9) + d("M81 17h12") + d("M56 92C44 76 40 62 48 52c4-5 9-3 11 3l5 13") + d("M110 34c9-2 11 8 2 10M110 48c10-2 12 9 2 11M110 62c9-1 10 9 1 10M98 84c8 4 14 2 14-6"),
}
const drawing = (name: string) => `<svg class="sketch" viewBox="0 0 160 100" aria-hidden="true">${art[name]}</svg>`

// The way to 1.0, as a flight from the ground to the moon. It is drawn twice: along the page, and up it on a phone.
type Point = [number, number]
const between = (p: Point, q: Point, at: number): Point => [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at]
const flight = (curve: [Point, Point, Point, Point], tall: boolean) => {
  const [p0, p1, p2, p3] = curve
  const split = (at: number) => {
    const [a, c, e] = [between(p0, p1, at), between(p1, p2, at), between(p2, p3, at)]
    const [f, g] = [between(a, c, at), between(c, e, at)]
    return { a, f, point: between(f, g, at), turn: (Math.atan2(g[1] - f[1], g[0] - f[0]) * 180) / Math.PI }
  }
  const s = (p: Point) => p.map(n => n.toFixed(1)).join(" ")
  const [w, h] = tall ? [340, 600] : [760, 330]
  const last = stops.length - 1
  const at = (i: number) => i / last
  const now = split(at(stops.findLastIndex(x => x.state === "Out")))
  const sky = tall ? [[40, 60], [120, 110], [60, 190], [300, 330], [190, 60], [36, 330], [290, 440], [320, 200]] : [[70, 60], [160, 110], [250, 40], [330, 96], [430, 40], [540, 150], [600, 250], [470, 230], [700, 190], [110, 170]]
  const [mx, my] = p3
  return `<svg class="flight ${tall ? "tall" : "long"}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
${sky.map(([x, y], i) => (i % 3 ? o(x, y, 1.3, "k") : d(`M${x} ${y - 5}v10M${x - 5} ${y}h10`, "faint"))).join("")}
${tall ? d("M-20 578Q120 540 360 590", "") + d("M-20 590Q120 554 360 602", "faint") : d("M-20 306Q200 280 470 342") + d("M-20 318Q190 294 420 344", "faint")}
${d(`M${s(p0)}C${s(p1)} ${s(p2)} ${s(p3)}`, "ahead")}${d(`M${s(p0)}C${s(now.a)} ${s(now.f)} ${s(now.point)}`, "flown")}
<g>${o(mx, my, 30, "w")}${o(mx - 10, my - 8, 6, "m")}${o(mx + 11, my + 6, 8, "m")}${o(mx - 6, my + 14, 3.5, "m")}${d(`M${mx} ${my - 30}v-24l18 6-18 6`)}</g>
${stops.map((x, i) => {
    const { point: [px, py] } = split(at(i))
    const mark = i === last ? "" : o(px, py, 6, x.state === "Out" ? "s" : "w")
    const left = tall && i > 2
    const [lx, ly] = tall ? [px + (left ? -1 : 1) * (i === last ? 44 : 20), py + (x.version === "0.2" ? 14 : -2)] : i === last ? [px, py + 52] : [px + 6, py + 26]
    const anchor = ` text-anchor="${tall ? (left ? "end" : "start") : i === last ? "middle" : "start"}"`
    return `${mark}${word(lx, ly, x.version, `${anchor} class="v"`)}${word(lx, ly + 17, x.title, `${anchor} class="n"`)}`
  }).join("")}
<g class="rocket" transform="translate(${s(now.point)}) rotate(${(now.turn + 90).toFixed(1)}) translate(0 -30)">${d("M0-22C9-13 10-2 8 9H-8C-10-2-9-13 0-22Z", "w")}${o(0, -6, 3.2)}${d("M-8 1l-7 9 1 5 7-6M8 1l7 9-1 5-7-6")}${d("M-4 12Q0 26 4 12", "s flame")}</g></svg>`
}

/** No line of a card, a list or a heading has one word alone. */
const tie = (text: string) => text.replace(/ (\S+)$/, "&nbsp;$1")
const pill = (state: State) => `<span class="pill is-${state.toLowerCase()}">${state}</span>`
const heights = () => {
  let total = components.length
  return stops.slice(0, -1).map(x => {
    const more = x.components?.length ?? 0
    const before = total
    total += more
    return { ...x, before, more, total }
  })
}
const growth = () => {
  const all = heights()
  const top = all.at(-1)!.total
  return `<ul class="growth" aria-label="Number of components by version">${all.map(x => `<li><span class="stack" aria-hidden="true">${x.more ? `<i class="more" style="height:${(x.more / top) * 100}%"></i>` : ""}<i style="height:${(x.before / top) * 100}%"></i></span><b>${x.total}</b><span>${x.version}</span></li>`).join("")}</ul>`
}
const reach = () => `<ul class="reach">${[["Web", checked.examples], ["iOS", checked.examples], ["macOS", checked.examples], ["Android", checked.examples], ["Windows", checked.windows], ["Linux", checked.linux]].map(([name, n]) =>
  `<li><span>${name}</span><span class="bar" aria-hidden="true"><i style="width:${(+n / checked.examples) * 100}%"></i></span><b>${n} of ${checked.examples}</b></li>`).join("")}</ul>`

export const roadmap = ({ href, repo, discord }: { href: (path: string) => string; repo: string; discord: string }) => `<h1>Roadmap</h1><p class="lead">What is out, what we make next, and what comes after. It has no dates: Lightspeed and Exact are both young, and the order can change with what you ask for.</p>
<figure class="map" data-pagefind-ignore role="img" aria-label="${stops.map(x => `${x.version}, ${x.title}: ${x.state.toLowerCase()}`).join(". ")}">${flight([[50, 236], [300, 240], [430, 96], [700, 84]], false)}${flight([[70, 540], [40, 380], [290, 300], [270, 84]], true)}</figure>
<h2 id="versions">Version by version</h2>
<ol class="stops">${stops.map(x => `<li class="is-${x.state.toLowerCase()}"><h3 id="v${x.version.replace(".", "-")}">${tie(`${x.version} ${x.title}`)}</h3>${pill(x.state)}<p>${x.text}</p><ul>${x.components ? `<li>${x.components.length} components: ${tie(x.components.map(c => c.title).join(", "))}</li>` : ""}${x.points.map(p => `<li>${tie(p)}</li>`).join("")}</ul></li>`).join("")}</ol>
<h2 id="platforms">Linux and Windows</h2><p>Exact is growing onto both, and Lightspeed goes where Exact goes. We run every example in these docs through Exact's check on each platform. This is how many pass today, with Exact at <code>${checked.exact}</code>.</p>
${reach()}<p>Lightspeed's controls move, vibrate and speak to screen readers, and those parts are still arriving on the two new platforms. We count again with each new Exact. The day everything passes and looks right on a screen, we add them to the list of platforms we support.</p>
<h2 id="components">Components on the&nbsp;way</h2><p>We went through what Material UI, shadcn/ui and React Native Reusables have, and picked what people miss most in an app. These are sketches: the real ones will use the platform's own control where there is a good one.</p>
${stops.filter(x => x.components).map(x => `<h3 id="plan-${x.version.replace(".", "-")}">${x.title}, in&nbsp;${x.version}</h3><ul class="plans">${x.components!.map(c => `<li>${drawing(c.slug)}<strong>${c.title}</strong><span>${tie(c.text)}</span></li>`).join("")}</ul>`).join("\n")}
<h2 id="growth">From ${components.length} to ${heights().at(-1)!.total}</h2><p>The number of components after each version, if the plan holds. The outlined part is new in that version.</p>
${growth()}
<h2 id="beside">Beside the&nbsp;components</h2><ul class="plans two">${beside.map(x => `<li>${drawing(x.art)}<strong>${x.title}</strong>${pill(x.state)}<span>${tie(x.text)}</span></li>`).join("")}</ul>
<h2 id="say">Have a say</h2><p>Is something missing, or should it come sooner? <a href="${repo}/issues/new">Open an issue</a> and say what you'd use it for, or tell us in <a href="${discord}">our Discord</a>. If you'd like to make one of these yourself, read <a href="${href("contributing")}">Contributing</a> first. What is already out is in <a href="${href("releases")}">Releases</a>.</p>`

/** The same as text, for agents. */
export const roadmapText = () => `# Lightspeed's roadmap

What is out and what is planned. There are no dates, and the order can change. Don't use a planned component: it doesn't exist yet.

${stops.map(x => `## ${x.version} ${x.title} (${x.state.toLowerCase()})\n\n${x.text}\n\n${[...(x.components ?? []).map(c => `${c.title}: ${c.text}`), ...x.points].map(p => `- ${p}`).join("\n")}`).join("\n\n")}

## Platforms

Examples of the docs that pass Exact's check, with Exact at ${checked.exact}: ${checked.examples} of ${checked.examples} on the web, iOS, macOS and Android, ${checked.windows} on Windows and ${checked.linux} on Linux. Lightspeed doesn't support Linux and Windows yet.

## Beside the components

${beside.map(x => `- ${x.title} (${x.state.toLowerCase()}): ${x.text}`).join("\n")}

Today Lightspeed has ${components.length} components and ${blocks.length} blocks.
`
