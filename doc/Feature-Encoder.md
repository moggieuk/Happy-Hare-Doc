# Feature: Encoder

## Concept

An encoder measures filament movement directly, as a small wheel or optical
sensor turned by the filament passing through it. It has no direction
sense - the position it reports only ever counts up, regardless of whether
filament is moving into or out of the MMU - so Happy Hare always reads it as
a distance traveled, not a direction.

That one measurement gets reused in several unrelated places once an encoder
is fitted:

- **A virtual filament-presence switch.** Movement on the encoder counts as
  "filament present", with no separate switch needed - it can stand in for a
  gate or extruder endstop anywhere Happy Hare asks for one (`encoder` is a
  valid choice for both `gate_homing_endstop` and `extruder_homing_endstop`
  in `mmu_parameters.cfg`).
- **Bowden move verification.** The distance the encoder measures during a
  bowden load/unload can be compared against the commanded distance, and
  optionally used to auto-correct a short move.
- **[FlowGuard](Feature-FlowGuard.md).** Encoder movement (or lack of it)
  feeds FlowGuard's clog/tangle/runout detection and its live flow-rate
  percentage - covered briefly under [Parameter Setup](#parameter-setup)
  below, with the deeper tuning left to FlowGuard's own page.
- **Manual position tracking**, via the [`MMU_ENCODER`](#commands) command.

A calibrated resolution (mm of filament per sensor pulse) is what makes the
distance reading accurate - the value set during hardware setup below is
only ever a starting point, replaced once [`MMU_CALIBRATE_ENCODER`](#tuning)
has run.

Most setups use a digital encoder. The separate [Analog encoders](#analog-encoders)
section covers sensors connected to an ADC input and their different limits.

Most designs also have one encoder that every gate's filament passes. A design
with a sensor in every lane can instead have [an encoder per gate](#per-gate-encoders).

## Hardware Setup

Examples below use the default unit name `unit0`. Substitute your configured
[Klipper object name](Installation.md#naming-an-mmu-unit) in unit-specific
sections, object references and pin prefixes.

Enable this in menuconfig with **Has encoder?** under **_Encoder**, which
opens an **Encoder config** menu:

| Setting | Purpose |
|---|---|
| `Encoder name` | Klipper object name for this encoder - defaults to the unit name |
| `Use shared encoder?` | Reference an existing encoder instead of defining a new one; available for single-unit and multi-unit installations |
| `Shared encoder object name` | Name of the existing `[mmu_encoder NAME]` object, which must measure this unit's filament |
| `Per-gate encoders?` | Each gate has its own encoder; replaces the name, type and pin below with a menu per gate. See [Per-gate encoders](#per-gate-encoders) |
| `Type` | Selects a starting resolution: Binky 8/10/12-vane wheel, TCRT5000 (the sensor fitted to ERCF v1.1), Other digital encoder, or [Analog encoder](#analog-encoders) |
| `Uncalibrated encoder resolution` | The starting mm-per-pulse value, filled in from `Type` above |
| `Gate endstop to encoder distance` | How far the encoder sits past the gate endstop, if both are fitted (see [Parameter Setup](#parameter-setup)) |
| `Encoder pin` | The single digital input pin the encoder is wired to |
| `Register as virtual switch sensor` | Whether the encoder also shows up as a filament switch sensor in Mainsail/Fluidd - it's always usable as an endstop either way, this only controls UI visibility |

The `Type` choice's starting resolutions:

| Type | Starting resolution (mm/pulse) |
|---|---|
| TCRT5000 | `0.7059` |
| Binky 12-vane | `0.979` |
| Binky 10-vane | `1.175` |
| Binky 8-vane | `1.469` |
| Other digital encoder | `1.0` |

With sharing disabled, this produces one `[mmu_encoder <encoder_name>]` section
in `mmu_hardware.cfg`. The encoder name defaults to the unit name but can be
changed independently:

```ini
[mmu_encoder unit0]
encoder_pin        : ^unit0:PA3
encoder_resolution : 0.979          # Starter value - OVERRIDDEN by calibration
desired_headroom   : 5.0            # FlowGuard: clog/runout headroom to maintain
average_samples    : 4              # FlowGuard: damping of automatic headroom adjustment
flowrate_samples   : 20             # How many extruder "movements" to average flow rate over
register_as_sensor : 1              # Make visible as filament switch sensor
no_movement_samples: 10             # Consecutive no-movement samples before the virtual sensor un-triggers
```

`encoder_pin` shouldn't need an inverted (`!`) modifier either way, but often
needs a pull-up (`^`) to read cleanly. If a second unit shares this encoder
(**Use shared encoder?** above), it has no `[mmu_encoder]` section of
its own: its `[mmu_unit]` references the existing encoder by object name.
The name can identify another unit's encoder or one defined in your own
configuration. Sharing does not create the referenced object.

## Parameter Setup

One setting is exposed in `mmu_parameters.cfg` only when an encoder is
fitted:

```ini
gate_endstop_to_encoder : 10   # Distance between gate endstop and encoder (+ve if encoder is after the endstop)
```

This only matters when a gate also has its own endstop switch - it tells
Happy Hare how much of a homing move happens *before* the encoder can see it,
so measured movement isn't short by that fixed amount. It defaults to `10`
when a gate exit endstop is also fitted, `0` otherwise.

A handful of advanced, non-menuconfig settings round out what the encoder
enables for bowden moves - safe to leave at their defaults:

```ini
encoder_move_validation           : 1    # Use the encoder to sanity-check every movement (0 = faster, less safe)
bowden_pre_unload_test            : 1    # Verify filament is clear of the extruder before the fast unload pull
bowden_pre_unload_error_tolerance : 50   # % mismatch allowed by that check (100 = disabled)
bowden_move_error_tolerance       : 60   # % mismatch allowed for the bowden move itself (100 = disabled)
bowden_apply_correction           : 0    # 1 = trust the encoder and auto-correct a short bowden move
bowden_allowable_encoder_delta    : 20.0 # mm of mismatch bowden_apply_correction will try to close
```

`bowden_apply_correction` isn't recommended above roughly 350mm/s of load
speed - correction moves need a reliable reading, and a fast-moving encoder
is a noisier one.

### Stopping a snagged bowden move

The fast bowden move is one long gear move, and the encoder is only compared
with it once the move has finished. If the filament snags part way, the gear
keeps turning for the rest of the bowden and can grind a notch in it.

`bowden_move_chunk` splits that move into equal chunks and checks the encoder
after each one. Set it with **Bowden move chunk** under **_Encoder** in
menuconfig, or in `mmu_parameters.cfg`:

```ini
bowden_move_chunk : 100   # mm, 0 = off (default), otherwise 50 or more
```

A chunk that measures short by `bowden_move_error_tolerance` stops the load or
unload with an error, so the grinding is limited to about one chunk. It needs
`encoder_move_validation: 1`.

- **Chunk length:** the value is a minimum. The move is divided evenly, so
  each chunk is between this length and twice it, and a move shorter than two
  chunks is made in one go. On a unit with an eSpooler a chunk is never shorter
  than `espooler_min_distance`.
- **Speed:** every chunk runs at the normal bowden speed but stops for the
  encoder reading, so shorter chunks make the load and unload slower. Longer
  chunks grind more filament before the error.
- **Near the gate:** chunks that overlap `gate_endstop_to_encoder` are not
  checked, because the encoder can't see the filament there. At least one
  chunk at the gate end is always left unchecked, so a snag there is caught
  one chunk later on a load.
- **Not covered:** homing moves and bowden calibration are not chunked.

FlowGuard's encoder-based clog/tangle/runout detection is switched on
separately, in the owning unit's `flowguard_encoder_mode` (`0`=off,
`1`=fixed detection length, `2`=automatic) and `flowguard_encoder_max_motion`
settings - the encoder just supplies the movement signal FlowGuard acts on.
[Feature: FlowGuard](Feature-FlowGuard.md) covers tuning that in depth; this
page stops at the console output in [Commands](#commands) below.

!!! tip
    Settings in `[mmu_unit_parameters ...]` can be changed live with
    `MMU_TEST_CONFIG <var>=<value>`. Encoder hardware settings in
    `[mmu_encoder ...]` require a Klipper restart.

## Commands

Full parameter reference: [`MMU_ENCODER`](Reference-Commands.md#mmu_encoder).

```text
MMU_ENCODER          # Report current encoder position and FlowGuard status
MMU_ENCODER POS=0    # Reset the encoder position counter to (approximately) zero
MMU_ENCODER POS=100  # Set the encoder as close as possible to position 100mm
```

On a unit with [per-gate encoders](#per-gate-encoders), `GATE=` or `ENCODER=`
addresses an encoder other than the selected gate's:

```text
MMU_ENCODER GATE=2                        # Report gate 2's encoder
MMU_ENCODER ENCODER=unit0_encoder3 POS=0  # Reset the named encoder
```

```{.text .console-command}
MMU_ENCODER
```

```{.text .console-output}
Encoder unit0 position: 743.5
FlowGuard/Runout: Active
- Detection mode: Automatic detection length
- Detection length: 10.2mm
- Remaining headroom before trigger: 8.3mm (min: 5.6mm)
- Flowrate: 99%
```

`QUIET=1` reports just the position, dropping the FlowGuard lines. `VALUE=`
is an alias for `POS=`. Because resolution is finite, a requested position is
matched as closely as possible rather than exactly.

## Printer variables exposed

See [`printer.mmu.encoder`](Reference-Printer-Variables.md#encoder) in the printer
variable reference for the full field list (`encoder_pos`, `detection_length`,
`headroom`, `flow_rate`, and friends) - it's only present on a unit that has
one fitted. With [per-gate encoders](#per-gate-encoders) it is the selected
gate's encoder.

### Encoder meter (Mainsail/Fluidd)

<p align="center">
  <img src="Feature-Encoder/encoder-meter.png" alt="Mainsail/Fluidd FlowGuard meter widget for an encoder-equipped unit, with callouts for flow rate, current measurement, detection mode, and the headroom danger zone" width="70%">
</p>

Mainsail and Fluidd render this as a gauge rather than plain numbers: the
blue arc is the live flow-rate reading, the red arc is the "danger zone"
inside the desired headroom, and the mode label (`Auto` above) shows whether
detection length is fixed or self-tuning.

## Tuning

- **Calibrate in order: gear, then encoder, then bowden.** Each step's
  measurement depends on the one before it being accurate, so re-running an
  earlier step (e.g. after swapping a gear) means redoing everything after
  it too.
- **Confirm the wiring before trusting any reading.** Run `MMU_ENCODER`, pull
  a length of filament back and forth through the encoder by hand, and
  re-run `MMU_ENCODER` - the position should have increased (remember, it
  never decreases). If it hasn't moved, double-check `encoder_pin` - most
  encoders need the pull-up (`^`) even if they don't need inversion (`!`).
- **Use fresh filament for [`MMU_CALIBRATE_ENCODER`](Reference-Commands.md#mmu_calibrate_encoder).**
  Grooves worn into a well-used filament strand by the extruder gears can
  throw off the count. Also make sure the selector is properly aligned with
  the gate first - a selector that's off to one side tends to give
  noticeably different counts loading versus unloading.
- **If FlowGuard's automatic mode gives false triggers**, increase
  `desired_headroom` a little first before switching to a fixed
  `flowguard_encoder_max_motion` - a longer bowden tube or fast custom macros
  both eat into headroom faster than the default anticipates.
- **A flow-rate reading that consistently sits below roughly 94%** usually
  means under-extrusion (printing too fast, or too cold) rather than a
  measurement problem - the figure is an average, so don't expect it to be
  instantaneously accurate.

## Troubleshooting

- **Encoder position never changes** - check `encoder_pin` is correct and
  try adding a pull-up (`^`) if one isn't already set; polarity/inversion
  (`!`) is rarely the actual problem.
- **"Encoder resolution ... was not found in mmu_vars.cfg. Probably not
  calibrated"** at startup - run [`MMU_CALIBRATE_ENCODER`](Reference-Commands.md#mmu_calibrate_encoder)
  at least once; until then Happy Hare is running on the menuconfig starter
  value only.
- **Bowden or gate moves report a movement mismatch** - check
  `bowden_move_error_tolerance`/`bowden_pre_unload_error_tolerance` aren't
  set tighter than your hardware's actual slack, and confirm
  `gate_endstop_to_encoder` matches your physical layout if a gate endstop
  is also fitted.
- **Repeated clog/runout triggers that aren't real clogs** - see the Tuning
  notes above on `desired_headroom` and `flowguard_encoder_max_motion`; full
  false-trigger diagnosis is covered on [Feature:
  FlowGuard](Feature-FlowGuard.md#tuning).

## Analog encoders

An analog encoder is an uncommon alternative for a sensor whose voltage rises
and falls as filament moves, such as a Hall sensor beside a magnet wheel.
It uses one ADC input for one encoder. It suits coarse sensors with several
millimeters of filament travel per pulse; use a digital input for a fine
encoder that produces rapid pulses.

### Configuration

In **Encoder config**, select **Type: Analog encoder**, then set **Encoder analog
pin**, **Analog high threshold**, and **Analog low threshold**. The starting
resolution is `5.0` mm per pulse. With sharing disabled, the encoder section in
`mmu_hardware.cfg` looks like this:

```ini
[mmu_encoder unit0]
analog_pin         : unit0:PC1  # Example only: use your board's ADC-capable pin
analog_high        : 0.72
analog_low         : 0.58
encoder_resolution : 5.0        # Starter value; calibrate for your sensor
```

Use `analog_pin` instead of `encoder_pin`; setting both is an error. The digital
pin pull-up and inversion advice above does not apply to this ADC input.
Thresholds are fractions of the ADC's full scale, from `0` to `1`, and
`analog_low` must be below `analog_high`.

After the initial reading establishes a state, a pulse is counted each time
the reading alternates between reaching the high threshold and reaching the
low threshold. The gap between them prevents small fluctuations from adding
pulses. One complete high/low cycle produces two pulses. Turn the wheel slowly
and inspect `analog.value` in the [printer variables](Reference-Printer-Variables.md#analog-encoder-fields)
to choose thresholds that the signal reliably crosses on both sides.
Calibrate with [`MMU_CALIBRATE_ENCODER`](Reference-Commands.md#mmu_calibrate_encoder)
after checking the wiring and thresholds.

A unit sharing another configured unit's analog encoder inherits its analog
capability automatically. If the shared encoder is defined in your own
configuration instead, enable **Shared encoder uses analog input?** so the
installer chooses the appropriate homing and validation defaults.

### Sampling and movement limits

The ADC readings are counted on the host. `analog_report_time` controls the
interval between readings (default `0.02` seconds). On Klipper versions with
batched ADC reports, `analog_batch` controls readings per report (default `8`);
older versions send individual readings. These optional settings belong in the
`[mmu_encoder ...]` section and require a restart to change.

A reading must reach each threshold for a pulse to be seen. The reported
sampling-speed estimate is:

```text
max_speed = calibrated resolution / (2 * analog_report_time)
```

At `5.0` mm per pulse and a `0.02` second interval, that is `125` mm/s. This is
an estimate, not a guarantee for every waveform, and it does not limit motor
speed automatically. Counts can arrive a batch after the movement; with the
default batching, allow roughly `0.18` seconds for reporting. Position and
flow-rate displays can therefore update in larger steps.

For this reason, `encoder_move_validation` defaults to `0`, and menuconfig
avoids encoder homing as a default. Prefer suitable physical endstops. In a
hand-written `[mmu_unit_parameters ...]` section, explicitly choose
`gate_homing_endstop`: leaving it unset would select the built-in `encoder`
default and prevents startup with an analog encoder.

Explicit `encoder_move_validation: 1` or `encoder` choices for
`gate_homing_endstop`, `gate_preload_endstop`, or `extruder_homing_endstop` are
accepted with startup warnings: moves may appear short and homing can stop
late. An omitted or blank preload endstop inherits the gate endstop, including
an explicit encoder opt-in.

FlowGuard and the usual encoder printer variables remain available. Existing
status fields keep their names and types; analog encoders add only the optional
[`analog` dictionary](Reference-Printer-Variables.md#analog-encoder-fields).

## Per-gate encoders

Some designs have an encoder in every lane instead of one that all gates
share, for example a wheel sensor at each gate. Each encoder is then its own
`[mmu_encoder]` object with its own pin, resolution and calibration, and Happy
Hare uses the selected gate's encoder wherever this page says "the encoder":
`MMU_ENCODER`, `printer.mmu.encoder`, move validation and FlowGuard all follow
the gate. An encoder only counts its own gate's filament.

### Configuration

In **Encoder config**, enable **Per-gate encoders?**. It is not offered together
with **Use shared encoder?**. The single encoder's name, type and pin are
replaced by a menu for each gate:

<p align="center">
  <img src="Feature-Encoder/per-gate-encoders.png" alt="Encoder config with Per-gate encoders enabled, showing a menu for each of four gates and the Clear path past each encoder setting" width="70%">
</p>

Each **Gate N encoder** menu holds that encoder's settings:

<p align="center">
  <img src="Feature-Encoder/per-gate-encoder-gate.png" alt="Gate 0 encoder menu with its name, type, pin and uncalibrated resolution" width="70%">
</p>

| Setting | Purpose |
|---|---|
| `Gate N encoder name` | Klipper object name of this gate's encoder - defaults to `<unit>_encoder<N>` |
| `Gate N encoder type` | The same choices as a single encoder's `Type`, setting the starting resolution |
| `Gate N encoder pin` | The digital input pin, or `Gate N encoder analog pin` with the two analog thresholds for an [analog encoder](#analog-encoders) |
| `Gate N uncalibrated resolution` | The starting mm-per-pulse value for this encoder |

The pins can also be entered together under **Encoder per-gate pins** in the
**Pins / TMC** menu. The **Advanced** values, **Gate endstop to encoder distance** and
the encoder safety checks remain one setting for the unit and apply to every
encoder.

The unit's `encoder` option in `mmu_hardware.cfg` then lists one name per gate,
with an `[mmu_encoder]` section for each:

```ini
[mmu_unit unit0]
encoder: unit0_encoder0, unit0_encoder1, unit0_encoder2, unit0_encoder3

[mmu_encoder unit0_encoder0]
encoder_pin        : ^unit0:PB0
encoder_resolution : 0.979

[mmu_encoder unit0_encoder1]
encoder_pin        : ^unit0:PB1
encoder_resolution : 0.979
```

The list must hold either one name, for an encoder every gate uses, or exactly
one name per gate. Encoder names must be unique across units, because saved
calibration is stored by encoder name.

!!! note
    Menuconfig owns the `encoder` list and these sections. A per-gate layout
    written by hand in `mmu_hardware.cfg` is not imported: enable **Per-gate
    encoders?** and enter the pins in menuconfig, or the next install replaces
    the list with the single encoder name.

### Gates that share an encoder

Give two gates the same encoder name if they pass through one physical
encoder. It is set up once, by the first of those gates: the later gate's menu
shows only its name, and it needs no pin of its own. Gates that share an
encoder are treated as sharing a path, so they are never
[preloaded beside each other](#preloading-beside-a-loaded-gate).

### Calibration

Each encoder is calibrated separately.
[`MMU_CALIBRATE_ENCODER`](Reference-Commands.md#mmu_calibrate_encoder)
calibrates the selected gate's encoder and saves the result under that
encoder's name, so select each gate in turn and run it. The unit counts as
calibrated once every one of its encoders is; until then the startup reminder
lists the gates still to do.

Renaming the unit in menuconfig carries each encoder's saved calibration to its
new name, as it does for a single encoder.

### Status

`MMU_STATUS` names the selected gate's encoder and lists the others beside it.
The unit's entry in [`printer.mmu_machine`](Reference-Printer-Variables.md#printermmu_machine)
gains an `encoders` list of encoder names by gate, and each encoder is
available as `printer['mmu_encoder <name>']`.

### Preloading beside a loaded gate

When gates home to the encoder (`gate_homing_endstop: encoder`), Happy Hare
normally refuses to preload or NFC scan another gate of the unit while one is
loaded: homing pushes filament past the encoder, toward the point where the
gates merge and the loaded filament already sits.

With an encoder per gate, that can be allowed by telling Happy Hare how much
private path each gate has. Set **Clear path past each encoder** in **Encoder
config**, which appears in `mmu_parameters.cfg` only with per-gate encoders:

```ini
gate_post_encoder_clearance : 250   # mm of a gate's own path past its encoder, before the gates merge
```

Measure from the encoder to the point where that gate's path joins another
gate's, and use the shortest of the gates. Another gate is then homed beside a
loaded one only if the clearance is at least as long as the furthest that
homing can push the filament:

- `gate_homing_max` x `gate_load_attempts`, plus the forward half of
  `nfc_gate_jog_scan_window`;
- `gate_preload_homing_max` x `gate_preload_attempts`;
- twice `gate_homing_max` when an NFC jog scan window is set, because a scan
  homes forward once to find its datum and can home forward again to re-park.

With the defaults (`gate_homing_max: 100`, one load attempt, two preload
attempts and no jog scan window) that is `200` mm, so a clearance of `250`
allows it and one of `150` does not. The check uses the current values, so
raising a homing distance later can turn it off again.

The default of `0` means the distance is not known, and it or any negative
value keeps the refusal in place. A value that is set but too short is reported
in the debug log together with the distance needed.

## See also

- [Command Reference: `MMU_ENCODER`](Reference-Commands.md#mmu_encoder)
- [Command Reference: `MMU_CALIBRATE_ENCODER`](Reference-Commands.md#mmu_calibrate_encoder)
- [Command Reference: `MMU_CALIBRATE_GATE`](Reference-Commands.md#mmu_calibrate_gate) -
  `ALL=1` (alias `MMU_CALIBRATE_GATES`) uses a calibrated encoder to
  calibrate every gate's rotation distance in one pass, instead of measuring
  each by hand
- [Printer Variables: `encoder`](Reference-Printer-Variables.md#encoder)
- [Feature: FlowGuard](Feature-FlowGuard.md) - the clog/tangle/runout detection this page's movement signal feeds
- [Feature: Sensors](Feature-Sensors.md) - naming/addressing, querying, and enabling/disabling any sensor at runtime

---
