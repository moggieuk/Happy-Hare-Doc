# Installing with KIAUH

In [KIAUH](https://github.com/dw-0/kiauh) (Klipper Installation And Update Helper),
press **E** for **Extensions**. Look for **Happy Hare** or **Happy Hare Console**.
Use the name to find the extension you want, as menu numbers can vary.

You can install the two extensions separately. If you already run Happy Hare 4.3.0
or later, you can go straight to [Happy Hare Console](#happy-hare-console).

If the extension you need is missing, [switch temporarily to Happy Hare Edition](#if-an-extension-is-missing).

<p align="center">
  <img src="KIAUH/extensions.png" alt="KIAUH Extensions menu with Happy Hare at 17 and Happy Hare Console at 18" width="500">
</p>

!!! warning "Wait until the printer is idle"
    Back up your printer configuration before you begin. Installing or updating Happy Hare
    restarts Klipper and Moonraker. The Console installer can also restart Moonraker.

## Happy Hare

Choose **Happy Hare → Install** to clone Happy Hare or refresh an existing checkout and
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
uninstall.

## Happy Hare Console

Choose **Happy Hare Console → Install**. You need Happy Hare **4.3.0 or later**, Moonraker and nginx.
If prompted, select the Moonraker instance for your printer.

The installer sets up a separate site alongside Mainsail or Fluidd. Open the address
it prints, usually `http://myprinter.local:8090/` with your printer's hostname.
If another nginx site uses port 8090, the installer tries the next port.

Use Moonraker's update manager in Mainsail or Fluidd for Console updates.
See [Happy Hare Console](Happy-Hare-Console.md) for live control and telemetry playback.

## If an extension is missing

!!! warning "Important — temporary switch to KIAUH Happy Hare Edition"
    If **Happy Hare** or **Happy Hare Console** is missing from your Extensions menu,
    you can use [KIAUH Happy Hare Edition](https://github.com/moggieuk/kiauh-happy-hare-edition)
    for that installation. If KIAUH already lists the extension you need, skip both steps.

    **1. Switch to the enhanced fork**

    Exit KIAUH and connect over SSH as the user who installed it. Check your checkout first.

    ```bash
    cd ~/kiauh
    git status --short --branch
    git remote -v
    ```

    These commands assume `master` tracks `origin/master` and `origin` points to
    `dw-0/kiauh`. Save any local changes before switching branches.

    For the first switch, add the fork as a second remote and create a test branch.
    Your original `master` branch and `origin` stay in place.

    ```bash
    cd ~/kiauh &&
    git remote add moggieuk https://github.com/moggieuk/kiauh-happy-hare-edition.git &&
    git fetch moggieuk &&
    git checkout -b happy-hare-test --track moggieuk/master &&
    ./kiauh.sh
    ```

    If you already have the `happy-hare-test` branch, use this shorter command sequence
    instead. It also updates the fork, since KIAUH skips its update check on this branch.

    ```bash
    cd ~/kiauh &&
    git checkout happy-hare-test &&
    git pull --ff-only &&
    ./kiauh.sh
    ```

    Press **E** and follow the instructions above for [Happy Hare](#happy-hare)
    or [Happy Hare Console](#happy-hare-console).

    **2. Switch back to official KIAUH**

    Once you have installed the extension, exit KIAUH and run these commands.

    ```bash
    cd ~/kiauh &&
    git checkout master &&
    git pull --ff-only &&
    ./kiauh.sh
    ```

    This changes only KIAUH. Happy Hare and the Console stay installed.
    You do not need to select **Remove**.

    You can follow the upstream changes in [Happy Hare PR #823](https://github.com/dw-0/kiauh/pull/823)
    and [Happy Hare Console PR #845](https://github.com/dw-0/kiauh/pull/845).

---
