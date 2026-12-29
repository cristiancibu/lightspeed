<a href="https://cristiancibu.github.io/lightspeed/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/banner-still.webp">
    <img src="assets/banner.webp" width="100%" alt="Lightspeed: the UI system made for Exact">
  </picture>
</a>

<p align="center">
  <br>
  Buttons, forms, menus and whole screens for apps made with <a href="https://github.com/expo/exact">Exact</a>, Expo's new framework.<br>
  Yours to theme, ready for your coding agent, and at home on each platform.
</p>

<p align="center">
  <a href="https://cristiancibu.github.io/lightspeed/installation"><b>Get started</b></a> &nbsp;·&nbsp;
  <a href="https://cristiancibu.github.io/lightspeed/components/accordion"><b>Components</b></a> &nbsp;·&nbsp;
  <a href="https://cristiancibu.github.io/lightspeed/customization"><b>Theme builder</b></a> &nbsp;·&nbsp;
  <a href="https://cristiancibu.github.io/lightspeed/ai"><b>Work with AI</b></a> &nbsp;·&nbsp;
  <a href="https://discord.gg/wMwtY6nMa2"><b>Discord</b></a>
</p>

<p align="center">
  <a href="https://github.com/cristiancibu/lightspeed/releases"><img src="https://img.shields.io/github/v/release/cristiancibu/lightspeed?style=flat-square&label=release&labelColor=171717&color=404040" alt="The newest release"></a>
  <a href="https://github.com/cristiancibu/lightspeed/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/cristiancibu/lightspeed/check.yml?branch=main&style=flat-square&label=checks&labelColor=171717" alt="Whether the checks pass"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-404040?style=flat-square&labelColor=171717" alt="MIT licence"></a>
</p>

<br>

<a href="https://cristiancibu.github.io/lightspeed/#work">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/examples-dark.webp">
    <img src="assets/examples-light.webp" width="100%" alt="Small pieces of apps made with Lightspeed: an invitation, a train ticket, a label with its own colour and icon, a photo, an upload, a table of invoices, questions, sound settings and a list of stops">
  </picture>
</a>

<p align="center"><a href="https://cristiancibu.github.io/lightspeed/#work"><b>Try these examples live</b></a> &nbsp;·&nbsp; <a href="apps/showcase/examples.contract">Read their code</a></p>

## Why Lightspeed

- **Made for Exact.** It is written in Contract, like the rest of your app. There is no React Native code in it.
- **At home on each platform.** Exact takes your app to each one, and Lightspeed uses the platform's own switches, menus and alerts where they fit best.
- **Yours to theme.** One command sets the colour, corners and spacing, in light and dark. A shadcn/ui theme works as it is.
- **Ready for your agent.** Claude Code, Cursor, VS Code and Codex can look up every component, and each one has a prompt to copy.

> [!NOTE]
> Lightspeed is experimental, and Exact itself is at version 0.1.0. Lightspeed is tested on the web, an iPhone simulator, macOS and an
> Android emulator, but no app has shipped with it yet.

## Get started

**With your coding agent.** Paste this, with your idea in the first line:

```text
Make an app with Exact and Lightspeed: <your idea, and the platforms it runs on>.

Read https://cristiancibu.github.io/lightspeed/installation.md and follow it. It sets up Exact if this computer doesn't
have it, makes the app and adds Lightspeed. Ask me before you install anything on my computer.
```

