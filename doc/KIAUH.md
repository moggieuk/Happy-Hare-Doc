# Installing with KIAUH

You can install Happy Hare and [Happy Hare Console](Happy-Hare-Console.md) separately
from the **Extensions** menu in the Klipper Installation And Update Helper (KIAUH).
If Happy Hare is already running on your printer, you can go straight to the Console.

Both extensions are available in [KIAUH Happy Hare Edition](https://github.com/moggieuk/kiauh-happy-hare-edition).
The changes are awaiting inclusion in [upstream KIAUH](https://github.com/dw-0/kiauh)
as [Happy Hare PR #823](https://github.com/dw-0/kiauh/pull/823) and
[Happy Hare Console PR #845](https://github.com/dw-0/kiauh/pull/845).

## Switch an existing KIAUH installation

Already using the fork under its old name? [Update the remote URL](#update-the-remote-url)
and skip the first-time setup.

Exit KIAUH and SSH into the printer as the user who installed it. These instructions
assume the official checkout is in `~/kiauh` on the `master` branch. Check it first.

```bash
cd ~/kiauh
git status --short --branch
git remote -v
```

Look for `master` tracking `origin/master` and an `origin` pointing to `dw-0/kiauh`.
If Git lists modified files, save your changes before switching branches.

Run this once to add the fork as a second remote and create a local test branch.
Your original `master` branch and `origin` stay in place.

```bash
cd ~/kiauh &&
git remote add moggieuk https://github.com/moggieuk/kiauh-happy-hare-edition.git &&
git fetch moggieuk &&
git checkout -b happy-hare-test --track moggieuk/master &&
./kiauh.sh
```

Press **E** for **Extensions**. Look for **17) Happy Hare** and **18) Happy Hare Console**.

<p align="center">
  <img src="KIAUH/extensions.png" alt="KIAUH Extensions menu with Happy Hare at 17 and Happy Hare Console at 18" width="500">
</p>

!!! warning "Wait until the printer is idle"
    Switching KIAUH branches leaves your printer configuration alone. Installing or updating
    Happy Hare restarts Klipper and Moonraker. The Console installer can also restart
    Moonraker. Back up your printer configuration before testing.

## Happy Hare

Choose **17 → Install** to clone Happy Hare or refresh an existing checkout and
restore its Klipper and Moonraker links. The extension supports Happy Hare v4.
For an older installation, follow the [upgrade guide](Upgrade-v3-v4.md) first.

<p align="center">
  <img src="KIAUH/happy-hare.png" alt="Happy Hare submenu showing Install, Update and Remove" width="500">
</p>

**First installation.** Finish setting up your MMU in [Menuconfig](GettingStarted-Installer-Configurator.md).
Exit KIAUH and run the installer from the Happy Hare directory.

```bash
cd ~/Happy-Hare
./install.sh -i
```

**Existing installation.** Choose **Update** to pull the latest changes on your
Happy Hare branch and restore the links. Install and Update both keep local
`.mmu_config*` files. If the checkout has none, KIAUH requests recovery only when
the active printer configuration contains `mmu/.mmu_config`. An old backup alone
does not trigger recovery.

**Remove** runs the Happy Hare uninstaller and deletes the checkout after a successful
uninstall. Leave this option alone if you just want to switch back to official KIAUH.

## Happy Hare Console

Choose **18 → Install**. You need Happy Hare **4.3.0 or later**, Moonraker and nginx.
If prompted, select the Moonraker instance for your printer.

The installer sets up a separate site alongside Mainsail or Fluidd. Open the address
it prints, usually `http://myprinter.local:8090/` with your printer's hostname.
If another nginx site uses port 8090, the installer tries the next port.

Use Moonraker's update manager in Mainsail or Fluidd for Console updates.
See [Happy Hare Console](Happy-Hare-Console.md) for live control and telemetry playback.

## Update the remote URL

If you added the fork as `moggieuk` before it was renamed to `kiauh-happy-hare-edition`,
run this once. It keeps your existing test branch and leaves the official `origin` alone.

```bash
cd ~/kiauh &&
git remote set-url moggieuk https://github.com/moggieuk/kiauh-happy-hare-edition.git &&
git fetch moggieuk
```

## Update the test branch

KIAUH skips its own update check on the test branch. To pick up changes to the fork,
exit KIAUH and run these commands. You can also use them to return to the fork after
switching back to the official version.

```bash
cd ~/kiauh &&
git checkout happy-hare-test &&
git pull --ff-only &&
./kiauh.sh
```

## Switch back to official KIAUH

Exit KIAUH and return to the original branch.

```bash
cd ~/kiauh &&
git checkout master &&
git pull --ff-only &&
./kiauh.sh
```

This switches only KIAUH. Happy Hare and the Console stay installed, and the
test branch remains available for another try.

---
