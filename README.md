# OBS Recording Timer for Ulanzi

[English](README.md) | [Português (Brasil)](README.pt-BR.md)

Display your OBS recording duration directly on a Ulanzi D200X key, so you can monitor long recording sessions without switching back to OBS.

**This key is a display only. Pressing it does not start, stop, pause, or resume a recording.** Keep using your existing recording controls.

## What it looks like

| OBS state | Time example | Button label | Indicator |
| --- | --- | --- | --- |
| Connected, not recording | `00:00:00` | Em espera | Gray |
| Recording | `01:20:23` | Gravando | Red |
| Paused | `01:20:23` | Pausado | Yellow |
| Disconnected | `--:--:--` | Sem conexão | Gray |
| Authentication rejected | `--:--:--` | Senha inválida | Gray |

The current plugin interface and button labels are in Portuguese. This English guide explains the labels used in the app.

## Features

- Recording duration in `HH:MM:SS`, read from OBS rather than calculated by a separate stopwatch.
- Status polling once per second and refresh requests on OBS recording state changes.
- Recording and pause indicators, with configurable colors.
- Automatic reconnection attempts every three seconds after a disconnection.
- OBS WebSocket v5 authentication support.
- Configurable background, timer text, status colors, font, and font size.
- Automatic text fitting to the button width.
- Independent settings and OBS connection for each key instance.
- No external service, subscription, or separate background program required.

Stopping a recording resets the display to `00:00:00`. A disconnected key shows dashes instead of leaving an outdated duration on screen. Milliseconds are omitted from the OBS timecode; the display refresh interval means a short update delay is normal.

## Requirements and compatibility

| Component | Requirement / status |
| --- | --- |
| Device | Confirmed working by the user on a Ulanzi D200X |
| Ulanzi Studio | Manifest minimum: 3.0.11, matching the SDK compatibility baseline |
| OBS | OBS WebSocket v5 server enabled; default port `4455` |
| Installation | Windows installer included |
| Node.js / npm | Only needed for development commands, not normal use |

Other Ulanzi devices are not filtered out by the manifest, but have not been validated. The manifest also declares macOS support; this repository provides no macOS installer and macOS has not been tested. The confirmed installation path below is for Windows.

## Install on Windows

### Option A: download the source code

1. Download this repository using **Code → Download ZIP**, then extract it. Alternatively, clone it with Git.
2. Fully exit Ulanzi Studio, including its tray icon near the Windows clock.
3. Open PowerShell in the extracted repository folder.
4. Run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

The installer copies the plugin into:

```text
%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.ulanzi.obsrecordingtimer.ulanziPlugin
```

It does not assign a physical key or change existing button assignments. If that plugin folder already exists, the installer makes a timestamped backup before copying the new files.

### Option B: use a packaged release

If the repository maintainer has published release assets, download **both** `OBS-Recording-Timer-1.0.0.zip` and `install.ps1` into the same folder. Open PowerShell in that folder and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

You do not need to extract the plugin ZIP first. This is a standard ZIP and a folder-copy installer, not a Ulanzi Marketplace package. Do not rely on importing the ZIP through the app's extension import dialog.

### Option C: copy the plugin manually

Copy the entire `com.ulanzi.obsrecordingtimer.ulanziPlugin` folder into `%APPDATA%\Ulanzi\UlanziDeck\Plugins`.

The resulting structure must be:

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

Keep `manifest.json` directly inside the plugin folder, without an extra nested copy of that folder.

## Configure OBS and add the key

1. Open OBS and go to **Tools → WebSocket Server Settings**. In Portuguese: **Ferramentas → Configurações do servidor WebSocket**.
2. Enable the WebSocket server, note the port, and obtain the server password from its connection information. Keep authentication enabled if you use a password.
3. Open Ulanzi Studio again.
4. Find the **OBS Recording Timer** category in the action list.
5. Drag **Tempo de gravação** onto an empty key.
6. Select that key and enter the connection details:

| Field in the plugin | Meaning | Same-computer example |
| --- | --- | --- |
| Endereço do OBS | Hostname or IP address only | `127.0.0.1` |
| Porta | OBS WebSocket server port | `4455` |
| Senha do WebSocket | Password from OBS | Your OBS WebSocket password |

7. Click **Salvar e conectar** (Save and connect).
8. Start recording using OBS or your existing Ulanzi buttons. The timer should switch from **Em espera** to **Gravando**.

Enter only a hostname or IP address in the address field, without `ws://` or a port suffix. For OBS on another computer, enter that computer's address and ensure the WebSocket port is reachable on your trusted network. The client uses `ws://`; it does not implement a `wss://` connection option.

## Customize the display

Select the timer key in Ulanzi Studio to change:

- **Fonte:** monospace, Arial, or Verdana.
- **Tamanho do contador:** 16–34 pixels on the internal 144 × 144 canvas. The renderer reduces text size when necessary to fit.
- **Fundo / Texto:** background and timer text colors.
- **Gravando / Pausado / Em espera:** recording, paused, and idle indicator/label colors.

