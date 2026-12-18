# Feature: Tip Forming

## Concept

Before unloading, filament needs a clean tip that can pass back through the
filament path without catching. You can shape it with controlled extrusion,
retraction and cooling, or cut it with a toolhead cutter. Choose one method
for the toolhead; [purging](Feature-Purging.md) after the next load is a
separate choice. Happy Hare-controlled tip forming is optional: the slicer
can form tips during prints instead. Choose independently who handles tips
and who handles purging; you can use the slicer for either or both.

<p align="center">
  <img src="Feature-Tip-Forming-Purging/good_tips.png" alt="Well-formed filament tips, free of blobs or hairs" width="30%">
</p>

### Available methods

Choose slicer-controlled tip forming or a Happy Hare macro. The macro options
use `form_tip_macro` and run before filament is unloaded from the toolhead:

| Method | Guide | When to choose it |
|---|---|---|
| Slicer | [Slicer-controlled setup](#slicer-controlled-tip-forming) | Let the slicer form tips during prints; optionally keep a Happy Hare macro for standalone unloads. |
| `_MMU_FORM_TIP` | [Tip Shaping: Forming](Macro-Tip-Forming.md) | Shape the tip using filament movement; tune it for your hotend and filament. |
| `_MMU_CUT_TIP` | [Tip Shaping: Toolhead Cutting](Macro-Toolhead-Tip-Cutting.md) | Use a toolhead blade instead of relying on a formed tip. |
| Your own macro | [Custom macro interface](#custom-tip-macro-interface) | Adapt a forming or cutting sequence to your hardware. |

Use one tip-forming method for each unload so the filament is not shaped twice.
Slicer-specific settings are covered in [Slicer Setup](Slicer-Setup.md#slicer-tip-forming).

### Optional trimming at the MMU

[Tip Shaping: MMU Cutting](Macro-Servo-Cutter.md) describes a separate,
post-unload operation. Its `SERVO_CUTTER_ACTION` macro feeds the already-unloaded
tip into an MMU-mounted cutter, cuts it off, then parks the filament in the gate
again. Connect it through `user_post_unload_extension`, not `form_tip_macro`.
It supplements the selected toolhead method: the tip must still travel out of
the toolhead and back to the MMU before this cutter can trim it.

## Hardware Setup

Open menuconfig's **Tip Forming / Cutting** menu:

<p align="center">
  <img src="Feature-Tip-Forming-Purging/tip-forming-cutting.png" alt="Tip Forming / Cutting screen: servo cutter off, standalone tip forming selected and forced" width="85%">
</p>

| Setting | Purpose |
|---|---|
| `Have servo cutter at MMU?` | The additive EREC-style cutter - see [Servo Cutter](#servo-cutter-mmu-mounted) |
| `Happy Hare tip forming/cutting method` | `_MMU_FORM_TIP` / cut (needs a toolhead cutter fitted) / slicer-controlled / custom macro |
| `Happy Hare controlled in-print tip forming/cutting` | Forces standalone tip forming even during a print (on by default) - turn off only if the slicer is genuinely handling it |
| `Extruder tip forming current` | 100-150%, extra torque for the rapid tip-forming moves; 100 disables the boost |

### Servo Cutter (MMU-mounted)

An MMU-end cutter (the classic EREC design, or similar) trims the tip
*after* unload. Keep the toolhead method that prepares the tip for that
journey, normally `form_tip_macro: _MMU_FORM_TIP`; the MMU cutter is a
separate post-unload extension.
Enabling it under **Tip Forming / Cutting** adds a servo pin prompt and
generates `[mmu_servo cut_servo]` in `mmu.cfg`; its own tuning (open/close
angles, feed/cut length, cut attempts) lives in `mmu_macro_vars.cfg`'s
[`_MMU_SERVO_CUTTER_VARS`](Reference-Macro-Vars.md#servo-cutter-mmu-mounted-_mmu_servo_cutter_vars).
See [Tip Shaping: MMU Cutting](Macro-Servo-Cutter.md) for the build/wiring side.

## Parameter Setup

These settings live in `mmu.cfg`'s `[mmu_parameters]` section. Select the
method in menuconfig, then tune its macro variables in `mmu_macro_vars.cfg`.

| Parameter | Purpose |
|---|---|
| `form_tip_macro` | Macro used before unload: `_MMU_FORM_TIP`, `_MMU_CUT_TIP`, or your own. Blank disables Happy Hare's standalone forming/cutting. |
| `force_form_tip_standalone` | `1` uses the selected macro during prints too; disable slicer tip forming. With `0`, the slicer handles in-print tips. |
| `slicer_tip_park_pos` | Distance in mm from the nozzle to the tip left by slicer tip forming. Required when the slicer owns this step. |
| `extruder_form_tip_current` | Extruder current percentage during the macro; `100` disables the boost. |
| `toolhead_unload_test` | Optional validation after forming or cutting; see below. |

Example for Happy Hare-controlled forming:

```ini
form_tip_macro: _MMU_FORM_TIP
force_form_tip_standalone: 1
extruder_form_tip_current: 100
```

`sync_form_tip` controls whether the MMU assists the extruder during forming;
see [Sync-Feedback Buffer](Feature-Sync-Feedback-Buffer.md). Toolhead cutters
also depend on accurate [toolhead dimensions](Calibration-Toolhead.md).

### Slicer-controlled tip forming

In menuconfig's **Tip Forming / Cutting** menu, choose **None / slicer only**
for **Happy Hare tip forming/cutting method**. This leaves `form_tip_macro`
blank and turns off **Happy Hare controlled in-print tip forming/cutting**:

```ini
form_tip_macro: ''
force_form_tip_standalone: 0
```

Also set `slicer_tip_park_pos` in `mmu.cfg` (**Slicer tip park pos** in
menuconfig) to the actual distance in mm from the nozzle to the filament tip
after the slicer finishes forming it. Happy Hare needs this to complete the
unload; leaving the default `0` does not describe a parked tip. Match the
slicer's parking position rather than copying a value from another printer.
See [Slicer Setup: Slicer Tip Forming](Slicer-Setup.md#slicer-tip-forming) for
the slicer settings; its instructions for **turning off** tip forming apply
only when Happy Hare owns that step.

With no `form_tip_macro`, Happy Hare does no forming outside a print either.
If you want slicer forming during prints **and** Happy Hare forming for
standalone unloads, retain `form_tip_macro: _MMU_FORM_TIP` and set
`force_form_tip_standalone: 0`; still configure `slicer_tip_park_pos`.
`extruder_form_tip_current` and `sync_form_tip` apply when the Happy Hare macro
runs, not to the slicer's own forming moves. Leave the purge settings as
chosen independently on [Purging](Feature-Purging.md).

### Toolhead cutter (`_MMU_CUT_TIP`)

Instead of tuning a tip-forming macro at all, a toolhead-mounted filament
cutter can just cut the tip cleanly and skip the forming step entirely -
switch to it with `form_tip_macro: _MMU_CUT_TIP` in `mmu.cfg`.

- **Advantages**: a clean, hair-free tip every time, with none of the
  fiddly per-filament tuning tip forming needs; works the same regardless
  of filament type.
- **Trade-offs**: it's extra hardware to build and wire in the first place,
  the blade itself is a consumable that eventually needs replacing, and if
  the cutter lives in the toolhead, cutting there wastes a little more
  filament and time during the purge than a clean-formed tip would.

If the blade sits before the extruder gears rather than between the gears
and the nozzle, see [Cutter before the
extruder](Macro-Toolhead-Tip-Cutting.md#cutter-before-the-extruder).

Mechanically, a toolhead cutter is normally triggered by moving the
toolhead itself into a fixed position that presses a depressor or servo arm
against the cutter's own activation mechanism - rather than the cutter
having its own motor. The routine Happy Hare drives around that move looks
roughly like this: on seeing a toolchange, the toolhead moves to the prime
tower (or wherever purging happens) and runs a few cooling moves to firm up
the filament so the cut doesn't leave it stringy; the filament is then
positioned for the cut - tuned to leave the minimum practical length behind
while still getting a clean cut; the toolhead moves to a staging position
just outside the actual cut point, then makes a slow approach into the cut,
a quick cutting move, a quick retract, and a slow return to staging.
Unload, load of the next filament, purge, and resume follow as normal.

!!! tip
    The only variables you're expected to tune for this live in
    `mmu_macro_vars.cfg`'s cutter section, one at a time, same approach as
    [tip-forming tuning](#tuning-tip-forming).

### Unload validation

The shared `toolhead_unload_test` setting in `mmu.cfg` controls extra unload
validation: `0` preserves existing behavior, `1` warns, and `2` treats failure
as an error (pausing during a print). Begin with `1` and verify your toolhead
dimensions before enabling `2`. Homing travel limits do not change.

With a toolhead or extruder-entry sensor, Happy Hare compares the distance
needed to clear it with the expected distance from the tip park position.
After a reported cut, an overrun greater than half the remaining fragment
suggests a missed cut. This check is skipped for fragments under 2 mm, or when
an extruder-entry buffer can absorb that difference. After tip forming or a
slicer tip, the allowance is `toolhead_unload_safety_margin`, plus buffer travel
for extruder-entry homing. Incorrect sensor-to-nozzle dimensions can therefore
cause false warnings. Expected and actual distances are recorded in the debug
log.

Without a sensor, the existing encoder check is used where applicable. The
proportional-buffer-only validation currently always passes; enabling this
option does not provide missed-cut detection on that path.

### Custom tip macro interface

Define a uniquely named `[gcode_macro MY_FORM_TIP]` in a user-owned config
file included by Klipper, and set `form_tip_macro: MY_FORM_TIP` in `mmu.cfg`.
Keep `force_form_tip_standalone: 1` if it should run during prints. Keep
custom code outside Happy Hare's supplied macro files so updates preserve it.

Happy Hare calls the configured macro before unloading, after the sequence's
initial retract and parking moves. It handles safe extrusion temperature,
configured synchronization and extruder current, and temporarily disables
pressure advance. The normal call supplies no required arguments. Leave the
tip parked for Happy Hare to finish unloading; do not eject it in the macro.
`MMU_TEST_FORM_TIP` performs the inspection eject after measuring the result.

| Interface | Contract |
|---|---|
| Initial retract | Read `printer['gcode_macro _MMU_PARK'].retracted_length` in mm; the macro does not necessarily start with filament at the nozzle. |
| Forming result | With no `output_park_pos`, or a negative value, Happy Hare infers the tip position from net extruder movement, the initial retract and `toolhead_residual_filament`. |
| Cutting result | Declare `variable_output_park_pos` on the **configured macro** and update it on every call with `SET_GCODE_VARIABLE`. It is the final distance in mm from the nozzle to the end of the filament being unloaded, positive toward the MMU. Happy Hare uses it to finish unloading and estimate the cut fragment left behind. |
| Tuning variables | Put them in `MY_FORM_TIP_VARS`, or directly on `MY_FORM_TIP` if there is no matching `_VARS` macro. `MMU_TEST_FORM_TIP SHOW=1` and tuning overrides use that container. |
| State | Restore any G-code modes, extrusion multiplier, fan settings or temperature changes your macro makes. Coordinate toolhead moves with [parking](Toolchange-Movement.md). |

A minimal integration example delegates the actual forming to the supplied
macro. Replace that call with your own sequence when ready:

```ini
[gcode_macro MY_FORM_TIP]
gcode:
    _MMU_FORM_TIP
```

This wrapper still uses `_MMU_FORM_TIP_VARS` for forming settings. Test-command
variable overrides target the configured wrapper, so tune the delegated macro
in `mmu_macro_vars.cfg` rather than passing those overrides to the wrapper.

For a custom cutter, use `_MMU_CUT_TIP` as the starting point and retain its
position reporting and geometry requirements. A wrapper must copy the inner
macro's `output_park_pos` onto the configured wrapper **after** the cut runs;
use a separate helper macro to read the updated value because Klipper
expands a macro's template before executing its commands. Name a cutter macro
with `CUT` in its name so Happy Hare recognizes it as cutting. Provide a
matching `<macro_name>_VARS` container with `blade_pos` for cutter geometry
tracking. For a blade before the gears, also retain the settings described in
[Cutter before the extruder](Macro-Toolhead-Tip-Cutting.md#cutter-before-the-extruder).
An MMU-mounted cutter instead uses the post-unload extension described in
[Tip Shaping: MMU Cutting](Macro-Servo-Cutter.md).

## Commands

- [`MMU_TEST_FORM_TIP`](Reference-Commands.md#mmu_test_form_tip): run the selected macro and eject for inspection outside a print; `SHOW=1` displays tuning variables.
- [`MMU_LOAD EXTRUDER_ONLY=1`](Reference-Commands.md#mmu_load): load a test fragment.
- [`MMU_TEST_CONFIG`](Reference-Commands.md#mmu_test_config): change supported settings for the current session.

## Printer variables exposed

`printer.mmu.action` reports `Forming Tip`, `Cutting Tip` or `Cutting Filament`
while the corresponding operation runs. Residual and cut-fragment tracking
is described in [Printer Variables: extruder / filament
remaining](Reference-Printer-Variables.md#extruder-filament-remaining).
The macro's `output_park_pos` is an output to Happy Hare, not a user tuning value.

## Tuning

### Tuning tip forming

The default `_MMU_FORM_TIP` macro (`mmu_form_tip.cfg`) works similarly to
PrusaSlicer/SuperSlicer's own tip-forming, so their multi-material filament
profiles are a reasonable starting point even if you're not using slicer
tip forming at all - add a Prusa printer + MMU preset from the system
presets, then pick the **MMU** printer specifically (not **Single**); its
filament presets tagged **@MMU** in the name are the multi-material ones
with real tip-forming settings behind them:

<p align="center">
  <img src="Feature-Tip-Forming-Purging/prusa_starting_point.png" alt="PrusaSlicer MMU printer/filament preset picker" width="55%">
</p>

Pick the filament type you're tuning for (PLA, ABS, PETG, ...) and use its
Multimaterial section settings as your own starting point:

<p align="center">
  <img src="Feature-Tip-Forming-Purging/prusa_tip_params.png" alt="PrusaSlicer toolchange tip-forming parameters" width="40%">
</p>

Its tuning variables live in `mmu_macro_vars.cfg`'s
[`_MMU_FORM_TIP_VARS`](Reference-Macro-Vars.md#tip-forming-_mmu_form_tip_vars)
section. Tuning by hand:

1. Remove the bowden tube at the toolhead so you can feed filament directly.
2. Cut a ~400mm fragment of the filament you're tuning, heat the extruder,
   and hold the fragment to the gears:

    ```text
    MMU_LOAD EXTRUDER_ONLY=1
    ```

3. Extrude a few mm by hand to prime, then:

    ```text
    MMU_TEST_FORM_TIP
    ```

    This runs the tip-forming macro and ejects the result for inspection.

4. Adjust one variable at a time on the command line - changes are sticky
   for the session:

    ```text
    MMU_TEST_FORM_TIP cooling_moves=5 unloading_speed=15
    ```

5. Re-insert the fragment (`MMU_LOAD EXTRUDER_ONLY=1` again) and repeat.
   Expect this to take a few dozen attempts to converge.

!!! tip
    With an extruder-entry sensor fitted, select the
    [bypass](Feature-Filament-Bypass.md) before tuning and turn on
    `bypass_autoload` - inserting the fragment then loads it automatically
    for the next attempt, no `MMU_LOAD` needed each time.

!!! warning "Important"
    Values set with `MMU_TEST_FORM_TIP`/`MMU_TEST_CONFIG` only last until
    Klipper restarts. Copy anything you want to keep into
    `mmu_macro_vars.cfg`.

Full parameter reference: [`MMU_TEST_FORM_TIP`](Reference-Commands.md#mmu_test_form_tip).

## Troubleshooting

- **Tips catch or leave long hairs:** change one forming variable at a time and inspect repeated tests. Consider toolhead cutting if forming remains unreliable.
- **The old forming method still runs after fitting a cutter:** select `form_tip_macro: _MMU_CUT_TIP`; enabling the hardware alone does not change an existing method selection.
- **Slicer tip position is unknown:** set `slicer_tip_park_pos` to where the slicer actually parks the tip, or let Happy Hare own forming and disable it in the slicer.
- **Unload validation warns after a cut:** check the blade, reported park position and sensor-to-nozzle dimensions before enabling strict validation.

## See also

- [Feature: Purging](Feature-Purging.md) - clear the old material after loading
- [Tip Shaping: Forming](Macro-Tip-Forming.md)
- [Tip Shaping: Toolhead Cutting](Macro-Toolhead-Tip-Cutting.md)
- [Tip Shaping: MMU Cutting](Macro-Servo-Cutter.md)
- [Slicer Setup](Slicer-Setup.md) - disable slicer tip forming when Happy Hare owns it
- [Macro Customization](Macro-Customization.md) - other sequence hooks

---
