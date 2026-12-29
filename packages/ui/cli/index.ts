#!/usr/bin/env bun
// The command that comes with Lightspeed. In an app: `bun run lightspeed <command>`.
import { join } from "node:path"
import { run as theme } from "../theme/cli.ts"
import { agents, fresh, setup, sync } from "./app.ts"
import { serve } from "./mcp.ts"

const usage = `Usage: bun run lightspeed <command>

  new       make a small app in this folder, ready to run
  setup     get an app that you have ready: its theme, Android, and your coding agent
            --cursor, --vscode, --codex: also for these   --no-agents: leave agents out
  sync      fit the installed copy to the app again. Runs after each install.
  theme     change the look. \`theme --help\` lists the choices.
  agents    connect your coding agent, or bring its files up to date
  mcp       the server that a coding agent asks about Lightspeed
  version   print the version

https://cristiancibu.github.io/lightspeed`

const [command = "help", ...args] = process.argv.slice(2)
const folder = args.find(arg => !arg.startsWith("-"))
try {
  if (command === "new") fresh(folder, args)
  else if (command === "setup") setup(folder, args)
  else if (command === "sync") sync(folder)
  else if (command === "agents") agents(folder, args)
  else if (command === "theme") theme(args)
  else if (command === "mcp") await serve()
  else if (/^(version|--version|-v)$/.test(command)) {
    const { version, exact } = await Bun.file(join(import.meta.dir, "../package.json")).json()
    console.log(`Lightspeed ${version}, tested with Exact ${exact.version} (${exact.commit})`)
  }
  else if (/^(help|--help|-h)$/.test(command)) console.log(usage)
  else throw new Error(`There is no command "${command}".\n\n${usage}`)
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
