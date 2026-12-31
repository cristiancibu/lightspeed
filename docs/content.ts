// What the docs say about each component. Each example is also the demo above
// it: `demo.ts` makes an app of them all. Props come from the source, and
// `bun run docs:check` compiles every example on web, iOS, macOS and Android.
/** A demo of its own further down a page, with its code. */
export type Example = {
  /** Unique among all demos. */
  slug: string
  title: string
  text?: string
  width?: number
  height?: number
  /** Named styles for the `style` prop, which go above the component. Their names are unique among all demos. */
  styles?: string
  state?: string
  view: string
}
export type Page = {
  slug: string
  title: string
  summary: string
  /** Where it fits, said as part of the description. */
  use?: string
  /** The demo's widest, in pixels. Without it, the demo is as wide as what it holds. */
  width?: number
  /** The demo's height in the page, in pixels. */
  height?: number
  /** The button to press for the page's link picture, when the component starts closed. */
  open?: string
  /** Runs in the app's root, where Exact keeps its timers. */
  root?: boolean
  /** Components and types whose source is documented. */
  of: string[]
  /** `state` and `action` lines, then what goes in the view. */
  state?: string
  view: string
  /** What else to show, below the first example. */
  more?: Example[]
  notes?: string[]
}

export const components: Page[] = [
  { slug: "accordion", title: "Accordion", summary: "Titles that each open their own text.", use: "It suits questions and answers, or details that most people skip.", width: 440, of: ["Accordion", "AccordionItem"],
    view: `Accordion(start="speed", items=[
  AccordionItem(id="speed", title="How fast is light?", body="About 300,000 kilometres a second: seven times round the Earth."),
  AccordionItem(id="sun", title="How old is sunlight?", body="A little over eight minutes when it reaches you."),
  AccordionItem(id="ship", title="Can a ship go that fast?", body="No. Anything with mass would need endless energy.")
])`, notes: ["One item is open at a time. Set `multiple` to let several stay open.", "It shows 50 items at most. For content that isn't text, use Collapsible."] },
  { slug: "alert", title: "Alert", summary: "A message that stays in the page.", use: "It suits news that someone needs while they work, such as a failed payment or a trial that is about to end.", width: 440, of: ["Alert", "AlertVariant"],
    view: `Alert(title="Launch moved to 09:40", description="Boarding starts an hour before.")
Alert(title="Strong winds", description="Keep your helmet on.", variant=AlertVariant.Warning)
Alert(title="Lost contact with the probe", variant=AlertVariant.Destructive)`,
    notes: ["Set `live` when the message appears after an action, so that screen readers read it out.", "To ask a question use Alert Dialog. For a message that leaves by itself use Toast."] },
  { slug: "alert-dialog", title: "Alert Dialog", summary: "A yes or no question that must be answered.", use: "Keep it for steps that can't be undone, such as deleting an account.", open: "Abort launch", of: ["AlertDialog"],
    state: `state status = "Ready for launch"
action ask:
  showModal("abort-launch")
action abort:
  close("abort-launch")
  status = "Launch aborted"`,
    view: `Button(label="Abort launch", press=ask, variant=ButtonVariant.Destructive)
Text(value=status, size=TextSize.Small, tone=TextTone.Muted)
AlertDialog(id="abort-launch", title="Abort the launch?", description="The next window is in 26 months.", confirmLabel="Abort", confirm=abort, destructive=true)`,
    notes: ["iOS and macOS show their own alert. The web draws one in your theme's look, and a press outside doesn't close it.", "`id` must be written out and be unique on the page. In a route, the web build needs `\"web_mounted_references\": true` in `app.json`."] },
  { slug: "aspect-ratio", title: "Aspect Ratio", summary: "Keeps its content in one shape at any width.", use: "With it, pictures, videos and maps keep their place while they load.", width: 300, height: 440, of: ["AspectRatio"],
    state: `state shape = "wide"`,
    view: `Tabs(bind=shape, id="shape", label="Shape", tabs=[
  TabOption(value="wide", label="16 / 9"),
  TabOption(value="photo", label="4 / 3"),
  TabOption(value="square", label="1 / 1")
]):
  AspectRatio(ratio=(shape == "wide" ? "16 / 9" : shape == "photo" ? "4 / 3" : "1 / 1")):
    column(flex=1, align-items="center", justify-content="center"):
      Text(value=shape, tone=TextTone.Muted)` },
  { slug: "avatar", title: "Avatar", summary: "A person's picture, or their initials.", use: "It goes wherever a person appears: beside a comment, in a list, or in the corner of an app.", height: 240, of: ["Avatar"],
    view: `row(gap=12, align-items="center"):
  Avatar(initials="EX", src="https://github.com/expo.png", label="Expo")
  Avatar(initials="AL", label="Ada Lovelace")
  Avatar(initials="GH", label="Grace Hopper", size=3)`,
    notes: ["The initials show while the picture loads, and stay if it fails.", "`size` is in rem, so it follows the reader's text size.", "Leave `label` empty when the name is written next to it."] },
  { slug: "badge", title: "Badge", summary: "A short status label.", use: "It marks one thing among others, such as a new message, a paid invoice or a beta feature.", height: 240, of: ["Badge", "BadgeVariant"],
    view: `row(gap=8, flex-wrap="wrap", justify-content="center"):
  Badge(label="New")
  Badge(label="Boarding", variant=BadgeVariant.Secondary)
  Badge(label="Gate 4", variant=BadgeVariant.Outline)
  Badge(label="In orbit", variant=BadgeVariant.Success)
  Badge(label="Delayed", variant=BadgeVariant.Warning)
  Badge(label="Cancelled", variant=BadgeVariant.Destructive)`,
    notes: ["The words must carry the meaning. Colour only supports it."] },
  { slug: "button", title: "Button", summary: "Runs an action.", use: "It saves, sends, adds or deletes. To take someone to another page, a Link is the better choice.", height: 280, of: ["Button", "ButtonVariant", "ButtonSize", "IconButton", "Haptic"],
    state: `state launches = 0
action launch:
  launches = launches + 1
action hold:
  launches = max(0, launches - 1)
action reset:
  launches = 0`,
    view: `row(gap=8, flex-wrap="wrap", justify-content="center"):
  Button(label="Launch", press=launch)
  Button(label="Hold", variant=ButtonVariant.Outline, press=hold)
  IconButton(label="Clear the count", icon=IconName.Close, press=reset)
Text(value=\`Launches: \${launches}\`, size=TextSize.Small, tone=TextTone.Muted)`,
    more: [
      { slug: "button-busy", title: "While it works", root: true, height: 200, text: "Set `busy` while your server answers. The button can't be pressed again, a turning mark takes the place of its icon, and it says `busyLabel`.",
        state: `state joining = false
task join when joining
  after(2200, joined)
action register:
  joining = true
action joined:
  joining = false`,
        view: `row(gap=8, flex-wrap="wrap", justify-content="center"):
  Button(label="Register", press=register, busy=joining, busyLabel="Registering…"):
    Icon(name=IconName.User, size=16)
  Button(label="Save", variant=ButtonVariant.Outline, press=register, busy=joining, busyLabel="Saving…")` },
      { slug: "button-variants", title: "Variants", height: 200, text: "Six looks. Use one `Default` to a view, for its main action, and `Destructive` only for what can't be undone.",
        view: `row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Default")
  Button(label="Secondary", variant=ButtonVariant.Secondary)
  Button(label="Outline", variant=ButtonVariant.Outline)
  Button(label="Ghost", variant=ButtonVariant.Ghost)
  Button(label="Link", variant=ButtonVariant.Link)
  Button(label="Destructive", variant=ButtonVariant.Destructive)` },
      { slug: "button-sizes", title: "Sizes", height: 200, text: "`Medium` is the standard size. All three are a little taller in a window under 640px wide, where people use a finger.",
        view: `row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Small", size=ButtonSize.Small)
  Button(label="Medium", size=ButtonSize.Medium)
  Button(label="Large", size=ButtonSize.Large)` },
      { slug: "button-with-icon", title: "With an icon", height: 200, text: "What you put inside a button goes before its label. An icon of 16 suits every size.",
        view: `row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="New chat", variant=ButtonVariant.Outline):
    Icon(name=IconName.Plus, size=16)
  Button(label="Send"):
    Icon(name=IconName.Send, size=16)` },
      { slug: "button-feedback", title: "Feedback", height: 200, text: "What a press feels like on a phone. Buttons are still unless you give them one. Keep it for a press that matters, such as a payment.",
        view: `row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Light", variant=ButtonVariant.Outline, feedback=Haptic.Light)
  Button(label="Heavy", variant=ButtonVariant.Outline, feedback=Haptic.Heavy)
  Button(label="Success", variant=ButtonVariant.Outline, feedback=Haptic.Success)
  Button(label="Error", variant=ButtonVariant.Outline, feedback=Haptic.Error)` },
      { slug: "button-disabled", title: "Disabled", height: 200, text: "It fades, and can't be pressed.",
        view: `row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Launch", disabled=true)
  Button(label="Hold", variant=ButtonVariant.Outline, disabled=true)
  IconButton(label="Settings", icon=IconName.Settings, bordered=true, disabled=true)` },
      { slug: "button-icon", title: "Icon button", width: 242, height: 380, text: "A square button that shows only an icon. Choose one to see it plain and with `bordered`.",
        state: `state icon = IconName.Star`,
        view: `IconPicker(bind=icon, label="Icon")
row(gap=12, align-items="center"):
  IconButton(label="Plain", icon=icon)
  IconButton(label="Bordered", icon=icon, bordered=true)` }
    ],
    notes: ["`IconButton` needs a `label`, which is its name for screen readers."] },
  { slug: "calendar", title: "Calendar", summary: "A month of days, to pick one or a few in a row.", use: "It suits a date that people choose by looking, such as a trip, a booking or the days a report covers.", width: 280, height: 470, root: true, of: ["Calendar"],
    state: `resource time = exactTime()
state leave = ""
state home = ""
action travel(first: string, second: string):
  leave = first
  home = second`,
    view: `Calendar(label="Trip", today=formatDate(time.epochAtZero, time.utcOffset, "iso"), from=leave, to=home, pick=travel, range=true)
Text(value=(leave == "" ? "Pick the day you leave." : leave == home ? "Now the day you come home." : \`\${formatDate(leave, 0, "month-day")} to \${formatDate(home, 0, "month-day")}\`), size=TextSize.Small, tone=TextTone.Muted)`,
    notes: ["Days are text, as Exact writes them: `\"2026-03-09\"`. Without `range`, `pick` gets the same day twice.", "`today` comes from your app's root, because Exact lets nothing else read the clock. Pass it down as a prop, or with `provide`.", "`max` is the last day that can be picked. Set `monday` to start the week there.", "The arrow keys move between days, and Tab goes to the chosen one."] },
  { slug: "card", title: "Card", summary: "A bordered surface that groups related content.", use: "It sets one subject apart from the rest of the page, such as a plan, a project or a short form.", width: 360, height: 360, of: ["Card"],
    view: `Card(title="Mars, one way", description="Seven months, window seat."):
  column(gap=8):
    Button(label="Book the seat")
    Button(label="Compare planets", variant=ButtonVariant.Outline)`, notes: ["Its parts sit 24px apart. Put things that belong closer together in a `column` with a smaller `gap`.", "Leave `title` and `description` out for a plain surface."] },
  { slug: "checkbox", title: "Checkbox", summary: "A choice that takes effect when a form is sent.", use: "It suits terms to agree to, and lists where people tick as many as they like.", width: 320, of: ["Checkbox"],
    state: `state terms = true
state window = false
state pets = false`,
    view: `Checkbox(bind=terms, label="Accept the flight rules", help="You can read them again on board.")
Checkbox(bind=window, label="I'd like a window seat")
Checkbox(bind=pets, label="Travel with a pet", disabled=true)` },
  { slug: "collapsible", title: "Collapsible", summary: "A title that opens and closes the content under it.", use: "It keeps extra settings or details out of the way until someone asks for them.", width: 320, of: ["Collapsible"],
    state: `state open = true`,
    view: `Collapsible(bind=open, title="Jupiter's largest moons"):
  if open:
    column(gap=8):
      for moon in ["Ganymede", "Callisto", "Io", "Europa"] key=moon:
        Text(value=moon, tone=TextTone.Muted)`, notes: ["Write the `if` yourself. Exact doesn't let a library hide what you put in it."] },
  { slug: "color-picker", title: "Color Picker", summary: "A colour, picked on strips or typed as hex.", use: "It suits a brand colour, a label or a theme that people make their own.", width: 260, height: 420, open: "Hull, open the picker", of: ["ColorPicker"],
    state: `state hull = "#2563eb"`,
    view: `ColorPicker(bind=hull, label="Hull", testId="hull", swatches=["#2563eb", "#7c3aed", "#e11d48", "#ea580c", "#16a34a"])
box(height=72, border-radius=12, background-color=hull)`,
    notes: ["The field takes six hex digits and nothing else. Your state only ever gets a whole colour, such as `#2563eb`.", "The web and Android draw strips to slide on. iOS and macOS show their own sliders.", "On Android the panel opens in the page and moves what follows down, because Android draws text fields over everything else.", "Give `testId` when there is more than one on a page: it must be unique."] },
  { slug: "context-menu", title: "Context Menu", summary: "Actions for the thing it holds.", use: "It gives files, messages and rows their shortcuts without a button on each one.", open: "Photo actions", width: 320, of: ["ContextMenu", "MenuItem", "SubMenuItem"],
    state: `state done = "Right-click the name"
action act(value: string):
  done = value`,
    view: `ContextMenu(label="Photo actions", select=act, items=[
  MenuItem(value="Renamed", label="Rename", icon=some(IconName.Pencil)),
  MenuItem(value="share", label="Share", icon=some(IconName.Share), items=[
    SubMenuItem(value="Mailed", label="Mail"),
    SubMenuItem(value="Link copied", label="Copy link")
  ]),
  MenuItem(value="Deleted", label="Delete", icon=some(IconName.Trash), divider=true, destructive=true)
]):
  Text(value="Saturn, from the window")
Text(value=done, size=TextSize.Small, tone=TextTone.Muted)`, notes: ["It opens on a right click, and from the button beside it.", "A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there.", "Its rows are those of a Menubar: icons, ticks, lines, titles and menus of their own. A `shortcut` is only shown here. Put the same keys on a Menu or a button to make them work."] },
  { slug: "dialog", title: "Dialog", summary: "A panel over the page. On iOS it is a sheet.", use: "It suits a short task that shouldn't take people away from where they are, such as inviting someone to a project.", open: "Invite people", height: 640, width: 400, of: ["Dialog"],
    state: `state email = ""
state role = "edit"
state anyone = false
state guests: string[8] = []
derive ready = email.includes("@")
action open:
  showModal("invite")
action add:
  if ready:
    guests = guests.concat([email.trim()]).slice(0, 8)
    email = ""
action done:
  close("invite")`,
    view: `Card(title="Mission to Mars", description="Launches in 212 days."):
  row(gap=8, align-items="center"):
    Avatar(initials="AL")
    Avatar(initials="GH")
    Text(value=(guests.isEmpty() ? "Two people" : \`\${guests.length + 2} people\`), size=TextSize.Small, tone=TextTone.Muted)
  Button(label="Invite people", press=open):
    Icon(name=IconName.Users, size=16)
Dialog(id="invite", title="Invite people", description="They get an email with a link to the mission."):
  row(gap=8, align-items="flex-end"):
    column(flex=1, min-width=0):
      Input(bind=email, label="Email", kind=InputKind.Email, placeholder="sam@example.com", submit=add)
    Button(label="Add", press=add, variant=ButtonVariant.Secondary, disabled=!ready)
  Select(bind=role, id="invite-role", label="They can", options=[
    SelectOption(value="edit", label="Edit"),
    SelectOption(value="view", label="Only look")
  ])
  List(label="People", items=[
    ListItem(id="ada", title="Ada Lovelace", detail="ada@example.com", value="Owner"),
    ListItem(id="grace", title="Grace Hopper", detail="grace@example.com", value="Can edit")
  ].concat(guests.map(g => ListItem(id=g, title=g, detail="Invited", value=(role == "edit" ? "Can edit" : "Can look")))))
  Switch(bind=anyone, label="Anyone with the link can look")
  row(justify-content="flex-end", gap=8):
    Button(label="Done", press=done)`, notes: ["Open it with `showModal(\"id\")` and close it with `close(\"id\")`. It has a Close button, and Escape or a press outside closes it too.", "Anything can go in it. Put your buttons last, in a `row` with `justify-content=\"flex-end\"`.", "`id` must be written out and be unique on the page. In a route, the web build needs `\"web_mounted_references\": true` in `app.json`."],
    more: [
      { slug: "dialog-small", title: "One question", width: 400, height: 360, text: "A single field is often enough.",
        state: `state ship = "Swift"
action edit:
  showModal("rename-ship")`,
        view: `Heading(value=ship, level=3)
Button(label="Rename the ship", variant=ButtonVariant.Outline, press=edit)
Dialog(id="rename-ship", title="Rename the ship", description="The crew sees the new name at once."):
  Input(bind=ship, label="Name")` }
    ] },
  { slug: "empty-state", title: "Empty State", summary: "What to show in place of an empty list.", use: "It tells people why nothing is there and gives them a first step, on a new account or after a search with no results.", width: 420, of: ["EmptyState"],
    state: `state signals = 0
action listen:
  signals = 1`,
    view: `if signals == 0:
  EmptyState(title="No signals yet", description="Point the dish at the sky and listen.", icon=IconName.Search, actionLabel="Listen", action=listen)
else:
  Alert(title="Signal received", description="It says hello.", variant=AlertVariant.Success)` },
  { slug: "form-field", title: "Form Field", summary: "A title, help and error around a control of your own.", use: "It gives a slider, a switch or a control you made the same frame as the library's own fields.", width: 280, height: 280, of: ["FormField"],
    state: `state crew = 2
action fewer:
  crew = crew - 1
action more:
  crew = crew + 1`,
    view: `FormField(label="Crew", help="A capsule holds four."):
  row(gap=12, align-items="center"):
    IconButton(label="One fewer", icon=IconName.Minus, bordered=true, disabled=(crew == 1), press=fewer)
    Text(value=\`\${crew}\`, strong=true)
    IconButton(label="One more", icon=IconName.Plus, bordered=true, disabled=(crew == 4), press=more)`, notes: ["Input, Textarea and Select already have a title, help and error.", "Give your control its own name: screen readers skip the title here, so they don't read it twice."] },
  { slug: "hover-card", title: "Hover Card", summary: "More about a name, on hover or press.", use: "It gives a quick look at a person or a project without leaving the page.", open: "@ada", width: 320, of: ["HoverCard"],
    view: `HoverCard(label="@ada", title="Ada Lovelace", description="Wrote the first program, a century before the first computer.", initials="AL")`, notes: ["Phones have no hover, so a press opens and closes it."] },
  { slug: "icon", title: "Icon", summary: "Line icons from Lucide, in the text colour.", use: "It helps people find an action or a row at a glance, best with words beside it.", height: 240, of: ["Icon", "IconName"],
    view: `row(gap=24, flex-wrap="wrap", justify-content="center"):
  Icon(name=IconName.Search, label="Search")
  Icon(name=IconName.Star, label="Favourite")
  Icon(name=IconName.Mail, label="Messages")
  Icon(name=IconName.Moon, label="Night")
  Icon(name=IconName.Settings, label="Settings")`, notes: ["`name` can be written out or come from your state. To let people choose one, use Icon Picker.", "Without a `label` the icon is decoration, and screen readers skip it."] },
  { slug: "icon-picker", title: "Icon Picker", summary: "One of the icons, picked from a panel of them all.", use: "It lets people give a project, a list or a folder a face of its own.", width: 242, height: 380, open: "Mission badge, Star", of: ["IconPicker"],
    state: `state badge = IconName.Star`,
    view: `IconPicker(bind=badge, label="Mission badge")
row(gap=12, align-items="center"):
  Icon(name=badge, size=32)
  IconButton(label="Badge", icon=badge, bordered=true)`,
    notes: ["It offers the icons that Lightspeed has, and gives you an `IconName`.", "Give each one on a page its own `testId`."] },
  { slug: "input", title: "Input", summary: "One line of text.", use: "It takes a name, an email, a password or a search.", width: 320, height: 280, of: ["Input", "InputKind"],
    state: `state email = ""`,
    view: `Input(bind=email, label="Email", kind=InputKind.Email, autocomplete="email", placeholder="ada@example.com", help="We send your boarding pass here.")`,
    notes: ["`kind` picks the keyboard. `autocomplete` takes HTML's names.", "Set `reveal` on a password to give it a button that shows what was typed.", "Give it an `id` to move there with `focus(\"id\")`."] },
  { slug: "label", title: "Label", summary: "The title of a control of your own.", use: "It names a slider, a group of options or anything else that has no title built in.", height: 280, of: ["Label"],
    state: `state suit = "Orange"
action pick(colour: string):
  suit = colour`,
    view: `Label(value="Suit colour", id="suit-colour")
row(role="group", aria-labelledby="suit-colour", gap=10):
  for colour in ["Orange", "Green", "Blue"] key=colour:
    button(
      press=pick(colour), aria-label=colour, aria-pressed=(colour == suit), appearance="none", cursor="pointer",
      width=32, height=32, border-radius=16, opacity=(colour == suit ? 1 : 0.35),
      background-color=(colour == "Orange" ? "#ff5a36" : colour == "Green" ? "#1f9d61" : "#3b6cf6")
    )
Text(value=suit, size=TextSize.Small, tone=TextTone.Muted)`,
    notes: ["Lightspeed's fields have their titles built in."] },
  { slug: "link", title: "Link", summary: "Goes to a route or a web address.", use: "It takes people somewhere, from a menu or in the middle of a page. To do something in place, a Button is the better choice.", height: 200, of: ["Link"],
    view: `Link(label="Exact on GitHub", href="https://github.com/expo/exact")` },
  { slug: "list", title: "List", summary: "Rows of one kind.", use: "It suits settings, contacts and other short sets that people read from top to bottom.", width: 400, height: 400, of: ["List", "ListItem"],
    state: `state trip = ""
action open(id: string):
  trip = id`,
    view: `List(label="Trips", pressable=true, select=open, items=[
  ListItem(id="Moon", title="Moon", detail="Three days", value="2 seats"),
  ListItem(id="Mars", title="Mars", detail="Seven months", value="5 seats"),
  ListItem(id="Titan", title="Titan", detail="Seven years")
])
Text(value=(trip == "" ? "Pick a trip" : \`You picked \${trip}\`), size=TextSize.Small, tone=TextTone.Muted)`, notes: ["It draws every row and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`."] },
  { slug: "menu", title: "Dropdown Menu", summary: "A button that opens a menu.", use: "It keeps the actions people need less often behind one button, such as Rename, Duplicate and Delete.", open: "Sort by", height: 360, width: 180, of: ["Menu", "MenuItem", "SubMenuItem"],
    state: `state by = "distance"
action sort(value: string):
  by = value`,
    view: `Menu(id="sort-planets", label="Sort by", value=by, select=sort, items=[
  MenuItem(value="distance", label="Distance"),
  MenuItem(value="size", label="Size"),
  MenuItem(value="moons", label="Moons")
])
Text(value=\`Planets by \${by}\`, size=TextSize.Small, tone=TextTone.Muted)`, notes: ["Give `value` to show a tick beside the current choice.", "`id` must be written out and be unique on the page.", "iOS and macOS show their own menu, and Android opens a list in the middle of the screen. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it.", "Its rows take icons, shortcuts, ticks, lines, titles and menus of their own. The page of Menubar shows them all."],
    more: [
      { slug: "menu-actions", title: "Actions", open: "Note", width: 300, height: 340, text: "Without `value` the rows are plain actions. Each can have an icon and a shortcut, and `destructive` makes one red.",
        state: `state done = "Nothing yet"
action act(value: string):
  done = value`,
        view: `Menu(id="note-actions", label="Note", select=act, items=[
  MenuItem(value="Renamed", label="Rename", icon=some(IconName.Pencil)),
  MenuItem(value="Copied", label="Duplicate", icon=some(IconName.Copy), shortcut="Mod+D"),
  MenuItem(value="Pinned", label="Pin", icon=some(IconName.Star), disabled=true),
  MenuItem(value="Deleted", label="Delete", icon=some(IconName.Trash), divider=true, destructive=true)
])
Text(value=done, size=TextSize.Small, tone=TextTone.Muted)` }
    ] },
  { slug: "menubar", title: "Menubar", summary: "Menus side by side.", use: "It suits apps with many commands, such as an editor, where people expect File, Edit and View.", open: "File", width: 420, height: 400, of: ["Menubar", "MenubarMenu", "MenuItem", "SubMenuItem"],
    state: `state did = "Nothing done yet"
state stars = true
action act(value: string):
  match value:
    case "stars":
      stars = !stars
    case _:
      did = value`,
    view: `Menubar(label="Flight plan", order=["plan-file", "plan-edit", "plan-view"]):
  MenubarMenu(id="plan-file", label="File", select=act, items=[
    MenuItem(value="New plan", label="New plan", icon=some(IconName.Plus), shortcut="Mod+J"),
    MenuItem(value="Saved", label="Save", shortcut="Mod+S"),
    MenuItem(value="share", label="Share", icon=some(IconName.Share), divider=true, items=[
      SubMenuItem(value="Mailed", label="Mail", icon=some(IconName.Mail)),
      SubMenuItem(value="Link copied", label="Copy link", icon=some(IconName.Link), shortcut="Mod+Shift+L")
    ]),
    MenuItem(value="Deleted", label="Delete", icon=some(IconName.Trash), divider=true, destructive=true)
  ])
  MenubarMenu(id="plan-edit", label="Edit", select=act, items=[
    MenuItem(value="Undone", label="Undo", shortcut="Mod+Z"),
    MenuItem(value="Redone", label="Redo", shortcut="Mod+Shift+Z", disabled=true)
  ])
  MenubarMenu(id="plan-view", label="View", select=act, items=[
    MenuItem(value="stars", label="Show stars", checked=some(stars)),
    MenuItem(value="Mars", label="To Mars", heading="Recent"),
    MenuItem(value="Titan", label="To Titan")
  ])
Text(value=did, size=TextSize.Small, tone=TextTone.Muted)`,
    more: [
      { slug: "menubar-nested", title: "A menu inside a menu", open: "File", width: 460, height: 320, text: "Give a row `items`, and it opens a menu of its own. It goes one level deep. The row itself is then never picked, so its `value` only has to be different from the others.",
        state: `state sent = "Not sent yet"
action send(value: string):
  sent = value`,
        view: `Menubar(label="Photo", order=["photo-file"]):
  MenubarMenu(id="photo-file", label="File", select=send, items=[
    MenuItem(value="Opened", label="Open"),
    MenuItem(value="export", label="Export as", items=[
      SubMenuItem(value="Sent as PNG", label="PNG"),
      SubMenuItem(value="Sent as JPEG", label="JPEG"),
      SubMenuItem(value="Sent as PDF", label="PDF", divider=true)
    ])
  ])
Text(value=sent, size=TextSize.Small, tone=TextTone.Muted)` },
      { slug: "menubar-shortcuts", title: "Shortcuts", open: "Edit", width: 380, height: 300, text: "Write `shortcut=\"Mod+R\"` and the row shows ⌘R at its end. `Mod` is ⌘ on Apple's systems and Ctrl elsewhere, and `Mod+Shift+R` adds Shift. The keys also work while the menu is closed: click beside the menu here and press them.",
        state: `state pressed = "Press ⌘K or ⇧⌘K"
action press(value: string):
  pressed = value`,
        view: `Menubar(label="Text", order=["text-edit"]):
  MenubarMenu(id="text-edit", label="Edit", select=press, items=[
    MenuItem(value="Link added", label="Add a link", shortcut="Mod+K"),
    MenuItem(value="Link removed", label="Remove the link", shortcut="Mod+Shift+K")
  ])
Text(value=pressed, size=TextSize.Small, tone=TextTone.Muted)` },
      { slug: "menubar-ticks", title: "Ticks and sections", open: "View", width: 380, height: 420, text: "`checked=some(true)` puts a tick on a row, for something that is on or off. For one choice out of several, give the menu a `value` instead, as on the page of Dropdown Menu. `heading` starts a section with a title, and `divider` draws a line above a row.",
        state: `state grid = true
state names = false
action turn(value: string):
  if value == "grid":
    grid = !grid
  elif value == "names":
    names = !names`,
        view: `Menubar(label="Map", order=["map-view"]):
  MenubarMenu(id="map-view", label="View", select=turn, items=[
    MenuItem(value="grid", label="Grid", heading="Show", checked=some(grid)),
    MenuItem(value="names", label="Names of stars", checked=some(names)),
    MenuItem(value="closer", label="Closer", heading="Zoom"),
    MenuItem(value="further", label="Further")
  ])
Text(value=(grid ? "The grid is on" : "The grid is off"), size=TextSize.Small, tone=TextTone.Muted)` }
    ],
    notes: ["On the web, an open menu gives way to the next one as the pointer moves over them. Arrow keys move through the rows and into a menu inside a menu. List the ids of the menus in `order`, and the left and right arrows go from one menu to the next too.", "For the shortcuts to work in a browser, add `\"web_shortcuts\": {}` to `app.json`. Apps made with `bun run lightspeed new` have it.", "The keys that work are `Mod` or `Mod+Shift` with a letter, `Mod` with a digit, and `Mod` with Enter, Backspace, a comma or a slash. Browsers keep some for themselves, such as ⌘T, ⌘W and ⌘N.", "iOS, macOS and Android show menus of their own. There, the rows of a menu inside a menu stand in the same list, under its title. An icon shows where the system has one that matches. iPhones don't show the keys.", "`id` must be written out and be unique on the page, and so must each `value` in a menu.", "This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button."] },
  { slug: "password-strength", title: "Password Strength", summary: "How good a password is, while it is typed.", use: "It goes under the field of a new password, so that people see what a better one would have before they send it.", width: 320, height: 400, of: ["PasswordStrength"],
    state: `state secret = ""`,
    view: `Input(bind=secret, label="New password", kind=InputKind.Password, autocomplete="new-password", reveal=true)
PasswordStrength(value=secret)`,
    notes: ["Length counts most: a long password scores well with letters alone.", "It refuses nothing. `least` is what your form asks for, and your server must check it again.", "The sign up and reset password forms already have it."] },
  { slug: "popover", title: "Popover", summary: "A panel under a button, for anything.", use: "It holds a few settings or a small form that belong to one button, with the page still in view.", open: "Porthole size", height: 380, width: 320, of: ["Popover"],
    state: `state open = false
state width = "40"`,
    view: `Popover(bind=open, label="Porthole size"):
  if open:
    Input(bind=width, label="Width", help="In centimetres.")
Text(value=\`\${width} cm wide\`, size=TextSize.Small, tone=TextTone.Muted)`, notes: ["Write the `if` yourself. Exact doesn't let a library hide what you put in it.", "The button, Escape or a press elsewhere closes it. To close it from inside, set your state to false.", "`testId` must be unique on the page: the panel uses it to find its place.", "Set `end` when the button is near the far edge of the window: the panel then opens towards the middle."] },
  { slug: "progress", title: "Progress", summary: "How far along something is.", use: "It suits uploads, downloads and steps, where you know how much is left. When you don't, a Spinner is the honest one.", width: 320, height: 280, of: ["Progress"],
    state: `state fuel = 40
action fill:
  fuel = fuel == 100 ? 0 : fuel + 20`,
    view: `Progress(label="Fuel", value=fuel)
Button(label=(fuel == 100 ? "Empty the tank" : "Add fuel"), variant=ButtonVariant.Outline, press=fill)`,
    notes: ["iOS and macOS show their own bar. macOS draws it in the system's accent colour."] },
  { slug: "radio-group", title: "Radio Group", summary: "One choice out of a few.", use: "It shows every option at once, so people can compare them, such as delivery times or plans.", width: 280, of: ["RadioGroup", "RadioOption"],
    state: `state seat = "window"`,
    view: `RadioGroup(bind=seat, label="Seat", options=[
  RadioOption(value="window", label="Window"),
  RadioOption(value="aisle", label="Aisle"),
  RadioOption(value="wing", label="On the wing")
])`, notes: ["Tab goes to the group, and arrow keys move the choice."] },
  { slug: "select", title: "Select", summary: "One choice from a list.", use: "It saves room when there are more options than you want to show, such as countries or time zones.", open: "Destination, Where to?", width: 240, height: 400, of: ["Select", "SelectOption"],
    state: `state place = ""`,
    view: `Select(bind=place, id="place", label="Destination", placeholder="Where to?", options=[
  SelectOption(value="moon", label="Moon"),
  SelectOption(value="mars", label="Mars"),
  SelectOption(value="europa", label="Europa"),
  SelectOption(value="titan", label="Titan")
])`, notes: ["`placeholder` shows while `value` is none of the options.", "The web draws the list. iOS and macOS open their own menu, with a tick beside the choice. Android opens the list in the middle of the screen.", "`id` must be written out and be unique on the page."] },
  { slug: "separator", title: "Separator", summary: "A line between things.", use: "It splits groups that space alone doesn't keep apart, such as two parts of a menu.", width: 320, of: ["Separator"],
    view: `column(gap=4):
  Text(value="Lightspeed", strong=true)
  Text(value="One set of components, made for Exact.", size=TextSize.Small, tone=TextTone.Muted)
Separator()
row(gap=16, align-items="center"):
  Text(value="Web", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="iOS", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="macOS", size=TextSize.Small)
Separator(label="or all of them")` },
  { slug: "skeleton", title: "Skeleton", summary: "A grey shape in the place of loading content.", use: "It suits a first load when you know the layout that is coming, such as a profile or a list, so the page doesn't jump when the content lands.", width: 300, height: 300, of: ["Skeleton", "Reveal"],
    state: `state landed = false
action toggle:
  landed = !landed`,
    view: `if landed:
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
Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)`, notes: ["Screen readers skip it, so also say that something is loading, with a Spinner or a line of text.", "Put what has loaded in a `Reveal`, so that it fades in rather than snaps into place. Your app decides when to swap the two.", "Set `still` on both for readers who ask for less motion. See Spinner."],
    more: [
      { slug: "skeleton-fade", title: "With and without Reveal", width: 420, height: 260, text: "The same content arrives twice. On the left it snaps into place. On the right it is in a `Reveal`, and fades in.",
        state: `state landed = false
action toggle:
  landed = !landed`,
        view: `row(gap=24):
  column(flex=1, gap=8, height=88):
    Text(value="On its own", size=TextSize.Small, tone=TextTone.Muted)
    if landed:
      column(gap=4):
        Text(value="Ada Lovelace", strong=true)
        Text(value="Back from orbit", size=TextSize.Small)
    else:
      Skeleton()
      Skeleton()
  column(flex=1, gap=8, height=88):
    Text(value="In a Reveal", size=TextSize.Small, tone=TextTone.Muted)
    if landed:
      Reveal():
        column(gap=4):
          Text(value="Ada Lovelace", strong=true)
          Text(value="Back from orbit", size=TextSize.Small)
    else:
      Skeleton()
      Skeleton()
Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)` },
      { slug: "skeleton-card", title: "A card", width: 380, height: 360, text: "Give the skeletons the size of what is coming, so that nothing below them moves.",
        state: `state landed = false
action toggle:
  landed = !landed`,
        view: `Card():
  if landed:
    Reveal():
      column(gap=16, height=128):
        Heading(value="Europa Clipper", level=3)
        Text(value="On its way to a moon of Jupiter with an ocean under its ice.", size=TextSize.Small, tone=TextTone.Muted)
        Badge(label="In flight")
  else:
    column(gap=16, height=128):
      box(width="60%"):
        Skeleton()
      column(gap=8):
        Skeleton()
        box(width="80%"):
          Skeleton()
Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)` },
      { slug: "skeleton-list", title: "A list", width: 380, height: 400, text: "One `Reveal` around the whole list brings all its rows in together.",
        state: `state landed = false
action toggle:
  landed = !landed`,
        view: `if landed:
  Reveal():
    List(label="Crew", items=[
      ListItem(id="ada", title="Ada", detail="Commander"),
      ListItem(id="mae", title="Mae", detail="Pilot"),
      ListItem(id="yuri", title="Yuri", detail="Engineer")
    ])
else:
  column(gap=24, padding=16):
    for name in ["ada", "mae", "yuri"] key=name:
      column(gap=8):
        box(width="35%"):
          Skeleton()
        box(width="55%"):
          Skeleton()
Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)` },
    ] },
  { slug: "slider", title: "Slider", summary: "A number between two ends.", use: "It suits values that people set by feel, such as volume or brightness.", width: 320, height: 240, of: ["Slider"],
    state: `state thrust = 60`,
    view: `Slider(bind=thrust, label="Thrust", step=5, unit="%")`,
    notes: ["This is the platform's own control. On the web it takes your theme's main colour, and elsewhere the accent colour.", "It ticks under the finger at each step. With more than 20 steps, it ticks 20 times from end to end.", "Android has no slider. For an app that lists Android in `app.json`, `sync` puts in a slider that Lightspeed draws, with a − and a + button beside it. The app gets it on every platform."] },
  { slug: "spinner", title: "Spinner", summary: "Work of unknown length.", use: "It suits a short wait, such as a button that is saving or a page that is on its way.", height: 220, of: ["Spinner"],
    view: `Spinner(label="Aligning the dish")`,
    notes: ["It turns until you set `still`. To follow Reduce Motion, declare `type Media = { prefersReducedMotion: bool }` and `resource media = exactViewport() as shape Media`, then pass `still=media.prefersReducedMotion`.", "Lightspeed doesn't do that for you, because it stops every `exact test web` in the app with Exact 0.1.0."] },
  { slug: "switch", title: "Switch", summary: "A setting that takes effect at once.", use: "It turns something on or off with no Save button, such as notifications or dark mode.", width: 320, height: 280, of: ["Switch"],
    state: `state airplane = true
state gravity = false`,
    view: `Switch(bind=airplane, label="Airplane mode", help="Also works in rockets.")
Switch(bind=gravity, label="Artificial gravity")`,
    notes: ["iOS and macOS show their own switch, in its accent colour. Browsers other than Safari have none, and neither has Android, so there Lightspeed draws it in your theme's colours.", "In an app with routes, this and the other components that differ by platform stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works."] },
  { slug: "table", title: "Table", summary: "Facts in rows and columns.", use: "It lets people compare things by the same facts, such as invoices, members or prices.", width: 440, of: ["Table", "TableColumn", "TableRow"],
    view: `Table(label="Planets", columns=[
  TableColumn(key="planet", label="Planet"),
  TableColumn(key="moons", label="Moons", numeric=true),
  TableColumn(key="day", label="Day", numeric=true)
], rows=[
  TableRow(id="earth", cells=["Earth", "1", "24 h"]),
  TableRow(id="mars", cells=["Mars", "2", "25 h"]),
  TableRow(id="jupiter", cells=["Jupiter", "95", "10 h"])
])`, notes: ["`cells` follow the order of `columns`. The first cell names its row.", "A table that is too wide scrolls sideways.", "On iOS, screen readers get a named group of texts, without rows and columns."] },
  { slug: "tabs", title: "Tabs", summary: "Views that share one place.", use: "It suits a few parts of one subject that people look at one at a time, such as Account and Password.", width: 340, height: 280, of: ["Tabs", "TabOption", "TabMotion"],
    state: `state tab = "crew"`,
    view: `Tabs(bind=tab, id="flight", label="Flight", motion=TabMotion.Slide, tabs=[
  TabOption(value="crew", label="Crew", icon=some(IconName.Users)),
  TabOption(value="cargo", label="Cargo", icon=some(IconName.Package)),
  TabOption(value="fuel", label="Fuel", icon=some(IconName.Fuel))
]):
  Card(title=(tab == "crew" ? "Two on board" : tab == "cargo" ? "Forty kilos" : "Half full"), description=(tab == "crew" ? "Ada flies, Grace navigates." : tab == "cargo" ? "Mostly snacks." : "Enough to come back."))`,
    more: [
      { slug: "tabs-plain", title: "Without icons", width: 340, height: 240, text: "An icon is optional. Write it as `icon=some(IconName.Star)`, or leave it out.",
        state: `state view = "day"`,
        view: `Tabs(bind=view, id="plan-view", label="Plan", tabs=[
  TabOption(value="day", label="Day"),
  TabOption(value="week", label="Week"),
  TabOption(value="month", label="Month")
]):
  Text(value=(view == "day" ? "Pack the snacks." : view == "week" ? "Test the engine." : "Launch."))` },
      { slug: "tabs-motion", title: "Motion", width: 380, height: 320, text: "`motion` moves the content when the tab changes. `Slide` comes from the side you are going to, `Rise` from below, `Zoom` from a little smaller, and `Fade` stays in place. Without it, the content changes at once.",
        state: `state motion = TabMotion.Slide
state stop = "moon"
action slide:
  motion = TabMotion.Slide
action rise:
  motion = TabMotion.Rise
action zoom:
  motion = TabMotion.Zoom
action fade:
  motion = TabMotion.Fade`,
        view: `row(gap=8, flex-wrap="wrap"):
  Button(label="Slide", press=slide, size=ButtonSize.Small, variant=ButtonVariant.Outline)
  Button(label="Rise", press=rise, size=ButtonSize.Small, variant=ButtonVariant.Outline)
  Button(label="Zoom", press=zoom, size=ButtonSize.Small, variant=ButtonVariant.Outline)
  Button(label="Fade", press=fade, size=ButtonSize.Small, variant=ButtonVariant.Outline)
Tabs(bind=stop, id="stops", label="Stops", motion=motion, tabs=[
  TabOption(value="moon", label="Moon", icon=some(IconName.Moon)),
  TabOption(value="sun", label="Sun", icon=some(IconName.Sun)),
  TabOption(value="star", label="Star", icon=some(IconName.Star))
]):
  Card(title=(stop == "moon" ? "Three days" : stop == "sun" ? "Too warm" : "Very far"), description="Press a motion, then another tab.")` },
      { slug: "tabs-custom", title: "A motion of your own", width: 380, height: 280, text: "With `TabMotion.Custom` the content is made anew at each change, so an `animation` on a box inside it plays each time. Write the `keyframes` in your app.",
        styles: `keyframes tumble:
  from opacity=0.01 rotate="-6deg" scale=0.9
  to opacity=1 rotate="0deg" scale=1`,
        state: `state side = "heads"`,
        view: `Tabs(bind=side, id="coin", label="Coin", motion=TabMotion.Custom, tabs=[
  TabOption(value="heads", label="Heads"),
  TabOption(value="tails", label="Tails")
]):
  column(animation="tumble 320ms ease-out"):
    Card(title=(side == "heads" ? "You go first" : "They go first"), description="Toss it again.")` }
    ], notes: ["With a `motion`, keep what people type inside the tabs in your own state: the content is made anew when the tab changes.", "For people who ask their device for less motion, nothing moves. Exact doesn't play these on Android yet, so there the content changes at once."] },
  { slug: "text", title: "Text and Heading", summary: "Words, in sizes that follow the reader's settings.", use: "They carry everything people read, from a page's title to the small print.", width: 380, height: 280, of: ["Text", "TextSize", "TextTone", "Heading"],
    view: `Heading(value="Seat 4A", level=2)
Text(value="Your seat faces the Earth for most of the flight.")
Text(value="Boards at 08:40.", size=TextSize.Small, tone=TextTone.Muted)`, notes: ["Sizes are in rem, so text follows the reader's own text size.", "`Heading` has no `tone` or `style`: its level sets how it looks.", "Give either a `testId` to find it in a test. It changes nothing on the page.", "Both keep the last words of a text together, so that no line has one word alone. `tidy` does that for a text you draw yourself: `text(tidy(body))`."],
    more: [
      { slug: "text-levels", title: "Heading levels", width: 420, height: 300, text: "`level` is the heading's place in the page's outline, from 1 to 4, and screen readers use it to move around. Use one level 1 on a page. Level 2 is the standard, and has a line under it.",
        view: `Heading(value="Level 1", level=1)
Heading(value="Level 2", level=2)
Heading(value="Level 3", level=3)
Heading(value="Level 4", level=4)` },
      { slug: "text-sizes", title: "Text sizes", width: 420, height: 260, text: "`Body` is the standard size. `Lead` is for the sentence under a title, and is always muted unless its tone is `Destructive`.",
        view: `Text(value="Lead: a week in orbit, with all meals.", size=TextSize.Lead)
Text(value="Body: the shuttle leaves from gate 4.")
Text(value="Small: windows can't be opened.", size=TextSize.Small)` },
      { slug: "text-tones", title: "Tones", width: 420, height: 240, text: "`Muted` is for what matters less, and `Destructive` for what went wrong. The words must still say it, because not everyone sees the colour.",
        view: `Text(value="Default: boarding has started.")
Text(value="Muted: last updated a minute ago.", tone=TextTone.Muted)
Text(value="Destructive: this ticket has expired.", tone=TextTone.Destructive)` },
      { slug: "text-strong", title: "Strong", width: 420, height: 240, text: "`strong` is a little heavier, for a name or a number that should stand out. It works with every size and tone.",
        view: `Text(value="Ada Lovelace", strong=true)
Text(value="Commander", size=TextSize.Small, tone=TextTone.Muted)
Text(value="Two seats left", size=TextSize.Small, tone=TextTone.Destructive, strong=true)` },
      { slug: "text-width", title: "Width", width: 420, height: 260, text: "`style` takes a named style with a size. Here it keeps the lines short, which makes long text easier to read.",
        styles: `style Narrow:
  max-width="15rem"`,
        view: `Text(value="From up here, a day lasts ninety minutes and the coffee floats out of its cup.", style=[Narrow])` },
    ] },
  { slug: "textarea", title: "Textarea", summary: "Several lines of text.", use: "It gives people room for a message, a note or a bio.", width: 360, of: ["Textarea"],
    state: `state log = ""`,
    view: `Textarea(bind=log, label="Captain's log", placeholder="Quiet day. Saw a comet.", rows=4)`,
    more: [
      { slug: "textarea-grow", title: "Grow with the text", width: 360, height: 300, text: "`rows` is the height it starts with. With `maxRows` it gets taller as people type, up to that many lines, and then it scrolls.",
        state: `state note = ""`,
        view: `Textarea(bind=note, label="Message", placeholder="Write a few lines", rows=2, maxRows=6)` },
      { slug: "textarea-size", title: "Width and height", width: 480, height: 420, text: "It is as wide as its place. `style` takes `width`, `min-width` and `max-width`. In a browser, `resizable` lets people drag it taller by its corner. Without it, the size stays as you set it.",
        styles: `style ShortBio:
  width="100%"
  max-width=280`,
        state: `state bio = ""
state story = ""`,
        view: `Textarea(bind=bio, label="Bio", rows=2, style=ShortBio)
Textarea(bind=story, label="Story", rows=3, resizable=true)` }
    ],
    notes: ["Nobody can drag it wider than its place. The height is locked too, unless you give it `resizable` or `maxRows`.", "Browsers draw a small mark in the corner of every text area, also where there is nothing to drag."] },
  { slug: "toast", title: "Toast", summary: "A short message that leaves by itself.", use: "It confirms something that just happened and needs no answer, such as a saved change.", open: "Success", root: true, width: 440, height: 340, of: ["Toast", "ToastVariant", "ToastPlace"],
    state: `state message = ""
state detail = ""
state kind = ToastVariant.Default
action say(text: string, more: string, variant: ToastVariant):
  message = text
  detail = more
  kind = variant
action dismiss:
  message = ""`,
    view: `row(gap=8, flex-wrap="wrap", justify-content="center"):
  Button(label="Success", variant=ButtonVariant.Outline, press=say("Course saved.", "", ToastVariant.Success))
  Button(label="Info", variant=ButtonVariant.Outline, press=say("A new map is ready.", "Restart to use it.", ToastVariant.Info))
  Button(label="Warning", variant=ButtonVariant.Outline, press=say("Fuel is low.", "Enough for two more hours.", ToastVariant.Warning))
  Button(label="Danger", variant=ButtonVariant.Outline, press=say("The door is open.", "Close it before you leave.", ToastVariant.Destructive))
Toast(message=message, detail=detail, variant=kind, dismiss=dismiss)`,
    more: [
      { slug: "toast-undo", title: "With a button", root: true, width: 440, height: 240, text: "`actionLabel` and `action` add one button, such as Undo. Pressing it closes the message too.",
        state: `state parcels = 3
state gone = ""
action drop:
  parcels = max(0, parcels - 1)
  gone = "Parcel dropped."
action fetch:
  parcels = parcels + 1
action hide:
  gone = ""`,
        view: `Text(value=\`\${parcels} \${parcels == 1 ? "parcel" : "parcels"} on board\`)
Button(label="Drop one", variant=ButtonVariant.Outline, press=drop, disabled=(parcels == 0))
Toast(message=gone, dismiss=hide, actionLabel="Undo", action=fetch, testId="dropped")` },
      { slug: "toast-loading", title: "While something loads", root: true, width: 440, height: 240, text: "`ToastVariant.Loading` stays until you change it. Give the same Toast a new message and variant when the work is done.",
        state: `state sending = false
state news = ""
task land when sending
  after(2000, landed)
action signal:
  sending = true
  news = "Sending the signal."
action landed:
  sending = false
  news = "They heard you."
action clear:
  news = ""`,
        view: `Button(label="Send a signal", press=signal, busy=sending, busyLabel="Sending…")
Toast(message=news, dismiss=clear, variant=(sending ? ToastVariant.Loading : ToastVariant.Success), closable=!sending, testId="signal")` },
      { slug: "toast-more", title: "At the top, with more inside", root: true, width: 440, height: 300, text: "`place` puts it at the top, `lasts` sets how many milliseconds it stays, and 0 keeps it until someone closes it. What you indent under it goes below the words.",
        state: `state loaded = 40
state note = ""
action start:
  note = "Loading the ship."
action further:
  loaded = min(100, loaded + 20)
action finish:
  note = ""`,
        view: `Button(label="Load the ship", press=start)
Button(label="One more crate", press=further, variant=ButtonVariant.Outline)
Toast(message=note, detail="Five crates to go in.", dismiss=finish, place=ToastPlace.Top, lasts=0, variant=ToastVariant.Info, testId="loading-ship"):
  Progress(label="Crates", value=loaded)` }
    ], notes: ["Put it in the app's root, after the `outlet`: Exact runs its timer only there.", "`above` lifts it by that many pixels, for a screen that keeps a bar or a field at its bottom.", "Use it for news, not for what people must read or answer. For that, use Alert or Alert Dialog."] },
  { slug: "toggle", title: "Toggle", summary: "A button that stays pressed.", use: "It suits a state that people flip often, such as bold text, mute or a favourite.", height: 220, of: ["Toggle"],
    state: `state lights = true
state music = false`,
    view: `row(gap=8):
  Toggle(bind=lights, label="Lights", bordered=true)
  Toggle(bind=music, label="Music", bordered=true)`, notes: ["For a setting, use Switch.", "Set `bordered` to give it an edge."] },
  { slug: "toggle-group", title: "Toggle Group", summary: "Toggles that belong together.", use: "It suits a small set in a toolbar, such as left, centre and right.", height: 220, of: ["ToggleGroup", "ToggleOption"],
    state: `state days = ["mon", "wed"]`,
    view: `ToggleGroup(bind=days, label="Days", multiple=true, options=[
  ToggleOption(value="mon", label="Mon"),
  ToggleOption(value="tue", label="Tue"),
  ToggleOption(value="wed", label="Wed"),
  ToggleOption(value="thu", label="Thu")
])`, notes: ["One at most is pressed. Set `multiple` to allow several.", "It shows 50 options at most."] },
  { slug: "tooltip", title: "Tooltip", summary: "A small info button that explains something.", use: "It explains a word or a setting that might puzzle someone, without filling the page with help.", open: "About light-years", height: 240, width: 240, of: ["Tooltip"],
    view: `row(gap=6, align-items="center"):
  Text(value="4 light-years")
  Tooltip(label="About light-years", value="How far light goes in a year.")`,
    notes: ["A mouse over it opens it on the web, and a press opens it everywhere, because phones have no hover.", "A second press or Escape closes it."] },
]

