# Color Picker

A colour, picked on strips or typed as hex. It suits a brand colour, a label or a theme that people make their own.

```contract
use { ColorPicker } from "@lightspeed/ui"

state hull = "#2563eb"
view:
  ColorPicker(bind=hull, label="Hull", testId="hull", swatches=["#2563eb", "#7c3aed", "#e11d48", "#ea580c", "#16a34a"])
  box(height=72, border-radius=12, background-color=hull)
```

- The field takes six hex digits and nothing else. Your state only ever gets a whole colour, such as `#2563eb`.
- The web and Android draw strips to slide on. iOS and macOS show their own sliders.
- On Android the panel opens in the page and moves what follows down, because Android draws text fields over everything else.
- Give `testId` when there is more than one on a page: it must be unique.

```text
ColorPicker(label: string, value: string, change: action(string), swatches: string[] = [], help: string = "", disabled: bool = false, testId: string = "color", style: sizing?)  // bind replaces value and its action
```
