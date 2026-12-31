# Install Exact and Lightspeed

Lightspeed is the UI system for apps made with Exact, Expo's framework. This page is for coding agents.

## 1. Exact

Run `exact --version`. If it works, go to the next step. If not, ask before you install anything. It needs Git, Rust (https://rustup.rs) and Bun (https://bun.sh), builds from source and takes several minutes:

```sh
git clone https://github.com/expo/exact.git
cd exact
bun install --frozen-lockfile
cargo install --locked --path cli
exact setup
```

Keep the clone: `exact` uses it. iOS and macOS also need a Mac with Xcode. For iOS, the newest Exact needs Xcode 27.1 or later. More: https://exact.expo.dev/docs/start.md

## 2. A new app

```sh
mkdir my-app && cd my-app
bun add https://github.com/cristiancibu/lightspeed/releases/download/v0.2.0/lightspeed-ui-0.2.0.tgz
bun run lightspeed new
```

This makes app.json, app.contract, a test, AGENTS.md and .mcp.json. Give the app its own name and id in app.json.

## Add it to an app

In the folder with app.contract:

```sh
bun add https://github.com/cristiancibu/lightspeed/releases/download/v0.2.0/lightspeed-ui-0.2.0.tgz
bun run lightspeed setup
```

`setup` adds `lightspeed sync` to the postinstall script, a few lines to AGENTS.md and CLAUDE.md, and two servers to .mcp.json. Add --cursor, --vscode or --codex for those, or --no-agents to leave them all out. It keeps what is in those files.

## Then

1. Read node_modules/@lightspeed/ui/AGENTS.md. It is short: the rules, and a list of the components.
2. Before you use a component, read its own file: node_modules/@lightspeed/ui/agents/<name>.md.
3. Run `exact check web`, `exact check ios`, `exact check macos` and `exact test`. `exact dev web` opens the app.

Android: add `"android": {}` to `host` in app.json, then run `bun run lightspeed sync`.
