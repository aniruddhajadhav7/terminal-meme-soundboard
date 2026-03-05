# 🎵 Terminal Meme Soundboard

> **Because your terminal deserves a soundtrack.**

A Visual Studio Code extension that plays meme sounds every time a terminal command **succeeds** or **fails** — using VS Code's native Shell Integration API for accurate exit-code detection.

[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/aniruddhajadhav7.terminal-meme-soundboard?color=blue&logo=visual-studio-code)](https://marketplace.visualstudio.com/items?itemName=aniruddhajadhav7.terminal-meme-soundboard)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🎯 **Accurate detection** | Uses VS Code Shell Integration (`onDidEndTerminalShellExecution`) for real exit codes |
| 🔁 **Sound rotation** | Cycles through `success1 → success2 → success3 → success1…` and same for errors |
| 🖥️ **Cross-platform** | macOS (`afplay`), Windows (PowerShell), Linux (`ffplay` / `mpg123` / `paplay`) |
| 🎧 **No overlap** | Kills any currently playing sound before starting the next one |
| 🎵 **Custom sounds** | Drop any `.mp3` into the media folders — auto-detected on startup |
| 🎚️ **Volume control** | Set volume from `0.0` to `1.0` in settings |
| 🔇 **Toggleable** | One click on the status bar or a command to turn it on/off |
| ⚙️ **Granular control** | Enable/disable success and error sounds independently |

---

## 📦 Installation

### From VS Code Marketplace
1. Open VS Code
2. Press `Ctrl+P` / `Cmd+P`
3. Type `ext install aniruddhajadhav7.terminal-meme-soundboard`
4. Press Enter

### From a `.vsix` file
```bash
code --install-extension terminal-meme-soundboard-1.0.0.vsix
```

Or via VS Code: **Extensions → ⋯ → Install from VSIX…**

---

## 🚀 Usage

Once installed, the extension activates automatically when VS Code starts.

1. Open a terminal (`Ctrl+`` ` or `Cmd+`` `)
2. Run any command:
   ```bash
   npm install        # → plays a success sound 🎉
   git status         # → plays a success sound 🎉
   node nonexistent   # → plays an error sound 💥
   ```
3. Sounds play automatically based on the command's exit code.

> **Shell Integration Required**  
> Add this to your VS Code settings if sounds don't trigger:
> ```json
> "terminal.integrated.shellIntegration.enabled": true
> ```

---

## 🎵 Adding Your Own Sounds

You can swap out or add new sounds at any time.

### Step 1 – Locate the extension directory

| OS | Path |
|---|---|
| **macOS / Linux** | `~/.vscode/extensions/aniruddhajadhav7.terminal-meme-soundboard-<version>/` |
| **Windows** | `%USERPROFILE%\.vscode\extensions\aniruddhajadhav7.terminal-meme-soundboard-<version>\` |

From VS Code you can open it quickly:
```
Ctrl+Shift+P → "Open Extension Folder"
```

### Step 2 – Open the media folder

```
terminal-meme-soundboard-<version>/
└── media/
    ├── success/   ← put success sounds here
    └── error/     ← put error sounds here
```

### Step 3 – Add your `.mp3` files

Supported formats: `.mp3`, `.wav`, `.ogg`, `.aac`, `.m4a`

Name them anything you like:
```
media/success/wow.mp3
media/success/nice_one.mp3
media/error/sad_trombone.mp3
media/error/oof.mp3
```

### Step 4 – Restart VS Code

The extension scans the folders on startup — new files are picked up automatically, no configuration needed.

> **Where to find free meme sounds:**
> - [Myinstants](https://www.myinstants.com) – huge library of meme buttons
> - [Pixabay Sound Effects](https://pixabay.com/sound-effects/) – royalty-free audio
> - [Freesound](https://freesound.org) – community sound library

---

## ⌨️ Commands

Access via `Ctrl+Shift+P` / `Cmd+Shift+P`:

| Command | Description |
|---|---|
| `Terminal Meme: Toggle Sounds` | Enable or disable the entire soundboard |
| `Terminal Meme: Test Success Sound` | Preview the next success sound immediately |
| `Terminal Meme: Test Error Sound` | Preview the next error sound immediately |
| `Terminal Meme: Reset Sound Rotation` | Restart rotation from `sound1` |

---

## ⚙️ Settings

Configure via **Settings → Extensions → Terminal Meme Soundboard** or add to `settings.json`:

```json
{
  "terminalMeme.enabled": true,
  "terminalMeme.volume": 0.8,
  "terminalMeme.enableSuccess": true,
  "terminalMeme.enableError": true
}
```

| Setting | Type | Default | Description |
|---|---|---|---|
| `terminalMeme.enabled` | `boolean` | `true` | Master on/off switch |
| `terminalMeme.volume` | `number` | `0.8` | Volume from `0.0` (silent) to `1.0` (full) |
| `terminalMeme.enableSuccess` | `boolean` | `true` | Play sound on exit code `0` |
| `terminalMeme.enableError` | `boolean` | `true` | Play sound on non-zero exit code |

---

## 🖥️ Status Bar

The extension adds a clickable status bar item on the right side:

| State | Display |
|---|---|
| Enabled | `🔊 Meme Sounds ON` |
| Disabled | `🔇 Meme Sounds OFF` |

Click it to toggle the soundboard instantly.

---

## 🔧 Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [VS Code](https://code.visualstudio.com/) v1.85 or later
- npm (comes with Node.js)

### Step-by-step Setup

**1. Install VS Code Extension tooling**
```bash
npm install -g yo generator-code @vscode/vsce
```

**2. Clone the repository**
```bash
git clone https://github.com/aniruddhajadhav7/terminal-meme-soundboard.git
cd terminal-meme-soundboard
```

**3. Install dependencies**
```bash
npm install
```

**4. Add sound files**

Copy your `.mp3` files into:
```
media/success/success1.mp3
media/success/success2.mp3
media/success/success3.mp3
media/error/error1.mp3
media/error/error2.mp3
media/error/error3.mp3
```

**5. Compile TypeScript**
```bash
npm run compile
# or watch mode (recompiles on save):
npm run watch
```

**6. Launch the Extension Development Host**

Press **F5** in VS Code (or go to **Run → Start Debugging**).

A new VS Code window opens with the extension loaded.

---

## 🧪 Testing the Extension

In the Extension Development Host window:

1. Open an integrated terminal (`Ctrl+`` ` or `Cmd+`` `)
2. Run commands that succeed:
   ```bash
   ls
   git status
   npm install
   echo hello
   ```
   → You should hear a **success** sound after each command.

3. Run commands that fail:
   ```bash
   node nonexistent_file.js
   git checkout branch_that_doesnt_exist
   cat /no/such/file
   ```
   → You should hear an **error** sound after each command.

4. Test commands manually:
   - Press `Ctrl+Shift+P` → `Terminal Meme: Test Success Sound`
   - Press `Ctrl+Shift+P` → `Terminal Meme: Test Error Sound`

5. Toggle with the status bar item in the bottom-right corner.

> **No sound?** Check that shell integration is enabled:
> ```json
> "terminal.integrated.shellIntegration.enabled": true
> ```
> Then reload VS Code and try again.

---

## 📦 Packaging the Extension

**1. Install vsce globally**
```bash
npm install -g @vscode/vsce
```

**2. Package into a `.vsix` file**
```bash
vsce package
```

This creates `terminal-meme-soundboard-1.0.0.vsix` in the project root.

**3. Install the `.vsix` locally**
```bash
code --install-extension terminal-meme-soundboard-1.0.0.vsix
```

Or in VS Code: **Extensions panel → ⋯ (three dots) → Install from VSIX…**

---

## 🚀 Publishing to the VS Code Marketplace

### Step 1 – Create a Microsoft Publisher account

1. Go to [https://marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage)
2. Sign in with a Microsoft account
3. Click **Create publisher**
4. Choose an ID (e.g., `aniruddhajadhav7`) — this must match `publisher` in `package.json`

### Step 2 – Generate a Personal Access Token (PAT)

1. Go to [https://dev.azure.com](https://dev.azure.com) → your organization
2. Click your profile → **Personal access tokens**
3. Click **New Token**
   - Name: `vsce-publish`
   - Organization: **All accessible organizations**
   - Expiration: choose a duration
   - Scopes: **Marketplace → Manage**
4. Copy the token immediately (you can't see it again)

### Step 3 – Login with vsce

```bash
vsce login aniruddhajadhav7
# Paste your PAT when prompted
```

### Step 4 – Update `package.json`

Make sure these fields are set:
```json
{
  "publisher": "aniruddhajadhav7",
  "version": "1.0.0",
  "repository": {
    "url": "https://github.com/aniruddhajadhav7/terminal-meme-soundboard"
  }
}
```

### Step 5 – Publish

```bash
vsce publish
```

Or combine packaging and publishing:
```bash
vsce publish patch   # bumps patch version and publishes
vsce publish minor   # bumps minor version
vsce publish major   # bumps major version
```

The extension will be live on the Marketplace within minutes.

---

## 🐙 GitHub Setup

**1. Create a new repository**

Go to [https://github.com/new](https://github.com/new):
- Repository name: `terminal-meme-soundboard`
- Description: `Play meme sounds when terminal commands succeed or fail`
- Visibility: Public
- Do **not** initialize with README (we already have one)

**2. Initialize git locally**

```bash
cd terminal-meme-soundboard
git init
git add .
git commit -m "feat: initial release v1.0.0"
```

**3. Connect to GitHub and push**

```bash
git remote add origin https://github.com/aniruddhajadhav7/terminal-meme-soundboard.git
git branch -M main
git push -u origin main
```

**4. Tag the release**

```bash
git tag v1.0.0
git push origin v1.0.0
```

---

## 🏗️ Project Structure

```
terminal-meme-soundboard/
├── src/
│   ├── extension.ts          # Activation, commands, status bar
│   ├── terminalListener.ts   # Shell Integration event hooks
│   ├── soundManager.ts       # Sound discovery, rotation, playback
│   └── settings.ts           # Typed settings wrapper
├── media/
│   ├── success/
│   │   ├── success1.mp3
│   │   ├── success2.mp3
│   │   └── success3.mp3
│   ├── error/
│   │   ├── error1.mp3
│   │   ├── error2.mp3
│   │   └── error3.mp3
│   └── icon.png              # Extension icon (128×128)
├── .vscode/
│   ├── launch.json           # F5 debug configuration
│   ├── tasks.json            # Build task
│   └── extensions.json       # Recommended extensions
├── out/                      # Compiled JS (gitignored)
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── .vscodeignore
├── .gitignore
├── CHANGELOG.md
├── LICENSE
└── README.md
```

---

## 🤝 Contributing

Contributions, bug reports, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-awesome-feature`
3. Make your changes and add tests if applicable
4. Run lint: `npm run lint`
5. Commit: `git commit -m "feat: add my awesome feature"`
6. Push: `git push origin feat/my-awesome-feature`
7. Open a Pull Request

### Commit style (conventional commits)

```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
refactor: Code change that is neither fix nor feature
chore:    Dependency updates, build changes
```

---

## 👤 Author

**Aniruddha Adhikrao Jadhav**

- 🐙 GitHub: [@aniruddhajadhav7](https://github.com/aniruddhajadhav7)
- 💼 LinkedIn: [aniruddhajadhav7](https://www.linkedin.com/in/aniruddhajadhav7)

---

## 📄 License

[MIT](LICENSE) © 2024 Aniruddha Adhikrao Jadhav

---

*Made with ❤️ and a questionable sense of humor.*
