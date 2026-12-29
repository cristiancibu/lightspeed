# Spinner

Work of unknown length. It suits a short wait, such as a button that is saving or a page that is on its way.

```contract
use { Spinner } from "@lightspeed/ui"

Spinner(label="Aligning the dish")
```

- It turns until you set `still`. To follow Reduce Motion, declare `type Media = { prefersReducedMotion: bool }` and `resource media = exactViewport() as shape Media`, then pass `still=media.prefersReducedMotion`.
- Lightspeed doesn't do that for you, because it stops every `exact test web` in the app with Exact 0.1.0.

```text
Spinner(label: string, still: bool = false, testId: string = "")
```
