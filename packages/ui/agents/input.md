# Input

One line of text. It takes a name, an email, a password or a search.

```contract
use { Input, InputKind } from "@lightspeed/ui"

state email = ""
view:
  Input(bind=email, label="Email", kind=InputKind.Email, autocomplete="email", placeholder="ada@example.com", help="We send your boarding pass here.")
```

- `kind` picks the keyboard. `autocomplete` takes HTML's names.
- Set `reveal` on a password to give it a button that shows what was typed.
- Give it an `id` to move there with `focus("id")`.

```text
Input(label: string, value: string, edit: action(string), submit: action() = noop, kind: InputKind = InputKind.Plain, autocomplete: string = "", placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, reveal: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
InputKind: InputKind.Plain | InputKind.Email | InputKind.Password | InputKind.Search | InputKind.Phone | InputKind.Url | InputKind.Code
```
