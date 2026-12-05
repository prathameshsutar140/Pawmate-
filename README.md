# 🐾 PawMate — Your Desktop Pet Companion

<p align="center">
  <strong>A little companion for your desktop. A little motivation for your day.</strong>
</p>

<p align="center">
  <a href="https://pawmate-app-fawn.vercel.app/">Live Web Preview</a> ·
  <a href="https://github.com/prathameshsutar140/Pawmate-">GitHub Repository</a>
</p>

PawMate is a Windows desktop pet and productivity companion. It brings an animated virtual pet onto your desktop, lets you turn a personal pet photo into an animated companion, and combines playful interactions with focused work sessions.

The desktop application targets Windows 10 and Windows 11. Its architecture uses Electron, React, and TypeScript, with local SQLite persistence and optional Gemini-powered features. Core companion behaviour and productivity tools can run without an AI API key.

---

## ✨ Features

### 🐶 Desktop Pet Companions
- Choose from **15 built-in pet species**.
- Keep an animated companion visible in a transparent, frameless desktop window.
- Enjoy autonomous behaviour driven by a **16-state behaviour engine**.
- Cursor-aware interactions, gaze tracking, click-burst tracking, and personality-weighted behaviour scheduling.
- Pet positioning that accounts for the taskbar, desktop bounds, and multiple monitors.
- Access desktop controls through the system tray and dashboard.

### 💛 Make My Pet Alive
- Create a companion from a personal pet photo.
- Guided **9-step photo studio** workflow.
- Canvas-based image processing for background removal and cutout generation.
- Generate a **14-cell sprite sheet** for custom pet animation.
- Adjust the edge threshold and crop the image to improve the cutout.
- Browse custom pet profiles in the gallery.

### ⏱️ Focus & Productivity
- **50-minute focus / 15-minute break** timer.
- Persistent timer state between app sessions.
- Session logs and productivity statistics.
- Shared timer and statistics engines across supported app surfaces.

### 🤖 Optional AI Companion
- Optional Gemini integration for AI companion responses and consent-gated pet photo analysis.
- Gemini requests are handled by the Electron main process instead of exposing the API key to the renderer.
- PawMate remains usable without a Gemini key through its offline companion experience.

### 🔔 Desktop Experience
- Windows system tray menu and desktop notifications.
- Optional Windows startup integration.
- Click-through mode controls for the desktop overlay.
- Multi-monitor positioning and recovery controls.
- Procedural sound effects through the Web Audio API.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| TypeScript | Application logic and shared services |
| React | Dashboard and interactive UI |
| Electron | Windows desktop runtime and native integration |
| Vite | Frontend development and production build |
| SQLite / better-sqlite3 | Local application persistence |
| Gemini API | Optional AI companion and consent-based photo analysis |
| Canvas APIs | Pet image cutout and sprite-sheet generation |
| Web Audio API | Procedural sound effects |
| Node.js | Desktop main-process runtime |
| electron-builder | Windows installer packaging |

---

## 🏗️ Architecture & Project Areas

| Path | Responsibility |
|---|---|
| electron/main.ts | Electron main process, desktop windows, single-instance handling, taskbar-aware positioning, behaviour loop, monitor handling, and startup integration |
| electron/preload.ts | Context-isolated bridge exposed as window.pawmate |
| electron/ipc/validators.ts | Runtime validation for IPC input |
| electron/ipc/handlers.ts | IPC request handlers |
| electron/database/sqlite.ts | Local SQLite settings, timer state, session logs, custom pets, and chat history |
| electron/services/ | System tray, notifications, and protected Gemini client |
| pet-engine/ | Pet state machine, behaviour scheduling, cursor tracking, and movement control |
| animation/ | Sprite-sheet playback |
| services/timerEngine.ts | Shared focus and break timer logic |
| services/statsEngine.ts | Productivity statistics aggregation |
| services/petPositioning.ts | Taskbar and desktop positioning calculations |
| services/imageService.ts | Image cutout and sprite-sheet generation |
| services/soundEngine.ts | Procedural audio |
| services/offlineCompanion.ts | Offline companion responses |
| services/desktopBridge.ts | Electron/web runtime bridge |
| components/ | Pet character, desktop overlay, photo studio, gallery, and dashboard UI |
| tests/ | Unit and integration tests for core application behaviour |

These are the major modules documented by the project. Individual files and implementation details may evolve.

---

## 🔐 Security & Privacy

PawMate is designed to keep desktop capabilities and sensitive operations in the Electron main process.

