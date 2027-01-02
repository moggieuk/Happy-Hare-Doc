# Feature: EndlessSpool & Runout Detection

## Concept

A "runout" is Happy Hare noticing that filament has stopped where it's
expected to be present - detected by whichever switch sensors sit along the
filament path (a gate or entry sensor going from triggered to open), and/or
an encoder if one is fitted. Before doing anything about it, Happy Hare
settles a genuinely important question: is the filament actually *gone*
(a runout), or still physically present but stuck (a **clog** or
**tangle**)? If the switch sensors alone can't answer that - no entry sensor
fitted, for example - and an encoder is available, Happy Hare gives the gear
motor a brief, gentle nudge and watches whether the encoder sees any
movement before concluding either way.

That distinction decides what happens next:

- **Clog or tangle** - always pauses the print for manual intervention.
  EndlessSpool has nothing to do with this case; a stuck filament isn't
  something swapping to a different gate can fix.
- **Genuine runout, EndlessSpool off** (the default) - also pauses, exactly
  like a clog. You replace or splice the filament and resume by hand.
- **Genuine runout, EndlessSpool on** - Happy Hare marks the empty gate as
  such, finds another gate in the same **group** that isn't already known to
  be empty, remaps the current tool to it, and continues printing
  automatically. No pause at all, provided the runout was seen by a sensor
  that is [allowed to start a swap](#which-sensors-may-start-a-swap).

A "group" is just every gate loaded with the same filament (typically the
same color and material, on separate spools) - EndlessSpool cycles through
a group's gates in order, skipping any it already knows are empty, and gives
up (falling back to a pause) only once every gate in the group has been
tried. The same mechanism can also apply at the *start* of a load rather than
mid-print: with **apply automatically when loading an empty gate** enabled,
asking for a tool on a gate Happy Hare already knows is empty triggers the
same group lookup immediately, instead of erroring.

### What each detector does

What can be done about a runout depends on where the end of the filament is
when it is noticed, because that decides whether the MMU gear still holds it:

| Runout seen by | Filament end | What happens |
|---|---|---|
| `mmu_entry` sensor of the selected gate, with every later sensor still seeing filament | Before the MMU gear | A normal unload, with your configured tip forming or cutting, then the swap |
| `mmu_exit` sensor of the selected gate, `mmu_shared_exit` sensor, or the encoder | Past the MMU gear | The extruder forms a simple built-in tip, pushes the filament back to the MMU gear, then the swap |
| `extruder` entry sensor or `toolhead` sensor | At the toolhead | Always pauses: the filament end can't be recovered |

Once the gear has lost the filament only the extruder can move it, so nothing
may shorten it. The built-in tip is a retract, a cooling pause, a short dip
back, a second pause and a final retract, with distances taken from your
toolhead dimensions. It never cuts, and it is used in place of the configured
tip macro, with a console warning saying so. It is used only for such a
runout: any other unload forms its tip as you have configured it.

A runout is acted on a moment after it is noticed, so the sensors are read
again at that point. Whatever saw the runout, it pauses instead of swapping
if the `extruder` or `toolhead` sensor has already cleared. For an entry
sensor's runout, an exit sensor that has cleared means it is handled as past
the MMU gear; this is checked again just before the tip is formed, including
for an unload you run by hand after a pause.

A switch sensor's runout is also checked against the sensors nearer the spool,
since the filament end can't have reached a sensor while one before it still
sees filament. A runout contradicted this way always pauses, and never starts
a swap: either the filament has broken between the sensors or one of them is
faulty, and Happy Hare can't tell which. The message names the sensors.

### How an encoder trip is judged

An encoder that stops seeing movement can't tell on its own whether the spool
ran out or the filament is stuck. Happy Hare reads the switch sensors first
and nudges the gear only when they can't decide:

1. Any enabled sensor on the filament path that reads empty means a runout.
2. Otherwise, a sensor between the spool and the encoder that still sees
   filament means a clog. The end can't have passed the encoder.
3. Otherwise the gear is nudged: encoder movement means a clog, no movement
   means a runout.

Sensors after the encoder can't rule a runout out, because the path beyond
the encoder is still full when the end has only just passed it. The entry
sensor is always before the encoder. The gate's `mmu_exit` and the
`mmu_shared_exit` sensor count as before it only when the gate homing endstop
is one of them and `gate_endstop_to_encoder` is positive.

| Sensors fitted | Situation | Decided by | Verdict |
|---|---|---|---|
| Encoder only | Spool exhausted | Gear nudge, no movement | Runout |
| Encoder only | Jammed so the gear can't move the filament | Gear nudge, no movement | Runout (wrongly) |
| Encoder only | Filament still moves, such as a nozzle clog | Gear nudge, movement | Clog, pause |
| Encoder before `mmu_shared_exit`, no entry sensor | End between the encoder and `mmu_shared_exit` | Gear nudge, no movement | Runout |
| Encoder before `mmu_shared_exit`, no entry sensor | End past both | `mmu_shared_exit` empty | Runout |
| Encoder before `mmu_shared_exit`, no entry sensor | Jammed so the gear can't move the filament | Gear nudge, no movement | Runout (wrongly) |
| Encoder before `mmu_shared_exit`, no entry sensor | Filament still moves | Gear nudge, movement | Clog, pause |
| Entry sensor and encoder | Entry sensor empty | Entry sensor | Runout |
| Entry sensor and encoder | Entry sensor still sees filament | Entry sensor, no nudge | Clog, pause |
| Encoder after `mmu_shared_exit` | `mmu_shared_exit` empty | `mmu_shared_exit` | Runout |
| Encoder after `mmu_shared_exit` | `mmu_shared_exit` still sees filament | `mmu_shared_exit`, no nudge | Clog, pause |
| Encoder with only `extruder` or `toolhead` sensors | Spool exhausted | Gear nudge, no movement | Runout |
| Encoder with only `extruder` or `toolhead` sensors | Jammed so the gear can't move the filament | Gear nudge, no movement | Runout (wrongly) |
| Encoder with only `extruder` or `toolhead` sensors | Filament still moves | Gear nudge, movement | Clog, pause |
| Any | Any enabled sensor on the path reads empty | That sensor | Runout |

A runout verdict then follows the encoder row of the
[table above](#what-each-detector-does). The "wrongly" rows are the limit of
an encoder without a sensor before it: a gear that can't move filament that
is still there looks the same as an empty gate. With EndlessSpool on, the gate
is marked empty and a swap is attempted, which is then likely to pause during
the unload. An entry sensor removes the ambiguity.

## Hardware Setup

Nothing to wire specifically for this feature - it's built entirely on
sensors your MMU design already provides (gate or entry sensors) and/or an
encoder, both covered on their own pages. Use
[`MMU_SENSORS`](Reference-Commands.md#mmu_sensors) to check what's currently
fitted and active.

## Parameter Setup

The EndlessSpool options live under **Global software options** in menuconfig:

<p align="center">
  <img src="Feature-Endless-Spool-Runout/endless-spool-options.png" alt="Global software options screen, EndlessSpool section: enable, apply on load, and automatic grouping, all off by default" width="80%">
</p>

All three checkboxes default **off**. They set the following options in
`mmu.cfg`; the eject gate and default manual groups can also be edited there:

```ini
endless_spool_enabled    : 0    # 0 = disable, 1 = enable EndlessSpool
endless_spool_on_load    : 0    # 0 = don't apply on load, 1 = run EndlessSpool if the gate is empty
endless_spool_eject_gate : -1   # Which gate to eject filament remains to. -1 = current gate
endless_spool_auto_groups: 0    # 0 = manual groups, 1 = group by gate-map material and color
default_endless_spool_groups:   # Manual defaults, comma-separated (blank = one group per gate)
```

Manual groups are easier to manage from the console than by hand -
see [Commands](#commands) below. `endless_spool_eject_gate` lets a design
with a moving selector send the leftover filament fragment somewhere other
than back through the gate it just came from - useful if your buffer design
tends to let that fragment drift into a neighboring gate's buffer and
tangle it. Set it to the gate number you want to use (gate numbering starts
at `0`). Two things worth knowing before turning it on:

!!! warning "Important"
    Selecting a waste gate this way disables entry-sensor runout detection
    for that specific gate, because the filament fragment now needs to pass
    *completely* through the gate before the selector is free to move away
    from it - an entry sensor watching that gate would otherwise never see
    it clear. This trade-off is scoped to the waste gate itself, not every
    gate.

It also assumes a selector that can be commanded to visit an arbitrary gate
on demand - a design with no moving selector, or one where reaching a
specific gate independent of the print isn't practical, generally won't
benefit from this option.

### Which sensors may start a swap

Each MMU unit chooses which of its own sensors may start an EndlessSpool swap.
In menuconfig this is **Other Settings → EndlessSpool runout sensors**, with
one tick for each gate sensor or encoder the unit has, all ticked by default:

<p align="center">
  <img src="Feature-Endless-Spool-Runout/endless-spool-runout-sensors.png" alt="EndlessSpool runout sensors screen: entry, exit, shared exit and encoder ticks, all on by default" width="80%">
</p>

The ticks set this list in the unit's `mmu_parameters.cfg`:

```ini
endless_spool_runout_sensors : mmu_entry, mmu_exit, mmu_shared_exit, encoder
```

A runout seen by a sensor that isn't listed pauses for manual intervention,
as if EndlessSpool were off, and the message says the sensor is excluded for
that unit. Untick a sensor if pushing the filament back from it can't work on
your unit. Only sensors the unit has are written to the list, and naming one
it doesn't have is harmless. `extruder` and
`toolhead` are refused, because a runout there always pauses. A configuration
without the option behaves as if every sensor were listed.

### Automatic groups from the gate map

Enable **Set EndlessSpool groups automatically from the gate map?** in
menuconfig, or set `endless_spool_auto_groups: 1` in `mmu.cfg` and restart
Klipper. Enable EndlessSpool itself too; automatic grouping only controls
which gates back each other up.

Gates with the same material and RGB color share a group. Material matching
ignores case; color names match their hexadecimal RGB values, and the alpha
(transparency) component is ignored. For example, `PLA` / `red` and
`pla` / `FF0000E3` match, but red PETG belongs to a different group.
The group number comes from the first gate with that material and color.
With gates 0–3 holding white PETG, black ASA, white ASA and white ASA,
the groups are `0,1,2,2`.

Groups follow gate-map updates, including edits with
[`MMU_GATE_MAP`](Reference-Commands.md#mmu_gate_map),
[Spoolman](Feature-Spoolman.md) and [NFC tags](Feature-NFC.md). They are also rebuilt
at startup, when gate availability changes, and on `MMU_ENDLESS_SPOOL RESET=1`.
A gate with filament but missing material or color stays in a group of its
own; `unknown` material also counts as missing.

An emptied gate remembers its previous material and color for grouping even
if its gate-map attributes are cleared. This lets a runout or
[`MMU_CHECK_GATE`](Reference-Commands.md#mmu_check_gate) still find a matching
replacement. It stays with matching spools if another member changes material
or color. After a restart, or when automatic grouping is first enabled, an
empty gate can recover that identity from former group members only if their
known material and color agree; otherwise it stands alone. Refilling a gate
without material or color removes it from its old group until that data is
available again.

To try automatic grouping for the current session:

```text
MMU_TEST_CONFIG endless_spool_auto_groups=1
MMU_ENDLESS_SPOOL ENABLE=1
```

Save the option in `mmu.cfg` or menuconfig to keep it after a restart.
Automatic grouping uses material and color only: check that grouped spools
are suitable substitutes for your print.

## Commands

Full parameter reference: [`MMU_ENDLESS_SPOOL`](Reference-Commands.md#mmu_endless_spool).

```text
MMU_ENDLESS_SPOOL                     # Report current status and groups
MMU_ENDLESS_SPOOL GROUPS=1,1,2,2      # Gates 0+1 share a group, gates 2+3 share another
MMU_ENDLESS_SPOOL RESET=1             # Restore configured enable state and rebuild/reset groups
MMU_ENDLESS_SPOOL ENABLE=0 QUIET=1    # Turn EndlessSpool off without any console/log output
```

```{.text .console-command}
MMU_ENDLESS_SPOOL
```

```{.text .console-output}
EndlessSpool is enabled
EndlessSpool Groups:
Group A: Gates: 0, 3, 6
Group B: Gates: 1, 4, 7
Group C: Gates: 2, 5, 8
```

Groups are numbered when you set them (`GROUPS=0,1,2,1,...`) but reported
back lettered (`Group A`, `Group B`, ...) - group `0` is `A`, group `1` is
`B`, and so on. `GROUPS=` must list exactly one entry per gate; anything
else is rejected with an error rather than partially applied.

With automatic grouping enabled, `GROUPS=` reports an error and leaves the
groups unchanged. `RESET=1` rebuilds groups from the gate map instead of
keeping the manual defaults. The enabled status report also says that groups
come from the gate map. To return to manual grouping, set
`endless_spool_auto_groups` to `0`, then assign the groups you want.

**A worked cycle**: with the `Group A: Gates: 0, 3, 6` grouping above, `T0`
mapped to gate 0, and gate 3 already known empty from an earlier runout,
gate 0 running dry mid-print produces:

```{.text .console-output}
Gate 0 is empty! Checking for alternative gates for T0 in EndlessSpool Group A (checked gates: 3,6)
Remapping T0 to gate 6
```

The search always starts from the gate that just ran out and walks forward
through the rest of the group, wrapping around - gate 3 is skipped because
it's already marked empty, and gate 6 is the first one found that isn't. If
every other gate in the group is also empty, the print pauses instead
(same as EndlessSpool being off):

```{.text .console-output}
Gate 0 is empty!
No alternatives gates available after checking for T0 in EndlessSpool Group A (checked gates: 3,6)
```

To rehearse the whole thing without an actual runout, use
[`MMU_TEST_RUNOUT`](Reference-Commands.md#mmu_test_runout):

```text
MMU_TEST_RUNOUT            # Simulate a runout - triggers EndlessSpool if enabled
MMU_TEST_RUNOUT TYPE=clog  # Simulate a clog/tangle instead - always pauses
```

A simulated runout names no sensor. It is handled as if the filament end were
past the MMU gear, so it uses the built-in tip, and it isn't subject to
`endless_spool_runout_sensors`.

## Printer variables exposed

| Variable | Meaning |
|---|---|
| [`endless_spool_enabled`](Reference-Printer-Variables.md#gate-and-tool-maps) | `0` off, `1` on |
| [`endless_spool_groups`](Reference-Printer-Variables.md#gate-and-tool-maps) | Group membership per gate |
| [`gate_status`](Reference-Printer-Variables.md#gate-and-tool-maps) | Per-gate empty/available state - what a runout actually updates |

The deprecated `endless_spool` variable (under the gate-map group) still
works for now since KlipperScreen and the Mainsail/Fluidd interfaces still
read it, but new macros should use `endless_spool_enabled` instead.

## Tuning

- **Set up groups before you need them, not during a print.** Work out which
  gates share the same filament (color and material) and assign them the
  same group number with `MMU_ENDLESS_SPOOL GROUPS=...`, or enable automatic
  grouping and check the resulting groups with `MMU_ENDLESS_SPOOL`. In manual
  mode, a gate with no match of its own should get a group number no other
  gate shares.
- **Rehearse with `MMU_TEST_RUNOUT` first.** It exercises the exact same
  group lookup and gate remap a real runout would, without needing to
  actually run a spool dry - a good way to confirm your groups are set up the
  way you think they are.
- **Consider `endless_spool_on_load` alongside the mid-print behavior.**
  It's the same mechanism applied to a manual or macro-driven tool change
  onto a gate you already know is empty, so the two settings are usually
  worth enabling together.
- **Only reach for a designated waste gate if you have a real tangling
  problem.** It's a fix for a specific buffer-crowding symptom, not a
  default-on best practice - the trade-off in the warning above applies
  permanently to whichever gate you pick.

## Troubleshooting

- **A runout pauses instead of continuing, even with EndlessSpool on** - most
  likely every other gate in that group is already marked empty (check
  [`gate_status`](Reference-Printer-Variables.md#gate-and-tool-maps) or `MMU_GATE_MAP`),
  or the gate that ran out isn't actually assigned to a group with any other
  member. A group of one gate can never have an alternative to fall back to.
- **A runout pauses saying EndlessSpool is not attempted for this sensor** -
  the sensor that saw it isn't in that unit's `endless_spool_runout_sensors`.
  See [Which sensors may start a swap](#which-sensors-may-start-a-swap).
- **A runout at the extruder or toolhead sensor always pauses** - this is
  expected: the filament end is too far from the MMU to be recovered.
- **A runout pauses saying filament is still detected by other sensors** - a
  sensor reported a runout while one nearer the spool still saw filament.
  Look for broken filament between them, then check both sensors with
  [`MMU_SENSORS`](Reference-Commands.md#mmu_sensors): a switch stuck
  triggered is as likely as one stuck open. A faulty sensor can be disabled.
- **A stuck-filament situation isn't being handled by EndlessSpool** - this
  is expected. Clogs and tangles always pause for manual intervention;
  EndlessSpool only ever acts on a confirmed runout.
- **Runout isn't detected at all** - check
  [`MMU_SENSORS`](Reference-Commands.md#mmu_sensors) to confirm the relevant
  sensor is actually active, not disabled. Conversely, a sensor that's
  become flaky and is firing false runouts can be disabled on its own
  without losing runout detection everywhere else - see
  [Feature: Sensors](Feature-Sensors.md#tuning).
- **An automatically grouped gate has no backup** - check that its material
  and color are present and match the intended replacement. A refilled gate
  whose NFC tag was not read stays separate until its metadata is supplied.
- **`GROUPS=` was rejected** - automatic grouping must be off to assign
  groups manually. The command also needs exactly one comma-separated,
  non-negative integer per gate; a mismatched count or a stray character
  fails the whole command rather than applying part of it.

## See also

- [Command Reference: `MMU_ENDLESS_SPOOL`](Reference-Commands.md#mmu_endless_spool)
- [Command Reference: `MMU_TEST_RUNOUT`](Reference-Commands.md#mmu_test_runout)
- [Command Reference: `MMU_SENSORS`](Reference-Commands.md#mmu_sensors)
- [Printer Variables: gate and tool maps](Reference-Printer-Variables.md#gate-and-tool-maps)
- [Feature: Sensors](Feature-Sensors.md) - naming/addressing, querying, and enabling/disabling any sensor at runtime
- [Feature: Encoder](Feature-Encoder.md) - `gate_endstop_to_encoder` and encoder-based clog and runout detection
- [Feature: Tip Forming](Feature-Tip-Forming.md) - the tip macro a runout past the MMU gear replaces with the built-in tip

---
