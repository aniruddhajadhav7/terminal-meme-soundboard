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
exports.Settings = void 0;
const vscode = __importStar(require("vscode"));
/**
 * Strongly-typed wrapper around the extension's VS Code configuration.
 * All reads go through here so there is a single source of truth.
 */
class Settings {
    /** Whether the entire soundboard is active. */
    static get enabled() {
        return this.get('enabled', true);
    }
    static set enabled(value) {
        this.update('enabled', value);
    }
    /** Playback volume in the range [0.0, 1.0]. */
    static get volume() {
        const raw = this.get('volume', 0.8);
        // Clamp to valid range defensively
        return Math.min(1.0, Math.max(0.0, raw));
    }
    /** Whether success sounds are enabled. */
    static get enableSuccess() {
        return this.get('enableSuccess', true);
    }
    /** Whether error sounds are enabled. */
    static get enableError() {
        return this.get('enableError', true);
    }
    // ─── Helpers ─────────────────────────────────────────────────────────────
    static get(key, defaultValue) {
        const config = vscode.workspace.getConfiguration(this.SECTION);
        return config.get(key, defaultValue);
    }
    static update(key, value) {
        const config = vscode.workspace.getConfiguration(this.SECTION);
        config.update(key, value, vscode.ConfigurationTarget.Global).then(undefined, (err) => console.error(`[TerminalMeme] Failed to update setting "${key}":`, err));
    }
}
exports.Settings = Settings;
Settings.SECTION = 'terminalMeme';
//# sourceMappingURL=settings.js.map