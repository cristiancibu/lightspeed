// Builds the documentation site into docs/dist: plain HTML, with an
// app of the examples inside it for the live demos. BASE is the folder it is served from.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { close, createIndex } from "pagefind"
import { cardOf, drawCards, motto, peek, peekOf, size, type Card } from "./cards.ts"
import { blocks, components, type Page } from "./content.ts"
import { builderApp, marked, parts, unmark } from "./builder.ts"
import { demoApp, demoGroups, pascal } from "./demo.ts"
import { command, looks, scenes, slides, works } from "./works.ts"
import { escape, paint } from "./paint.ts"
import { entry, example, root } from "./source.ts"
import { everything, guide as guideText, pageText, told } from "./agents.ts"
import { words } from "./words.ts"
import { menuMaker } from "./menumaker.ts"
import { barCode, barPrompt, firstBar } from "./menus.ts"
import { tabMaker } from "./tabmaker.ts"
import { first, tabsCode, tabsPrompt } from "./tabs.ts"
import { roadmap, roadmapText } from "./roadmap.ts"
import { hello, places, promptFor, start, tasks } from "./prompts.ts"
import { releases, tarball, version } from "./releases.ts"

const base = (process.env.BASE ?? "/lightspeed").replace(/\/$/, "")
const dist = join(import.meta.dir, "dist")
const site = `https://cristiancibu.github.io${base}`
const icon = (inside: string) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${inside}</svg>`
// Lucide's icons for the buttons of a demo and of code.
const [sun, moon] = ['<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>', '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'].map(icon)
const small = {
  spark: icon('<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>'),
  close: icon('<path d="M18 6 6 18M6 6l12 12"/>'),
  copy: icon('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
  check: icon('<path d="M20 6 9 17l-5-5"/>'),
  phone: icon('<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>'),
  restart: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
  full: icon('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  web: icon('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>'),
  pause: icon('<path d="M9 5v14M15 5v14"/>'),
  play: icon('<path d="M7 4.5v15l12-7.5z"/>'),
  down: icon('<path d="m6 9 6 6 6-6"/>'),
  flask: icon('<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2M6.453 15h11.094M8.5 2h7"/>'),
}
const star = '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/>'
/** The mark's three pieces, for the home page to draw and light. */
const mark = [
  "M54.06 6.43A11.00 11.00 0 0 1 64.07 0.00L170.74 0.00A11.00 11.00 0 0 1 179.58 17.55L134.01 78.98L170.69 79.00A11.00 11.00 0 0 1 179.52 96.57L87.32 220.38A11.00 11.00 0 0 1 67.50 213.81L67.50 146.51L7.13 146.50A11.00 11.00 0 0 1 -2.87 130.93Z",
  "M12.86 4.67A8.00 8.00 0 0 1 20.14 0.00L29.54 0.00A8.00 8.00 0 0 1 36.82 11.33L-22.86 141.83A8.00 8.00 0 0 1 -30.13 146.50L-39.54 146.50A8.00 8.00 0 0 1 -46.81 135.17Z",
  "M-17.87 4.09A7.00 7.00 0 0 1 -11.50 0.00L-7.98 0.00A5.13 5.13 0 0 1 -3.32 7.26L-65.12 142.41A7.00 7.00 0 0 1 -71.49 146.50L-75.01 146.50A5.13 5.13 0 0 1 -79.67 139.24Z",
]
/** Text with `code` in it. */
const prose = (s: string) => escape(s).replace(/`([^`]+)`/g, "<code>$1</code>")
const href = (path: string) => `${base}/${path}`

const code = (text: string, plain = false) => `<div class="code" data-pagefind-ignore><button type="button" class="copy">${small.copy}${small.check}<span>Copy</span></button><pre tabindex="0"><code>${plain ? escape(text) : paint(text)}</code></pre></div>`

/** Words for a coding agent, to copy whole. */
const prompt = (text: string, name = "Prompt") => `<div class="code prompt" data-pagefind-ignore><p>${small.spark}${name}</p><button type="button" class="copy" data-word="Copy prompt">${small.copy}${small.check}<span>Copy prompt</span></button><pre tabindex="0"><code>${escape(text)}</code></pre></div>`

const groups: [string, { path: string; title: string }[]][] = [
  ["Start", [{ path: "installation", title: "Installation" }, { path: "ai", title: "Work with AI" }, { path: "customization", title: "Customization" }, { path: "guide", title: "Good to know" }, { path: "releases", title: "Releases" }, { path: "roadmap", title: "Roadmap" }, { path: "contributing", title: "Contributing" }]],
  ["Blocks", blocks.map(p => ({ path: `blocks/${p.slug}`, title: p.title }))],
  ["Components", components.map(p => ({ path: `components/${p.slug}`, title: p.title }))],
]
const order = groups.flatMap(([, links]) => links)

// Lucide's rocket, component and blocks.
const icons: Record<string, string> = {
  Start: icon('<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'),
  Components: icon('<path d="M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/><path d="M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z"/><path d="M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z"/><path d="M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/>'),
  Blocks: icon('<rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>'),
}
// Lucide's download, sparkles, tag, palette, lightbulb and git-pull-request, for the pages to start with.
const special: Record<string, string> = {
  installation: icon('<path d="M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5"/>'),
  ai: icon('<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0zM20 3v4M22 5h-4"/>'),
  releases: icon('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><path d="M7.5 7.5h.01"/>'),
  customization: icon('<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><path d="M13.5 6.5h.01M17.5 10.5h.01M6.5 12.5h.01M8.5 7.5h.01"/>'),
  guide: icon('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>'),
  roadmap: icon('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.500a3.500 3.500 0 0 0 0-7h-11a3.500 3.500 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
  contributing: icon('<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7M6 9v12"/>'),
}
const nav = (path: string) => groups.map(([title, links]) =>
  `<section><h2 id="list-${title.toLowerCase()}">${icons[title]}${title}</h2>${links.map(l => `<a href="${href(l.path)}"${l.path === path ? ' aria-current="page"' : ""}>${special[l.path] ? `<span class="tile">${special[l.path]}</span>` : ""}${escape(l.title)}</a>`).join("")}</section>`).join("")

// Folds the sidebar to a rail, which has a button for each group of pages.
const fold = `<button type="button" class="fold" aria-expanded="true" aria-controls="pages" aria-label="Collapse the sidebar" title="Collapse the sidebar"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="pane" d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4z"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg></button>`
const rail = (path: string) => `<div class="rail">${groups.map(([title]) => `<button type="button" data-list="list-${title.toLowerCase()}" title="${title}" aria-label="Show ${title}"${groupOf(path) === title ? ' class="on"' : ""}>${icons[title]}</button>`).join("")}</div>`

// The logo makes its entrance on the first page of a visit and on a reload, not on every page. Until site.ts starts it, the logo waits unseen.
const arrive = `<script>try{if((!sessionStorage.getItem("lightspeed-logo")||performance.getEntriesByType("navigation")[0].type==="reload")&&!document.hidden&&!matchMedia("(prefers-reduced-motion:reduce)").matches)document.documentElement.classList.add("arriving")}catch{}</script>`
const logo = `<a class="logo" href="${href("")}" aria-label="Lightspeed, home"><span></span></a>${arrive}`
// Lights the glass from where the last page left the lamp, before anything is drawn. site.ts goes on from there.
const carry = `<script>try{const{lamp:l}=JSON.parse(sessionStorage.getItem("lightspeed-lamp"));for(const p of document.querySelectorAll(".float .glass")){const b=p.getBoundingClientRect(),x=l.x-b.x,y=l.y-b.y,u=x-b.width/2,v=y-b.height/2,s=p.style;s.setProperty("--turn",Math.atan2(u,-v)+"rad");s.setProperty("--near",Math.hypot(u,v)/Math.hypot(u,v,140));s.setProperty("--x",x+"px");s.setProperty("--y",y+"px")}}catch{}</script>`
// Puts the sidebar's list back where the last page left it, before anything is drawn.
const stay = `<script>try{document.querySelector(".side details").scrollTop=sessionStorage.getItem("lightspeed-list")||0}catch{}</script>`
// The page change, in browsers that have one between pages. style.css draws it; these say when the old page goes and the new one comes.
// On a busy computer the new parts can miss their turn: then the page just changes.
// From the press on a link until the new page stands, the page doesn't scroll. The sidebar's list does, and its links can be pressed:
// a press during a change starts the next one from where this one had come to. A page that takes over 3 seconds to come lets go again.
// Between the home page and the docs the whole window changes: the page that leaves says so to the one that comes.
// The pieces that move then are started together here. Left to the browser, the ones that only move and the ones that also change size
// keep different clocks, and drift apart on the way.
const turn = (home: boolean) => `<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<script>{const d=document.documentElement,c=d.classList,K="lightspeed-turn",home=${home},no=e=>{const t=e.target;if(e.cancelable&&!(t.closest?.(".side details")&&!t.closest("summary")))e.preventDefault()};let wait,began=0,from=0;
const hold=on=>{clearTimeout(wait);if(on===c.contains("still"))return;if(on)d.style.setProperty("--bar",innerWidth-d.clientWidth+"px");c.toggle("still",on);for(const k of["wheel","touchmove"])(on?addEventListener:removeEventListener)(k,no,{passive:false})};
const seen=()=>{const r=document.querySelector(".logo")?.getBoundingClientRect();return!!r&&r.bottom>0&&r.top<innerHeight&&r.width>0};const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},out=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
const haze=t=>{if(c.contains("hurried")){const q=t/580;return q<.4?from+(1-from)*ease(q/.4):1-ease((q-.4)/.6)}const q=(t-120)/700;return q<.45?ease(q/.45):1-ease((q-.45)/.55)};
addEventListener("click",e=>{const a=e.target.closest?.("a[href]");if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin||a.pathname===location.pathname||!("onpageswap"in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;hold(true);wait=setTimeout(hold,3000,false)});
addEventListener("pageswap",e=>{const v=e.viewTransition;if(!v)return;for(const p of[v.ready,v.finished])p.catch(()=>{});let to;try{to=new URL(e.activation.entry.url).pathname}catch{}
const note={at:Date.now(),wide:home||to==="${href("")}"};
if(c.contains("coming")&&!c.contains("whole")){const t=performance.now()-began,p=(t-320)/560;note.haze=+haze(t).toFixed(3);d.style.setProperty("--seen",out(p/.45).toFixed(3));d.style.setProperty("--blur",(20*(1-out(p))).toFixed(1)+"px");c.add("hurried")}else c.remove("hurried");
c.remove("coming");c.toggle("whole",note.wide);c.toggle("unmarked",!seen());hold(true);c.add("leaving");try{sessionStorage.setItem(K,JSON.stringify(note))}catch{}});
addEventListener("pagereveal",e=>{c.remove("leaving","hurried","whole","unmarked");const v=e.viewTransition;let note={};try{note=JSON.parse(sessionStorage.getItem(K))||{};sessionStorage.removeItem(K)}catch{}
if(!v){c.remove("coming");hold(false);return}const fresh=Date.now()-note.at<4000,wide=home||!!(fresh&&note.wide);c.toggle("whole",wide);c.toggle("unmarked",!seen());
if(fresh&&!wide&&note.haze!=null){from=note.haze;d.style.setProperty("--haze0",from);c.add("hurried")}hold(true);c.add("coming");began=performance.now();
v.ready.then(()=>{const all=document.getAnimations();if(!all.some(a=>a.animationName==="cross"))return v.skipTransition();for(const a of all){if(!(a.animationName||"").startsWith("-ua-view-transition-group-anim-"))continue;const k=a.effect.getKeyframes()[0];d.animate([{transform:k.transform,width:k.width,height:k.height,outlineOffset:"0px"},{outlineOffset:"1px"}],{pseudoElement:a.effect.pseudoElement,duration:a.effect.getComputedTiming().duration,easing:k.easing,fill:"both"});a.cancel()}}).catch(()=>{});v.finished.catch(()=>{}).then(()=>{if(c.contains("leaving"))return;c.remove("coming","whole","hurried","unmarked");hold(false)})})}</script>
`
// GitHub's mark.
const github = '<path fill="currentColor" stroke="none" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.09 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.79.56A11.5 11.5 0 0 0 12 .5Z"/>'
// Three pieces of glass that float over the page.
const controls = `<div class="float"><button type="button" class="glass scheme" role="switch" aria-checked="false" aria-label="Dark theme"><i></i>${sun}${moon}</button><a class="glass round" href="https://github.com/cristiancibu/lightspeed" aria-label="Lightspeed on GitHub"><svg viewBox="0 0 24 24" aria-hidden="true">${github}</svg></a><div class="find" role="search"><div class="glass search"><label>${icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}<span>Search the docs</span><input type="search" placeholder="Search the docs" autocomplete="off" spellcheck="false" enterkeyhint="go" aria-controls="results" aria-keyshortcuts="Meta+K Control+K /"><kbd></kbd></label><button type="button" class="shut" tabindex="-1">Close</button><div class="results" id="results"><p role="status"></p><ul></ul></div></div></div></div>${carry}`

// Every heading with an id gets a # that copies its link, and a place in "On this page".
const heading = /<h([23]) id="([^"]+)"([^>]*)>(.*?)<\/h\1>/g
const hash = (id: string, name: string) => `<a class="hash" href="#${id}" aria-label="Copy the link to ${name}"></a>`
const linked = (main: string) => main.replace(heading, (_, level, id, rest, text) => `<h${level} id="${id}"${rest}>${text}${hash(id, text)}</h${level}>`)
const early = `<div class="early" role="note">${small.flask}<strong>Exact is still early</strong><p>Lightspeed is ready to try. Exact, the framework under it, is at 0.1.0 and changes often, so expect a few rough edges.</p><a href="${href("guide")}#status">What to expect</a></div>`
const starred = `<div class="early star" role="note"><button type="button" aria-label="Don't show this again" title="Don't show this again">${icon('<path d="M18 6 6 18M6 6l12 12"/>')}</button>${icon(star)}<strong>Enjoying Lightspeed?</strong><p>A star on GitHub helps other people find it. It takes a second.</p><a href="https://github.com/cristiancibu/lightspeed">Star it on GitHub</a></div>`
const contents = (main: string) => {
  const found = [...main.matchAll(heading)]
  return found.length ? `<nav class="toc" aria-labelledby="toc"><h2 id="toc">${icon('<path d="M16 6H3M16 12H3M16 18H3M21 6h.01M21 12h.01M21 18h.01"/>')}On this page</h2><ul>${found.map(([, level, id, , text]) => `<li${level === "3" ? ' class="sub"' : ""}><a href="#${id}">${text}</a>${hash(id, text)}</li>`).join("")}</ul>${early}${starred}</nav>` : ""
}

