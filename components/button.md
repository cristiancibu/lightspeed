# Button

Runs an action. It saves, sends, adds or deletes. To take someone to another page, a Link is the better choice.

```contract
use { Button, ButtonVariant, IconButton, IconName, Text, TextSize, TextTone } from "@lightspeed/ui"

state launches = 0
action launch:
  launches = launches + 1
action hold:
  launches = max(0, launches - 1)
action reset:
  launches = 0
view:
  row(gap=8, flex-wrap="wrap", justify-content="center"):
    Button(label="Launch", press=launch)
    Button(label="Hold", variant=ButtonVariant.Outline, press=hold)
    IconButton(label="Clear the count", icon=IconName.Close, press=reset)
  Text(value=`Launches: ${launches}`, size=TextSize.Small, tone=TextTone.Muted)
```

## While it works

Set `busy` while your server answers. The button can't be pressed again, a turning mark takes the place of its icon, and it says `busyLabel`.

```contract
use { Button, ButtonVariant, Icon, IconName } from "@lightspeed/ui"

state joining = false
task join when joining
  after(2200, joined)
action register:
  joining = true
action joined:
  joining = false
view:
  row(gap=8, flex-wrap="wrap", justify-content="center"):
    Button(label="Register", press=register, busy=joining, busyLabel="Registering…"):
      Icon(name=IconName.User, size=16)
    Button(label="Save", variant=ButtonVariant.Outline, press=register, busy=joining, busyLabel="Saving…")
```

## Variants

Six looks. Use one `Default` to a view, for its main action, and `Destructive` only for what can't be undone.

```contract
use { Button, ButtonVariant } from "@lightspeed/ui"

row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Default")
  Button(label="Secondary", variant=ButtonVariant.Secondary)
  Button(label="Outline", variant=ButtonVariant.Outline)
  Button(label="Ghost", variant=ButtonVariant.Ghost)
  Button(label="Link", variant=ButtonVariant.Link)
  Button(label="Destructive", variant=ButtonVariant.Destructive)
```

## Sizes

`Medium` is the standard size. All three are a little taller in a window under 640px wide, where people use a finger.

```contract
use { Button, ButtonSize } from "@lightspeed/ui"

row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Small", size=ButtonSize.Small)
  Button(label="Medium", size=ButtonSize.Medium)
  Button(label="Large", size=ButtonSize.Large)
```

## With an icon

What you put inside a button goes before its label. An icon of 16 suits every size.

```contract
use { Button, ButtonVariant, Icon, IconName } from "@lightspeed/ui"

row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="New chat", variant=ButtonVariant.Outline):
    Icon(name=IconName.Plus, size=16)
  Button(label="Send"):
    Icon(name=IconName.Send, size=16)
```

## Feedback

What a press feels like on a phone. Buttons are still unless you give them one. Keep it for a press that matters, such as a payment.

```contract
use { Button, ButtonVariant, Haptic } from "@lightspeed/ui"

row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Light", variant=ButtonVariant.Outline, feedback=Haptic.Light)
  Button(label="Heavy", variant=ButtonVariant.Outline, feedback=Haptic.Heavy)
  Button(label="Success", variant=ButtonVariant.Outline, feedback=Haptic.Success)
  Button(label="Error", variant=ButtonVariant.Outline, feedback=Haptic.Error)
```

## Disabled

It fades, and can't be pressed.

```contract
use { Button, ButtonVariant, IconButton, IconName } from "@lightspeed/ui"

row(gap=12, flex-wrap="wrap", align-items="center", justify-content="center"):
  Button(label="Launch", disabled=true)
  Button(label="Hold", variant=ButtonVariant.Outline, disabled=true)
  IconButton(label="Settings", icon=IconName.Settings, bordered=true, disabled=true)
```

## Icon button

A square button that shows only an icon. Choose one to see it plain and with `bordered`.

```contract
use { IconButton, IconName, IconPicker } from "@lightspeed/ui"

state icon = IconName.Star
view:
  IconPicker(bind=icon, label="Icon")
  row(gap=12, align-items="center"):
    IconButton(label="Plain", icon=icon)
    IconButton(label="Bordered", icon=icon, bordered=true)
```

- `IconButton` needs a `label`, which is its name for screen readers.

```text
Button(label: string, press: action() = noop, variant: ButtonVariant = ButtonVariant.Default, size: ButtonSize = ButtonSize.Medium, disabled: bool = false, busy: bool = false, busyLabel: string = "", feedback: Haptic = Haptic.None, testId: string = "", style: sizing?)  // takes indented content
ButtonVariant: ButtonVariant.Default | ButtonVariant.Destructive | ButtonVariant.Outline | ButtonVariant.Secondary | ButtonVariant.Ghost | ButtonVariant.Link
ButtonSize: ButtonSize.Small | ButtonSize.Medium | ButtonSize.Large
IconButton(label: string, icon: IconName, press: action() = noop, bordered: bool = false, disabled: bool = false, feedback: Haptic = Haptic.None, testId: string = "")
Haptic: Haptic.None | Haptic.Selection | Haptic.Light | Haptic.Medium | Haptic.Heavy | Haptic.Soft | Haptic.Rigid | Haptic.Success | Haptic.Warning | Haptic.Error
```
