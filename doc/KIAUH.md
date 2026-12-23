# Installing with KIAUH

In [KIAUH](https://github.com/dw-0/kiauh) (Klipper Installation And Update Helper),
press **E** for **Extensions**. Look for **Happy Hare** or **Happy Hare Console**.
Use the name to find the extension you want, as menu numbers can vary.

You can install the two extensions separately. If you already run Happy Hare 4.3.0
or later, you can go straight to [Happy Hare Console](#happy-hare-console).

If the extension you need is missing, [install Happy Hare Edition alongside KIAUH](#if-an-extension-is-missing).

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

!!! warning "Missing Happy Hare or Happy Hare Console?"
    You can install [KIAUH Happy Hare Edition](https://github.com/moggieuk/kiauh-happy-hare-edition)
    alongside official KIAUH. Your existing KIAUH installation stays in place.

    **First time only** — exit KIAUH and paste this into your printer's SSH terminal.

    ```bash
    git clone https://github.com/moggieuk/kiauh-happy-hare-edition ~/kiauh-hh && ~/kiauh-hh/kiauh.sh
    ```

    Press **E** for **Extensions**, then choose **Happy Hare** or **Happy Hare Console**.

    **Open Happy Hare Edition again**

    ```bash
    ~/kiauh-hh/kiauh.sh
    ```

    **Open official KIAUH**

    ```bash
    ~/kiauh/kiauh.sh
    ```

---