const groupOf = (path: string) => groups.find(([, links]) => links.some(l => l.path === path))?.[0]
/** What the search knows about a page besides its text: its group and those words. */
const about = (path: string) =>
  groupOf(path) ? `<meta name="group" content="${groupOf(path)}" data-pagefind-meta="group[content]">\n<meta name="also" content="${words[path.split("/").at(-1)!] ?? ""}" data-pagefind-meta="also[content]">\n` : ""

// A link to a page shows its own picture in chats and on social sites.
const cards: Card[] = []
const share = (path: string, title: string, summary: string) => {
  if (path === "404") return '<meta name="robots" content="noindex">\n'
  const page = [...components, ...blocks].find(p => path.endsWith(`/${p.slug}`))
  cards.push({ path, title: path ? title : motto, wall: !path, summary: page?.summary ?? summary, demo: page && { slug: page.slug, height: page.height ?? 320, open: page.open } })
  const [name, text] = [path ? `${title} · Lightspeed` : "Lightspeed", escape(summary.replace(/`/g, ""))]
  return `<link rel="canonical" href="${site}/${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Lightspeed"><meta property="og:url" content="${site}/${path}">
<meta property="og:title" content="${escape(name)}"><meta property="og:description" content="${text}">
<meta property="og:image" content="${site}/${cardOf(path)}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="${size.width}"><meta property="og:image:height" content="${size.height}">
<meta property="og:image:alt" content="${escape(page ? `${title}, as it looks in an app` : path ? `${name}, with its bolt` : "Lightspeed's components in small pieces of an app: a form, a ticket, a table, a menu and more")}">
<meta name="twitter:card" content="summary_large_image">
`
}

const footer = `<footer><p>Lightspeed ${version} is experimental, like Exact itself. The code is under the MIT licence. Icons are from <a href="https://lucide.dev">Lucide</a>.</p><p class="out"><a href="https://github.com/cristiancibu/lightspeed">GitHub</a><a href="https://ko-fi.com/cristiancibu">Support on Ko-fi</a></p></footer>`
const frame = (path: string, title: string, summary: string, main: string, kind = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(path ? `${title} · Lightspeed` : "Lightspeed, the UI system made for Exact")}</title>
<meta name="description" content="${escape(summary.replace(/`/g, ""))}">
<link rel="icon" type="image/svg+xml" href="${href("assets/lightspeed-bolt-black.svg")}" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/svg+xml" href="${href("assets/lightspeed-bolt-white.svg")}" media="(prefers-color-scheme: dark)">
${share(path, title, summary)}${about(path)}<script>try{var s=localStorage.getItem("lightspeed-scheme")}catch{}document.documentElement.dataset.scheme=s||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{if(localStorage.getItem("lightspeed-side")==="closed")document.documentElement.classList.add("slim");if(localStorage.getItem("lightspeed-star"))document.documentElement.classList.add("starless")}catch{}</script>
<link rel="stylesheet" href="${href("fonts.css")}"><link rel="stylesheet" href="${href("style.css")}">
${turn(kind === "home")}</head>
<body class="${kind}">
<a class="skip" href="#main">Skip to the content</a>
${kind === "home" ? `${logo}${controls}${main}${footer}<div class="veil"></div><div class="veil haze"></div>` : `<div class="shell"><div class="side"><div class="brand">${logo}</div>${fold}${rail(path)}<details open id="pages"><summary aria-label="Menu"><i></i><i></i><i></i></summary><nav aria-label="Pages">${nav(path)}</nav></details></div>${stay}
<div class="page"><div class="middle">${controls}<main id="main"${groupOf(path) ? " data-pagefind-body" : ""}>${titled(path, linked(main))}${steps(path)}</main>${footer}</div>${contents(main)}</div></div><div class="veil"></div><div class="veil haze"></div>`}
<p class="glass said" role="status"></p>
<script type="module" src="${href("site.js")}"></script>
</body>
</html>
`
// The # beside a page's title copies the link to the page.
const titled = (path: string, text: string, main = text.replace(/<code>(--[\w-]+)<\/code>/g, '<code class="whole-word">$1</code>')) =>
  path === "404" ? main : main.replace(/<h1>(.*?)<\/h1>/, (_, title) => `<h1>${title}<a class="hash" href="${href(path)}" aria-label="Copy the link to this page"></a></h1>`)
const steps = (path: string) => {
  const at = order.findIndex(l => l.path === path)
  // A look at the page it leads to: its component, or its icon.
  const look = (path: string) => `<span class="look" aria-hidden="true">${special[path] ?? (["light", "dark"] as const).map(scheme => `<img class="${scheme}" src="${href(peekOf(path, scheme))}" width="${peek.width}" height="${peek.height}" alt="" loading="lazy" decoding="async">`).join("")}</span>`
  const link = (l: { path: string; title: string } | undefined, word: string) => (l ? `<a class="${word}" href="${href(l.path)}">${look(l.path)}<span class="way">${word === "next" ? `Next${icon('<path d="M5 12h14M12 5l7 7-7 7"/>')}` : `${icon('<path d="M19 12H5M12 19l-7-7 7-7"/>')}Previous`}</span>${escape(l.title)}</a>` : "<span></span>")
  return at < 0 ? "" : `<nav class="steps" aria-label="Next and previous">${link(order[at - 1], "previous")}${link(order[at + 1], "next")}</nav>`
}

// Where a demo runs. Native ones are to come.
const platform = `<div class="platform"><button type="button" data-do="platform" aria-haspopup="menu" aria-expanded="false" aria-label="Platform: Web">${small.web}<span><b>Platform</b> Web</span>${small.down}</button><div role="menu" aria-label="Platform" hidden><button type="button" role="menuitemradio" aria-checked="true" tabindex="-1">${small.web}<span>Web</span>${small.check}</button><button type="button" role="menuitemradio" aria-checked="false" aria-disabled="true" tabindex="-1">${small.phone}<span>Native</span><em>Soon</em></button></div></div>`
const demo = (p: { slug: string; title: string; height?: number }, full = false, extra = full ? "class=\"demo builder\"" : "class=\"demo\"") =>
  `<figure ${extra} data-pagefind-ignore><div class="bar" inert><button type="button" data-do="phone" aria-pressed="false">${small.phone}<span>Phone width</span></button><button type="button" data-do="scheme" aria-pressed="false">${sun}${moon}<span>Other scheme</span></button>${full ? `<button type="button" data-do="full" aria-pressed="false">${small.full}<span>Full window</span></button>` : ""}${platform}<button type="button" data-do="restart">${small.restart}<span>${p.slug === "builder" || p.slug === "tab-maker" ? "Start over" : "Restart"}</span></button>${full ? `<button type="button" data-do="close" aria-label="Leave the full window" title="Leave the full window (Esc)">${small.close}</button>` : ""}</div><iframe src="${href(`demo/${p.slug}`)}" title="${escape(p.title)}, running" height="${p.height ?? 320}"></iframe></figure>`

/** A type on a ground of its own colour: text, numbers, yes or no, actions, and the library's own types. */
const typed = (type: string) => {
  const base = type.replace(/[?\[(].*$/, "")
  const kind = { string: "text", number: "number", int: "number", float: "number", bool: "bool", action: "action" }[base] ?? "own"
  return `<code class="type ${kind}">${escape(type)}</code>`
}
const propsTable = (name: string) => {
  const e = entry(name)
  if (e.kind === "enum") return `<h3 id="${name}">${name}</h3><p>${e.values.map(v => `<code>${name}.${v}</code>`).join(" ")}</p>`
  const rows = e.props.map(p => `<tr><th scope="row"><code>${p.name}</code>${p.fallback || p.type === "sizing?" ? "" : `<span class="must" aria-hidden="true">*</span>`}</th><td>${typed(p.type)}</td><td>${p.fallback ? `<code>${escape(p.fallback)}</code>` : "Required"}</td></tr>`)
    .map((r, i) => (e.props[i].type === "sizing?" ? r.replace("Required", "None") : r))
  const extra = [e.slot ? "Takes content: indent it under the call." : "", e.bind ? `Takes <code>bind</code>, in place of <code>${e.bind}</code> and its action.` : ""].filter(Boolean).join(" ")
  return `<h3 id="${name}">${name}</h3>${extra ? `<p>${extra}</p>` : ""}${rows.length ? `<div class="wide" tabindex="0" role="region" aria-label="${name}"><table><thead data-pagefind-ignore><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>` : ""}`
}

/** Where people put a component together by hand. */
const makers: Record<string, string> = {
  menubar: `<h2 id="create">Create your menubar</h2><p>Name your menus and fill them with rows. The row you choose in the list is the one you change, and the menubar above the list is real: open it and try it. The prompt and the code follow what you make.</p>${demo({ slug: "menu-maker", title: "Create your menubar", height: 760 })}<div id="made-prompt">${prompt(barPrompt(firstBar), "Prompt for your menubar")}</div><div id="made-code">${code(barCode(firstBar))}</div>`,
  tabs: `<h2 id="create">Create your tabs</h2><p>Name your tabs, give them icons and choose how the content moves. The tab that is open is the one you change. The prompt and the code follow what you make.</p>${demo({ slug: "tab-maker", title: "Create your tabs", height: 640 })}<div id="made-prompt">${prompt(tabsPrompt(first), "Prompt for your tabs")}</div><div id="made-code">${code(tabsCode(first))}</div>`,
}

const pageOf = (p: Page) => {
  const { use, body } = example(p)
  const path = `${components.includes(p) ? "components" : "blocks"}/${p.slug}`
  return `<h1>${escape(p.title)}</h1><p class="lead">${prose(told(p))}</p>
<p class="tools" data-pagefind-ignore><button type="button" data-copy="#prompt-text code">${small.spark}${small.check}<span>Copy prompt</span></button><button type="button" data-fetch="${href(`${path}.md`)}">${small.copy}${small.check}<span>Copy page for AI</span></button></p>
${demo(p)}
<h2 id="use" data-pagefind-ignore>Use</h2>${code(`${use}\n\n${body}`)}
<h2 id="prompt" data-pagefind-ignore>Ask your AI</h2><p>Say what you want in your own words. The rest tells your agent where to look, so that it doesn't guess.</p>${prompt(promptFor(p)).replace('class="code prompt"', 'class="code prompt" id="prompt-text"')}
${makers[p.slug] ?? ""}
${(p.more ?? []).map(m => {
    const own = example(m)
    return `<h2 id="${m.slug.replace(`${p.slug}-`, "")}">${m.title}</h2>${m.text ? `<p>${prose(m.text)}</p>` : ""}${demo(m)}${code(`${own.use}\n\n${own.body}`)}`
  }).join("\n")}
${p.notes ? `<h2 id="notes" data-pagefind-ignore>Good to know</h2><ul>${p.notes.map(n => `<li>${prose(n)}</li>`).join("")}</ul>` : ""}
<h2 id="props" data-pagefind-ignore>Props</h2>${p.of.map(propsTable).join("")}`
}

const add = `bun add ${tarball}`
const fromNothing = `mkdir my-app && cd my-app
${add}
bun run lightspeed new
exact dev web`
const toAnApp = `${add}
bun run lightspeed setup`

// The mark behind the phone: its outline, the lamp that tries to light in it, and the bolt that comes down. style.css plays them.
const pieces = mark.map(d => `<path pathLength="1" d="${d}"/>`).join("")
const bolt = `<div class="bolt" aria-hidden="true"><i></i><svg viewBox="-90 -10 282 242"><g class="edge">${pieces}</g><g class="lamp">${pieces}</g><g class="strike">${pieces}</g></svg></div>`
// Signal, Wi-Fi and battery.
const status = `<svg viewBox="0 0 76 14" width="87" height="16" fill="currentColor"><rect y="8.5" width="3.2" height="4.5" rx="1"/><rect x="5" y="6" width="3.2" height="7" rx="1"/><rect x="10" y="3.4" width="3.2" height="9.6" rx="1"/><rect x="15" y=".8" width="3.2" height="12.2" rx="1"/><path d="M25 5.2a10.6 10.6 0 0 1 15 0M27.8 8.1a6.6 6.6 0 0 1 9.4 0" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="m32.5 13.2-2.5-2.6a3.6 3.6 0 0 1 5 0z"/><rect x="47.5" y="1" width="25" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="49.3" y="2.8" width="21.4" height="8.4" rx="2.2"/><path d="M74.2 5v4a2.2 2.2 0 0 0 0-4z" opacity=".5"/></svg>`

// The slides: what they say on one side, and on the other a live example with its code. `home.ts` moves them.
const live = (slug: string, title: string) => `<iframe data-src="${href(`demo/${slug}`)}" title="${escape(title)}, running"></iframe>`
const agent = slides.find(s => s.slug === "slide-agent")!
const turns = [
  { title: "A whole form in a few lines", text: "The sign-in form is one block, written in Contract like the rest of your Exact app. It checks the fields for you, and hands you what people typed.", link: `<a href="${href("blocks/sign-in-form")}">See the block</a>`,
    live: live("sign-in-form", "Sign in form"), side: code(`use { SignInForm } from "@lightspeed/ui"

SignInForm(
  submit=signIn, forgot=forgot,
  signUp=signUp, social=social
)`) },
  { title: "Your look, in one command", text: "Choose a colour and corners, and every component follows, in light and in dark. An accent that would make text hard to read is shifted until it isn't.", link: `<a href="${href("customization")}">Open the theme builder</a>`,
    live: live("slide-look", "A plan, in your colours"), side: `<div class="looks" role="group" aria-label="Look">${looks.map((l, i) => `<button type="button" aria-pressed="${!i}" style="--dot:${l.theme.accent}">${l.name}</button>`).join("")}</div>${code(command(looks[0].theme), true)}` },
  { title: "Your coding agent knows it too", text: "Lightspeed comes with a server that your agent can ask about any component. So you ask for a screen, and it uses what is really there, without reading everything first.", link: `<a href="${href("ai")}">Connect your agent</a>`,
    live: live("slide-agent", agent.title), side: `<p class="asked"><span>You</span>Ask people how the trip was, with room for a note.</p>${code(`${agent.state}\nview:\n${agent.view.replace(/^/gm, "  ")}`)}` },
]
const carousel = `<section class="show" aria-roledescription="carousel" aria-label="What Lightspeed gives you"><div class="says">${turns.map((t, i) => `<div class="turn"${i ? " inert" : ""}><h2>${t.title}</h2><p>${t.text}</p>${t.link}</div>`).join("")}</div>
<div class="reel"><div class="bars">${turns.map((t, i) => `<button type="button" aria-label="${t.title}"${i ? "" : ' aria-current="true"'}><i></i></button>`).join("")}<button type="button" class="hush" aria-label="Pause the slides" hidden>${small.pause}${small.play}</button></div>
<div class="stage">${turns.map((t, i) => `<div class="turn"${i ? " inert" : ""}><div class="live">${t.live}</div><div class="side-by">${t.side}</div></div>`).join("")}</div></div></section>`

// Expo's own mark, unchanged.
const expo = '<svg viewBox="0 0 26 22" fill="#fff"><path d="m13.7431 0h-2.1422c-.9888 0-1.8954.528587-2.35103 1.37085l-9.079617 16.78415c-.2108052.3897-.2266421.8499-.043082 1.2521l.751794 1.6472c.467825 1.025 1.940765 1.1283 2.558855.1794l8.60688-13.21307c.1352-.20753.3723-.3336.6273-.3336s.4921.12607.6273.3336l8.6069 13.21307c.6181.9489 2.091.8456 2.5588-.1794l.7518-1.6472c.1836-.4022.1678-.8624-.0431-1.2521l-9.0796-16.78415c-.4556-.842263-1.3622-1.37085-2.351-1.37085z"/></svg>'
const home = `<main id="main">
<section class="hero"><div class="pitch"><h1>The UI system made for Exact</h1>
<p>Exact is <a class="expo" href="https://expo.dev"><span class="expo-tile" aria-hidden="true"><canvas></canvas>${expo}</span>Expo's</a> new framework. Lightspeed gives it the buttons, forms, menus and whole screens an app needs, with each platform's own controls where they fit best. Its look was inspired by React Native Reusables.</p>
<p class="go"><a class="button" href="${href("installation")}">Get started</a><a class="button quiet" href="${href("components/accordion")}">See the components</a></p>
<button type="button" class="say" data-say="${escape(hello.text)}">${small.spark}${small.check}<span>Copy the prompt for your coding agent</span></button></div>
<div class="handset"><div class="case">${bolt}<div class="grasp"><div class="device"><div class="display"><p class="top" aria-hidden="true"><b>9:41</b><span>${status}</span></p><div class="screen"><iframe src="${href(`demo/app-${scenes[0].work}`)}" title="The components in five apps, one after another"></iframe><div class="cover"><i class="finger"></i></div></div><i class="line"></i></div><img src="${href("assets/phone.webp")}" width="450" height="920" alt="" decoding="sync"></div><canvas class="hand" aria-hidden="true"></canvas></div></div>
<div class="acts"><button type="button" class="play" hidden>${small.pause}${small.play}<span>Pause</span></button>${scenes.map(s => `<button type="button">${s.title}</button>`).join("")}</div></div></section>
<section class="works"><h2>Whole screens, ready to use</h2>
<div class="tabs" role="tablist" aria-label="Screens">${works.map((w, i) => `<button type="button" role="tab" id="work-${w.slug}" aria-controls="work" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""} data-work="${w.slug}" data-text="${escape(w.text)}"${w.height ? ` data-height="${w.height}"` : ""}>${w.title}</button>`).join("")}</div>
<div class="about"><p>${works[0].text}</p><a href="https://github.com/cristiancibu/lightspeed/blob/main/apps/showcase/${works[0].slug}.contract">Read its code</a></div>
${demo({ slug: `app-${works[0].slug}`, title: works[0].title, height: 900 }, true, 'class="demo" id="work" role="tabpanel" aria-labelledby="work-examples"').replace("<iframe src=", "<iframe data-src=")}</section>
${carousel}
<section class="facts"><div>${icons.Components}<h2>${components.length} components</h2><p>From buttons and fields to tables, tabs and menus, in light and dark.</p></div><div>${icons.Blocks}<h2>${blocks.length} blocks</h2><p>Sign in, sign up, reset a password, verify an email, and the account menu.</p></div><div>${special.customization}<h2>Your look</h2><p>Paste a shadcn/ui theme, or choose an accent, corners and density. <a href="${href("customization")}">Try it</a> and copy the command.</p></div></section>
<section class="ask"><div>${icon(star)}<h2>Help other people find it</h2><p>Lightspeed is free, open source and just getting started. If it saved you an evening, a star on GitHub is the best thank you.</p><a class="button" href="https://github.com/cristiancibu/lightspeed">${icon(github)}Star Lightspeed on GitHub</a></div></section></main>`

// The invite to the lightspeed/ui server on Discord.
const discord = "https://discord.gg/wMwtY6nMa2"
const soon = `<div class="note" id="soon" role="note">${icon('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>')}<div><strong>Linux and Windows are on the way</strong><p>Exact is growing onto both, and Lightspeed will follow as soon as it can. Both projects are young and moving fast. Our Discord, <b>lightspeed/ui</b>, is where the news comes first, and a good place to talk about Exact, Lightspeed and what you're making.</p><a href="${discord}">Join lightspeed/ui on Discord</a></div></div>`

const exactInstall = `git clone https://github.com/expo/exact.git
cd exact
bun install --frozen-lockfile
cargo install --locked --path cli
exact setup`
/** Ideas to press on the installation page, for people who are only looking around. */
const seeds = [
  ["Habit tracker", "A calm habit tracker for one person: a few habits a day, a week at a glance, and no guilt about missed days"],
  ["Small shop", "An app for my pottery shop: orders from messages, what to pack next, and what I earned this week"],
  ["Recipe book", "A family recipe book: photos, a shopping list from any recipe, and a cooking view with large steps"],
  ["Dashboard", "A dashboard for a small team: who is working today, what is late, and one number that matters on top"],
]
const installation = `<h1>Installation</h1><p class="lead">Exact builds the app, and Lightspeed gives it its UI. Let your coding agent set up both, or do it yourself in a few commands.</p>
<h2 id="agent">With your coding agent</h2><p>Copy one of these two and paste it into Claude Code, Codex, Cursor or another agent that works on your computer. Both install Exact and Lightspeed, and ask you first.</p>
<h3 id="ready">Ready to start</h3><p>You get a small app that says hello, runs, and waits for you.</p>${prompt(hello.text, "An app that is ready to develop")}
<h3 id="idea">Start with an idea</h3><p>Say what you want to make, and your agent builds the first screens too.</p>
<div class="idea" data-pagefind-ignore><div class="wish"><label for="wish">What do you want to make?</label><textarea id="wish" rows="3" maxlength="600" placeholder="An app where my climbing group plans its trips: who drives, who brings what, and photos afterwards" spellcheck="true"></textarea>
<div class="seeds" role="group" aria-label="Ideas to begin with">${seeds.map(([name, text]) => `<button type="button" data-seed="${escape(text)}">${name}</button>`).join("")}</div>
<div class="places" role="group" aria-label="Where it runs"><span>It runs on</span>${places.map(p => `<button type="button" aria-pressed="${p === "iPhone" || p === "Web"}" data-place="${p}">${small.check}${p}</button>`).join("")}</div></div>${prompt(start.text, "Your prompt")}</div>
<p>For an app you have already, there is <a href="${href("ai")}#add-lightspeed">another prompt</a>.</p>
<h2 id="exact">1. Exact</h2><p>Skip this if <code>exact</code> runs on your computer. You need <a href="https://git-scm.com">Git</a>, <a href="https://rustup.rs">Rust</a> and <a href="https://bun.sh">Bun</a>. Exact builds from source, which takes several minutes. Keep the folder: <code>exact</code> uses it.</p>${code(exactInstall, true)}<p>iOS and macOS also need a Mac with Xcode. For iOS, the newest Exact needs Xcode 27.1 or&nbsp;later. <a href="https://exact.expo.dev/docs/start">Exact's own guide</a> has the rest.</p>
<h2 id="new">2. A new app with Lightspeed</h2>${code(fromNothing, true)}<p>You get a small app that runs, with a test. It opens in your browser, and <code>exact dev ios</code> opens it in the iPhone simulator.</p>
<h2 id="copy">Or add it to an app you have</h2><p>In your app's folder, the one with <code>app.contract</code>:</p>${code(toAnApp, true)}<p><code>setup</code> adds Lightspeed to your <code>package.json</code> scripts, so that your theme goes back in after each install. It also <a href="${href("ai")}#connect">connects your coding agent</a>. To leave agents out, add <code>--no-agents</code>.</p>
<h2 id="first">Use a component</h2>${code(`use { Button, Heading } from "@lightspeed/ui"

component App:
  state count = 0
  action add:
    count = count + 1
  view:
    main:
      Heading(value=\`Pressed \${count} times\`)
      Button(label="Press me", press=add)`)}
