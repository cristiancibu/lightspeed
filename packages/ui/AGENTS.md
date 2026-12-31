# Lightspeed for coding agents

The UI system made for Exact, Expo's framework: components and blocks. Read the rules, then open only the files of the
components you need. Each has an example that compiles, notes and every prop.

## Rules

- Read a component's own file before you use it. Don't guess props.
- Import from the package: `use { Button, Card } from "@lightspeed/ui"`.
- Look here before you draw something yourself. If a block fits, start from it.
- Pass arguments by name: `Button(label="Save", press=save)`. Variants are enums: `ButtonVariant.Outline`, not a string.
- Controls keep no value of their own. Give them your state with `bind`: `Input(bind=email, label="Email")`.
- Every control takes a `label`. Leave it in: it is also the name for screen readers.
- Use tokens for colours, corners and gaps: `background-color="ui.card"`, `gap="ui.space-xl"`. Don't write hex colours, or light and dark versions of your own.
- A ground and its text go together: `ui.primary` with `ui.primary-foreground`, and so on.
- One `Default` button to a view. Use `Outline`, `Secondary` or `Ghost` for the rest, and `Destructive` only for what can't be undone.
- `id` in Menu, Select, Dialog, AlertDialog and Tabs is written out, and unique on the page.
- Content you want to hide goes in an `if` that you write: a library can't hide what it is given.
- Lightspeed's texts keep their last two or three words together, so no line has one word alone. For a sentence that you draw with `text`, do the same: `text(tidy(body))`. In a test, those spaces are `\u00A0`: `"Enter your email\u00A0address."`. Texts under 18 characters have none.
- A size comes from a `style` of your own: `style=[Wide]`. It takes sizes, not colours.
- A `task`, and so Toast, belongs in the app's root.
- Controls that change a value vibrate by themselves, so don't add `haptic(…)` to their actions. Give a Button that matters a `feedback`, such as `Haptic.Success`, and leave the rest still. An app with `app App uses [...]` needs `haptics` in that list. `haptics = false` under `provide:` in the root turns them all off.
- While something is sent, set `busy` on the Button or the block, with a `busyLabel` such as "Saving…". Don't put a Spinner beside it or disable it yourself.
- Say how something went with one Toast: `variant=ToastVariant.Success`, `Info`, `Warning` or `Destructive`, and `Loading` while it lasts. Give it `actionLabel="Undo"` when people can take it back.
- `icon` in a TabOption is optional, so write `icon=some(IconName.Star)`.
- A page with fields: `interactive-widget="resizes-visual"` on the root `main`, and `keyboardDismissMode="interactive"` on the scroller. A bar at the bottom needs `padding-bottom="var(--exact-keyboard-inset-bottom, 0px)"`. Without these, iOS shows a plain strip behind the keys.
- For content that blurs softly under the bars of iOS, put `-exact-scroll-edge-effect-style="top bottom soft"` on the scroller.
- Don't build switches, menus or alerts for iOS and macOS. Lightspeed shows the platform's own there.
- For Android, list it in `app.json` (`"host": { "android": {} }`) and run `sync` again: the app then gets a Slider that Lightspeed draws, on every platform. Android draws text fields over everything else, so keep them out from under a Popover, HoverCard, Tooltip, ContextMenu or UserMenu.

## Coming from shadcn/ui or React Native Reusables

- The names of colours are the same, without the dashes in front: `--muted-foreground` is `ui.muted-foreground`.
- Parts are props: `CardTitle` and `CardDescription` are `Card(title=…, description=…)`, and `SelectItem` is `SelectOption(value="free", label="Free")`.
- DropdownMenu is `Menu`. `className` has no counterpart.
- Spaces: `ui.space-2xs` 3px, `ui.space-xs` 4px, `ui.space-sm` 6px, `ui.space-md` 8px, `ui.space-lg` 12px, `ui.space-xl` 16px, `ui.space-2xl` 24px. Corners: `ui.radius-xs` 4px to `ui.radius-xl` 12px, and `ui.radius-full`.

## Theme

Never edit files in `node_modules/@lightspeed/ui`, and don't redefine `ui.` tokens in `app.forma`.
The app's look is in `lightspeed.theme.json`. In the app's folder:

