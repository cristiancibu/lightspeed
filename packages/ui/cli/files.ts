import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

/** Writes a file as a new one. A package manager may share an installed file with its cache and with other apps, so it is
 *  never written into: the new file takes its place in this app alone. */
export function replace(file: string, text: string | Uint8Array) {
  mkdirSync(dirname(file), { recursive: true })
  const next = `${file}.${process.pid}.new`
  writeFileSync(next, text)
  renameSync(next, file)
}
export const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : "")
