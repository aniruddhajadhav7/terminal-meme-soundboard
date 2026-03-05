"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SoundManager = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const settings_1 = require("./settings");
/**
 * Manages sound file discovery, sequential rotation, and cross-platform
 * playback.  Only one sound plays at a time — any in-flight process is
 * killed before starting a new one.
 */
class SoundManager {
    constructor(extensionPath) {
        this.extensionPath = extensionPath;
        this.successSounds = [];
        this.errorSounds = [];
        this.successIndex = 0;
        this.errorIndex = 0;
        this.currentProcess = null;
        this.loadSounds();
    }
    // ─── Sound Discovery ──────────────────────────────────────────────────────
    /**
     * Scans media/success and media/error for .mp3 files and populates the
     * rotation lists.  Called on activation and can be called again at runtime
     * to pick up newly added files.
     */
    loadSounds() {
        this.successSounds = this.scanDirectory('success');
        this.errorSounds = this.scanDirectory('error');
        console.log(`[TerminalMeme] Loaded ${this.successSounds.length} success sound(s) ` +
            `and ${this.errorSounds.length} error sound(s).`);
    }
    scanDirectory(category) {
        const dir = path.join(this.extensionPath, 'media', category);
        if (!fs.existsSync(dir)) {
            console.warn(`[TerminalMeme] Sound directory not found: ${dir}`);
            return [];
        }
        try {
            return fs
                .readdirSync(dir)
                .filter((f) => /\.(mp3|wav|ogg|aac|m4a)$/i.test(f))
                .sort() // deterministic order
                .map((f) => path.join(dir, f));
        }
        catch (err) {
            console.error(`[TerminalMeme] Error scanning "${dir}":`, err);
            return [];
        }
    }
    // ─── Public API ───────────────────────────────────────────────────────────
    playSuccess() {
        if (!settings_1.Settings.enableSuccess) {
            return;
        }
        const file = this.next('success');
        if (file) {
            this.play(file);
        }
        else {
            console.warn('[TerminalMeme] No success sounds found in media/success/');
        }
    }
    playError() {
        if (!settings_1.Settings.enableError) {
            return;
        }
        const file = this.next('error');
        if (file) {
            this.play(file);
        }
        else {
            console.warn('[TerminalMeme] No error sounds found in media/error/');
        }
    }
    resetRotation() {
        this.successIndex = 0;
        this.errorIndex = 0;
        console.log('[TerminalMeme] Sound rotation reset.');
    }
    dispose() {
        this.killCurrentProcess();
    }
    // ─── Rotation Logic ───────────────────────────────────────────────────────
    next(category) {
        if (category === 'success') {
            if (this.successSounds.length === 0) {
                return null;
            }
            const file = this.successSounds[this.successIndex % this.successSounds.length];
            this.successIndex = (this.successIndex + 1) % this.successSounds.length;
            return file;
        }
        else {
            if (this.errorSounds.length === 0) {
                return null;
            }
            const file = this.errorSounds[this.errorIndex % this.errorSounds.length];
            this.errorIndex = (this.errorIndex + 1) % this.errorSounds.length;
            return file;
        }
    }
    // ─── Cross-Platform Playback ──────────────────────────────────────────────
    play(filePath) {
        if (!fs.existsSync(filePath)) {
            console.error(`[TerminalMeme] Sound file not found: ${filePath}`);
            return;
        }
        // Kill any currently-playing sound to prevent overlap
        this.killCurrentProcess();
        const volume = settings_1.Settings.volume;
        try {
            switch (process.platform) {
                case 'darwin':
                    this.playMac(filePath, volume);
                    break;
                case 'win32':
                    this.playWindows(filePath, volume);
                    break;
                default:
                    this.playLinux(filePath, volume);
                    break;
            }
        }
        catch (err) {
            console.error('[TerminalMeme] Playback error:', err);
        }
    }
    // ── macOS: afplay ──────────────────────────────────────────────────────────
    playMac(filePath, volume) {
        // afplay -v <volume 0-255> on older macOS; 0.0-1.0 float is accepted too
        this.currentProcess = (0, child_process_1.execFile)('afplay', ['-v', String(volume), filePath], (err) => {
            if (err && err.signal !== 'SIGTERM') {
                console.error('[TerminalMeme] afplay error:', err.message);
            }
            this.currentProcess = null;
        });
    }
    // ── Windows: PowerShell SoundPlayer ───────────────────────────────────────
    playWindows(filePath, volume) {
        // PowerShell does not support volume directly via SoundPlayer.
        // We adjust system volume via WMI before playing, then restore it.
        const escaped = filePath.replace(/'/g, "''");
        const volPct = Math.round(volume * 100);
        const script = [
            `$vol = [int](([Audio.AudioSessionManager]::DefaultAudioSessionManager.AudioSessionControl).Volume * 100)`,
            `(New-Object -ComObject WScript.Shell).SendKeys([char]174 * [Math]::Abs([Math]::Round(($vol - ${volPct}) / 2)))`,
            `(New-Object Media.SoundPlayer '${escaped}').PlaySync()`,
        ].join('; ');
        this.currentProcess = (0, child_process_1.execFile)('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], (err) => {
            if (err && err.signal !== 'SIGTERM') {
                // Fallback: simple SoundPlayer without volume control
                this.playWindowsFallback(filePath);
            }
            this.currentProcess = null;
        });
    }
    playWindowsFallback(filePath) {
        const escaped = filePath.replace(/'/g, "''");
        const script = `(New-Object Media.SoundPlayer '${escaped}').PlaySync()`;
        this.currentProcess = (0, child_process_1.execFile)('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], (err) => {
            if (err && err.signal !== 'SIGTERM') {
                console.error('[TerminalMeme] PowerShell fallback error:', err.message);
            }
            this.currentProcess = null;
        });
    }
    // ── Linux: ffplay → mpg123 → paplay fallback chain ────────────────────────
    playLinux(filePath, volume) {
        // Prefer ffplay (part of ffmpeg), then mpg123, then paplay
        const volArg = String(Math.round(volume * 100));
        // Try ffplay first
        this.currentProcess = (0, child_process_1.execFile)('ffplay', ['-nodisp', '-autoexit', '-volume', volArg, filePath], (err) => {
            this.currentProcess = null;
            if (err && err.signal !== 'SIGTERM') {
                // Fallback to mpg123
                this.playLinuxMpg123(filePath, volume);
            }
        });
    }
    playLinuxMpg123(filePath, volume) {
        const volArg = String(Math.round(volume * 32768)); // mpg123 scale 0-32768
        this.currentProcess = (0, child_process_1.execFile)('mpg123', ['-f', volArg, '--quiet', filePath], (err) => {
            this.currentProcess = null;
            if (err && err.signal !== 'SIGTERM') {
                // Last resort: paplay (PulseAudio)
                this.playLinuxPaplay(filePath);
            }
        });
    }
    playLinuxPaplay(filePath) {
        this.currentProcess = (0, child_process_1.execFile)('paplay', [filePath], (err) => {
            this.currentProcess = null;
            if (err && err.signal !== 'SIGTERM') {
                vscode.window.showWarningMessage('[Terminal Meme] Could not play sound. ' +
                    'Please install ffplay (ffmpeg), mpg123, or paplay on your system.');
            }
        });
    }
    // ─── Utilities ────────────────────────────────────────────────────────────
    killCurrentProcess() {
        if (this.currentProcess) {
            try {
                this.currentProcess.kill('SIGTERM');
            }
            catch {
                // Process may have already exited — ignore
            }
            this.currentProcess = null;
        }
    }
    /** Returns paths of all loaded sounds (useful for diagnostics). */
    getSoundInfo() {
        return {
            success: [...this.successSounds],
            error: [...this.errorSounds],
        };
    }
}
exports.SoundManager = SoundManager;
//# sourceMappingURL=soundManager.js.map