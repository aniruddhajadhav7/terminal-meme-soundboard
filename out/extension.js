"use strict";
/**
 * Terminal Meme Soundboard
 *
 * Author : Aniruddha Adhikrao Jadhav
 * GitHub : https://github.com/aniruddhajadhav7
 * LinkedIn: https://www.linkedin.com/in/aniruddhajadhav7
 *
 * Plays meme sounds every time a terminal command succeeds or fails.
 */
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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const soundManager_1 = require("./soundManager");
const terminalListener_1 = require("./terminalListener");
const settings_1 = require("./settings");
// Module-level singletons (kept alive for the extension's lifetime)
let soundManager;
let terminalListener;
let statusBarItem;
// ─── Activation ───────────────────────────────────────────────────────────────
function activate(context) {
    console.log('[TerminalMeme] Extension activating…');
    // 1. Sound manager – discovers & plays audio files
    soundManager = new soundManager_1.SoundManager(context.extensionPath);
    // 2. Terminal listener – hooks into shell integration events
    terminalListener = new terminalListener_1.TerminalListener(soundManager);
    // 3. Status bar item
    statusBarItem = createStatusBar();
    updateStatusBar();
    // 4. Register all commands
    const commands = registerCommands(context);
    // 5. React to settings changes (update status bar text live)
    const configWatcher = vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('terminalMeme')) {
            updateStatusBar();
        }
    });
    // 6. Push everything into the extension context for clean disposal
    context.subscriptions.push(terminalListener, statusBarItem, configWatcher, ...commands);
    console.log(`[TerminalMeme] Activated — ` +
        `success sounds: ${soundManager.getSoundInfo().success.length}, ` +
        `error sounds: ${soundManager.getSoundInfo().error.length}`);
}
// ─── Deactivation ─────────────────────────────────────────────────────────────
function deactivate() {
    soundManager?.dispose();
    console.log('[TerminalMeme] Extension deactivated.');
}
// ─── Status Bar ───────────────────────────────────────────────────────────────
function createStatusBar() {
    const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    item.command = 'terminalMeme.toggleSounds';
    item.tooltip = 'Terminal Meme Soundboard — click to toggle';
    item.show();
    return item;
}
function updateStatusBar() {
    if (!statusBarItem) {
        return;
    }
    if (settings_1.Settings.enabled) {
        statusBarItem.text = '$(unmute) Meme Sounds ON';
        statusBarItem.backgroundColor = undefined;
    }
    else {
        statusBarItem.text = '$(mute) Meme Sounds OFF';
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    }
}
// ─── Commands ─────────────────────────────────────────────────────────────────
function registerCommands(context) {
    return [
        // Toggle enabled / disabled
        vscode.commands.registerCommand('terminalMeme.toggleSounds', () => {
            settings_1.Settings.enabled = !settings_1.Settings.enabled;
            const state = settings_1.Settings.enabled ? 'ON 🔊' : 'OFF 🔇';
            vscode.window.showInformationMessage(`Terminal Meme Soundboard is now ${state}`);
            updateStatusBar();
        }),
        // Preview success sound
        vscode.commands.registerCommand('terminalMeme.testSuccess', () => {
            if (!settings_1.Settings.enabled) {
                vscode.window.showWarningMessage('Terminal Meme Soundboard is currently disabled.');
                return;
            }
            soundManager.playSuccess();
            vscode.window.showInformationMessage('🎉 Playing success sound!');
        }),
        // Preview error sound
        vscode.commands.registerCommand('terminalMeme.testError', () => {
            if (!settings_1.Settings.enabled) {
                vscode.window.showWarningMessage('Terminal Meme Soundboard is currently disabled.');
                return;
            }
            soundManager.playError();
            vscode.window.showInformationMessage('💥 Playing error sound!');
        }),
        // Reset both rotation indices to 0
        vscode.commands.registerCommand('terminalMeme.resetRotation', () => {
            soundManager.resetRotation();
            vscode.window.showInformationMessage('🔄 Sound rotation has been reset to the beginning.');
        }),
    ];
}
//# sourceMappingURL=extension.js.map