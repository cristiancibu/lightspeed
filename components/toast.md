# Toast

A short message that leaves by itself. It confirms something that just happened and needs no answer, such as a saved change.

```contract
use { Button, ButtonVariant, Toast, ToastVariant } from "@lightspeed/ui"

state message = ""
state detail = ""
state kind = ToastVariant.Default
action say(text: string, more: string, variant: ToastVariant):
  message = text
  detail = more
  kind = variant
action dismiss:
  message = ""
view:
  row(gap=8, flex-wrap="wrap", justify-content="center"):
    Button(label="Success", variant=ButtonVariant.Outline, press=say("Course saved.", "", ToastVariant.Success))
    Button(label="Info", variant=ButtonVariant.Outline, press=say("A new map is ready.", "Restart to use it.", ToastVariant.Info))
    Button(label="Warning", variant=ButtonVariant.Outline, press=say("Fuel is low.", "Enough for two more hours.", ToastVariant.Warning))
    Button(label="Danger", variant=ButtonVariant.Outline, press=say("The door is open.", "Close it before you leave.", ToastVariant.Destructive))
  Toast(message=message, detail=detail, variant=kind, dismiss=dismiss)
```

## With a button

`actionLabel` and `action` add one button, such as Undo. Pressing it closes the message too.

```contract
use { Button, ButtonVariant, Text, Toast } from "@lightspeed/ui"

state parcels = 3
state gone = ""
action drop:
  parcels = max(0, parcels - 1)
  gone = "Parcel dropped."
action fetch:
  parcels = parcels + 1
action hide:
  gone = ""
view:
  Text(value=`${parcels} ${parcels == 1 ? "parcel" : "parcels"} on board`)
  Button(label="Drop one", variant=ButtonVariant.Outline, press=drop, disabled=(parcels == 0))
  Toast(message=gone, dismiss=hide, actionLabel="Undo", action=fetch, testId="dropped")
```

## While something loads

`ToastVariant.Loading` stays until you change it. Give the same Toast a new message and variant when the work is done.

```contract
use { Button, Toast, ToastVariant } from "@lightspeed/ui"

state sending = false
state news = ""
task land when sending
  after(2000, landed)
action signal:
  sending = true
  news = "Sending the signal."
action landed:
  sending = false
  news = "They heard you."
action clear:
  news = ""
view:
  Button(label="Send a signal", press=signal, busy=sending, busyLabel="Sending…")
  Toast(message=news, dismiss=clear, variant=(sending ? ToastVariant.Loading : ToastVariant.Success), closable=!sending, testId="signal")
```

## At the top, with more inside

`place` puts it at the top, `lasts` sets how many milliseconds it stays, and 0 keeps it until someone closes it. What you indent under it goes below the words.

```contract
use { Button, ButtonVariant, Progress, Toast, ToastPlace, ToastVariant } from "@lightspeed/ui"

state loaded = 40
state note = ""
action start:
  note = "Loading the ship."
action further:
  loaded = min(100, loaded + 20)
action finish:
  note = ""
view:
  Button(label="Load the ship", press=start)
  Button(label="One more crate", press=further, variant=ButtonVariant.Outline)
  Toast(message=note, detail="Five crates to go in.", dismiss=finish, place=ToastPlace.Top, lasts=0, variant=ToastVariant.Info, testId="loading-ship"):
    Progress(label="Crates", value=loaded)
```

- Put it in the app's root, after the `outlet`: Exact runs its timer only there.
- `above` lifts it by that many pixels, for a screen that keeps a bar or a field at its bottom.
- Use it for news, not for what people must read or answer. For that, use Alert or Alert Dialog.

```text
Toast(message: string, dismiss: action(), variant: ToastVariant = ToastVariant.Default, detail: string = "", actionLabel: string = "", action: action() = noop, lasts: number = 6000, closable: bool = true, place: ToastPlace = ToastPlace.Bottom, dismissLabel: string = "Dismiss", above: number = 0, testId: string = "toast")  // takes indented content
ToastVariant: ToastVariant.Default | ToastVariant.Success | ToastVariant.Info | ToastVariant.Warning | ToastVariant.Destructive | ToastVariant.Loading
ToastPlace: ToastPlace.Bottom | ToastPlace.Top
```
