# Aspect Ratio

Keeps its content in one shape at any width. With it, pictures, videos and maps keep their place while they load.

```contract
use { AspectRatio, TabOption, Tabs, Text, TextTone } from "@lightspeed/ui"

state shape = "wide"
view:
  Tabs(bind=shape, id="shape", label="Shape", tabs=[
    TabOption(value="wide", label="16 / 9"),
    TabOption(value="photo", label="4 / 3"),
    TabOption(value="square", label="1 / 1")
  ]):
    AspectRatio(ratio=(shape == "wide" ? "16 / 9" : shape == "photo" ? "4 / 3" : "1 / 1")):
      column(flex=1, align-items="center", justify-content="center"):
        Text(value=shape, tone=TextTone.Muted)
```

```text
AspectRatio(ratio: string = "16 / 9", testId: string = "", style: sizing?)  // takes indented content
```
