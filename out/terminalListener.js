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
exports.TerminalListener = void 0;
const vscode = __importStar(require("vscode"));
const settings_1 = require("./settings");
/**
 * Subscribes to VS Code's Terminal Shell Integration events.
 *
 * - `onDidStartTerminalShellExecution`  – fired when a command starts
 * - `onDidEndTerminalShellExecution`    – fired when a command finishes;
 *   `event.exitCode` tells us success (0) vs. failure (non-zero / undefined)
 *
 * The listener is entirely disposable so the extension can clean up cleanly.
 */
class TerminalListener {
    constructor(soundManager) {
        this.soundManager = soundManager;
        this.disposables = [];
        this.register();
    }
    register() {
        // ── Shell Integration: command started ──────────────────────────────────
        if ('onDidStartTerminalShellExecution' in vscode.window) {
            const startSub = vscode.window.onDidStartTerminalShellExecution(this.onCommandStart.bind(this));
            this.disposables.push(startSub);
        }
        else {
            console.warn('[TerminalMeme] onDidStartTerminalShellExecution is not available. ' +
                'Make sure you are running VS Code ≥ 1.85 with shell integration enabled.');
        }
        // ── Shell Integration: command finished ─────────────────────────────────
        if ('onDidEndTerminalShellExecution' in vscode.window) {
            const endSub = vscode.window.onDidEndTerminalShellExecution(this.onCommandEnd.bind(this));
            this.disposables.push(endSub);
        }
        else {
            console.warn('[TerminalMeme] onDidEndTerminalShellExecution is not available. ' +
                'Make sure you are running VS Code ≥ 1.85 with shell integration enabled.');
            this.showShellIntegrationWarning();
        }
    }
    // ─── Event Handlers ───────────────────────────────────────────────────────
    onCommandStart(event) {
        const cmd = event.execution?.commandLine?.value ?? '<unknown>';
        console.log(`[TerminalMeme] Command started: ${cmd}`);
    }
    onCommandEnd(event) {
        if (!settings_1.Settings.enabled) {
            return;
        }
        const exitCode = event.exitCode;
        const cmd = event.execution?.commandLine?.value ?? '<unknown>';
        console.log(`[TerminalMeme] Command finished: "${cmd}" | exitCode: ${exitCode}`);
        if (exitCode === 0) {
            // ── SUCCESS ──────────────────────────────────────────────────────────
            this.soundManager.playSuccess();
        }
        else {
            // exitCode !== 0 or undefined (shell integration couldn't capture it)
            // ── ERROR ────────────────────────────────────────────────────────────
            this.soundManager.playError();
        }
    }
    // ─── Helpers ─────────────────────────────────────────────────────────────
    showShellIntegrationWarning() {
        const msg = 'Terminal Meme Soundboard requires shell integration. ' +
            'Add `"terminal.integrated.shellIntegration.enabled": true` to your settings ' +
            'and reload VS Code.';
        vscode.window
            .showWarningMessage(msg, 'Open Settings')
            .then((choice) => {
            if (choice === 'Open Settings') {
                vscode.commands.executeCommand('workbench.action.openSettings', 'terminal.integrated.shellIntegration.enabled');
            }
        });
    }
    dispose() {
        this.disposables.forEach((d) => d.dispose());
        this.disposables.length = 0;
    }
}
exports.TerminalListener = TerminalListener;
//# sourceMappingURL=terminalListener.js.map