<h2 id="commands">The command</h2><p>In your app's folder, <code>bun run lightspeed</code> takes one of these.</p><div class="wide"><table><thead><tr><th scope="col">Command</th><th scope="col">What it does</th></tr></thead><tbody>${[["new", "Makes a small app in a folder that has only Lightspeed in it."], ["setup", "Gets an app you have ready. You can run it again at any time."], ["theme", `Changes <a href="${href("customization")}">the look</a>.`], ["agents", `Connects <a href="${href("ai")}">your coding agent</a>.`], ["sync", `Fits Lightspeed to your app again, after you list <a href="${href("guide")}#android">Android</a>. It runs by itself after each install.`], ["version", "Says which version you have, and the Exact it was tested with."]].map(([name, text]) => `<tr><th scope="row"><code>${name}</code></th><td>${text}</td></tr>`).join("")}</tbody></table></div>
<h2 id="update">Update</h2><p>Read <a href="${href("releases")}">what changed</a>, then run the same <code>bun add</code> line with the new version in it. Your theme stays.</p>
${soon}
<h2 id="next">Next</h2><p>Give it <a href="${href("customization")}">your own look</a>, or start from a <a href="${href("blocks/sign-in-form")}">block</a>.</p>`
const installationText = `# Install Exact and Lightspeed

