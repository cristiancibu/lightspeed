<p align="center">
  <a href="https://cristiancibu.github.io/lightspeed/"><img src="assets/banner.png" alt="Lightspeed: one set of components for web, iOS and macOS"></a>
</p>

<p align="center">
  <a href="https://cristiancibu.github.io/lightspeed/"><b>Documentation</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/components/accordion"><b>Components</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/blocks/sign-in-form"><b>Blocks</b></a> ·
  <a href="https://cristiancibu.github.io/lightspeed/customization"><b>Theme builder</b></a> ·
  <a href="https://ko-fi.com/cristiancibu"><b>Support on Ko-fi</b></a>
</p>

Lightspeed is a design system for [Exact](https://github.com/expo/exact), Expo's new framework. You write a screen
once, and it runs on the web, iOS and macOS with each platform's own switches, menus and alerts.

<picture>
  <source srcset="assets/preview-dark.png" media="(prefers-color-scheme: dark)">
  <img src="assets/preview-light.png" alt="The sign-in form, table and accordion made with Lightspeed">
</picture>

> [!NOTE]
> Lightspeed is experimental. It is tested on the web, an iPhone simulator and macOS, but no app has shipped with it,
> and Exact itself is at version 0.1.0.

## Get started

You need an Exact app and [Bun](https://bun.sh). Lightspeed isn't on npm yet, so you copy it into your app:

```sh
git clone https://github.com/cristiancibu/lightspeed.git
cd lightspeed
bun run sync ../my-app
```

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

Run `sync` again after `bun install` in the app, which removes the copy.

## Make it yours

```sh
bun run theme ../my-app --accent "#2563eb" --radius large --density comfortable
```

Every colour and size follows from these choices, and text stays readable in light and dark. Try them in the
[theme builder](https://cristiancibu.github.io/lightspeed/customization), which writes the command for you.

## What's in it

**Components:** [Accordion](https://cristiancibu.github.io/lightspeed/components/accordion) · [Alert](https://cristiancibu.github.io/lightspeed/components/alert) · [Alert Dialog](https://cristiancibu.github.io/lightspeed/components/alert-dialog) · [Aspect Ratio](https://cristiancibu.github.io/lightspeed/components/aspect-ratio) · [Avatar](https://cristiancibu.github.io/lightspeed/components/avatar) · [Badge](https://cristiancibu.github.io/lightspeed/components/badge) · [Button](https://cristiancibu.github.io/lightspeed/components/button) · [Card](https://cristiancibu.github.io/lightspeed/components/card) · [Checkbox](https://cristiancibu.github.io/lightspeed/components/checkbox) · [Collapsible](https://cristiancibu.github.io/lightspeed/components/collapsible) · [Context Menu](https://cristiancibu.github.io/lightspeed/components/context-menu) · [Dialog](https://cristiancibu.github.io/lightspeed/components/dialog) · [Empty State](https://cristiancibu.github.io/lightspeed/components/empty-state) · [Form Field](https://cristiancibu.github.io/lightspeed/components/form-field) · [Hover Card](https://cristiancibu.github.io/lightspeed/components/hover-card) · [Icon](https://cristiancibu.github.io/lightspeed/components/icon) · [Input](https://cristiancibu.github.io/lightspeed/components/input) · [Label](https://cristiancibu.github.io/lightspeed/components/label) · [Link](https://cristiancibu.github.io/lightspeed/components/link) · [List](https://cristiancibu.github.io/lightspeed/components/list) · [Dropdown Menu](https://cristiancibu.github.io/lightspeed/components/menu) · [Menubar](https://cristiancibu.github.io/lightspeed/components/menubar) · [Popover](https://cristiancibu.github.io/lightspeed/components/popover) · [Progress](https://cristiancibu.github.io/lightspeed/components/progress) · [Radio Group](https://cristiancibu.github.io/lightspeed/components/radio-group) · [Select](https://cristiancibu.github.io/lightspeed/components/select) · [Separator](https://cristiancibu.github.io/lightspeed/components/separator) · [Skeleton](https://cristiancibu.github.io/lightspeed/components/skeleton) · [Slider](https://cristiancibu.github.io/lightspeed/components/slider) · [Spinner](https://cristiancibu.github.io/lightspeed/components/spinner) · [Switch](https://cristiancibu.github.io/lightspeed/components/switch) · [Table](https://cristiancibu.github.io/lightspeed/components/table) · [Tabs](https://cristiancibu.github.io/lightspeed/components/tabs) · [Text and Heading](https://cristiancibu.github.io/lightspeed/components/text) · [Textarea](https://cristiancibu.github.io/lightspeed/components/textarea) · [Toast](https://cristiancibu.github.io/lightspeed/components/toast) · [Toggle](https://cristiancibu.github.io/lightspeed/components/toggle) · [Toggle Group](https://cristiancibu.github.io/lightspeed/components/toggle-group) · [Tooltip](https://cristiancibu.github.io/lightspeed/components/tooltip)

**Blocks:** [Sign in form](https://cristiancibu.github.io/lightspeed/blocks/sign-in-form) · [Sign up form](https://cristiancibu.github.io/lightspeed/blocks/sign-up-form) · [Verify email form](https://cristiancibu.github.io/lightspeed/blocks/verify-email-form) · [Forgot password form](https://cristiancibu.github.io/lightspeed/blocks/forgot-password-form) · [Reset password form](https://cristiancibu.github.io/lightspeed/blocks/reset-password-form) · [Social connections](https://cristiancibu.github.io/lightspeed/blocks/social-connections) · [User menu](https://cristiancibu.github.io/lightspeed/blocks/user-menu)

The selection follows [React Native Reusables](https://github.com/founded-labs/react-native-reusables). The code is
written for Exact.

<details>
<summary><b>Known limits</b></summary>

- `Checkbox` and `RadioGroup` options are toggle buttons, so screen readers say "pressed" or "selected", not "checkbox" or "radio button". Arrow keys do not move between radio options; Tab does.
- On the web, menu items and the buttons of `AlertDialog` keep the browser's button face. With a face of their own, iOS refuses the menu items and drops the alert's buttons.
- `Collapsible` and `Popover` need an `if` around their content: Exact lets no library hide what it is given.
- `ContextMenu` opens on a right click or from its button. iOS reports a long press for route links only.
- `Popover`, `HoverCard`, `UserMenu` and `Tooltip` are drawn by the library, and a press elsewhere does not close them.
- `Tooltip` opens on a press, because phones have no hover. A mouse also gets the platform's hover tip. The bubble closes on a second press or Escape, not on a press elsewhere.
- Plain `exact test` refuses a menu opened by a button with its own background or an icon, so the menu test runs in Chrome only: `exact test web menu.test.contract`.
- `Slider`, the `Select` menu, and `Switch` on iOS and macOS are the platform's own, and take its accent colour. So does `Progress` on macOS.
- `List` draws every row, and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.
- On iOS, screen readers get a `Table` as a named group of texts, without rows and columns.
- Exact's Chrome runner cannot operate a picker or slider, or check names, focus or `disabled`, so some tests fail or are unknown there. They all pass with plain `exact test`.
- In an app with routes that uses `Switch`, `expect text` stops Exact 0.1.0's Chrome runner. Plain `exact test` works.

Type sizes are in `rem`, so text follows the reader's text-size setting.

</details>

## Support the project

Lightspeed is free. If it helps you, you can support its development on Ko-fi.

<a href="https://ko-fi.com/cristiancibu"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi" height="36"></a>

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains how the project is laid out, how to test it, and the rules Exact sets.

## Licence

The code is under the [MIT licence](LICENSE), so you can use it in any app, including commercial ones. The icons have
[their own notices](packages/ui/THIRD_PARTY.md). The Lightspeed name and logos are [not covered by it](assets/README.md).
