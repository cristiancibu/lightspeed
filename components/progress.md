# Progress

How far along something is. It suits uploads, downloads and steps, where you know how much is left. When you don't, a Spinner is the honest one.

```contract
use { Button, ButtonVariant, Progress } from "@lightspeed/ui"

state fuel = 40
action fill:
  fuel = fuel == 100 ? 0 : fuel + 20
view:
  Progress(label="Fuel", value=fuel)
  Button(label=(fuel == 100 ? "Empty the tank" : "Add fuel"), variant=ButtonVariant.Outline, press=fill)
```

- iOS and macOS show their own bar. macOS draws it in the system's accent colour.

```text
Progress(label: string, value: number, max: number = 100, testId: string = "", style: sizing?)
```