Lightspeed is the UI system for apps made with Exact, Expo's framework. This page is for coding agents.

## 1. Exact

Run \`exact --version\`. If it works, go to the next step. If not, ask before you install anything. It needs Git, Rust (https://rustup.rs) and Bun (https://bun.sh), builds from source and takes several minutes:

\`\`\`sh
${exactInstall}
\`\`\`

Keep the clone: \`exact\` uses it. iOS and macOS also need a Mac with Xcode. For iOS, the newest Exact needs Xcode 27.1 or later. More: https://exact.expo.dev/docs/start.md

## 2. A new app

\`\`\`sh
mkdir my-app && cd my-app
${add}
bun run lightspeed new
\`\`\`

This makes app.json, app.contract, a test, AGENTS.md and .mcp.json. Give the app its own name and id in app.json.

## Add it to an app

In the folder with app.contract:

\`\`\`sh
${toAnApp}
\`\`\`

\`setup\` adds \`lightspeed sync\` to the postinstall script, a few lines to AGENTS.md and CLAUDE.md, and two servers to .mcp.json. Add --cursor, --vscode or --codex for those, or --no-agents to leave them all out. It keeps what is in those files.

## Then

1. Read node_modules/@lightspeed/ui/AGENTS.md. It is short: the rules, and a list of the components.
2. Before you use a component, read its own file: node_modules/@lightspeed/ui/agents/<name>.md.
3. Run \`exact check web\`, \`exact check ios\`, \`exact check macos\` and \`exact test\`. \`exact dev web\` opens the app.

Android: add \`"android": {}\` to \`host\` in app.json, then run \`bun run lightspeed sync\`.
`

