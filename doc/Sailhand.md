# Sailhand

[Sailhand](https://github.com/freakydude/sailhand) is a touch UI for Klipper with
Happy Hare built in. It is a native app that runs fullscreen on the display of
the printer host and talks to Klipper through Moonraker. Gates, filament path,
FlowGuard, tool mapping and recovery are part of its normal pages, so day-to-day
MMU use needs no console.

Sailhand is a separate project with its own
[repository](https://github.com/freakydude/sailhand) and
[documentation](https://freakydude.github.io/sailhand/).

<p align="center">
  <img src="Sailhand/gates.png" alt="Sailhand Gates tab with four gates, the bypass, the filament path while loading and the FlowGuard scale" width="70%">
</p>

## Installing it

You need:

- Happy Hare v4.1 or later, with Klipper and Moonraker.
- Debian 12, Raspberry Pi OS Bookworm, Ubuntu 22.04, or newer.
- A touch display on the printer host, ideally 5" or larger at 800x480.

If KlipperScreen is installed, [switch it off or remove it](#if-klipperscreen-is-installed)
first. Then, on the printer host, as the user that runs Klipper and Moonraker:

```bash
curl -fsSLO https://github.com/freakydude/sailhand/releases/latest/download/get-sailhand.sh
bash get-sailhand.sh -m http://127.0.0.1:7125
```

Sailhand then starts on the display at every boot and is registered with
Moonraker's update manager. It detects Happy Hare by itself; there is nothing to
set up for the MMU. For other ways to install it and all options, see
[Sailhand's installation guide](https://freakydude.github.io/sailhand/docs/install.html).

### If KlipperScreen is installed

Only one program can use the display. Switch [KlipperScreen](KlipperScreen.md) off
or remove it before you install Sailhand.

**Switch it off** to try Sailhand and keep the way back:

```bash
sudo systemctl disable --now KlipperScreen
```

!!! note
    Leave KlipperScreen out of updates while it is off. Moonraker restarts it
    after an update, and it takes the display again. If that happened, run the
    command once more.

To go back to KlipperScreen:

```bash
sudo systemctl disable --now sailhand
sudo systemctl enable --now KlipperScreen
```

**Remove it** if you no longer need it. [KIAUH](KIAUH.md) can do that: **Remove**,
then **KlipperScreen**. This deletes the service, `~/KlipperScreen` with any changes
of your own, and the entry in Moonraker's update manager.

## Gates and filament path

**Filament → Gates** shows every gate with its material, color, temperature,
remaining weight and the tools mapped to it. The card below follows the filament
from the gate to the nozzle. With a sync-feedback buffer, one scale shows how
close [FlowGuard](Feature-FlowGuard.md) is to a tangle or a clog. With several
MMU units, each unit has its own page.

!!! note
    Live movement along the filament path needs Happy Hare v4.3 or later.

Tap a gate to work with it:

<p align="center">
  <img src="Sailhand/gate-dialog.png" alt="Sailhand gate dialog with the spool of the gate and the buttons Select, Load, Preload, Check and Eject" width="70%">
</p>

- **Select**, **Load**, **Preload**, **Check** and **Eject** run the matching MMU
  operation on this gate. If its filament is loaded, **Unload** takes the place of
  **Load**.
- A tap on the filament row opens the spool picker, if
  [Spoolman](Feature-Spoolman.md) is enabled.

## Tool mapping and EndlessSpool

**Changer → Tools** lists every tool with the gate that feeds it. Tap a tool to
map it to another gate; **Reset** restores the configured map. **EndlessSpool**
switches the feature on or off and sets the group of each gate.

<p align="center">
  <img src="Sailhand/tool-map.png" alt="Sailhand tool-to-gate map with T3 mapped to gate 1 and EndlessSpool enabled" width="70%">
</p>

See [Gate/TTG Maps](Feature-Gate-TTG-Maps.md) and
[EndlessSpool & Runout Detection](Feature-Endless-Spool-Runout.md) for how both
work.

## When a print pauses

If Happy Hare pauses the print, the status bar shows the reason and the print page
shows what to do next:

<p align="center">
  <img src="Sailhand/pause.png" alt="Sailhand print page paused by a tangle on gate 2, with the buttons Resume, Recover, Unlock and Cancel" width="70%">
</p>

1. Fix the cause.
2. If you moved filament by hand, tap **Recover** so that Happy Hare checks its
   state again ([`MMU_RECOVER`](Reference-Commands.md#mmu_recover)).
3. If the nozzle has cooled down, tap **Unlock** to heat it again
   ([`MMU_UNLOCK`](Reference-Commands.md#mmu_unlock)).
4. Tap **Resume**.

See [State Recovery](Operation.md#state-recovery) for the background.

## Service and calibration

- **Changer → Service** homes the MMU, checks all gates, turns the motors off, and
  moves the servo if there is one. **Recover** and **Unlock** are here too.
- **Actions → Setup** calibrates gear, encoder and bowden.
- **Actions → Console** takes every other command, for example for
  [selector](Calibration-Selector.md) and [toolhead](Calibration-Toolhead.md)
  calibration.

## Help

Please report problems with Sailhand in
[its own issue tracker](https://github.com/freakydude/sailhand/issues), and ask
questions in its [discussions](https://github.com/freakydude/sailhand/discussions).

## See also

- [Operation](Operation.md)
- [KlipperScreen](KlipperScreen.md) and
  [Mainsail / Fluidd](Mainsail-Fluidd-Integration.md) - the other interfaces
- [Happy Hare in Sailhand's documentation](https://freakydude.github.io/sailhand/docs/happy-hare.html)

---
