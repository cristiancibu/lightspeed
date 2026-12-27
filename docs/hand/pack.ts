// Puts what export.py wrote where the page takes it from: one file with what the hand's points mean, the points
// and the triangles (docs/hand.bin), and the skin as a smaller picture (docs/hand.webp, made by cwebp).
import { join } from "node:path"
const work = process.env.HAND_WORK!
const facts = new TextEncoder().encode(await Bun.file(join(work, "hand.json")).text())
const gap = (4 - (facts.length % 4)) % 4
const points = new Uint8Array(await Bun.file(join(work, "hand.bin")).arrayBuffer())
const out = new Uint8Array(4 + facts.length + gap + points.length)
new DataView(out.buffer).setUint32(0, facts.length, true)
out.set(facts, 4)
out.set(points, 4 + facts.length + gap)
await Bun.write(join(import.meta.dir, "../hand.bin"), out)
const made = Bun.spawnSync(["cwebp", "-quiet", "-q", "88", join(work, "skin.png"), "-o", join(import.meta.dir, "../hand.webp")])
if (made.exitCode) throw new Error("cwebp failed: " + made.stderr.toString())
console.log(`hand.bin ${out.length} bytes, hand.webp ${Bun.file(join(import.meta.dir, "../hand.webp")).size} bytes`)
