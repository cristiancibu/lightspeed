// The home page's screens: the app in apps/showcase, and the scenes that the phone plays in it.
export type Work = { slug: string; title: string; text: string; height?: number }
/** The tabs under "Whole screens". Each is a route and a file of the app. `height` is for a screen that fills its window. */
export const works: Work[] = [
  { slug: "examples", title: "Examples", text: "Every component at work, each in a small piece of an app. Press things: they answer." },
  { slug: "assistant", title: "AI assistant", height: 740, text: "For people who let homes. It shows where an answer comes from, and drafts messages that you send yourself." },
  { slug: "orders", title: "Orders", text: "The morning of a one-person pottery. Add an order from a message, and the numbers follow." },
  { slug: "news", title: "News", text: "Each story in three lines before you read on. Save one, or make the text larger." },
  { slug: "nutrition", title: "Nutrition", text: "A food diary without red numbers or lost streaks. Words count as well as grams." },
  { slug: "subscriptions", title: "Subscriptions", text: "What you pay for and don't use. Cancel one, and see what you keep." },
  { slug: "care", title: "Family care", text: "A family shares the care of a parent. Take a task that nobody has yet." },
  { slug: "sign-in", title: "Sign in", height: 760, text: "Every way in, joined up: sign in, sign up, a new password and the code by email." },
]

/** One move: `press` and `type` find their target by its testId, and `see` brings something into view. */
export type Move = { press: string } | { type: string; text: string } | { see: string } | { wait: number } | { until: string }
export type Scene = { work: string; title: string; moves: Move[] }
export const scenes: Scene[] = [
  { work: "sign-in", title: "Sign in", moves: [
    { type: "sign-in-email", text: "ada@example.com" }, { type: "sign-in-password", text: "open sesame" }, { press: "sign-in-submit" }, { until: "welcome" }, { wait: 1500 },
  ] },
  { work: "assistant", title: "Ask", moves: [
    { type: "question", text: "Can you answer Mara?" }, { press: "send" }, { until: "reply" }, { wait: 1100 }, { press: "reply-send" }, { wait: 2200 },
  ] },
  { work: "orders", title: "Sell", moves: [
    { wait: 500 }, { press: "accept-n1" }, { wait: 900 }, { see: "orders" }, { wait: 500 }, { press: "advance-1043" }, { wait: 2000 },
  ] },
  { work: "nutrition", title: "Eat", moves: [
    { press: "water-more" }, { wait: 500 }, { press: "log-soup" }, { wait: 600 }, { type: "words", text: "Half a sandwich" }, { press: "log-words" }, { wait: 1000 }, { see: "so-far" }, { wait: 1500 },
  ] },
  { work: "subscriptions", title: "Save", moves: [
    { wait: 500 }, { press: "cancel-reel" }, { wait: 1000 }, { press: "end-reel" }, { wait: 700 }, { see: "total" }, { wait: 2200 },
  ] },
]