const servers = JSON.stringify({ mcpServers: { lightspeed: { command: "bun", args: ["node_modules/@lightspeed/ui/cli/index.ts", "mcp"] }, "exact-docs": { type: "http", url: "https://exact.expo.dev/mcp" } } }, null, 2)
const kb = (text: string) => Math.round(Buffer.byteLength(text) / 1000)
const typical = pageText(components.find(p => p.slug === "input")!)
const ai = `<h1>Work with AI</h1><p class="lead">Exact is made for agents, and so is Lightspeed. Connect yours once, and it knows every component in the version you have. Or copy a prompt and go.</p>
<h2 id="connect">Connect your agent</h2><p>If you ran <code>lightspeed new</code> or <code>setup</code>, this is done. Otherwise, in your app's folder:</p>${code("bun run lightspeed agents", true)}
<p>Claude Code asks once whether it may use the servers. For other tools, add their name: <code>--cursor</code>, <code>--vscode</code> or <code>--codex</code>. The command writes to these files, and keeps what you have in them:</p>
<ul><li><code>AGENTS.md</code> and <code>CLAUDE.md</code>: three lines that say where Lightspeed's guide is.</li><li><code>.mcp.json</code>: two servers (MCP) that your agent can ask. <strong>lightspeed</strong> comes with the package, and <strong>exact-docs</strong> is Exact's own.</li></ul>
<h2 id="tokens">Why it saves tokens</h2><p>An agent that doesn't know Lightspeed would have to read all of it, or guess. Everything together is ${kb(everything())} KB of text. The guide is ${kb(guideText())} KB, and a component such as Input adds ${kb(typical)} KB. So your agent reads the guide and the few components it needs.</p>
<h2 id="server">What your agent can ask</h2><p>The server runs on your computer. It only reads Lightspeed's own files, changes nothing and doesn't use the internet.</p><div class="wide"><table><thead><tr><th scope="col">Tool</th><th scope="col">What it answers</th></tr></thead><tbody><tr><th scope="row"><code>get_guide</code></th><td>The rules, and the list of components.</td></tr><tr><th scope="row"><code>find_components</code></th><td>What fits "pick a date" or "sign in".</td></tr><tr><th scope="row"><code>get_components</code></th><td>An example that compiles, the notes and every prop, for up to six at once.</td></tr><tr><th scope="row"><code>check_theme</code></th><td>Whether a theme is easy to read, and the command that applies it.</td></tr></tbody></table></div><p>The prompts below come with it too. In Claude Code, type <code>/</code> and look for lightspeed.</p>
<details class="hand-made"><summary>Connect a tool by hand</summary><p>Most tools take these settings. Some want them under another name, such as <code>servers</code>. The path starts at your app's folder.</p>${code(servers, true)}</details>
<h2 id="prompts">Prompts for whole tasks</h2><p>Change what is between the angle brackets, then send it. Each <a href="${href("components/button")}">component's page</a> has a prompt of its own, and <a href="${href("customization")}#ask">the theme builder</a> writes one for what you made there.</p>
${tasks.map(t => `<h3 id="${t.name}">${t.title}</h3><p>${t.about}</p>${prompt(t.text)}`).join("\n")}
<h2 id="text">Pages as plain text</h2><p>Add <code>.md</code> to the address of a component, a block, <a href="${href("installation.md")}">Installation</a>, <a href="${href("releases.md")}">Releases</a> or the <a href="${href("roadmap.md")}">Roadmap</a>. <a href="${href("llms.txt")}">llms.txt</a> lists them all, and <a href="${href("llms-full.txt")}">llms-full.txt</a> has everything in one file, for a chat that can't see your app.</p>`

/** What the builder needs to write out the code of a view. */
const recipes = Object.fromEntries(parts.map(p => [p.slug, { name: `${pascal(p.slug)}Example`, used: example(p).used, state: p.state, view: p.view }]))
const customization = `<h1>Customization</h1><p class="lead">Make Lightspeed yours. Choose a colour, corners and density, add the components you want, and watch them change. Then copy the theme and the code. Your work is kept in this browser.</p>
${demo({ slug: "builder", title: "Theme builder", height: 760 }, true)}
<p id="wrong" role="alert"></p><p id="ratio" role="status"></p>
<script type="application/json" id="recipes">${JSON.stringify(recipes).replace(/</g, "\\u003c")}</script>
<h2 id="apply">Apply the theme</h2><p>Run this in your app's folder:</p><div id="command">${code('bun run lightspeed theme --accent "#2563eb"', true)}</div>
<p>Your choices are kept in the app's <code>lightspeed.theme.json</code>, and go back in after each install. Commit that file. <code>--reset</code> goes back to Lightspeed's own look.</p>
<h2 id="ask">Hand it to your AI</h2><p>This prompt has the look you chose and the view you built. It changes as you work in the builder.</p><div id="handover">${prompt("Choose a look in the builder to write this prompt.")}</div>
<h2 id="view">Take the view</h2><p>This is the view you built, ready for an <code>app.contract</code>. Each component is an example to change.</p><div id="code">${code("// Add a component in the builder to see its code here.")}</div>
<h2 id="shadcn">Use a shadcn/ui theme</h2><p>Lightspeed's colours have the names that shadcn/ui gives them, so its themes work here. Copy any theme written for shadcn/ui, from its own site or from a theme editor, and save it as a file. It is the CSS with <code>:root</code> and <code>.dark</code>, in <code>oklch</code>, <code>hsl</code> or hex.</p>${code("bun run lightspeed theme --from theme.css", true)}<p>Lightspeed reads its colours and corners, and works out hover, focus and see-through shades from them. If part of the theme is hard to read, the command says so and uses it anyway.</p>
<h2 id="exact">Exact's own colours</h2><p><code>--neutral exact</code> uses the greys of <a href="https://exact.expo.dev/docs">Exact's docs</a>, in light and in dark. Add <code>--accent</code> if you want colour on the main buttons.</p>${code("bun run lightspeed theme --neutral exact", true)}
<h2 id="contrast">Contrast</h2><p>The standard look has thin, light borders. White on its red is 3.8 to 1, which is under the 4.5 that WCAG asks for small text. <code>--contrast high</code> makes edges, greys and reds pass.</p>
<h2 id="tokens">Change a single value</h2><p>Add <code>tokens</code> to <code>lightspeed.theme.json</code>, then run <code>bun run lightspeed theme</code>. A size is one value. A colour is two, for light and dark.</p>
${code(`{
  "accent": "#2563eb",
  "radius": "large",
  "tokens": {
    "ui.radius-xl": "20px",
    "ui.destructive": ["#be123c", "#fb7185"]
  }
}`, true)}<p>The command stops if a change makes text hard to read, and says which pair is at fault. The names are in the table below.</p>
<p>Don't redefine <code>ui.</code> tokens in your <code>app.forma</code>. It builds for release, but Exact 0.1.0's web preview stops with "corrupt table". Tokens of your own are fine there.</p>
<h2 id="one">Size one component</h2><p>Components with a <code>style</code> prop take a size from the place that uses them.</p>${code(`style Wide:
  width="100%"
  max-width="24rem"

