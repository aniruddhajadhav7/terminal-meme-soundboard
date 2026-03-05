import * as vscode from 'vscode';
import { SoundManager } from './soundManager';
import { Settings } from './settings';

/**
 * Subscribes to VS Code's Terminal Shell Integration events.
 *
 * - `onDidStartTerminalShellExecution`  – fired when a command starts
 * - `onDidEndTerminalShellExecution`    – fired when a command finishes;
 *   `event.exitCode` tells us success (0) vs. failure (non-zero / undefined)
 *
 * The listener is entirely disposable so the extension can clean up cleanly.
 */
export class TerminalListener implements vscode.Disposable {
  private readonly disposables: vscode.Disposable[] = [];

  constructor(private readonly soundManager: SoundManager) {
    this.register();
  }

  private register(): void {
    // ── Shell Integration: command started ──────────────────────────────────
    if ('onDidStartTerminalShellExecution' in vscode.window) {
      const startSub = (
        vscode.window as unknown as {
          onDidStartTerminalShellExecution: vscode.Event<vscode.TerminalShellExecutionStartEvent>;
        }
      ).onDidStartTerminalShellExecution(this.onCommandStart.bind(this));

      this.disposables.push(startSub);
    } else {
      console.warn(
        '[TerminalMeme] onDidStartTerminalShellExecution is not available. ' +
          'Make sure you are running VS Code ≥ 1.85 with shell integration enabled.'
      );
    }

    // ── Shell Integration: command finished ─────────────────────────────────
    if ('onDidEndTerminalShellExecution' in vscode.window) {
      const endSub = (
        vscode.window as unknown as {
          onDidEndTerminalShellExecution: vscode.Event<vscode.TerminalShellExecutionEndEvent>;
        }
      ).onDidEndTerminalShellExecution(this.onCommandEnd.bind(this));

      this.disposables.push(endSub);
    } else {
      console.warn(
        '[TerminalMeme] onDidEndTerminalShellExecution is not available. ' +
          'Make sure you are running VS Code ≥ 1.85 with shell integration enabled.'
      );
      this.showShellIntegrationWarning();
    }
  }

  // ─── Event Handlers ───────────────────────────────────────────────────────

  private onCommandStart(event: vscode.TerminalShellExecutionStartEvent): void {
    const cmd = event.execution?.commandLine?.value ?? '<unknown>';
    console.log(`[TerminalMeme] Command started: ${cmd}`);
  }

  private onCommandEnd(event: vscode.TerminalShellExecutionEndEvent): void {
    if (!Settings.enabled) {
      return;
    }

    const exitCode = event.exitCode;
    const cmd = event.execution?.commandLine?.value ?? '<unknown>';

    console.log(`[TerminalMeme] Command finished: "${cmd}" | exitCode: ${exitCode}`);

    if (exitCode === 0) {
      // ── SUCCESS ──────────────────────────────────────────────────────────
      this.soundManager.playSuccess();
    } else {
      // exitCode !== 0 or undefined (shell integration couldn't capture it)
      // ── ERROR ────────────────────────────────────────────────────────────
      this.soundManager.playError();
    }
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private showShellIntegrationWarning(): void {
    const msg =
      'Terminal Meme Soundboard requires shell integration. ' +
      'Add `"terminal.integrated.shellIntegration.enabled": true` to your settings ' +
      'and reload VS Code.';

    vscode.window
      .showWarningMessage(msg, 'Open Settings')
      .then((choice) => {
        if (choice === 'Open Settings') {
          vscode.commands.executeCommand(
            'workbench.action.openSettings',
            'terminal.integrated.shellIntegration.enabled'
          );
        }
      });
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
    this.disposables.length = 0;
  }
}
