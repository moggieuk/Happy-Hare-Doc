# Tip Shaping: MMU Cutting

## What it does

<p align="center">
  <img src="Macro-Servo-Cutter/erec-logo.jpg" alt="EREC filament cutter" width="45%">
</p>

Tunes a servo-actuated cutter mounted **at the MMU** end of the bowden -
originally the EREC design, but this covers any similar servo-actuated
cutter at the MMU end of the bowden. Additive to tip forming rather than a
replacement for it: a decent tip still needs to exist going into the cut.
Enable **Have servo cutter at MMU?** under menuconfig's **Tip Forming /
Cutting** screen, wire the servo pin, and tune it below. You'll still need
the physical build/wiring instructions from [EREC's own project
page](https://github.com/kevinakasam/ERCF_Filament_Cutter). See [Feature:
Tip Forming](Feature-Tip-Forming.md#servo-cutter-mmu-mounted)
for how it fits alongside whichever tip-forming method is active.

## Where it's applied

`SERVO_CUTTER_ACTION`, defined in `mmu_servo_cutter.cfg`, is a post-unload
macro, not a `form_tip_macro`. After the filament parks in the gate, it opens
the cutter, homes the filament at the gate and feeds the tip past the blade, cuts it, pulls the filament away from
the blade, then parks it in the gate again. It fires a `filament_cut` event
([Feature: Statistics & Consumption Counters](Feature-Statistics-Counters.md#consumption-counters)
can count these). Unlike most of the macros on this site, enabling the
capability in menuconfig does **not** wire this one up automatically - the
Kconfig prompt's own help text says as much ("after enabling this be sure to
edit Macro variables"). Add it as a
[post-unload extension hook](Macro-Sequence.md) in `_MMU_SEQUENCE_VARS` in
`mmu_macro_vars.cfg`:

```ini
variable_user_post_unload_extension : 'SERVO_CUTTER_ACTION'
```

## Configuration

### Enabling the MMU cutter

Open menuconfig's **Tip Forming / Cutting --->** screen and enable **Have
servo cutter at MMU?**, then enter the fully qualified **Cutting servo
pin**. This enables the MMU cutter's configuration and generates its servo
hardware section. Set its pulse widths and **Cutting servo h/w max angle**
to match the servo. The optional startup-angle setting moves it to a chosen
position when Klipper starts; leave it disabled if no startup move is wanted.

<p align="center">
  <img src="Macro-Servo-Cutter/tip-shaping.png" alt="menuconfig Tip Forming and Cutting screen with the MMU-mounted servo cutter enabled" width="85%">
</p>

This switch does not change **Happy Hare tip forming/cutting method**. The
MMU cutter runs after unload, so keep whichever method prepares the tip
before unloading - normally **Tip forming using filament movement**, or
**Tip cutting using toolhead cutter** when that separate capability is
fitted. The screenshot shows filament-movement forming selected.

The **Happy Hare controlled in-print tip forming/cutting** and **Extruder
tip forming current** fields apply to that selected preparation method, not
to the MMU cutter's post-unload action. Enabling the hardware also does not
attach the action hook automatically; configure
`variable_user_post_unload_extension` as described above.

### Animation

This example starts with the same toolchange and macro retractions as the
cutter-inside-extruder animation, without a blade in the toolhead. The
cone and fine hair stay on the tip as it unloads to the MMU. It then follows the servo-cutter
macro using a 35mm blade position, 10mm cut length and one cut attempt. The
illustrative gate parking position is -13mm from the gate homing endstop. The
cutter opens to move the Bowden aside, then homes the filament at that endstop
before positioning the tip at 35 + 10 = 45mm toward the toolhead. Closing cuts the 10mm tip, plus the schematic formed nose, and realigns the
Bowden with the MMU. The servo stays closed during the subsequent 1mm rip
retract to separate the remaining filament from the blade. Gate parking follows
your configured unload method. Movement is slowed for visibility; the falling
offcut and servo linkage are illustrative. After the old tip is
discarded, the animation continues with the next filament loading and purging.

<div data-hh-animation="servo-cutter">
  <p>After unloading to the MMU, open the cutter, home at the gate, feed the old tip past the blade,
  close the cutter and then retract 1mm. Record the cut, restore the start-of-Bowden
  filament state, park in the gate again and wait for motion to finish.</p>
</div>

### Macro variables

<p align="center">
  <img src="Macro-Servo-Cutter/servo-cutter.png" alt="menuconfig: Servo cutter at MMU (_MMU_SERVO_CUTTER) screen, showing servo angles/timing and blade position and cut length settings" width="85%">
</p>

`_MMU_SERVO_CUTTER_VARS` in `mmu_macro_vars.cfg`, reachable from
menuconfig's **Macro Variables → Servo cutter at MMU
(\_MMU_SERVO_CUTTER)** screen shown above, once **Have servo cutter at
MMU?** is enabled under **Tip Forming / Cutting**. Full variable table:
[Macro Variables: Servo cutter,
MMU-mounted](Reference-Macro-Vars.md#servo-cutter-mmu-mounted-_mmu_servo_cutter_vars).

`blade_pos` is the blade position relative to the **gate homing endstop**,
positive toward the toolhead. Its default is `35`mm; measure it for your
cutter rather than assuming the default fits. The macro homes first, then
positions the filament at `blade_pos + cut_length`.

When migrating an existing `feed_length` setting, convert its parking-based
distance using `blade_pos = feed_length + gate_parking_distance`. For example,
`feed_length = 48`mm and `gate_parking_distance = -13`mm give `blade_pos = 35`mm.

## See also

- [Feature: Tip Forming](Feature-Tip-Forming.md#servo-cutter-mmu-mounted) -
  how this fits alongside tip forming/cutting
- [Macro Variables: Servo cutter, MMU-mounted](Reference-Macro-Vars.md#servo-cutter-mmu-mounted-_mmu_servo_cutter_vars) -
  every `_MMU_SERVO_CUTTER_VARS` setting in full
- [Macro: Sequence](Macro-Sequence.md) - the `post_unload_extension` mechanism
  this macro runs through

---