```sh
bun run lightspeed theme --from theme.css      # any shadcn/ui theme: CSS with :root and .dark
bun run lightspeed theme --accent "#2563eb" --neutral zinc --radius large --density compact --contrast high
bun run lightspeed theme --reset
```

It works out hover, focus and see-through shades, and says which pairs are hard to read.

## Check your work

Run `exact check web`, `exact check ios` and `exact check macos`, then `exact test`. Find things in tests by `testId`.
Exact's own docs: https://exact.expo.dev/llms.txt, or the `exact-docs` server.

## Components

- [Accordion](agents/accordion.md): Titles that each open their own text.
- [Alert](agents/alert.md): A message that stays in the page.
- [Alert Dialog](agents/alert-dialog.md): A yes or no question that must be answered.
- [Aspect Ratio](agents/aspect-ratio.md): Keeps its content in one shape at any width.
- [Avatar](agents/avatar.md): A person's picture, or their initials.
- [Badge](agents/badge.md): A short status label.
- [Button](agents/button.md): Runs an action.
- [Calendar](agents/calendar.md): A month of days, to pick one or a few in a row.
- [Card](agents/card.md): A bordered surface that groups related content.
- [Checkbox](agents/checkbox.md): A choice that takes effect when a form is sent.
- [Collapsible](agents/collapsible.md): A title that opens and closes the content under it.
- [Color Picker](agents/color-picker.md): A colour, picked on strips or typed as hex.
- [Context Menu](agents/context-menu.md): Actions for the thing it holds.
- [Dialog](agents/dialog.md): A panel over the page. On iOS it is a sheet.
- [Empty State](agents/empty-state.md): What to show in place of an empty list.
- [Form Field](agents/form-field.md): A title, help and error around a control of your own.
- [Hover Card](agents/hover-card.md): More about a name, on hover or press.
- [Icon](agents/icon.md): Line icons from Lucide, in the text colour.
- [Icon Picker](agents/icon-picker.md): One of the icons, picked from a panel of them all.
- [Input](agents/input.md): One line of text.
- [Label](agents/label.md): The title of a control of your own.
- [Link](agents/link.md): Goes to a route or a web address.
- [List](agents/list.md): Rows of one kind.
- [Dropdown Menu](agents/menu.md): A button that opens a menu.
- [Menubar](agents/menubar.md): Menus side by side.
- [Password Strength](agents/password-strength.md): How good a password is, while it is typed.
- [Popover](agents/popover.md): A panel under a button, for anything.
- [Progress](agents/progress.md): How far along something is.
- [Radio Group](agents/radio-group.md): One choice out of a few.
- [Select](agents/select.md): One choice from a list.
- [Separator](agents/separator.md): A line between things.
- [Skeleton](agents/skeleton.md): A grey shape in the place of loading content.
- [Slider](agents/slider.md): A number between two ends.
- [Spinner](agents/spinner.md): Work of unknown length.
- [Switch](agents/switch.md): A setting that takes effect at once.
- [Table](agents/table.md): Facts in rows and columns.
- [Tabs](agents/tabs.md): Views that share one place.
- [Text and Heading](agents/text.md): Words, in sizes that follow the reader's settings.
- [Textarea](agents/textarea.md): Several lines of text.
- [Toast](agents/toast.md): A short message that leaves by itself.
- [Toggle](agents/toggle.md): A button that stays pressed.
- [Toggle Group](agents/toggle-group.md): Toggles that belong together.
- [Tooltip](agents/tooltip.md): A small info button that explains something.

## Blocks

- [Sign in form](agents/sign-in-form.md): Email and password, with ways to the other forms.
- [Sign up form](agents/sign-up-form.md): A new account with an email and a password.
- [Verify email form](agents/verify-email-form.md): The code that was sent to an address.
- [Forgot password form](agents/forgot-password-form.md): Asks where to send a code for a new password.
- [Reset password form](agents/reset-password-form.md): A new password and the code from the email.
- [Social connections](agents/social-connections.md): Buttons for Apple, Google and GitHub.
- [User menu](agents/user-menu.md): A picture that opens a panel about the account.

<!-- Made from the source by `bun run agents`. -->