component App:
  view:
    main:
      Button(label="Continue", style=[Wide])`)}
<h2 id="scheme">Light and dark</h2><p>Lightspeed follows the system. To let people choose, call <code>setScheme("light")</code>, <code>setScheme("dark")</code> or <code>setScheme("system")</code> in an action.</p>
<h2 id="font">Typeface</h2><p>Components use the font around them. Set <code>font-family</code> on your app's root. The demos here use <a href="https://rsms.me/inter/">Inter</a>, as Exact's own site does.</p>
<h2 id="all">Every token</h2><p>A token is a named value that components share, such as a colour, a corner or a size. A button's background isn't written as black: it is <code>ui.primary</code>, and <code>ui.primary</code> has one value for light and one for dark. Change that token once, and every button, switch and checkbox that uses it changes too.</p>
<p>The choices in the builder above set these tokens for you. This is the full list, for when you want to <a href="#tokens">change a single one</a>.</p><p>Each name with <code>-foreground</code> is the text on the one before it. The states and see-through shades follow from the main colours, so you rarely set them. The standard look was inspired by <a href="https://reactnativereusables.com">React Native Reusables</a>.</p>TOKENS`

const repo = "https://github.com/cristiancibu/lightspeed"
const guide = `<h1>Good to know</h1><p class="lead">What Exact asks of an app that uses Lightspeed, and what isn't finished.</p>
<h2 id="status">Status</h2><p>Everything here is experimental. It is tested on the web, on an iPhone, on macOS and on an Android emulator, but no app has shipped with it. Exact is at version 0.1.0 and still changes.</p>
<h2 id="state">State stays with you</h2><p>Controls don't keep their own value. Give them your state with <code>bind</code>, which reads it and writes it.</p>${code(`Input(bind=draft.email, label="Email", kind=InputKind.Email)`)}
<h2 id="titles">Page titles on iOS</h2><p>On iOS a route's <code>header</code> is its navigation bar. Name the route's scroller with <code>navigationScroll</code>, or a large title is drawn over the next page during a swipe back. Start the scroller at the top of the screen, and put top padding on the <code>header</code>.</p>${code(`column(navigationScroll="page", position="absolute", inset=0):
  header:
    text("Notes", role="heading", aria-level=1)
  scroll(id="page", flex=1, min-height=0):
    column(min-height="100%"):
      Text(value="Your notes")`)}
<h2 id="edges">Soft edges under the bars</h2><p>On iOS, content that scrolls under a bar can blur little by little or end at a line. Exact has both. Set <code>-exact-scroll-edge-effect-style</code> on the scroller, with the edges and then <code>soft</code>, <code>hard</code> or <code>automatic</code>.</p>${code(`scroll(id="page", flex=1, min-height=0, -exact-scroll-edge-effect-style="top bottom soft"):`)}
<h2 id="keyboard">The keyboard</h2><p>By default the page ends where the keyboard begins, so a plain strip shows behind the glass keys of iOS. With <code>interactive-widget="resizes-visual"</code> on the root, the page goes on behind them and the scroller makes room for the last field. Write the value out: Exact doesn't follow one that is worked out.</p><p><code>keyboardDismissMode="interactive"</code> lets people drag the keys away. For a tap beside the field, put a button under the content that calls <code>blur()</code>. Browsers do that by themselves, so leave the button out on the web.</p>${code(`main(viewport-fit="cover", interactive-widget="resizes-visual", width="100%", height="100%"):
  outlet`)}${code(`scroll(id="page", flex=1, min-height=0, keyboardDismissMode="interactive"):
  column(min-height="100%", position="relative", z-index=0):
    if touch:
      button(
        press=hush, aria-hidden=true, tabindex=-1, aria-label="Put the keyboard away",
        appearance="none", position="absolute", inset=0, z-index=-1, border-width=0, background-color="ui.clear")
    Input(bind=name, label="Name")`)}<p>A bar at the bottom, such as a message box, then needs <code>padding-bottom="var(--exact-keyboard-inset-bottom, 0px)"</code> to stay above the keys. Toast does this by itself. The <a href="${repo}/blob/main/apps/showcase/parts.contract">Showcase</a> has all of it in one place.</p>
<h2 id="lines">Last words of a text</h2><p>Lightspeed's texts keep their last two or three words together, so that no line has one word alone. For a sentence that you draw with <code>text</code>, <code>tidy</code> does the same.</p>${code(`use { tidy } from "@lightspeed/ui"

text(tidy("Yes, 14 days, and you don't need a card."))`)}<p>The spaces between those words are non-breaking ones, in texts of 18 characters or more. A test that compares such a text writes them as <code>\\u00A0</code>: <code>"Enter your email\\u00A0address."</code></p>
<h2 id="haptics">Haptics</h2><p>Controls that change a value vibrate lightly on iPhones, on Android and in browsers that can. Exact plays it, and the person's own phone settings still decide. A Button stays still unless you give it a <a href="${href("components/button")}">feedback</a>. To turn them all off, or to follow a setting in your app, provide <code>haptics</code> in the app's root.</p>${code(`component App:
  provide:
    haptics = false`)}<p>For your own controls, call Exact's <code>haptic("selection")</code> or <code>haptic("success")</code> in an action. If your app has an <code>app</code> line with <code>uses [...]</code>, <code>haptics</code> must be in that list.</p>
<h2 id="iphone">On your own iPhone</h2><p><code>exact build ios</code> puts your app into a host that is built beforehand. In early versions of Exact 0.1.0 that host has no menus, dialogs or fading: menus lie open on the page, and what should be hidden shows. The simulator is fine. If you see this, update Exact and build the host again.</p>
<h2 id="timers">Timers</h2><p>A <code>task</code> must be in the app's root, not in a route's screen. That goes for Toast, for the countdown of the verify email form, and for anything that sets <code>busy</code> back after a while.</p>
<h2 id="testing">Testing</h2><p>Give a component a <code>testId</code> to find it with <code>exact test</code>. Rows and options add their own id to it, such as <code>notes-trip</code>. Exact's Chrome runner can't use a picker or a slider yet, or read names, focus or <code>disabled</code>. Plain <code>exact test</code> can.</p>
<h2 id="android">Android</h2><p>List Android in your app's <code>app.json</code> with <code>"host": { "android": {} }</code>, then run <code>bun run lightspeed sync</code>. Exact has no slider on Android and compiles one source for every platform, so for such an app <code>sync</code> puts in a Slider that Lightspeed draws, with a − and a + button beside it. The app gets it on every platform.</p><p>Android draws text fields over everything else. The panels of Color Picker and Icon Picker open in the page there. Popover, Hover Card, Tooltip, Context Menu and User Menu still float, so keep text fields out from under them. Android sends no key presses or hover, and plays no keyframe animations.</p><p>Linux and Windows are <a href="${href("installation")}#soon">on the way</a>.</p>
<h2 id="check">Check, then run</h2><p><code>exact check</code> doesn't find everything. An app can pass it on macOS and then refuse to start, so also run it on each platform.</p>
<h2 id="from">Coming from React Native Reusables</h2><p>Lightspeed has the same components, account blocks, look and theme names, written for Exact. Dropdown Menu is <code>Menu</code> here, and a component's parts are props or records, not components of their own.</p>`

