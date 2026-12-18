# Purge: Blobifier

## What it does

<p align="center">
  <img src="Macro-Blobifier/blobifier.jpg" alt="Blobifier purge system" width="45%">
</p>

Tunes Blobifier, a standalone purge system that replaces the slicer's wipe
tower with a purge tray and collection bucket. It is configured through
menuconfig's **Purging** screen (**Have Blobifier?**). Start with
[Feature: Purging](Feature-Purging.md) for purge ownership, volume calculation
and the [custom macro interface](Feature-Purging.md#custom-purge-macro-interface). Physical build
instructions are at [Blobifier's own project
page](https://github.com/Dendrowen/Blobifier).

## Where it's applied

Defined in `blobifier.cfg`, active once `purge_macro: BLOBIFIER` in
`mmu.cfg` (select **Blobifier** as the standalone purging option under
menuconfig's **Purging** screen - the tray actuator type, servo or stepper,
is also chosen there, not on the Macro Variables screen below). Three
extension points fire around the purge itself, distinct from - and not
listed on - [Macro Customization](Macro-Customization.md)'s general table,
since they're scoped to Blobifier's own sequence rather than Happy Hare's
load/unload cycle: `user_pre_blobifier_extension` (at the very start, after
state is saved), `user_post_purge_extension` (after purging and cleaning,
before Z is restored), and `user_post_blobifier_extension` (after Z is
restored). All three exist specifically for a gantry-mounted brush/nozzle
leak-stop setup that needs its own parking logic around the sequence; leave
them blank for the default bed-mounted brush.

!!! tip
    Configure nozzle parking through [Macro: Sequence](Macro-Sequence.md).
    This coordinates the tray position with the rest of the toolchange.

Connect `BLOBIFIER` through `purge_macro` only. Remove any older post-load
invocation when selecting this hook, so each load purges once.

Set these three hooks and `clean_macro` under **Macro Variables → Blobifier →
Hooks and Extensions**. Enter macro names or G-code without surrounding quotes.
The default cleaning macro is `BLOBIFIER_CLEAN`; leave it blank to skip cleaning.

## Configuration

### Enabling Blobifier

Open menuconfig's **Purging --->** screen and enable **Have Blobifier?**.
This expands the screen with the bucket-presence input and the tray actuator
settings. Then open **Happy Hare purging method** and choose
**Blobifier**. Check this choice explicitly when adding Blobifier to an
existing configuration: menuconfig can retain the previous **Simple purge
into bucket** selection.

<p align="center">
  <img src="Macro-Blobifier/purging-servo.png" alt="menuconfig Purging screen with Blobifier enabled, Blobifier selected for standalone purging, and the servo tray fields visible" width="80%">
</p>

The fields in this screen configure the hardware generated in `mmu.cfg`:

| Setting | Purpose |
|---|---|
| **Blobifier bucket switch pin** | Input for the bucket-presence switch. Enter the fully qualified MCU pin and retain the `^` pull-up prefix. Removing the bucket clears Blobifier's stored blob count. |
| **Blobifier tray actuator** | Select **Servo** for the servo-driven tray or **Stepper (manual_stepper)** for the stepper-driven tray. This also sets the actuator type used by the Blobifier macros. |
| **Blobifier servo pin** and pulse widths | Generated as `[mmu_servo blobifier]`. The default pulse widths are starting points; tune the minimum for fully out and the maximum for fully in without servo buzz. |
| **Servo h/w max angle** and startup angle | Match the servo's angular range to its pulse widths. Optionally set a position to apply at Klipper startup. |
| **Happy Hare purging method** | Choose **Blobifier**. **Simple purge into bucket** runs the much simpler `_MMU_PURGE` macro and does not activate Blobifier. |
| **Happy Hare controlled in-print purge** | Leave enabled to use Blobifier during prints, and turn off the slicer's wipe tower. |

Selecting **Stepper (manual_stepper)** replaces the servo fields with the
step, direction, enable and endstop pins, TMC driver selection and connection
settings, motor current, rotation distance, microsteps, gear ratio and motion limits:

<p align="center">
  <img src="Macro-Blobifier/purging-stepper.png" alt="menuconfig Purging screen with Blobifier enabled and the stepper tray pin and current fields visible" width="80%">
</p>

**Stepper TMC chip/bus** defaults to **TMC2209 / UART**. Select the fitted
driver here; menuconfig exposes the corresponding UART or SPI connection
settings and generates its driver section. The stepper endstop commonly needs
the `^!` pull-up and inversion modifiers shown in the prompt's help.

The bucket switch above detects whether the collection bucket is fitted. It
is separate from the bucket-capacity and shaker settings on the Macro
Variables screen below: `max_blobs`, `enable_shaker`, `shaker_pos_x`,
`bucket_shakes`, `shake_accel`, `bucket_shake_frequency` and
`shaker_arm_z`.

### Macro variables

<p align="center">
  <img src="Macro-Blobifier/blobifier.png" alt="menuconfig: Blobifier (_BLOBIFIER) screen, showing purge speed/temperature, toolhead offsets, tray positions, blob tuning, purge length tuning, bucket, and retraction settings" width="75%">
</p>

`_BLOBIFIER_VARS` in `mmu_macro_vars.cfg`, reachable from menuconfig's
**Macro Variables → Blobifier (\_BLOBIFIER)** screen shown above, once
Blobifier is enabled. The full variable table, organized the same way
as the shipped file's own sections, is on [Macro Variables:
Blobifier](Reference-Macro-Vars.md#blobifier-_blobifier_vars) - not repeated here.
Three settings are explicitly flagged **must calibrate** rather than
tune-to-taste: `toolhead_x`/`toolhead_y` (nozzle-to-toolhead-edge offsets)
and `tray_top` (the tray's real Z height) - the shipped defaults are a
specific build's measurements, not a sensible starting point for yours.

!!! warning "Skew correction"
    Blobifier's purge row and brush sit at the back edge of the machine
    (Y max less `y_offset` / `brush_y_offset`), and the shaker at the X
    minimum side (`shaker_pos_x`). With Klipper `[skew_correction]` loaded,
    these positions can end up beyond the axis limits as Z increases. Happy
    Hare pulls those moves just inside the limit automatically and warns once
    per print, but the nozzle then isn't exactly where you calibrated it. Use
    `MMU_CHECK_POSITION` with your skew profile to see how far inside the edge
    the positions need to be, and adjust `y_offset`, `brush_y_offset` or
    `shaker_pos_x` to match. The former `skew_correction` variable has been
    removed. If you used it for extra clearance, add that amount to these
    offsets instead. See [Skew & Build Envelope](Skew-Build-Envelope.md).

### Purge amount

Blobifier purges the [volume Happy Hare calculates](Feature-Purging.md#purge-volumes)
for the toolchange: the purge matrix value, any material-change extra, and
the residual filament and cut fragment left in the toolhead. Tune it with
your slicer's purge volumes and the `purge_volume_multiplier`,
`purge_material_change_volume` and `purge_change_min_volume`
[parameters](Reference-Parameters.md#purging), not in Blobifier itself.

Blobifier adds `purge_length_addition` to that length and raises anything
shorter than `purge_length_minimum`, the smallest blob it makes. Run directly
as `BLOBIFIER`, outside a load or toolchange, Happy Hare's suggested volume is
zero, so it purges the larger of `purge_length_addition` and
`purge_length_minimum`. With the default addition of `0`, that is the minimum;
with a 60mm addition and 30mm minimum, it purges 60mm.
`BLOBIFIER PURGE_LENGTH=50` overrides the calculated length and addition,
but is still raised to `purge_length_minimum` if necessary.
[`MMU_TEST_PURGE`](Reference-Commands.md#mmu_test_purge) purges what a real
toolchange would. The console reports the length and volume in the same form
as `_MMU_PURGE`, for example `BLOBIFIER: Purging 83.2mm of filament (200.0mm³)`,
then `BLOBIFIER: Purged ...` once the blobs are done. The first line also notes
a `purge_length_addition`, an explicit `PURGE_LENGTH`, or a purge raised to
`purge_length_minimum`.

### Parking, temperature and synchronization

`BLOBIFIER_PARK` requires XYZ homing. It requires completed quad gantry leveling
only when `[quad_gantry_level]` is configured. When the tray is marked unsafe,
`force_safe_descend_height_until` still permits descent to `tray_top` while the
recorded print height is below that threshold. At or above it, the unsafe-tray
guard prevents descent; `0` disables this override for nonnegative print heights.
Check physical clearance before relying on the low-height override.

If Blobifier raises the nozzle temperature for a purge, it restores the previous
target afterward unless another macro changed that target during purging. This
restoration does not itself wait for cooldown. Blobifier does not adjust buffer
tension between blobs; with a sync-feedback buffer, Happy Hare adjusts tension
after loading (`toolhead_post_load_tension_adjust`).

When approaching the brush, after wiping and after the tray retracts, the
nozzle moves to `brush_clearance_x` mm left of `brush_start` (never below
X=30) to stay clear of the tray and any Filametrix cutter pin. The default of
20 mm suits the standard build; change it if your brush, tray or cutter needs
a different gap.

## See also

- [Feature: Purging](Feature-Purging.md) - the
  `purge_macro` setting that activates Blobifier as an alternative to
  `_MMU_PURGE`
- [Macro Variables: Blobifier](Reference-Macro-Vars.md#blobifier-_blobifier_vars) -
  every `_BLOBIFIER_VARS` setting in full
- [Toolchange Movement](Toolchange-Movement.md#tip-cutting-options) - a
  worked example combining Blobifier with a fully custom park/purge, no
  wipe tower
- [Purge: Simple](Macro-Purge.md) - the simpler built-in alternative
- [Skew & Build Envelope](Skew-Build-Envelope.md) - keeping edge positions in
  range with skew correction, and checking them with `MMU_CHECK_POSITION`

---
