# OBS Recording Timer for Ulanzi

![OBS Recording Timer for Ulanzi project cover](docs/images/obs-recording-timer-cover.png)

[English](README.md) | [Portuguese](README.pt-BR.md)

Keep your OBS recording time on a Ulanzi D200X key while you record. See the elapsed time and recording status at a glance, without switching windows.

The key is a timer display. Your existing record and pause buttons continue to control OBS.

## Download and install

**[Download OBS Recording Timer for Windows](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases/latest/download/OBS-Recording-Timer-1.1.0.zip)**

You need **Ulanzi Studio 3.0.11 or later** and **OBS with WebSocket v5 enabled**.

1. Download the ZIP using the link above and extract it.
2. Fully close Ulanzi Studio, including its icon in the Windows system tray.
3. Press **Win + R**, paste this path, and press **Enter**:

   ```text
   %APPDATA%\Ulanzi\UlanziDeck\Plugins
   ```

4. Copy the extracted **`com.ulanzi.obsrecordingtimer.ulanziPlugin`** folder into that `Plugins` folder.
5. Open Ulanzi Studio. Find **OBS Recording Timer** in the action list and drag the timer action onto an empty key.
6. Follow the OBS setup instructions below to connect the timer.

The installed folder should contain `manifest.json` directly inside it:

```text
Plugins/
└── com.ulanzi.obsrecordingtimer.ulanziPlugin/
    ├── manifest.json
    ├── plugin/
    ├── property-inspector/
    ├── resources/
    ├── libs/
    └── SDK-LICENSE.txt
```

Use the downloadable ZIP from [Releases](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases). Installation is done by copying the folder; this ZIP is not a Marketplace import package.

### Install with PowerShell

Alternatively, download [install.ps1](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases/latest/download/install.ps1) into the same folder as the ZIP. Close Ulanzi Studio, open PowerShell in that folder, and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

The script extracts and copies the plugin for you. When updating an existing installation, it also creates a timestamped backup. Reopen Ulanzi Studio afterward.

## Connect to OBS

The plugin supports English and Portuguese (Brazil). New keys start in English.

1. In OBS, open **Tools → WebSocket Server Settings**.
2. Enable the WebSocket server. Note the **server port** and **password** shown in its connection information.
3. Select the timer key in Ulanzi Studio, choose **English** under **Language**, and enter:

   | Plugin field | Value |
   | --- | --- |
   | **OBS address** | `127.0.0.1` when OBS runs on the same computer |
   | **Port** | Your OBS WebSocket port, usually `4455` |
   | **WebSocket password** | Your OBS WebSocket password |

4. Click **Save and connect**.
5. Start recording using OBS or your existing controls. The key will show the recording time.

Enter only a hostname or IP address in the address field, without `ws://` or a port. For OBS on another computer, use that computer's address and allow access to the WebSocket port on your local network.

## Display states

| Status | Display | Indicator |
| --- | --- | --- |
| Ready | `00:00:00` · Idle | Gray |
| Recording | `01:20:23` · Recording | Red |
| Paused | `01:20:23` · Paused | Yellow |
| Disconnected | `--:--:--` · Disconnected | Gray |
| Incorrect password | `--:--:--` · Invalid password | Gray |

The table above shows the English labels. Status labels follow the language selected for each key.

The timer reads the recording timecode directly from OBS once per second. It follows the pause state supplied by OBS and resets to `00:00:00` when recording stops. It reconnects automatically after a disconnection.

Pressing the timer key has no effect on the recording.

## Language

Choose **English** or **Portuguese (Brazil)** in the timer key’s **Language** setting. The settings interface changes immediately. Click **Save and connect** to save the choice and update the key display.

The language is saved separately for each key. Existing keys from version 1.0.0 keep Portuguese, along with their connection settings and appearance. New keys default to English. The action name in Ulanzi Studio’s action list follows the app’s language where supported; the language selector controls the key display and its settings interface.

## Appearance

Select the timer key in Ulanzi Studio to customize:

- **Language:** English or Portuguese (Brazil).
- **Font:** monospace, Arial, or Verdana.
- **Timer font size:** timer font size, from 16 to 34.
- **Background / Text:** background and timer text colors.
- **Recording / Paused / Idle:** recording, paused, and idle colors.

Click **Save and connect** to apply your changes. Text is automatically resized when needed to fit the key.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| The plugin is missing from the action list | Fully close and reopen Ulanzi Studio. Check that `manifest.json` is directly inside the installed plugin folder and that your Studio version is 3.0.11 or later. |
| The `Plugins` folder does not exist | Install and open Ulanzi Studio first, then check the path again. |
| **Disconnected** | Check that OBS is open, its WebSocket server is enabled, and the address and port match the OBS settings. |
| **Invalid password** | Copy the WebSocket password from OBS again and click **Save and connect**. |
| **OBS error** | Check the OBS WebSocket server settings and wait for the automatic reconnection. |
| The timer updates with a small delay | The display refreshes once per second. |
| Pressing the key does nothing | The timer is a display; use your existing buttons to control OBS. |

## Update or uninstall

**Update:** close Ulanzi Studio, replace the plugin folder with the one from the latest release, and reopen the app. You can also run the PowerShell installer from the new release. Check your timer settings afterward.

**Uninstall:** remove the timer action from your keys, close Ulanzi Studio, and delete `com.ulanzi.obsrecordingtimer.ulanziPlugin` from its `Plugins` folder.

## Compatibility and privacy

Built for the **Ulanzi D200X on Windows**. Other Ulanzi devices and macOS have not been tested. No Node.js installation is needed to use the plugin.

Connection settings are stored locally by Ulanzi Studio. The plugin connects to your configured OBS server and the local Ulanzi Studio bridge. It has no analytics or external backend. Keep your OBS password out of shared profiles, screenshots, and logs. Connections use `ws://`.

## Development

Clone the repository:

```powershell
git clone https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer.git
cd Ulanzi-OBS-Recording-Timer
```

Translations are shared between the key display and settings interface in `plugin/i18n.js`.

The plugin is plain HTML and JavaScript. The Ulanzi SDK is included in `libs/`; no dependency installation is needed.

| Path | Purpose |
| --- | --- |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/obs.js` | OBS authentication, connection, and status polling |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/app.js` | Ulanzi events and button rendering |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/property-inspector/` | Key settings interface |
| `scripts/install.ps1` | Windows installer |
| `scripts/package.ps1` | Release packaging |
| `tests/obs.test.cjs` | Protocol and display tests |

With a current Node.js version installed, run:

```powershell
npm test
npm run build
```

The build runs on Windows and generates `dist/OBS-Recording-Timer-1.1.0.zip` and `dist/install.ps1`. To install from the source checkout, run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

Tests use a simulated WebSocket to cover authentication, time formatting, recording states, reconnects, timeouts, and key behavior. To check changes on hardware, record, pause, resume, and stop through OBS, then restart OBS to verify reconnection.

## Contributing

Issues and pull requests are welcome. Include your device, Windows version, Ulanzi Studio version, OBS version, and steps to reproduce when reporting a bug. Run `npm test` before submitting behavior changes. Keep the timer action display-only.

## License

[Apache License 2.0](LICENSE). Includes the [official Ulanzi SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK); see [third-party notices](THIRD_PARTY_NOTICES.md). Uses the [OBS WebSocket v5 protocol](https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md).

An independent community plugin for Ulanzi and OBS Studio.