const contributing = `<h1>Contributing</h1><p class="lead">Lightspeed is open source, and help is welcome: a bug report, a clearer sentence, a fix or a whole component.</p>
<h2 id="ways">Ways to help</h2><ul><li><strong>Report a bug.</strong> <a href="${repo}/issues/new">Open an issue</a> with the platform, what you did, what you expected and what happened. A few lines of Contract that show it help most.</li><li><strong>Suggest something.</strong> See if it is on the <a href="${href("roadmap")}">Roadmap</a>. Open an issue before you build a new component or change how one looks, so that no work is wasted.</li><li><strong>Improve the docs.</strong> Every page here comes from the repository. Small fixes can go straight to a pull request.</li><li><strong>Try it on a real device.</strong> It is tested on an iPhone and its simulator.</li></ul><p>Found a security problem? <a href="${repo}/security/advisories/new">Report it in private</a>, please. Our <a href="${repo}/blob/main/CODE_OF_CONDUCT.md">code of conduct</a> is short.</p>
<h2 id="setup">Set it up</h2><p>You need <a href="https://bun.sh">Bun</a>, and <a href="https://github.com/expo/exact">Exact</a> built from source. Checking for iOS and macOS needs a Mac. Fork the repository, then:</p>${code(`git clone https://github.com/YOUR-NAME/lightspeed.git
cd lightspeed
bun install
export EXACT_ROOT=/path/to/exact
bun run check`, true)}<p>If <code>bun run check</code> passes before you change anything, you are ready.</p>
<h2 id="where">Where things are</h2><div class="wide"><table><thead><tr><th scope="col">Folder</th><th scope="col">What it holds</th></tr></thead><tbody><tr><th scope="row"><code>packages/ui</code></th><td>The library. Tokens are in <code>ui.forma</code>, and the theme generator is in <code>theme/</code>.</td></tr><tr><th scope="row"><code>apps/gallery</code></th><td>An app that shows every component, and the tests.</td></tr><tr><th scope="row"><code>apps/showcase</code></th><td>Whole screens, as in real apps. The home page runs them.</td></tr><tr><th scope="row"><code>docs</code></th><td>This site. The example on each page is in <code>content.ts</code>, and is also the live demo.</td></tr></tbody></table></div>
<h2 id="component">Add or change a component</h2><ol><li>Write it in <code>packages/ui/components</code>, and export it from <code>index.contract</code>.</li><li>Show it in <code>apps/gallery/app.contract</code>, and add a test beside it.</li><li>Give it a page in <code>docs/content.ts</code>: one sentence on what it is, one on where it fits, and an example.</li><li>Say in <code>docs/prompts.ts</code> what to ask an agent for with it, and run <code>bun run agents</code>, which writes the files that agents read.</li><li>Add a line to <code>CHANGELOG.md</code>.</li></ol>
<h2 id="rules">What every component follows</h2><ul><li>It works everywhere <code>bun run check</code> looks, in light and dark.</li><li>Colours, corners and spacing are tokens, so that themes reach them.</li><li>It uses the platform's own control where there is a good one.</li><li>It has a name for screen readers, and works with a keyboard on the web.</li><li>It is written for Exact alone, with no React Native code.</li></ul><p>Exact's compiler has rules of its own. <a href="${repo}/blob/main/CONTRIBUTING.md">CONTRIBUTING.md</a> lists the ones we ran into, and saves you finding them again.</p>
<h2 id="send">Before you send it</h2>${code(`bun run check        # every platform we support, and the tests
bun run docs:check   # every example in the docs
bun run docs:build   # this site
bun run docs:serve   # shows it on your computer`, true)}<p>Then open a pull request. Say what changed and why, and add a picture if it changes how something looks. Keep it to one subject: small ones are read sooner.</p>
<h2 id="agents">Working with an agent</h2><p>That is welcome too. Point it at <code>CONTRIBUTING.md</code> and <code>packages/ui/AGENTS.md</code> first, and read and run what it wrote before you send it.</p>
<h2 id="support">Another way to help</h2><p>You can also <a href="https://ko-fi.com/cristiancibu">support the project on Ko-fi</a>. Contributions are under the <a href="${repo}/blob/main/LICENSE">MIT licence</a>, like the rest of the code.</p>`

// Everything is built in a folder of its own first, so a failed build leaves the last site alone.
const work = mkdtempSync(join(tmpdir(), "lightspeed-site-"))
process.on("exit", () => rmSync(work, { recursive: true, force: true }))
const out = join(work, "site")
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(out, path)), { recursive: true })
  writeFileSync(join(out, path), text)
}
const tokens = [...(await Bun.file(join(root, "packages/ui/ui.forma")).text()).matchAll(/^  (ui\.\S+) = (light-dark\((\S+), (\S+)\)|\S+)/gm)]
  .filter(t => !t[1].includes("google"))
const swatch = (c: string) => `<span class="swatch" style="background:${c}"></span><code>${c}</code>`
const tokenTable = `<div class="wide" tabindex="0" role="region" aria-label="Tokens"><table><thead data-pagefind-ignore><tr><th scope="col">Name</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>${tokens
  .map(t => `<tr><th scope="row"><code>${t[1]}</code></th>${t[3] ? `<td>${swatch(t[3])}</td><td>${swatch(t[4])}</td>` : `<td colspan="2"><code>${t[2]}</code></td>`}</tr>`).join("")}</tbody></table></div>`

write("index.html", frame("", "Lightspeed", "Components, blocks and themes for apps made with Exact, Expo's new framework.", home, "home"))
write("installation.html", frame("installation", "Installation", "How to add Lightspeed to an Exact app.", installation))
write("ai.html", frame("ai", "Work with AI", "Connect your coding agent to Lightspeed, and prompts to copy.", ai))
write("releases.html", frame("releases", "Releases", "How Lightspeed's versions work, and what changed in each.", releases(code, prose)))
write("roadmap.html", frame("roadmap", "Roadmap", "What Lightspeed has, what comes next, and what comes after.", roadmap({ href, repo, discord })))
write("roadmap.md", roadmapText())
write("installation.md", installationText)
write("releases.md", await Bun.file(join(root, "CHANGELOG.md")).text().then(t => `${t}\n## Install the newest version\n\n\`\`\`sh\n${add}\n\`\`\`\n`))
write("customization.html", frame("customization", "Customization", "Build your own theme on real components, then copy it into your app.", customization.replace("TOKENS", tokenTable)))
write("guide.html", frame("guide", "Good to know", "What Exact asks of an app that uses Lightspeed.", guide))
write("contributing.html", frame("contributing", "Contributing", "How to report a bug, set up the project and send a change to Lightspeed.", contributing))
for (const p of components) write(`components/${p.slug}.html`, frame(`components/${p.slug}`, p.title, told(p), pageOf(p)))
for (const p of blocks) write(`blocks/${p.slug}.html`, frame(`blocks/${p.slug}`, p.title, told(p), pageOf(p)))
write("404.html", frame("404", "Not found", "There is no page here.", `<h1>Not found</h1><p class="lead">There is no page here.</p>`))
write(".nojekyll", "")
// The same pages for agents: plain text beside each page, one list of them, and one file with it all.
for (const [folder, list] of [["components", components], ["blocks", blocks]] as const) for (const p of list) write(`${folder}/${p.slug}.md`, pageText(p))
write("llms-full.txt", everything())
write("llms.txt", `# Lightspeed

> The UI system made for Exact, Expo's framework: components, blocks and themes, with the look of React Native Reusables and the theme names of shadcn/ui.

- [Everything in one file](${site}/llms-full.txt): rules, theming, and every component with an example and its props
- [Installation](${site}/installation.md): Exact and Lightspeed, for a new app or one you have
- [Releases](${site}/releases.md): what changed in each version
- [Roadmap](${site}/roadmap.md): what comes next, and what doesn't exist yet

In an app that has Lightspeed, read node_modules/@lightspeed/ui/AGENTS.md instead: it is short, and fits the version of the app.

${([["Components", "components", components], ["Blocks", "blocks", blocks]] as const).map(([title, folder, list]) => `## ${title}\n\n${list.map(p => `- [${p.title}](${site}/${folder}/${p.slug}.md): ${p.summary}`).join("\n")}`).join("\n\n")}
`)
for (const name of ["logo-black", "logo-white", "bolt-black", "bolt-white"]) cpSync(join(root, `assets/lightspeed-${name}.svg`), join(out, `assets/lightspeed-${name}.svg`))
cpSync(join(import.meta.dir, "style.css"), join(out, "style.css"))
cpSync(join(import.meta.dir, "phone.webp"), join(out, "assets/phone.webp"))
for (const file of ["hand.bin", "hand.webp"]) cpSync(join(import.meta.dir, file), join(out, "assets", file))
cpSync(join(import.meta.dir, "fonts"), join(out, "assets/fonts"), { recursive: true, filter: file => !/\/(demo|small)$/.test(file) })
// The fonts are in a stylesheet, which a browser waits for before it draws. Fetched on their own they come a moment
// after the text, which then changes size. These hold the common characters. Another one fetches the whole font.
const common = "U+0020-007E,U+00A0,U+00A9,U+00AB,U+00B0,U+00B7,U+00BB,U+00D7,U+2013,U+2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2190-2193,U+2318"
const faces = await Promise.all(([["Inter", "Regular", 400], ["Inter", "Medium", 500], ["Inter", "SemiBold", 600], ["Inter", "ExtraBold", 800], ["JetBrains Mono", "Regular", 400], ["JetBrains Mono", "Medium", 500]] as const).map(async ([family, cut, weight]) => {
  const file = `${family.replace(" ", "")}-${cut}.woff2`
  const face = (src: string, rest: string) => `@font-face{font-family:"${family}";font-weight:${weight};src:url("${src}") format("woff2");${rest}}`
  const small = Buffer.from(await Bun.file(join(import.meta.dir, "fonts/small", file)).arrayBuffer()).toString("base64")
  // The last face that has a character wins. Only the demos use ExtraBold, and they bring the whole one.
  return `${cut === "ExtraBold" ? "" : `${face(`assets/fonts/${file}`, "font-display:swap")}\n`}${face(`data:font/woff2;base64,${small}`, `font-display:block;unicode-range:${common}`)}`
}))
write("fonts.css", `${faces.join("\n")}\n`)
const client = await Bun.build({ entrypoints: [join(import.meta.dir, "site.ts")], minify: true })
write("site.js", await client.outputs[0].text())

// The demos, with the site's folder in their routes: Exact has no setting for one.
await Bun.$`${join(root, "scripts/sync.sh")}`.quiet()
const place = `${base}/demo`
mkdirSync(join(root, "docs/.cache"), { recursive: true })
const exactAt = Bun.which("exact")
const exactIs = exactAt ? `${exactAt} ${Bun.file(exactAt).size} ${Bun.file(exactAt).lastModified} ${process.env.EXACT_ROOT}` : ""
/** Builds an Exact app from its source. `prepare` can change its copy of the library first. */
const make = async (name: string, source: string, prepare = async (_library: string) => {}, more = "") => {
  const app = join(work, `${name}-app`)
  mkdirSync(app)
  cpSync(join(import.meta.dir, "fonts/demo"), join(app, "assets"), { recursive: true }) // Exact takes only TTF, and compresses it.
  for (const part of ["app.json", "package.json", "node_modules"]) cpSync(join(root, "apps/gallery", part), join(app, part), { recursive: true })
  // What an app remembers is kept under its id.
  const about = join(app, "app.json")
  writeFileSync(about, (await Bun.file(about).text()).replace("dev.lightspeed.gallery", `dev.lightspeed.${name}`))
  // The other files of an app that has more than one.
  if (more) for (const file of ["*.contract", "assets/*.jpg"].flatMap(files => [...new Bun.Glob(files).scanSync(more)])) if (!file.endsWith(".test.contract")) cpSync(join(more, file), join(app, file))
  await prepare(join(app, "node_modules/@lightspeed/ui"))
  writeFileSync(join(app, "app.contract"), source)
  // An app that hasn't changed since the last time isn't built again.
  const sum = new Bun.CryptoHasher("sha256").update(exactIs)
  for (const file of [...new Bun.Glob("**/*").scanSync(app)].sort()) sum.update(file).update(await Bun.file(join(app, file)).arrayBuffer())
  const kept = join(root, "docs/.cache", `${name}-${sum.digest("hex").slice(0, 16)}`)
  if (existsSync(kept)) return kept
  const built = await Bun.$`exact build web --release --out ${join(work, name)}`.cwd(app).quiet().nothrow()
  if (built.exitCode) throw new Error(`The ${name} app didn't build:\n${built.stdout}${built.stderr}`)
  for (const old of new Bun.Glob(`${name}-*`).scanSync({ cwd: join(root, "docs/.cache"), onlyFiles: false })) rmSync(join(root, "docs/.cache", old), { recursive: true })
  cpSync(join(work, name), kept, { recursive: true })
  return kept
}
let found: ReturnType<typeof marked>["found"] = []
const themed = async (library: string) => {
  const forma = join(library, "ui.forma")
  const theme = marked(await Bun.file(forma).text())
  found = theme.found
  writeFileSync(forma, theme.text)
}
const [builder, looked, showcase, maker, menus] = await Promise.all([
  make("builder", builderApp(), themed),
  make("slides", demoApp(place, slides), themed),
  make("showcase", (await Bun.file(join(root, "apps/showcase/app.contract")).text()).replace(/^(    \w+|  home) "\/([\w-]*)" render/gm, (_, name: string, path: string) => `${name} "${place}/app-${path || "index"}" render`).replace(/href="\/([\w-]+)"/g, `href="${place}/app-$1"`), undefined, join(root, "apps/showcase")),
  make("tabmaker", tabMaker()),
  make("menumaker", menuMaker()),
])
// Four at a time, so that the computer stays usable.
const shares = demoGroups(10).map((pages, i) => ({ pages, i }))
const demos: string[] = []
await Promise.all(Array.from({ length: 4 }, async () => { for (let g; (g = shares.shift()); ) demos[g.i] = await make(`demos${g.i}`, demoApp(place, g.pages)) }))
for (const app of [...demos, showcase]) cpSync(join(app, place), join(out, "demo"), { recursive: true })
for (const { slug } of slides) {
  mkdirSync(join(out, "demo", slug), { recursive: true })
  writeFileSync(join(out, "demo", slug, "index.html"), unmark(await Bun.file(join(looked, place, slug, "index.html")).text(), found))
}
// A field of dots behind each demo.
const ground = "<style>body{background:radial-gradient(closest-side,light-dark(#fff,#0a0a0a) 72%,transparent) 50% 50%/min(100%,680px) 100% no-repeat,radial-gradient(light-dark(#d4d4d4,#333) 1px,transparent 1px) 50% 50%/20px 20px light-dark(#fff,#0a0a0a)!important}</style>"
// Exact writes the address of a font from the top of the server, without the site's folder.
for (const app of demos) cpSync(join(app, "assets"), join(out, "demo/assets"), { recursive: true })
for (const app of [builder, looked, showcase, maker, menus]) cpSync(join(app, "assets"), join(out, "demo/assets"), { recursive: true })
const sheet = `<link rel="stylesheet" href="${href("fonts.css")}">`
const fonts = (html: string) => html.replace(/(["(])\/assets\//g, `$1${place}/assets/`)
for (const file of new Bun.Glob("**/*.html").scanSync(join(out, "demo"))) {
  const page = join(out, "demo", file)
  writeFileSync(page, fonts(await Bun.file(page).text()).replace("</head>", `${sheet}${file.startsWith("app-") ? "" : ground}</head>`))
}
// `/demo/button` is served from button.html without a slash at the end, which the app's router needs.
for (const name of readdirSync(join(out, "demo"))) {
  const page = join(out, "demo", name, "index.html")
  if (existsSync(page)) {
    renameSync(page, join(out, "demo", `${name}.html`))
    rmSync(join(out, "demo", name), { recursive: true })
  }
}
for (const [name, app] of [["tab-maker", maker], ["menu-maker", menus]]) writeFileSync(join(out, `demo/${name}.html`), fonts(await Bun.file(join(app, "index.html")).text()).replace("</head>", `${sheet}</head>`))
writeFileSync(join(out, "demo/builder.html"), fonts(unmark(await Bun.file(join(builder, "index.html")).text(), found)).replace("</head>", `${sheet}</head>`))
await drawCards(out, cards)
// Discord and others keep a picture by its address. This one changes with the picture, so they fetch the new one.
for (const { path } of cards) {
  const file = join(out, `${path || "index"}.html`)
  const sum = new Bun.CryptoHasher("sha256").update(await Bun.file(join(out, cardOf(path))).arrayBuffer()).digest("hex").slice(0, 8)
  const [html, address] = [await Bun.file(file).text(), `${site}/${cardOf(path)}"`]
  if (!html.includes(address)) throw new Error(`${file} doesn't name its link picture.`)
  writeFileSync(file, html.replaceAll(address, `${address.slice(0, -1)}?v=${sum}"`))
}
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${cards.map(c => `<url><loc>${site}/${c.path}</loc></url>`).join("\n")}\n</urlset>\n`)
// The search index. Pagefind also writes ready-made interfaces, which the site doesn't use.
const { index: search } = await createIndex({})
if (!search) throw new Error("The search index didn't start.")
const added = await search.addDirectory({ path: out, glob: "{*,components/*,blocks/*}.html" })
const saved = await search.writeFiles({ outputPath: join(out, "pagefind") })
await close()
const problems = [...added.errors, ...saved.errors]
if (problems.length) throw new Error(`The search index failed: ${problems.join(", ")}`)
for (const name of readdirSync(join(out, "pagefind"))) if (/-(ui|highlight)\./.test(name)) rmSync(join(out, "pagefind", name))

// So must the ones on the cards of the examples.
for (const [, slug, group] of (await Bun.file(join(root, "apps/showcase/examples.contract")).text()).matchAll(/Part\(slug="([\w-]+)", group="(\w+)"/g))
  if (!existsSync(join(out, group, `${slug}.html`))) throw new Error(`An example names ${group}/${slug}, which has no page.`)
// Every link inside the site must lead somewhere.
const pages = [...new Bun.Glob("**/*.html").scanSync(out)].filter(f => !f.startsWith("demo/"))
for (const page of pages)
  for (const [, link] of (await Bun.file(join(out, page)).text()).matchAll(/(?:href|(?:data-)?src|srcset)="(\/[^"#]*)/g)) {
    const file = link.slice(base.length + 1)
    if (!link.startsWith(`${base}/`) || !(file === "" || existsSync(join(out, file)) || existsSync(join(out, `${file}.html`)))) throw new Error(`${page} links to ${link}, which isn't there.`)
  }
for (const [, font] of (await Bun.file(join(out, "demo/button.html")).text()).matchAll(/url\("([^"]+\.woff2)"\)/g))
  if (!font.startsWith(`${base}/`) || !existsSync(join(out, font.slice(base.length + 1)))) throw new Error(`The demos link to ${font}, which isn't there.`)
rmSync(dist, { recursive: true, force: true })
cpSync(out, dist, { recursive: true })
console.log(`Built ${pages.length} pages into docs/dist, for ${base || "/"}.`)
