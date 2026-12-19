# Getting Started with the LowRider MMU

The LowRider MMU is designed to be a simple, relatively low-cost MMU which has fewer moving parts to align and tinker with. The idea is it can be mounted to the side of a printer or underneath a filament rack etc. and take up minimal space.<br>
The fact that it looks interesting, like it's thinking, when in operation is also good reason to keep it out on display.
You can build it with two to six lanes at little extra cost.

The LowRider uses a servo-driven camshaft to select which filament a shared drive motor feeds.
V2.0 decreases part count from V1, improves CAM engagement and accommodates wider tolerances where it matters to help ensure your specific printer with its own tolerances will still print functional parts.

The [Low Rider V2.0 build can be found on Printables](https://www.printables.com/model/1592898-low-rider-mmu-v20-for-any-klipper-printer)
uses the **Low Rider** profile in Happy Hare. V2.0 identifies the mechanical
design. The matching Happy Hare profile is version **1.0**.

<p align="center">
  <img src="GettingStarted-LowRider/01-overview.jpeg" alt="Six-lane LowRider with the stepper motor at the left and gates numbered 0 through 5 from left to right" width="75%">
</p>

## Before You Begin

[Download the Assembly Manual](https://www.printables.com/model/1592898-low-rider-mmu-v20-for-any-klipper-printer/files) and read it thoroughly.<br>
Count the installed gates (two to six). Identify the controller, connection
type, servo model and location of each filament sensor. Keep the controller
pinout and a backup of your printer configuration handy.

The examples use the designer's six-lane build.

| Component | Reference build |
|---|---|
| Printer | Sovol SV08 |
| Toolhead and hotend | XOL-Metrix UHF with a Rapido V1 UHF |
| Controller | BTT EBB42 V1.2 (non-Max) with its onboard stepper driver |
| Selector servo | DM996 with a separate power supply |
| Gate homing | Extruder entry sensor |
| Lighting | Six optional NeoPixels, one per lane |

## Assembly Video

<div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 1rem; margin: 1rem 0;">
  <div style="flex: 3 1 16rem; min-width: 0;">
  <iframe name="lowrider-assembly" allow="autoplay; encrypted-media; picture-in-picture" src="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4"
    title="LowRider MMU V2.0 assembly guide"
    style="display: block; width: 100%; height: auto; aspect-ratio: 16/9; border: 0; border-radius: 8px;"
    loading="lazy" allowfullscreen></iframe>
    <a href="https://youtu.be/cQYQ17bxuf4" style="font-size: .7rem;">Watch on YouTube</a>
  </div>
  <nav id="assembly-chapters" aria-label="Assembly chapters" style="flex: 1 1 11rem; display: grid; gap: .22rem; padding-left: .65rem; border-left: 1px solid var(--md-default-fg-color--lightest); font-size: .67rem; line-height: 1.4; font-variant-numeric: tabular-nums;">
    <strong>Assembly chapters</strong>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=0" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>0:00</span> Introduction and part cleanup</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=154" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>2:34</span> Heat-set inserts</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=328" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>5:28</span> Lever arm</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=802" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>13:22</span> Filament feed body</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=1333" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>22:13</span> LED wiring</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=1498" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>24:58</span> T80 gear</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=1725" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>28:45</span> Main assembly</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=2258" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>37:38</span> Lever arm assembly</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=2697" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>44:57</span> Motor plate assembly</a>
    <a target="lowrider-assembly" href="https://www.youtube-nocookie.com/embed/cQYQ17bxuf4?autoplay=1&amp;start=3133" style="display: grid; grid-template-columns: 3.5em 1fr;"><span>52:13</span> Final assembly</a>
  </nav>
</div>

## Hardware Overview

Facing the front of the unit, **G0 is the leftmost gate, closest to the
stepper motor**. A six-gate build uses G0 through G5.
Trace each filament path from its inlet to the drive gear before assigning
spools in OrcaSlicer. The first gate and the servo's release position are separate settings.

The [wiring diagram](#wiring-and-electronics) shows the unit rotated with
the motor at the bottom. G0 is the bottom gate in that view.

## Wiring and Electronics

!!! warning "Power the servo separately"
    Use a standalone supply for the selector servo. Do not power it from
    the EBB42. Follow the LowRider wiring diagram for the supply connections.

Use the **EBB42 V1.2 (non-Max)** listed in the bill of materials. Follow
Esoterical's [USB guide](https://usb.esoterical.online/) or
[CAN bus guide](https://canbus.esoterical.online/Getting_Started.html)
for your chosen connection.

Fit all sensors shown in the build. Lighting is optional. If you add
NeoPixels, fit one per lane. [Watch the LED wiring steps at 22:13](https://youtu.be/cQYQ17bxuf4?t=1333).

Match the stepper motor, selector servo, LEDs and fitted sensors to the
connectors on your board. Record the corresponding MCU pins for the installer.


<p align="center">
  <img src="GettingStarted-LowRider/03-wiring.jpg" alt="Gate positions and wiring for six gate switches, NeoPixels, stepper motor, EBB42 and separately powered servo" width="75%">
</p>

[Open the full-size gate map and wiring diagram](GettingStarted-LowRider/03-wiring.jpg)

## Menuconfig Installer

Follow [Installation](Installation.md) to start the installer. Use the
[Menuconfig guide](GettingStarted-Installer-Configurator.md) for navigation
and saving changes.

### Choosing the MMU type

On a first install, **MMU Type** starts at **Custom Design**. Use the arrow
keys to highlight a row, **Enter** to open it and **Esc** to go back.
The warnings at the bottom change as you select the hardware.

<p align="center">
  <a href="GettingStarted-LowRider/04a-first-run.png"><img src="GettingStarted-LowRider/04a-first-run.png" alt="First run with Custom Design selected and configuration warnings below the menu" width="75%"></a>
</p>

Open **MMU Type** and select **Low Rider**. Look for the X beside the
profile. The gate count and selector servo now appear underneath it.

<p align="center">
  <a href="GettingStarted-LowRider/04-mmu-type.png"><img src="GettingStarted-LowRider/04-mmu-type.png" alt="Low Rider selected with six gates and a DM996 servo" width="75%"></a>
</p>

### Gate count and selector servo

Open **Number of gates/lanes?** and enter the number of cams installed,
from two to six. Keep six for the build shown here. This determines how
many entry sensor pins you will see later.

<p align="center">
  <a href="GettingStarted-LowRider/04b-gates.png"><img src="GettingStarted-LowRider/04b-gates.png" alt="Gate count editor with six lanes" width="75%"></a>
</p>

Under **Selector servo type**, keep **DM996** for the recommended servo.
If you use **Not listed**, check the pulse width limits and PWM period
against the servo manufacturer's specifications before commanding movement.<br>

!!! warning "Non DM996 Servo Pulse Width"
    If you do not change this to the right values you will run into servo rotation angle issues later.<br>

<p align="center">
  <a href="GettingStarted-LowRider/04c-servo.png"><img src="GettingStarted-LowRider/04c-servo.png" alt="DM996 selected in the Low Rider selector servo menu" width="75%"></a>
</p>

Return to the top menu. **Low Rider** should now appear beside **MMU Type**.
The board and toolhead are still unspecified. The extruder sensor warning
also tells you that the installer needs a pin for that sensor.

<p align="center">
  <a href="GettingStarted-LowRider/04d-root-warnings.png"><img src="GettingStarted-LowRider/04d-root-warnings.png" alt="Low Rider selected with outstanding board, toolhead and pin warnings" width="75%"></a>
</p>

### Board type

Open **Board type** and choose **BTT EBB 42 CANbus V1.2** for the non-Max
board in the bill of materials. This loads the board's pin assignments.
Choose this entry for either USB or CAN. The next menu sets the connection.

<p align="center">
  <a href="GettingStarted-LowRider/05-controller.png"><img src="GettingStarted-LowRider/05-controller.png" alt="BTT EBB 42 CANbus V1.2 selected in Board type" width="75%"></a>
</p>

### MCU connection

Open **MCU connection** and follow the instructions for your connection.

**USB serial.**<br>
Leave **Serial** selected and open **Select serial device
for MMU**. Identify the EBB42 by its own device path. The screenshot shows
an RP2040 device detected on the capture host. Do not copy that path.
For USB setup, see [Esoterical's USB guide](https://usb.esoterical.online/).
Once the correct device is selected, skip to [MMU features](#mmu-features).

<p align="center">
  <a href="GettingStarted-LowRider/08-mcu-connection.png"><img src="GettingStarted-LowRider/08-mcu-connection.png" alt="Serial connection menu showing an example device path that must be replaced" width="75%"></a>
</p>

**CANbus.**<br>
Change **MCU connection** to **CANbus**. A new row appears
for the MMU's CAN UUID. The **NOT DEFAULT** marker indicates that you
changed the connection type.

<p align="center">
  <a href="GettingStarted-LowRider/08-mcu-connection-canbus.png"><img src="GettingStarted-LowRider/08-mcu-connection-canbus.png" alt="CANbus selected with the UUID selection row visible" width="75%"></a>
</p>

Open **Select canbus UUID for MMU**. Choose the EBB42's UUID if listed,
or select **Other / manually entered** and replace the placeholder with
the board's UUID. Check the interface name against your host. The example
uses `can0`. See [Esoterical's CAN guide](https://canbus.esoterical.online/Getting_Started.html)
if you still need to identify the board.

<p align="center">
  <a href="GettingStarted-LowRider/08-mcu-connection-canbus-uuids.png"><img src="GettingStarted-LowRider/08-mcu-connection-canbus-uuids.png" alt="Manual CAN UUID entry with the can0 interface" width="75%"></a>
</p>

### MMU features

Open **MMU Features / Additions**. The Low Rider profile marks **Has LEDs?**
as **FIXED**. Fitting the LEDs is optional. For the pictured build, check
**LED config** against the six NeoPixels wired in lane order.

<p align="center">
  <a href="GettingStarted-LowRider/06a-features.png"><img src="GettingStarted-LowRider/06a-features.png" alt="MMU features with fixed LED support and Filament sensors near the bottom" width="75%"></a>
</p>

Open **Filament sensors** and press **Space** to enable **Has gate/lane
entry sensors?**. Check for `[*]`. These switches detect filament entering
each lane and support autoload and runout detection. Leave the individual
exit sensors and shared exit sensor unchecked for the wiring shown here.

<p align="center">
  <a href="GettingStarted-LowRider/06-sensors.png"><img src="GettingStarted-LowRider/06-sensors.png" alt="Gate entry sensors enabled and individual and shared exit sensors disabled" width="75%"></a>
</p>

The extruder entry sensor is a separate switch on the printer. It supplies
the homing signal after filament has traveled through the selected lane.

### Servo and entry sensor pins

Open **Pins / TMC**. The EBB42 preset selects the onboard **TMC2209** and
assigns `unit0:PD3` to the NeoPixel data line. The empty **Extruder sensor
pin** field needs the MCU and pin where your printer's sensor connects.

<p align="center">
  <a href="GettingStarted-LowRider/07-pins.png"><img src="GettingStarted-LowRider/07-pins.png" alt="Pins and TMC menu showing selector pins, entry sensor pins and an empty extruder sensor pin" width="75%"></a>
</p>

!!! warning "Check the servo pin"
    For the [pictured wiring](#wiring-and-electronics), open **Selector pins**
    and change the servo signal from `unit0:PB9` to `unit0:PA3`. (This might be fixed in newer HH Releases, just double check).


Open **Mmu entry sensor pins**. **Entry sensor 0** corresponds to **Gate 0**,
the lane closest to the stepper motor. Check the installer values against
the [wiring diagram](#wiring-and-electronics). Keep matching values and
correct only missing or mismatched entries. The screenshot shows blank
fields for Gates 4 and 5.

<p align="center">
  <a href="GettingStarted-LowRider/07a-entry-pins.png"><img src="GettingStarted-LowRider/07a-entry-pins.png" alt="EBB42 defaults with four assigned entry pins and blank entries for G4 and G5" width="75%"></a>
</p>

### Gear direction

Under **Pins / TMC → Gear pins**, locate **Gear dir pin**. LowRider has
one shared drive motor, so changing this pin affects every lane.
Leave the direction unchanged until you run [Hardware Validation](Hardware-Validation.md).

<p align="center">
  <a href="GettingStarted-LowRider/07b-gear-pins.png"><img src="GettingStarted-LowRider/07b-gear-pins.png" alt="EBB42 gear pins with direction on PD1 and enable on PD2" width="75%"></a>
</p>

If a positive feed moves filament away from the printer, return here and
press **Enter** on **Gear dir pin**. The example starts with `unit0:PD1`.

<p align="center">
  <a href="GettingStarted-LowRider/07c-dir-editor.png"><img src="GettingStarted-LowRider/07c-dir-editor.png" alt="Gear direction editor before inversion with unit0:PD1 selected" width="75%"></a>
</p>

Add a leading `!` to make `!unit0:PD1`, or remove it if already present.
Press **Enter** to accept the edit. Leave **Gear enable pin** unchanged.
After saving and applying the configuration, repeat the direction test.

<p align="center">
  <a href="GettingStarted-LowRider/07d-dir-inverted.png"><img src="GettingStarted-LowRider/07d-dir-inverted.png" alt="Inverted gear direction entered as !unit0:PD1" width="75%"></a>
</p>

### Gate homing and parking

Open **Endstops and Bowden movement**. Choose **Extruder entry sensor**
as the **Gate homing endstop** and **Advance from extruder entry sensor**
as the **Extruder endstop method** for this build.

<p align="center">
  <a href="GettingStarted-LowRider/07e-endstops.png"><img src="GettingStarted-LowRider/07e-endstops.png" alt="Gate homing at the extruder entry sensor with no separate Bowden move" width="75%"></a>
</p>

The filament reaches the extruder sensor during gate homing, so Happy Hare
skips a separate Bowden move. Check that the **Maximum homing distance**
covers your actual filament path. The example shows 1000 mm and a
**Gate parking distance** of −25 mm. Verify parking on your build before
attempting a tool change.

### Speeds

Open **Speeds**. In newer installers, look under **MMU Kinematics and Speeds**.
Start with the profile values while checking direction and sensor response.
For this homing arrangement, check **Gear homing speed** first if the drive
skips during the approach to the extruder sensor.

<p align="center">
  <a href="GettingStarted-LowRider/07f-speeds.png"><img src="GettingStarted-LowRider/07f-speeds.png" alt="Speed settings with gear homing at 50 mm/s and extruder load and unload at 16 mm/s" width="75%"></a>
</p>

### Toolhead and loading distances

Open **Toolhead**. The example uses **XOL Metrix Sherpa Mini CNC Rapido 1 UHF**.
Choose the entry matching your extruder and hotend. If there is no match,
choose **Other/Unknown requiring calibration** and measure your setup.

<p align="center">
  <a href="GettingStarted-LowRider/07g-toolhead.png"><img src="GettingStarted-LowRider/07g-toolhead.png" alt="XOL Metrix Sherpa Mini CNC Rapido 1 UHF selected in the toolhead list" width="75%"></a>
</p>

Return to **Toolhead sensors/settings**. Enable **Has extruder (entry)
sensor?** and fill in **Extruder sensor pin** if it is still blank.
**Has toolhead sensor?** refers to a separate downstream sensor. Leave
it unchecked unless you have one.

<p align="center">
  <a href="GettingStarted-LowRider/07h-dimensions.png"><img src="GettingStarted-LowRider/07h-dimensions.png" alt="Extruder entry sensor enabled with an empty pin and example XOL toolhead dimensions" width="75%"></a>
</p>

The example shows 102 mm from the extruder entrance to the nozzle and
38 mm from the sensor to the entrance. Follow [Toolhead calibration](Calibration-Toolhead.md)
to check both distances and residual filament on your printer. These values
determine how far filament advances after the sensor triggers.

### Saving and returning to the installer

Return to the top menu and review **CONFIG WARNINGS / ERRORS**. Check for
missing sensor pins, duplicate assignments and an unset MCU connection.
Press **Q** and confirm the save when prompted. Follow the
[installation steps](Installation.md) to apply the configuration.
To adjust a setting after hardware validation, reopen
[Menuconfig](GettingStarted-Installer-Configurator.md) and review the saved
values before making the change.

## Configuration Verification

Check the generated files before commanding motion.

| File | What to check |
|---|---|
| `mmu_hardware.cfg` | Compare gear, servo, sensor and LED pins with your wiring. The profile assumes an 80:20 gear ratio. |
| `mmu_parameters.cfg` | Review `filament_always_gripped` and `variable_rotation_distances`. The profile recommends both and allows overrides. |

Keep `filament_always_gripped` enabled as on the reference build.

## Validating Hardware Setup

### Align the camshaft at Gate 0

!!! warning "Do not turn the camshaft by hand"
    Happy Hare tracks the commanded servo position. Turning the shaft by
    hand leaves the cams out of alignment with that position.

During assembly, leave filament out and align the shaft **before** testing
the other gates.

1. With the camshaft still uncoupled, select Gate 0 in the MMU console
   (`MMU_SELECT GATE=0`). Wait for the servo to stop.
2. Position the Gate 0 cam lobe pointing vertically down onto the lever arm
   nearest the stepper motor.
3. Fit the camshaft to the servo gear without rotating the servo. Check
   that the lobe still points straight down onto the Gate 0 lever.

<p align="center">
  <img src="GettingStarted-LowRider/08-release.jpg" alt="Servo alignment showing the release angle marked in green and the separate Gate 0 position" width="75%">
</p>

### Check the hardware

Follow [Hardware Validation](Hardware-Validation.md) for the individual tests.

| Check | Expected result |
|---|---|
| Run `MMU_SENSORS`, actuate one fitted sensor and run it again. | The corresponding sensor changes state and returns to its original state when released. |
| Inspect the cam alignment at each selected gate after calibration. | Only the intended lane engages. |
| Follow the gear direction test in Hardware Validation. | A positive feed moves filament toward the printer. |

## Calibration

### Servo selector

The installer presets the cam angles for your gate count. Once the shaft
is aligned, check that each gate engages independently. If a gate needs
adjustment, follow [Servo-cam selectors](Calibration-Selector.md#servo-cam-selectors).

### Filament travel

Measure [Gear Rotation Distance](Calibration-Gear.md) on G0. The designer
measured **23.42 mm** and did not manually calibrate every gate. Use your
own measurement. The profile enables per-gate adjustments if individual
lanes feed different lengths.

With gate homing at the extruder entry sensor, follow the
[calibration guide](Calibration.md) for that sensor arrangement. Verify
the [toolhead dimensions and loading distances](Calibration-Toolhead.md)
on your printer before the first load.

Before starting a print, follow [Loading and Unloading Filament](Operation.md#loading-and-unloading-filament)
to check basic operation. If a test fails, see [Debugging Problems](Operation.md#debugging-problems).

## Slicer Setup

The reference build uses **OrcaSlicer**. Follow [Slicer Setup](Slicer-Setup.md).
Check that the first two tools map
to the gates containing your test filaments.

## Your First Multicolor Print

Before starting the print, confirm each item.

<div class="lowrider-checklist">
  <label><input type="checkbox"> Each gate engages independently.</label>
  <label><input type="checkbox"> The drive feeds toward the printer and each fitted sensor responds.</label>
  <label><input type="checkbox"> Both test filaments load and unload successfully.</label>
  <label><input type="checkbox"> The slicer tools match the loaded gates.</label>
</div>

Start with the [MMU Test Chip](https://www.printables.com/model/23478-mmu-test-chip).
Assign two contrasting colors at first and check the tool changes in the slicer
preview. Watch each change. Confirm that the outgoing filament
clears the shared path and the incoming color extrudes consistently.

<p align="center">
  <img src="GettingStarted-LowRider/10-first-print.jpg" alt="Two printed black test chips with red edge markings, a white 5 on one and a red heart on the other" width="75%">
</p>

## Troubleshooting

| Symptom | First check |
|---|---|
| The installer shows version 1.0 for a V2.0 build. | This is the expected profile version. |
| G0 does not engage at 0°. | The profile reserves 0° for release. Select G0 from the MMU console to use its preset angle. |
| Several gates select the wrong lane. | Check the gate count, then [verify the camshaft alignment at G0](#align-the-camshaft-at-gate-0). A common assembly error is fitting the shaft at the wrong angle on the servo gear. |
| Only one lane feeds a different distance. | Check engagement on that lane, then verify its gear rotation distance. |
| A sensor never changes state. | Compare the configured pin and sensor location with the wiring, then repeat the sensor test. |

## What Next?

Take a look at different filament purge options such as [Blobifier](https://moggieuk.github.io/Happy-Hare-Doc/Macro-Blobifier/)<br>
Keep a copy of the working configuration and the final servo angle report.
See the [command reference](Reference-Commands.md#mmu_calibrate_servo_selector)
for additional selector adjustments.

For help with the build, ask in the [LowRider Discord channel](https://discord.com/channels/1305204275315474452/1507664704598835245)
or leave a comment on [Printables](https://www.printables.com/model/1592898-low-rider-mmu-v20-for-any-klipper-printer).

Happy Color Printing<br>
Cheers<br>
GcodeGearHead<br>
[Feel free to help my projects continue](https://ko-fi.com/gcodegearhead)
