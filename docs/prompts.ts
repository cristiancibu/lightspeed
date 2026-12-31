// What to say to a coding agent: a prompt for each component and block, some for whole tasks, and the one for the theme
// builder. They say what to make, and send the agent to the one small file it needs.
import type { Page } from "./content.ts"
import type { Prompt } from "../packages/ui/cli/mcp.ts"

export const site = "https://cristiancibu.github.io/lightspeed"
const guide = "node_modules/@lightspeed/ui"

/** What to ask for with each component: a real use of it, to change before sending. */
const asks: Record<string, string> = {
  accordion: "a list of questions and answers on the help screen, with one open at a time",
  alert: "a warning at the top of the billing screen that says the last payment failed and what to do about it",
  "alert-dialog": "a question before \"Delete project\" deletes anything, which says that it can't be undone",
  "aspect-ratio": "photos in the gallery that keep a 4 by 3 shape at any width",
  avatar: "each person's picture beside their name in the team list, or their initials when there is no picture",
  badge: "a label on each order that says Paid, Waiting or Refunded",
  button: "a Save button under the form that turns and says \"Saving…\" while it saves, with a quieter Cancel beside it",
  calendar: "a way to pick the first and last day of a stay, with days in the past turned off",
  card: "a summary of each plan with its name, its price and one button",
  checkbox: "a box to agree to the terms, which has to be ticked before the form is sent",
  collapsible: "a \"More options\" part under the search form, closed at first",
  "color-picker": "a way to choose a project's colour, shown at once on its name",
  "context-menu": "Rename, Duplicate and Delete on each file in the list",
  dialog: "a panel to invite someone by email, which closes when the invitation is sent",
  "empty-state": "what people see before they add their first note, with a button that adds one",
  "form-field": "a title, a hint and an error around my own rating control",
  "hover-card": "a short profile of the author when someone points at or presses their name",
  icon: "a fitting icon beside each row of the settings screen",
  "icon-picker": "a way to choose an icon for a new list",
  input: "fields for a name and an email address, with an error under the email when it isn't valid",
  label: "a title for my own star rating, which screen readers read too",
  link: "links to the privacy page and to our website at the bottom of the screen",
  list: "the settings screen as rows, each with a title, its value and a way in",
  menu: "a menu on each project with Rename, Share and Delete, where Delete looks dangerous",
  menubar: "File, Edit and View menus at the top of the editor",
  "password-strength": "a meter under the new password that shows how good it is while people type",
  popover: "a panel under \"Filter\" where people choose a price and a rating",
  progress: "how much of the upload is done, with the percentage beside it",
  "radio-group": "a choice between Standard, Express and Collect for delivery",
  select: "a way to choose a country in the address form",
  separator: "a thin line between the account and the danger zone in settings",
  skeleton: "grey shapes in the place of the feed while it loads, which fade into the posts",
  slider: "a way to set the volume from 0 to 100, with the number beside it",
  spinner: "a sign that the search is running, with a name for screen readers",
  switch: "switches for push, email and weekly summary notifications that take effect at once",
  table: "the invoices with number, date, status and amount, and amounts lined up on the right",
  tabs: "Overview, Activity and Files on the project screen, each with an icon, where the content slides over when I change the tab",
  text: "a heading, an introduction and a quieter note for the welcome screen",
  textarea: "a field for feedback with room for a few lines and a limit of 500 characters",
  toast: "a message after a note is deleted, with an Undo button, and one that says what went wrong when it can't be",
  toggle: "a button that marks a note as a favourite and stays pressed",
  "toggle-group": "bold, italic and underline buttons above the editor, where several can be on",
  tooltip: "a small info button beside \"Service fee\" that explains it",
  "sign-in-form": "a sign-in screen that shows an error when the password is wrong and leads to sign up and to a new password",
  "sign-up-form": "a sign-up screen that asks for an email and a password and then sends a code",
  "verify-email-form": "a screen for the six-digit code from the email, with a way to send it again",
  "forgot-password-form": "a screen that asks where to send a code for a new password",
  "reset-password-form": "a screen for the code and the new password, which then goes back to sign in",
  "social-connections": "Continue with Apple, Google and GitHub above the sign-in form",
  "user-menu": "my picture in the corner, which opens account, settings and sign out",
}

