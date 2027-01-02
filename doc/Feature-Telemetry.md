# Feature: Telemetry

## Concept

Telemetry is Happy Hare's record of *what the MMU actually did*: every filament
move with its distance and speed, every homing move and where it stopped, selector
and servo moves, extruder moves made by Happy Hare's own macros, the espooler
starting and stopping, tip cuts, gate changes, sensor readings and any setting you
changed while the machine was running. Each toolchange, load and unload is
bracketed by start and end markers so a recording can be read one operation at a time.

Three parts cooperate:

```text
Klipper (Happy Hare)  ->  Moonraker  ->  a viewer
  captures the events     relays them,    animates them live,
                          optionally      or replays a saved
                          records them    recording
```

The viewer is the [Happy Hare Console](Happy-Hare-Console.md), a browser app installed
separately ([installation](Happy-Hare-Console.md#installing-it-on-your-printer)) that
turns the stream into an animated picture of the filament path, with a step-by-step
trace underneath. Nothing about telemetry changes how Happy Hare moves filament -
it only observes.

Telemetry is useful in two ways:

- **Setting up and debugging configuration.** Replay a toolchange one step at a time and
  see where the filament tip really stopped compared with where your sensors,
  Bowden length, parking distance or cutter settings say it should be. A move that
  contradicts a sensor is flagged in the picture. You can change a setting from the
  same page and capture the toolchange again. See [Tuning](#tuning).
- **Sharing what happened.** A recording is a single file. Attach one to a bug
  report or Discord question and whoever helps can step through the very same
  toolchange rather than interpret a log.

Telemetry costs nothing while unused. Nothing is captured, and no timer or
subscription exists, until something asks for the stream, either a browser with the
Console open or a recording you start.

### The sync controller's updates

On a unit with a [sync-feedback buffer](Feature-Sync-Feedback-Buffer.md), the controller that keeps the gear in
step with the extruder reports each of its updates in the same stream, about two a second while printing: the
rotation distance in use and the tuned one, the sensor reading, [FlowGuard's](Feature-FlowGuard.md) level and
remaining headroom, AutoTune's recommendations and a trip. They are not moves, so they never appear in the trace
or on the timeline. The Console draws them as a graph in its
[MMU/Extruder synchronization](Happy-Hare-Console.md#mmuextruder-synchronization) panel, and a recording holds them
beside the moves.

- Happy Hare keeps the latest updates of each unit in memory, about half an hour of printing, whether or not
  anything is listening. A Console opened after a trip therefore still shows what led to it.
- Klipper writes nothing to disk for them. A recording grows by roughly 1 MB for each hour of printing.

!!! note "`sync_feedback_debug_log` is deprecated"
    These updates were once written to `sync_<gate>.jsonl` files by `sync_feedback_debug_log: 1` and drawn with
    `make plot_sync`. Neither exists now. The installer removes the option from `mmu_parameters.cfg` the next time
    it is run; until then Happy Hare warns about it once at startup and ignores it.

!!! note "A newer feature"
    Telemetry and the Console are new. They have been exercised extensively
    against the [simulator](Dev-Simulator.md); please report anything unexpected
    you see on a real printer.

## Moonraker Setup

Telemetry needs Happy Hare's `[mmu_telemetry]` Moonraker component. The installer
links it and adds this section to `moonraker.conf` for you:

```ini
[mmu_telemetry]
max_log_size: 10485760   # bytes per recording file before it rotates (10 MB)
log_backups: 5           # older files kept (.1 to .5)
```

Both values are the defaults; change them here to keep larger or more files.

- Moonraker **v0.9.0 or later** is required. If the component cannot load, Moonraker logs
  the reason and carries on running without it.
- On an existing installation, re-run the installer after updating and restart Klipper
  and Moonraker. A new installation also lists `moonraker` in the update manager's
  `managed_services`, so an update restarts it; an existing installation keeps its
  value, so restart Moonraker yourself after updating.
- No Klipper or Moonraker fork is needed.

### Where recordings are kept

Recordings are written to the `logs` folder of the printer's data directory as `mmu-telemetry.jsonl`. On a
standard installation that is `~/printer_data/logs/mmu-telemetry.jsonl`, so the file appears in the Mainsail or
Fluidd logs list beside `klippy.log` and can be downloaded from there.

The file is not always there. The `[mmu_telemetry]` section only loads the component, which relays the stream to
the Console. A file is written only while the recording mode is not `off`:

| Mode | What is written |
|---|---|
| `off` (the default) | Nothing. The Console can still follow the printer live, but nothing is saved on the printer. |
| `on` | Everything, until you turn it off. |
| `toolchange` | One tool's load, print and unload. The mode then goes back to `off` by itself. |

Set the mode with [`MMU_TELEMETRY`](#commands), or at startup with [`default_telemetry_mode`](#parameter-setup).

Up to `log_backups` older files are kept beside the current one (`mmu-telemetry.jsonl.1` to `.5` by default).
Each file is plain text, one record per line, and holds the moves and
[the sync controller's updates](#the-sync-controllers-updates) together. Moonraker writes it on a worker thread;
Klipper itself writes no file.

A file that reaches `max_log_size` is rotated to `mmu-telemetry.jsonl.1`, the one before it to `.2` and so on. In
`toolchange` mode the current file is also rotated away when a capture starts, so each capture is its own file.
Every file opens with the full state of the MMU, so each loads in the Console on its own. A long print with one tool can therefore be split over several files,
each showing its own part; raise `max_log_size` to keep such a print whole.

## Parameter Setup

There is a single option, in `mmu.cfg`'s `[mmu_parameters]` under the logging group. In
menuconfig it is **Motion telemetry recording after a restart** under **Logging**:

```ini
default_telemetry_mode: off     # off (default), on or toolchange
```

It sets the recording mode each time Klipper starts:

| Value | Meaning |
|---|---|
| `off` | Don't record. A browser can still watch live. |
| `on` | Record everything from startup. |
| `toolchange` | Record the first tool used after startup: its load, the printing done with it and its unload. Then stop. |

Leave it `off` unless you want every restart to begin recording. Change the mode at any
time, without restarting, with [`MMU_TELEMETRY`](Reference-Commands.md#mmu_telemetry). The
option can only be set in `mmu.cfg`; it is not available through
[`MMU_TEST_CONFIG`](Reference-Commands.md#mmu_test_config).

## Commands

[`MMU_TELEMETRY`](Reference-Commands.md#mmu_telemetry) controls recording:

```text
MMU_TELEMETRY MODE=on           # record everything until switched off
MMU_TELEMETRY MODE=toolchange   # record the next tool: its load, the printing with it and its unload, then stop
MMU_TELEMETRY MODE=off          # stop recording
MMU_TELEMETRY                   # report the current mode and the startup default
```

How recording behaves:

- Every recording is one file. `MODE=on` starts a new file and rotates the previous one;
  each `MODE=toolchange` capture is its own file and uses one of the five slots.
- A `toolchange` capture is one tool's whole use: its load, the printing done with it and its unload.
    - It starts at the next load: when `MMU_LOAD` starts, or a toolchange with nothing loaded. In a toolchange
      with a tool loaded it starts once that tool has been unloaded, so the capture never holds part of another
      tool's use. `MMU_UNLOAD` or `MMU_EJECT` on its own does not start one; the mode stays armed.
    - It ends when that filament is unloaded, whichever command does it: `MMU_UNLOAD` or `MMU_EJECT`, the unload
      at the start of the next toolchange, or the print ending with the filament still loaded. It also ends if the
      load or the unload fails. The mode is then `off`.
    - A command that is refused neither starts nor ends a capture.
- Switching from `on` to `toolchange` closes the continuous file.
- Repeating the current mode changes nothing; it does not rotate the log.
- The mode lives in Klipper and is not saved across a restart; `default_telemetry_mode`
  decides what a restart begins with.
- When a file reaches `max_log_size` it rotates, but never in the middle of a move. This applies to a `toolchange`
  capture too, which can be long now that it includes the printing.
- If recording cannot continue (the disk fails, or writes fall too far behind) it stops with a
  Moonraker warning rather than slowing the printer or continuing with a damaged file.
  Recording is best effort and is not designed to survive a crash.

You do not need to record to a file to use the Console live. The Console can also
**Save** it from the browser (beside the trace's timeline), which exports what it has captured so
far (the latest 5,000 events by default).

## Printer variables exposed

| Variable | Meaning |
|---|---|
| `printer.mmu.telemetry_mode` | `off`, `on` or `toolchange` |
| `printer.mmu.homing` | The endstops of a homing move in progress, or `None` |
| `printer.mmu.config_changes` | Settings changed at runtime that differ from your config files |

See the [Printer Variable Reference](Reference-Printer-Variables.md#telemetry-and-configuration-changes).

### In the Happy Hare Console

The Console's **Telemetry logging** line (off, on, next toolchange) shows
`telemetry_mode`. It does not change it: use `MMU_TELEMETRY` or `default_telemetry_mode`.
It appears when connected to a printer, not to the simulator, which has no recording to files.

## Tuning

### Check a new setup, one toolchange at a time

1. Open the [Happy Hare Console](Happy-Hare-Console.md#installing-it-on-your-printer) and
   choose **Telemetry stream** as the data source.
2. Ask for a recording of the next tool with `MMU_TELEMETRY MODE=toolchange`. Live
   viewing does not need this; it is only for keeping a file.
3. Run the toolchange, for example `MMU_CHANGE_TOOL TOOL=1`. The Console animates it as it
   arrives. The recording ends when that filament is unloaded again, for example with `MMU_UNLOAD`.
4. Use **Previous toolchange** to return to its start, then step with the arrow keys, or press
   **Play** to watch it. Fast Bowden moves and purges play faster than real time by default; the
   speed choices in the Console's Settings change that.

Step to the moves that matter and compare them with your expectations:

<p align="center">
  <img src="Feature-Telemetry/step-cut.png" alt="The Console paused on a toolhead filament cut: the blade is closed at the extruder, the cut fragment is labelled, and a note reports excess filament tension" width="75%">
</p>

- **Does the tip stop where you expect?** The trace gives every homing move and how far it
  traveled before the sensor triggered. A Bowden load that homed far sooner or later than
  `bowden_length` predicts is the clearest sign the calibration is off.
- **Warnings.** An amber **!** appears when a recorded move contradicts a sensor, for example
  filament sensed where the move says it cannot be. The warning box gives the sensor details.
  The blue **i** notes a selector move.
- **Cutting.** The blade, the cut fragment and the retract and push-back moves are drawn from
  your cutter settings. See [Tip Shaping: Toolhead
  Cutting](Macro-Toolhead-Tip-Cutting.md) and [Tip Shaping: MMU
  Cutting](Macro-Servo-Cutter.md).
- **Forming.** The cooling tube, ramming and dipping moves of
  [tip forming](Macro-Tip-Forming.md) appear as the extruder moves they make.

### Change a setting and try again

The **Runtime parameters** panel sends
[`MMU_TEST_CONFIG`](Reference-Commands.md#mmu_test_config) with Happy Hare's normal
validation, so the change takes effect immediately and appears in the trace as a **config**
step naming the object that changed. Tick **Show internal updates** and open the step's
**Telemetry details** to see the setting and its new value:

<p align="center">
  <img src="Feature-Telemetry/config-edit.png" alt="A config step in the trace with its telemetry details open, showing toolhead_extruder_to_nozzle changed to 80" width="75%">
</p>

Rerun the toolchange and compare. Runtime changes are temporary: when a value works, put it in
your `.cfg` files, or use the setting's normal `MMU_TEST_CONFIG` follow-up (see
[Operation](Operation.md)). `printer.mmu.config_changes` lists everything currently
different from your files.

### Debug a problem from a recording

1. Reproduce the problem with `MMU_TELEMETRY MODE=toolchange` (or `MODE=on` for something that
   takes several commands), then `MODE=off`.
2. Copy the file from Moonraker's `logs` folder to your computer.
3. In the Console choose **Load telemetry**. The recording opens paused at the start; nothing from
   the printer can change it.
4. Step through it. Each step shows what Happy Hare saw at that moment: the sensors, the
   filament position and the gate.
5. For a clog, a tangle or a rotation distance that will not settle, open the Console's
   [MMU/Extruder synchronization](Happy-Hare-Console.md#mmuextruder-synchronization) panel: the recording holds
   the graph of every gate that printed.

Send the same file to anyone helping you. Recordings contain Happy Hare's own events and
settings, not your G-code files.

## Troubleshooting

**`MMU_TELEMETRY` warns that Moonraker lacks the component.** Moonraker is older than v0.9.0,
or `[mmu_telemetry]` is missing from `moonraker.conf`. Re-run the installer and restart
Moonraker.

**Klipper warns, 30 seconds after starting, that Moonraker has not started the recording.**
`default_telemetry_mode` is `on` or `toolchange` but Moonraker is not running or did not load the
component. Check `moonraker.log`.

**A change of mode is reported as an error.** Telemetry failures cannot stop Klipper or a
print; read the message and try again once Moonraker is back.

**The Console shows nothing after a restart.** Choose **Telemetry stream** as the data source,
then run a command: the stream replays state when the page connects and animates what
follows.

**Klipper warns at startup that `sync_feedback_debug_log` is deprecated.** The option does nothing now; its
data is part of telemetry (see [The sync controller's updates](#the-sync-controllers-updates)). Run the installer
again to remove it from your configuration, or delete the line yourself.

**A `toolchange` recording did not start.** It starts on a load. Arming it and then running only `MMU_UNLOAD` or
`MMU_EJECT` records nothing and leaves it armed for the next load.

**A recording stopped by itself.** Moonraker logs why (a write failure, or its queue filling).
Start it again with `MMU_TELEMETRY MODE=on`.

## See also

- [Happy Hare Console](Happy-Hare-Console.md) - installation and everything the Console can do
- [The Simulator](Dev-Simulator.md) - try the Console without a printer
- [Printer Variable Reference](Reference-Printer-Variables.md)
- [`MMU_TELEMETRY`](Reference-Commands.md#mmu_telemetry)

---
