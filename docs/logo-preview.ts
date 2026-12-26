// A page for looking at the logo's entrances, large and slowly. serve.ts shows it at /lightspeed/logo. It is never published.
import { length, player, type Kind } from "./logo.ts"

const file = "assets/lightspeed-logo-black.svg"
const all = await Promise.all([...document.querySelectorAll<HTMLElement>(".logo")].map(async logo => ({ kind: logo.dataset.kind as Kind, player: await player(logo, file) })))
let speed = 1
const play = (kind: Kind) => all.filter(l => l.kind === kind).map(l => l.player?.play(kind, speed))
for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-play]")) button.onclick = () => play(button.dataset.play as Kind)
for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-speed]")) button.onclick = () => {
  speed = Number(button.dataset.speed)
  for (const b of document.querySelectorAll("button[data-speed]")) b.setAttribute("aria-pressed", String(b === button))
}
for (const range of document.querySelectorAll<HTMLInputElement>("input")) range.oninput = () => {
  const kind = range.dataset.kind as Kind
  for (const l of all) if (l.kind === kind) l.player?.draw(kind, (Number(range.value) / 1000) * length[kind])
}
Object.assign(window, { all, play })
play("bullet")
setTimeout(() => play("line"), 2000)