export const promptFor = (p: Page) => {
  const ask = asks[p.slug]
  if (!ask) throw new Error(`docs/prompts.ts has nothing to ask for with ${p.slug}.`)
  return `In my Exact app, add ${ask}. Use Lightspeed's ${p.of[0]}.

Read ${guide}/agents/${p.slug}.md first. It has an example that compiles and every prop, so don't guess. If the app doesn't have Lightspeed yet, follow ${site}/installation.md.

Keep the state in my app, use ui. tokens for any colour or space you add, and give what you add a testId. Then add a test for it, run exact check and exact test, and fix what they report.`
}

/** From nothing to an app that runs and says hello, and no further. */
export const hello: Prompt = {
  name: "ready-to-start", title: "Ready to start", about: "Exact, Lightspeed and a small app that says hello. The rest is up to you.",
  text: `Set up Exact and Lightspeed on this computer, and make a small app that is ready to develop.

Read ${site}/installation.md and follow it. It sets up Exact if this computer doesn't have it, makes the app and adds Lightspeed. Ask me before you install anything on my computer. Call the folder hello-lightspeed, unless I say otherwise.

Keep the app that "bun run lightspeed new" makes: one screen that says hello, a button that counts, and a test. Don't add screens or ideas of your own.

Run exact check and exact test, and fix what they report. Then start exact dev web and open the app.

At the end, tell me in a few lines where the app is, how to open it on each platform, which file to change first, and how to change its look.`,
}

/** The places an app can run, as the installation page offers them. */
export const places = ["iPhone", "Android", "Mac", "Web"]
/** The prompt for someone's own idea. Without one, it shows what to fill in. */
export const startWith = (idea = "", places: string[] = [], on = places.map(p => (p === "Web" ? "the web" : p))) => `Make an app with Exact and Lightspeed: ${idea.trim() ? `${idea.trim().replace(/[.\s]+$/, "")}.${on.length ? ` It runs on ${on.length > 1 ? `${on.slice(0, -1).join(", ")} and ${on.at(-1)}` : on[0]}.` : ""}` : "<your idea, and the platforms it runs on>."}

Read ${site}/installation.md and follow it. It sets up Exact if this computer doesn't have it, makes the app and adds Lightspeed. Ask me before you install anything on my computer.

Then read the app's AGENTS.md and the short guide it names. Before you build, tell me in a few lines which screens you'd make and what people do on each. Start from a Lightspeed block or component wherever one fits, and read a component's own file before you use it.

Build one screen at a time. Show what happens while it loads, when there is nothing yet and when something fails. After each screen, run exact check and exact test, and fix what they report. At the end, show me how to open the app on each platform.`

export const start: Prompt = {
  name: "start-an-app", title: "Start with an idea", about: "From your idea to a running app with Exact and Lightspeed.",
  asks: [{ name: "idea", about: "your idea, and the platforms it runs on" }],
  text: startWith(),
}

