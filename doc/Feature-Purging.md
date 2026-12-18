# Feature: Purging

## Concept

After loading a new filament, purge enough material to clear the previous
color and material from the nozzle and prime it for printing. Purging is
independent of [tip forming or cutting](Feature-Tip-Forming.md), but cutting
leaves a fragment that must also be pushed through the nozzle.

Choose who performs the purge: the slicer's wipe tower, or a Happy Hare
macro that purges into a bucket or other collection system. Happy Hare can
calculate the volume needed for each transition; the selected macro decides
how to extrude and collect it.

### Available macros

| Method | Guide | When to choose it |
|---|---|---|
| `_MMU_PURGE` | [Purge: Simple](Macro-Purge.md) | Extrude at the current parked position over a bucket; also a starting point for custom code. |
| `BLOBIFIER` | [Purge: Blobifier](Macro-Blobifier.md) | Form and collect blobs using a tray, brush and bucket. |
| Your own macro | [Custom macro interface](#custom-purge-macro-interface) | Integrate another purge system using Happy Hare's calculated volume. |

## Hardware Setup

Open menuconfig's **Purging** menu. Simple bucket purging needs a safe
[parking position](Toolchange-Movement.md); Blobifier needs its
[tray, brush and bucket setup](Macro-Blobifier.md#enabling-blobifier).

<p align="center">
  <img src="Feature-Tip-Forming-Purging/purging.png" alt="Purging screen: Blobifier off, simple bucket purge selected" width="85%">
</p>

| Setting | Purpose |
|---|---|
| `Have Blobifier?` | See [Purge: Blobifier](Macro-Blobifier.md) |
| `Happy Hare purging method` | `_MMU_PURGE` / Blobifier / slicer wipe tower / custom macro |
| `Happy Hare controlled in-print purge` | Forces standalone purging even during a print - turn the slicer's wipe tower off if you enable this |
| `Extruder purge current` | Same idea as tip-forming current, for purge moves |

## Parameter Setup

The purge settings live in `mmu.cfg`'s `[mmu_parameters]` section. Macro-specific
variables live in `mmu_macro_vars.cfg`.

| Parameter | Purpose |
|---|---|
| `purge_macro` | `_MMU_PURGE`, `BLOBIFIER`, or your macro name. Blank disables standalone purging. |
| `force_purge_standalone` | `1` uses the macro during prints too; turn off the slicer's wipe tower. With `0`, the slicer handles in-print purging and the macro is available outside prints. |
| `extruder_purge_current` | Extruder current percentage while purging; `100` disables the boost. |
| `purge_volume_multiplier` | Scales the matrix's color-transition volume; `1.0` leaves it unchanged. |
| `purge_material_change_volume` | Extra mm³ for a change of material family. |
| `purge_change_min_volume` | Minimum suggested mm³ after a load. |

Example for Happy Hare-controlled bucket purging:

```ini
purge_macro: _MMU_PURGE
force_purge_standalone: 1
extruder_purge_current: 100
```

Use `purge_macro: BLOBIFIER` for Blobifier. Connect the purge through this
hook once; do not also invoke the same purge through a sequence extension.
`sync_purge` controls MMU assistance during extrusion; see
[Sync-Feedback Buffer](Feature-Sync-Feedback-Buffer.md).

### Residual filament temperature

For the initial print load or a standalone load with Happy Hare-controlled
purging, Happy Hare remembers the residual filament temperature per extruder.
If needed, it unloads and purges at that higher temperature, then restores the
incoming filament temperature; during a print it waits for cooldown. For
example, a PLA load at 220°C after PC at 270°C purges the residual PC at 270°C
before returning to 220°C. Unknown residual temperatures retain the normal
behavior.

Mid-print toolchanges remain under slicer temperature control. Slicer-controlled,
skipped or missing purges do not trigger residual heating. Standalone unloads
and tip tests also keep their normal temperature behavior.

### Purge volumes

Slicers offer purge volumes three ways - a simple per-tool unload/load
value, a full N×N matrix for precise per-pair control, or an automatic
pigment-percentage calculation - each a tradeoff between setup effort and
waste:

<table>
  <tr>
    <td align="center">
      <img src="Feature-Tip-Forming-Purging/manual_purging_volumes.png" alt="PrusaSlicer simple per-tool purge volume panel" width="90%">
    </td>
    <td align="center">
      <img src="Feature-Tip-Forming-Purging/matrix_purging_volumes.png" alt="PrusaSlicer full N by N purge volume matrix" width="90%">
    </td>
  </tr>
</table>

The manual and matrix options are both set directly in the slicer, with no
Happy Hare involvement. PrusaSlicer/SuperSlicer offer the
automatic option: enabling **Advanced wiping volume** (under **Printer
Settings → Single Extruder MM Setup**) lets the slicer calculate purge
volume from each filament's **pigment percentage** (0-1) instead of a fixed
number - tune the percentage per filament to fine-tune the result. If you
use the same base filament profile for several colors, you'll need to
duplicate that profile per color so each can carry its own pigment
percentage, and make sure the right profile is selected for each tool.

Happy Hare can also calculate its own matrix from filament colors, as an
alternative to any of the slicer's own methods - typically run from your
print-start macro:

```text
MMU_CALC_PURGE_VOLUMES SOURCE=gatemap MULTIPLIER=1.1     # From the gate map's (or Spoolman's) colors
MMU_CALC_PURGE_VOLUMES SOURCE=slicer MIN=50              # From the slicer's own tool colors, floored at 50mm3
```

```{.text .console-command}
MMU_CALC_PURGE_VOLUMES SOURCE=gatemap MULTIPLIER=1.1
```

```{.text .console-output}
Purge map updated. Use 'MMU_SLICER_TOOL_MAP PURGE_MAP=1' to view
```

Full parameter reference: [`MMU_CALC_PURGE_VOLUMES`](Reference-Commands.md#mmu_calc_purge_volumes).
Volumes default to a 0-800mm³ range unless overridden with `MIN=`/`MAX=`.
View the result with `MMU_SLICER_TOOL_MAP PURGE_MAP=1` (or
`SPARSE_PURGE_MAP=1` to drop toolchanges that can't actually occur in the
loaded print) - each cell is the calculated purge volume, in mm³, for that
row-to-column transition:

```{.text .console-command}
MMU_SLICER_TOOL_MAP PURGE_MAP=1
```

```{.text .console-output}
Purge Volume Map (mm^3):
To -> T0   T1   T2   T3   T4   T5   T6   T7   T8
T0    -   129  230  192  221  221  223  480  223
T1   316   -   210  155  393  393  325  606  325
T2   383  179   -   189  354  354  195  551  195
T3   322   78  143   -   359  359  264  570  264
T4   133  155  124  165   -    -   165  354  165
T5   133  155  124  165   -    -   165  354  165
T6   314  224   98  212  352  352   -   541   -
T7   102  122  120  116   65   65  111   -   111
T8   314  224   98  212  352  352   -   541   -
```

`printer.mmu.toolchange_purge_volume` is the number your own purge logic
should actually read during a toolchange - it's the sum of the matrix value
above (scaled by `purge_volume_multiplier`), any [extra purge for a material change](#extra-purge-on-a-material-change),
[toolhead residual filament](#toolhead-calibration-and-toolhead_ooze_reduction), and any
filament left behind by a cut tip, not just the matrix on its own.

### Scaling the purge matrix

`purge_volume_multiplier` (in `mmu.cfg`, or **Purge volume
multiplier** in the menuconfig **Purging** menu) scales the matrix value
Happy Hare looks up for each toolchange. It defaults to `1.0` (off):

```ini
purge_volume_multiplier: 0.8
```

It applies to any matrix, from the slicer or from `MMU_CALC_PURGE_VOLUMES`,
and can be changed mid-print with `MMU_TEST_CONFIG purge_volume_multiplier=0.8`
to tune purging without re-slicing. Only the color volume is scaled: the
material extra, residual filament and minimum below are not.

### Extra purge on a material change

Every purge volume matrix, whether from the slicer or from
`MMU_CALC_PURGE_VOLUMES`, is based on **color**. A change between two
filaments of the same color, say black ABS to black PLA, gets almost no
purge, yet the ABS left in the melt zone can stop the next layers sticking.
Changing to a different material needs extra filament to flush the old one
out, whatever the colors.

`purge_material_change_volume` (in `mmu.cfg`, or **Extra purge on
material change** in the menuconfig **Purging** menu) is an extra volume, in
mm³, that Happy Hare adds to the suggested purge whenever a toolchange
changes material. It defaults to `0` (off):

```ini
purge_material_change_volume: 150
```

The suggested purge for each toolchange is then built from:

```text
toolchange_purge_volume = color volume (purge matrix × purge_volume_multiplier)
                        + purge_material_change_volume (only if the material changes)
                        + residual filament and cut fragment left in the extruder
                        (raised to purge_change_min_volume if smaller - see below)
```

!!! note
    `MMU_CALC_PURGE_VOLUMES MULTIPLIER=` and `MIN=` can't do this job.
    `MULTIPLIER` scales the color volume, and a same-color change has a color
    volume of almost zero, so scaling it still gives almost nothing. `MIN`
    raises every change, including small color changes between the same
    material.

#### How "different material" is decided

Happy Hare compares the material it last loaded **and purged** into the
extruder (remembered across restarts) with the material of the gate it is
about to load. The material is only recorded once a load and its purge
finish, so if a purge fails and the toolchange is retried, the retry still purges the extra. Materials are
free-form names from your gate map, Spoolman or NFC tags, so each is reduced
to a **material family**: the leading name, ignoring case, up to the first
space, `-`, `+`, `_` or `/`.

| Material name | Family |
|---|---|
| `PLA`, `PLA Silk`, `PLA-CF`, `PLA+`, `pla basic` | `PLA` |
| `PETG`, `PETG-CF` | `PETG` |
| `ABS`, `ABS-GF` | `ABS` |
| empty or `unknown` | none |

The extra purge is added when the families are different. A change between
a known and an unknown material also counts, because Happy Hare can't tell
whether the old material has been flushed out. A change between two unknown
materials doesn't, so leaving every material unset never adds the extra.
Name your materials consistently (`MMU_GATE_MAP GATE=n MATERIAL=PLA`,
Spoolman or NFC tags) for this to work.

#### Worked examples

With `purge_material_change_volume: 150`:

| Toolchange | Color volume | Material extra | Why |
|---|---|---|---|
| black PLA → white PLA | from the matrix | `0` | Same family |
| black ABS → black PLA | almost `0` | `150` | Different families |
| red PETG → blue PLA | from the matrix | `150` | Different families, added to the color volume |
| red PLA → blue PLA Silk | from the matrix | `0` | `PLA Silk` is in the `PLA` family |
| unknown → PLA (or PLA → unknown) | from the matrix | `150` | Only one material is known |
| unknown → unknown | from the matrix | `0` | Neither material is known |

The debug breakdown in `mmu.log` shows each part. For black ABS to black PLA,
with 12mm of residual filament:

```{.text .console-output}
Suggested purge volume of 178.9mm³ calculated from:
- toolhead_residual_filament: 5.0mm
- filament_cut_fragment (previous cut): 7.0mm
- slicer purge volume for toolchange T0 > T1: 0.0mm³
- material change: 150.0mm³
```

The length and volume are converted using the `filament_diameter` of your
`[extruder]`.

Both built-in purge macros purge `toolchange_purge_volume`, so they include
the extra: `_MMU_PURGE` and [Blobifier](Macro-Blobifier.md) each convert it
to a length and add their own `purge_length_addition`. An explicit Blobifier
`PURGE_LENGTH=` replaces it. A custom purge macro should read
`toolchange_purge_volume`, or add `toolchange_material_purge_volume` if it
works from the matrix itself.

### Minimum purge volume

Some loads need almost no purge by the numbers but still need a primed
nozzle: a change between two filaments of the same color and material, or an
[EndlessSpool](Feature-Endless-Spool-Runout.md) switch to an identical spool
after a runout. The purge matrix gives `0` for these.

`purge_change_min_volume` (in `mmu.cfg`, or **Minimum purge
volume** in the menuconfig **Purging** menu) is the smallest volume, in mm³,
Happy Hare suggests after any load. If the color volume, material extra and
residual add up to less, `toolchange_purge_volume` is raised to it. It
defaults to `0` (off):

```ini
purge_change_min_volume: 100
```

| Toolchange | Color volume | Material extra | Suggested purge |
|---|---|---|---|
| black PLA → black PLA (or EndlessSpool to an identical spool) | `0` | `0` | `100` (the minimum) |
| black ABS → black PLA | `0` | `150` | `150` + residual |
| red PLA → blue PLA | `230` | `0` | `230` + residual |

With `purge_material_change_volume: 150`, the minimum only changes the first
row. When the minimum is used, the `mmu.log` breakdown ends with
`- raised to minimum purge: 100.0mm³`.

`_MMU_PURGE`, Blobifier and custom macros reading `toolchange_purge_volume`
get the minimum automatically. [Blobifier](Macro-Blobifier.md) also has its
own `purge_length_minimum` (in mm), the smallest blob it will make, and
raises any shorter purge to it, including an explicit `PURGE_LENGTH=`. The
current value is available to macros as `printer.mmu.purge_change_min_volume`.

### Purging without a wipe tower

A dedicated purge system (like [Purge: Blobifier](Macro-Blobifier.md))
lets you disable the slicer's wipe tower entirely - it still needs a purge
volume matrix to work from, which can come from any of: Happy Hare's own
[g-code preprocessing](Feature-Gcode-Preprocessing.md) of the slicer's
matrix, `MMU_SLICER_TOOL_MAP PURGE_VOLUMES=...` directly, or
`MMU_CALC_PURGE_VOLUMES` above. All three end up in
`printer.mmu.slicer_tool_map.purge_volumes` for your macros to read:

!!! tip
    Getting the matrix out of the slicer in the first place is a two-step
    dance: **enable wipe tower** first to unlock the purge-volume matrix
    editor and configure it, *then* disable **enable wipe tower** again
    once you're happy with the values - the slicer still writes the
    configured matrix into the g-code even with the tower itself off. Leave
    it disabled from the start and there's no matrix to edit at all.

```text
MMU_SLICER_TOOL_MAP PURGE_VOLUMES=70                                    # One value for every transition
MMU_SLICER_TOOL_MAP PURGE_VOLUMES=70,70,70,70,70,70,70,70,70            # N values - one per tool's "to" column
MMU_SLICER_TOOL_MAP PURGE_VOLUMES=70,70,70,...                         # NxN (or 2xN, see Command Reference) - full matrix
```

A flat `PURGE_VOLUMES=70` fills every transition with the same value:

```{.text .console-command}
MMU_SLICER_TOOL_MAP PURGE_MAP=1
```

```{.text .console-output}
Purge Volume Map:
To -> T0   T1   T2   T3   T4   T5   T6   T7   T8
T0    -   140  140  140  140  140  140  140  140
T1   140   -   140  140  140  140  140  140  140
T2   140  140   -   140  140  140  140  140  140
T3   140  140  140   -   140  140  140  140  140
T4   140  140  140  140   -   140  140  140  140
T5   140  140  140  140  140   -   140  140  140
T6   140  140  140  140  140  140   -   140  140
T7   140  140  140  140  140  140  140   -   140
T8   140  140  140  140  140  140  140  140   -
```

(A single input value of `70` still shows as `140` per cell above - the
displayed total is the sum of both tools' contribution to that transition,
consistent with how the manual per-tool unload/load volumes combine.)

!!! note
    If your slicer is set up with fewer tools than your MMU has gates,
    `NUM_SLICER_TOOLS=` trims the displayed matrix to match. Tool numbering
    is always zero-based (`T0` first) to match the g-code itself, regardless
    of what a slicer's own UI happens to label its first tool.

### Custom purge macro interface

Define a uniquely named `[gcode_macro MY_PURGE]` in a user-owned file included
by Klipper and select `purge_macro: MY_PURGE` in `mmu.cfg`. Set
`force_purge_standalone: 1` and disable the slicer's wipe tower to use it
during prints. Provide a purge matrix as described above.

Happy Hare calls the macro after loading and before the post-load sequence.
It ensures safe extrusion temperature, applies `sync_purge` and the configured
extruder current, and disables pressure advance for the call. A purge macro
must complete its extrusion and cleaning before returning. Errors propagate
to Happy Hare's normal error handling; do not hide a failed purge.

| Interface | Contract |
|---|---|
| `printer.mmu.toolchange_purge_volume` | Suggested total **mm³**, including the matrix contribution, material extra, residual filament, cut fragment and minimum. Prefer this to recalculating the total. |
| `printer.mmu.slicer_tool_map.purge_volumes` | Raw matrix for macros that intentionally calculate their own purge. This alone is not the complete suggested volume. |
| `printer.mmu.toolchange_material_purge_volume` | Material-change contribution in mm³; already included in `toolchange_purge_volume`. Do not add it twice. |
| `printer.mmu.purge_change_min_volume` | Minimum in mm³ for macros that calculate their own total. |
| `EXTRUDER_ONLY` | Optional argument, default `0`; Happy Hare passes `EXTRUDER_ONLY=1` for an extruder-only purge. Avoid MMU-dependent moves in that mode. |
| Return value | None. There is no required output variable; successful completion ends the purge step. |

To build a purge sequence, start from the supplied `_MMU_PURGE` macro:

1. Read `toolchange_purge_volume`. Convert volume to filament length with
   `length = volume / (pi * (filament_diameter / 2) ** 2)` using the active
   extruder's configured filament diameter. For 1.75mm filament, 100mm³ is
   about 41.6mm of filament, not 100mm.
2. Park over your collection system, or rely on a calibrated sequence park.
   `_MMU_PURGE` itself does not move XY.
3. Use relative extrusion at 100% extrusion multiplier, and restore the
   caller's extrusion mode and multiplier afterward. Respect the extruder's
   speed and extrusion-distance limits; split long purges into short moves.
4. Recover `printer['gcode_macro _MMU_PARK'].retracted_length` before purging
   and retract that amount afterward, using the sequence retract/unretract
   speeds. Leave the expected retraction intact for Happy Hare's resume.
5. Finish wiping or cleaning and restore any modes, fan settings or temperature
   changes your macro owns. Coordinate XY/Z moves with the parking sequence.

This minimal wrapper reuses the reference macro's volume conversion,
segmented extrusion and retraction handling. Configure a bucket park before
using it; replace or extend the call for your own hardware:

```ini
[gcode_macro MY_PURGE]
gcode:
    _MMU_PURGE EXTRUDER_ONLY={params.EXTRUDER_ONLY|default(0)|int}
```

## Commands

- [`MMU_TEST_PURGE LAST_TOOL=0 NEXT_TOOL=3`](Reference-Commands.md#mmu_test_purge): test the configured purge for a specific transition.
- [`MMU_CALC_PURGE_VOLUMES`](Reference-Commands.md#mmu_calc_purge_volumes): calculate a color-based matrix.
- [`MMU_SLICER_TOOL_MAP PURGE_MAP=1`](Reference-Commands.md#mmu_slicer_tool_map): inspect the matrix.
- [`MMU_TEST_CONFIG`](Reference-Commands.md#mmu_test_config): adjust supported settings for the session.

## Printer variables exposed

The custom macro interface above lists the volume inputs. `printer.mmu.slicer_purge`
is the numeric purge volume supplied through `MMU_CHANGE_TOOL SLICER_PURGE=`,
in mm³, or `-1` when that argument is omitted. It is not a flag indicating
who controls purging; do not use its truth value to decide whether to purge.
`printer.mmu.action` reports `Purging` while a standalone purge runs. See [Printer Variables: extruder / filament
remaining](Reference-Printer-Variables.md#extruder-filament-remaining) for
residual filament and cut-fragment tracking.

## Tuning

1. Calibrate the toolhead and, if fitted, cutter geometry.
2. Select and configure a purge macro, including its safe park or tray position.
3. Supply a purge matrix and inspect it with `MMU_SLICER_TOOL_MAP PURGE_MAP=1`.
4. Test representative light-to-dark, dark-to-light and material transitions
   with `MMU_TEST_PURGE`, then verify them in a short print.
5. Adjust the matrix, material extra and minimum before fine-tuning the load
   distance below. Keep successful session changes in your configuration.

### Toolhead calibration and `toolhead_ooze_reduction`

Correct purge volumes still assume the toolhead's own geometry
(`toolhead_extruder_to_nozzle`, `toolhead_sensor_to_nozzle`,
`toolhead_residual_filament` - all in `mmu.cfg`'s toolhead settings) is
calibrated accurately. `toolhead_residual_filament` in particular - how
much filament is naturally left behind in the extruder after ejection - is
often bigger than expected (2-3mm on a low-flow extruder, 12-15mm on a
high-flow one), and is worth calibrating properly before reaching for the
setting below as a band-aid.

Tune `toolhead_ooze_reduction` only after completing the
[toolhead calibration procedure](Blobbing-and-Stringing.md#calibrating-the-toolhead).
It adjusts the loading distance in millimeters of filament:

- Start at `0`, with no additional reduction.
- A positive value shortens the load: `1` loads 1mm less filament.
- A negative value lengthens the load: `-1` loads 1mm more filament.

Use a real print with repeated toolchanges to judge the result:

1. Start with `toolhead_ooze_reduction=0` and inspect the wipe tower just
   after each load.
2. If a blob appears, increase the value slightly to load less filament.
   If a gap appears before extrusion resumes, decrease it to load more.
3. Adjust in small steps and compare several toolchanges before adjusting
   again. You can change the value during the print without restarting:

    ```text
    MMU_TEST_CONFIG toolhead_ooze_reduction=1
    ```

4. Keep the adjustment small, typically only a few millimeters. A slightly
   negative value is possible; a large correction in either direction is
   a reason to recheck the toolhead dimensions, residual filament and,
   with a cutter, blade position and retraction length.
5. Copy the final value into `mmu.cfg` to keep it after a restart.

<p align="center">
  <img src="Feature-Tip-Forming-Purging/toolhead_ooze_reduction.png" alt="A purge tower with blobs/gaps at different toolhead_ooze_reduction values from -3 to 8mm, with +1mm marked as correct" width="60%">
</p>

This adjustment controls filament loading. Tune travel stringing separately
with [toolchange retraction and Z-hop](Blobbing-and-Stringing.md#toolchange-retraction-and-z-hop)
after the load is correct.

## Troubleshooting

- **The purge runs twice:** use one purge owner. Disable the slicer wipe tower when forcing standalone purge, and remove duplicate calls from sequence extensions.
- **No purge occurs:** check `purge_macro`, that its config file is included, and `force_purge_standalone` for in-print use.
- **Blobs after loading:** increase `toolhead_ooze_reduction` slightly to load less filament; first verify residual filament and toolhead geometry.
- **Gaps after loading:** decrease `toolhead_ooze_reduction` to load more filament.
- **Too much waste:** review the full transition matrix instead of using one large value everywhere. Check for duplicate material or residual additions in custom macros.
- **Same-color material changes remain contaminated:** set material names consistently and tune `purge_material_change_volume`.

## See also

- [Feature: Tip Forming](Feature-Tip-Forming.md)
- [Purge: Simple](Macro-Purge.md)
- [Purge: Blobifier](Macro-Blobifier.md)
- [Slicer Setup](Slicer-Setup.md)
- [Feature: G-code Preprocessing](Feature-Gcode-Preprocessing.md)
- [Feature: Gate/TTG Maps](Feature-Gate-TTG-Maps.md)
- [Toolchange Movement](Toolchange-Movement.md)

---
