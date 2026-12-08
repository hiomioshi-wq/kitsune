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
