# Third-party notices

**Halls of the Fallen · Windows playtest · 14 December 2026**

The [HOTF license](LICENSE.md) applies only to the material it covers. Each third-party component remains subject to its own terms. Those terms control if they grant you additional rights or conflict with the HOTF license. This index supplements the notices distributed with individual builds. Component versions can change between releases.

See [credits](https://github.com/principialnostb/HOTF-Releases/blob/main/CREDITS.md) for recording sources and legacy prototype textures. A credit identifies a source. It does not grant permission to reuse the material.

## Game runtime

Halls of the Fallen uses Unreal® Engine. Unreal® is a trademark or registered trademark of Epic Games, Inc. in the United States of America and elsewhere.

Unreal® Engine © 1998–2026 Epic Games, Inc. All rights reserved.

The game uses Unreal Engine 5.8. The [playtest agreement](EULA.md#4-unreal-engine) covers use of the embedded technology. Epic publishes its [Unreal Engine licensing terms](https://www.unrealengine.com/eula/unreal) separately. Engine libraries and fonts retain their respective notices, including those for the Roboto, Droid and Noto font families.

## Windows launcher

### Launchers 1.0.0 and 1.0.1

The Windows x64 launcher bundles Microsoft.NETCore.App 10.0.7 and Microsoft.WindowsDesktop.App 10.0.7. The installed launcher includes the runtime licenses and notices under `Notices/Microsoft.NETCore.App.Runtime.win-x64/` and `Notices/Microsoft.WindowsDesktop.App.Runtime.win-x64/`.

### Earlier Electron launcher

The following versions identify the Electron launcher built for 0.3.8. The launcher can update independently of the game.

| Component | Attribution and terms | Where to find the notice |
| --- | --- | --- |
| [Electron 42.4.0](https://github.com/electron/electron) | Electron contributors and GitHub Inc. (2013–2020), MIT | `LICENSE.electron.txt` beside the launcher |
| Chromium and bundled libraries | The respective contributors, multiple licenses | `LICENSES.chromium.html` beside the launcher |
| [electron-updater 6.8.9](https://github.com/electron-userland/electron-builder/tree/master/packages/electron-updater) | © 2015 Loopline Systems, MIT | `node_modules/electron-updater/LICENSE` in the launcher application archive |
| [Jacquard 12](https://github.com/scfried/soft-type-jacquard) | © 2023 The Soft Type Project Authors, [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) | `launcher/fonts/OFL-Jacquard12.txt` in the archive |
| [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans) | © 2021 The Pixelify Sans Project Authors, SIL OFL 1.1 | `launcher/fonts/OFL-PixelifySans.txt` in the archive |

### Additional launcher packages

The launcher application archive is `resources/app.asar`. Package notices are included alongside the corresponding modules where supplied by their authors.

| License | Packages |
| --- | --- |
| [MIT](https://opensource.org/license/mit) | builder-util-runtime 9.7.0, debug 4.4.3, fs-extra 10.1.0, js-yaml 4.3.3, jsonfile 6.2.1, [lazy-val 1.0.5](https://github.com/develar/lazy-val) by Vladimir Krivosheev, lodash.escaperegexp 4.1.2, lodash.isequal 4.5.0, ms 2.1.3, tiny-typed-emitter 2.1.0, universalify 2.0.1 |
| [ISC](https://opensource.org/license/isc) | semver 7.7.4 |
| [Blue Oak Model License 1.0.0](https://blueoakcouncil.org/license/1.0.0) | graceful-fs 4.2.12, sax 1.6.1 |
| [Python-2.0](https://spdx.org/licenses/Python-2.0.html) | argparse 2.0.1 |

For a missing or inaccurate attribution, please [report the component and the build version](COPYRIGHT.md#reporting-copies-or-attribution-errors).
