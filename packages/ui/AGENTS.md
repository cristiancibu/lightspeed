# Lightspeed for coding agents

Components and blocks for Exact apps on web, iOS and macOS. This file is made
from the source: `bun run agents`. Read the rules, then find the component.

## Rules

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
- A size comes from a `style` of your own: `style=[Wide]`. It takes sizes, not colours.
- A `task`, and so Toast, belongs in the app's root.
- Don't build switches, menus or alerts for iOS and macOS. Lightspeed shows the platform's own there.

## Coming from shadcn/ui or React Native Reusables

- The names of colours are the same, without the dashes in front: `--muted-foreground` is `ui.muted-foreground`.
- Parts are props: `CardTitle` and `CardDescription` are `Card(title=…, description=…)`, and `SelectItem` is `SelectOption(value="free", label="Free")`.
- DropdownMenu is `Menu`. `className` has no counterpart.
- Spaces: `ui.space-2xs` 3px, `ui.space-xs` 4px, `ui.space-sm` 6px, `ui.space-md` 8px, `ui.space-lg` 12px, `ui.space-xl` 16px, `ui.space-2xl` 24px. Corners: `ui.radius-xs` 4px to `ui.radius-xl` 12px, and `ui.radius-full`.

## Theme

Never edit files in `node_modules/@lightspeed/ui`, and don't redefine `ui.` tokens in `app.forma`.
The app's look is in `lightspeed.theme.json`. In the `lightspeed` folder:

```sh
bun run theme ../my-app --from theme.css      # any shadcn/ui theme: CSS with :root and .dark
bun run theme ../my-app --accent "#2563eb" --neutral zinc --radius large --density compact --contrast high
bun run theme ../my-app --reset
```

It works out hover, focus and see-through shades, and says which pairs are hard to read.

## Check your work

Run `exact check web`, `exact check ios` and `exact check macos`, then `exact test`. Find things in tests by `testId`.

## Components

### Accordion

Titles that each open their own text.

```contract
Accordion(start="ship", items=[
  AccordionItem(id="ship", title="When does it ship?", body="Orders leave within two days."),
  AccordionItem(id="return", title="Can I return it?", body="Yes, within 30 days.")
])
```

- One item is open at a time. Set `multiple` to let several stay open.
- It shows 50 items at most. For content that isn't text, use Collapsible.

```text
Accordion(items: AccordionItem[], multiple: bool = false, start: string = "", testId: string = "accordion", style: sizing?)
AccordionItem(id: string, title: string, body: string)  // a record
```

### Alert

A message that stays in the page.

```contract
Alert(title="Your trial ends tomorrow", description="Pick a plan to keep your notes.", variant=AlertVariant.Warning)
```

- Set `live` when the message appears after an action, so that screen readers read it out.
- To ask a question use Alert Dialog. For a message that leaves by itself use Toast.

```text
Alert(title: string, description: string = "", variant: AlertVariant = AlertVariant.Default, live: bool = false, testId: string = "alert", style: sizing?)
AlertVariant: AlertVariant.Default | AlertVariant.Success | AlertVariant.Warning | AlertVariant.Destructive
```

### Alert Dialog

A yes or no question that must be answered.

```contract
action ask:
  showModal("delete-note")
action remove:
  close("delete-note")
view:
  Button(label="Delete the note", press=ask, variant=ButtonVariant.Destructive)
  AlertDialog(id="delete-note", title="Delete the note?", description="This can't be undone.", confirmLabel="Delete", confirm=remove, destructive=true)
```

- iOS and macOS show their own alert. The web draws one in your theme's look, and a press outside doesn't close it.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
AlertDialog(id: string, title: string, description: string, confirmLabel: string, confirm: action(), cancelLabel: string = "Cancel", destructive: bool = false)
```

### Aspect Ratio

Keeps its content in one shape at any width.

```contract
AspectRatio(ratio="16 / 9"):
  Text(value="16 to 9")
