# Slider

A number between two ends. It suits values that people set by feel, such as volume or brightness.

```contract
use { Slider } from "@lightspeed/ui"

state thrust = 60
view:
  Slider(bind=thrust, label="Thrust", step=5, unit="%")
```

- This is the platform's own control. On the web it takes your theme's main colour, and elsewhere the accent colour.
- It ticks under the finger at each step. With more than 20 steps, it ticks 20 times from end to end.
- Android has no slider. For an app that lists Android in `app.json`, `sync` puts in a slider that Lightspeed draws, with a − and a + button beside it. The app gets it on every platform.

```text
Slider(label: string, value: number, change: action(number), min: number = 0, max: number = 100, step: number = 1, unit: string = "", help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
```
