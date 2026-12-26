// What the docs say about each component. Props come from the source, and
// `bun run docs:check` compiles every example on web, iOS and macOS.
export type Page = {
  slug: string
  title: string
  summary: string
  /** The gallery page to show. */
  demo?: string
  /** Components and types whose source is documented. */
  of: string[]
  /** `state` and `action` lines, then what goes in the view. */
  state?: string
  view: string
  notes?: string[]
}

export const components: Page[] = [
  { slug: "accordion", title: "Accordion", summary: "Titles that each open their own text.", demo: "accordion", of: ["Accordion", "AccordionItem"],
    view: `Accordion(start="ship", items=[
  AccordionItem(id="ship", title="When does it ship?", body="Orders leave within two days."),
  AccordionItem(id="return", title="Can I return it?", body="Yes, within 30 days.")
])`, notes: ["One item is open at a time. Set `multiple` to let several stay open.", "It shows 50 items at most. For content that isn't text, use Collapsible."] },
  { slug: "alert", title: "Alert", summary: "A message that stays in the page.", demo: "alert", of: ["Alert", "AlertVariant"],
    view: `Alert(title="Your trial ends tomorrow", description="Pick a plan to keep your notes.", variant=AlertVariant.Warning)`,
    notes: ["Set `live` when the message appears after an action, so that screen readers read it out.", "To ask a question use Alert Dialog. For a message that leaves by itself use Toast."] },
  { slug: "alert-dialog", title: "Alert Dialog", summary: "A yes or no question that must be answered.", demo: "dialogs", of: ["AlertDialog"],
    state: `action ask:
  showModal("delete-note")
action remove:
  close("delete-note")`,
    view: `Button(label="Delete the note", press=ask, variant=ButtonVariant.Destructive)
AlertDialog(id="delete-note", title="Delete the note?", description="This can't be undone.", confirmLabel="Delete", confirm=remove, destructive=true)`,
    notes: ["iOS and macOS show their own alert. The web draws one in your theme's look, and a press outside doesn't close it.", "`id` must be written out and be unique on the page. In a route, the web build needs `\"web_mounted_references\": true` in `app.json`."] },
  { slug: "aspect-ratio", title: "Aspect Ratio", summary: "Keeps its content in one shape at any width.", demo: "layout", of: ["AspectRatio"],
    view: `AspectRatio(ratio="16 / 9"):
  Text(value="16 to 9")` },
  { slug: "avatar", title: "Avatar", summary: "A person's picture, or their initials.", demo: "avatar", of: ["Avatar"],
    view: `Avatar(initials="AL", src="https://example.com/ada.png", label="Ada Lovelace")`,
    notes: ["The initials show while the picture loads, and stay if it fails.", "`size` is in rem, so it follows the reader's text size.", "Leave `label` empty when the name is written next to it."] },
  { slug: "badge", title: "Badge", summary: "A short status label.", demo: "badge", of: ["Badge", "BadgeVariant"], view: `Badge(label="New")
Badge(label="Active", variant=BadgeVariant.Success)`,
    notes: ["The words must carry the meaning. Colour only supports it."] },
  { slug: "button", title: "Button", summary: "Runs an action.", demo: "button", of: ["Button", "ButtonVariant", "ButtonSize", "IconButton"],
    state: `state saved = false
action save:
  saved = true`,
    view: `Button(label="Save", press=save)
Button(label="Cancel", variant=ButtonVariant.Outline)
IconButton(label="Settings", icon=IconName.Settings)`, notes: ["`IconButton` needs a `label`, which is its name for screen readers."] },
  { slug: "card", title: "Card", summary: "A bordered surface that groups related content.", demo: "card", of: ["Card"],
    view: `Card(title="Team plan", description="Five seats, renews on 1 March."):
  Button(label="Manage plan", variant=ButtonVariant.Secondary)`, notes: ["Its parts sit 24px apart. Put things that belong closer together in a `column` with a smaller `gap`.", "Leave `title` and `description` out for a plain surface."] },
  { slug: "checkbox", title: "Checkbox", summary: "A choice that takes effect when a form is sent.", demo: "choices", of: ["Checkbox"],
    state: `state terms = false`, view: `Checkbox(bind=terms, label="Accept the terms")`,
    notes: ["Screen readers say \"pressed\" rather than \"checkbox\": Exact reserves that role for native controls, and iOS has none."] },
  { slug: "collapsible", title: "Collapsible", summary: "A title that opens and closes the content under it.", demo: "accordion", of: ["Collapsible"],
    state: `state more = false`, view: `Collapsible(bind=more, title="Advanced settings"):
  if more:
    Text(value="Anything can go here.")`, notes: ["Write the `if` yourself. Exact doesn't let a library hide what you put in it."] },
  { slug: "context-menu", title: "Context Menu", summary: "Actions for the thing it holds.", demo: "context", of: ["ContextMenu", "MenuItem"],
    state: `state chosen = ""
action act(value: string):
  chosen = value`, view: `ContextMenu(label="Note actions", select=act, items=[
  MenuItem(value="rename", label="Rename"),
  MenuItem(value="delete", label="Delete", destructive=true)
]):
  Text(value="Trip to Oslo")`, notes: ["It opens on a right click, and from the button beside it.", "A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there."] },
  { slug: "dialog", title: "Dialog", summary: "A panel over the page. On iOS it is a sheet.", demo: "dialogs", of: ["Dialog"],
    state: `state name = ""
action edit:
  showModal("rename")`, view: `Button(label="Rename", press=edit)
Dialog(id="rename", title="Rename the note", description="Only you see this name."):
  Input(bind=name, label="Name")`, notes: ["Open it with `showModal(\"id\")` and close it with `close(\"id\")`. It has a Close button, and Escape or a press outside closes it too.", "`id` must be written out and be unique on the page. In a route, the web build needs `\"web_mounted_references\": true` in `app.json`."] },
  { slug: "empty-state", title: "Empty State", summary: "What to show in place of an empty list.", demo: "empty", of: ["EmptyState"],
    state: `action write:
  focus("note")`, view: `EmptyState(title="No notes yet", description="Notes you write show up here.", icon=IconName.Plus, actionLabel="Write a note", action=write)` },
  { slug: "form-field", title: "Form Field", summary: "A title, help and error around a control of your own.", demo: "form", of: ["FormField"],
    view: `FormField(label="Colour", help="Used on your profile."):
  Button(label="Pick a colour", variant=ButtonVariant.Outline)`, notes: ["Input, Textarea and Select already have a title, help and error.", "Give your control its own name: screen readers skip the title here, so they don't read it twice."] },
  { slug: "hover-card", title: "Hover Card", summary: "More about a name, on hover or press.", demo: "popover", of: ["HoverCard"],
    view: `HoverCard(label="@ada", title="Ada Lovelace", description="Wrote the first program.", initials="AL")`, notes: ["Phones have no hover, so a press opens and closes it."] },
  { slug: "icon", title: "Icon", summary: "Line icons from Lucide, in the text colour.", demo: "icon", of: ["Icon", "IconName"],
    view: `Icon(name=IconName.Search, label="Search")`, notes: ["Write `name` out, not as a value from data: iOS and macOS settle the shape when the app is built.", "Without a `label` the icon is decoration, and screen readers skip it."] },
  { slug: "input", title: "Input", summary: "One line of text.", demo: "fields", of: ["Input", "InputKind"],
    state: `state email = ""`, view: `Input(bind=email, label="Email", kind=InputKind.Email, autocomplete="email", help="We only use it to sign you in.")`,
    notes: ["`kind` picks the keyboard. `autocomplete` takes HTML's names.", "Give it an `id` to move there with `focus(\"id\")`."] },
  { slug: "label", title: "Label", summary: "The title of a control of your own.", demo: "layout", of: ["Label"], view: `Label(value="Volume")`,
    notes: ["Lightspeed's fields have their titles built in."] },
  { slug: "link", title: "Link", summary: "Goes to a route or a web address.", of: ["Link"], view: `Link(label="Exact on GitHub", href="https://github.com/expo/exact")` },
  { slug: "list", title: "List", summary: "Rows of one kind.", demo: "list", of: ["List", "ListItem"],
    state: `state opened = ""
action open(id: string):
  opened = id`, view: `List(label="Notes", pressable=true, select=open, items=[
  ListItem(id="trip", title="Trip to Oslo", detail="Edited yesterday", value="3"),
  ListItem(id="shop", title="Shopping")
])`, notes: ["It draws every row and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`."] },
  { slug: "menu", title: "Dropdown Menu", summary: "A button that opens a menu.", demo: "menus", of: ["Menu", "MenuItem"],
    state: `state by = "name"
action sort(value: string):
  by = value`, view: `Menu(id="sort", label="Sort by", value=by, select=sort, items=[
  MenuItem(value="name", label="Name"),
  MenuItem(value="date", label="Date")
])`, notes: ["Give `value` to show a tick beside the current choice.", "`id` must be written out and be unique on the page.", "iOS and macOS show their own menu. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it."] },
  { slug: "menubar", title: "Menubar", summary: "Menus side by side.", demo: "menubar", of: ["Menubar"],
    state: `state did = ""
action act(value: string):
  did = value`, view: `Menubar(label="Document"):
  Menu(id="file", label="File", select=act, items=[MenuItem(value="new", label="New")])
  Menu(id="edit", label="Edit", select=act, items=[MenuItem(value="undo", label="Undo")])`, notes: ["This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button."] },
  { slug: "popover", title: "Popover", summary: "A panel under a button, for anything.", demo: "popover", of: ["Popover"],
    state: `state open = false
state width = "320"`, view: `Popover(bind=open, label="Size"):
  if open:
    Input(bind=width, label="Width")`, notes: ["Write the `if` yourself. Exact doesn't let a library hide what you put in it.", "The button, Escape or a press elsewhere closes it. To close it from inside, set your state to false.", "`testId` must be unique on the page: the panel uses it to find its place."] },
  { slug: "progress", title: "Progress", summary: "How far along something is.", demo: "progress", of: ["Progress"], view: `Progress(label="Uploading photos", value=40)`,
    notes: ["iOS and macOS show their own bar. macOS draws it in the system's accent colour."] },
  { slug: "radio-group", title: "Radio Group", summary: "One choice out of a few.", demo: "choices", of: ["RadioGroup", "RadioOption"],
    state: `state size = "m"`, view: `RadioGroup(bind=size, label="Size", options=[
  RadioOption(value="s", label="Small"),
  RadioOption(value="m", label="Medium")
])`, notes: ["Tab moves between the options, and arrow keys don't.", "Screen readers say \"selected\" rather than \"radio button\"."] },
  { slug: "select", title: "Select", summary: "One choice from a list.", demo: "select", of: ["Select", "SelectOption"],
    state: `state plan = "free"`, view: `Select(bind=plan, id="plan", label="Plan", options=[
  SelectOption(value="free", label="Free"),
  SelectOption(value="team", label="Team")
])`, notes: ["`placeholder` shows while `value` is none of the options.", "The web draws the list. iOS and macOS open their own menu, with a tick beside the choice.", "`id` must be written out and be unique on the page."] },
  { slug: "separator", title: "Separator", summary: "A line between things.", demo: "layout", of: ["Separator"], view: `Separator()
Separator(label="or")` },
  { slug: "skeleton", title: "Skeleton", summary: "A grey shape in the place of loading content.", demo: "layout", of: ["Skeleton"], view: `Skeleton()
Skeleton(round=true)`, notes: ["Screen readers skip it, so also say that something is loading, with a Spinner or a line of text.", "Set `still` for readers who ask for less motion. See Spinner."] },
  { slug: "slider", title: "Slider", summary: "A number between two ends.", demo: "slider", of: ["Slider"], state: `state volume = 50`, view: `Slider(bind=volume, label="Volume", step=5, unit="%")`,
    notes: ["This is the platform's own control. On the web it takes your theme's main colour, and elsewhere the accent colour."] },
  { slug: "spinner", title: "Spinner", summary: "Work of unknown length.", demo: "progress", of: ["Spinner"], view: `Spinner(label="Checking for updates")`,
    notes: ["It turns until you set `still`. To follow Reduce Motion, declare `type Media = { prefersReducedMotion: bool }` and `resource media = exactViewport() as shape Media`, then pass `still=media.prefersReducedMotion`.", "Lightspeed doesn't do that for you, because it stops every `exact test web` in the app with Exact 0.1.0."] },
  { slug: "switch", title: "Switch", summary: "A setting that takes effect at once.", demo: "choices", of: ["Switch"], state: `state wifi = true`, view: `Switch(bind=wifi, label="Wi-Fi", help="Joins known networks.")`,
    notes: ["iOS and macOS show their own switch, in its accent colour. Browsers other than Safari have none, so on the web Lightspeed draws it in your theme's colours.", "In an app with routes, this and the other components that differ by platform stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works."] },
  { slug: "table", title: "Table", summary: "Facts in rows and columns.", demo: "table", of: ["Table", "TableColumn", "TableRow"],
    view: `Table(label="Seats", columns=[
  TableColumn(key="team", label="Team"),
  TableColumn(key="seats", label="Seats", numeric=true)
], rows=[
  TableRow(id="design", cells=["Design", "5"])
])`, notes: ["`cells` follow the order of `columns`. The first cell names its row.", "A table that is too wide scrolls sideways.", "On iOS, screen readers get a named group of texts, without rows and columns."] },
  { slug: "tabs", title: "Tabs", summary: "Views that share one place.", demo: "tabs", of: ["Tabs", "TabOption"], state: `state tab = "day"`, view: `Tabs(bind=tab, id="range", label="Range", tabs=[
  TabOption(value="day", label="Day"),
  TabOption(value="week", label="Week")
]):
  Text(value=(tab == "day" ? "Today's plan" : "This week's plan"))` },
  { slug: "text", title: "Text and Heading", summary: "Words, in sizes that follow the reader's settings.", demo: "text", of: ["Text", "TextSize", "TextTone", "Heading"],
    view: `Heading(value="Your plan", level=2)
Text(value="Renews on 1 March.", size=TextSize.Small, tone=TextTone.Muted)`, notes: ["`level` is the place in the page's outline, from 1 to 4. Level 2 has a line under it."] },
  { slug: "textarea", title: "Textarea", summary: "Several lines of text.", demo: "fields", of: ["Textarea"], state: `state notes = ""`, view: `Textarea(bind=notes, label="Notes", rows=3)` },
  { slug: "toast", title: "Toast", summary: "A short message that leaves by itself.", demo: "toast", of: ["Toast"], state: `state message = "Changes saved."
action dismiss:
  message = ""`, view: `Toast(message=message, dismiss=dismiss)`, notes: ["Put it in the app's root, after the `outlet`: Exact runs its timer only there."] },
  { slug: "toggle", title: "Toggle", summary: "A button that stays pressed.", demo: "toggle", of: ["Toggle"], state: `state bold = false`, view: `Toggle(bind=bold, label="Bold")`, notes: ["For a setting, use Switch.", "Set `bordered` to give it an edge."] },
  { slug: "toggle-group", title: "Toggle Group", summary: "Toggles that belong together.", demo: "toggle", of: ["ToggleGroup", "ToggleOption"], state: `state align = ["left"]`, view: `ToggleGroup(bind=align, label="Align", options=[
  ToggleOption(value="left", label="Left"),
  ToggleOption(value="right", label="Right")
])`, notes: ["One at most is pressed. Set `multiple` to allow several.", "It shows 50 options at most."] },
  { slug: "tooltip", title: "Tooltip", summary: "A small info button that explains something.", demo: "menus", of: ["Tooltip"], view: `Tooltip(label="About seats", value="A seat is one person who can sign in.")`,
    notes: ["A mouse over it opens it on the web, and a press opens it everywhere, because phones have no hover.", "A second press or Escape closes it."] },
]

