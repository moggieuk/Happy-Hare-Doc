# Release Notes

## v4.0.0

Initial release of v4.

Happy Hare builds on years of development and community feedback, with roots
in 2022's [ERCF-Software-V3](https://github.com/moggieuk/ERCF-Software-V3)
project for the early DIY MMU, ERCF. That repository housed Happy Hare v1,
an implementation for ERCF. In June 2023, Happy Hare v2 began broadening
support to other MMU designs,
and since [v3](https://github.com/moggieuk/Happy-Hare/tree/v3.0.1) it has been
a universal MMU driver for Klipper. Version 4 continues that evolution,
carrying forward the filament handling, calibration and recovery experience
gained across multiple generations of hardware and software.

For documentation prior to v4, see the
[Happy Hare wiki](https://github.com/moggieuk/Happy-Hare/wiki).

## v4.1.0

Changes on `development` relative to `main`, reviewed on October 7, 2026.
This summary covers development through `d220dbaac7`, compared with main at
`c66216b7ac`, plus the two recent toolchange-estimation PRs already merged into
both branches. See the [full development comparison](https://github.com/moggieuk/Happy-Hare/compare/c66216b7acfa34403a66f5e6677ccf1924f635f8...d220dbaac7)
for the commit history.

### Upgrade notes

- You will be instructed to run `./install.sh` (`./install.sh -i` recommended).
  Note that `endless_spool_groups` parameter has been changed to
  `default_endless_spool_groups` if you are used to defining a specific group
  reset point. ([#1298](https://github.com/moggieuk/Happy-Hare/pull/1298))
- Single-unit filament sensors now appear without the unit prefix in Klipper,
  Mainsail and Fluidd. Existing qualified sensor command names remain accepted,
  but custom macros that access the sensor's printer object directly must use
  its shorter name. ([#1249](https://github.com/moggieuk/Happy-Hare/pull/1249))
- Menuconfig migrates saved unit names, shared-component settings and renamed
  hardware settings. Review warnings when renaming or removing a unit whose
  encoder or buffer is shared by another unit. ([#1277](https://github.com/moggieuk/Happy-Hare/pull/1277), [#1281](https://github.com/moggieuk/Happy-Hare/pull/1281), [#1356](https://github.com/moggieuk/Happy-Hare/pull/1356), [#1360](https://github.com/moggieuk/Happy-Hare/pull/1360),
  [#1362](https://github.com/moggieuk/Happy-Hare/pull/1362), [#1363](https://github.com/moggieuk/Happy-Hare/pull/1363))

### Filament handling, calibration and compatibility

- Restore Kalico compatibility for startup, motor control, homing and filament
  moves; remove the obsolete unsupported-Kalico installer warning. ([#1206](https://github.com/moggieuk/Happy-Hare/pull/1206), [#1232](https://github.com/moggieuk/Happy-Hare/pull/1232))
- Allow `MMU_CHECK_GATE` to substitute an available EndlessSpool gate instead of
  pausing, and refresh gate availability before loading so an empty gate with
  stale status can use its replacement. ([#1216](https://github.com/moggieuk/Happy-Hare/pull/1216))
- Release a proportional sync-feedback buffer's spring at print end when
  filament remains loaded and a resting spring state is configured. Add
  `MMU_SYNC_FEEDBACK RELEASE=1`, with guards for unavailable filament or
  feedback. ([#1220](https://github.com/moggieuk/Happy-Hare/pull/1220))
- Reset the FlowGuard display level when a buffer returns to neutral, and stop
  an inactive unit from disarming FlowGuard on another unit's shared encoder.
  ([#1243](https://github.com/moggieuk/Happy-Hare/pull/1243), [#1265](https://github.com/moggieuk/Happy-Hare/pull/1265))
- Use normal gear loading speed for encoder and gate rotation-distance
  calibration. Add `extruder_sync_accel` for moves where the gear drives the
  synchronized extruder. ([#1283](https://github.com/moggieuk/Happy-Hare/pull/1283), [#1284](https://github.com/moggieuk/Happy-Hare/pull/1284), [#1285](https://github.com/moggieuk/Happy-Hare/pull/1285))
- Allow supported Type-C machines to preload or eject another gate while
  filament is loaded, without moving the selector. ([#1288](https://github.com/moggieuk/Happy-Hare/pull/1288))
- Initialize Blobifier whenever it is installed, including when invoked through
  a custom hook rather than selected as the purge macro. ([#1278](https://github.com/moggieuk/Happy-Hare/pull/1278))
- Respect `log_m117_messages` for Blobifier bucket-shaking and bucket-full
  display messages. ([#1334](https://github.com/moggieuk/Happy-Hare/pull/1334))
- Temporarily disable pressure advance during purging and restore the live
  value afterward, including on failure. Log when pressure advance was already
  zero to help diagnose slicer settings. ([#1353](https://github.com/moggieuk/Happy-Hare/pull/1353))
- Replace preprocessed G-code files atomically so an interrupted Moonraker
  metadata run cannot leave a partially written print file. ([#1317](https://github.com/moggieuk/Happy-Hare/pull/1317))
- Add aligned column headings to `MMU_GATE_MAP` and report each configured
  unit's buffer state in `MMU_STATUS`. ([#1231](https://github.com/moggieuk/Happy-Hare/pull/1231), [#1324](https://github.com/moggieuk/Happy-Hare/pull/1324))

### TD-1 and NFC readers

- Add TD-1 filament color and transmission-distance measurements through
  Moonraker, supporting in-path per-gate scanners and an off-path scanner.
  ([#1234](https://github.com/moggieuk/Happy-Hare/pull/1234))
- Align TD-1 and NFC status reporting and expand simulator support for scans,
  tags and reader failures. ([#1242](https://github.com/moggieuk/Happy-Hare/pull/1242))
- Configure the QIDI Box's built-in NFC readers and their reset signal. ([#1230](https://github.com/moggieuk/Happy-Hare/pull/1230))
- Respect disabled per-gate NFC readers and correctly generate the selected
  PN532 SPI interface. ([#1236](https://github.com/moggieuk/Happy-Hare/pull/1236), [#1273](https://github.com/moggieuk/Happy-Hare/pull/1273))
- Use recoverable I2C transfers for supported NFC readers to avoid printer
  shutdowns on communication errors; warn when older firmware lacks the
  required support. ([#1257](https://github.com/moggieuk/Happy-Hare/pull/1257))
- Offer board-specific I2C buses and a custom bus option consistently for NFC
  readers and environment sensors. Preserve saved bus choices and migrate
  software I2C pins to fully qualified MCU-and-pin names. Apply pin validation
  to the remaining NFC pins as well. ([#1240](https://github.com/moggieuk/Happy-Hare/pull/1240), [#1361](https://github.com/moggieuk/Happy-Hare/pull/1361), [#1362](https://github.com/moggieuk/Happy-Hare/pull/1362), [#1363](https://github.com/moggieuk/Happy-Hare/pull/1363))

### Drying, environment sensors and fans

- Allow spool rotation during drying on machines whose gear motor turns the
  spool, even without an eSpooler. ([#1229](https://github.com/moggieuk/Happy-Hare/pull/1229))
- Add HTU21D, SI7013, SI7020, SI7021, SHT21, SHT3X and temperature-only LM75
  sensor choices, plus the legacy AHT10 choice for older firmware. Expose
  HTU21D-family resolution and hold-master options and clarify BME280-family
  support. ([#1301](https://github.com/moggieuk/Happy-Hare/pull/1301), [#1308](https://github.com/moggieuk/Happy-Hare/pull/1308), [#1309](https://github.com/moggieuk/Happy-Hare/pull/1309), [#1310](https://github.com/moggieuk/Happy-Hare/pull/1310), [#1311](https://github.com/moggieuk/Happy-Hare/pull/1311), [#1312](https://github.com/moggieuk/Happy-Hare/pull/1312), [#1313](https://github.com/moggieuk/Happy-Hare/pull/1313))
- Correct sensor report-time validation and allow zero to omit the override.
  Treat missing humidity as unknown so failed sensor reads do not end drying
  early; warn when a humidity goal cannot be used. ([#1305](https://github.com/moggieuk/Happy-Hare/pull/1305), [#1315](https://github.com/moggieuk/Happy-Hare/pull/1315))
- Make heater-fan cooldown temperature configurable and allow several output
  pins for a shared heater fan. ([#1297](https://github.com/moggieuk/Happy-Hare/pull/1297), [#1304](https://github.com/moggieuk/Happy-Hare/pull/1304))
- Allow comma-separated pin lists for shared managed and controller fans,
  and for per-gate managed, controller and heater fans. Fans on the listed pins
  run together through `multi_pin`; single-pin configurations keep their
  existing behavior. ([#1364](https://github.com/moggieuk/Happy-Hare/pull/1364), [#1365](https://github.com/moggieuk/Happy-Hare/pull/1365))
- Add enclosure vent servos controlled by the heater manager, with shared or
  per-gate hardware settings. Group vent setup under **Heated Chamber**, require
  a heater, and correctly report shared vent status and empty heater lists.
  ([#1329](https://github.com/moggieuk/Happy-Hare/pull/1329), [#1339](https://github.com/moggieuk/Happy-Hare/pull/1339), [#1343](https://github.com/moggieuk/Happy-Hare/pull/1343), [#1345](https://github.com/moggieuk/Happy-Hare/pull/1345), [#1349](https://github.com/moggieuk/Happy-Hare/pull/1349))
- Add controller fans that follow the unit's steppers, with an option to also
  run while its enclosure heater is on. ([#1332](https://github.com/moggieuk/Happy-Hare/pull/1332), [#1346](https://github.com/moggieuk/Happy-Hare/pull/1346))
- Add UI visibility controls for fan types and MCU temperature sensors, with
  consistent shared and per-gate fan options. ([#1338](https://github.com/moggieuk/Happy-Hare/pull/1338), [#1343](https://github.com/moggieuk/Happy-Hare/pull/1343))

### Menuconfig and configuration upgrades

- Rename, remove and reorder MMU units through menuconfig, migrating generated
  configuration and saved state. Allow a single unit to choose its Klipper
  object name and reject invalid names at startup. ([#1275](https://github.com/moggieuk/Happy-Hare/pull/1275), [#1277](https://github.com/moggieuk/Happy-Hare/pull/1277), [#1281](https://github.com/moggieuk/Happy-Hare/pull/1281), [#1298](https://github.com/moggieuk/Happy-Hare/pull/1298))
- Configure owned or shared encoders and buffers by object name, including
  components defined in your own configuration. Show known components and the
  capabilities of a shared buffer; fix duplicate buffer-sensor selection.
  This is the final design following the earlier unit-name and owner-list
  changes. ([#1286](https://github.com/moggieuk/Happy-Hare/pull/1286), [#1290](https://github.com/moggieuk/Happy-Hare/pull/1290), [#1292](https://github.com/moggieuk/Happy-Hare/pull/1292), [#1356](https://github.com/moggieuk/Happy-Hare/pull/1356))
- Extend stepper-driver configuration across Blobifier, gear and selector
  motors, generating the appropriate UART/SPI and chip-specific settings.
  Check the bus pins the chosen driver actually needs. ([#1235](https://github.com/moggieuk/Happy-Hare/pull/1235), [#1245](https://github.com/moggieuk/Happy-Hare/pull/1245), [#1250](https://github.com/moggieuk/Happy-Hare/pull/1250),
  [#1253](https://github.com/moggieuk/Happy-Hare/pull/1253), [#1254](https://github.com/moggieuk/Happy-Hare/pull/1254))
- Add per-gear overrides for inherited motor and driver settings on multi-gear
  units. ([#1351](https://github.com/moggieuk/Happy-Hare/pull/1351))
- Expose Bowden homing maximum, toolhead unload safety margin, selector
  microsteps, macro hook overrides, servo settings, Blobifier stepper settings
  and console statistics in menuconfig. ([#1259](https://github.com/moggieuk/Happy-Hare/pull/1259), [#1261](https://github.com/moggieuk/Happy-Hare/pull/1261), [#1263](https://github.com/moggieuk/Happy-Hare/pull/1263), [#1355](https://github.com/moggieuk/Happy-Hare/pull/1355), [#1358](https://github.com/moggieuk/Happy-Hare/pull/1358))
- Make LED effect mappings configurable, including custom effects, static
  colors and empty effects. Supply EMU-specific defaults and fix the fast
  white checking effect on gates. ([#1258](https://github.com/moggieuk/Happy-Hare/pull/1258), [#1263](https://github.com/moggieuk/Happy-Hare/pull/1263), [#1272](https://github.com/moggieuk/Happy-Hare/pull/1272), [#1291](https://github.com/moggieuk/Happy-Hare/pull/1291))
- Validate string and array entries, including park positions; support numeric
  ranges with gaps. Standardize servo settings and restrict maximum servo
  angles to a valid range. ([#1267](https://github.com/moggieuk/Happy-Hare/pull/1267), [#1306](https://github.com/moggieuk/Happy-Hare/pull/1306), [#1358](https://github.com/moggieuk/Happy-Hare/pull/1358), [#1360](https://github.com/moggieuk/Happy-Hare/pull/1360))
- Let saved default choices follow current configuration rules and report
  changes during refresh. Preserve literal semicolons and hand-edited sequence,
  macro and default-map settings; avoid duplicate supplemental parameters.
  Correct form-tip and renamed macro-variable handling in merge upgrades.
  ([#1237](https://github.com/moggieuk/Happy-Hare/pull/1237), [#1255](https://github.com/moggieuk/Happy-Hare/pull/1255), [#1295](https://github.com/moggieuk/Happy-Hare/pull/1295), [#1298](https://github.com/moggieuk/Happy-Hare/pull/1298), [#1330](https://github.com/moggieuk/Happy-Hare/pull/1330))
- Fix multi-unit cutter detection, warn about nonstandard gate counts and
  missing Blobifier stepper pins, and refresh defaults after changes to nested
  configuration definitions. Keep the extruder endstop choice available when a
  toolhead sensor is fitted. ([#1251](https://github.com/moggieuk/Happy-Hare/pull/1251), [#1325](https://github.com/moggieuk/Happy-Hare/pull/1325))
- Improve board-supplied hardware hints, menu ordering, comment readability and
  list spacing. Expand the **Everything** starter's per-gate options.
  ([#1294](https://github.com/moggieuk/Happy-Hare/pull/1294), [#1303](https://github.com/moggieuk/Happy-Hare/pull/1303), [#1318](https://github.com/moggieuk/Happy-Hare/pull/1318), [#1342](https://github.com/moggieuk/Happy-Hare/pull/1342), [#1344](https://github.com/moggieuk/Happy-Hare/pull/1344), [#1348](https://github.com/moggieuk/Happy-Hare/pull/1348), [#1359](https://github.com/moggieuk/Happy-Hare/pull/1359))
- Tidy the encoder and sync-feedback buffer menus, placing the encoder
  virtual-switch option after its gate-endstop distance setting.
  ([#1365](https://github.com/moggieuk/Happy-Hare/pull/1365))
- Clarify that toolhead cutter safety margins apply on both entry and exit.
  ([#1244](https://github.com/moggieuk/Happy-Hare/pull/1244))

### Board and machine profiles

- Correct HTLF gear direction, cam order and drive-stepper defaults. ([#1282](https://github.com/moggieuk/Happy-Hare/pull/1282),
  [#1341](https://github.com/moggieuk/Happy-Hare/pull/1341))
- Use more conservative EMU homing and toolchange defaults. ([#1260](https://github.com/moggieuk/Happy-Hare/pull/1260))
- Correct QuattroBox v2 wiring and hardware generation; make Chameleon X5 a
  general board choice with configurable feature defaults. The original X5
  change was reverted and then reintroduced with corrections. ([#1287](https://github.com/moggieuk/Happy-Hare/pull/1287), [#1307](https://github.com/moggieuk/Happy-Hare/pull/1307),
  [#1321](https://github.com/moggieuk/Happy-Hare/pull/1321), [#1322](https://github.com/moggieuk/Happy-Hare/pull/1322))
- Define the QIDI Box dryer heater and fans. Organize ViViD, KMS and QIDI
  board-supplied hardware and prevent settings from colliding between boards.
  ([#1299](https://github.com/moggieuk/Happy-Hare/pull/1299), [#1300](https://github.com/moggieuk/Happy-Hare/pull/1300), [#1302](https://github.com/moggieuk/Happy-Hare/pull/1302), [#1328](https://github.com/moggieuk/Happy-Hare/pull/1328), [#1331](https://github.com/moggieuk/Happy-Hare/pull/1331))
- Scope ViViD NFC readers and its PTC sensor to the correct unit, and address
  virtual LED chains by unit name. ([#1268](https://github.com/moggieuk/Happy-Hare/pull/1268), [#1276](https://github.com/moggieuk/Happy-Hare/pull/1276))
- Correct EBB board selection and MMB multi-gear pin defaults. Record fan-header
  roles and spare fan pins, and avoid conflicting MMB, TZB and EBB pin defaults.
  ([#1238](https://github.com/moggieuk/Happy-Hare/pull/1238), [#1293](https://github.com/moggieuk/Happy-Hare/pull/1293), [#1347](https://github.com/moggieuk/Happy-Hare/pull/1347), [#1352](https://github.com/moggieuk/Happy-Hare/pull/1352), [#1362](https://github.com/moggieuk/Happy-Hare/pull/1362))

### Changes also merged into main

These changes are included even though they are already present in the main
baseline used for the comparison above.

- Add `average_toolchange_time` configuration for `klipper_estimator` to improve
  print-time estimates. ([#1326](https://github.com/moggieuk/Happy-Hare/pull/1326))
- Remove the analysis-component check that could prevent this setting from
  working because of a startup race. ([#1337](https://github.com/moggieuk/Happy-Hare/pull/1337))

### Developer tools and maintenance

- Expand the simulator with a QuattroBox v2 / Chameleon X5 profile, correct
  multi-unit cutter setup in tests, speed up repeated template rendering and
  refresh benchmark timings. The first benchmark update was reverted before
  being reintroduced. ([#1256](https://github.com/moggieuk/Happy-Hare/pull/1256), [#1296](https://github.com/moggieuk/Happy-Hare/pull/1296), [#1319](https://github.com/moggieuk/Happy-Hare/pull/1319), [#1320](https://github.com/moggieuk/Happy-Hare/pull/1320), [#1323](https://github.com/moggieuk/Happy-Hare/pull/1323), [#1335](https://github.com/moggieuk/Happy-Hare/pull/1335))
- Remove the obsolete sync-state developer probe and fix selector override
  validation. ([#1248](https://github.com/moggieuk/Happy-Hare/pull/1248), [#1289](https://github.com/moggieuk/Happy-Hare/pull/1289))
- Share environment-sensor definitions and support repeated configuration
  includes; add regression coverage for UI visibility references. ([#1314](https://github.com/moggieuk/Happy-Hare/pull/1314), [#1354](https://github.com/moggieuk/Happy-Hare/pull/1354))
- Standardize spelling, add an advisory development spellcheck job, clean up
  headers and unused configuration branches, and remove obsolete Kalico
  template comments. ([#1239](https://github.com/moggieuk/Happy-Hare/pull/1239), [#1241](https://github.com/moggieuk/Happy-Hare/pull/1241), [#1252](https://github.com/moggieuk/Happy-Hare/pull/1252), [#1262](https://github.com/moggieuk/Happy-Hare/pull/1262), [#1274](https://github.com/moggieuk/Happy-Hare/pull/1274))
- Move contributor-agent guidance to shared locations and refresh the
  instructions for configuration, environment sensors and shared components.
  ([#1279](https://github.com/moggieuk/Happy-Hare/pull/1279), [#1280](https://github.com/moggieuk/Happy-Hare/pull/1280), [#1316](https://github.com/moggieuk/Happy-Hare/pull/1316), [#1357](https://github.com/moggieuk/Happy-Hare/pull/1357))
- Synchronize main into development and repair merge ancestry. These PRs carry
  branch history rather than additional features. ([#1223](https://github.com/moggieuk/Happy-Hare/pull/1223), [#1225](https://github.com/moggieuk/Happy-Hare/pull/1225), [#1226](https://github.com/moggieuk/Happy-Hare/pull/1226), [#1270](https://github.com/moggieuk/Happy-Hare/pull/1270),
  [#1271](https://github.com/moggieuk/Happy-Hare/pull/1271), [#1333](https://github.com/moggieuk/Happy-Hare/pull/1333), [#1340](https://github.com/moggieuk/Happy-Hare/pull/1340))

---

## v4.2.0

This covers changes since the v4.1.0 tag, including fixes subsequently merged
into `main`. See the [full release comparison](https://github.com/moggieuk/Happy-Hare/compare/v4.1.0...947d2f152c5702da407a3ba3b5e3fcd8eaf426f6)
and the [development-only comparison](https://github.com/moggieuk/Happy-Hare/compare/70aa90fb9aa18787de445235bd26a0665168c441...947d2f152c5702da407a3ba3b5e3fcd8eaf426f6).

### Upgrade notes

- EMU installs no longer accept `-e` / `--emu`; use `./install.sh -i`. Select **Per-gate MCUs?** in menuconfig to choose separate gate boards or one board for the whole unit. Existing per-gate setups remain the default. ([#1486](https://github.com/moggieuk/Happy-Hare/pull/1486))
- Use `MMU_TEST_FORM_TIP` to test the cutter with its configured motor-current boost. Direct `_MMU_CUT_TIP` calls no longer boost current; the retired cutter-motion command and current-adjustment macros are removed, and installation cleans up the obsolete module link. ([#1475](https://github.com/moggieuk/Happy-Hare/pull/1475), [#1481](https://github.com/moggieuk/Happy-Hare/pull/1481))
- Interactive install option 1 is now **Merge/Refresh**; it imports supported hand-edited values and applies changes made in menuconfig. The separate Merge option is removed. ([#1375](https://github.com/moggieuk/Happy-Hare/pull/1375))
- The Blobifier `skew_correction` variable is removed. Skew is handled automatically; if you used the old value for clearance, add that clearance to `y_offset`, `brush_y_offset` or `shaker_pos_x`. See [Skew & Build Envelope](Skew-Build-Envelope.md). ([#1395](https://github.com/moggieuk/Happy-Hare/pull/1395))
- The default `toolhead_move_error_tolerance` is now 80%, requiring the encoder to observe at least 20% of a final move. Merge/Refresh keeps an existing value. Higher tolerance reduces false failures but can also miss real loading failures. ([#1402](https://github.com/moggieuk/Happy-Hare/pull/1402))
- Unit renames, reorders and gate-count changes preserve surviving gate data at startup. Record renames through the installer, unload before renumbering gates, and restore matching configuration and saved state together. Ambiguous renames and mismatched migration history stop startup. See [State Persistence](Feature-State-Persistence.md). ([#1456](https://github.com/moggieuk/Happy-Hare/pull/1456))
- `extruder_unload_speed` and the two-level sync-feedback speed/boost multipliers now take effect. ([#1370](https://github.com/moggieuk/Happy-Hare/pull/1370), [#1376](https://github.com/moggieuk/Happy-Hare/pull/1376))
- BTT ViViD units now render `filament_always_gripped: 1`, and the upgrade sets it on existing ViViD units. `sync_to_extruder`, `sync_form_tip` and `sync_purge` are then always on, and `MMU_RELEASE` and `MMU_SYNC_GEAR_MOTOR SYNC=0` are refused. ([#1472](https://github.com/moggieuk/Happy-Hare/pull/1472))
- Custom macros that set variables on `_MMU_ERROR_DIALOG` must switch to
  [`MMU_ERROR_DIALOG`](Reference-Commands.md#mmu_error_dialog) with `ABORT`, `MSG`
  and `RESET`. The old macro and its temporary title variable were removed.
  ([#1421](https://github.com/moggieuk/Happy-Hare/pull/1421))

### Filament loading, unloading and motion

- Support a [toolhead cutter before the extruder gears](Macro-Toolhead-Tip-Cutting.md), with fragment pushback, cut checks and a shortened Bowden unload. Without MMU gear assistance, the fragment needs manual clearing; runout pauses before loading replacement filament. `MMU_CALIBRATE_TOOLHEAD CUT=1` is unavailable for this arrangement. ([#1473](https://github.com/moggieuk/Happy-Hare/pull/1473))
- Retract filament once after the final cutting stroke, for both repeated toolhead cuts and servo-cutter retries. Restore boosted cutting current even when tip forming fails. ([#1474](https://github.com/moggieuk/Happy-Hare/pull/1474), [#1475](https://github.com/moggieuk/Happy-Hare/pull/1475), [#1478](https://github.com/moggieuk/Happy-Hare/pull/1478))
- Track actual parking retraction per extruder across restarts so cut fragments and subsequent load lengths stay accurate. Standalone loads fill and optionally purge the nozzle, then leave `toolchange_retract` retracted to reduce ooze; the next unload no longer retracts twice. ([#1477](https://github.com/moggieuk/Happy-Hare/pull/1477))
- Skip tip forming when no tip-forming macro is configured. ([#1391](https://github.com/moggieuk/Happy-Hare/pull/1391))
- Restore the in-print loaded check: a failed toolchange must be completed before `RESUME`, and an enabled sensor reporting empty after a completed load pauses the print. ([#1396](https://github.com/moggieuk/Happy-Hare/pull/1396))
- Keep parking, Blobifier and cutter moves within axis limits under skew correction and gcode offsets. Correct z-hop ramp centers and position restores. `_SAFE_G1` now covers the cut strokes too, rejects corrections above 5 mm, and restores cutting current after errors. Mechanical cutter clearance still needs checking. ([#1395](https://github.com/moggieuk/Happy-Hare/pull/1395), [#1397](https://github.com/moggieuk/Happy-Hare/pull/1397), [#1401](https://github.com/moggieuk/Happy-Hare/pull/1401))
- Add [`MMU_CHECK_POSITION`](Reference-Commands.md#mmu_check_position) to check coordinates throughout the Z range, optionally raising an error for start-print checks. The temporary automatic `MMU_CHECK_POSITIONS` command was removed. ([#1397](https://github.com/moggieuk/Happy-Hare/pull/1397), [#1400](https://github.com/moggieuk/Happy-Hare/pull/1400))
- After a compression-buffer test confirms extruder grip, skip the encoder percentage-shortfall check for that load. Retain the no-movement check for moves long enough to measure. ([#1403](https://github.com/moggieuk/Happy-Hare/pull/1403), [#1404](https://github.com/moggieuk/Happy-Hare/pull/1404))
- Add opt-in `toolhead_unload_test`: preserve current behavior (`0`), warn (`1`), or pause on failure during a print (`2`). Sensor-clearing distance can reveal a missed cut or slipping unload. See [Unload validation](Feature-Tip-Forming.md#unload-validation). ([#1439](https://github.com/moggieuk/Happy-Hare/pull/1439))
- Keep filament gripped after `MMU_TEST_MOVE GRIP=1` and correct the degree symbol in servo-selector calibration summaries. ([#1424](https://github.com/moggieuk/Happy-Hare/pull/1424), [#1426](https://github.com/moggieuk/Happy-Hare/pull/1426))
- Servo-cam selectors release filament by moving to another gate's angle, set per gate by `selector_release_gates` (default: the next gate), instead of halfway between gates. A fixed `servo_release_angle` still takes precedence; clear a saved one with `MMU_CALIBRATE_SERVO_SELECTOR RESET_RELEASE=1`. MMX and Pico MMU can now turn off `filament_always_gripped`, and Pico's sync settings then follow it instead of being forced on. Servo, rotary and ERCF/Tradrack selectors grip the selected gate before the gear syncs (for example at print start, where ERCF/Tradrack with `sync_to_extruder` now lower the servo), and don't sync if the grip fails. `MMU_RELEASE` stops the gear syncing and cancels an `MMU_SYNC_GEAR_MOTOR` sync, which now warns when it can't sync. See [Servo-cam selectors](Calibration-Selector.md#servo-cam-selectors). ([#1469](https://github.com/moggieuk/Happy-Hare/pull/1469))
- Correct the optional G-code unload sequence to unload the Bowden tube and park filament at the same position as the built-in sequence. ([#1443](https://github.com/moggieuk/Happy-Hare/pull/1443), [#1444](https://github.com/moggieuk/Happy-Hare/pull/1444))
- Allow Blobifier parking on homed printers without QGL. Apply its configured low-print-height descent override when the tray is unsafe. Restore nozzle temperature after raising it for a purge. Blobifier no longer adjusts buffer tension after each blob, as Happy Hare adjusts it after loading; `MMU_SYNC_FEEDBACK ADJUST_TENSION=1` now keeps gear synchronization. Add `brush_clearance_x` for the X gap kept from the brush (default 20 mm, the previous fixed value). ([#1427](https://github.com/moggieuk/Happy-Hare/pull/1427), [#1428](https://github.com/moggieuk/Happy-Hare/pull/1428), [#1433](https://github.com/moggieuk/Happy-Hare/pull/1433), [#1447](https://github.com/moggieuk/Happy-Hare/pull/1447), [#1462](https://github.com/moggieuk/Happy-Hare/pull/1462), [#1465](https://github.com/moggieuk/Happy-Hare/pull/1465))
- Add [extra purge on a material change](Feature-Purging.md#extra-purge-on-a-material-change), with family matching and configurable material-specific volumes. ([#1442](https://github.com/moggieuk/Happy-Hare/pull/1442))
- For initial loads and standalone loads with Happy Hare-controlled purging, heat for remembered residual filament before returning to the incoming filament temperature. Mid-print changes remain slicer-controlled. Heating and `MMU_COLD_PULL` now target the MMU-configured extruder rather than whichever extruder is active; `printer.mmu.extruder_name` exposes that choice. ([#1434](https://github.com/moggieuk/Happy-Hare/pull/1434), [#1448](https://github.com/moggieuk/Happy-Hare/pull/1448))
- After a custom `user_park_move_macro`, finish the return to the last or next X/Y position at `park_travel_speed` before lowering Z. This prevents a slow diagonal return at lift speed when the custom macro leaves the toolhead parked. See [Return to Print Movement](Toolchange-Movement.md#return-to-print-movement). ([#1461](https://github.com/moggieuk/Happy-Hare/pull/1461))

### Sync feedback and autotune

- Allow `gate_endstop_to_encoder` tuning with shared-exit homing and negative offsets for an encoder before the gate endstop. Correct encoder dead-space calculations and the filament-locating move used by linear-selector blockage recovery. ([#1490](https://github.com/moggieuk/Happy-Hare/pull/1490), [#1491](https://github.com/moggieuk/Happy-Hare/pull/1491))
- Expose [`printer.mmu.sync_feedback_rd_correction`](Reference-Printer-Variables.md#sync-feedback-flowguard-and-tangle-prevention), the percentage change in tuned gear `rotation_distance` from the gate's starting calibration. [`MMU_SYNC_FEEDBACK`](Reference-Commands.md#mmu_sync_feedback) also reports the tuned value and percentage, and rotation-distance autotune logs show four decimal places and the percentage change. ([#1460](https://github.com/moggieuk/Happy-Hare/pull/1460))
- Reset the tuned baseline on gate changes so flow-rate reporting uses the selected gate's calibration. With `autotune_rotation_distance` enabled, save only confident tuning results; short gate segments no longer overwrite calibration with an uncertain candidate. ([#1460](https://github.com/moggieuk/Happy-Hare/pull/1460))
- Report a compact autotune summary at print end when settings changed, including gear rotation distance and Bowden length per gate, plus encoder resolution per unit. The summary includes the final gate's saved tuning result. No new configuration options are required. ([#1460](https://github.com/moggieuk/Happy-Hare/pull/1460))

### Sensors, errors and recovery

- Make pause dialogs readable across supported interfaces, with context, gate-specific reasons and a **To fix** action. Put **UNLOCK** first in the recovery workflow; expose `pause_hint` for custom UIs and render the final dialog directly with a fixed title. Improve bypass recovery, multiline text and special-character handling. ([#1412](https://github.com/moggieuk/Happy-Hare/pull/1412), [#1413](https://github.com/moggieuk/Happy-Hare/pull/1413), [#1415](https://github.com/moggieuk/Happy-Hare/pull/1415), [#1417](https://github.com/moggieuk/Happy-Hare/pull/1417), [#1418](https://github.com/moggieuk/Happy-Hare/pull/1418), [#1419](https://github.com/moggieuk/Happy-Hare/pull/1419), [#1420](https://github.com/moggieuk/Happy-Hare/pull/1420), [#1421](https://github.com/moggieuk/Happy-Hare/pull/1421))
- Handled Klipper errors during in-print load, unload, toolchange and runout recovery now pause with the MMU dialog rather than ending the print. A refused resume or repeated pause can show the dialog again, including after a UI closes it with X. ([#1414](https://github.com/moggieuk/Happy-Hare/pull/1414), [#1422](https://github.com/moggieuk/Happy-Hare/pull/1422))
- Clarify invalid gate lists, slicer-tool and purge-volume counts, and the fan-assist setting in error messages. ([#1427](https://github.com/moggieuk/Happy-Hare/pull/1427))
- Fix toolhead hall endstops and support filament switches on older Klipper without the debounce-button API. The Blobifier bucket button still needs a Klipper version supporting its configured `debounce_delay`. ([#1425](https://github.com/moggieuk/Happy-Hare/pull/1425), [#1457](https://github.com/moggieuk/Happy-Hare/pull/1457))
- Accept fractional `event_delay` values correctly. Add the shared `sensor_min_debounce_delay` (default 0, maximum 1 second) to recheck runout/insert/remove events after switch bounce settles. See [Sensors](Feature-Sensors.md#event-timing). ([#1458](https://github.com/moggieuk/Happy-Hare/pull/1458), [#1459](https://github.com/moggieuk/Happy-Hare/pull/1459))
- Log FlowGuard activation when buffer monitoring is enabled without encoder monitoring. ([#1398](https://github.com/moggieuk/Happy-Hare/pull/1398))

### Spools, metadata and preprocessing

- Create a Spoolman filament when an NFC tag color has no existing match; abort an unfinished PN532 scan when no tag is found to prevent I2C hangs. ([#1368](https://github.com/moggieuk/Happy-Hare/pull/1368), [#1374](https://github.com/moggieuk/Happy-Hare/pull/1374))
- Fetch newly added Spoolman spools before sending gate-map updates. ([#1431](https://github.com/moggieuk/Happy-Hare/pull/1431))
- Make exact-color automapping also match material, ignoring case. Unset gate material or unknown slicer material still allows a color-only match. ([#1436](https://github.com/moggieuk/Happy-Hare/pull/1436))
- Recognize Orca-based Creality Print G-code. Extract `.ufp` uploads before preprocessing; the extracted file still needs a supported slicer generator comment for Happy Hare token processing. ([#1432](https://github.com/moggieuk/Happy-Hare/pull/1432), [#1437](https://github.com/moggieuk/Happy-Hare/pull/1437))
- Build `printer.mmu.active_filament` from the selected gate’s current metadata. Save bypass metadata across restarts and expose edits immediately; clear it on bypass unload, reset or selection of a real gate. ([#1449](https://github.com/moggieuk/Happy-Hare/pull/1449))
- Add persisted `gate_remaining_weight` and `gate_initial_weight` in net grams, supplied by Spoolman or `MMU_GATE_MAP WEIGHT=... INITIAL_WEIGHT=...`. Add `espooler_full_spool_power` for optional weight-based gear-move power scaling, with a spool refresh at each load. See [eSpooler](Feature-Espooler.md#spool-weight-compensation). ([#1450](https://github.com/moggieuk/Happy-Hare/pull/1450))
- Start the eSpooler enable pin at its configured value. Avoid rewind on the final blind eject move, while retaining rewind when homing to an entry sensor. ([#1441](https://github.com/moggieuk/Happy-Hare/pull/1441), [#1451](https://github.com/moggieuk/Happy-Hare/pull/1451))
- Save swap statistics as plain numbers so they reload correctly after restart. Already-corrupted Kalico statistics entries still need manual repair or removal from the variables file. ([#1430](https://github.com/moggieuk/Happy-Hare/pull/1430))

### Drying and configuration

- Import supported optional fan, vent-servo and eject-button pins during Merge/Refresh when their saved menuconfig pins are blank. Preserve temperature-sensor limits and import per-gate report times and hand-edited MCU serial/CAN connections into menuconfig. ([#1476](https://github.com/moggieuk/Happy-Hare/pull/1476), [#1479](https://github.com/moggieuk/Happy-Hare/pull/1479), [#1487](https://github.com/moggieuk/Happy-Hare/pull/1487))
- Add optional `heater_pause_temp` to turn drying heaters off or lower their targets during a print pause. The default (`-1`) keeps drying unchanged; `0` turns heat off and positive values limit the temperature. Active drying targets return on resume, with material caps preserved; the drying timer keeps running. See [Drying during a print pause](Feature-Environment-Manager.md#drying-during-a-print-pause). ([#1468](https://github.com/moggieuk/Happy-Hare/pull/1468))
- Cap shared-heater drying temperature by every gate holding filament, including gates not selected for drying. Add experimental `heater_rotate_in_print` for background rotation of empty idle gates on supported independent-gear machines; it remains off by default. See [Heater & Environment Manager](Feature-Environment-Manager.md#spool-rotation). ([#1327](https://github.com/moggieuk/Happy-Hare/pull/1327))
- Preserve custom temperature-sensor and TMC driver options during Refresh, rebuilding affected sections when sensor or driver type changes. Preserve default vendor, TD, TD-1 color, RFID and spool-weight lists. Render `diag1_pin` for TMC2130, TMC2240 and TMC5160 drivers instead of `diag_pin`, which Klipper rejects for them. ([#1405](https://github.com/moggieuk/Happy-Hare/pull/1405), [#1446](https://github.com/moggieuk/Happy-Hare/pull/1446), [#1450](https://github.com/moggieuk/Happy-Hare/pull/1450), [#1452](https://github.com/moggieuk/Happy-Hare/pull/1452), [#1466](https://github.com/moggieuk/Happy-Hare/pull/1466))
- Allow an existing user-owned `[save_variables]` section instead of generating a second one; keep the configured path consistent with its filename. ([#1455](https://github.com/moggieuk/Happy-Hare/pull/1455))
- Make the filament catchment-buffer option take effect in generated unit configuration. ([#1438](https://github.com/moggieuk/Happy-Hare/pull/1438))
- Allow `./install.sh -g` to raise the default 12-gate limit per unit, and keep a v4 upgrade on v4 even when started with `-b v3`. ([#1388](https://github.com/moggieuk/Happy-Hare/pull/1388), [#1429](https://github.com/moggieuk/Happy-Hare/pull/1429))
- Improve Merge/Refresh progress and comparisons; preserve selected custom values while prompts are hidden. Reorganize tip forming, purging and kinematics menus, link macro settings, expose encoder/eSpooler tuning and show the target configuration option. Move help links to this documentation site. Edit numeric heater, TD-1 and tip-park settings as numbers; existing quoted values still load. ([#1380](https://github.com/moggieuk/Happy-Hare/pull/1380), [#1384](https://github.com/moggieuk/Happy-Hare/pull/1384), [#1392](https://github.com/moggieuk/Happy-Hare/pull/1392), [#1393](https://github.com/moggieuk/Happy-Hare/pull/1393), [#1394](https://github.com/moggieuk/Happy-Hare/pull/1394), [#1406](https://github.com/moggieuk/Happy-Hare/pull/1406), [#1407](https://github.com/moggieuk/Happy-Hare/pull/1407), [#1408](https://github.com/moggieuk/Happy-Hare/pull/1408), [#1410](https://github.com/moggieuk/Happy-Hare/pull/1410), [#1440](https://github.com/moggieuk/Happy-Hare/pull/1440), [#1471](https://github.com/moggieuk/Happy-Hare/pull/1471))

### Developer tools and maintenance

- Play complete G-code jobs in the simulator with `/print job`, including preprocessing, toolchanges, pause/resume and cancel. Add cutter and entry-sensor coverage to the default profile, correct simulated motion and seed servo angles and Bowden calibration for the selected hardware. ([#1482](https://github.com/moggieuk/Happy-Hare/pull/1482), [#1483](https://github.com/moggieuk/Happy-Hare/pull/1483), [#1484](https://github.com/moggieuk/Happy-Hare/pull/1484), [#1485](https://github.com/moggieuk/Happy-Hare/pull/1485))
- Fix growing simulator memory use and slow console exit during long sessions; update the per-gate MCU test comment to match the new configuration option. ([#1488](https://github.com/moggieuk/Happy-Hare/pull/1488), [#1489](https://github.com/moggieuk/Happy-Hare/pull/1489))
- Improve test progress, interpreter selection, memory use and benchmark reporting; warn about full-suite runtime on a Raspberry Pi. ([#1381](https://github.com/moggieuk/Happy-Hare/pull/1381), [#1382](https://github.com/moggieuk/Happy-Hare/pull/1382), [#1383](https://github.com/moggieuk/Happy-Hare/pull/1383), [#1385](https://github.com/moggieuk/Happy-Hare/pull/1385), [#1386](https://github.com/moggieuk/Happy-Hare/pull/1386), [#1387](https://github.com/moggieuk/Happy-Hare/pull/1387))
- Refresh the simulator console LED display eight times per second and add a Moonraker-compatible API for testing with a real Mainsail UI. ([#1409](https://github.com/moggieuk/Happy-Hare/pull/1409), [#1416](https://github.com/moggieuk/Happy-Hare/pull/1416))
- Remove obsolete kconfiglib change markers and set the application version to 4.2.0. ([#1411](https://github.com/moggieuk/Happy-Hare/pull/1411), [#1423](https://github.com/moggieuk/Happy-Hare/pull/1423))
- Synchronize main into development; these merges add no separate user-facing feature. ([#1377](https://github.com/moggieuk/Happy-Hare/pull/1377), [#1378](https://github.com/moggieuk/Happy-Hare/pull/1378), [#1399](https://github.com/moggieuk/Happy-Hare/pull/1399))

## v4.3.0

The headline addition in Happy Hare v4.3.0 is **Happy-Hare-Console**, an
interactive browser interface for controlling your MMU, watching it work and
replaying recorded toolchanges.

These notes cover changes since the v4.2.0 tag, including fixes merged into
`main` during development. See the
[full release comparison](https://github.com/moggieuk/Happy-Hare/compare/v4.2.0...v4.3.0).

### Happy-Hare-Console

The new [Happy Hare Console](Happy-Hare-Console.md) is a separate application,
installed beside Mainsail or Fluidd and connected through Moonraker. It brings
MMU operation, configuration and diagnosis together in one interface:

- **Watch the filament path:** see every unit, spool, selector, gear, sensor,
  buffer, cutter and extruder, drawn from your machine's configuration. Follow
  filament movement, cut fragments, residual filament and purging, with live
  gate colors, bypass state, temperature and humidity.
- **Replay and share a toolchange:** follow live telemetry, pause, step through
  individual moves, scrub the timeline or open a saved recording without a
  printer. A movement trace explains each step; a toolhead view shows parking,
  cutting and purge paths alongside their heights and configured positions.
- **Operate the MMU:** select, load, unload, preload, eject and check gates
  from spool menus; use NFC and TD-1 controls; respond to macro prompts and
  pause dialogs; or send commands from the built-in command window.
- **Manage tools and spools:** edit tool-to-gate mappings and EndlessSpool
  groups visually, browse and filter the Spoolman library, and drag spools
  onto gates to assign their filament information.
- **Tune and diagnose:** inspect or toggle sensors, edit runtime parameters
  and macro variables, and click dimensions or toolhead positions to find
  their settings. Runtime edits are temporary; save successful values in
  your configuration.
- **Make the display your own:** arrange panels, choose scene and playback
  settings, and retain preferences across sessions. Try the same interface
  against the simulator, including switching profiles or uploading your
  configuration.

See [installation instructions](Happy-Hare-Console.md#installing-it-on-your-printer).
The Console has its own [repository and releases](https://github.com/moggieuk/Happy-Hare-Console):
its installer downloads a built release, creates an nginx site and registers
Moonraker updates. Enable telemetry for motion animation; live status and saved
recording playback also work without it.

### Upgrade notes

- Re-run the Happy Hare installer after updating, then restart
  Klipper and Moonraker. Motion recording requires the `[mmu_telemetry]`
  Moonraker component and Moonraker v0.9.0 or later. Install the Console
  separately using the instructions above.
- **Blobifier purge amount:** Blobifier now purges the volume Happy Hare
  calculates, so it always includes toolhead residual filament and the cut
  fragment, and no longer purges a fixed 150mm when the slicer passes no purge
  volumes. A load to an unknown tool or the bypass no longer purges the largest
  value in the purge matrix, and purge lengths are no longer rounded up to a
  whole mm. Its `purge_length`, `purge_length_modifier` and
  `include_extruder_residual` variables are removed; the installer moves a
  `purge_length_modifier` to the new `purge_volume_multiplier`. `_MMU_PURGE`'s
  `variable_extra_purge_length` is renamed `variable_purge_length_addition`.
  ([#1698](https://github.com/moggieuk/Happy-Hare/pull/1698))
- **Custom macro compatibility:** Rename the cut-fragment status field from
  `filament_remaining` to `filament_cut_fragment`. Update
  `printer.mmu.filament_remaining` to `printer.mmu.filament_cut_fragment` and
  `printer["mmu_extruder <name>"].filament_remaining` to
  `printer["mmu_extruder <name>"].filament_cut_fragment` in custom macros or UI
  integrations; the old status key is no longer available. The value is the
  filament left by a tip cut, excluding calibrated residual filament.
  `extruder_filament_remaining` (cut fragment plus calibrated residual),
  `filament_remaining_color`, `filament_remaining_material` and
  `filament_remaining_temp` are unchanged. Previously saved cut-fragment values
  still load, and the legacy `mmu_state_filament_remaining` saved variable
  remains available for existing UIs.
  ([#1510](https://github.com/moggieuk/Happy-Hare/pull/1510))

- Store installer configuration backups in `HH-backups` under the Klipper configuration directory and move legacy timestamped backups there during installation. [Backup recovery](GettingStarted-Installer-Configurator.md#recovering-configuration-from-a-backup) accepts both locations and preserves multi-unit configurations together. ([#1652](https://github.com/moggieuk/Happy-Hare/pull/1652))

- **MMU servo cutter:** `variable_blade_pos` replaces `variable_feed_length`.
  The blade position is measured from the gate homing endstop, positive toward
  the toolhead, rather than from the parked filament. Review this distance
  when upgrading. The installer converts the old value when the first unit's
  gate parking distance is available; otherwise it warns you to check the new
  setting. The cutter now homes before positioning and compensates for
  encoder overshoot. Custom sequences can use `_MMU_STEP_LOAD_GATE TARGET=...`
  to position relative to that endstop. ([#1625](https://github.com/moggieuk/Happy-Hare/pull/1625))
- **TD-1 commands:** use `MMU_TD1 OFFPATH=1` for the off-path scanner; this
  replaces `SHARED=1`. A scanner shared in the Bowden path is still addressed
  by its gate. ([#1663](https://github.com/moggieuk/Happy-Hare/pull/1663))
- **Bypass on multi-unit printers:** a printer has one bypass and one unit
  owns it: the unit with `show_bypass: 1`, otherwise the first unit whose
  selector has a calibrated bypass position, otherwise the bypass is
  standalone and uses the first unit's extruder, toolhead and sensors. A
  bypass position calibrated on any other unit is no longer selected, and a
  startup message says so. Single-unit printers are unaffected.
  ([#1714](https://github.com/moggieuk/Happy-Hare/pull/1714))

### Motion telemetry and live status

- Add [motion telemetry](Feature-Telemetry.md): Happy Hare records what the MMU does and a Moonraker component (`[mmu_telemetry]`, Moonraker v0.9.0 or later) relays and records it. Control recording with [`MMU_TELEMETRY`](Reference-Commands.md#mmu_telemetry) `MODE=off|on|toolchange` or the `default_telemetry_mode` option (default `off`), and read it as `printer.mmu.telemetry_mode`. Adds the `homing` and `config_changes` status keys and records the servo cutter at the MMU. Re-run the installer and restart Klipper and Moonraker when upgrading. The `log_level` 4 (developer) level is removed: a saved `4` still loads and logs as trace. ([#1480](https://github.com/moggieuk/Happy-Hare/pull/1480))

- Record filament position, translucent filament colors, bypass ownership and
  filament, shared NFC tags, TD-1 scanners and measured colors, extruder heater
  targets, and changes to gate maps and runtime configuration. Include servo
  cutter variables and Blobifier's brush, shaker and working heights for replay.
  The session also carries each extruder's nozzle diameter, the toolhead
  display name, the cut macro's retract, pushback and rip lengths, and the MMU
  cutter's cut length.
  ([#1572](https://github.com/moggieuk/Happy-Hare/pull/1572), [#1605](https://github.com/moggieuk/Happy-Hare/pull/1605), [#1624](https://github.com/moggieuk/Happy-Hare/pull/1624), [#1626](https://github.com/moggieuk/Happy-Hare/pull/1626), [#1630](https://github.com/moggieuk/Happy-Hare/pull/1630), [#1648](https://github.com/moggieuk/Happy-Hare/pull/1648), [#1650](https://github.com/moggieuk/Happy-Hare/pull/1650), [#1651](https://github.com/moggieuk/Happy-Hare/pull/1651), [#1656](https://github.com/moggieuk/Happy-Hare/pull/1656), [#1709](https://github.com/moggieuk/Happy-Hare/pull/1709), [#1710](https://github.com/moggieuk/Happy-Hare/pull/1710), [#1713](https://github.com/moggieuk/Happy-Hare/pull/1713), [#1721](https://github.com/moggieuk/Happy-Hare/pull/1721))
- Capture toolhead paths during MMU commands, including combined travel and
  extrusion moves and toolhead acceleration. Record state changes even when
  no subsequent motion event occurs, reduce recording overhead and mark batches
  truncated by the recording limit. Correct the recording filename shown in
  `MMU_TELEMETRY` help. Leave a command to Klipper when observing it fails,
  support Klipper versions that renamed `absolute_extrude`, and do not record
  the outcome of a move already underway when a capture begins. ([#1560](https://github.com/moggieuk/Happy-Hare/pull/1560), [#1620](https://github.com/moggieuk/Happy-Hare/pull/1620), [#1643](https://github.com/moggieuk/Happy-Hare/pull/1643), [#1644](https://github.com/moggieuk/Happy-Hare/pull/1644), [#1645](https://github.com/moggieuk/Happy-Hare/pull/1645), [#1647](https://github.com/moggieuk/Happy-Hare/pull/1647), [#1675](https://github.com/moggieuk/Happy-Hare/pull/1675), [#1676](https://github.com/moggieuk/Happy-Hare/pull/1676), [#1731](https://github.com/moggieuk/Happy-Hare/pull/1731))
- Expose `filament_position_live` while motion is underway, including unsynced
  extruder moves, and retain it between MMU commands. Report drive sync mode,
  paused-extruder heater shutdown and idle-timeout timing; only publish the
  idle-timeout deadline while paused. Round reported filament lengths to two
  decimal places. ([#1583](https://github.com/moggieuk/Happy-Hare/pull/1583), [#1585](https://github.com/moggieuk/Happy-Hare/pull/1585), [#1593](https://github.com/moggieuk/Happy-Hare/pull/1593), [#1599](https://github.com/moggieuk/Happy-Hare/pull/1599), [#1601](https://github.com/moggieuk/Happy-Hare/pull/1601), [#1610](https://github.com/moggieuk/Happy-Hare/pull/1610), [#1613](https://github.com/moggieuk/Happy-Hare/pull/1613), [#1617](https://github.com/moggieuk/Happy-Hare/pull/1617), [#1622](https://github.com/moggieuk/Happy-Hare/pull/1622))

### Spool management, NFC and TD-1

- Add opt-in [automatic EndlessSpool groups](Feature-Endless-Spool-Runout.md#automatic-groups-from-the-gate-map) with `endless_spool_auto_groups` (default `0`). Gates with matching material and RGB color back each other up, following gate-map, Spoolman and NFC updates. Empty gates retain their matching replacements; refilled gates without metadata stay separate. Manual `GROUPS=` assignments are rejected while enabled. ([#1511](https://github.com/moggieuk/Happy-Hare/pull/1511))

- Add the [`spool_created` macro event](Macro-State-Change-Hooks.md#reacting-to-a-newly-created-spool) when a scanned tag creates a Spoolman spool, with `SPOOLID` and `GATE` (`-1` for a shared reader awaiting assignment). Handle it through `user_mmu_event_extension`; known-spool lookups do not emit it. ([#1504](https://github.com/moggieuk/Happy-Hare/pull/1504))

- Support Spoolman 0.27's native NFC/RFID tags, automatically migrating legacy
  `RFID` extra-field associations. Provide explicit migration and dry-run
  commands through `MMU_SPOOLMAN_TAG`, including migration back to extra fields.
  See [Spoolman tag storage](Feature-Spoolman.md#where-tag-uids-are-stored).
  ([#1536](https://github.com/moggieuk/Happy-Hare/pull/1536))
- Fill scanned filament details from SpoolmanDB for every brand, correct NDEF
  tag reads and TigerTag registry subscription handling, and reset the RC522
  field before selecting a tag. ([#1505](https://github.com/moggieuk/Happy-Hare/pull/1505), [#1562](https://github.com/moggieuk/Happy-Hare/pull/1562), [#1563](https://github.com/moggieuk/Happy-Hare/pull/1563), [#1604](https://github.com/moggieuk/Happy-Hare/pull/1604))
- Add the PN532 [`MMU_NFC GAIN=1` diagnostic](Feature-NFC.md#checking-pn532-receiver-gain) to compare live receiver gain with `rx_gain`. Preserve configured gain across tag activation and reject overlapping reader transactions. ([#1642](https://github.com/moggieuk/Happy-Hare/pull/1642))

- Connect PN532 readers to hardware UART ports on a Klipper MCU running PN532
  UART bridge firmware, as one shared reader or one for each gate. Host
  serial, I2C and SPI readers work as before. ([#1707](https://github.com/moggieuk/Happy-Hare/pull/1707))
- Publish a shared NFC reader's held tag and discard timing. Publish the complete
  staged off-path TD-1 measurement as `pending_td1`, and let `MMU_TD1 READ=1`
  report a scanner's current reading. See [TD-1](Feature-TD1.md).
  ([#1650](https://github.com/moggieuk/Happy-Hare/pull/1650), [#1663](https://github.com/moggieuk/Happy-Hare/pull/1663))
- Handle multicolor Spoolman spools, initialize the filament lookup service
  correctly, and report nonexistent spool IDs without sending an invalid gate
  map. Clear the old gate when its spool moves to another gate. Recommend
  `off` or `push` mode in the installer, with cautions for `readonly` and `pull`.
  ([#1575](https://github.com/moggieuk/Happy-Hare/pull/1575), [#1632](https://github.com/moggieuk/Happy-Hare/pull/1632), [#1635](https://github.com/moggieuk/Happy-Hare/pull/1635), [#1636](https://github.com/moggieuk/Happy-Hare/pull/1636), [#1659](https://github.com/moggieuk/Happy-Hare/pull/1659))
- Preserve assigned filament metadata after a failed pickup and for unknown
  gates in `lane_data`; publish cleared attributes and refreshed RGB colors
  when a gate becomes empty. Bulk `MMU_TTG_MAP MAP=` changes now update the
  selected tool and slicer colors consistently with individual remaps.
  ([#1509](https://github.com/moggieuk/Happy-Hare/pull/1509), [#1533](https://github.com/moggieuk/Happy-Hare/pull/1533), [#1540](https://github.com/moggieuk/Happy-Hare/pull/1540), [#1590](https://github.com/moggieuk/Happy-Hare/pull/1590), [#1640](https://github.com/moggieuk/Happy-Hare/pull/1640))

### Filament handling, purging and recovery

- Support OrcaSlicer color-mixing metadata: remove virtual mixed slots from
  filament metadata and purge-volume tables so they do not cause false
  "too many extruders" errors. Physical tools remain the tools used by the MMU.
  ([#1611](https://github.com/moggieuk/Happy-Hare/pull/1611))
- Make the simple purge macro independent of the `M221` extrusion multiplier
  and restore that multiplier afterward. Add `variable_purge_length_addition`
  for a fixed extra filament length beyond the calculated purge volume.
  Purge residual filament and cut fragments on extruder-only and bypass loads,
  and purge on load even when no tool is mapped to the gate.
  ([#1574](https://github.com/moggieuk/Happy-Hare/pull/1574), [#1654](https://github.com/moggieuk/Happy-Hare/pull/1654), [#1672](https://github.com/moggieuk/Happy-Hare/pull/1672))
- Add `purge_volume_multiplier` to scale the purge matrix value for each
  toolchange, and use the extruder's `filament_diameter` when calculating
  purge volumes. Blobifier purges the calculated volume in place of its own
  matrix lookup, and both purge macros report the length purged.
  ([#1698](https://github.com/moggieuk/Happy-Hare/pull/1698))
- Update residual filament color and material after purging; leave unknown
  residual color empty so UIs can show their default gray.
  ([#1623](https://github.com/moggieuk/Happy-Hare/pull/1623), [#1639](https://github.com/moggieuk/Happy-Hare/pull/1639))
- Add the opt-in `bowden_move_chunk` option (default `0`, off) to split the
  fast Bowden move into chunks and check the encoder after each, so a snagged
  filament stops the load or unload early rather than being ground by the
  gear. See [encoder move validation](Feature-Encoder.md).
  ([#1690](https://github.com/moggieuk/Happy-Hare/pull/1690))
- Load from the extruder gears when a cut fragment covers the toolhead sensor,
  in place of reporting a sensor malfunction, and do not take the fragment for
  a loaded tool after a restart, `MMU_RECOVER` or `RESUME`. Every recorded cut
  fragment now has a position, published as `filament_cut_fragment_position`.
  ([#1679](https://github.com/moggieuk/Happy-Hare/pull/1679), [#1711](https://github.com/moggieuk/Happy-Hare/pull/1711))
- Suspend extruder entry and toolhead sensor events during a load or unload,
  and ignore events that arrive late or disagree with the sensor. This removes
  the false "sensor malfunction" report after an unload with a Hall extruder
  sensor, and a bypass unload that reloaded its filament. Home to
  `mmu_gear_touch` under the name the configuration registers.
  ([#1678](https://github.com/moggieuk/Happy-Hare/pull/1678), [#1682](https://github.com/moggieuk/Happy-Hare/pull/1682))
- Make bypass handling consistent across `MMU_SELECT_BYPASS`, recovery, the
  sensor map and status, and allow `MMU_CALIBRATE_SELECTOR BYPASS=1` on a
  linear selector without a bypass position. A failed bypass load now leaves
  the state the toolhead sensor reads, so `MMU_LOAD` can be retried without
  `MMU_RECOVER`. ([#1714](https://github.com/moggieuk/Happy-Hare/pull/1714), [#1716](https://github.com/moggieuk/Happy-Hare/pull/1716))
- Require an explicit estimate and an encoder for collision Bowden
  calibration (`MMU_CALIBRATE_BOWDEN COLLISION=1`), and return the filament to
  the gate after each attempt, including a failed one, so it is no longer
  ejected. ([#1677](https://github.com/moggieuk/Happy-Hare/pull/1677))
- Turn the extruder heater off again after `MMU_LOAD`, `MMU_UNLOAD` or
  `MMU_EJECT` run in a locked pause. Use a changed `park_toolchange` retraction
  without restarting Klipper. Log pressure advance changes at info level, and
  stop reporting `EXTRUDER_ONLY` as an undefined variable when forming a tip.
  ([#1694](https://github.com/moggieuk/Happy-Hare/pull/1694), [#1696](https://github.com/moggieuk/Happy-Hare/pull/1696), [#1699](https://github.com/moggieuk/Happy-Hare/pull/1699), [#1715](https://github.com/moggieuk/Happy-Hare/pull/1715))
- Clamp toolhead cutter safety margins to axis limits, and release MMU gear
  tension after a cut before the extruder gears.
  ([#1553](https://github.com/moggieuk/Happy-Hare/pull/1553), [#1670](https://github.com/moggieuk/Happy-Hare/pull/1670))
- Correct Bowden-length scaling after gear rotation-distance calibration and
  avoid changing a shared Bowden length for per-gate rotation distances. Base
  reported sync-feedback flow rate on calibrated gear rotation distance.
  ([#1555](https://github.com/moggieuk/Happy-Hare/pull/1555), [#1559](https://github.com/moggieuk/Happy-Hare/pull/1559))
- Restore bypass selection after restart when it has no selector position;
  avoid releasing and gripping again when selecting the current gate. Report
  linear-servo selector grip, and avoid shutdown when a noncritical selector
  MCU disconnects. ([#1521](https://github.com/moggieuk/Happy-Hare/pull/1521), [#1528](https://github.com/moggieuk/Happy-Hare/pull/1528), [#1529](https://github.com/moggieuk/Happy-Hare/pull/1529), [#1556](https://github.com/moggieuk/Happy-Hare/pull/1556))
- Recover a forward-preloaded, parked gate as unloaded. Ignore sync-feedback
  switch events before Klipper connects, and warn about shared gate endstops
  only for units that use them. ([#1535](https://github.com/moggieuk/Happy-Hare/pull/1535), [#1573](https://github.com/moggieuk/Happy-Hare/pull/1573), [#1660](https://github.com/moggieuk/Happy-Hare/pull/1660))
- Correct eSpooler pin numbering on later units; make `MMU_ESPOOLER ALLOFF=1`
  stop every unit, and reject `BURST=1` without an `OPERATION`.
  ([#1497](https://github.com/moggieuk/Happy-Hare/pull/1497), [#1498](https://github.com/moggieuk/Happy-Hare/pull/1498), [#1499](https://github.com/moggieuk/Happy-Hare/pull/1499))
- Keep the loaded gate reported as loaded after `MMU_NFC_SCAN` of another gate.
  ([#1680](https://github.com/moggieuk/Happy-Hare/pull/1680))
- Add custom pause-dialog buttons through `MMU_ERROR_DIALOG BUTTONS=`, using
  comma-separated `Label|GCODE|style` entries. Improve the default explanation
  for `MMU_PAUSE` without a message, and include directly registered internal
  commands in `MMU_HELP`. ([#1506](https://github.com/moggieuk/Happy-Hare/pull/1506), [#1653](https://github.com/moggieuk/Happy-Hare/pull/1653), [#1673](https://github.com/moggieuk/Happy-Hare/pull/1673))

### Drying, hardware and installation

- Configure gear-driven drying rotation with `heater_rotate_distance` and
  `heater_rotate_speed`, including background rotation while printing where
  supported. Expose the current drying cycle and rotation state in MMU status.
  ([#1507](https://github.com/moggieuk/Happy-Hare/pull/1507), [#1508](https://github.com/moggieuk/Happy-Hare/pull/1508))
- Add analog encoder input, using `analog_pin`, `analog_high` and `analog_low`
  to count threshold crossings. Host sampling suits coarse motion sensing;
  it is not a replacement for a fast digital encoder.
  ([#1606](https://github.com/moggieuk/Happy-Hare/pull/1606))
- Support an encoder on every gate. Enable **Per-gate encoders?** in menuconfig
  to give each gate its own encoder name, type and pin; each is calibrated
  separately and `MMU_ENCODER` takes `GATE=` or `ENCODER=`. Set
  `gate_post_encoder_clearance` to allow another gate to be preloaded or NFC
  scanned beside a loaded one. Per-gate encoders with a `mmu_shared_exit`
  gate endstop need a negative `gate_endstop_to_encoder`; menuconfig defaults
  it to -50mm. See [per-gate encoders](Feature-Encoder.md#per-gate-encoders).
  ([#1615](https://github.com/moggieuk/Happy-Hare/pull/1615), [#1680](https://github.com/moggieuk/Happy-Hare/pull/1680), [#1706](https://github.com/moggieuk/Happy-Hare/pull/1706))
- Add EMU EMB-C board support and correct normally-open eject-button defaults
  with or without a PCB. Set Chameleon X5 driver sense resistors to 0.22 ohms.
  ([#1501](https://github.com/moggieuk/Happy-Hare/pull/1501), [#1608](https://github.com/moggieuk/Happy-Hare/pull/1608), [#1631](https://github.com/moggieuk/Happy-Hare/pull/1631))
- Support the QIDI Plus4 hub's motion sensor on PB0 and default the buffer-hub
  encoder to PC3. Correct QIDI Box SPI bus, hall-endstop naming, LED animation
  settings and stock V1 firmware serial defaults; expose the hall sensor's
  diameter reading. ([#1554](https://github.com/moggieuk/Happy-Hare/pull/1554), [#1577](https://github.com/moggieuk/Happy-Hare/pull/1577), [#1578](https://github.com/moggieuk/Happy-Hare/pull/1578), [#1580](https://github.com/moggieuk/Happy-Hare/pull/1580), [#1627](https://github.com/moggieuk/Happy-Hare/pull/1627))
- Add a **QIDI Plus4** toolhead preset in menuconfig, with its Hall
  filament-width sensor as the extruder entry sensor, a cutter before the
  extruder, a 50mm retract before the cut and the measured 24mm entry
  distance. Warn at startup when `toolhead_unload_safety_margin` is below
  what a Hall sensor needs to release.
  ([#1586](https://github.com/moggieuk/Happy-Hare/pull/1586), [#1691](https://github.com/moggieuk/Happy-Hare/pull/1691), [#1692](https://github.com/moggieuk/Happy-Hare/pull/1692), [#1703](https://github.com/moggieuk/Happy-Hare/pull/1703))
- Add a **Toolhead display name** in menuconfig's toolhead sensors/settings
  menu, defaulting to the selected toolhead and written to `[mmu_toolhead]` as
  `display_name` for UIs such as the Console to show.
  ([#1721](https://github.com/moggieuk/Happy-Hare/pull/1721), [#1723](https://github.com/moggieuk/Happy-Hare/pull/1723))
- Stop warning that a QIDI Box heater has no heater fan: its two fans are
  part of the board's own configuration. Rename the encoder types to "Other
  digital encoder" and "Analog encoder".
  ([#1680](https://github.com/moggieuk/Happy-Hare/pull/1680))
- Choose serial or CANbus separately for each gate's MCU, and import connection
  types changed by hand. Make serial-device choice names shell-safe, support
  custom Moonraker service names and paint menuconfig backgrounds consistently
  across terminals. Keep hidden entry sensor settings when menuconfig saves.
  ([#1493](https://github.com/moggieuk/Happy-Hare/pull/1493), [#1494](https://github.com/moggieuk/Happy-Hare/pull/1494), [#1515](https://github.com/moggieuk/Happy-Hare/pull/1515), [#1519](https://github.com/moggieuk/Happy-Hare/pull/1519), [#1534](https://github.com/moggieuk/Happy-Hare/pull/1534), [#1684](https://github.com/moggieuk/Happy-Hare/pull/1684), [#1685](https://github.com/moggieuk/Happy-Hare/pull/1685), [#1687](https://github.com/moggieuk/Happy-Hare/pull/1687))
- Restore compatibility with newer Kalico G-code handling, toolheads without
  support for removing step generators, and both Klipper Cartesian allocator forms.
  ([#1389](https://github.com/moggieuk/Happy-Hare/pull/1389), [#1551](https://github.com/moggieuk/Happy-Hare/pull/1551), [#1662](https://github.com/moggieuk/Happy-Hare/pull/1662))

### Simulator and developer tools

- Serve the built Happy-Hare-Console from a sibling checkout, with profile
  restart and configuration-folder upload. Accept renamed MMU folders, explain
  older configuration versions, and choose a free port when 7125 is occupied.
  See [the simulator Console](Dev-Simulator.md#the-happy-hare-console-in-the-simulator).
  ([#1531](https://github.com/moggieuk/Happy-Hare/pull/1531), [#1564](https://github.com/moggieuk/Happy-Hare/pull/1564), [#1566](https://github.com/moggieuk/Happy-Hare/pull/1566), [#1567](https://github.com/moggieuk/Happy-Hare/pull/1567), [#1569](https://github.com/moggieuk/Happy-Hare/pull/1569), [#1671](https://github.com/moggieuk/Happy-Hare/pull/1671))
- Stream status and telemetry during commands. Run at real time by default,
  allow `/pace` control, and reproduce move durations for homing, toolhead
  travel, cutting and tip forming. Correct live position reporting, clock
  accounting and idle-timeout behavior outside print jobs.
  ([#1581](https://github.com/moggieuk/Happy-Hare/pull/1581), [#1582](https://github.com/moggieuk/Happy-Hare/pull/1582), [#1595](https://github.com/moggieuk/Happy-Hare/pull/1595), [#1596](https://github.com/moggieuk/Happy-Hare/pull/1596), [#1597](https://github.com/moggieuk/Happy-Hare/pull/1597), [#1598](https://github.com/moggieuk/Happy-Hare/pull/1598), [#1602](https://github.com/moggieuk/Happy-Hare/pull/1602), [#1612](https://github.com/moggieuk/Happy-Hare/pull/1612), [#1614](https://github.com/moggieuk/Happy-Hare/pull/1614), [#1616](https://github.com/moggieuk/Happy-Hare/pull/1616), [#1618](https://github.com/moggieuk/Happy-Hare/pull/1618), [#1619](https://github.com/moggieuk/Happy-Hare/pull/1619))
- Provide a fake Spoolman library to browse, RFID-tagged and translucent spools,
  coverage for every Spoolman mode, and gate assignments retained across web
  restarts. Seed white, black and translucent variants consistently, and handle
  gates whose spools have been removed.
  ([#1628](https://github.com/moggieuk/Happy-Hare/pull/1628), [#1629](https://github.com/moggieuk/Happy-Hare/pull/1629), [#1630](https://github.com/moggieuk/Happy-Hare/pull/1630), [#1633](https://github.com/moggieuk/Happy-Hare/pull/1633), [#1637](https://github.com/moggieuk/Happy-Hare/pull/1637), [#1638](https://github.com/moggieuk/Happy-Hare/pull/1638), [#1668](https://github.com/moggieuk/Happy-Hare/pull/1668))
- Add a Night Owl profile with NFC, TD-1, heating and humidity sensing. Improve
  per-gate and off-path TD-1 profiles and in-path measurements; use
  `_MMU_TEST TD1_READ=1` to inject a measurement. Correct spool-driven entry
  sensor placement, startup gate states, QIDI Blobifier cutter setup, profile
  loading and eject parking. ([#1550](https://github.com/moggieuk/Happy-Hare/pull/1550), [#1561](https://github.com/moggieuk/Happy-Hare/pull/1561), [#1592](https://github.com/moggieuk/Happy-Hare/pull/1592), [#1646](https://github.com/moggieuk/Happy-Hare/pull/1646), [#1655](https://github.com/moggieuk/Happy-Hare/pull/1655), [#1657](https://github.com/moggieuk/Happy-Hare/pull/1657), [#1658](https://github.com/moggieuk/Happy-Hare/pull/1658), [#1665](https://github.com/moggieuk/Happy-Hare/pull/1665), [#1666](https://github.com/moggieuk/Happy-Hare/pull/1666), [#1667](https://github.com/moggieuk/Happy-Hare/pull/1667), [#1674](https://github.com/moggieuk/Happy-Hare/pull/1674))
- Let the web UI set the pace and force a sensor's state; `/realtime` replaces
  `/pace`, which remains as an alias. Give dwells, heater waits, pauses,
  sensor-started preloads and combined travel and extrusion moves their real
  duration. Accept a client connecting in the middle of a command, queue what
  an event starts behind the running command, and print event output as it
  happens. Group the console meta-commands and name the toolhead in every
  console profile.
  ([#1697](https://github.com/moggieuk/Happy-Hare/pull/1697), [#1722](https://github.com/moggieuk/Happy-Hare/pull/1722), [#1724](https://github.com/moggieuk/Happy-Hare/pull/1724), [#1725](https://github.com/moggieuk/Happy-Hare/pull/1725), [#1728](https://github.com/moggieuk/Happy-Hare/pull/1728), [#1729](https://github.com/moggieuk/Happy-Hare/pull/1729), [#1730](https://github.com/moggieuk/Happy-Hare/pull/1730), [#1732](https://github.com/moggieuk/Happy-Hare/pull/1732), [#1733](https://github.com/moggieuk/Happy-Hare/pull/1733), [#1734](https://github.com/moggieuk/Happy-Hare/pull/1734), [#1735](https://github.com/moggieuk/Happy-Hare/pull/1735), [#1736](https://github.com/moggieuk/Happy-Hare/pull/1736))
- Model filament tension at the cut, the encoder position from
  `gate_endstop_to_encoder` and a filament in the bypass. Keep random spool
  weights, give a used-up spool a new weight on `/insert`, and use the shipped
  QIDI Box defaults in the QIDI profiles.
  ([#1700](https://github.com/moggieuk/Happy-Hare/pull/1700), [#1702](https://github.com/moggieuk/Happy-Hare/pull/1702), [#1704](https://github.com/moggieuk/Happy-Hare/pull/1704), [#1705](https://github.com/moggieuk/Happy-Hare/pull/1705), [#1717](https://github.com/moggieuk/Happy-Hare/pull/1717), [#1718](https://github.com/moggieuk/Happy-Hare/pull/1718), [#1720](https://github.com/moggieuk/Happy-Hare/pull/1720), [#1726](https://github.com/moggieuk/Happy-Hare/pull/1726), [#1727](https://github.com/moggieuk/Happy-Hare/pull/1727))
- Improve terminal resizing, gate-row wrapping and log cursor placement.
  Make `MMU_SOAKTEST_SELECTOR UNIT=ALL` choose random gates across units while
  skipping virtual selectors, and expand multi-unit random-gate tests.
  ([#1523](https://github.com/moggieuk/Happy-Hare/pull/1523), [#1524](https://github.com/moggieuk/Happy-Hare/pull/1524), [#1526](https://github.com/moggieuk/Happy-Hare/pull/1526), [#1564](https://github.com/moggieuk/Happy-Hare/pull/1564), [#1565](https://github.com/moggieuk/Happy-Hare/pull/1565), [#1570](https://github.com/moggieuk/Happy-Hare/pull/1570), [#1594](https://github.com/moggieuk/Happy-Hare/pull/1594))
- Consolidate NFC, TD-1 and LED timing constants, update test fixtures and
  analog-encoder test scheduling, add and refine merge-conflict labeling,
  update CI actions for Node.js 24 and set the application version to 4.3.0.
  These are maintenance changes without separate printer setup requirements.
  ([#1514](https://github.com/moggieuk/Happy-Hare/pull/1514), [#1537](https://github.com/moggieuk/Happy-Hare/pull/1537), [#1538](https://github.com/moggieuk/Happy-Hare/pull/1538), [#1552](https://github.com/moggieuk/Happy-Hare/pull/1552), [#1584](https://github.com/moggieuk/Happy-Hare/pull/1584), [#1568](https://github.com/moggieuk/Happy-Hare/pull/1568))

---

## v4.3.1

A maintenance release with one fix to live status reporting and a new status
variable for user interfaces. There are no configuration changes and you do not
need to re-run the installer.

These notes cover changes since the v4.3.0 tag. See the
[full release comparison](https://github.com/moggieuk/Happy-Hare/compare/v4.3.0...v4.3.1).

### Motion telemetry and live status

- Make `bowden_progress` follow the filament: 0% at the gate homing point and
  100% at the extruder entrance. This fixes Bowden unloads on MMUs without an
  encoder, which counted up from 0% instead of down from 100%. The encoder is
  now the source only when it validates moves; otherwise progress comes from
  filament movement. Because the fast Bowden move stops short of each end by
  its homing buffer, a load finishes near 97% and an unload near 7%.
  ([#1745](https://github.com/moggieuk/Happy-Hare/pull/1745))
- Add the `extruder_progress` [printer variable](Reference-Printer-Variables.md)
  for interfaces that draw the filament end inside the extruder: 0% at the
  extruder gears and 100% at the nozzle. It follows extruder loads, unloads,
  tip forming and cutting, holds its value between moves, reads 100 once the
  filament is loaded and `-1` when the position is unknown.
  ([#1745](https://github.com/moggieuk/Happy-Hare/pull/1745))

### Simulator and developer tools

- Serve spools and the active spool as Spoolman and Moonraker do, so Fluidd
  shows the remaining filament on each spool when connected to the simulator.
  ([#1739](https://github.com/moggieuk/Happy-Hare/pull/1739))
- Heat and cool the simulated hotend four times faster, and add a
  `night_owl_fan` console profile with a managed fan.
  ([#1741](https://github.com/moggieuk/Happy-Hare/pull/1741), [#1743](https://github.com/moggieuk/Happy-Hare/pull/1743))
- Repair the `/realtime` section of the test README and set the application
  version to 4.3.1.
  ([#1738](https://github.com/moggieuk/Happy-Hare/pull/1738), [#1746](https://github.com/moggieuk/Happy-Hare/pull/1746))

## Development branch

Changes proposed for `development` since v4.3.1, which are not yet merged.

### Motion telemetry and live status

- Put the sync-feedback controller's updates in the telemetry stream: rotation
  distance, sensor reading, FlowGuard level and headroom, AutoTune
  recommendations and trips. The Happy Hare Console graphs them in its
  [MMU/Extruder synchronization](Happy-Hare-Console.md#mmuextruder-synchronization)
  panel, live and from a recording. Happy Hare keeps about half an hour of them
  in memory, so a Console opened after a trip shows what led to it.
  ([#1754](https://github.com/moggieuk/Happy-Hare/pull/1754))
- Change `MMU_TELEMETRY MODE=toolchange` to record one tool's whole use: its
  load, the printing done with it and its unload. It starts on a load and ends
  when that filament is unloaded. Browsers joining late now see about four
  times as many earlier moves. See [Telemetry](Feature-Telemetry.md#commands).
  ([#1755](https://github.com/moggieuk/Happy-Hare/pull/1755))

### Upgrade notes

- `sync_feedback_debug_log` is deprecated, and `make plot_sync` and the
  `sync_<gate>.jsonl` files it read are removed: the Console's graph replaces
  them. Re-run `./install.sh` to remove the option from your configuration;
  until then Happy Hare warns once at startup and ignores it.
  ([#1756](https://github.com/moggieuk/Happy-Hare/pull/1756))
