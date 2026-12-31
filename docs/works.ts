// The home page's screens: the app in apps/showcase, and the scenes that the phone plays in it.
import type { Example } from "./content.ts"
import type { ThemeOptions } from "../packages/ui/theme/theme.ts"

export type Work = { slug: string; title: string; text: string; height?: number }
/** The tabs under "Whole screens". Each is a route and a file of the app. `height` is for a screen that fills its window. */
export const works: Work[] = [
  { slug: "examples", title: "Examples", text: "Every component at work, each in a small piece of an app. Press things: they answer." },
  { slug: "assistant", title: "AI assistant", height: 740, text: "For people who let homes. It shows where an answer comes from, and drafts messages that you send yourself. Add a photo with the plus." },
  { slug: "orders", title: "Orders", text: "The morning of a one-person pottery. Add an order from a message, and the numbers follow. Count the takings over any days you like." },
  { slug: "news", title: "News", text: "Each story in three lines before you read on. Save one, or make the text larger." },
  { slug: "station", title: "Gas station", text: "The desk of a station with eight pumps, running as you watch. Let a car through, stop a pump, order fuel for the low tank or change the prices." },
  { slug: "nutrition", title: "Nutrition", text: "A food diary without red numbers or lost streaks. Words count as well as grams." },
  { slug: "subscriptions", title: "Subscriptions", text: "What you pay for and don't use. Cancel one, and see what you keep." },
  { slug: "care", title: "Family care", text: "A family shares the care of a parent. Take a task that nobody has yet." },
  { slug: "sign-in", title: "Sign in", height: 760, text: "Every way in, joined up: sign in, sign up, a new password and the code by email. A new password shows how strong it is." },
]

/** One move: `press` and `type` find their target by its testId, and `see` brings something into view. */
export type Move = { press: string } | { type: string; text: string } | { see: string } | { wait: number } | { until: string }
export type Scene = { work: string; title: string; moves: Move[] }
export const scenes: Scene[] = [
  { work: "sign-in", title: "Sign in", moves: [
    { type: "sign-in-email", text: "ada@example.com" }, { type: "sign-in-password", text: "open sesame" }, { press: "sign-in-password-reveal" }, { wait: 700 }, { press: "sign-in-submit" }, { until: "welcome" }, { wait: 1500 },
  ] },
  { work: "assistant", title: "Ask", moves: [
    { type: "question", text: "Can you answer Mara?" }, { press: "send" }, { until: "reply" }, { wait: 1100 }, { press: "reply-send" }, { wait: 2200 },
  ] },
  { work: "orders", title: "Sell", moves: [
    { wait: 500 }, { press: "accept-n1" }, { wait: 800 }, { press: "period" }, { wait: 500 }, { press: "quick-week" }, { wait: 1100 }, { see: "orders" }, { wait: 500 }, { press: "advance-1043" }, { wait: 2000 },
  ] },
  { work: "nutrition", title: "Eat", moves: [
    { press: "water-more" }, { wait: 500 }, { press: "log-soup" }, { wait: 600 }, { type: "words", text: "Half a sandwich" }, { press: "log-words" }, { wait: 1000 }, { see: "so-far" }, { wait: 1500 },
  ] },
  { work: "subscriptions", title: "Save", moves: [
    { wait: 500 }, { press: "cancel-reel" }, { wait: 1000 }, { press: "end-reel" }, { wait: 700 }, { see: "total" }, { wait: 2200 },
  ] },
]

/** The live examples of the slides that aren't in the docs themselves. */
export const slides: Example[] = [
  { slug: "slide-look", title: "A plan, in your colours", width: 340,
    state: `state yearly = true
state seats = 5
state plan = "team"`,
    view: `Card(title="Your plan", description="Change it whenever you like."):
  Tabs(bind=plan, id="slide-plan", label="Plan", tabs=[TabOption(value="solo", label="Solo"), TabOption(value="team", label="Team")])
  Slider(bind=seats, label="Seats", min=1, max=20)
  Switch(bind=yearly, label="Pay by the year")
  row(gap=8):
    Badge(label="Two months free")
  Button(label="Save the plan")` },
  { slug: "slide-agent", title: "How was the trip?", width: 340,
    state: `state score = "good"
state note = ""
state sent = false
action send:
  sent = true`,
    view: `Card(title="How was the trip?"):
  if sent:
    Alert(title="Thank you")
  else:
    RadioGroup(
      bind=score, label="Your trip", options=[
        RadioOption(value="good", label="Good"),
        RadioOption(value="late", label="Late"),
        RadioOption(value="bad", label="Bad")])
    Textarea(bind=note, label="Tell us more")
    Button(label="Send", press=send)` },
]
/** The looks that the second slide goes through. */
export const looks: { name: string; theme: ThemeOptions }[] = [
  { name: "Rose", theme: { accent: "#e11d48", radius: "large" } },
  { name: "Blue", theme: { accent: "#2563eb", radius: "small" } },
  { name: "Green", theme: { accent: "#15803d", radius: "round" } },
  { name: "Violet", theme: { accent: "#7c3aed", radius: "none" } },
]
/** The line that gives an app one of them. */
export const command = ({ accent, radius }: ThemeOptions) => `bun run lightspeed theme \\\n  --accent "${accent}" \\\n  --radius ${radius}`
