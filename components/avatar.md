# Avatar

A person's picture, or their initials. It goes wherever a person appears: beside a comment, in a list, or in the corner of an app.

```contract
use { Avatar } from "@lightspeed/ui"

row(gap=12, align-items="center"):
  Avatar(initials="EX", src="https://github.com/expo.png", label="Expo")
  Avatar(initials="AL", label="Ada Lovelace")
  Avatar(initials="GH", label="Grace Hopper", size=3)
```

- The initials show while the picture loads, and stay if it fails.
- `size` is in rem, so it follows the reader's text size.
- Leave `label` empty when the name is written next to it.

```text
Avatar(initials: string, src: string = "", label: string = "", size: number = 2, testId: string = "")
```
