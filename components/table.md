# Table

Facts in rows and columns. It lets people compare things by the same facts, such as invoices, members or prices.

```contract
use { Table, TableColumn, TableRow } from "@lightspeed/ui"

Table(label="Planets", columns=[
  TableColumn(key="planet", label="Planet"),
  TableColumn(key="moons", label="Moons", numeric=true),
  TableColumn(key="day", label="Day", numeric=true)
], rows=[
  TableRow(id="earth", cells=["Earth", "1", "24 h"]),
  TableRow(id="mars", cells=["Mars", "2", "25 h"]),
  TableRow(id="jupiter", cells=["Jupiter", "95", "10 h"])
])
```

- `cells` follow the order of `columns`. The first cell names its row.
- A table that is too wide scrolls sideways.
- On iOS, screen readers get a named group of texts, without rows and columns.

```text
Table(label: string, columns: TableColumn[], rows: TableRow[], testId: string = "", style: sizing?)
TableColumn(key: string, label: string, numeric: bool = false)  // a record
TableRow(id: string, cells: string[])  // a record
```