const send = (args: string) => `action send(${args}):
  said = "Sent"`
export const blocks: Page[] = [
  { slug: "sign-in-form", title: "Sign in form", summary: "Email and password, with ways to the other forms.", demo: "sign-in", of: ["SignInForm"],
    state: `state problem = ""
action signIn(email: string, password: string):
  problem = "That email and password don't match."
action forgot:
  problem = ""
action signUp:
  problem = ""
action social(name: string):
  problem = \`\${name} isn't set up yet.\``,
    view: `SignInForm(submit=signIn, forgot=forgot, signUp=signUp, social=social, error=problem)`,
    notes: ["It checks that both fields are filled in, moves to the first one that isn't, and then calls `submit` with the email and the password.", "Set `busy` while your server answers, and `error` when it says no.", "Lightspeed doesn't sign anyone in: your app sends the details to your server."] },
  { slug: "sign-up-form", title: "Sign up form", summary: "A new account with an email and a password.", demo: "sign-up", of: ["SignUpForm"],
    state: `state said = ""
${send("email: string, password: string")}
action signIn:
  said = ""
action social(name: string):
  said = name`, view: `SignUpForm(submit=send, signIn=signIn, social=social)`, notes: ["`least` is the shortest password it takes. Your server must check it again."] },
  { slug: "verify-email-form", title: "Verify email form", summary: "The code that was sent to an address.", demo: "verify", of: ["VerifyEmailForm"],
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
  said = ""`, view: `VerifyEmailForm(email="ada@example.com", submit=send, resend=resend, cancel=cancel, wait=wait)`,
    notes: ["`wait` is how many seconds must pass before another code can be sent. Your app counts it down as shown here.", "The `task` must be in the app's root, not in a route's screen. Pass `wait` down with `provide` and `inject`.", "Phones can offer the code from a message above the keyboard."] },
  { slug: "forgot-password-form", title: "Forgot password form", summary: "Asks where to send a code for a new password.", demo: "forgot", of: ["ForgotPasswordForm"],
    state: `state said = ""
${send("email: string")}`, view: `ForgotPasswordForm(submit=send)`, notes: ["Give the same answer whether or not the account exists, so that nobody can test for one."] },
  { slug: "reset-password-form", title: "Reset password form", summary: "A new password and the code from the email.", demo: "reset", of: ["ResetPasswordForm"],
    state: `state said = ""
${send("password: string, code: string")}`, view: `ResetPasswordForm(submit=send)` },
  { slug: "social-connections", title: "Social connections", summary: "Buttons for Apple, Google and GitHub.", demo: "social", of: ["SocialConnections"],
    state: `state said = ""
action pick(name: string):
  said = name`, view: `SocialConnections(select=pick, github=false)`, notes: ["`select` gets \"apple\", \"google\" or \"github\". The app does the signing in.", "The marks belong to their owners. Check each owner's rules for sign-in buttons before you ship."] },
  { slug: "user-menu", title: "User menu", summary: "A picture that opens a panel about the account.", demo: "user", of: ["UserMenu"],
    state: `state said = ""
action manage:
  said = "Manage"
action signOut:
  said = "Signed out"`, view: `UserMenu(name="Ada Lovelace", detail="ada@example.com", initials="AL", manage=manage, signOut=signOut)`,
    notes: ["The panel lines up with the end of the picture, for the corner of a page. Set `start` when it sits on the left.", "Set `addAccount` and `add` for a row that adds an account."] },
]