Click **Salvar e conectar** to apply the settings. Saving reconnects that key's OBS client. No key-press action is available.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Plugin does not appear | Fully exit and reopen Ulanzi Studio. Verify the installation path and that `manifest.json` is directly inside the plugin folder. Check the Ulanzi Studio version. |
| `Sem conexão` | Open OBS, enable its WebSocket server, and check the hostname, port, and any local firewall restriction. |
| `Senha inválida` | Copy the WebSocket password from OBS again, then save the key settings. |
| `Erro no OBS` | A protocol or request error occurred. Check the OBS WebSocket v5 server and wait for reconnection. |
| Briefly outdated time | Updates are requested every second. Persistent loss of communication eventually changes the display to dashes after the request timeout. |
| Paused recording | The display follows the timecode and pause state supplied by OBS. Check pause support in your OBS recording settings if pausing itself is unavailable. |
| Pressing the key does nothing | Expected behavior: this plugin is a visual timer only. |

## Update or uninstall

To update, close Ulanzi Studio, run the installer from the new version, and reopen the app. Verify the key and its settings afterward.

To uninstall, remove the timer action from your keys, exit Ulanzi Studio, and remove only the `com.ulanzi.obsrecordingtimer.ulanziPlugin` folder from its `Plugins` directory. Any timestamped backup folders created by the installer can be removed separately if no longer needed.

## Privacy

Connection settings, including the OBS password, are passed to Ulanzi Studio for local storage. The password field is masked, but this plugin does not encrypt the settings itself. Do not publish Ulanzi profile exports or screenshots that expose credentials.

The timer communicates with the OBS address you configure and the local Ulanzi Studio bridge. There is no analytics or external backend in the plugin's own code. SDK debug logging is disabled at runtime to keep settings out of those debug messages.

## Development

The plugin uses HTML, JavaScript, Canvas, browser WebSocket, and Web Crypto APIs inside Ulanzi Studio. The official Ulanzi SDK is already bundled, so no `npm install` is required.

```text
com.ulanzi.obsrecordingtimer.ulanziPlugin/
├── manifest.json                 # Plugin and action registration
├── plugin/
│   ├── app.html                  # Main WebView entry
│   ├── app.js                    # Ulanzi lifecycle and button rendering
│   └── obs.js                    # OBS connection, authentication and polling
├── property-inspector/           # Key settings interface
├── resources/                    # Default icon
├── libs/                         # Bundled official Ulanzi SDK
└── SDK-LICENSE.txt
scripts/
├── install.ps1                   # Windows folder-copy installer
└── package.ps1                   # ZIP release builder
tests/
└── obs.test.cjs                  # Automated tests with simulated WebSocket
```

Use a current Node.js version supporting `node --test`, Web Crypto, and the built-in globals used by the tests. The automated suite was run with Node.js 26.13.0.

```powershell
npm test
npm run build
```

The build command requires Windows PowerShell and creates:

```text
dist/
├── OBS-Recording-Timer-1.0.0.zip
└── install.ps1
```

The tests cover timer formatting, pause/idle/disconnection states, authentication, polling, recording-state events, reconnection, request timeouts, cleanup, and the absence of a key-press action. The WebSocket is simulated; the tests do not operate OBS or a physical keypad.

For a hardware check, compare the button against OBS while recording, pause and resume through your existing controls, stop the recording, and close/reopen OBS to check reconnection.

## Contributing

Issues and pull requests are welcome. For a bug report, include your device, operating system, Ulanzi Studio version, OBS version, observed behavior, and reproduction steps. Remove passwords and other private information from screenshots and logs.

Keep the action display-only, run `npm test` when changing behavior, and explain which hardware or operating systems you tested.

## Publishing a release

1. Commit the source, both READMEs, `LICENSE`, and `THIRD_PARTY_NOTICES.md` to your GitHub repository.
2. Run `npm test` and `npm run build`.
3. Create a GitHub release for the matching version and attach both generated files from `dist/`.
4. If changing the version, update `package.json`, the plugin manifest, the versioned ZIP filenames in the scripts, and the documentation together.

`dist/`, `vendor/`, and `node_modules/` are excluded from Git. The bundled `libs/` directory is part of the plugin and must be committed. The `private` field in `package.json` prevents accidental npm publishing; it does not prevent publishing this repository on GitHub.

## License and acknowledgments

This project is distributed under the [Apache License 2.0](LICENSE). The official [UlanziDeckPlugin-SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK) is included under its Apache-2.0 license, preserved in [SDK-LICENSE.txt](com.ulanzi.obsrecordingtimer.ulanziPlugin/SDK-LICENSE.txt). See [third-party notices](THIRD_PARTY_NOTICES.md) for the exact upstream revision.

The OBS integration follows the [OBS WebSocket v5 protocol](https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md).

This is an independent community project, not an official Ulanzi or OBS Studio plugin.