```

```text
AspectRatio(ratio: string = "16 / 9", testId: string = "", style: sizing?)  // takes indented content
```

### Avatar

A person's picture, or their initials.

```contract
Avatar(initials="AL", src="https://example.com/ada.png", label="Ada Lovelace")
```

- The initials show while the picture loads, and stay if it fails.
- `size` is in rem, so it follows the reader's text size.
- Leave `label` empty when the name is written next to it.

```text
Avatar(initials: string, src: string = "", label: string = "", size: number = 2, testId: string = "")
```

### Badge

A short status label.

```contract
Badge(label="New")
Badge(label="Active", variant=BadgeVariant.Success)
```

- The words must carry the meaning. Colour only supports it.

```text
Badge(label: string, variant: BadgeVariant = BadgeVariant.Default, testId: string = "")
BadgeVariant: BadgeVariant.Default | BadgeVariant.Secondary | BadgeVariant.Destructive | BadgeVariant.Outline | BadgeVariant.Success | BadgeVariant.Warning
```

### Button

Runs an action.

```contract
state saved = false
action save:
  saved = true
view:
  Button(label="Save", press=save)
  Button(label="Cancel", variant=ButtonVariant.Outline)
  IconButton(label="Settings", icon=IconName.Settings)
```

- `IconButton` needs a `label`, which is its name for screen readers.

```text
Button(label: string, press: action() = noop, variant: ButtonVariant = ButtonVariant.Default, size: ButtonSize = ButtonSize.Medium, disabled: bool = false, testId: string = "", style: sizing?)
ButtonVariant: ButtonVariant.Default | ButtonVariant.Destructive | ButtonVariant.Outline | ButtonVariant.Secondary | ButtonVariant.Ghost | ButtonVariant.Link
ButtonSize: ButtonSize.Small | ButtonSize.Medium | ButtonSize.Large
IconButton(label: string, icon: IconName, press: action() = noop, bordered: bool = false, disabled: bool = false, testId: string = "")
```

### Card

A bordered surface that groups related content.

```contract
Card(title="Team plan", description="Five seats, renews on 1 March."):
  Button(label="Manage plan", variant=ButtonVariant.Secondary)
```

- Its parts sit 24px apart. Put things that belong closer together in a `column` with a smaller `gap`.
- Leave `title` and `description` out for a plain surface.

```text
Card(title: string = "", description: string = "", testId: string = "", style: sizing?)  // takes indented content
```

### Checkbox

A choice that takes effect when a form is sent.

```contract
state terms = false
view:
  Checkbox(bind=terms, label="Accept the terms")
