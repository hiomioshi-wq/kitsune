# Accessibility

Kitsune aims to be usable by everyone and to follow WCAG 2.2 AA where practical.

## What's supported
- Skip link, landmarks (sidebar, primary/mobile navigation, main), and labeled controls
- Keyboard navigation, visible focus indicators, and a command palette (⌘K / Ctrl+K)
- `prefers-reduced-motion`, `prefers-contrast`, and forced-colors (Windows high contrast) support
- Higher Contrast and Windows forced-colors include the custom World conversation and activity dialogs, with clear system-colored surfaces, borders, and focus outlines.
- Polite live-region toasts for status messages
- Named dialogs with keyboard focus kept inside the readers, visual novels, and shared app dialogs
- World conversations label the choice group and associate each choice with the current dialogue text.
- Readable-font options (Atkinson Hyperlegible, Lexend), adjustable themes, text-to-speech listening
- **Settings → Accessibility** includes text size, link underlines, stronger focus outlines, higher contrast, larger controls across World activity panels and navigation, and a switch for single-key shortcuts in app navigation, readers, visual novels, and the main World map.
- **Quick Accessibility panel** (`Alt+Shift+A`, topbar Accessibility icon, or Command Palette `⌘K`) with instant toggles, display filters, read-aloud trigger, and one-click presets (**Low vision**, **Dyslexia friendly**, **Calm & migraine**, **Motor & keyboard**, and **Reset to default**).
- **Color vision & display filters** (`protanopia`, `deuteranopia`, `tritanopia` SVG color matrices, `grayscale`, and smart `inverted` that preserves natural image colors).
- **Screen tint overlay** (Warm, Amber, Sepia, Green, Rose) and **Screen dimmer** (15%, 30%, 45%) for light sensitivity, Irlen syndrome, and migraines (automatically disabled under `forced-colors: active`).
- **WCAG 1.4.12 text spacing & reading comfort**: adjustable line spacing (1.75× / 2.05×), letter spacing, word spacing, paragraph spacing, option to remove italics and justification, **Reading ruler** (`Alt+Shift+L`, optional no-dim mode), and reversible **Bionic reading emphasis**.
- **Pointer, layout, and motion controls**: large high-contrast cursor, reduce transparency (opaque surfaces), always-visible high-contrast scrollbars, crisp borders on all controls, simplified interface mode, and pause decorative animations.
- **Timing & sensory assistance**: configurable notification duration (**Normal**, **Long 9s**, or **Stay open** with manual Dismiss), **Visual sound captions** for interface sound effects, and a floating **Read-aloud toolbar** (`Alt+Shift+R`) with Play, Pause/Resume, Stop, and speaking-rate controls.
- Pre-paint application of saved accessibility preferences in `index.html` to prevent flashes of unstyled content on reload.
- Global accessibility shortcuts: `Alt+Shift+A` (quick panel), `Alt+Shift+R` (read selection/page aloud), `Alt+Shift+L` (toggle reading ruler), `Alt+Shift+C` (toggle higher contrast), `Alt+Shift+F` (focus mode), `Alt+Shift+D` (dwell click), `Alt+Shift+Z` (text loupe), `Alt+Shift+H` (jump to heading), `Alt+Shift+J` (quick jump menu), `Alt+Shift+G` (crosshair guides).
- **High-contrast theme overrides** (HC Dark, HC Light, Warm paper) and **WCAG 1.4.8 reading line length** (`62ch` / `80ch`).
- **Structure & focus highlights**: highlight all links, highlight headings, highlight active paragraph on hover/focus, highlight focused form fields, disable smooth scrolling, and **pointer crosshair alignment guides**.
- **Heading outline navigator** (`Alt+Shift+H`) and **Keyboard quick jump menu** (`Alt+Shift+J`).
- **Color contrast ratio checker**: interactive WCAG 2.2 AA/AAA contrast calculator that can sample Kitsune's current theme colors.
- **Additional visual & motor aids**: text scaling up to **180%**, **bold body text**, **text-only mode** (dims images), **one-handed / visual-field layout** (left/right column alignment), **floating page-scroll buttons** (Top / Up / Down), **polite page-change announcements** for screen readers, and **mute all audio & video** guard.
- **Wave 5 assistive tools**: **RSVP word-by-word speed reader** (150–600 WPM with ORP center-letter highlight), **reading ruler color & height options** (Accent, Yellow, Blue, Green, Pink; Compact, Normal, Tall), **docked assistive quick bar**, **page landmark outlines**, **tab-order number badges**, and a **Test announcer** button.
- **Wave 6 polish**: **Reading mask** (heavy focus blinder), **click/tap ripple feedback**, **larger shortcut badges**, **OS accessibility status summary**, and **Undo** action after applying any accessibility preset.
- **Focus mode**, **reading progress bar**, **floating keyboard focus tracker**, **dwell click** (auto-click on hover with configurable 0.8s / 1.2s / 1.8s delay and radial progress ring), **hover/focus button label tooltips**, **text magnifier loupe**, and **visual notification pulse**.
- **Built-in Accessibility checker** (`openA11yAudit`) scans the current view for missing alt text, unnamed buttons/links, unlabeled form fields, skipped heading levels, and small targets (< 24×24px), with one-click highlight and scroll-to-element.
- **Read-aloud toolbar** now includes a live installed **voice picker** and **Copy text** button.
- **Export / Import accessibility profile** as JSON from Settings → Accessibility or the Command Palette.
- Changes to segmented accessibility preferences announce the selected option through a screen reader status message.
- On the main World map, **Location** shows your region, coordinates, the action within reach, and directions to nearby visited places. Turn on **World location announcements** to hear region and nearby action changes while the map has focus. **World step buttons** describe one tile of movement in each direction and announce the resulting location or a blocked path.
- The main World map offers **World step buttons** for single-tile movement. **Untimed fishing** keeps the bite available until you choose to reel in. Change either preference in Accessibility settings, or change fishing mode during a cast.
- Foxfire Memory Match names each card, announces reveals and matches with row and column positions, moves focus to the next available card, and lets you review mismatches at your own pace. Mosaic Court labels each tile, describes its keyboard controls, preserves focus after each move, and announces remaining moons and turns. The Bell Foundry announces temperature and casting results, describes heat changes in words, and keeps focus on the next useful control. Use the arrow keys to move between cards or tiles.
- Lantern Hedge Maze announces each move, lantern pickup, blocked path, and gate requirement, and keeps focus on the position summary after movement. It also describes available paths and supports direction buttons and arrow-key movement. Stained Glass Studio has a text view that lists every pane, its color, and its neighbors, preserves focus while you edit, and announces color conflicts and progress.
- Canal Lock House describes transfers and all basin levels after each pour. Foxhold Locksmith supports named controls for individual pins and spells out past guesses and feedback.
- Foxhold Aviary announces each identification result in text, moves focus to the result after an answer, and hides its decorative bird animation from assistive technology. Foxhold Perfumery retains selected notes when it redraws, explains its selection controls, announces the ingredient count and cost, and disables blending until the selection and funds are sufficient.
- Foxhold Apiary gives each hive a spoken fill and harvest status, states the queen's preferred flower, and restores focus to the hive action after planting, tending, or harvesting.
- Moonwake Aquarium labels its section controls as a group and exposes the selected section with pressed state. It hides the decorative tank canvas from screen readers, lists displayed fish in text, provides a keyboard-operable food drop control, and pauses fish animation when reduced motion is requested. Its specimen quiz announces correct or incorrect answers with the specimen and clue, moves focus to feedback, and then focuses the next clue. The species gallery has list semantics and names each add or remove action with the fish species. The decor shop names prices, active biome state, and placed decorations in text, then announces purchases and biome changes with focus on the result.
- Windvane Loft names each sail, heading, and target, announces duet sync status and solo rotation count, preserves focus on the adjusted sail, and moves focus to explicit success or failure feedback. Brask Clocktower announces the current gear positions and targets as turns are made. Lantern Loom keeps unfinished color selections when you cut practice cloth and announces the focused result after each pattern check.
- Lantern Printing Press lets you review and undo headline choices before printing. Brask Clocktower describes every gear and its target, including changes caused by neighboring gears.
- Starlight Observatory has numbered star buttons, marks the next star as the current step, announces progress or an out-of-order selection, and preserves your place when you browse constellations. Lantern Quiz Hall announces the answer in text and moves focus to feedback before the next question, without relying on checkmarks or crosses.
- Visual novels offer instant dialogue and deliberate advance, which keeps the current line in place when you click or scroll the scene.
- Manga reader shortcuts leave native keyboard controls, including the page range slider and selects, available when those controls have focus.
- The manga reader page slider announces the current page or spread and total page count.
- The manga reader announces the page number when an image fails to load.
- The manga page picker names each page and bookmark, marks the current page, and restores focus when the picker closes.
- The manga reader settings panel has an accessible region name, exposes its expanded state, and restores focus to its toggle when dismissed.
- The manga reader names its layout, direction, fit, tap zone, page turn, colour, and focus timer option groups; selected choices expose pressed state.
- The manga Page Text panel exposes its expanded state, has a heading-based region name, and returns focus to its toggle when closed.
- OCR progress is announced through a polite status region with updates limited to meaningful progress changes.
- Manga OCR search announces match counts and ignores stale results from earlier queries.
- Manga OCR search explains that only pages already processed by OCR are searchable and how to add pages.
- Extracted manga text is grouped under page headings, including when viewing a spread, and stale page updates are discarded.
- The Page Text panel announces its indexed-page count and copy or export results in status text.
- OCR language and text layout selectors have connected labels; whole-volume OCR exposes its active state, announces remaining work, and confirms stop or failure.
- Translation controls use a clear language label, and page or selection translations announce completion and failures through status text.
- OCR language and text layout selectors explain that their choices apply to new reads and announce the selected setting.
- Extracted OCR text follows the interface text-size setting, uses more generous line spacing, and scrolls within a viewport-aware reading area.
- Manga OCR read-aloud exposes its active state and announces start, stop, completion, or playback failure.
- Manga OCR read-aloud lets readers select an installed system voice and speaking rate, and remembers those preferences.
- Reading Stats' yearly activity heatmap labels each day with its date, pages read, and listening time for screen readers.
- Reading Stats' hourly, weekly, and 30-day charts include text descriptions of every plotted value.
- Reading Stats lists achievements with explicit earned status and readable progress descriptions.

## Known gaps
- Some manga page images have no text alternative (scans of image-only pages)
- Some canvas-based minigames and maps still depend on visual cues.

## Feedback
Found a barrier? Open an issue using the bug report template and include the assistive technology and browser you used.
