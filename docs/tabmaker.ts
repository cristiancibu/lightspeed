// "Create your tabs" on the Tabs page: an Exact app made of Lightspeed. The preview is a real set of tabs, and the tab
// that is open in it is the one the fields change. `site.ts` reads the choices, and `tabs.ts` writes the code and the prompt.
import { join } from "node:path"
import { root } from "./source.ts"
import { between, described, first, motions } from "./tabs.ts"

const icons = (await Bun.file(join(root, "packages/ui/components/icon.contract")).text()).match(/^enum IconName = (.*)$/m)![1].split("|").map(n => n.trim())
const own = motions.filter(m => m.frames)

export const tabMaker = () => `use { Button, ButtonSize, ButtonVariant, Card, Icon, IconButton, IconName, IconPicker, Input, Switch, TabMotion, TabOption, Tabs, Textarea } from "@lightspeed/ui"

font "Inter":
  400 = "assets/Inter-Regular.ttf"
  500 = "assets/Inter-Medium.ttf"
  600 = "assets/Inter-SemiBold.ttf"
  800 = "assets/Inter-ExtraBold.ttf"

type Draft = { id: string, label: string, icon: IconName, about: string }
type Window = { width: number, prefersReducedMotion: bool }

fn iconId(icon: IconName) -> string = match icon { ${icons.map(n => `case IconName.${n} => "${n}"`).join(", ")} }
fn named(tab: Draft, i: number) -> string = tab.label.trim() == "" ? \`Tab \${i + 1}\` : tab.label

${own.map(m => `keyframes ${m.value}in:\n  from ${m.frames![0]}\n  to ${m.frames![1]}`).join("\n\n")}

component App:
  state name = "${first.name}"
  state drafts: Draft[6] = [${first.tabs.map((t, i) => `Draft(id="t${i + 1}", label="${t.label}", icon=IconName.${t.icon}, about="${t.about}")`).join(", ")}]
  state chosen = "t1"
  state made = ${first.tabs.length}
  state icons = true
  state motion = "${first.motion}"
  state words = ""
  resource window = exactViewport() as shape Window
  derive wide = window.width >= 600
  derive still = window.prefersReducedMotion
  derive at = drafts.map(t => t.id).indexOf(chosen)
  derive current = match drafts.find(t => t.id == chosen) { case some(t) => t, case none => Draft(id="", label="", icon=IconName.Star, about="") }
  action setLabel(text: string):
    drafts = drafts.map(t => t.id == chosen ? t with { label: text } : t)
  action setAbout(text: string):
    drafts = drafts.map(t => t.id == chosen ? t with { about: text } : t)
  action setIcon(icon: IconName):
    drafts = drafts.map(t => t.id == chosen ? t with { icon: icon } : t)
  action add:
    if drafts.length < 6:
      let next = made + 1
      made = next
      chosen = \`t\${next}\`
      drafts = drafts.concat([Draft(id=\`t\${next}\`, label="New tab", icon=IconName.Star, about="")]).slice(0, 6)
  action drop:
    if drafts.length > 2:
      let rest = drafts.filter(t => t.id != chosen)
      let next = match rest.at(at < rest.length ? at : rest.length - 1) { case some(t) => t.id, case none => "" }
      drafts = rest
      chosen = next
  action move(by: number):
    let from = at
    let to = from + by
    if to >= 0 && to < drafts.length:
      let mine = drafts.filter(t => t.id == chosen)
      let rest = drafts.filter(t => t.id != chosen)
      drafts = rest.slice(0, to).concat(mine).concat(rest.slice(to)).slice(0, 6)
  action pick(value: string):
    motion = value
  view:
    main(width="100%", min-height="100vh", box-sizing="border-box", color="ui.foreground", background-color="ui.background", font-family="Inter, sans-serif"):
      text(\`\${name}${between.part}\${icons ? "yes" : "no"}${between.part}\${motion}${between.part}\${words}${between.tab}\${drafts.map(t => \`\${t.label}${between.part}\${iconId(t.icon)}${between.part}\${t.about}\`).join("${between.tab}")}\`, testId="made", aria-hidden=true, position="absolute", width=1, height=1, overflow="hidden", opacity=0.01, pointer-events="none")
      column(testId="maker", flex-direction=(wide ? "row-reverse" : "column"), align-items="stretch", min-height=(wide ? "100vh" : "0px")):
        column(flex=(wide ? 1 : 0), min-width=0, box-sizing="border-box", padding=20, gap=(wide ? 36 : 28)):
          // Made anew for each motion, so that choosing one plays it.
          column(min-height=(wide ? 300 : 190), justify-content="center", padding=(wide ? 20 : 0), box-sizing="border-box"):
            for key in [motion] key=key:
              Tabs(bind=chosen, id="preview", label=(name.trim() == "" ? "Tabs" : name), motion=(motion == "None" ? TabMotion.None : motion == "Slide" ? TabMotion.Slide : motion == "Rise" ? TabMotion.Rise : motion == "Zoom" ? TabMotion.Zoom : motion == "Fade" ? TabMotion.Fade : TabMotion.Custom), tabs=drafts.map((t, i) => TabOption(value=t.id, label=named(t, i), icon=(icons ? some(t.icon) : none)))):
                column(animation=(still ? "none" : ${own.map(m => `motion == "${m.value}" ? "${m.value}in ${m.time} ease-out" : `).join("")}"none")):
                  Card(title=named(current, at), description=(current.about.trim() == "" ? "Say what belongs here." : current.about))
          column(gap=10):
            text("Motion", aria-hidden=true, font-size="0.875rem", font-weight=500)
            row(role="group", aria-label="Motion", gap=8, flex-wrap="wrap"):
${[...motions, { value: described, title: "Describe it" }].map(m => `              Pill(label="${m.title}", on=(motion == "${m.value}"), pick=pick("${m.value}"), testId="motion-${m.value}")`).join("\n")}
            if motion == "${described}":
              Input(bind=words, label="How should it move?", placeholder="Like a card dealt onto a table", help="Your agent writes this one from the prompt.", testId="words")
        column(width=(wide ? "17rem" : "100%"), flex-shrink=0, box-sizing="border-box", padding=20, gap=18, border-color="ui.border", border-style="solid", border-width=0, border-right-width=(wide ? 1 : 0), border-top-width=(wide ? 0 : 1)):
          Input(bind=name, label="What are the tabs for?", placeholder="Project", testId="name")
          Switch(bind=icons, label="Icons", testId="icons")
          box(height=1, background-color="ui.border")
          row(align-items="center", justify-content="space-between"):
            text(\`Tab \${at + 1} of \${drafts.length}\`, font-size="0.875rem", font-weight=600, testId="which")
            row:
              IconButton(label="Move the tab left", icon=IconName.ArrowLeft, press=move(-1), disabled=(at <= 0), testId="left")
              IconButton(label="Move the tab right", icon=IconName.ArrowRight, press=move(1), disabled=(at >= drafts.length - 1), testId="right")
              IconButton(label="Remove the tab", icon=IconName.Close, press=drop, disabled=(drafts.length <= 2), testId="drop")
          Input(value=current.label, edit=setLabel, label="Name", testId="label")
          if icons:
            IconPicker(value=current.icon, change=setIcon, label="Icon", testId="icon")
          Textarea(value=current.about, edit=setAbout, label="What is in it?", rows=2, placeholder="The newest orders, with a search", testId="about")
          Button(label=(drafts.length < 6 ? "Add a tab" : "Six is the most"), press=add, variant=ButtonVariant.Outline, disabled=(drafts.length >= 6), testId="add")

component Pill(label: string, on: bool, pick: action(), testId: string):
  view:
    button(press=pick, aria-pressed=on, testId=testId, appearance="none", min-height=34, padding-left=13, padding-right=13, border-width=1, border-style="solid", border-color=(on ? "ui.primary" : "ui.input"), border-radius=17, background-color=(on ? "ui.primary" : "ui.background"), color=(on ? "ui.primary-foreground" : "ui.foreground"), cursor="pointer", class=PillFace):
      text(label, font-size="0.875rem", font-weight=500)

style PillFace:
  :focus-visible:
    outline="3px solid ui.ring-soft"
`
