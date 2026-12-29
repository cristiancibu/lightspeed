# Lightspeed for coding agents

The UI system made for Exact, Expo's framework: components and blocks. This file is made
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
- Lightspeed's texts keep their last two or three words together, so no line has one word alone. For a sentence that you draw with `text`, do the same: `text(tidy(body))`. In a test, those spaces are `\u00A0`: `"Enter your email\u00A0address."`. Texts under 18 characters have none.
- A size comes from a `style` of your own: `style=[Wide]`. It takes sizes, not colours.
- A `task`, and so Toast, belongs in the app's root.
- Don't build switches, menus or alerts for iOS and macOS. Lightspeed shows the platform's own there.
- For Android, list it in `app.json` (`"host": { "android": {} }`) and run `sync` again: the app then gets a Slider that Lightspeed draws, on every platform. Android draws text fields over everything else, so keep them out from under a Popover, HoverCard, Tooltip, ContextMenu or UserMenu.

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

Titles that each open their own text. It suits questions and answers, or details that most people skip.

```contract
Accordion(start="speed", items=[
  AccordionItem(id="speed", title="How fast is light?", body="About 300,000 kilometres a second: seven times round the Earth."),
  AccordionItem(id="sun", title="How old is sunlight?", body="A little over eight minutes when it reaches you."),
  AccordionItem(id="ship", title="Can a ship go that fast?", body="No. Anything with mass would need endless energy.")
])
```

- One item is open at a time. Set `multiple` to let several stay open.
- It shows 50 items at most. For content that isn't text, use Collapsible.

```text
Accordion(items: AccordionItem[], multiple: bool = false, start: string = "", testId: string = "accordion", style: sizing?)
AccordionItem(id: string, title: string, body: string)  // a record
```

### Alert

A message that stays in the page. It suits news that someone needs while they work, such as a failed payment or a trial that is about to end.

```contract
Alert(title="Launch moved to 09:40", description="Boarding starts an hour before.")
Alert(title="Strong winds", description="Keep your helmet on.", variant=AlertVariant.Warning)
Alert(title="Lost contact with the probe", variant=AlertVariant.Destructive)
```

- Set `live` when the message appears after an action, so that screen readers read it out.
- To ask a question use Alert Dialog. For a message that leaves by itself use Toast.

```text
Alert(title: string, description: string = "", variant: AlertVariant = AlertVariant.Default, live: bool = false, testId: string = "alert", style: sizing?)
AlertVariant: AlertVariant.Default | AlertVariant.Success | AlertVariant.Warning | AlertVariant.Destructive
```

### Alert Dialog

A yes or no question that must be answered. Keep it for steps that can't be undone, such as deleting an account.

```contract
state status = "Ready for launch"
action ask:
  showModal("abort-launch")
action abort:
  close("abort-launch")
  status = "Launch aborted"
view:
  Button(label="Abort launch", press=ask, variant=ButtonVariant.Destructive)
  Text(value=status, size=TextSize.Small, tone=TextTone.Muted)
  AlertDialog(id="abort-launch", title="Abort the launch?", description="The next window is in 26 months.", confirmLabel="Abort", confirm=abort, destructive=true)
```

- iOS and macOS show their own alert. The web draws one in your theme's look, and a press outside doesn't close it.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
AlertDialog(id: string, title: string, description: string, confirmLabel: string, confirm: action(), cancelLabel: string = "Cancel", destructive: bool = false)
```

### Aspect Ratio

Keeps its content in one shape at any width. With it, pictures, videos and maps keep their place while they load.

```contract
state shape = "wide"
view:
  Tabs(bind=shape, id="shape", label="Shape", tabs=[
    TabOption(value="wide", label="16 / 9"),
    TabOption(value="photo", label="4 / 3"),
    TabOption(value="square", label="1 / 1")
  ]):
    AspectRatio(ratio=(shape == "wide" ? "16 / 9" : shape == "photo" ? "4 / 3" : "1 / 1")):
      column(flex=1, align-items="center", justify-content="center"):
        Text(value=shape, tone=TextTone.Muted)
