# Changelog

What changed in Lightspeed, newest first. [How versions work](https://cristiancibu.github.io/lightspeed/releases).

## 0.2.0

If your app has an `app` line with `uses [...]`, add `haptics` to that list: `app App uses [haptics, timers]`. Exact asks for it because the controls can vibrate now. An app without such a line needs no change.

### Added

- Haptics on iPhones, on Android and in browsers that can vibrate. Slider and the strips of ColorPicker tick as they move. Checkbox, RadioGroup, Switch, Toggle, ToggleGroup, Tabs, Select, Calendar and IconPicker give a light tick when you choose.
- Tabs have icons: `TabOption(value="crew", label="Crew", icon=some(IconName.Users))`. The highlight slides to the tab you choose.
- `motion` on Tabs moves the content too: `TabMotion.Slide`, `Fade`, `Rise` or `Zoom`, and `Custom` for one of your own. Nothing moves on Android yet, or for people who ask for less motion.
- Toast says what it is about with `variant`: `Success`, `Info`, `Warning`, `Destructive`, or `Loading` with a turning mark. It can have a second line (`detail`), a button (`actionLabel` and `action`), content of your own, another time (`lasts`) and a place at the top (`place`). It stays above the keyboard.
- `busy` and `busyLabel` on Button, for a turning mark and words such as "Saving…" while your server answers. The account blocks use it: "Registering…", "Signing in…" and so on.
- 13 icons: Fuel, Droplet, Truck, Gauge, Clock, Bell, Pause, Play, TrendingUp, Users, CreditCard, Trash and Share.
- Menus have everything a desktop app needs: icons, shortcuts such as ⌘R that work while the menu is closed, ticks, lines, titled sections, disabled rows, and a menu inside a menu. This goes for Menu, Menubar and ContextMenu.
- `MenubarMenu`, for the menus of a Menubar: an open one gives way to the next as the pointer or the arrow keys move along the bar. A `Menu` in a Menubar still works as before.
- [Create your menubar](https://cristiancibu.github.io/lightspeed/components/menubar#create) on the page of Menubar.
- `maxRows` on Textarea, to grow with the text, and `resizable`, to let people drag it taller in a browser.
- The colour `ui.info`, for news that is neither good nor bad.
- A gas station in the Showcase, with pumps, tanks and prices that run as you watch.
- [Create your tabs](https://cristiancibu.github.io/lightspeed/components/tabs#create) on the page of Tabs: put them together, choose a motion, and copy the code or a prompt for your agent.
- A [roadmap](https://cristiancibu.github.io/lightspeed/roadmap): what comes next, and how far Linux and Windows are.
- Two prompts on the installation page: one for an app that is ready to start, and one that is written around your idea.
- `feedback` on Button and IconButton, for a button that should be felt: `Button(label="Pay", feedback=Haptic.Success)`.
- One setting for the whole app: `haptics = false` under `provide:` in its root turns them all off.

### Fixed

- In the Gallery and the Showcase on iOS, the page goes on behind the keyboard, and a tap beside a field or a drag puts the keyboard away. "Good to know" says how to do this in your app.
- On iOS, the options of a ToggleGroup and a Toggle with a border looked pressed when they were off.

### Changed

- In a browser, a Textarea can no longer be dragged to another size, unless you say `resizable`.
- Screen readers now call a `Checkbox` a checkbox, and the options of a `RadioGroup` radio buttons. Before, they were toggle buttons.
- On the web, Tab goes to a `RadioGroup` once, and arrow keys move the choice. Before, Tab stopped at each option.

## 0.1.0

The first version with a number. If you copied Lightspeed into your app before, see "Changed".

### Added

- 43 components and 7 blocks, for the web, iOS, macOS and Android.
- `bun add` installs Lightspeed from its release. You no longer clone the repository.
- A command in your app, `bun run lightspeed`: `new`, `setup`, `sync`, `theme`, `agents` and `version`.
- A server for coding agents (MCP) that comes with the package. It finds components, gives their props and examples, and tries themes. It works without the internet, and always knows the version your app has.
- A small file for each component, so an agent reads what it needs and not the whole guide.
- Prompts to copy: one for each component and block, some for whole tasks, and one for what you made in the theme builder.
- `tidy`, which keeps the last words of a sentence together.

### Changed

- The theme command runs in your app: `bun run lightspeed theme`. From a clone, `bun run theme ../my-app` still works.
- `AGENTS.md` in the package is short now, and lists the files with the rest.

## Install the newest version

```sh
bun add https://github.com/cristiancibu/lightspeed/releases/download/v0.2.0/lightspeed-ui-0.2.0.tgz
```