/** Whole tasks. Agents that are connected to Lightspeed offer them as commands. */
export const tasks: Prompt[] = [
  hello,
  start,
  {
    name: "add-lightspeed", title: "Add it to an app you have", about: "Installs Lightspeed and connects your agent.",
    text: `Add Lightspeed, the UI system made for Exact, to this app.

Read ${site}/installation.md and follow "Add it to an app". Commit nothing yet. Then tell me which files changed, and which three screens of mine would gain the most from Lightspeed's components.`,
  },
  {
    name: "build-a-screen", title: "Build a screen", about: "A new screen from Lightspeed's blocks and components.",
    asks: [{ name: "screen", about: "what the screen is for, and what people do on it" }],
    text: `Build a screen in this Exact app with Lightspeed: <what the screen is for, and what people do on it>.

Read ${guide}/AGENTS.md first, then only the files of the components you use. Start from a block if one fits.

Include what is easy to forget: what it shows while it loads, when there is nothing yet, and when something fails. One main button to the screen. Give controls a testId.

Then test what people do on it, run exact check and exact test, and fix what they report.`,
  },
  {
    name: "use-lightspeed-here", title: "Move your own UI over", about: "Swaps hand-made controls for Lightspeed's.",
    asks: [{ name: "place", about: "a file or a screen" }],
    text: `Move <a file or a screen> over to Lightspeed.

Read ${guide}/AGENTS.md first, then only the files of the components you use. Swap hand-made buttons, fields, menus, dialogs and lists for Lightspeed's, and colours, corners and gaps for ui. tokens. Leave what the screen does as it is, and keep every testId.

Work in small steps, and run exact check and exact test after each one. At the end, list what you left alone and why.`,
  },
  {
    name: "come-from-shadcn", title: "Bring a screen from shadcn/ui", about: "Rewrites a React screen in Contract. It also works for React Native Reusables.",
    asks: [{ name: "screen", about: "paste the React code, or name its file" }],
    text: `Rewrite this screen for my Exact app with Lightspeed: <paste the React code, or name its file>.

It uses shadcn/ui or React Native Reusables. Read "Coming from shadcn/ui" in ${guide}/AGENTS.md first: the colours have the same names, and a component's parts are props here. Then read the files of the components you use.

If it has a theme in CSS, save that as theme.css and run: bun run lightspeed theme --from theme.css

Keep the words, the order and what each thing does. Run exact check and exact test, and tell me what has no counterpart.`,
  },
  {
    name: "make-a-theme", title: "Make it look like your brand", about: "A theme from a colour, a site or a description.",
    asks: [{ name: "brand", about: "a colour, your website, or a few words" }],
    text: `Give this app the look of <a colour, your website, or a few words>, with Lightspeed's theme.

Choose an accent, a neutral, corners and density. \`bun run lightspeed theme --help\` lists the choices. If you are connected to Lightspeed, try them with check_theme first. Tell me in a sentence why they fit, then apply them.

Don't edit files in node_modules or write ui. tokens in app.forma. Swap any colour written in hex in my own views for the ui. token that means the same. Then run exact check.`,
  },
  {
    name: "review-my-ui", title: "Review your UI", about: "Finds what people would trip over, and changes nothing yet.",
    text: `Review the UI of this Exact app. Change nothing yet.

Read ${guide}/AGENTS.md, then look for: controls without a label, more than one main button on a screen, colours or sizes written by hand where a ui. token fits, hand-made controls that Lightspeed has, missing loading, empty and error states, and steps that can't be undone without a question first.

Give me a list with the file and line, what is wrong and the fix, with what hurts people most at the top. Then ask me which ones to do.`,
  },
  {
    name: "update-lightspeed", title: "Update Lightspeed", about: "Moves the app to the newest version, and fixes what changed.",
    text: `Update Lightspeed in this app.

Run \`bun run lightspeed version\`, then read ${site}/releases.md for what changed since then. Tell me what affects this app before you change anything.

Then install the newest version with the command on that page, fix what changed, and run exact check and exact test.`,
  },
]

/** The look and the view from the theme builder. */
export const themePrompt = (choice: { command: string; css: string; code: string }) => `${choice.code ? "Give my Exact app this look, and add this view to it, with Lightspeed." : "Give my Exact app this look with Lightspeed."}

If the app doesn't have Lightspeed yet, follow ${site}/installation.md. Then${choice.css ? " save this as theme.css in the app's folder:\n\n```css\n" + choice.css + "\n```\n\nand" : ""} run this in the app's folder:

\`\`\`sh
${choice.command}
\`\`\`

It keeps the choices in lightspeed.theme.json. Commit that file. Don't edit files in node_modules, and don't write ui. tokens in app.forma. If my own views have colours written in hex, use the ui. token that means the same.
${choice.code ? `
This is the view. Its components hold examples: put in my app's own words, state and actions, and read ${guide}/agents/<name>.md before you change one.

\`\`\`contract
${choice.code}
\`\`\`
` : ""}
Then run exact check and exact test, and fix what they report.`