```

```text
AspectRatio(ratio: string = "16 / 9", testId: string = "", style: sizing?)  // takes indented content
```

### Avatar

A person's picture, or their initials. It goes wherever a person appears: beside a comment, in a list, or in the corner of an app.

```contract
row(gap=12, align-items="center"):
  Avatar(initials="EX", src="https://github.com/expo.png", label="Expo")
  Avatar(initials="AL", label="Ada Lovelace")
  Avatar(initials="GH", label="Grace Hopper", size=3)
```

- The initials show while the picture loads, and stay if it fails.
- `size` is in rem, so it follows the reader's text size.
- Leave `label` empty when the name is written next to it.

```text
Avatar(initials: string, src: string = "", label: string = "", size: number = 2, testId: string = "")
```

### Badge

A short status label. It marks one thing among others, such as a new message, a paid invoice or a beta feature.

```contract
row(gap=8, flex-wrap="wrap", justify-content="center"):
  Badge(label="New")
  Badge(label="Boarding", variant=BadgeVariant.Secondary)
  Badge(label="Gate 4", variant=BadgeVariant.Outline)
  Badge(label="In orbit", variant=BadgeVariant.Success)
  Badge(label="Delayed", variant=BadgeVariant.Warning)
  Badge(label="Cancelled", variant=BadgeVariant.Destructive)
```

- The words must carry the meaning. Colour only supports it.

```text
Badge(label: string, variant: BadgeVariant = BadgeVariant.Default, testId: string = "")
BadgeVariant: BadgeVariant.Default | BadgeVariant.Secondary | BadgeVariant.Destructive | BadgeVariant.Outline | BadgeVariant.Success | BadgeVariant.Warning
```

### Button

Runs an action. It saves, sends, adds or deletes. To take someone to another page, a Link is the better choice.

```contract
state launches = 0
action launch:
  launches = launches + 1
action hold:
  launches = max(0, launches - 1)
action reset:
  launches = 0
view:
  row(gap=8, flex-wrap="wrap", justify-content="center"):
    Button(label="Launch", press=launch)
    Button(label="Hold", variant=ButtonVariant.Outline, press=hold)
    IconButton(label="Clear the count", icon=IconName.Close, press=reset)
  Text(value=`Launches: ${launches}`, size=TextSize.Small, tone=TextTone.Muted)
```

- `IconButton` needs a `label`, which is its name for screen readers.

```text
Button(label: string, press: action() = noop, variant: ButtonVariant = ButtonVariant.Default, size: ButtonSize = ButtonSize.Medium, disabled: bool = false, testId: string = "", style: sizing?)  // takes indented content
ButtonVariant: ButtonVariant.Default | ButtonVariant.Destructive | ButtonVariant.Outline | ButtonVariant.Secondary | ButtonVariant.Ghost | ButtonVariant.Link
ButtonSize: ButtonSize.Small | ButtonSize.Medium | ButtonSize.Large
IconButton(label: string, icon: IconName, press: action() = noop, bordered: bool = false, disabled: bool = false, testId: string = "")
```

### Calendar

A month of days, to pick one or a few in a row. It suits a date that people choose by looking, such as a trip, a booking or the days a report covers.

```contract
resource time = exactTime()
state leave = ""
state home = ""
action travel(first: string, second: string):
  leave = first
  home = second
view:
  Calendar(label="Trip", today=formatDate(time.epochAtZero, time.utcOffset, "iso"), from=leave, to=home, pick=travel, range=true)
  Text(value=(leave == "" ? "Pick the day you leave." : leave == home ? "Now the day you come home." : `${formatDate(leave, 0, "month-day")} to ${formatDate(home, 0, "month-day")}`), size=TextSize.Small, tone=TextTone.Muted)
```

- Days are text, as Exact writes them: `"2026-03-09"`. Without `range`, `pick` gets the same day twice.
- `today` comes from your app's root, because Exact lets nothing else read the clock. Pass it down as a prop, or with `provide`.
- `max` is the last day that can be picked. Set `monday` to start the week there.
- The arrow keys move between days, and Tab goes to the chosen one.

```text
Calendar(label: string, today: string, from: string, to: string, pick: action(string, string), range: bool = false, max: string = "", monday: bool = false, testId: string = "calendar", style: sizing?)
```

### Card

A bordered surface that groups related content. It sets one subject apart from the rest of the page, such as a plan, a project or a short form.

```contract
Card(title="Mars, one way", description="Seven months, window seat."):
  column(gap=8):
    Button(label="Book the seat")
    Button(label="Compare planets", variant=ButtonVariant.Outline)
