# Menubar

Menus side by side. It suits apps with many commands, such as an editor, where people expect File, Edit and View.

```contract
use { IconName, MenuItem, Menubar, MenubarMenu, SubMenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state did = "Nothing done yet"
state stars = true
action act(value: string):
  match value:
    case "stars":
      stars = !stars
    case _:
      did = value
view:
  Menubar(label="Flight plan", order=["plan-file", "plan-edit", "plan-view"]):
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
  Text(value=did, size=TextSize.Small, tone=TextTone.Muted)
```

## A menu inside a menu

Give a row `items`, and it opens a menu of its own. It goes one level deep. The row itself is then never picked, so its `value` only has to be different from the others.

```contract
use { MenuItem, Menubar, MenubarMenu, SubMenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state sent = "Not sent yet"
action send(value: string):
  sent = value
view:
  Menubar(label="Photo", order=["photo-file"]):
    MenubarMenu(id="photo-file", label="File", select=send, items=[
      MenuItem(value="Opened", label="Open"),
      MenuItem(value="export", label="Export as", items=[
        SubMenuItem(value="Sent as PNG", label="PNG"),
        SubMenuItem(value="Sent as JPEG", label="JPEG"),
        SubMenuItem(value="Sent as PDF", label="PDF", divider=true)
      ])
    ])
  Text(value=sent, size=TextSize.Small, tone=TextTone.Muted)
```

## Shortcuts

Write `shortcut="Mod+R"` and the row shows ⌘R at its end. `Mod` is ⌘ on Apple's systems and Ctrl elsewhere, and `Mod+Shift+R` adds Shift. The keys also work while the menu is closed: click beside the menu here and press them.

```contract
use { MenuItem, Menubar, MenubarMenu, Text, TextSize, TextTone } from "@lightspeed/ui"

state pressed = "Press ⌘K or ⇧⌘K"
action press(value: string):
  pressed = value
view:
  Menubar(label="Text", order=["text-edit"]):
    MenubarMenu(id="text-edit", label="Edit", select=press, items=[
      MenuItem(value="Link added", label="Add a link", shortcut="Mod+K"),
      MenuItem(value="Link removed", label="Remove the link", shortcut="Mod+Shift+K")
    ])
  Text(value=pressed, size=TextSize.Small, tone=TextTone.Muted)
```

## Ticks and sections

`checked=some(true)` puts a tick on a row, for something that is on or off. For one choice out of several, give the menu a `value` instead, as on the page of Dropdown Menu. `heading` starts a section with a title, and `divider` draws a line above a row.

```contract
use { MenuItem, Menubar, MenubarMenu, Text, TextSize, TextTone } from "@lightspeed/ui"

state grid = true
state names = false
action turn(value: string):
  if value == "grid":
    grid = !grid
  elif value == "names":
    names = !names
view:
  Menubar(label="Map", order=["map-view"]):
    MenubarMenu(id="map-view", label="View", select=turn, items=[
      MenuItem(value="grid", label="Grid", heading="Show", checked=some(grid)),
      MenuItem(value="names", label="Names of stars", checked=some(names)),
      MenuItem(value="closer", label="Closer", heading="Zoom"),
      MenuItem(value="further", label="Further")
    ])
  Text(value=(grid ? "The grid is on" : "The grid is off"), size=TextSize.Small, tone=TextTone.Muted)
```

- On the web, an open menu gives way to the next one as the pointer moves over them. Arrow keys move through the rows and into a menu inside a menu. List the ids of the menus in `order`, and the left and right arrows go from one menu to the next too.
- For the shortcuts to work in a browser, add `"web_shortcuts": {}` to `app.json`. Apps made with `bun run lightspeed new` have it.
- The keys that work are `Mod` or `Mod+Shift` with a letter, `Mod` with a digit, and `Mod` with Enter, Backspace, a comma or a slash. Browsers keep some for themselves, such as ⌘T, ⌘W and ⌘N.
- iOS, macOS and Android show menus of their own. There, the rows of a menu inside a menu stand in the same list, under its title. An icon shows where the system has one that matches. iPhones don't show the keys.
- `id` must be written out and be unique on the page, and so must each `value` in a menu.
- This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button.

```text
Menubar(label: string, order: string[] = [], testId: string = "")
MenubarMenu(id: string, label: string, items: MenuItem[], select: action(string), value: string = "", testId: string = "")
MenuItem(value: string, label: string, destructive: bool = false, icon: IconName? = none, shortcut: string = "", checked: bool? = none, disabled: bool = false, divider: bool = false, heading: string = "", items: SubMenuItem[] = [])  // a record
SubMenuItem(value: string, label: string, icon: IconName? = none, shortcut: string = "", checked: bool? = none, destructive: bool = false, disabled: bool = false, divider: bool = false)  // a record
```
