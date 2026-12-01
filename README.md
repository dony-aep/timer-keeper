# Timer Keeper by dony.

[![English](https://img.shields.io/badge/Language-English-blue.svg)](README.md)
[![Español](https://img.shields.io/badge/Idioma-Español-red.svg)](README_ES.md)
[![Version](https://img.shields.io/badge/version-4.3.0-white.svg)](CHANGELOG.md)
[![After Effects](https://img.shields.io/badge/After%20Effects-2022%2B-9999ff.svg)](#compatibility)
[![CEP](https://img.shields.io/badge/CEP-11-555.svg)](#compatibility)
[![Stack](https://img.shields.io/badge/React%2019%20·%20TypeScript%20·%20Vite-1e1e1e.svg)](#tech-stack)
[![License](https://img.shields.io/badge/license-see%20LICENSE-lightgrey.svg)](LICENSE)

> **[Leer en Español](README_ES.md) | Read in English**

Timer Keeper is an After Effects panel that records how long you work on each project. It follows the project you have open, keeps a total and a per-day log for each one, and shows on a dashboard where the time went.

Up to version 3 it was called "AE TimerKeeper". Version 4 rebuilt it from scratch as Timer Keeper.

## Current version
**v4.3.0** - A time budget per project, the version status in the footer, new icons and a rewritten Help. See [CHANGELOG.md](CHANGELOG.md).

## What's new in v4.3.0
- **Added:** a time budget per project. Give the open project a number of hours and a bar shows what is left. When it runs out, After Effects shows an alert, even with the panel hidden, and can save the project.
- **Added:** the footer always shows the installed version and whether it is up to date. Help opens with the same status and a **Check now** button.
- **Changed:** Lucide icons, a shorter Help, empty lists that say what to do next, a Dashboard summary that fits narrow panels, and lighter secondary text that is easier to read.
- **Fixed:** closing a notification no longer closes the dialog behind it, and Total no longer gets cut off in narrow panels.

## Features

### Timer
- **Start** and **Pause** time the project that is open in After Effects. An untitled project is not tracked until you save it, and neither is one that After Effects is converting from an older version.
- When you open another project, the timer pauses the previous one. It keeps running if the new project already has time, and waits for **Start** if it doesn't.
- **Time budget:** under the project name, **Set time budget** gives the open project a number of hours, either for the **Whole project** (time already tracked counts toward it) or to **Add to tracked** time. A bar shows what is left. When it runs out, After Effects shows an alert, even with the panel hidden behind another tab, and the panel menu can also save the project at that moment.
- **Auto-pause when idle**, in the panel menu: after 5, 10, 15 or 30 minutes without keyboard or mouse, the timer pauses and takes that time off. It resumes when you come back to the same project. Off by default.
- The arrows next to the clock switch between `HH:MM:SS` and a written duration.

### Projects
- Search by name. Double-click a project, or press Enter on it, to open it in After Effects.
- Select a project to **Reset** its time or to delete it with the trash icon. Both need the timer paused, ask for confirmation and can't be undone.
- The refresh icon pauses the timer and reloads your data from disk.

### Dashboard
- **Total**, **Today** (it starts again at midnight) and the number of projects.
- Time per project as a donut or as bars, for the top 5 or for all of them. Click a project's square in the donut legend to give it a color.

### Updates and help
- The footer shows the installed version. Timer Keeper checks GitHub Releases at most once a day, and the version turns into an **Update vX.Y.Z** button when a newer one is out. If that daily check can't connect, the panel shows nothing. To check right away, click the version, use **Check now** in Help or **Check for Updates** in the panel menu; a manual check tells you when it couldn't connect.
- The help icon opens the version status, a short guide, a shortcut to your data folder and the online documentation.
- **Refresh Timer Keeper**, in the panel menu, reloads the panel.

## Installation

### For users: quick install (recommended)
Each [release](https://github.com/dony-aep/timer-keeper/releases/latest) includes a signed `.zxp`. It needs no debug mode and no registry keys.

1. Download and install the free [ZXP/UXP Installer by aescripts + aeplugins](https://aescripts.com/learn/zxp-installer/) (Windows and macOS).
2. Download `timer-keeper-vX.Y.Z.zxp` from the latest release.
3. Close After Effects, then open the `.zxp` in the installer: drag it onto the window, or use **File > Open**.
4. Open After Effects and go to **Window > Extensions > Timer Keeper**.

> If the installer says no compatible application was found and marks After Effects as "Action required", Adobe's own installer needs the Creative Cloud desktop app running and signed in. You can still install without it: click **Install Anyway**. If that fails, open the installer's settings (gear icon), turn on **Install for current user only**, and install again.

### For users: manual install (zip)
1. Locate the Adobe After Effects CEP Extensions folder:
   - **Windows:** `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions` (or, per user: `%APPDATA%\Adobe\CEP\extensions`)
   - **macOS:** `/Library/Application Support/Adobe/CEP/extensions` (or, per user: `~/Library/Application Support/Adobe/CEP/extensions`)
2. Extract the release zip and copy the `com.donyaep.TimerKeeper` folder it contains into this directory.
3. Launch After Effects and open the extension via **Window > Extensions > Timer Keeper**.

> If you previously installed "AE TimerKeeper" (`com.dony.aetimerkeeper`), remove it from both CEP extensions folders. The new extension uses a different ID and is treated as a separate install. Your tracked time is not lost: it lives in `Documents/Adobe/TimerData/` and is migrated automatically on first load.

> Unsigned development builds require enabling CEP debug mode once. On Windows, double-click `Add Keys.reg`, included in the release zip, or run:
> ```
> reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
> ```
> On macOS, in Terminal:
> ```
> defaults write com.adobe.CSXS.11 PlayerDebugMode 1 && killall cfprefsd
> ```

## Your data
Your time is saved in `Documents/Adobe/TimerData/timerData.json`: every 30 seconds while the timer runs, and whenever you pause, switch projects or close the panel. Each save writes a temporary file first and keeps the previous version as `timerData.bak.json`, which the panel loads if the main file is missing or damaged. Files from earlier versions are migrated the first time you open the panel, with a backup written before the migration.

## Compatibility
| Requirement | Minimum |
|---|---|
| After Effects | 2022 (22.0) |
| CEP runtime | 11 (Chromium 88) |

> Tested on Windows 11 with After Effects 2026. Earlier 4.x versions were also tested on macOS 12 Monterey with After Effects 2022.

## For developers
Requires **Node.js 20.19+ or 22.12+** (Vite 8 requirement).

```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server (browser preview, reads your real timerData.json without writing it)
npm run build      # type-check + production build to dist/
npm run deploy     # build + copy to %APPDATA%\Adobe\CEP\extensions (local install)
npm run package    # build + zip dist/ into releases/ for distribution
npm run sign       # build + signed .zxp in releases/ (needs ZXPSignCmd and a certificate)
```

After `npm run deploy`, reload the panel with **Refresh Timer Keeper** in its menu. Restart After Effects when `public/jsx/hostscript.jsx` or the manifest changed: reloading the panel does not load the host script again.

### Tech stack
- **React 19** + **TypeScript** UI, bundled with **Vite** (`build.target: chrome88`).
- **react-aria-components** for accessible, keyboard-navigable controls.
- **CSS Modules** + design tokens (no Tailwind), monochrome "instrument" theme.
- Fonts and icons bundled locally (Google Sans Flex + Lucide icons as inline SVG), so the panel works offline.
- **ExtendScript** host logic (`public/jsx/hostscript.jsx`, namespaced under `$.global.TimerKeeper`) bridged to the UI via `CSInterface.evalScript`.

## Changelog
Every version's changes are in [CHANGELOG.md](CHANGELOG.md).

## Support
For help or feedback: [https://donyaep.vercel.app/](https://donyaep.vercel.app/)