- **Context isolation:** enabled in the Electron renderer.
- **Node integration:** disabled in the renderer.
- **Sandboxing:** enabled for the renderer process.
- **Preload bridge:** renderer access to desktop functionality is mediated through the preload API.
- **IPC validation:** incoming IPC data is checked at runtime.
- **Local persistence:** settings, timer state, session logs, custom pets, and chat history are stored in a local SQLite database.
- **Protected AI key:** the Gemini API key belongs in local environment configuration and is consumed by the main-process service.
- **Optional AI:** no Gemini key is required for the offline companion and core local functionality.
- **Photo analysis consent:** AI-based pet photo analysis is designed to be consent-gated.

### API key safety

Never commit a real API key, password, or other secret to GitHub. Keep local environment files out of version control and rotate any key that has accidentally been published.

---

## 💻 Getting Started

### Requirements
- Windows 10 or Windows 11 for the desktop experience.
- Node.js and npm.
- Git.
- A code editor such as Visual Studio Code.
- Optional: a Gemini API key for AI companion responses and opt-in photo analysis.

### 1. Clone the repository

~~~bash
git clone https://github.com/prathameshsutar140/Pawmate-.git
cd Pawmate-
~~~

### 2. Install desktop dependencies

The current project setup documents this dependency installation:

~~~bash
npm install --no-save electron electron-builder better-sqlite3 @types/better-sqlite3 vite @vitejs/plugin-react concurrently wait-on
~~~

### 3. Configure optional Gemini access

If you want Gemini-powered responses or consent-based photo analysis, configure GEMINI_API_KEY in your local .env file:

~~~env
GEMINI_API_KEY=your_gemini_api_key
~~~

Keep this file local. Do not add real credentials to commits, screenshots, or issue reports. PawMate can run without this key.

### 4. Start Electron in development

Start the Vite development server:

~~~bash
npx vite -c vite.electron.config.ts
~~~

In a second terminal, compile and launch Electron:

~~~bash
npx tsc -p tsconfig.electron.json
npx electron electron-dist/main/electron/main.js
~~~

### 5. Build the Windows installer

~~~bash
npx tsc -p tsconfig.electron.json
npx vite build -c vite.electron.config.ts
npx electron-builder --win --config electron-builder.yml
~~~

The documented installer output is:

~~~text
release/PawMate-Setup-1.0.0.exe
~~~

---

## 🧪 Tests

Run the documented Node.js test command:

~~~bash
node --experimental-strip-types --test tests/*.test.ts
~~~

The test suite covers:
- Timer cycles.
- Pet state-machine transitions.
- Image validation.
- Statistics aggregation.
- Taskbar and pet positioning.
- IPC input validation.

Run relevant tests after changing shared logic, pet behaviour, image handling, or IPC contracts.

---

## 🛠️ Troubleshooting

| Issue | What to try |
|---|---|
| Pet overlay does not respond to clicks | Check whether Click-Through Mode is enabled. Toggle it off using Customisation or the System Tray menu. |
| Pet appears outside the visible desktop after disconnecting a monitor | Open **Settings → Detected Displays** and choose **Move Pet Here**, or use **Snap Pet to Taskbar** from the tray menu. |
| Pet photo cutout has background remnants | Adjust the edge-threshold control in Step 3 of My Pet Studio, or crop the image more closely around the pet. |
| Gemini features do not respond | Confirm that the local GEMINI_API_KEY is configured correctly. The offline companion does not require it. |

---

## 🗺️ Roadmap

Potential areas for continued development:
- More pet species, personalities, and animation variations.
- More customisation for uploaded pet companions.
- Additional focus-session insights and dashboard improvements.
- Further accessibility and interaction options.
- More automated coverage for desktop behaviour and packaging.
- Continued performance and multi-monitor refinements.

Roadmap items are development goals, not claims that they are already implemented.

---

## 🤝 Contributing

Contributions, bug reports, and thoughtful feature suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make a focused change.
4. Run the relevant tests.
5. Commit your changes with a clear message.
6. Push your branch and open a pull request describing the change.

For bug reports, include your Windows version, steps to reproduce, expected behaviour, and relevant error messages. Do not include API keys or other secrets.

---

## 📄 License

No license file was identified in the existing repository documentation during this update. Until a license is added, do not assume that the project is available for unrestricted reuse, modification, or redistribution.

---

## 👨‍💻 Project

**PawMate — Your Desktop Pet Companion**

Created by **[Prathamesh Sutar](https://github.com/prathameshsutar140)**.

- Repository: [prathameshsutar140/Pawmate-](https://github.com/prathameshsutar140/Pawmate-)
- Live web preview: [pawmate-app-fawn.vercel.app](https://pawmate-app-fawn.vercel.app/)

<p align="center">
  <strong>Make your desktop a little more alive. 🐾</strong>
</p>
