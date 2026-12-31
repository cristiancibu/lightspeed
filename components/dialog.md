# Dialog

A panel over the page. On iOS it is a sheet. It suits a short task that shouldn't take people away from where they are, such as inviting someone to a project.

```contract
use { Avatar, Button, ButtonVariant, Card, Dialog, Icon, IconName, Input, InputKind, List, ListItem, Select, SelectOption, Switch, Text, TextSize, TextTone } from "@lightspeed/ui"

state email = ""
state role = "edit"
state anyone = false
state guests: string[8] = []
derive ready = email.includes("@")
action open:
  showModal("invite")
action add:
  if ready:
    guests = guests.concat([email.trim()]).slice(0, 8)
    email = ""
action done:
  close("invite")
view:
  Card(title="Mission to Mars", description="Launches in 212 days."):
    row(gap=8, align-items="center"):
      Avatar(initials="AL")
      Avatar(initials="GH")
      Text(value=(guests.isEmpty() ? "Two people" : `${guests.length + 2} people`), size=TextSize.Small, tone=TextTone.Muted)
    Button(label="Invite people", press=open):
      Icon(name=IconName.Users, size=16)
  Dialog(id="invite", title="Invite people", description="They get an email with a link to the mission."):
    row(gap=8, align-items="flex-end"):
      column(flex=1, min-width=0):
        Input(bind=email, label="Email", kind=InputKind.Email, placeholder="sam@example.com", submit=add)
      Button(label="Add", press=add, variant=ButtonVariant.Secondary, disabled=!ready)
    Select(bind=role, id="invite-role", label="They can", options=[
      SelectOption(value="edit", label="Edit"),
      SelectOption(value="view", label="Only look")
    ])
    List(label="People", items=[
      ListItem(id="ada", title="Ada Lovelace", detail="ada@example.com", value="Owner"),
      ListItem(id="grace", title="Grace Hopper", detail="grace@example.com", value="Can edit")
    ].concat(guests.map(g => ListItem(id=g, title=g, detail="Invited", value=(role == "edit" ? "Can edit" : "Can look")))))
    Switch(bind=anyone, label="Anyone with the link can look")
    row(justify-content="flex-end", gap=8):
      Button(label="Done", press=done)
```

## One question

A single field is often enough.

```contract
use { Button, ButtonVariant, Dialog, Heading, Input } from "@lightspeed/ui"

state ship = "Swift"
action edit:
  showModal("rename-ship")
view:
  Heading(value=ship, level=3)
  Button(label="Rename the ship", variant=ButtonVariant.Outline, press=edit)
  Dialog(id="rename-ship", title="Rename the ship", description="The crew sees the new name at once."):
    Input(bind=ship, label="Name")
```

- Open it with `showModal("id")` and close it with `close("id")`. It has a Close button, and Escape or a press outside closes it too.
- Anything can go in it. Put your buttons last, in a `row` with `justify-content="flex-end"`.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
Dialog(id: string, title: string, description: string = "", closeLabel: string = "Close", closed: action() = noop)  // takes indented content
```
