# Lightspeed's roadmap

What is out and what is planned. There are no dates, and the order can change. Don't use a planned component: it doesn't exist yet.

## 0.1 First version (out)

The base: components, blocks and themes.

- 43 components and 7 blocks for the web, iOS, macOS and Android
- Themes, with a builder and any shadcn/ui theme
- A guide, prompts and a server for coding agents

## 0.2 Touch and motion (out)

Controls that answer when you use them.

- Haptics in every control that changes a value
- Tabs with icons and motion, and more kinds of Toast
- Buttons that show they are working
- Tested on an iPhone

## 0.3 Forms and reviews (next)

The fields that forms still miss.

- Rating: Stars to give, or to show a review's score.
- Combobox: A list you search by typing, for one choice or a few.
- Code Input: A box for each digit of a code.
- Tag Input: Words that turn into tags as you type.
- Date Field: The platform's own date and time pickers, dressed like our other fields.
- Button Group: Buttons that belong together, joined.
- A number kind for Input, with the platform's own keypad and stepper
- Two blocks: reviews, and a settings page

## 0.4 Bigger apps (later)

For apps with many screens, on a phone or a computer.

- Command Menu: Everything an app can do, found by typing.
- Split View: Panes you can resize, for the Mac and the web.
- Steps: How far you are in a longer task.
- Two blocks: a first visit, and an app frame around Exact's own tab bar and sidebar
- The motion of 0.2 on Android too, as Exact brings it there

## 0.5 Data (later)

For apps with a lot to look at.

- Charts: Lines, bars and rings in your theme's chart colours.
- Timeline: What happened, in order.
- Tree View: Folders in folders.
- Carousel: Cards to swipe through.
- A Table you can sort and pick rows in
- Two blocks: a dashboard, and a chat

## 1.0 Stable (later)

After this, only a new first number may break your code.

- Exact at a version that keeps its promises between updates
- An app in the stores that is made with Lightspeed
- Tests on real phones for each release, Android ones too

## Platforms

Examples of the docs that pass Exact's check, with Exact at 393cd50e: 77 of 77 on the web, iOS, macOS and Android, 11 on Windows and 0 on Linux. Lightspeed doesn't support Linux and Windows yet.

## Left out on purpose

- Tab bars, sidebars and going back: Exact uses the platform's own. Our blocks will be built around them.
- Sheets: Exact has them, and our Dialog is already one on iOS.
- Long lists: Exact's list handles thousands of rows. Our List is for short ones.
- Breadcrumbs, page numbers and floating buttons: They belong to websites or to Material Design. Most Exact apps won't need them.

## Beside the components

- npm (next): Today you install Lightspeed from its GitHub release. A package on npm makes that line shorter and updates easier.
- New versions of Exact (next): We try Lightspeed on them as they come, and each release says which one it was tested with.
- Lightspeed UI, the app (later): The Gallery and the Showcase in one app for the App Store and Google Play, to try every component on your own phone.

Today Lightspeed has 43 components and 7 blocks.
