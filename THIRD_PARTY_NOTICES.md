# Third-party notices

## UlanziDeckPlugin-SDK

- Upstream: https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK
- Revision: `550ab80c69285ecf259bd494a7fff767c14f0c0f`
- Source directory: `demo/com.ulanzi.analogclock.ulanziPlugin/libs/`
- Bundled directory: `com.ulanzi.obsrecordingtimer.ulanziPlugin/libs/`
- License: Apache License 2.0. The upstream license is preserved in `com.ulanzi.obsrecordingtimer.ulanziPlugin/SDK-LICENSE.txt`.

The files in the bundled `libs/` directory were copied without modification. The plugin overrides `Utils.log` at runtime to prevent SDK debug messages from logging connection settings, which can include the OBS password.

Ulanzi and OBS Studio names identify the products this independent community project works with. This project is not an official Ulanzi or OBS Studio plugin and does not imply endorsement.
