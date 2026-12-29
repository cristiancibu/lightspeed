<p align="center">
  <a href="https://cristiancibu.github.io/lightspeed/"><img src="assets/banner.png" alt="Lightspeed: the UI system made for Exact"></a>
</p>

<p align="center">
  <a href="https://cristiancibu.github.io/lightspeed/"><b>Documentation</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/components/accordion"><b>Components</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/blocks/sign-in-form"><b>Blocks</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/customization"><b>Theme builder</b></a> ·
  <a href="https://discord.gg/wMwtY6nMa2"><b>Discord</b></a> ·
  <a href="https://ko-fi.com/cristiancibu"><b>Support on Ko-fi</b></a>
</p>

Lightspeed is a UI system made for [Exact](https://github.com/expo/exact), Expo's new framework: the buttons, forms,
menus and whole screens an app needs, written in Contract like the rest of your app. Exact takes your app to each
platform, and Lightspeed makes it feel at home there, with the platform's own switches, menus and alerts.

<picture>
  <source srcset="assets/preview-dark.png" media="(prefers-color-scheme: dark)">
  <img src="assets/preview-light.png" alt="The sign-in form, table and accordion made with Lightspeed">
</picture>

> [!NOTE]
> Lightspeed is experimental. It is tested on the web, an iPhone simulator, macOS and an Android emulator, but no app has shipped with it,
> and Exact itself is at version 0.1.0.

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

In an app you have, run `bun run lightspeed setup` in place of `new`.

Then use it:

```text
use { Button, Heading } from "@lightspeed/ui"

component App:
  state count = 0
  action add:
    count = count + 1
  view:
    main:
      Heading(value=`Pressed ${count} times`)
      Button(label="Press me", press=add)
```

> [!NOTE]
> **Linux and Windows are on the way.** Exact is growing onto both, and Lightspeed will follow as soon as it can.
> Both projects are young and moving fast. Our Discord, [lightspeed/ui](https://discord.gg/wMwtY6nMa2), is where the news comes first, and a good
> place to talk about Exact, Lightspeed and what you're making.

## Android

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

## What's in it

**Components:** [Accordion](https://cristiancibu.github.io/lightspeed/components/accordion) · [Alert](https://cristiancibu.github.io/lightspeed/components/alert) · [Alert Dialog](https://cristiancibu.github.io/lightspeed/components/alert-dialog) · [Aspect Ratio](https://cristiancibu.github.io/lightspeed/components/aspect-ratio) · [Avatar](https://cristiancibu.github.io/lightspeed/components/avatar) · [Badge](https://cristiancibu.github.io/lightspeed/components/badge) · [Button](https://cristiancibu.github.io/lightspeed/components/button) · [Calendar](https://cristiancibu.github.io/lightspeed/components/calendar) · [Card](https://cristiancibu.github.io/lightspeed/components/card) · [Checkbox](https://cristiancibu.github.io/lightspeed/components/checkbox) · [Collapsible](https://cristiancibu.github.io/lightspeed/components/collapsible) · [Context Menu](https://cristiancibu.github.io/lightspeed/components/context-menu) · [Dialog](https://cristiancibu.github.io/lightspeed/components/dialog) · [Empty State](https://cristiancibu.github.io/lightspeed/components/empty-state) · [Form Field](https://cristiancibu.github.io/lightspeed/components/form-field) · [Hover Card](https://cristiancibu.github.io/lightspeed/components/hover-card) · [Icon](https://cristiancibu.github.io/lightspeed/components/icon) · [Icon Picker](https://cristiancibu.github.io/lightspeed/components/icon-picker) · [Input](https://cristiancibu.github.io/lightspeed/components/input) · [Label](https://cristiancibu.github.io/lightspeed/components/label) · [Link](https://cristiancibu.github.io/lightspeed/components/link) · [List](https://cristiancibu.github.io/lightspeed/components/list) · [Dropdown Menu](https://cristiancibu.github.io/lightspeed/components/menu) · [Menubar](https://cristiancibu.github.io/lightspeed/components/menubar) · [Password Strength](https://cristiancibu.github.io/lightspeed/components/password-strength) · [Popover](https://cristiancibu.github.io/lightspeed/components/popover) · [Progress](https://cristiancibu.github.io/lightspeed/components/progress) · [Radio Group](https://cristiancibu.github.io/lightspeed/components/radio-group) · [Select](https://cristiancibu.github.io/lightspeed/components/select) · [Separator](https://cristiancibu.github.io/lightspeed/components/separator) · [Skeleton](https://cristiancibu.github.io/lightspeed/components/skeleton) · [Slider](https://cristiancibu.github.io/lightspeed/components/slider) · [Spinner](https://cristiancibu.github.io/lightspeed/components/spinner) · [Switch](https://cristiancibu.github.io/lightspeed/components/switch) · [Table](https://cristiancibu.github.io/lightspeed/components/table) · [Tabs](https://cristiancibu.github.io/lightspeed/components/tabs) · [Text and Heading](https://cristiancibu.github.io/lightspeed/components/text) · [Textarea](https://cristiancibu.github.io/lightspeed/components/textarea) · [Toast](https://cristiancibu.github.io/lightspeed/components/toast) · [Toggle](https://cristiancibu.github.io/lightspeed/components/toggle) · [Toggle Group](https://cristiancibu.github.io/lightspeed/components/toggle-group) · [Tooltip](https://cristiancibu.github.io/lightspeed/components/tooltip)

**Blocks:** [Sign in form](https://cristiancibu.github.io/lightspeed/blocks/sign-in-form) · [Sign up form](https://cristiancibu.github.io/lightspeed/blocks/sign-up-form) · [Verify email form](https://cristiancibu.github.io/lightspeed/blocks/verify-email-form) · [Forgot password form](https://cristiancibu.github.io/lightspeed/blocks/forgot-password-form) · [Reset password form](https://cristiancibu.github.io/lightspeed/blocks/reset-password-form) · [Social connections](https://cristiancibu.github.io/lightspeed/blocks/social-connections) · [User menu](https://cristiancibu.github.io/lightspeed/blocks/user-menu)

The selection and the look follow [React Native Reusables](https://github.com/founded-labs/react-native-reusables). The
code is written for Exact.

<details>
<summary><b>Known limits</b></summary>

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

Lightspeed is free. If it helps you, you can support its development on Ko-fi.

<a href="https://ko-fi.com/cristiancibu"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi" height="36"></a>

## Contributing

The [Contributing page](https://cristiancibu.github.io/lightspeed/contributing) shows how to report a bug, set up the project and
send a change. [CONTRIBUTING.md](CONTRIBUTING.md) explains how the project is laid out, how to test it, and the rules Exact sets.

## Licence

The code is under the [MIT licence](LICENSE), so you can use it in any app, including commercial ones. The icons and
the design it follows have [their own notices](packages/ui/THIRD_PARTY.md). The Lightspeed name and logos are [not covered by it](assets/README.md).
The hand on the documentation's home page is a MakeHuman model, which is in the public domain: [how it was made](docs/hand/README.md).
