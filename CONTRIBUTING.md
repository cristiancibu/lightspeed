# Contributing

New here? Start with the [Contributing page](https://cristiancibu.github.io/lightspeed/contributing): ways to help, how to set up,
and how to send a change. This file holds the details.

- `packages/ui`: the library. Tokens are in `ui.forma`, the theme generator in `theme/`.
- `apps/gallery`: shows every component and holds the tests.
- `apps/showcase`: whole screens, as in real apps. The home page runs them: `works.ts` in `docs` lists its tabs and the scenes in the phone.
- `docs`: the documentation site. The example on each page in `content.ts` is also its live demo: `demo.ts` makes one app of them all. The theme builder on the Customization page is an Exact app too, from `builder.ts`.

You need [Exact](https://github.com/expo/exact) built from source, with `EXACT_ROOT` set to its folder, and
[Bun](https://bun.sh). Run `bun install` once: the docs use [Pagefind](https://pagefind.app) for their search. Building the docs also needs Chrome, which takes the picture each page shows when it is shared. Set `CHROME` if it isn't in the usual place.

## Check your work

```sh
bun run check        # checks web, iOS, macOS and Android, and runs the tests
bun run android gallery --install   # builds the gallery for Android and opens it on an emulator or phone
bun run agents       # writes packages/ui/AGENTS.md again, after a change to a component or its page
bun run pack --try   # makes the package, and installs it in a new app
bun run docs:check   # compiles every example in the docs
bun run docs:build   # builds docs/dist
bun run docs:serve   # shows it at http://127.0.0.1:4321/lightspeed/
bun run docs:readme  # draws the README's pictures from the built docs
```

Run `bun run sync` after editing the library while `exact dev` is running. It copies the library into the gallery,
because Exact's web build refuses sources outside the app's folder.

Exact's Chrome runner can't check everything, so many tests fail or are unknown with `exact test web`, and since `Switch` and others ask for the platform, every `expect text` is.
They all pass with `exact test`, except the menu test, which runs in Chrome only.

The docs are plain HTML that `docs/build.ts` writes, with no framework. Their props come from the source. `bun run docs:publish` replaces the live site, and is for maintainers.

## What agents read

`bun run agents` writes `packages/ui/AGENTS.md` and `packages/ui/agents/` from `docs/content.ts`, `docs/prompts.ts` and the
source, so don't edit those by hand. A new component needs a line in `docs/prompts.ts` that says what to ask for with it.
The server for agents is `packages/ui/cli/mcp.ts`.

## Releases

One version covers the whole library, and is in `packages/ui/package.json`. Before 1.0, raise the last number for fixes, and
the middle one for new things or for anything that asks people to change their code. A change that people will notice goes in
`CHANGELOG.md`, under the next version. The Exact it was tested with is beside the version.

Maintainers run `bun run release`, then `bun run docs:publish`. The first checks everything, tags the version and puts the
package on GitHub, and asks before it does. The docs name the package's address, so they come second.

## Rules the compiler enforces

- Library spacing, corners and colours are tokens, not literals.
- `:hover`, `:active` and `:focus-visible` colours are fixed at build time, so each variant is its own branch.
- A native control takes a focus outline and no other state. A `box-shadow`, `border-color` or `:hover` on one is refused.
- `position="fixed"` and `focusout` don't exist on every host. `PressAway` covers the window instead, from a measured place.
- Every platform compiles every branch, so a component that one platform refuses outright can't be fixed with a branch. Android refuses a slider, so `Slider` has a second file in `packages/ui/android/components/`, which `sync` copies over the first for an app that lists Android. Keep the props of the two the same. The gallery and the showcase don't list Android: `scripts/android.sh` checks them on a copy that does.
- To ask which platform a component runs on, use `exactPage()` as `Switch` does. iOS and macOS still check the web's branch, so it can't hold what they refuse, such as `position="fixed"`. It also costs an app with routes `expect text` in `exact test web`: Exact 0.1.0's runner stops there.
- A library cannot give its own drawing `role="checkbox"` or `role="radio"`.
- A `label` holds one title and one control, as plain elements. A component cannot pass its slot on to another.
- `Input` writes its `type` out: without routes, the web build refuses one that changes.
- `exact check macos` can pass and the app still refuse to start, as with `enterkeyhint`. Run it too.
- On iOS a popover panel cannot sit in a route's screen, only a menu can.
- A large title opens small when its page is only a little taller than the screen space under it (Exact 0.1.0). `min-height="100%"` on the scrolled content avoids it.
- A timer (`task`) must be in the app's root, not in a route's screen.
- macOS takes only written-out `option`s in Exact's own `select`, with no `for` or `if`. That is why `Select` opens a menu there.