**By hand.** With [Exact](https://exact.expo.dev/docs/start) and [Bun](https://bun.sh) installed, in an empty folder:

```sh
bun add https://github.com/cristiancibu/lightspeed/releases/download/v0.1.0/lightspeed-ui-0.1.0.tgz
bun run lightspeed new
exact dev web
```

In an app you have, run `bun run lightspeed setup` in place of `new`. Then use it:

```text
use { Button, Heading } from "@lightspeed/ui"

component App:
  state count = 0
  action add:
    count = count + 1
  view:
    main:
      Heading(value=`Presses: ${count}`)
      Button(label="Press me", press=add)
```

## What's in it

<table>
  <tr>
    <th align="left">Actions</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/components/button">Button</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/toggle">Toggle</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/toggle-group">Toggle&nbsp;Group</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/link">Link</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/menu">Dropdown&nbsp;Menu</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/context-menu">Context&nbsp;Menu</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/menubar">Menubar</a>
    </td>
  </tr>
  <tr>
    <th align="left">Forms</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/components/input">Input</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/textarea">Textarea</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/select">Select</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/checkbox">Checkbox</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/radio-group">Radio&nbsp;Group</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/switch">Switch</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/slider">Slider</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/calendar">Calendar</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/color-picker">Color&nbsp;Picker</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/icon-picker">Icon&nbsp;Picker</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/password-strength">Password&nbsp;Strength</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/form-field">Form&nbsp;Field</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/label">Label</a>
    </td>
  </tr>
  <tr>
    <th align="left">Panels and messages</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/components/dialog">Dialog</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/alert-dialog">Alert&nbsp;Dialog</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/popover">Popover</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/hover-card">Hover&nbsp;Card</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/tooltip">Tooltip</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/toast">Toast</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/alert">Alert</a>
    </td>
  </tr>
  <tr>
    <th align="left">Showing things</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/components/text">Text&nbsp;and&nbsp;Heading</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/icon">Icon</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/avatar">Avatar</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/badge">Badge</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/card">Card</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/list">List</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/table">Table</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/progress">Progress</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/spinner">Spinner</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/skeleton">Skeleton</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/empty-state">Empty&nbsp;State</a>
    </td>
  </tr>
  <tr>
    <th align="left">Layout</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/components/tabs">Tabs</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/accordion">Accordion</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/collapsible">Collapsible</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/separator">Separator</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/components/aspect-ratio">Aspect&nbsp;Ratio</a>
    </td>
  </tr>
  <tr>
    <th align="left">Blocks</th>
    <td>
      <a href="https://cristiancibu.github.io/lightspeed/blocks/sign-in-form">Sign&nbsp;in&nbsp;form</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/sign-up-form">Sign&nbsp;up&nbsp;form</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/verify-email-form">Verify&nbsp;email&nbsp;form</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/forgot-password-form">Forgot&nbsp;password&nbsp;form</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/reset-password-form">Reset&nbsp;password&nbsp;form</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/social-connections">Social&nbsp;connections</a>&nbsp;·
      <a href="https://cristiancibu.github.io/lightspeed/blocks/user-menu">User&nbsp;menu</a>
    </td>
  </tr>
</table>

The selection and the look follow [React Native Reusables](https://github.com/founded-labs/react-native-reusables). The
code is written for Exact.

## Make it yours

```sh
bun run lightspeed theme --accent "#2563eb" --radius large --density comfortable
```

Already have a [shadcn/ui](https://ui.shadcn.com) theme? Use it as it is, since the names are the same:

```sh
bun run lightspeed theme --from theme.css
```

Hover, focus and see-through shades follow from your choices, in light and dark. Try both in the
[theme builder](https://cristiancibu.github.io/lightspeed/customization), which writes the command for you.

## Made for agents

`new` and `setup` connect Claude Code, and with `--cursor`, `--vscode` or `--codex` those too. Your agent then has:

- **A short guide**, [AGENTS.md](packages/ui/AGENTS.md), and a small file for each component with an example and every prop. It reads what it needs, not everything.
- **A server (MCP)** that finds components, gives their props and tries themes. It runs on your computer and always knows the version your app has.
- **Prompts** for whole tasks, such as a new screen, a theme from your brand or a review of your UI. Each component's page has one to copy as well.

[Work with AI](https://cristiancibu.github.io/lightspeed/ai) has all of it.

## Platforms

| Web | iOS | macOS | Android | Linux and Windows |
| :-: | :-: | :-: | :-: | :-: |
| Tested | Tested on a simulator | Tested | Tested on an emulator | On the way |

Exact is growing onto Linux and Windows, and Lightspeed will follow as soon as it can. Our Discord,
[lightspeed/ui](https://discord.gg/wMwtY6nMa2), is where the news comes first, and a good place to talk about Exact,
Lightspeed and what you're making.

<details>
<summary><b>Set up Android</b></summary>
<br>

List Android in your app's `app.json`, then run `bun run lightspeed sync`:

```json
"host": { "android": {} }
```

Exact has no slider on Android, and it compiles one source for every platform. So for an app that lists Android,
`sync` puts in a `Slider` that Lightspeed draws. You drag it, or press the − and + buttons beside it, which is also how
a screen reader sets it. The app gets that slider on every platform it runs on.

The rest needs nothing from you. On Android, Lightspeed draws `Switch`, `Checkbox` and `RadioGroup`, `Select` and
`Menu` open their list in the middle of the screen, and alerts and dialogs are Android's own.

To see the gallery on an emulator or a phone, with the Android SDK set up as Exact asks:

```sh
bun run android gallery --install
```

</details>

<details>
<summary><b>Known limits</b></summary>
<br>

- `Checkbox` and `RadioGroup` options are toggle buttons, so screen readers say "pressed" or "selected", not "checkbox" or "radio button". Arrow keys do not move between radio options; Tab does.
- `Collapsible` and `Popover` need an `if` around their content: Exact lets no library hide what it is given.
- `ContextMenu` opens on a right click or from its button. iOS reports a long press for route links only.
- `Tooltip` opens on a press as well as on hover, because phones have no hover.
- White text on the standard red is 3.8:1, and field borders are faint, as in React Native Reusables. `--contrast high` raises both.
- Plain `exact test` refuses a menu opened by a button with its own background or an icon, so the `Menu` and `Select` tests run in Chrome only: `exact test web menu.test.contract`.
- On iOS and macOS, `Slider`, `Switch`, `Progress`, menus and alerts are the platform's own, and take the accent colour where they have one.
- On Android, Exact draws text fields over everything else. So the `ColorPicker` and `IconPicker` panels open in the page there and move what follows down. `Popover`, `HoverCard`, `Tooltip`, `ContextMenu` and `UserMenu` still float: keep text fields out from under them.
- Android sends no key presses or hover and plays no keyframe animations, so panels appear at once there, and the list of a `Select` or `Menu` has no tick beside the current choice.
- `List` draws every row, and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.
- On iOS, screen readers get a `Table` as a named group of texts, without rows and columns.
- Exact's Chrome runner cannot operate a picker or slider, or check names, focus or `disabled`, so some tests fail or are unknown there. They all pass with plain `exact test`.
- In an app with routes, components that differ by platform, such as `Switch` and `Menu`, stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works.

Type sizes are in `rem`, so text follows the reader's text-size setting.

</details>

## Versions

[CHANGELOG.md](CHANGELOG.md) says what changed. Before 1.0, a new middle number may ask you to change code, and the last
number never does. [How versions work](https://cristiancibu.github.io/lightspeed/releases).

## Support the project

Lightspeed is free. If it helps you, a star helps others find it, and you can support its development on Ko-fi.

<a href="https://ko-fi.com/cristiancibu"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi" height="36"></a>

## Contributing

The [Contributing page](https://cristiancibu.github.io/lightspeed/contributing) shows how to report a bug, set up the project and
send a change. [CONTRIBUTING.md](CONTRIBUTING.md) explains how the project is laid out, how to test it, and the rules Exact sets.

## Licence

The code is under the [MIT licence](LICENSE), so you can use it in any app, including commercial ones. The icons and
the design it follows have [their own notices](packages/ui/THIRD_PARTY.md). The Lightspeed name and logos are [not covered by it](assets/README.md).
The hand on the documentation's home page is a MakeHuman model, which is in the public domain: [how it was made](docs/hand/README.md).
