// "Create your menubar" on the Menubar page: an Exact app made of Lightspeed. The preview is a real menubar, and the row
// that is chosen beside it is the one the fields change. `site.ts` reads the choices, and `menus.ts` writes the code and the prompt.
import { join } from "node:path"
import { root } from "./source.ts"
import { firstBar } from "./menus.ts"
import { between } from "./tabs.ts"

const icons = (await Bun.file(join(root, "packages/ui/components/icon.contract")).text()).match(/^enum IconName = (.*)$/m)![1].split("|").map(n => n.trim())
let made = 0
const starts = firstBar.menus.flatMap((m, i) => {
  let above = ""
  return m.rows.map(r => {
    const id = `r${++made}`
    if (!r.within) above = id
    return `Draft(id="${id}", menu="m${i + 1}", parent="${r.within ? above : ""}", label="${r.label}", iconed=${!!r.icon}, icon=IconName.${r.icon || "Star"}, letter="${r.keys.split("+").at(-1)}", shift=${r.keys.includes("Shift+")}, ticks=${!!r.tick}, on=${r.tick === "on"}, line=${r.line}, red=${r.red}, off=${r.off})`
  })
})
const spots = [1, 2, 3, 4, 5]

export const menuMaker = () => `use { Button, ButtonSize, ButtonVariant, IconButton, IconName, IconPicker, Input, Menubar, MenubarMenu, MenuItem, SubMenuItem, Switch } from "@lightspeed/ui"

font "Inter":
  400 = "assets/Inter-Regular.ttf"
  500 = "assets/Inter-Medium.ttf"
  600 = "assets/Inter-SemiBold.ttf"
  800 = "assets/Inter-ExtraBold.ttf"

type Draft = { id: string, menu: string, parent: string, label: string, iconed: bool, icon: IconName, letter: string, shift: bool, ticks: bool, on: bool, line: bool, red: bool, off: bool }
type Named = { id: string, label: string }
type Window = { width: number }

fn iconId(icon: IconName) -> string = match icon { ${icons.map(n => `case IconName.${n} => "${n}"`).join(", ")} }
fn called(label: string, i: number) -> string = label.trim() == "" ? \`Menu \${i + 1}\` : label
fn titled(label: string) -> string = label.trim() == "" ? "Untitled" : label
fn keysOf(r: Draft) -> string = r.letter == "" ? "" : \`Mod+\${r.shift ? "Shift+" : ""}\${r.letter}\`
fn subOf(r: Draft) -> SubMenuItem = SubMenuItem(value=r.id, label=titled(r.label), icon=(r.iconed ? some(r.icon) : none), shortcut=keysOf(r), checked=(r.ticks ? some(r.on) : none), destructive=r.red, disabled=r.off, divider=r.line)
fn itemsOf(rows: Draft[24], menu: string) -> MenuItem[] = rows.filter(r => r.menu == menu && r.parent == "").map(r => MenuItem(value=r.id, label=titled(r.label), icon=(r.iconed ? some(r.icon) : none), shortcut=keysOf(r), checked=(r.ticks ? some(r.on) : none), destructive=r.red, disabled=r.off, divider=r.line, items=rows.filter(s => s.parent == r.id).map(s => subOf(s))))
fn ordered(rows: Draft[24], menu: string) -> Draft[] = rows.filter(r => r.menu == menu && r.parent == "").map(r => [r].concat(rows.filter(s => s.parent == r.id))).flat()
fn flags(r: Draft) -> string = \`\${r.parent == "" ? "" : "w"}\${r.line ? "l" : ""}\${r.red ? "r" : ""}\${r.off ? "o" : ""}\`
fn told(r: Draft) -> string = \`row${between.part}\${r.label}${between.part}\${r.iconed ? iconId(r.icon) : ""}${between.part}\${keysOf(r)}${between.part}\${r.ticks ? (r.on ? "on" : "off") : ""}${between.part}\${flags(r)}\`
fn blank(id: string, menu: string, parent: string) -> Draft = Draft(id=id, menu=menu, parent=parent, label="New row", iconed=false, icon=IconName.Star, letter="", shift=false, ticks=false, on=true, line=false, red=false, off=false)

component App:
  state name = "${firstBar.name}"
  state menus: Named[5] = [${firstBar.menus.map((m, i) => `Named(id="m${i + 1}", label="${m.label}")`).join(", ")}]
  state rows: Draft[24] = [${starts.flat().join(", ")}]
  state menu = "m1"
  state chosen = "r1"
  state made = ${made}
  state did = "Open a menu and choose a row."
  resource window = exactViewport() as shape Window
  derive wide = window.width >= 600
  derive list = ordered(rows, menu)
  derive at = menus.map(m => m.id).indexOf(menu)
  derive title = match menus.find(m => m.id == menu) { case some(m) => m.label, case none => "" }
  derive current = match rows.find(r => r.id == chosen) { case some(r) => r, case none => blank("", "", "") }
  derive opens = rows.some(r => r.parent == chosen)
  derive peers = rows.filter(r => r.menu == menu && r.parent == current.parent).map(r => r.id)
  derive spot = peers.indexOf(chosen)
  action look(id: string):
    menu = id
    let mine = ordered(rows, id)
    chosen = match mine.at(0) { case some(r) => r.id, case none => "" }
  action pickRow(id: string):
    chosen = id
  action act(value: string):
    match rows.find(r => r.id == value):
      case some(r):
        menu = r.menu
        chosen = r.id
        did = \`You chose \${titled(r.label)}.\`
        if r.ticks:
          rows = rows.map(o => o.id == value ? o with { on: !o.on } : o)
      case none:
        did = ""
  action setTitle(text: string):
    menus = menus.map(m => m.id == menu ? m with { label: text } : m)
  action addMenu:
    if menus.length < 5 && rows.length < 24:
      let next = made + 1
      made = next
      menus = menus.concat([Named(id=\`m\${next + 10}\`, label="New menu")]).slice(0, 5)
      rows = rows.concat([blank(\`r\${next}\`, \`m\${next + 10}\`, "")]).slice(0, 24)
      menu = \`m\${next + 10}\`
      chosen = \`r\${next}\`
  action dropMenu:
    if menus.length > 1:
      let rest = menus.filter(m => m.id != menu)
      let left = rows.filter(r => r.menu != menu)
      let next = match rest.at(max(at - 1, 0)) { case some(m) => m.id, case none => "" }
      menus = rest
      rows = left
      menu = next
      chosen = match ordered(left, next).at(0) { case some(r) => r.id, case none => "" }
  action moveMenu(by: number):
    let to = at + by
    if to >= 0 && to < menus.length:
      let mine = menus.filter(m => m.id == menu)
      let rest = menus.filter(m => m.id != menu)
      menus = rest.slice(0, to).concat(mine).concat(rest.slice(to)).slice(0, 5)
  action addRow(parent: string):
    if rows.length < 24:
      let next = made + 1
      made = next
      rows = rows.concat([blank(\`r\${next}\`, menu, parent)]).slice(0, 24)
      chosen = \`r\${next}\`
  action dropRow:
    if list.length > 1:
      let left = rows.filter(r => r.id != chosen).map(r => r.parent == chosen ? r with { parent: "" } : r)
      rows = left
      chosen = match ordered(left, menu).at(0) { case some(r) => r.id, case none => "" }
  action moveRow(by: number):
    let to = spot + by
    if to >= 0 && to < peers.length:
      let mine = rows.filter(r => r.id == chosen)
      let same = rows.filter(r => r.menu == menu && r.parent == current.parent && r.id != chosen)
      let rest = rows.filter(r => r.menu != menu || r.parent != current.parent)
      rows = rest.concat(same.slice(0, to)).concat(mine).concat(same.slice(to)).slice(0, 24)
  action setLabel(text: string):
    rows = rows.map(r => r.id == chosen ? r with { label: text } : r)
  action setLetter(text: string):
    let last = text.trim().toUpperCase().slice(-1)
    let known = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".includes(last) ? last : ""
    rows = rows.map(r => r.id == chosen ? r with { letter: known } : r)
  action setShift(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { shift: on } : r)
  action setIconed(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { iconed: on } : r)
  action setIcon(icon: IconName):
    rows = rows.map(r => r.id == chosen ? r with { icon: icon } : r)
  action setTicks(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { ticks: on } : r)
  action setLine(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { line: on } : r)
  action setRed(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { red: on } : r)
  action setOff(on: bool):
    rows = rows.map(r => r.id == chosen ? r with { off: on } : r)
  view:
    main(width="100%", min-height="100vh", box-sizing="border-box", color="ui.foreground", background-color="ui.background", font-family="Inter, sans-serif"):
      text(\`\${name}${between.tab}\${menus.map(m => \`menu${between.part}\${m.label}${between.tab}\${ordered(rows, m.id).map(r => told(r)).join("${between.tab}")}\`).join("${between.tab}")}\`, testId="made", aria-hidden=true, position="absolute", width=1, height=1, overflow="hidden", opacity=0.01, pointer-events="none")
      column(testId="maker", flex-direction=(wide ? "row-reverse" : "column"), align-items="stretch", min-height=(wide ? "100vh" : "0px")):
        column(flex=(wide ? 1 : 0), min-width=0, box-sizing="border-box", padding=20, gap=24):
          column(gap=12, position="relative", z-index=5):
            Menubar(label=(name.trim() == "" ? "Menus" : name), order=["spot-1", "spot-2", "spot-3", "spot-4", "spot-5"].slice(0, menus.length), testId="preview"):
${spots.map(n => `              if menus.length >= ${n}:
                MenubarMenu(id="spot-${n}", testId="spot-${n}", select=act, label=(match menus.at(${n - 1}) { case some(m) => called(m.label, ${n - 1}), case none => "" }), items=(match menus.at(${n - 1}) { case some(m) => itemsOf(rows, m.id), case none => [] }))`).join("\n")}
            text(did, testId="did", font-size="0.875rem", line-height=1.42857, color="ui.muted-foreground")
          column(gap=10):
            text("Menus", aria-hidden=true, font-size="0.875rem", font-weight=600)
            row(role="group", aria-label="Menus", gap=8, flex-wrap="wrap"):
              for m, i in menus key=m.id:
                Pill(label=called(m.label, i), on=(m.id == menu), pick=look(m.id), testId=\`menu-\${m.id}\`)
              Button(label="Add a menu", press=addMenu, size=ButtonSize.Small, variant=ButtonVariant.Outline, disabled=(menus.length >= 5 || rows.length >= 24), testId="add-menu")
          column(gap=10):
            row(align-items="center", justify-content="space-between"):
              text(\`Rows of \${called(title, at)}\`, font-size="0.875rem", font-weight=600)
              row:
                IconButton(label="Move the row up", icon=IconName.ChevronUp, press=moveRow(-1), disabled=(spot <= 0), testId="up")
                IconButton(label="Move the row down", icon=IconName.ChevronDown, press=moveRow(1), disabled=(spot >= peers.length - 1), testId="down")
                IconButton(label="Remove the row", icon=IconName.Trash, press=dropRow, disabled=(list.length <= 1), testId="drop")
            column(role="group", aria-label="Rows", gap=4):
              for r in list key=r.id:
                button(press=pickRow(r.id), aria-pressed=(r.id == chosen), testId=\`row-\${r.id}\`, appearance="none", display="flex", align-items="center", gap=10, min-height=36, margin-left=(r.parent == "" ? 0 : 24), padding-left=12, padding-right=12, border-width=1, border-style="solid", border-color=(r.id == chosen ? "ui.primary" : "ui.border"), border-radius="ui.radius-md", background-color=(r.id == chosen ? "ui.accent" : "ui.background"), color="ui.foreground", cursor="pointer", class=PillFace):
                  text(titled(r.label), flex=1, min-width=0, text-align="left", font-size="0.875rem", font-weight=500)
                  if r.letter != "":
                    text(\`\${r.shift ? "⇧" : ""}⌘\${r.letter}\`, font-size="0.75rem", color="ui.muted-foreground")
            row(gap=8, flex-wrap="wrap"):
              Button(label="Add a row", press=addRow(""), size=ButtonSize.Small, variant=ButtonVariant.Outline, disabled=(rows.length >= 24), testId="add")
              Button(label="Add inside it", press=addRow(current.parent == "" ? chosen : current.parent), size=ButtonSize.Small, variant=ButtonVariant.Outline, disabled=(rows.length >= 24), testId="add-inside")
        column(width=(wide ? "17rem" : "100%"), flex-shrink=0, box-sizing="border-box", padding=20, gap=16, border-color="ui.border", border-style="solid", border-width=0, border-right-width=(wide ? 1 : 0), border-top-width=(wide ? 0 : 1)):
          Input(bind=name, label="What is the menubar for?", placeholder="Editor", testId="name")
          column(gap=4):
            Input(value=title, edit=setTitle, label="Name of the menu", testId="title")
            row(justify-content="flex-end"):
              IconButton(label="Move the menu left", icon=IconName.ArrowLeft, press=moveMenu(-1), disabled=(at <= 0), testId="left")
              IconButton(label="Move the menu right", icon=IconName.ArrowRight, press=moveMenu(1), disabled=(at >= menus.length - 1), testId="right")
              IconButton(label="Remove the menu", icon=IconName.Trash, press=dropMenu, disabled=(menus.length <= 1), testId="drop-menu")
          box(height=1, background-color="ui.border")
          Input(value=current.label, edit=setLabel, label="Name of the row", testId="label")
          if !opens:
            row(gap=12, align-items="flex-end"):
              column(flex=1, min-width=0):
                Input(value=current.letter, edit=setLetter, label="Shortcut ⌘", placeholder="A letter", testId="letter")
              column(padding-bottom=6):
                Switch(checked=current.shift, change=setShift, label="⇧", testId="shift")
            Switch(checked=current.ticks, change=setTicks, label="On or off, with a tick", testId="ticks")
          Switch(checked=current.iconed, change=setIconed, label="Icon", testId="iconed")
          if current.iconed:
            IconPicker(value=current.icon, change=setIcon, label="Which icon", testId="icon")
          Switch(checked=current.line, change=setLine, label="Line above it", testId="line")
          if !opens:
            Switch(checked=current.red, change=setRed, label="Red, for what can't be undone", testId="red")
          Switch(checked=current.off, change=setOff, label="Disabled", testId="off")

component Pill(label: string, on: bool, pick: action(), testId: string):
  view:
    button(press=pick, aria-pressed=on, testId=testId, appearance="none", min-height=34, padding-left=13, padding-right=13, border-width=1, border-style="solid", border-color=(on ? "ui.primary" : "ui.input"), border-radius=17, background-color=(on ? "ui.primary" : "ui.background"), color=(on ? "ui.primary-foreground" : "ui.foreground"), cursor="pointer", class=PillFace):
      text(label, font-size="0.875rem", font-weight=500)

style PillFace:
  :focus-visible:
    outline="3px solid ui.ring-soft"
`