// The docs have no server, so each form waits a moment as if it had one.
const send = (args: string) => `state busy = false
task answer when busy
  after(1800, answered)
action send(${args}):
  busy = true
action answered:
  busy = false
  said = "Sent"`
export const blocks: Page[] = [
  { slug: "sign-in-form", title: "Sign in form", summary: "Email and password, with ways to the other forms.", width: 400, height: 760, root: true, of: ["SignInForm"],
    state: `state problem = ""
state busy = false
task answer when busy
  after(1800, answered)
action signIn(email: string, password: string):
  busy = true
  problem = ""
action answered:
  busy = false
  problem = "That email and password don't match."
action forgot:
  problem = ""
action signUp:
  problem = ""
action social(name: string):
  problem = \`\${name} isn't set up yet.\``,
    view: `SignInForm(submit=signIn, forgot=forgot, signUp=signUp, social=social, busy=busy, error=problem)`,
    notes: ["It checks that both fields are filled in, moves to the first one that isn't, and then calls `submit` with the email and the password.", "Set `busy` while your server answers: the button turns and says \"Signing in…\". Set `error` when it says no.", "Lightspeed doesn't sign anyone in: your app sends the details to your server."] },
  { slug: "sign-up-form", title: "Sign up form", summary: "A new account with an email and a password.", width: 400, height: 880, root: true, of: ["SignUpForm"],
    state: `state said = ""
${send("email: string, password: string")}
action signIn:
  said = ""
action social(name: string):
  said = name`, view: `SignUpForm(submit=send, busy=busy, signIn=signIn, social=social)`, notes: ["`least` is the shortest password it takes. Your server must check it again.", "Once someone types a password, the form shows how strong it is: see Password Strength."] },
  { slug: "verify-email-form", title: "Verify email form", summary: "The code that was sent to an address.", width: 400, height: 460, root: true, of: ["VerifyEmailForm"],
    state: `state said = ""
state wait = 0
task countdown when wait > 0:
  every(1000, tick)
action tick:
  wait = max(0, wait - 1)
${send("code: string")}
action resend:
  wait = 30
action cancel:
  said = ""`, view: `VerifyEmailForm(email="ada@example.com", submit=send, busy=busy, resend=resend, cancel=cancel, wait=wait)`,
    notes: ["`wait` is how many seconds must pass before another code can be sent. Your app counts it down as shown here.", "The `task` must be in the app's root, not in a route's screen. Pass `wait` down with `provide` and `inject`.", "Phones can offer the code from a message above the keyboard."] },
  { slug: "forgot-password-form", title: "Forgot password form", summary: "Asks where to send a code for a new password.", width: 400, height: 400, root: true, of: ["ForgotPasswordForm"],
    state: `state said = ""
${send("email: string")}`, view: `ForgotPasswordForm(submit=send, busy=busy)`, notes: ["Give the same answer whether or not the account exists, so that nobody can test for one."] },
  { slug: "reset-password-form", title: "Reset password form", summary: "A new password and the code from the email.", width: 400, height: 620, root: true, of: ["ResetPasswordForm"],
    state: `state said = ""
${send("password: string, code: string")}`, view: `ResetPasswordForm(submit=send, busy=busy)` },
  { slug: "social-connections", title: "Social connections", summary: "Buttons for Apple, Google and GitHub.", width: 400, height: 200, of: ["SocialConnections"],
    state: `state said = ""
action pick(name: string):
  said = name`, view: `SocialConnections(select=pick)`,
    more: [
      { slug: "social-connections-two", title: "Two accounts", width: 400, height: 200, text: "Turn off the ones your app doesn't have. The rest share the space.",
        state: `state said = ""
action pick(name: string):
  said = name`, view: `column(gap=12):
  SocialConnections(select=pick, github=false, testId="apple-google")
  SocialConnections(select=pick, apple=false, testId="google-github")
  SocialConnections(select=pick, google=false, testId="apple-github")` },
      { slug: "social-connections-one", title: "One account", width: 400, height: 200, text: "A single button takes the whole width.",
        state: `state said = ""
action pick(name: string):
  said = name`, view: `column(gap=12):
  SocialConnections(select=pick, google=false, github=false, testId="apple-only")
  SocialConnections(select=pick, apple=false, github=false, testId="google-only")
  SocialConnections(select=pick, apple=false, google=false, testId="github-only")` },
      { slug: "social-connections-disabled", title: "Disabled", width: 400, height: 200, text: "For while a sign-in is on its way.",
        state: `state said = ""
action pick(name: string):
  said = name`, view: `SocialConnections(select=pick, disabled=true)` }
    ], notes: ["`select` gets \"apple\", \"google\" or \"github\". The app does the signing in.", "The marks belong to their owners. Check each owner's rules for sign-in buttons before you ship."] },
  { slug: "user-menu", title: "User menu", summary: "A picture that opens a panel about the account.", open: "Account: Ada Lovelace", height: 380, width: 400, of: ["UserMenu"],
    state: `state said = ""
action manage:
  said = "Manage"
action signOut:
  said = "Signed out"`, view: `row(justify-content="flex-end"):
  UserMenu(name="Ada Lovelace", detail="ada@example.com", initials="AL", manage=manage, signOut=signOut)`,
    notes: ["The panel lines up with the end of the picture, for the corner of a page. Set `start` when it sits on the left.", "Set `addAccount` and `add` for a row that adds an account."] },
]
