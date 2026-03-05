import * as vscode from 'vscode';
import { SoundManager } from './soundManager';
/**
 * Subscribes to VS Code's Terminal Shell Integration events.
 *
 * - `onDidStartTerminalShellExecution`  – fired when a command starts
 * - `onDidEndTerminalShellExecution`    – fired when a command finishes;
 *   `event.exitCode` tells us success (0) vs. failure (non-zero / undefined)
 *
 * The listener is entirely disposable so the extension can clean up cleanly.
 */
export declare class TerminalListener implements vscode.Disposable {
    private readonly soundManager;
    private readonly disposables;
    constructor(soundManager: SoundManager);
    private register;
    private onCommandStart;
    private onCommandEnd;
    private showShellIntegrationWarning;
    dispose(): void;
}
//# sourceMappingURL=terminalListener.d.ts.map