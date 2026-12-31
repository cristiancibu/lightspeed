# Text and Heading

Words, in sizes that follow the reader's settings. They carry everything people read, from a page's title to the small print.

```contract
use { Heading, Text, TextSize, TextTone } from "@lightspeed/ui"

Heading(value="Seat 4A", level=2)
Text(value="Your seat faces the Earth for most of the flight.")
Text(value="Boards at 08:40.", size=TextSize.Small, tone=TextTone.Muted)
```

## Heading levels

`level` is the heading's place in the page's outline, from 1 to 4, and screen readers use it to move around. Use one level 1 on a page. Level 2 is the standard, and has a line under it.

```contract
use { Heading } from "@lightspeed/ui"

Heading(value="Level 1", level=1)
Heading(value="Level 2", level=2)
Heading(value="Level 3", level=3)
Heading(value="Level 4", level=4)
```

## Text sizes

`Body` is the standard size. `Lead` is for the sentence under a title, and is always muted unless its tone is `Destructive`.

```contract
use { Text, TextSize } from "@lightspeed/ui"

Text(value="Lead: a week in orbit, with all meals.", size=TextSize.Lead)
Text(value="Body: the shuttle leaves from gate 4.")
Text(value="Small: windows can't be opened.", size=TextSize.Small)
```

## Tones

`Muted` is for what matters less, and `Destructive` for what went wrong. The words must still say it, because not everyone sees the colour.

```contract
use { Text, TextTone } from "@lightspeed/ui"

Text(value="Default: boarding has started.")
Text(value="Muted: last updated a minute ago.", tone=TextTone.Muted)
Text(value="Destructive: this ticket has expired.", tone=TextTone.Destructive)
```

## Strong

`strong` is a little heavier, for a name or a number that should stand out. It works with every size and tone.

```contract
use { Text, TextSize, TextTone } from "@lightspeed/ui"

Text(value="Ada Lovelace", strong=true)
Text(value="Commander", size=TextSize.Small, tone=TextTone.Muted)
Text(value="Two seats left", size=TextSize.Small, tone=TextTone.Destructive, strong=true)
```

## Width

`style` takes a named style with a size. Here it keeps the lines short, which makes long text easier to read.

```contract
use { Text } from "@lightspeed/ui"

style Narrow:
  max-width="15rem"

Text(value="From up here, a day lasts ninety minutes and the coffee floats out of its cup.", style=[Narrow])
```

- Sizes are in rem, so text follows the reader's own text size.
- `Heading` has no `tone` or `style`: its level sets how it looks.
- Give either a `testId` to find it in a test. It changes nothing on the page.
- Both keep the last words of a text together, so that no line has one word alone. `tidy` does that for a text you draw yourself: `text(tidy(body))`.

```text
Text(value: string, size: TextSize = TextSize.Body, tone: TextTone = TextTone.Default, strong: bool = false, testId: string = "", style: sizing?)
TextSize: TextSize.Small | TextSize.Body | TextSize.Lead
TextTone: TextTone.Default | TextTone.Muted | TextTone.Destructive
Heading(value: string, level: number = 2, testId: string = "")
```