```

- Screen readers say "pressed" rather than "checkbox": Exact reserves that role for native controls, and iOS has none.

```text
Checkbox(label: string, checked: bool, change: action(bool), help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```

### Collapsible

A title that opens and closes the content under it.

```contract
state more = false
view:
  Collapsible(bind=more, title="Advanced settings"):
    if more:
      Text(value="Anything can go here.")
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.

```text
Collapsible(title: string, open: bool, change: action(bool), testId: string = "collapsible", style: sizing?)  // bind replaces open and its action, takes indented content
```

### Context Menu

Actions for the thing it holds.

```contract
state chosen = ""
action act(value: string):
  chosen = value
view:
  ContextMenu(label="Note actions", select=act, items=[
    MenuItem(value="rename", label="Rename"),
    MenuItem(value="delete", label="Delete", destructive=true)
  ]):
    Text(value="Trip to Oslo")
```

- It opens on a right click, and from the button beside it.
- A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there.

```text
ContextMenu(label: string, items: MenuItem[], select: action(string), testId: string = "context-menu")  // takes indented content
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```

### Dialog

A panel over the page. On iOS it is a sheet.

```contract
state name = ""
action edit:
  showModal("rename")
view:
  Button(label="Rename", press=edit)
  Dialog(id="rename", title="Rename the note", description="Only you see this name."):
    Input(bind=name, label="Name")
```

- Open it with `showModal("id")` and close it with `close("id")`. It has a Close button, and Escape or a press outside closes it too.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
Dialog(id: string, title: string, description: string = "", closeLabel: string = "Close", closed: action() = noop)  // takes indented content
```

### Empty State

What to show in place of an empty list.

```contract
action write:
  focus("note")
view:
  EmptyState(title="No notes yet", description="Notes you write show up here.", icon=IconName.Plus, actionLabel="Write a note", action=write)
```

```text
EmptyState(title: string, description: string = "", icon: IconName = IconName.Info, actionLabel: string = "", action: action() = noop, testId: string = "empty", style: sizing?)
```

### Form Field

A title, help and error around a control of your own.

```contract
FormField(label="Colour", help="Used on your profile."):
  Button(label="Pick a colour", variant=ButtonVariant.Outline)
```

- Input, Textarea and Select already have a title, help and error.
- Give your control its own name: screen readers skip the title here, so they don't read it twice.

```text
FormField(label: string, help: string = "", error: string = "", testId: string = "", style: sizing?)  // takes indented content
```

### Hover Card

More about a name, on hover or press.

```contract
HoverCard(label="@ada", title="Ada Lovelace", description="Wrote the first program.", initials="AL")
```

- Phones have no hover, so a press opens and closes it.

```text
HoverCard(label: string, title: string, description: string = "", initials: string = "", src: string = "", testId: string = "hover-card")
```

### Icon

Line icons from Lucide, in the text colour.

```contract
Icon(name=IconName.Search, label="Search")
```

- Write `name` out, not as a value from data: iOS and macOS settle the shape when the app is built.
- Without a `label` the icon is decoration, and screen readers skip it.

```text
Icon(name: IconName, size: number = 20, label: string = "")
IconName: IconName.Check | IconName.Close | IconName.Plus | IconName.Minus | IconName.Search | IconName.ChevronDown | IconName.ChevronUp | IconName.ChevronRight | IconName.ArrowLeft | IconName.ArrowRight | IconName.Info | IconName.Settings | IconName.LogOut | IconName.User | IconName.Mail | IconName.Lock | IconName.Alert | IconName.CircleCheck | IconName.CircleX | IconName.More | IconName.Sun | IconName.Moon | IconName.Copy | IconName.Star | IconName.Pencil | IconName.Menu
```

### Input

One line of text.

```contract
state email = ""
view:
  Input(bind=email, label="Email", kind=InputKind.Email, autocomplete="email", help="We only use it to sign you in.")
```

- `kind` picks the keyboard. `autocomplete` takes HTML's names.
- Give it an `id` to move there with `focus("id")`.

```text
Input(label: string, value: string, edit: action(string), submit: action() = noop, kind: InputKind = InputKind.Plain, autocomplete: string = "", placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
InputKind: InputKind.Plain | InputKind.Email | InputKind.Password | InputKind.Search | InputKind.Phone | InputKind.Url | InputKind.Code
```

### Label

The title of a control of your own.

```contract
Label(value="Volume")
```

- Lightspeed's fields have their titles built in.

```text
Label(value: string, id: string = "", disabled: bool = false)
```

### Link

Goes to a route or a web address.

```contract
Link(label="Exact on GitHub", href="https://github.com/expo/exact")
```

```text
Link(label: string, href: string, testId: string = "")
```

### List

Rows of one kind.

```contract
state opened = ""
action open(id: string):
  opened = id
view:
  List(label="Notes", pressable=true, select=open, items=[
    ListItem(id="trip", title="Trip to Oslo", detail="Edited yesterday", value="3"),
    ListItem(id="shop", title="Shopping")
  ])
```

- It draws every row and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.

```text
List(label: string, items: ListItem[], pressable: bool = false, select: action(string) = noop, testId: string = "list", style: sizing?)
ListItem(id: string, title: string, detail: string = "", value: string = "")  // a record
```

### Dropdown Menu

A button that opens a menu.

```contract
state by = "name"
action sort(value: string):
  by = value
view:
  Menu(id="sort", label="Sort by", value=by, select=sort, items=[
    MenuItem(value="name", label="Name"),
    MenuItem(value="date", label="Date")
  ])
```

- Give `value` to show a tick beside the current choice.
- `id` must be written out and be unique on the page.
- iOS and macOS show their own menu. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it.

```text
Menu(id: string, label: string, items: MenuItem[], select: action(string), value: string = "", testId: string = "")
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```

### Menubar

Menus side by side.

```contract
state did = ""
action act(value: string):
  did = value
view:
  Menubar(label="Document"):
    Menu(id="file", label="File", select=act, items=[MenuItem(value="new", label="New")])
    Menu(id="edit", label="Edit", select=act, items=[MenuItem(value="undo", label="Undo")])
```

- This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button.

```text
Menubar(label: string, testId: string = "")  // takes indented content
```

### Popover

A panel under a button, for anything.

```contract
state open = false
state width = "320"
view:
  Popover(bind=open, label="Size"):
    if open:
      Input(bind=width, label="Width")
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.
- The button, Escape or a press elsewhere closes it. To close it from inside, set your state to false.
- `testId` must be unique on the page: the panel uses it to find its place.

```text
Popover(label: string, open: bool, change: action(bool), testId: string = "popover")  // bind replaces open and its action, takes indented content
```

### Progress

How far along something is.

```contract
Progress(label="Uploading photos", value=40)
```

- iOS and macOS show their own bar. macOS draws it in the system's accent colour.

```text
Progress(label: string, value: number, max: number = 100, testId: string = "", style: sizing?)
```

### Radio Group

One choice out of a few.

```contract
state size = "m"
view:
  RadioGroup(bind=size, label="Size", options=[
    RadioOption(value="s", label="Small"),
    RadioOption(value="m", label="Medium")
  ])
```

- Tab moves between the options, and arrow keys don't.
- Screen readers say "selected" rather than "radio button".

```text
RadioGroup(label: string, value: string, change: action(string), options: RadioOption[], help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
RadioOption(value: string, label: string)  // a record
```

### Select

One choice from a list.

```contract
state plan = "free"
view:
  Select(bind=plan, id="plan", label="Plan", options=[
    SelectOption(value="free", label="Free"),
    SelectOption(value="team", label="Team")
  ])
```

- `placeholder` shows while `value` is none of the options.
- The web draws the list. iOS and macOS open their own menu, with a tick beside the choice.
- `id` must be written out and be unique on the page.

```text
Select(id: string, label: string, options: SelectOption[], value: string, change: action(string), placeholder: string = "Select an option", help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
SelectOption(value: string, label: string)  // a record
```

### Separator

A line between things.

```contract
Separator()
Separator(label="or")
```

```text
Separator(vertical: bool = false, label: string = "")
```

### Skeleton

A grey shape in the place of loading content.

```contract
Skeleton()
Skeleton(round=true)
```

- Screen readers skip it, so also say that something is loading, with a Spinner or a line of text.
- Set `still` for readers who ask for less motion. See Spinner.

```text
Skeleton(round: bool = false, still: bool = false, testId: string = "", style: sizing?)
```

### Slider

A number between two ends.

```contract
state volume = 50
view:
  Slider(bind=volume, label="Volume", step=5, unit="%")
```

- This is the platform's own control. On the web it takes your theme's main colour, and elsewhere the accent colour.

```text
Slider(label: string, value: number, change: action(number), min: number = 0, max: number = 100, step: number = 1, unit: string = "", help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
```

### Spinner

Work of unknown length.

```contract
Spinner(label="Checking for updates")
```

- It turns until you set `still`. To follow Reduce Motion, declare `type Media = { prefersReducedMotion: bool }` and `resource media = exactViewport() as shape Media`, then pass `still=media.prefersReducedMotion`.
- Lightspeed doesn't do that for you, because it stops every `exact test web` in the app with Exact 0.1.0.

```text
Spinner(label: string, still: bool = false, testId: string = "")
```

### Switch

A setting that takes effect at once.

```contract
state wifi = true
view:
  Switch(bind=wifi, label="Wi-Fi", help="Joins known networks.")
```

- iOS and macOS show their own switch, in its accent colour. Browsers other than Safari have none, so on the web Lightspeed draws it in your theme's colours.
- In an app with routes, this and the other components that differ by platform stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works.

```text
Switch(label: string, checked: bool, change: action(bool), help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```

### Table

Facts in rows and columns.

```contract
Table(label="Seats", columns=[
  TableColumn(key="team", label="Team"),
  TableColumn(key="seats", label="Seats", numeric=true)
], rows=[
  TableRow(id="design", cells=["Design", "5"])
])
```

- `cells` follow the order of `columns`. The first cell names its row.
- A table that is too wide scrolls sideways.
- On iOS, screen readers get a named group of texts, without rows and columns.

```text
Table(label: string, columns: TableColumn[], rows: TableRow[], testId: string = "", style: sizing?)
TableColumn(key: string, label: string, numeric: bool = false)  // a record
TableRow(id: string, cells: string[])  // a record
```

### Tabs

Views that share one place.

```contract
state tab = "day"
view:
  Tabs(bind=tab, id="range", label="Range", tabs=[
    TabOption(value="day", label="Day"),
    TabOption(value="week", label="Week")
  ]):
    Text(value=(tab == "day" ? "Today's plan" : "This week's plan"))
```

```text
Tabs(id: string, label: string, tabs: TabOption[], value: string, change: action(string), style: sizing?)  // bind replaces value and its action, takes indented content
TabOption(value: string, label: string)  // a record
```

### Text and Heading

Words, in sizes that follow the reader's settings.

```contract
Heading(value="Your plan", level=2)
Text(value="Renews on 1 March.", size=TextSize.Small, tone=TextTone.Muted)
```

- `level` is the place in the page's outline, from 1 to 4. Level 2 has a line under it.

```text
Text(value: string, size: TextSize = TextSize.Body, tone: TextTone = TextTone.Default, strong: bool = false, testId: string = "", style: sizing?)
TextSize: TextSize.Small | TextSize.Body | TextSize.Lead
TextTone: TextTone.Default | TextTone.Muted | TextTone.Destructive
Heading(value: string, level: number = 2, testId: string = "")
```

### Textarea

Several lines of text.

```contract
state notes = ""
view:
  Textarea(bind=notes, label="Notes", rows=3)
```

```text
Textarea(label: string, value: string, edit: action(string), rows: number = 2, placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
```

### Toast

A short message that leaves by itself.

```contract
state message = "Changes saved."
action dismiss:
  message = ""
view:
  Toast(message=message, dismiss=dismiss)
```

- Put it in the app's root, after the `outlet`: Exact runs its timer only there.

```text
Toast(message: string, dismiss: action(), dismissLabel: string = "Dismiss", testId: string = "toast")
```

### Toggle

A button that stays pressed.

```contract
state bold = false
view:
  Toggle(bind=bold, label="Bold")
```

- For a setting, use Switch.
- Set `bordered` to give it an edge.

```text
Toggle(label: string, pressed: bool, change: action(bool), bordered: bool = false, disabled: bool = false, testId: string = "")  // bind replaces pressed and its action
```

### Toggle Group

Toggles that belong together.

```contract
state align = ["left"]
view:
  ToggleGroup(bind=align, label="Align", options=[
    ToggleOption(value="left", label="Left"),
    ToggleOption(value="right", label="Right")
  ])
```

- One at most is pressed. Set `multiple` to allow several.
- It shows 50 options at most.

```text
ToggleGroup(label: string, options: ToggleOption[], values: string[], change: action(string[]), multiple: bool = false, disabled: bool = false, testId: string = "toggles")  // bind replaces values and its action
ToggleOption(value: string, label: string)  // a record
```

### Tooltip

A small info button that explains something.

```contract
Tooltip(label="About seats", value="A seat is one person who can sign in.")
```

- A mouse over it opens it on the web, and a press opens it everywhere, because phones have no hover.
- A second press or Escape closes it.

```text
Tooltip(label: string, value: string, testId: string = "tooltip")
```

## Blocks

### Sign in form

Email and password, with ways to the other forms.

```contract
state problem = ""
action signIn(email: string, password: string):
  problem = "That email and password don't match."
action forgot:
  problem = ""
action signUp:
  problem = ""
action social(name: string):
  problem = `${name} isn't set up yet.`
view:
  SignInForm(submit=signIn, forgot=forgot, signUp=signUp, social=social, error=problem)
```

- It checks that both fields are filled in, moves to the first one that isn't, and then calls `submit` with the email and the password.
- Set `busy` while your server answers, and `error` when it says no.
- Lightspeed doesn't sign anyone in: your app sends the details to your server.

```text
SignInForm(submit: action(string, string), forgot: action(), signUp: action(), social: action(string), title: string = "Sign in to your app", description: string = "Welcome back! Please sign in to continue", busy: bool = false, error: string = "", testId: string = "sign-in", style: sizing?)
```

### Sign up form

A new account with an email and a password.

```contract
state said = ""
action send(email: string, password: string):
  said = "Sent"
action signIn:
  said = ""
action social(name: string):
  said = name
view:
  SignUpForm(submit=send, signIn=signIn, social=social)
```

- `least` is the shortest password it takes. Your server must check it again.

```text
SignUpForm(submit: action(string, string), signIn: action(), social: action(string), title: string = "Create your account", description: string = "Welcome! Please fill in the details to get started.", least: number = 8, busy: bool = false, error: string = "", testId: string = "sign-up", style: sizing?)
```

### Verify email form

The code that was sent to an address.

```contract
state said = ""
state wait = 0
task countdown when wait > 0:
  every(1000, tick)
action tick:
  wait = max(0, wait - 1)
action send(code: string):
  said = "Sent"
action resend:
  wait = 30
action cancel:
  said = ""
view:
  VerifyEmailForm(email="ada@example.com", submit=send, resend=resend, cancel=cancel, wait=wait)
```

- `wait` is how many seconds must pass before another code can be sent. Your app counts it down as shown here.
- The `task` must be in the app's root, not in a route's screen. Pass `wait` down with `provide` and `inject`.
- Phones can offer the code from a message above the keyboard.

```text
VerifyEmailForm(email: string, submit: action(string), resend: action(), cancel: action(), wait: number = 0, title: string = "Verify your email", busy: bool = false, error: string = "", testId: string = "verify", style: sizing?)
```

### Forgot password form

Asks where to send a code for a new password.

```contract
state said = ""
action send(email: string):
  said = "Sent"
view:
  ForgotPasswordForm(submit=send)
```

- Give the same answer whether or not the account exists, so that nobody can test for one.

```text
ForgotPasswordForm(submit: action(string), title: string = "Forgot password?", description: string = "Enter your email to reset your password", busy: bool = false, error: string = "", testId: string = "forgot", style: sizing?)
```

### Reset password form

A new password and the code from the email.

```contract
state said = ""
action send(password: string, code: string):
  said = "Sent"
view:
  ResetPasswordForm(submit=send)
```

```text
ResetPasswordForm(submit: action(string, string), title: string = "Reset password", description: string = "Enter the code sent to your email and set a new password", least: number = 8, busy: bool = false, error: string = "", testId: string = "reset", style: sizing?)
```

### Social connections

Buttons for Apple, Google and GitHub.

```contract
state said = ""
action pick(name: string):
  said = name
view:
  SocialConnections(select=pick, github=false)
```

- `select` gets "apple", "google" or "github". The app does the signing in.
- The marks belong to their owners. Check each owner's rules for sign-in buttons before you ship.

```text
SocialConnections(select: action(string), apple: bool = true, google: bool = true, github: bool = true, disabled: bool = false, testId: string = "social")
```

### User menu

A picture that opens a panel about the account.

```contract
state said = ""
action manage:
  said = "Manage"
action signOut:
  said = "Signed out"
view:
  UserMenu(name="Ada Lovelace", detail="ada@example.com", initials="AL", manage=manage, signOut=signOut)
```

- The panel lines up with the end of the picture, for the corner of a page. Set `start` when it sits on the left.
- Set `addAccount` and `add` for a row that adds an account.

```text
UserMenu(name: string, detail: string, initials: string, manage: action(), signOut: action(), src: string = "", addAccount: bool = false, add: action() = noop, start: bool = false, testId: string = "user-menu")
```
