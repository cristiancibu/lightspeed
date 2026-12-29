// A Chrome without a window, for the pictures of the docs and the README.
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const chrome = process.env.CHROME ?? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync)
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

export type Tab = {
  send(method: string, params?: object): Promise<any>
  /** Opens a page and waits until it has loaded. */
  go(url: string): Promise<void>
  /** Runs code in the page and gives its answer, or the text of its error. */
  run(expression: string): Promise<any>
  close(): void
}
/** Starts Chrome, hands it to `work`, and leaves nothing of it behind. */
export async function withChrome(work: (open: () => Promise<Tab>) => Promise<void>) {
  if (!chrome) throw new Error("The pictures need Chrome. Set CHROME to its path.")
  const profile = mkdtempSync(join(tmpdir(), "lightspeed-chrome-"))
  const browser = Bun.spawn([chrome, "--headless=new", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank"], { stdout: "ignore", stderr: "ignore" })
  try {
    const file = join(profile, "DevToolsActivePort")
    let port = ""
    for (let i = 0; i < 100 && !port; i++) {
      await wait(100)
      if (existsSync(file)) port = readFileSync(file, "utf8").split("\n")[0]
    }
    if (!port) throw new Error("Chrome didn't start, so there are no pictures.")
    await work(async () => {
      const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json()
      const socket = new WebSocket(tab.webSocketDebuggerUrl)
      await new Promise(r => (socket.onopen = r))
      let last = 0
      const waiting = new Map<number, (answer: any) => void>()
      const events = new Map<string, () => void>()
      socket.onmessage = event => {
        const message = JSON.parse(String(event.data))
        if (message.id) waiting.get(message.id)?.(message.result ?? {})
        else events.get(message.method)?.()
      }
      const send = (method: string, params = {}) => new Promise<any>(done => {
        waiting.set(++last, done)
        socket.send(JSON.stringify({ id: last, method, params }))
      })
      await send("Page.enable")
      // A tab behind the others would otherwise not run its animations.
      await send("Emulation.setFocusEmulationEnabled", { enabled: true })
      return {
        send,
        async go(url) {
          const loaded = new Promise<void>(r => events.set("Page.loadEventFired", r))
          await send("Page.navigate", { url })
          await loaded
        },
        async run(expression) {
          const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })
          return exceptionDetails?.exception?.description ?? result?.value
        },
        close: () => socket.close(),
      }
    })
  } finally {
    browser.kill()
    await browser.exited
    rmSync(profile, { recursive: true, force: true })
  }
}
