# Icon

Line icons from Lucide, in the text colour. It helps people find an action or a row at a glance, best with words beside it.

```contract
use { Icon, IconName } from "@lightspeed/ui"

row(gap=24, flex-wrap="wrap", justify-content="center"):
  Icon(name=IconName.Search, label="Search")
  Icon(name=IconName.Star, label="Favourite")
  Icon(name=IconName.Mail, label="Messages")
  Icon(name=IconName.Moon, label="Night")
  Icon(name=IconName.Settings, label="Settings")
```

- `name` can be written out or come from your state. To let people choose one, use Icon Picker.
- Without a `label` the icon is decoration, and screen readers skip it.

```text
Icon(name: IconName, size: number = 20, label: string = "")
IconName: IconName.Check | IconName.Close | IconName.Plus | IconName.Minus | IconName.Search | IconName.ChevronDown | IconName.ChevronUp | IconName.ChevronRight | IconName.ArrowLeft | IconName.ArrowRight | IconName.Info | IconName.Settings | IconName.LogOut | IconName.User | IconName.Mail | IconName.Lock | IconName.Alert | IconName.CircleCheck | IconName.CircleX | IconName.More | IconName.Sun | IconName.Moon | IconName.Copy | IconName.Star | IconName.Pencil | IconName.Menu | IconName.Link | IconName.ChevronLeft | IconName.ArrowUp | IconName.Eye | IconName.EyeOff | IconName.Calendar | IconName.Package | IconName.Send | IconName.Dollar | IconName.Image | IconName.Camera | IconName.Paperclip | IconName.Mic | IconName.AudioLines | IconName.Fuel | IconName.Droplet | IconName.Truck | IconName.Gauge | IconName.Clock | IconName.Bell | IconName.Pause | IconName.Play | IconName.TrendingUp | IconName.Users | IconName.CreditCard | IconName.Trash | IconName.Share
```
