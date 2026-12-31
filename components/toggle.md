# Toggle

A button that stays pressed. It suits a state that people flip often, such as bold text, mute or a favourite.

```contract
use { Toggle } from "@lightspeed/ui"

state lights = true
state music = false
view:
  row(gap=8):
    Toggle(bind=lights, label="Lights", bordered=true)
    Toggle(bind=music, label="Music", bordered=true)
```

- For a setting, use Switch.
- Set `bordered` to give it an edge.

```text
Toggle(label: string, pressed: bool, change: action(bool), bordered: bool = false, disabled: bool = false, testId: string = "")  // bind replaces pressed and its action
```
