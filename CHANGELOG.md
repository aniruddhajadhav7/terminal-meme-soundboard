# Changelog

All notable changes to **Terminal Meme Soundboard** will be documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

---

## [1.0.0] – 2024-01-01

### Added
- Initial release 🎉
- Terminal Shell Integration listener (`onDidStartTerminalShellExecution` / `onDidEndTerminalShellExecution`)
- Sequential sound rotation for both success and error categories
- Cross-platform playback (macOS `afplay`, Windows PowerShell, Linux `ffplay`/`mpg123`/`paplay`)
- VS Code settings: `terminalMeme.enabled`, `terminalMeme.volume`, `terminalMeme.enableSuccess`, `terminalMeme.enableError`
- Commands: Toggle, Test Success, Test Error, Reset Rotation
- Status bar indicator with click-to-toggle
- Custom sound support (drop `.mp3` files into `media/success/` or `media/error/`)