```

- Its parts sit 24px apart. Put things that belong closer together in a `column` with a smaller `gap`.
- Leave `title` and `description` out for a plain surface.

```text
Card(title: string = "", description: string = "", testId: string = "", style: sizing?)  // takes indented content
```

### Checkbox

A choice that takes effect when a form is sent. It suits terms to agree to, and lists where people tick as many as they like.

```contract
state terms = true
state window = false
state pets = false
view:
  Checkbox(bind=terms, label="Accept the flight rules", help="You can read them again on board.")
  Checkbox(bind=window, label="I'd like a window seat")
  Checkbox(bind=pets, label="Travel with a pet", disabled=true)
```

- Screen readers say "pressed" rather than "checkbox": Exact reserves that role for native controls, and iOS has none.

```text
Checkbox(label: string, checked: bool, change: action(bool), help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```

### Collapsible

A title that opens and closes the content under it. It keeps extra settings or details out of the way until someone asks for them.

```contract
state open = true
view:
  Collapsible(bind=open, title="Jupiter's largest moons"):
    if open:
      column(gap=8):
        for moon in ["Ganymede", "Callisto", "Io", "Europa"] key=moon:
          Text(value=moon, tone=TextTone.Muted)
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.

```text
Collapsible(title: string, open: bool, change: action(bool), testId: string = "collapsible", style: sizing?)  // bind replaces open and its action, takes indented content
```

### Color Picker

A colour, picked on strips or typed as hex. It suits a brand colour, a label or a theme that people make their own.

```contract
state hull = "#2563eb"
view:
  ColorPicker(bind=hull, label="Hull", testId="hull", swatches=["#2563eb", "#7c3aed", "#e11d48", "#ea580c", "#16a34a"])
  box(height=72, border-radius=12, background-color=hull)
```

- The field takes six hex digits and nothing else. Your state only ever gets a whole colour, such as `#2563eb`.
- The web and Android draw strips to slide on. iOS and macOS show their own sliders.
- On Android the panel opens in the page and moves what follows down, because Android draws text fields over everything else.
- Give `testId` when there is more than one on a page: it must be unique.

```text
ColorPicker(label: string, value: string, change: action(string), swatches: string[] = [], help: string = "", disabled: bool = false, testId: string = "color", style: sizing?)  // bind replaces value and its action
```

### Context Menu

Actions for the thing it holds. It gives files, messages and rows their shortcuts without a button on each one.

```contract
state done = "Right-click the name"
action act(value: string):
  done = value
view:
  ContextMenu(label="Photo actions", select=act, items=[
    MenuItem(value="Shared", label="Share"),
    MenuItem(value="Renamed", label="Rename"),
    MenuItem(value="Deleted", label="Delete", destructive=true)
  ]):
    Text(value="Saturn, from the window")
  Text(value=done, size=TextSize.Small, tone=TextTone.Muted)
```

- It opens on a right click, and from the button beside it.
- A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there.

```text
ContextMenu(label: string, items: MenuItem[], select: action(string), testId: string = "context-menu")  // takes indented content
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```

### Dialog

A panel over the page. On iOS it is a sheet. It suits a short task that shouldn't take people away from where they are, such as renaming a project.

```contract
state ship = "Swift"
action edit:
  showModal("rename-ship")
view:
  Heading(value=ship, level=3)
  Button(label="Rename the ship", variant=ButtonVariant.Outline, press=edit)
  Dialog(id="rename-ship", title="Rename the ship", description="The crew sees the new name at once."):
    Input(bind=ship, label="Name")
```

- Open it with `showModal("id")` and close it with `close("id")`. It has a Close button, and Escape or a press outside closes it too.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
Dialog(id: string, title: string, description: string = "", closeLabel: string = "Close", closed: action() = noop)  // takes indented content
```

### Empty State

What to show in place of an empty list. It tells people why nothing is there and gives them a first step, on a new account or after a search with no results.

```contract
state signals = 0
action listen:
  signals = 1
view:
  if signals == 0:
    EmptyState(title="No signals yet", description="Point the dish at the sky and listen.", icon=IconName.Search, actionLabel="Listen", action=listen)
  else:
    Alert(title="Signal received", description="It says hello.", variant=AlertVariant.Success)
```

```text
EmptyState(title: string, description: string = "", icon: IconName = IconName.Info, actionLabel: string = "", action: action() = noop, testId: string = "empty", style: sizing?)
```

### Form Field

A title, help and error around a control of your own. It gives a slider, a switch or a control you made the same frame as the library's own fields.

```contract
state crew = 2
action fewer:
  crew = crew - 1
action more:
  crew = crew + 1
view:
  FormField(label="Crew", help="A capsule holds four."):
    row(gap=12, align-items="center"):
      IconButton(label="One fewer", icon=IconName.Minus, bordered=true, disabled=(crew == 1), press=fewer)
      Text(value=`${crew}`, strong=true)
      IconButton(label="One more", icon=IconName.Plus, bordered=true, disabled=(crew == 4), press=more)
```

- Input, Textarea and Select already have a title, help and error.
- Give your control its own name: screen readers skip the title here, so they don't read it twice.

```text
FormField(label: string, help: string = "", error: string = "", testId: string = "", style: sizing?)  // takes indented content
```

### Hover Card

More about a name, on hover or press. It gives a quick look at a person or a project without leaving the page.

```contract
HoverCard(label="@ada", title="Ada Lovelace", description="Wrote the first program, a century before the first computer.", initials="AL")
```

- Phones have no hover, so a press opens and closes it.

```text
HoverCard(label: string, title: string, description: string = "", initials: string = "", src: string = "", testId: string = "hover-card")
```

### Icon

Line icons from Lucide, in the text colour. It helps people find an action or a row at a glance, best with words beside it.

```contract
row(gap=24, flex-wrap="wrap", justify-content="center"):
  Icon(name=IconName.Search, label="Search")
  Icon(name=IconName.Star, label="Favourite")
  Icon(name=IconName.Mail, label="Messages")
  Icon(name=IconName.Moon, label="Night")
  Icon(name=IconName.Settings, label="Settings")
```

- `name` can be written out or come from your state. To let people choose one, use Icon Picker.
- Without a `label` the icon is decoration, and screen readers skip it.

```text
Icon(name: IconName, size: number = 20, label: string = "")
IconName: IconName.Check | IconName.Close | IconName.Plus | IconName.Minus | IconName.Search | IconName.ChevronDown | IconName.ChevronUp | IconName.ChevronRight | IconName.ArrowLeft | IconName.ArrowRight | IconName.Info | IconName.Settings | IconName.LogOut | IconName.User | IconName.Mail | IconName.Lock | IconName.Alert | IconName.CircleCheck | IconName.CircleX | IconName.More | IconName.Sun | IconName.Moon | IconName.Copy | IconName.Star | IconName.Pencil | IconName.Menu | IconName.Link | IconName.ChevronLeft | IconName.ArrowUp | IconName.Eye | IconName.EyeOff | IconName.Calendar | IconName.Package | IconName.Send | IconName.Dollar | IconName.Image | IconName.Camera | IconName.Paperclip | IconName.Mic | IconName.AudioLines
```

### Icon Picker

One of the icons, picked from a panel of them all. It lets people give a project, a list or a folder a face of its own.

```contract
state badge = IconName.Star
view:
  IconPicker(bind=badge, label="Mission badge")
  row(gap=12, align-items="center"):
    Icon(name=badge, size=32)
    IconButton(label="Badge", icon=badge, bordered=true)
```

- It offers the icons that Lightspeed has, and gives you an `IconName`.
- Give each one on a page its own `testId`.

```text
IconPicker(label: string, value: IconName, change: action(IconName), help: string = "", disabled: bool = false, testId: string = "icon", style: sizing?)  // bind replaces value and its action
```

### Input

One line of text. It takes a name, an email, a password or a search.

```contract
state email = ""
view:
  Input(bind=email, label="Email", kind=InputKind.Email, autocomplete="email", placeholder="ada@example.com", help="We send your boarding pass here.")
```

- `kind` picks the keyboard. `autocomplete` takes HTML's names.
- Set `reveal` on a password to give it a button that shows what was typed.
- Give it an `id` to move there with `focus("id")`.

```text
Input(label: string, value: string, edit: action(string), submit: action() = noop, kind: InputKind = InputKind.Plain, autocomplete: string = "", placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, reveal: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
InputKind: InputKind.Plain | InputKind.Email | InputKind.Password | InputKind.Search | InputKind.Phone | InputKind.Url | InputKind.Code
```

### Label

The title of a control of your own. It names a slider, a group of options or anything else that has no title built in.

```contract
state suit = "Orange"
action pick(colour: string):
  suit = colour
view:
  Label(value="Suit colour", id="suit-colour")
  row(role="group", aria-labelledby="suit-colour", gap=10):
    for colour in ["Orange", "Green", "Blue"] key=colour:
      button(
        press=pick(colour), aria-label=colour, aria-pressed=(colour == suit), appearance="none", cursor="pointer",
        width=32, height=32, border-radius=16, opacity=(colour == suit ? 1 : 0.35),
        background-color=(colour == "Orange" ? "#ff5a36" : colour == "Green" ? "#1f9d61" : "#3b6cf6")
      )
  Text(value=suit, size=TextSize.Small, tone=TextTone.Muted)
```

- Lightspeed's fields have their titles built in.

```text
Label(value: string, id: string = "", disabled: bool = false)
```

### Link

Goes to a route or a web address. It takes people somewhere, from a menu or in the middle of a page. To do something in place, a Button is the better choice.

```contract
Link(label="Exact on GitHub", href="https://github.com/expo/exact")
```

```text
Link(label: string, href: string, testId: string = "")
```

### List

Rows of one kind. It suits settings, contacts and other short sets that people read from top to bottom.

```contract
state trip = ""
action open(id: string):
  trip = id
view:
  List(label="Trips", pressable=true, select=open, items=[
    ListItem(id="Moon", title="Moon", detail="Three days", value="2 seats"),
    ListItem(id="Mars", title="Mars", detail="Seven months", value="5 seats"),
    ListItem(id="Titan", title="Titan", detail="Seven years")
  ])
  Text(value=(trip == "" ? "Pick a trip" : `You picked ${trip}`), size=TextSize.Small, tone=TextTone.Muted)
```

- It draws every row and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.

```text
List(label: string, items: ListItem[], pressable: bool = false, select: action(string) = noop, testId: string = "list", style: sizing?)
ListItem(id: string, title: string, detail: string = "", value: string = "")  // a record
```

### Dropdown Menu

A button that opens a menu. It keeps the actions people need less often behind one button, such as Rename, Duplicate and Delete.

```contract
state by = "distance"
action sort(value: string):
  by = value
view:
  Menu(id="sort-planets", label="Sort by", value=by, select=sort, items=[
    MenuItem(value="distance", label="Distance"),
    MenuItem(value="size", label="Size"),
    MenuItem(value="moons", label="Moons")
  ])
  Text(value=`Planets by ${by}`, size=TextSize.Small, tone=TextTone.Muted)
```

- Give `value` to show a tick beside the current choice.
- `id` must be written out and be unique on the page.
- iOS and macOS show their own menu, and Android opens a list in the middle of the screen. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it.

```text
Menu(id: string, label: string, items: MenuItem[], select: action(string), value: string = "", testId: string = "")
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```

### Menubar

Menus side by side. It suits apps with many commands, such as an editor, where people expect File, Edit and View.

```contract
state did = "Nothing done yet"
action act(value: string):
  did = value
view:
  Menubar(label="Flight plan"):
    Menu(id="plan-file", label="File", select=act, items=[MenuItem(value="New plan", label="New plan"), MenuItem(value="Saved", label="Save")])
    Menu(id="plan-edit", label="Edit", select=act, items=[MenuItem(value="Undone", label="Undo"), MenuItem(value="Cleared", label="Clear", destructive=true)])
  Text(value=did, size=TextSize.Small, tone=TextTone.Muted)
```

- This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button.

```text
Menubar(label: string, testId: string = "")  // takes indented content
```

### Password Strength

How good a password is, while it is typed. It goes under the field of a new password, so that people see what a better one would have before they send it.

```contract
state secret = ""
view:
  Input(bind=secret, label="New password", kind=InputKind.Password, autocomplete="new-password", reveal=true)
  PasswordStrength(value=secret)
```

- Length counts most: a long password scores well with letters alone.
- It refuses nothing. `least` is what your form asks for, and your server must check it again.
- The sign up and reset password forms already have it.

```text
PasswordStrength(value: string, least: number = 8, testId: string = "strength", style: sizing?)
```

### Popover

A panel under a button, for anything. It holds a few settings or a small form that belong to one button, with the page still in view.

```contract
state open = false
state width = "40"
view:
  Popover(bind=open, label="Porthole size"):
    if open:
      Input(bind=width, label="Width", help="In centimetres.")
  Text(value=`${width} cm wide`, size=TextSize.Small, tone=TextTone.Muted)
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.
- The button, Escape or a press elsewhere closes it. To close it from inside, set your state to false.
- `testId` must be unique on the page: the panel uses it to find its place.
- Set `end` when the button is near the far edge of the window: the panel then opens towards the middle.

```text
Popover(label: string, open: bool, change: action(bool), end: bool = false, testId: string = "popover")  // bind replaces open and its action, takes indented content
```

### Progress

How far along something is. It suits uploads, downloads and steps, where you know how much is left. When you don't, a Spinner is the honest one.

```contract
state fuel = 40
action fill:
  fuel = fuel == 100 ? 0 : fuel + 20
view:
  Progress(label="Fuel", value=fuel)
  Button(label=(fuel == 100 ? "Empty the tank" : "Add fuel"), variant=ButtonVariant.Outline, press=fill)
```

- iOS and macOS show their own bar. macOS draws it in the system's accent colour.

```text
Progress(label: string, value: number, max: number = 100, testId: string = "", style: sizing?)
```

### Radio Group

One choice out of a few. It shows every option at once, so people can compare them, such as delivery times or plans.

```contract
state seat = "window"
view:
  RadioGroup(bind=seat, label="Seat", options=[
    RadioOption(value="window", label="Window"),
    RadioOption(value="aisle", label="Aisle"),
    RadioOption(value="wing", label="On the wing")
  ])
```

- Tab moves between the options, and arrow keys don't.
- Screen readers say "selected" rather than "radio button".

```text
RadioGroup(label: string, value: string, change: action(string), options: RadioOption[], help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
RadioOption(value: string, label: string)  // a record
```

### Select

One choice from a list. It saves room when there are more options than you want to show, such as countries or time zones.

```contract
state place = ""
view:
  Select(bind=place, id="place", label="Destination", placeholder="Where to?", options=[
    SelectOption(value="moon", label="Moon"),
    SelectOption(value="mars", label="Mars"),
    SelectOption(value="europa", label="Europa"),
    SelectOption(value="titan", label="Titan")
  ])
```

- `placeholder` shows while `value` is none of the options.
- The web draws the list. iOS and macOS open their own menu, with a tick beside the choice. Android opens the list in the middle of the screen.
- `id` must be written out and be unique on the page.

```text
Select(id: string, label: string, options: SelectOption[], value: string, change: action(string), placeholder: string = "Select an option", help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
SelectOption(value: string, label: string)  // a record
```

### Separator

A line between things. It splits groups that space alone doesn't keep apart, such as two parts of a menu.

```contract
column(gap=4):
  Text(value="Lightspeed", strong=true)
  Text(value="One set of components, made for Exact.", size=TextSize.Small, tone=TextTone.Muted)
Separator()
row(gap=16, align-items="center"):
  Text(value="Web", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="iOS", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="macOS", size=TextSize.Small)
Separator(label="or all of them")
```

```text
Separator(vertical: bool = false, label: string = "")
```

### Skeleton

A grey shape in the place of loading content. It suits a first load when you know the layout that is coming, such as a profile or a list, so the page doesn't jump when the content lands.

```contract
state landed = false
action toggle:
  landed = !landed
view:
  if landed:
    Reveal():
      row(gap=16, align-items="center"):
        Avatar(initials="AL", size=3)
        column(gap=4):
          Text(value="Ada Lovelace", strong=true)
          Text(value="Back from orbit", size=TextSize.Small, tone=TextTone.Muted)
  else:
    row(gap=16, align-items="center"):
      box(display="grid", width=48, height=48):
        Skeleton(round=true)
      column(flex=1, gap=8):
        Skeleton()
        box(width="70%"):
          Skeleton()
  Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)
```

- Screen readers skip it, so also say that something is loading, with a Spinner or a line of text.
- Put what has loaded in a `Reveal`, so that it fades in rather than snaps into place. Your app decides when to swap the two.
- Set `still` on both for readers who ask for less motion. See Spinner.

```text
Skeleton(round: bool = false, still: bool = false, testId: string = "", style: sizing?)
Reveal(still: bool = false, testId: string = "", style: sizing?)  // takes indented content
```

### Slider

A number between two ends. It suits values that people set by feel, such as volume or brightness.

```contract
state thrust = 60
view:
  Slider(bind=thrust, label="Thrust", step=5, unit="%")
```

- This is the platform's own control. On the web it takes your theme's main colour, and elsewhere the accent colour.
- Android has no slider. For an app that lists Android in `app.json`, `sync` puts in a slider that Lightspeed draws, with a − and a + button beside it. The app gets it on every platform.

```text
Slider(label: string, value: number, change: action(number), min: number = 0, max: number = 100, step: number = 1, unit: string = "", help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
```

### Spinner

Work of unknown length. It suits a short wait, such as a button that is saving or a page that is on its way.

```contract
Spinner(label="Aligning the dish")
```

- It turns until you set `still`. To follow Reduce Motion, declare `type Media = { prefersReducedMotion: bool }` and `resource media = exactViewport() as shape Media`, then pass `still=media.prefersReducedMotion`.
- Lightspeed doesn't do that for you, because it stops every `exact test web` in the app with Exact 0.1.0.

```text
Spinner(label: string, still: bool = false, testId: string = "")
```

### Switch

A setting that takes effect at once. It turns something on or off with no Save button, such as notifications or dark mode.

```contract
state airplane = true
state gravity = false
view:
  Switch(bind=airplane, label="Airplane mode", help="Also works in rockets.")
  Switch(bind=gravity, label="Artificial gravity")
```

- iOS and macOS show their own switch, in its accent colour. Browsers other than Safari have none, and neither has Android, so there Lightspeed draws it in your theme's colours.
- In an app with routes, this and the other components that differ by platform stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works.

```text
Switch(label: string, checked: bool, change: action(bool), help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```

### Table

Facts in rows and columns. It lets people compare things by the same facts, such as invoices, members or prices.

```contract
Table(label="Planets", columns=[
  TableColumn(key="planet", label="Planet"),
  TableColumn(key="moons", label="Moons", numeric=true),
  TableColumn(key="day", label="Day", numeric=true)
], rows=[
  TableRow(id="earth", cells=["Earth", "1", "24 h"]),
  TableRow(id="mars", cells=["Mars", "2", "25 h"]),
  TableRow(id="jupiter", cells=["Jupiter", "95", "10 h"])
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

Views that share one place. It suits a few parts of one subject that people look at one at a time, such as Account and Password.

```contract
state tab = "crew"
view:
  Tabs(bind=tab, id="flight", label="Flight", tabs=[
    TabOption(value="crew", label="Crew"),
    TabOption(value="cargo", label="Cargo")
  ]):
    Card(title=(tab == "crew" ? "Two on board" : "Forty kilos"), description=(tab == "crew" ? "Ada flies, Grace navigates." : "Mostly snacks."))
```

```text
Tabs(id: string, label: string, tabs: TabOption[], value: string, change: action(string), style: sizing?)  // bind replaces value and its action, takes indented content
TabOption(value: string, label: string)  // a record
```

### Text and Heading

Words, in sizes that follow the reader's settings. They carry everything people read, from a page's title to the small print.

```contract
Heading(value="Seat 4A", level=2)
Text(value="Your seat faces the Earth for most of the flight.")
Text(value="Boards at 08:40.", size=TextSize.Small, tone=TextTone.Muted)
```

- Sizes are in rem, so text follows the reader's own text size.
- `Heading` has no `tone` or `style`: its level sets how it looks.
- Give either a `testId` to find it in a test. It changes nothing on the page.
- Both keep the last words of a text together, so that no line has one word alone. `tidy` does that for a text you draw yourself: `text(tidy(body))`.

```text
Text(value: string, size: TextSize = TextSize.Body, tone: TextTone = TextTone.Default, strong: bool = false, testId: string = "", style: sizing?)
TextSize: TextSize.Small | TextSize.Body | TextSize.Lead
TextTone: TextTone.Default | TextTone.Muted | TextTone.Destructive
Heading(value: string, level: number = 2, testId: string = "")
```

### Textarea

Several lines of text. It gives people room for a message, a note or a bio.

```contract
state log = ""
view:
  Textarea(bind=log, label="Captain's log", placeholder="Quiet day. Saw a comet.", rows=4)
```

```text
Textarea(label: string, value: string, edit: action(string), rows: number = 2, placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
```

### Toast

A short message that leaves by itself. It confirms something that just happened and needs no answer, such as a saved change.

```contract
state message = ""
action save:
  message = "Course saved."
action dismiss:
  message = ""
view:
  Button(label="Save the course", variant=ButtonVariant.Outline, press=save)
  Toast(message=message, dismiss=dismiss)
```

- Put it in the app's root, after the `outlet`: Exact runs its timer only there.
- `above` lifts it by that many pixels, for a screen that keeps a bar or a field at its bottom.

```text
Toast(message: string, dismiss: action(), dismissLabel: string = "Dismiss", above: number = 0, testId: string = "toast")
```

### Toggle

A button that stays pressed. It suits a state that people flip often, such as bold text, mute or a favourite.

```contract
state lights = true
state music = false
view:
  row(gap=8):
    Toggle(bind=lights, label="Lights", bordered=true)
    Toggle(bind=music, label="Music", bordered=true)
```

- For a setting, use Switch.
- Set `bordered` to give it an edge.

```text
Toggle(label: string, pressed: bool, change: action(bool), bordered: bool = false, disabled: bool = false, testId: string = "")  // bind replaces pressed and its action
```

### Toggle Group

Toggles that belong together. It suits a small set in a toolbar, such as left, centre and right.

```contract
state days = ["mon", "wed"]
view:
  ToggleGroup(bind=days, label="Days", multiple=true, options=[
    ToggleOption(value="mon", label="Mon"),
    ToggleOption(value="tue", label="Tue"),
    ToggleOption(value="wed", label="Wed"),
    ToggleOption(value="thu", label="Thu")
  ])
```

- One at most is pressed. Set `multiple` to allow several.
- It shows 50 options at most.

```text
ToggleGroup(label: string, options: ToggleOption[], values: string[], change: action(string[]), multiple: bool = false, disabled: bool = false, testId: string = "toggles")  // bind replaces values and its action
ToggleOption(value: string, label: string)  // a record
```

### Tooltip

A small info button that explains something. It explains a word or a setting that might puzzle someone, without filling the page with help.

```contract
row(gap=6, align-items="center"):
  Text(value="4 light-years")
  Tooltip(label="About light-years", value="How far light goes in a year.")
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
- Once someone types a password, the form shows how strong it is: see Password Strength.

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
ResetPasswordForm(submit: action(string, string), title: string = "Reset password", description: string = "Enter the code sent to your email and set a new password", least: number = 8, busy: bool = false, error: string = "", testId: string = "reset", style: sizing?)
```

### Social connections

Buttons for Apple, Google and GitHub.

```contract
state said = ""
action pick(name: string):
  said = name
view:
  SocialConnections(select=pick)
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
  row(justify-content="flex-end"):
    UserMenu(name="Ada Lovelace", detail="ada@example.com", initials="AL", manage=manage, signOut=signOut)
```

- The panel lines up with the end of the picture, for the corner of a page. Set `start` when it sits on the left.
- Set `addAccount` and `add` for a row that adds an account.

```text
UserMenu(name: string, detail: string, initials: string, manage: action(), signOut: action(), src: string = "", addAccount: bool = false, add: action() = noop, start: bool = false, testId: string = "user-menu")
```
