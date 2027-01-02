# Happy Hare Console

The Happy Hare Console is a browser app that shows your MMU working: the filament
path from spool to nozzle, drawn to your machine's own geometry and animated move by
move, with a step-by-step trace beside it. It follows the printer live, replays a
toolchange you have just run, or opens a recording someone saved earlier. You can also
drive the MMU from it: click a spool for a menu of load, unload, select and more, remap tools by dragging,
assign Spoolman spools to gates, change parameters live and watch where the toolhead goes during a toolchange.

<p align="center">
  <video controls preload="metadata" poster="../Happy-Hare-Console/launch-video.jpg" width="100%">
    <source src="Happy-Hare-Console/launch-video.mp4" type="video/mp4">
    <a href="Happy-Hare-Console/launch-video.mp4">Watch the Happy Hare Console launch video</a>
  </video>
</p>

!!! note "Not the simulator's console"
    This is not the terminal that `make console` starts for the [simulator](Dev-Simulator.md),
    although the simulator can serve the Console for you (see
    [below](#trying-it-without-a-printer)). Nor is it the small "Console" card inside the app, which
    is a command window.

The Console is a separate project with its own repository,
[Happy-Hare-Console](https://github.com/moggieuk/Happy-Hare-Console), installed beside Happy Hare, Mainsail
and Fluidd. It is fed by [telemetry](Feature-Telemetry.md): read that page for how recordings are made and for
using the Console to [set up and debug](Feature-Telemetry.md#tuning) your configuration.

## Installing it on your printer

### What you need

- A printer running Klipper, Moonraker and Happy Hare v4.3.0 or later.
- **nginx**, which Mainsail and Fluidd images already include.
- For animated movement, Happy Hare's `[mmu_telemetry]` Moonraker component, see
  [Telemetry: Moonraker Setup](Feature-Telemetry.md#moonraker-setup). It relays the
  [telemetry](Feature-Telemetry.md) stream to the Console whether or not anything is being recorded; turning
  recording on (`default_telemetry_mode` in `mmu.cfg`, or `MMU_TELEMETRY`) is only needed to keep a file on the
  printer, see [where recordings are kept](Feature-Telemetry.md#where-recordings-are-kept). Without the component
  the Console still follows the printer's live status, and it can still play saved recordings.

### Install

On the printer:

```bash
cd ~
git clone https://github.com/moggieuk/Happy-Hare-Console.git
cd Happy-Hare-Console
./install.sh
```

The installer does three things and prints the Console's address when it finishes:

1. **Downloads the latest release** into `~/happy-hare-console`, as Mainsail and Fluidd are kept in folders of their own.
   The Console is a built web app, so nothing is compiled on the printer.
2. **Adds an nginx site of its own**, beside Mainsail or Fluidd, on the first free port from 8090 (for example
   `http://<printer>:8090/`). The site serves that folder and passes the Moonraker connection through, exactly as
   Mainsail's site does, so the page and the API share an origin and nothing needs adding to Moonraker's
   `cors_domains`.
3. **Registers it with Moonraker's update manager** and restarts Moonraker, so the Console appears in the update
   list of Mainsail and Fluidd.

It asks before using `sudo`, tests the nginx configuration before reloading, and puts the previous configuration back
if nginx rejects the change. Running it again keeps the same port, and does not restart Moonraker when nothing has
changed. If your Moonraker service has another name, give it in `MOONRAKER_SERVICE`.

| Option | Does |
|---|---|
| `-p <port>` | First port to try for the Console (default 8090) |
| `-m <port>` | Moonraker's port (default 7125) |
| `-c <dir>` | Klipper config directory holding `moonraker.conf` (default `~/printer_data/config`) |
| `-b` | Install the newest release, pre-releases included, and follow the beta channel |
| `-y` | Answer yes to the prompt |
| `-u` | Uninstall |

The checkout is only needed to run the installer. It can be deleted afterwards, or kept for uninstalling.

The installer does not belong to Happy Hare: it is not part of `./install.sh` in the Happy Hare directory, and Happy Hare's
own installer does not install, update or remove it.

### Updating

Use the update manager in Mainsail or Fluidd. It downloads each new release into the same folder, so there is nothing
to reinstall. The entry the installer adds to `moonraker.conf`:

```ini
[update_manager happy-hare-console]
type: web
channel: stable
repo: moggieuk/Happy-Hare-Console
path: ~/happy-hare-console
```

Every change is published as a pre-release first. To follow those, install with `-b`, or set `channel: beta` in that
entry and restart Moonraker.

Updating Happy Hare and updating the Console are independent. If a new Console expects something a
newer Happy Hare provides, update both.

!!! note "Installed before the Console had releases?"
    An early install served the checkout's `console/` folder and its update manager entry was `type: git_repo`. That
    folder is gone, so such an install stops working when its checkout is updated. Remove it and install again
    (`git pull`, `./install.sh -u`, `./install.sh`); pass `-p` to keep the same port.

### Uninstalling

```bash
cd ~/Happy-Hare-Console
./install.sh -u
```

This removes the nginx site, the update manager entry and `~/happy-hare-console`, and restarts Moonraker. No other
site is touched. Delete the
checkout afterwards if you no longer want it.

### Troubleshooting the install

- **nginx was not found.** The installer says so and changes nothing. Install nginx with your system's package manager, or
  host the folder another way (below).
- **The page shows a 403.** nginx cannot read the folder, usually because your home directory is private. Allow it to be
  traversed with `chmod o+x ~`.
- **Access.** The site exposes the same Moonraker API as Mainsail does on its port; Moonraker's authorization rules apply.

### Other ways to host it

Any static web server can serve the files in a release's `happy-hare-console.zip`. The page connects to Moonraker at its
own origin, so either proxy Moonraker's paths as the repository's `nginx/happy-hare-console.conf` does, or set the
connection address in the page and allow the page's host in Moonraker's `cors_domains`.

### Trying it without a printer

Load a saved recording (a `.jsonl` file) to play it with no printer at all. Or run the Happy Hare
[simulator](Dev-Simulator.md#the-happy-hare-console-in-the-simulator), which serves the Console itself from a
`Happy-Hare-Console` checkout next to the Happy Hare one.

## The layout

<p align="center">
  <img src="Happy-Hare-Console/layout.png" alt="The Happy Hare Console with numbered callouts on each panel" width="100%">
</p>

| | Panel | What it does |
|---|---|---|
| 1 | Connection status | Whether the page is connected to the printer or simulator |
| 2 | [Settings](#settings) | Theme, spool appearance, language, playback speeds and the panel layout |
| 3 | [Connection](#connection-and-data-source) | Printer address, data source, load a recording, telemetry logging |
| 4 | [Simulator](#simulator-only-controls) | Simulator only: its speed, restart on another profile, or load a configuration |
| 5 | [Playback](#playback) | Step through, play and jump between toolchanges |
| 6 | [Tool mapping](#tool-mapping) | Which gate each tool is mapped to, and EndlessSpool groups; edited by dragging |
| 7 | [Sensors & Components](#sensors-and-components) | Every sensor, with live state, and other devices |
| 8 | [Runtime parameters](#runtime-parameters) | Change a setting or macro variable live |
| 9 | Mode and step line | The view in use, the playback state and the current step |
| 10 | Filament status | The gate, filament position and tip position at the current step |
| 11 | Macro names | The purge and tip-forming macros in use; click one to browse its variables |
| 12 | [Unit footer](#the-scene) | Each unit's logo, name, climate, heater, shared NFC reader and off-path TD-1 scanner |
| 13 | [Spoolman library](#spoolman-library) | Every spool Spoolman knows; drag one onto a gate |
| 14 | [Toolhead movement](#toolhead-movement) | The build plate from above with the toolhead's path during an MMU command |
| 15 | [Movement trace](#movement-trace) | Every recorded step, in order. In the Live view, [Status capture](#status-capture) takes its place |
| 16 | [Timeline](#movement-trace) | Scrub through the recording; ticks mark toolchanges. **Save** exports it |
| 17 | [Console](#console) | Happy Hare's responses |
| 18 | [Command box](#console) | Send any G-code command |

Two panels are not numbered in the picture: [Clog/Tangle Detection](#clogtangle-detection) in the side column, and
[MMU/Extruder synchronization](#mmuextruder-synchronization) in the main area, which starts shut.

Every panel can be shut with the arrow in its heading, and moved or resized with the
[panel layout](#panel-layout) in Settings.

## Connection and data source

<p align="center">
  <img src="Happy-Hare-Console/connection.png" alt="The Connection panel" width="40%">
</p>

The **Printer / simulator URL** defaults to the server that served the page. Change it and press
**Connect** to point the page at another printer. The arrow at the right of the box lists the addresses you have
connected to before, latest first; choose one to connect to it, or press its **×** to forget it. That list is kept in
the browser only. The green **Live** badge shows when the page is showing the printer as it is now.

**Data source** chooses between the Console's two views:

- **Live status subscription** (the *Live view*) follows the printer's published state only (filament position,
  sensors, heaters, gate map). Where the gate's Bowden length is calibrated the tip is placed from Happy Hare's live
  filament position; otherwise it moves between the places each state stands for. Motion between updates is a smooth
  glide: it is cosmetic, not a reconstruction of what the motors did. Needs nothing beyond Happy Hare itself, and is
  what a printer connection starts in. [Status capture](#status-capture) lists the updates as they arrive.
- **Telemetry stream** (the *Telemetry view*) replays the recorded events, so every move, homing outcome and cut is
  animated as it happened. The [movement trace](#movement-trace) appears in this view. It needs the telemetry
  component (see [Telemetry](Feature-Telemetry.md)); where that is missing the choice is disabled with a hint.

Your choice is remembered across reconnects.

**Load telemetry** opens a file saved from the trace's **Save** button, a recording from Moonraker's `logs` folder
(see [Telemetry](Feature-Telemetry.md#debug-a-problem-from-a-recording)) or a saved status capture. A loaded recording
starts paused at the beginning; only the file drives the scene, and printer controls are disabled. Press **Reconnect**
to leave the recording and return to the printer. A file can also be dropped on the Connection panel, the movement
trace or the status capture. One gate's saved graph (`mmu-sync-gate<N>.jsonl`) is not a recording: it opens in the
[MMU/Extruder synchronization](#saving-and-loading-one-gate) panel and leaves the scene alone.

**Telemetry logging** is shown only when connected to a printer on the telemetry stream. It reports whether the
printer is writing the stream to its log file: **off**, **on** or **next toolchange**. The Console does not change
it; set it on the printer with `MMU_TELEMETRY` or `default_telemetry_mode`. See
[Telemetry: Commands](Feature-Telemetry.md#commands).

## Playback

<p align="center">
  <img src="Happy-Hare-Console/playback.png" alt="The Playback panel buttons" width="40%">
</p>

The top row moves between larger points: **Beginning**, **Previous toolchange**, **Play** (which becomes
**Pause**), **Next toolchange** and **End, follow stream**. The bottom row works a step at a time: **Previous step**,
**Play previous step in reverse**, **Play one step** and **Next step**.

- **Play** animates everything captured and then follows the printer live. While playing, pressing it again
  finishes the current step and pauses.
- **Previous** and **Next**, and the timeline, inspect the captured state without rewinding Happy Hare itself, and
  stop automatic playback.
- **End, follow stream** skips the backlog and follows the printer.
- Previous toolchange goes first to the start of the toolchange you are in, then to earlier ones.
- With the page focused and not typing in a field: **Left** and **Right** (or **Up** and **Down**) go a step back
  or forward; with **Shift** they play the previous step in reverse or the next one; with **Ctrl** they jump to the
  previous or next toolchange.

In the Live view the panel is titled **Status playback** and steps back through the status updates the page has
seen, in the same way.

Playback uses the feed speed in the recording, whatever pace the printer ran at, multiplied by the **Speed** slider
in [Settings](#settings): from **Realtime** to x10, x2 unless you change it. The Bowden is drawn much shorter than
it is, so by default fast Bowden moves play at twice that speed again and purges at four times; change that with the
**Bowden speed** and **purge speed** choices, also in Settings. For real time, put the slider at Realtime and untick
them all. The slider applies to status playback too; while the Live view is following the printer it has no effect,
because that animation is timed by the updates as they arrive. Acceleration is recorded but not reproduced for
filament moves. Very short moves are held for at least 120 ms so they remain visible.

You can pause and still [send commands](#the-gate-menu): the menus, the tool map and the parameter editor work whenever
the page is connected and either following the printer or paused. A command sent from a paused Telemetry view returns
it to the stream so you see the result.

## The scene

The main view draws your machine from its configuration: every unit side by side on a rack under the Bowden exit
(a unit with many gates wraps into rows), the gears, the sensors, the encoder, the sync-feedback buffer, the cutter,
the extruder and the nozzle. Spool color, material fill level and gate status come from the real gate map.

<p align="center">
  <img src="Happy-Hare-Console/unit-footer.png" alt="The rack of units: each unit has its gates, its logo and name beneath" width="100%">
</p>

- **The rack slides** so the selected spool stays under the Bowden exit; arrows at the edge scroll it by hand
  until the next gate selection.
- **Spools** show their color, how full they are and, with **Show tool numbers**, the tool mapped to each gate. Point
  at one for its filament details. An eject winds the filament back and fades the spool to empty; a preload fades it in.
  A gate that still has filament although its spool is at 0% keeps its filament, and the empty spool carries a **!**.
- **The encoder** turns as filament passes and shows its reading. A unit with an encoder on each gate has a wheel on
  every gate's branch; the selected gate's turns and the others are dimmed. Click a wheel for a menu with
  **Reset position** (`MMU_ENCODER POS=0`).
- **The bypass**, where the machine has one, has a spool slot of its own with a three-item menu (Select, Load, Unload).
- **Unit footer.** Under each unit: the vendor's logo, the unit's `display_name`, humidity and temperature from its
  environment sensor, and the heater target with a heating icon (a drying icon while a gate is drying or queued).
  Where each gate has its own heater or sensor, the footer shows the selected gate's values with a tooltip listing
  every gate. A unit's shared NFC reader and off-path TD-1 scanner sit here too, each with a [menu](#td-1-and-nfc-menus).
  The footer is read from the live printer, so a loaded recording has none.
- **Sensors** light as the filament crosses them. A sensor's last reading limits how far the drawn tip may go, so
  the picture never shows filament where a sensor says there is none. A move that contradicts a sensor
  holds at the last safe position and shows an amber **!** with the sensor details.
- **The nozzle** shows the residual filament and any cut fragment in their own colors, and the purge that pushes them
  out: the old color fades into the new as the purge proceeds. The nozzle diameter, from the extruder's
  `nozzle_diameter`, is written beside the heater block.
- **The toolhead's name** is shown beside the hot end where one is set (the **Toolhead display name** in menuconfig).
- A blue **i** box describes selector moves ("Positioning selector 4.2 -> 46.2 mm").
- **Dimensions** (**Show dimensions** in Settings) label the Bowden length, extruder-to-entry, blade position, gate
  parking and so on. With Happy Hare's `_MMU_CUT_TIP` they include the fragment a toolhead cut is expected to leave
  and how far it is pushed back; a cutter at the MMU shows its cut length. Click one to open its parameter in
  [Runtime parameters](#runtime-parameters).
- **When the MMU pauses**, a red box gives the reason, the extruder heater's state and the idle timeout countdown,
  with **Unlock** and **Resume** buttons.
- **A macro's prompt** (the dialog Mainsail and Fluidd show for `action:prompt`) appears in the Console too, and its
  buttons work.
- Click a spool or a gate number, while connected, for the [gate menu](#the-gate-menu).

The picture is a schematic reading of commanded motion and sensor observations, not a simulation of melting
filament.

## Watching a toolchange

These clips are replays of a single toolchange each, recorded from the [simulator](Dev-Simulator.md) with
the default playback speeds. The simulator runs the real Happy Hare logic with a fake printer
underneath, and these show the same animation a printer produces.

### Tip forming

The tip is shaped by the [forming macro](Macro-Tip-Forming.md): the cooling moves, then the ramming and
dipping moves, appear as the extruder moves they are. The cooling tube length and position are labelled.
*Profile `boxturtle`.*

<p align="center">
  <img src="Happy-Hare-Console/toolchange-form-tip.webp" alt="A toolchange with tip forming" width="85%">
</p>

### Cutting at the toolhead

A cutter between the extruder gears and the nozzle (the usual arrangement,
[Toolhead Cutting](Macro-Toolhead-Tip-Cutting.md)): the filament is retracted to the blade, the blade closes, the
cut fragment is pushed back to the nozzle to be purged on the next load, and the cut is verified.
*Profile `ercf_vvd`.*

<p align="center">
  <img src="Happy-Hare-Console/toolchange-cut-inside.webp" alt="A toolchange cutting the tip with the cutter below the extruder gears" width="85%">
</p>

A cutter *before* the extruder gears (`variable_cutter_before_extruder: True`, see [Cutter before the extruder](Macro-Toolhead-Tip-Cutting.md#cutter-before-the-extruder)) cuts upstream of the gears instead; the blade is
drawn at the extruder entry and the fragment is pushed back through the gears. *Profile `qidi`.*

<p align="center">
  <img src="Happy-Hare-Console/toolchange-cut-outside.webp" alt="A toolchange cutting the tip with the cutter before the extruder gears" width="85%">
</p>

### Cutting at the MMU

A servo cutter at the MMU ([MMU Cutting](Macro-Servo-Cutter.md)) trims the filament after it has been unloaded
back to the gate. The end of the Bowden bends aside at the blade with the offcut in it; on release the offcut is
ejected. *Profile `ercf_mmu_cutter`.*

<p align="center">
  <img src="Happy-Hare-Console/toolchange-mmu-cut.webp" alt="A toolchange where a servo cutter at the MMU trims the filament after unload" width="85%">
</p>

## The gate menu

<p align="center">
  <img src="Happy-Hare-Console/gate-menu.png" alt="The gate menu: Select, Change Tool, Preload, Load, Unload, Eject, Check Gate" width="50%">
</p>

Click a spool or a gate number while connected to open a menu of commands for that gate. The clip below shows
**Select** (the rack slides to the gate), **Load** (the espooler on this BoxTurtle gate assists, the filament
travels through the Bowden and loads to the nozzle) and **Unload** (the tip is cut and the espooler rewinds),
all from the menu. *Profile `boxturtle2_ercf`.*

<p align="center">
  <img src="Happy-Hare-Console/gate-menu.webp" alt="Selecting, loading and unloading a gate from the gate menu" width="85%">
</p>

| Item | Sends | Available when |
|---|---|---|
| Select | `MMU_SELECT GATE=n` | Not the selected gate, and nothing is loaded |
| Change Tool | `MMU_CHANGE_TOOL GATE=n` | Not the selected gate |
| Preload | `MMU_PRELOAD GATE=n` | The selected gate with nothing loaded, or another gate on a unit that can crossload |
| Load | `MMU_LOAD` | The selected gate, unloaded |
| Unload | `MMU_UNLOAD` | The selected gate, loaded |
| Eject | `MMU_EJECT GATE=n` | The selected gate, or another gate on a unit that can crossload |
| Check Gate | `MMU_CHECK_GATE GATE=n` | Always |
| Scan NFC | `MMU_NFC_SCAN GATE=n` | The gate's reader is enabled, the gate holds filament and is not the loaded one; shown only where the gate has its own NFC reader |

Unavailable items are grayed. Nothing can be sent while printing, with the MMU disabled, when not connected, while
a step is playing or while the MMU is in the middle of an action; pause playback, or go to the end, to use the menu.
The menu closes when you choose an item, press Escape, click elsewhere, move the pointer off it or after eight seconds.
The rules are the same as the MMU panel in
[Mainsail / Fluidd](Mainsail-Fluidd-Integration.md).

### TD-1 and NFC menus

A **TD-1 scanner** drawn in the filament path has a menu for its gate: **Measure** (or **Measure · moves filament**
where the filament has to be brought to the scanner), **Apply measured color**, **Scan on every load: on / off** and
**Disable scanner**. The off-path scanner's lens in a unit's footer offers **Apply waiting reading to gate n**,
**Discard waiting reading** and **Read now**. See [TD-1](Feature-TD1.md).

A unit's **shared NFC reader**, also in the footer, shows the tag it holds and how long a waiting spool is kept. Its
menu offers **Read tag**, **Look up tag in Spoolman**, **Discard waiting tag** and **Disable reader**. See
[NFC / RFID](Feature-NFC.md).

## Tool mapping

<p align="center">
  <img src="Happy-Hare-Console/tool-mapping.png" alt="The tool mapping chart" width="40%">
</p>

The tool-to-gate chart: tools on the left, gates on the right, a line from each tool to its gate, and a bracket
for each [EndlessSpool](Feature-Endless-Spool-Runout.md) group of more than one gate. The selected tool, its gate
and that gate's group are highlighted. It follows playback, so it also works for a recording.

While connected, with the MMU enabled, the map and the groups are edited in the chart itself:

- **Begin** with a click in the panel. A click on a tool or an arrow picks that arrow; a click on a gate picks
  every arrow that ends there. **Edit** shows in the heading while the edit lasts.
- **Remap** by dragging a gate onto another: the picked arrows that end on it go with it, or all of its arrows
  where none is picked.
- **EndlessSpool groups** are changed by dragging a gate's group handle onto another's: the two gates are joined,
  or parted where they are already together. The handles are not offered while Happy Hare sets the groups itself
  (`endless_spool_auto_groups`).
- **Undo** takes back the last change.
- **Apply** with Return. Nothing is sent until then: the map goes as one `MMU_TTG_MAP` and the groups as one
  `MMU_ENDLESS_SPOOL`. A click outside the panel, or ten seconds without a change, asks whether to apply or keep
  editing. **Escape** abandons the changes.
- **Reset**, shown when no edit is under way, puts the map and the groups back to their configured defaults after
  asking.

See also [Gate/TTG Maps](Feature-Gate-TTG-Maps.md).

## Sensors and components

<p align="center">
  <img src="Happy-Hare-Console/readout.png" alt="The Sensors & Components panel" width="40%">
</p>

Open **Sensors & Components** for every sensor (lit when triggered, gray when disabled) and the state of other
devices such as the buffer and extruder. Click a sensor to disable or enable it (`MMU_SENSORS`); sensors can only be
toggled at the live end, so choose **End, follow stream** first. Disabling one is the quickest way to see how Happy
Hare behaves without it. On the [simulator](#simulator-only-controls) a click opens a menu that can also force the
sensor's state.

## Runtime parameters

<p align="center">
  <img src="Happy-Hare-Console/parameters.png" alt="The Runtime parameters panel" width="40%">
</p>

Pick a **MMU unit**, then a **Parameter** (type in the filter box to narrow the list), enter a **Value** and press
**Apply MMU_TEST_CONFIG**. The change goes through Happy Hare's own validation, so an unacceptable value is refused by
the command itself, and the change appears in the trace as a **config** step.

- Parameters are grouped: machine wide, the unit's own, its toolhead's distances (such as
  `toolhead_extruder_to_nozzle`) and each macro's variables.
- Values are Python literals: `52`, `True`, `[1, 2]`. The type must stay compatible with the existing one.
- Hardware settings are not editable here.
- Changes are temporary. Put a value that works in your `.cfg` file.
- **Macro variables** are applied with `SET_GCODE_VARIABLE`. Click the **purge macro** or **tip-forming macro** name
  above the scene to jump to its variables. Output variables and variables assigned by macro bodies are not listed.
- A dimension label in the scene, or a marked position in [Toolhead movement](#toolhead-movement), opens its
  parameter here when clicked.

## Toolhead movement

<p align="center">
  <img src="Happy-Hare-Console/toolhead-movement.png" alt="The Toolhead movement panel: the build plate from above with a tip cut's path, and the height beside it" width="60%">
</p>

The build plate from above, with the toolhead's path during an MMU command, and beside it a strip showing the height
along that path.

- **In the Telemetry view** every move Happy Hare made inside an MMU command is drawn as commanded, so a park, a tip
  cut or a purge can be stepped through. Each `G1` or `G0` is a step in the trace. The path starts again at each load,
  unload or toolchange.
- **In the Live view** the position Klipper reports is drawn, with a trail while Happy Hare is working.
- **Marked positions** come from the macros' own variables: the parks of `_MMU_SEQUENCE_VARS`, the cutter pin of
  `_MMU_CUT_TIP_VARS` with its pin park and safe margin, Blobifier's purge position, brush and shaker with its Y
  offsets beside the plate, and the position parking has saved. A position set outright is an open circle; one worked
  out from another is a small solid diamond. Point at one for its coordinates; click one to open its variable in
  [Runtime parameters](#runtime-parameters).
- **Origin**, in the heading, says which corner of the printer X 0, Y 0 is at, since Klipper does not.
- **The height strip** is scaled to the heights the path reaches, so a hop of a millimeter shows. Its dashed lines are
  the park plane, the lowest it may be, and Blobifier's heights.
- **Parked** shows in the heading while the toolhead is parked, with what it parked for and how far the filament is
  retracted: `Parked for pause · retracted 2 mm`.

## Clog/Tangle Detection

The meters of [FlowGuard](Feature-FlowGuard.md), as Mainsail and Fluidd show them: how near the sync-feedback
buffer's FlowGuard is to a clog or a tangle, the estimated flow rate, the encoder's clog detection where one is
fitted, and whether tangle prevention is boosting the gear motor.

- **Following a printer** the meters are drawn from the printer's status as it arrives, with either data source.
- **With a recording or a saved gate open** they show the moment under the pointer on the
  [synchronization graph](#mmuextruder-synchronization), and the end of the run when the pointer is elsewhere.

## MMU/Extruder synchronization

<p align="center">
  <img src="Happy-Hare-Console/synchronization.png" alt="The MMU/Extruder synchronization panel: rotation distance and sensor traces of one gate over two runs, with the legend beneath" width="90%">
</p>

A graph of what the [sync-feedback buffer's](Feature-Sync-Feedback-Buffer.md) controller and
[FlowGuard](Feature-FlowGuard.md) did while printing, one point for each update of the controller, about two a
second. It shows how AutoTune settles on a rotation distance, how close FlowGuard came to tripping, and why it
tripped when it did.

The updates come with Happy Hare's [telemetry](Feature-Telemetry.md#the-sync-controllers-updates), so the graph is
complete in the Telemetry view and from a recording, and goes back about half an hour when the page is opened in
the middle of a print. In the Live view it is drawn from the printer's status instead, which has the sensor,
FlowGuard's level and a trip only; a note under the graph says so. Nothing has to be switched on.

The line at the right of the heading says what is drawn: **Live**, **Recording** or a file's name, then the gate,
its tool, the unit, whether that gate is loaded and the buffer's sensor type.

### Reading the graph

Time runs from left to right: seconds of printing along the bottom, millimeters of filament along the top. The
left scale is the rotation distance and the right scale is the sensor.

| Drawn | Meaning |
|---|---|
| **RD** | The gear's rotation distance, as the controller set it at each update |
| **RD tuned** | The rotation distance AutoTune believes is right for the gate |
| **Sensor** | The buffer sensor's reading, from -1 (tension) to 1 (compression) |
| **Sensor UI** | Where the controller believes the buffer is. A switch sensor only says when an end is reached, so its reading is smoothed between those moments |
| **FlowGuard headroom** | The relief FlowGuard has left before it trips, on the right scale: all of it at -1, none at 0, where FlowGuard trips. The amount allowed is `flowguard_max_relief` |
| **Autotune** | A dot where AutoTune recommended a new rotation distance |
| **Extreme bias** | A cross where the controller remarked on an update, as when the sensor is at an extreme. Point at it for what was said |
| **FlowGuard not active** | Crosses along the bottom while FlowGuard was not watching: during a load or an unload, and until the sensor first moves |
| **Reset** | A dashed line where the controller started afresh. The start of a run is labeled with its number and tool |
| **Trip** | A red line with a dot at its foot where FlowGuard tripped |

- **Point at the graph** for the values at that moment, which are written under it. Point at a name in the legend
  for what it is, and click it to hide or show that trace.
- **Drag across the graph** to zoom in on that part. Double-click it, or press **Show all**, to see everything
  again; **+** and **−** zoom in steps. The strip under the graph is the whole history with the part in view
  marked: drag the mark to move along.
- **Show samples** marks each update on the traces.
- **Signed distance** makes the top scale the net movement of the filament, with retractions taken off, rather
  than the total.

### One gate at a time

Each time a gate is loaded the controller starts afresh and runs until that filament is unloaded: a *run*. The
graph is of one gate, with its runs joined end to end, so its time is the time spent printing with that gate.

**Gate** chooses which gate is drawn, from those that have something to draw:

- **Follow**, the default, draws the gate that is loaded and changes with each toolchange. While a recording is
  replayed it draws the gate loaded at the step being played, with a line where that step falls.
- A gate chosen by hand stays until you choose **Follow** again, whatever is loaded or played.

Following a printer, the page keeps about two hours of printing with each gate.

### When FlowGuard trips

<p align="center">
  <img src="Happy-Hare-Console/synchronization-clog.png" alt="The synchronization graph of a clog: the headroom trace climbs to the trip line, a red line marks the trip and a notice under the graph gives the reason" width="90%">
</p>

The trip is marked on the graph, and a notice under it says which it was, **CLOG** or **TANGLE**, with Happy
Hare's reason. A parameter named in the reason, such as `flowguard_max_relief`, is a link: it opens that setting in
[Runtime parameters](#runtime-parameters) for the unit that tripped. Zoom in on the approach to see the headroom
being used up:

<p align="center">
  <img src="Happy-Hare-Console/synchronization-zoom.png" alt="The same graph zoomed in on the last part before the trip, with the values at the pointer written under it" width="90%">
</p>

[FlowGuard: Tuning](Feature-FlowGuard.md#tuning) says what to change.

### Saving and loading one gate

**Save** downloads the gate being drawn as `mmu-sync-gate<N>.jsonl`, a small file in the same format as a
recording. **Load**, or dropping the file on the page, shows such a file in the panel on its own: the heading names
the file, the gate selector is hidden, and the scene and the timeline are untouched. **Live** (**Recording** when a
recording is open) puts the file away again.

A whole recording holds the graphs of every gate: the trace's [Save](#movement-trace) writes them with the moves,
and **Load telemetry** brings them back.

### The controller's working

**Show flowguard debug**, in the **Debug** group of Settings (press **Ctrl-D** to show the group), adds the
controller's own working to the graph and to the values under it: the rotation distance it aims for (`rd_target`),
the baseline it works from (`rd_ref`), and its estimates of the buffer's position (`x_est`) and of the baseline's
error (`c_est`).

<p align="center">
  <img src="Happy-Hare-Console/synchronization-debug.png" alt="The synchronization graph with the controller's internal traces added" width="90%">
</p>

## Spoolman library

<p align="center">
  <img src="Happy-Hare-Console/spoolman-library.png" alt="The Spoolman library: shelves of spools, each with its id and material" width="100%">
</p>

Where Happy Hare is connected to [Spoolman](Feature-Spoolman.md), the library shows every spool Spoolman knows, on
shelves under the scene. A spool already in a gate shows the printer, unit and gate it is in instead.

- **Find a spool** by typing a material, filament name or vendor, or by choosing a color.
- **Assign** by dragging a spool onto a gate. The gate takes the spool's id, material, color and temperature at once;
  a spool it replaces goes back to the library.
- **Clear** a gate by dragging its spool back onto the library.
- **The mode** line under the shelves gives Happy Hare's `spoolman_support`: *off* (spools cannot be assigned),
  *read only* (assignments are stored locally), *push* (the gate is written to Spoolman) or *pull* (Spoolman decides
  what is in each gate). Click it to change the setting. A spool in use by another printer cannot be taken.
- **Refresh** reads the spools from Spoolman again.

It opens as a drawer at the foot of the scene. Untick **Show Spoolman library as drawer** in Settings to make it a
panel of its own that can be placed like any other.

## Console

<p align="center">
  <img src="Happy-Hare-Console/console.png" alt="The Console card with a toolchange's output and the command box" width="85%">
</p>

The **Console** shows Happy Hare's responses (the latest 500 lines), independently of playback. Type any command in
the box and press **Run**; commands sent from here are watched, and the page follows them. The box remembers earlier
commands. On a printer it starts empty, so a stray Enter never starts a load. Each line carries the time it arrived,
to the second, and is shown without Klipper's leading `//`. **Show actions** adds the `action:` lines macros send to
the display.

## Movement trace

<p align="center">
  <img src="Happy-Hare-Console/trace.png" alt="The movement trace and timeline" width="60%">
</p>

Every recorded step in order, each with its sequence number, time and type: **move**, **homing move**, **G1** (an
extruder or toolhead move made by Happy Hare), **state changed**, **selector**, **gate changed**, **gate emptied**,
**espooler**, **cut**, **release** and **config**. Click a row to jump to it. The slider under the trace scrubs
through the whole recording, with a tick for each toolchange labeled with its tool (**U** for an unload). **Save**
downloads what the page has captured as a `.jsonl` file. The page keeps the latest 5,000 events (**Event window size**
in Settings changes that); a simulator restart begins a new capture.

**Show internal updates** adds diagnostic rows and expandable raw records to the trace. Playback, the step
buttons and the timeline skip them.

### Status capture

In the Live view, **Status capture** takes the trace's place. It lists every change the status subscription reports
for the MMU as it arrives. The playback controls step back through those updates, the slider scrubs through them and
**Save** exports them; **Load telemetry** opens such a file again, exactly as it was seen. It holds only what the
page has seen since it connected.

## Settings

<p align="center">
  <img src="Happy-Hare-Console/settings.png" alt="The Settings menu" width="40%">
</p>

The gear at the top right opens the settings.

- **Dark mode** switches the theme.
- **Spool type**, **Shadows**, **Viewing angle** and **Spool spacing** change how the spool rack is drawn.
- **Show unit logos**, **unit names**, **tool numbers** and **dimensions** choose what the scene shows.
- **Show Spoolman library as drawer** keeps the library at the foot of the scene, or makes it a panel.
- **Language** follows the browser unless you choose one.
- **Event window size** is how many events are kept for replay, from 500 to 10,000.
- **Speed**, under **Telemetry playback** (or **Status playback** in the Live view), sets how fast a recording
  plays: **Realtime** to x10, x2 by default.
- **Bowden speed** (x2, x4) and **purge speed** (x4, x8) shorten those parts of telemetry playback further. The
  defaults are x2 and x4.
- **Documentation**, at the foot, opens this page.

### Panel layout

**Panel layout** is a small map of the page: the side column's panels on the left and the main area's on the right.
Drag a tile to move its panel within its column. Click a main tile to switch its panel between full and half width;
two half panels next to each other sit side by side. **Reset** returns to the usual layout.

The Toolhead movement, Movement trace and Console panels have a handle along their bottom edge: drag it to make the
panel taller or shorter, or double-click it to return to the usual height. Two panels side by side share one height.

### Where settings are kept

Everything chosen here, the panel layout, which panels are shut and the toolhead chart's **Origin** are remembered.
They are kept on the printer, in Moonraker's database, so another browser that connects to the same printer gets
them, and in the browser, so the page is right before it connects. When the Console connects, the printer's copy wins.

## Simulator-only controls

These appear only when the page is connected to the [simulator](Dev-Simulator.md#the-happy-hare-console-in-the-simulator), and
are hidden on a printer:

- In the **Connection** panel: **Restart profile** boots a fresh session on another built-in profile, and **Load config**
  uploads a configuration directory (the folder holding `printer.cfg`, or its `mmu` folder).
- **Speed**, at the foot of the Connection panel, sets how fast the simulator runs its moves: **Realtime**, x2 to
  x10, or **Instant**. It is remembered with your other settings.
- A sensor's menu, from a click on it in the scene, has **Trigger** or **Release** to force its state and
  **Follow filament** to let it go, beside **Disable** or **Enable**.

**Debug controls** are not tied to the simulator: press **Ctrl-D** to show or hide a **Debug** group in Settings,
with a gate count preview, slow animation, Bowden scale marks and
[Show flowguard debug](#the-controllers-working).

## Troubleshooting

**The page loads but shows "Connecting".** The page cannot reach Moonraker. Check the address in
**Printer / simulator URL**, and that Moonraker is running.

**403 after installing.** Run `chmod o+x ~`.

**Telemetry stream cannot be chosen, or shows no steps.** The telemetry component is not loaded - see
[Telemetry: Troubleshooting](Feature-Telemetry.md#troubleshooting).

**The gate menu does nothing.** It is disabled while printing, when the MMU is disabled, when not connected, while a
step is playing and while the MMU is busy.

**The Spoolman library is empty.** Happy Hare is not connected to Spoolman, or `spoolman_support` is off.

## See also

- [Telemetry](Feature-Telemetry.md)
- [Sync-Feedback Buffer](Feature-Sync-Feedback-Buffer.md) and [FlowGuard](Feature-FlowGuard.md)
- [The Simulator](Dev-Simulator.md)
- [Mainsail / Fluidd](Mainsail-Fluidd-Integration.md) and [KlipperScreen](KlipperScreen.md)
- [Understanding MMU State](Understanding-Operation.md)

---
