# Documentation tooling

Three jobs live here: generating screenshots of the menuconfig installer, generating the
Command Reference from the real command source, and building the documentation site
itself. `doc_tools/capture.py` runs `menuconfig` against `installer/Kconfig` in a pty,
interprets what it draws, and renders the screen to a PNG; `doc_tools/shots.py` is the list
of images the documentation needs.

The split is deliberate: **this directory is code**, and everything it produces -
`doc/images/`, `doc/GettingStarted-BoxTurtle.md` and its image folder,
`doc/Reference-Commands.md`, the built site itself, any future page - lives under `doc/`
(or `./site`, for the build) instead. Nothing here is installed on a printer or imported
by Happy Hare, the installer or the tests. The dependencies (`pyte`, `Pillow`, `zensical`)
live in `doc_tools/requirements.txt` and are installed into `./venv` on demand by the
`shots`/`docs`/`docs_build` targets.

**This repo (Happy-Hare-Doc) is separate from Happy Hare's source code**, so the two
tools above that read that source directly (`gen_command_reference.py`'s
`extras/mmu/**` walk, `capture.py`'s `installer/Kconfig` parse) need a Happy-Hare
checkout to point at. `HAPPY_HARE_SRC` is that pointer. By default, `make shots`
and `make command_reference` maintain a gitignored `.happy-hare-src/` cache and
refresh it to the latest commit at the branch, tag or commit named in
[`HAPPY_HARE_REF`](../HAPPY_HARE_REF) before every run. The cache is disposable;
do not make source changes inside it.

Override the source ref for a single run with
`make shots HAPPY_HARE_REF=feat/unit-restructure` (or `development`). This does
not switch the documentation branch: images are written into the current
Happy-Hare-Doc checkout. If the source refresh fails, the command stops rather
than generating images from the previous cached ref.

For faster iteration against a checkout you manage, use
`HAPPY_HARE_SRC=/path/to/Happy-Hare make shots`. An explicitly supplied checkout
is read as-is and is never fetched, switched, or removed by these targets.
`make clean-source` only removes the default managed cache.
`docs`/`docs_build`/`docs_preview` need none of this - they only render the
`doc/*.md` and images already committed here.

## Generating the Command Reference

`doc_tools/gen_command_reference.py` walks the whole `extras/mmu/` tree (not just
`extras/mmu/commands/` - see its own header comment for why) looking for `self.register(`
calls, and re-executes each command class's `CMD`/`HELP_BRIEF`/`HELP_PARAMS`/
`HELP_SUPPLEMENT` assignments in isolation with `ast` - accurate for f-strings and
`%`-formatting alike, without importing Happy Hare or Klipper at all:

```bash
make command_reference    # stdlib only, no venv needed - regenerates doc/Reference-Commands.md
```

Nothing about this page is hand-transcribed; if a command's help text is wrong here, the
fix is in `extras/mmu/`, not in the generated page. See
[Code Layout](../doc/Dev-Code-Layout.md#command-discovery-and-registration) for how commands
get discovered at runtime by the same underlying mechanism.

### Command reference scope

The generator produces both `doc/Reference-Commands.md` and
`doc/Dev-Command-Reference.md`. Registered commands are separated by category;
step and internal commands belong in the developer reference.

The additional scan of macro configuration files intentionally includes only
`CATEGORY_MACROS` and `CATEGORY_CALLBACKS`. Other macro-only matches include
commands already documented elsewhere, legacy aliases, variable containers, and
internal helpers. Expanding this scan requires a case-by-case documentation
decision, not automatic inclusion of every macro name. Keep that scope in sync
with `MACRO_CATEGORIES_INCLUDED` in the generator.

## Building the site

The site is built with [Zensical](https://zensical.org) reading `mkdocs.yml` at the repo
root (`docs_dir: doc`) - not with mkdocs itself, though the config file keeps the
`mkdocs.yml` name and format because Zensical reads it natively.

```bash
make docs          # clear cache + serve with live reload at http://127.0.0.1:8000
make docs_build    # one-shot static build into ./site
make docs_preview   # serve the already-built ./site as plain static files - for a final
                    # check before publishing, since that's what a static host actually does
```

`make docs` removes the generated `.cache/` directory before starting the preview
server. Zensical's incremental cache can retain stale page references
after switching branches or moving pages and report "page does not exist" for
files that are present. Live reload remains incremental during the preview session;
stop and restart `make docs` if the problem recurs while it is running. Clearing
the directory immediately before `serve` also avoids reusing cache entries from
a preceding `build --clean`, which can still produce these warnings in `serve`.

For other build commands, clear the cache manually if output looks stale:

```bash
./venv/bin/zensical build --clean
```

### Build limitations and workarounds

These observations came from earlier Zensical builds. Retest them when upgrading
the generator; they are not claims about every future release.

- Keep maintainer guidance outside `docs_dir`. Earlier builds did not honor
  `exclude_docs`, so relying on it could publish internal notes.
- If a build appears stale or reports missing pages that exist, try
  `venv/bin/zensical build --clean --strict` before changing correct source files.
  The incremental cache has produced inconsistent results.
- Mermaid custom fences rendered inconsistently across clean builds. The site
  instead initializes raw HTML diagrams through `hh-mermaid.js`; do not restore
  Mermaid fences without testing that route across repeated clean builds.
- SuperFences and `fenced_code` compete for the same Markdown processor and must
  not be enabled together. Keep SuperFences as the sole backtick-fence processor,
  using `css_class: codehilite`, plus the separate `codehilite` extension for
  traditional indented blocks. This conflict explained earlier ordinary-fence
  failures; it did not resolve the separate Mermaid custom-fence problem.

Writing conventions, including table escaping, are maintained in
[CONTRIBUTING.md](../CONTRIBUTING.md). The
[migration archive](../maintainer/archive/documentation-migration.md) preserves
the original experiments and rationale if further investigation is needed.

## Page conventions

### No `[TOC]` marker - the theme already provides one

Early pages used Python-Markdown's `toc` extension (`[TOC]` expanding into a
nested list of the page's own headings, the same "Page Sections" list the old
GitHub wiki kept by hand) to replace that hand-maintained list. That's no
longer needed on any page: the Material/Zensical theme renders its own
"On this page" sidebar from the same headings on every page, so an inline
`[TOC]` is now pure duplication rather than a navigation aid, on a
long discursive page as much as a flat reference one. Don't add `[TOC]` to
new pages; it's been removed from the ones that had it (`doc/Reference-Printer-Variables.md`).

## Interactive animations

Animations use three maintained layers:

- `doc/assets/stylesheets/hh-animations.css`: shared palette, typography,
  responsive controls and light/dark site colors.
- `doc/assets/javascripts/hh-animations.js`: playback, steps, timeline,
  parameter highlighting, reduced motion and instant-navigation cleanup.
- `doc/assets/animations/<name>.js`: each scene's geometry and sequence.

To add a scene, use `tip-cutting-after-purge.js` as the working example. Register a
unique name with `window.HHAnimations.register(name, scene)`. The scene provides
`title`, `caption`, `height`, `secondsPerStage`, `legend`, `stages` and
`render(svg, position, width)`. Each stage is a three-item array: its title,
active parameter text and short explanation. The integer part of `position`
selects the stage; its fractional part is progress through that stage.
Render using the actual width, keeping labels readable on narrow screens.
An optional `stageTiming` array overrides timing per stage with `seconds`,
`moveStart` and `moveEnd`. The latter two are fractions of the stage duration;
the player holds the starting and ending geometry outside that motion window.
The renderer receives a fourth argument with `moving`, for temporary direction
arrows, plus `stageProgress` for effects that continue during motion holds.
Use these explanatory holds to make small moves visible; they are not
printer dwell settings. Omit the array to retain uniform timing.
The two toolhead-cutting scenes share `HHTipCuttingScene` from
`tip-cutting-after-purge.js`. Load that script before `tip-cutting-before-purge.js`
and `tip-forming.js`. The forming scene reuses the toolhead/MMU drawing with
`hideCutter`, then renders its own macro-derived filament motion and cooling
zone. Keep its example values and movement descriptions consistent with
`mmu_form_tip.cfg`; temperature and tip-shape effects are schematic.

Reuse the same `data-hh-animation` scene identifier wherever an animation is
needed; keep scene code central in `doc/assets/animations/`. Wrap embeds in
`hh-animation-grid` for half-width columns that stack on small screens.
A single embed occupies one half-width column.

The `servo-cutter` scene follows `mmu_servo_cutter.cfg` with one cut attempt,
including the preceding unload for context. Keep its servo defaults and command
order aligned with that macro; Bowden deflection and offcut disposal are schematic.

Reduced motion renders the end of each stage without continuous movement.
Scene markup is trusted repository code; do not insert external input into it.

Add the scene script to `extra_javascript` in `mkdocs.yml` after the shared
player. Embed it in any Markdown page with a fallback:

```html
<div data-hh-animation="tip-cutting-purge">
  <p>See the static illustration above for the cut sequence.</p>
</div>
```

The player can appear multiple times on a page. It starts paused and cleans up
detached players on instant navigation. Playback pauses when the tab is hidden.
Use the shared `--hh-outgoing`, `--hh-cut`, `--hh-residual`, `--hh-incoming`,
`--hh-text`, `--hh-surface`, `--hh-metal` and `--hh-border` colors in diagrams.
Cut fragments and residual material retain the outgoing filament color;
distinguish their roles with labels rather than changing the material's color.

The animation runs in a browser; Markdown viewers such as GitHub do not run it.

Validate with `make docs_check` and `make spellcheck`. Also spell-check new
untracked source files explicitly, because the Make target selects tracked
files. Preview the built page at desktop and phone widths in both site themes;
check playback, scrubbing, step controls, reduced motion, and navigation away/back.

## Regenerating the images

```bash
make shots                                       # everything, into per-page image folders
make shots ARGS='--list'                         # the sessions and what each covers
make shots ARGS='--only getting-started-boxturtle'          # just one session
make shots ARGS='--only getting-started-boxturtle -v'       # ...and print each screen as text
make shots ARGS='--seed ~/printer_data/.mmu_config'   # against a real machine
make shots ARGS='--output-root /tmp/hh-preview'       # preview all per-page folders elsewhere
```

Captures are staged in a temporary directory. Only after every requested session
succeeds are the images copied into their destination folders. A failed capture
leaves the existing images untouched; `--only` applies this rule to the selected
sessions. A file-replacement error rolls back replacements already made. Individual
file replacements are atomic, but the whole set is not a transaction across a
power loss or forced process termination.

Normal errors report the failed session and expected target. Use `-v` for full
screen dumps and tracebacks. A screenshot that still contains menu scroll arrows
is rejected instead of publishing a truncated menu.

### Keeping sessions resilient

Use `symbol('PIN_GEAR_DIR')` with `mc.select()`, `mc.enter()`, or `mc.edit()`
for settings and named choices. The driver reads their current prompts from the
selected Happy Hare source. For unnamed menus, `menu_of('PIN_GEAR_DIR')` resolves
the nearest enclosing menu from a setting inside it. Padding and display markup
are ignored when matching. Plain text remains supported for menus without a
convenient stable symbol.

Happy Hare disables menuconfig's symbol-search shortcut, so this resolves labels
from Kconfig and still drives the real UI. It does not bypass visibility rules or
automatically follow a setting moved into another menu. Removed symbols, changed
dependencies, and redesigned workflows still need deliberate session updates.

The `installer-top` and `installation-unit-name` sessions capture the general
installer menu and its **Name** submenu. The `getting-started-3ms-additions`,
`getting-started-ercf-additions` and `getting-started-tradrack-additions` sessions
capture the complete walkthroughs, including board and MCU choices, pin editors,
toolheads, and profile-specific settings. Their historical `-additions` names
remain valid for `--only`. Include all profile sessions when shared menus change.
The `getting-started-shared-toolhead` session captures the plain A4T dimensions.
The `getting-started-ercf-toolhead-composite` and
`getting-started-shared-toolhead-composite` sessions preserve the layered
before/after illustrations used by ERCF, EMU and Tradrack. They capture both
sensor states at 115 columns, then place the enabled sensor/dimension section
in a bordered inset over the blank right side of the disabled-sensor screen.
A triangular connector fades from transparent at its point to amber at the
inset, preserving the original alternative-view effect.
`composite.py` finds section boundaries from the actual terminal text and
rejects a layout that would hide base text or help. It copies rendered cells;
it does not invent settings or values. Include these composite sessions when
refreshing shared toolhead screens; a single full-screen capture loses the
comparison.

The fade is used by these two generated images:

| Image under `doc/` | Used by |
|---|---|
| `GettingStarted-ERCF/10-all-toolhead-dimensions-combined.png` | ERCF guide |
| `GettingStarted-Shared/toolhead-dimensions-combined.png` | EMU and Tradrack guides |

Both sessions are included in a full `make shots` run. When refreshing selected
toolhead images, include the corresponding composite session as well. Regression
tests check the fade's increasing opacity, triangular boundary, preservation of
captured pixels, and rejection of an inset that would obscure the base screen.

The grouped **MMU Features / Additions** screen is taller than the initial
terminal. Screenshot sessions use `_additions(mc)` to fit it before walking
to settings below the visible area. Refit after returning from a shorter
submenu when navigating between its groups; this avoids stale terminal rows
during scrolling. `_hardware_menu(mc, title)` then enters the selected
submenu from the minimum terminal height so parent rows do not survive in
short hardware captures.

First-install naming and the editable multi-unit list need the installer's
`F_UNITS_RESTRUCTURE=y` context. Their sessions set `units_restructure: True`;
ordinary captures leave it off, matching an installed unit outside Replace
mode. The second-unit session supplies a generated Box Turtle owner through
`shared_buffer_owner: unit0`; a temporary parent configuration makes the real
shared-buffer editor recognize that owner and display its sensor capabilities.
This changes only the temporary capture environment and does not read an installed
printer's config.

Use `mc.append_entry('unit1')` for the open unit editor; the driver handles the
list and legacy string-array editors. Unsupported editor types fail explicitly.

Run the navigation and publication regression tests with:

```bash
HAPPY_HARE_SRC="$PWD/.happy-hare-src" venv/bin/python -m unittest doc_tools.test_shots
```

Then exercise the real sessions with `--output-root` before replacing published
images. `--outdir` remains the fallback for sessions without a per-page folder;
`--output-root` redirects the per-page folders too.

The `feature-tip-forming-purging` session serves both `Feature-Tip-Forming.md`
and `Feature-Purging.md`. It retains the shared `Feature-Tip-Forming-Purging/`
image directory so existing screenshots and capture commands remain valid.

## Seeds — which machine the screenshots show

Every session starts from a config. Without one the screens show Custom Design / Not
listed / Other plus three config warnings, which is the least representative machine
a reader could be shown.

* **Default: `boxturtle`.** Generated, not committed — the tool parses the Kconfig
  tree, selects `MMU_TYPE_BOX_TURTLE_1_0` (the symbol `test/hh/profiles.py` uses for
  the same machine) and writes a config. A checked-in `.mmu_config` would go stale
  silently as Kconfig gains options; generating means the seed always matches the
  tree being documented.
* **`boxturtle-toolhead-cutter`.** The same generated Box Turtle seed with the
  toolhead-cutter capability and its standalone cutting choice enabled. This
  gives the cutter screenshot session a clean startup state without relying on
  menuconfig to redraw a newly gated group in place.
* **`boxturtle-environment`.** A Box Turtle with environment sensing, managed
  fans, a heater, heater fans, a controller fan and a vent servo enabled. The
  fan and environment Feature sessions use it to show all related settings,
  including heater association and servo angles, without relying on an
  in-session redraw of newly visible menus.
* **`emu-environment`.** An EMU on EBB gen1 boards with optional heaters
  and vent servos enabled. The separate `getting-started-emu-environment`
  session captures per-gate hardware menus without changing the normal
  first-install walkthrough's starter configuration.
* **`ercf`.** Generated the same way, selecting `MMU_TYPE_ERCF_3_0` (the
  Kconfig choice's own default version) instead. Reach for this seed when a
  screen's story fits a moving-carriage/servo design better than Box
  Turtle's gear-per-gate one — e.g. `Feature-NFC.md`'s shared-reader setup,
  where "present a spool by hand to one reader" reads more naturally for a
  vendor without a reader on every gate.
* **A real config: `--seed path/to/.mmu_config`.** Whatever is on your printer.
* **A unit of a multi-unit setup: `--seed path/to/.mmu_config_gru`.** The `_gru`
  suffix is recognized, so the session parses as unit `gru` with `F_MULTI_UNIT=y`,
  and `UNIT_INDEX` plus the printer-level `HAS_SENSOR_*` capabilities are read out of
  the sibling `.mmu_config` — exactly what `install.sh:435-442` passes down. Point it
  at a top `.mmu_config` that has `CONFIG_MULTI_UNIT=y` and you get the shared-config
  entry point instead, in the aquatic style a user would really see there.
* **`--seed none`** for bare Kconfig defaults.

Seeds are inputs. The session copies one into a temporary directory and points
`KCONFIG_CONFIG` at the copy, so nothing you capture can write to your working
`.mmu_config`.

## One session, many screenshots

Parsing the Kconfig tree costs several seconds, so a session starts `menuconfig`
once, walks it, and captures along the way. In `doc_tools/shots.py` a session is a
function that receives a started driver and a `shot()` callback:

```python
def _purging_screens(mc, shot):
    mc.enter('Purging')
    shot('purging')
    mc.enter('Blobifier')
    shot('purging-blobifier')
    mc.back()

SESSIONS = [
    {
        'name': 'purging',
        'caption': 'Purging options, and the Blobifier sub-screen',
        'scenes': _purging_screens,
    },
]
```

Group screens belonging to one walkthrough into one session; start a new session when
the seed or the unit has to change.

### A getting-started page's images live next to the page

By convention, a page like `doc/GettingStarted-BoxTurtle.md` keeps its images in
`doc/GettingStarted-BoxTurtle/` — not in the shared `doc/images/` pool. Give the
session an `outdir` (relative to `doc/`) and it always writes there, regardless of
`--outdir`:

```python
SESSIONS = [
    {
        'name': 'getting-started-boxturtle',
        'caption': 'doc/GettingStarted-BoxTurtle.md - first menuconfig pass',
        'scenes': _getting_started_boxturtle,
        'outdir': 'GettingStarted-BoxTurtle',
        'seed': 'none',
    },
]
```

`seed: 'none'` there is deliberate, not the usual choice: that page is about the act
of choosing `MMU Type` and watching the warnings panel react, which only shows up if
the session starts before that choice is made. Most sessions want the `boxturtle`
default instead - see Seeds, above.

```bash
make shots ARGS='--only getting-started-boxturtle'
```

Embed the result centered at 70% width rather than plain Markdown `![]()` - full width
is wide for a 140-column capture sitting in prose, and GitHub renders the HTML fine
inside a `.md` file:

```html
<p align="center">
  <img src="GettingStarted-BoxTurtle/01-first-run.png" alt="..." width="70%">
</p>
```

## Height looks after itself

Every shot fits the terminal to the screen in front of it, so no image ever contains
menuconfig's row of scroll arrows — the `↓↓↓↓` that tells a reader the menu is cut off
when in truth only the capture was — and none carries a band of dead space either.
Sessions do not set a height; the reported size per image (`100x26`) is what it chose.

It grows first, because a screen with arrows is cut off and nothing about how much is
hidden can be measured while it is; then it hands back the blank rows the menu window
is not using, down to a floor of **30 rows**. The floor is presentation, not a
technical limit — menuconfig lays out happily in about 15 — but a set of screenshots
reads badly at wildly different heights, and a two-item menu shrunk to fit looks like a
cropped fragment rather than the installer. Change it with `--min-rows`, or `min_rows`
on a session. The seven rows menuconfig reserves for the help pane below the separator,
followed by the single row of navigation controls, are fixed, so blank space *there* is
overhead that no height can reclaim.

Reclaiming never goes all the way, either: **2 rows** (`GAP_ROWS` in
`doc_tools/capture.py`) always stay between the last menu item and the separator bar,
even on a menu that would otherwise fit exactly. A gap of zero reads as the help text
crowding the menu above it; autofit will GROW past a tight fit to make room for the
gap before it considers shrinking for the floor, so the two never fight each other.

Width is fixed, not fitted - there's no signal in the terminal comparable to a scroll
arrow that says "too narrow". The default is **110 columns**, wide enough that long
board names and pin lists sit on one line rather than wrapping; override with `--cols`
or `'cols'` on a session.

Three things are worth knowing if you touch this:

* A menu keeps its **scroll offset** across a resize. Coming back from a submenu on a
  short terminal leaves the list scrolled, and no amount of growing clears the
  up-arrows that go with it — the offset has to be reset (`g`), and the highlight put
  back afterwards.
* Autofit does nothing while the small **value editor** is open: resizing does not
  relayout the menu behind it, and the arrows the edit box draws itself mean the value
  is wider than the field, which no height fixes. `mc.edit()` therefore fits the menu
  before opening the box.
* **Comment headings are not selectable.** Up/down navigation skips over them to the
  previous or next config option, and `mc.select()` handles that automatically. Do not
  use a comment's text as the target of `mc.select()` or `mc.enter()`; navigate to a
  selectable option within that section instead.

`--no-fit` (or `'fit': False` on a session) pins `--rows` instead. Either way, a shot
that ends up with arrows on it says so on stderr rather than shipping quietly.

Prefer `mc.enter()`, `mc.select()`, `mc.edit()` and `mc.step()`, which raise when the
expected screen does not arrive, over `mc.key()`, which tolerates a keypress that
changed nothing. A missed key otherwise yields a believable PNG of the wrong screen.

## Photographing an editor

`mc.edit('Display name')` opens a parameter's value editor and asserts that an editor
— not a submenu — actually appeared. `mc.write('Turtle Left')` replaces the field
contents, and `mc.cancel()` closes it without applying, so later screens in the same
session still show the machine the seed described.

## Photographing a web UI

`doc/Operation/pause-dialog.png` is a real Mainsail dialog, driven by the Happy Hare
simulator rather than by a printer. It is not regenerated by `make shots`; recapture it by
hand when the dialog or Mainsail's drawing of it changes.

1. From a Happy Hare checkout, start the simulator (it serves a Moonraker-compatible API by default) with a
   machine that has filament loaded, then make a print fail with a hint:

   ```bash
   make console ARGS='--profile ercf_vvd'
   ```

   ```text
   /print start
   /exhaust 1
   MMU_CHANGE_TOOL TOOL=1
   ```

   That is `doc/Operation/pause-dialog.png`. The two print-start images vary the error. At
   print start the start macro first sets the extra lines and the abort button, so do the same
   (after `/print start`) before causing the failure. The `custom_msg` text is what
   `MMU_START_SETUP` builds, here for a print using T0 and T3 with T0 first:

   ```text
   SET_GCODE_VARIABLE MACRO=_MMU_ERROR_DIALOG VARIABLE=show_abort VALUE=True
   SET_GCODE_VARIABLE MACRO=_MMU_ERROR_DIALOG VARIABLE=custom_msg VALUE="['This print requires tools: T0 (Gate0), T3 (Gate3), Initial Tool: T0. Manually ensure that T0 is loaded and all other tools are available before resuming print']"
   ```

   - `doc/Operation/pause-dialog-print-start.png`: `/remove 3` then `MMU_CHECK_GATE GATE=3`
     (the gate check the start macro runs).
   - `doc/Slicer-Setup/error_dialog_during_start.png`: with tools T0, T1 and T3 in the
     message, `MMU_PAUSE MSG="Bypass selected for multi-color print"`.

2. Run Mainsail's dev server against it, from a Mainsail checkout:

   ```bash
   VUE_APP_HOSTNAME=127.0.0.1 VUE_APP_PORT=7125 npx vite serve --port 8089
   ```

3. Start headless Chrome listening for DevTools, and capture the open dialog:

   ```bash
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
     --remote-debugging-port=9333 --user-data-dir=/tmp/chrome-profile about:blank &
   node doc_tools/capture_webui_dialog.mjs http://localhost:8089/ doc/Operation/pause-dialog.png
   ```

The script waits for the dialog to finish fading in and clips to it at 2x. Capture from a
Happy Hare ref that matches `HAPPY_HARE_REF` so the buttons and wording are current.

## Photographing the Happy Hare Console

The images and clips on [Happy Hare Console](../doc/Happy-Hare-Console.md),
[Telemetry](../doc/Feature-Telemetry.md) and the Console section of
[The Simulator](../doc/Dev-Simulator.md) come from the Happy Hare simulator driving the real
Console web app. They are not regenerated by `make shots`; recapture them with
`doc_tools/capture_console.mjs`, which needs Node 22+, Google Chrome (set `CHROME_PATH` if it is
not in `/Applications`) and the docs venv (Pillow encodes the clips; set `PYTHON` to use another).

1. From a Happy Hare checkout on `development`, with the
   [Happy-Hare-Console](https://github.com/moggieuk/Happy-Hare-Console) repository cloned beside it (or
   `HH_CONSOLE_DIR` set) and built with `make build`, start the simulator with a fixed seed so the gate maps repeat:

   ```bash
   make console ARGS='--profile boxturtle2_ercf --seed 7028'
   ```

2. From this repository, capture everything, or name recipes with `--only` (`--list` shows them):

   ```bash
   node doc_tools/capture_console.mjs
   node doc_tools/capture_console.mjs --only clip-cut-outside,shots-console
   ```

Each recipe restarts the simulator on the profile it needs through the app's own **Connection**
panel, so one running simulator is enough. The profiles used: `boxturtle2_ercf` (layout,
panels, gate menu, espooler), `boxturtle` (tip forming), `ercf_vvd` (cutter after the extruder
gears), `qidi` (cutter before the extruder gears), `ercf_mmu_cutter` (servo cutter at the MMU).

How the clips are made: a toolchange is run, then replayed from the capture (seek to its start,
press Play) while Chrome's screencast records the scene card. Frames are cropped, scaled and
resampled by `assemble_clip.py` into a looping animated WebP, with runs of identical frames merged.
The Console's default playback speeds (x2 Bowden, x4 purge) keep a long Bowden move from dominating.
Keep each clip under about 1.5 MB.

The numbered callouts on `layout.png` are injected into the page just before the capture
(`CALLOUTS` in the script), so adding or moving a panel means updating that list and the legend table on
the page. The **Debug** group of Settings is hidden until Ctrl-D is pressed, so it is not in the Settings screenshot.
**Telemetry logging** exists only against a real printer, so it is described in the page text rather than
photographed.

`--only shots-sync,shots-sync-clog,shots-sync-tangle,shots-sync-ekf` photographs the **MMU/Extruder synchronization** panel (and the
Console graph on [Sync-Feedback Buffer](../doc/Feature-Sync-Feedback-Buffer.md)) from prints of the simulator's
generated job, `/print job test`, one of them into a clog and one into a tangle. That job is started at the
simulator's own prompt, not from the page, so these recipes need the simulator's input: start the simulator reading
a named pipe and name the pipe with `--stdin`. Each recipe takes some minutes, as its job is printed in full.

```bash
mkfifo /tmp/sim-in && sleep 100000 > /tmp/sim-in &
python3 -c "import pty; pty.spawn(['make', 'console', 'ARGS=--profile boxturtle2_ercf --seed 7028'])" < /tmp/sim-in
node doc_tools/capture_console.mjs --only shots-sync,shots-sync-clog,shots-sync-tangle,shots-sync-ekf --stdin /tmp/sim-in
```

The **Clog/Tangle Detection** dial is not photographed. The simulator does not wait out a job's printing moves, so
the printing between two toolchanges passes in a fraction of a second, while status is sent four times a second
by the wall clock: the dial hardly ever sees FlowGuard active. The graph is unaffected, as each update of the
controller is a record with its own time.

The `pty` wrapper is there because the simulator answers the page only when it runs under a terminal.

`--only shots-readme` takes the three images the Console repository's own README shows, at twice the
size, into `../Happy-Hare-Console/docs` (or the folder given with `--readme`). The script writes PNG;
convert `console.png` and `spoolman-library.png` to JPEG there (`sips -s format jpeg -s formatOptions 82`).

## Exploring, before adding a session

`CAPTURE=1` swaps in the driver's own CLI. It navigates and then dumps the screen as
text — the fast way to find out what a menu looks like and what to assert on — and it
can capture mid-sequence with `shot:`, so a whole set of images can come out of one
command without editing a file:

```bash
make shots CAPTURE=1 ARGS='--dump'
make shots CAPTURE=1 ARGS='--keys "select:Purging,enter" --dump'
make shots CAPTURE=1 ARGS='--keys "enter:Purging,shot:/tmp/a.png,back,enter:MCU connection,shot:/tmp/b.png"'
make shots CAPTURE=1 ARGS='--keys "edit:Display name,type:Turtle Left,shot:/tmp/c.png,cancel"'
```

`--keys` takes a comma-separated list: `down`, `up`, `left`, `right`, `enter`, `esc`,
`back`, `space`, `pgdn`, `pgup`, `help`, plus `select:TEXT` (move the highlight),
`enter:TEXT` (select and open), `edit:TEXT` (open the value editor), `type:TEXT`,
`cancel`, `shot:PATH` and `repeat:down*5`.

Useful flags: `--cols`, `--seed`, `--unit`, `--multi-unit`, `--entry-point`, `--scale`,
`--expect TEXT` (fail unless it is on the final screen), `--min-rows` for the height
floor, and `--rows` / `--no-fit` to pin a height rather than let each shot fit itself.

## What is not reproducible

`Kconfig:107` globs `/dev/serial/by-id/*` and `Kconfig:110-118` asks
`canbus_query.py` what is on the CAN bus. Both read the machine doing the capture.
`KLIPPER_HOME` is pointed at a path that does not exist on a dev box so the CAN query
comes back empty, but the serial glob cannot be overridden: **regenerate these images
on a machine with no printer attached**, or the MCU screens will show your hardware.
