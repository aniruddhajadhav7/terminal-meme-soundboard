/**
 * Terminal Meme Soundboard
 *
 * Author : Aniruddha Adhikrao Jadhav
 * GitHub : https://github.com/aniruddhajadhav7
 * LinkedIn: https://www.linkedin.com/in/aniruddhajadhav7
 *
 * Plays meme sounds every time a terminal command succeeds or fails.
 */

import * as vscode from 'vscode';
import { SoundManager } from './soundManager';
import { TerminalListener } from './terminalListener';
import { Settings } from './settings';

// Module-level singletons (kept alive for the extension's lifetime)
let soundManager: SoundManager;
let terminalListener: TerminalListener;
let statusBarItem: vscode.StatusBarItem;

// ─── Activation ───────────────────────────────────────────────────────────────

export function activate(context: vscode.ExtensionContext): void {
  console.log('[TerminalMeme] Extension activating…');

  // 1. Sound manager – discovers & plays audio files
  soundManager = new SoundManager(context.extensionPath);

  // 2. Terminal listener – hooks into shell integration events
  terminalListener = new TerminalListener(soundManager);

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
  context.subscriptions.push(
    terminalListener,
    statusBarItem,
    configWatcher,
    ...commands
  );

  console.log(
    `[TerminalMeme] Activated — ` +
      `success sounds: ${soundManager.getSoundInfo().success.length}, ` +
      `error sounds: ${soundManager.getSoundInfo().error.length}`
  );
}

// ─── Deactivation ─────────────────────────────────────────────────────────────

export function deactivate(): void {
  soundManager?.dispose();
  console.log('[TerminalMeme] Extension deactivated.');
}

// ─── Status Bar ───────────────────────────────────────────────────────────────

function createStatusBar(): vscode.StatusBarItem {
  const item = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  item.command = 'terminalMeme.toggleSounds';
  item.tooltip = 'Terminal Meme Soundboard — click to toggle';
  item.show();
  return item;
}

function updateStatusBar(): void {
  if (!statusBarItem) {
    return;
  }
  if (Settings.enabled) {
    statusBarItem.text = '$(unmute) Meme Sounds ON';
    statusBarItem.backgroundColor = undefined;
  } else {
    statusBarItem.text = '$(mute) Meme Sounds OFF';
    statusBarItem.backgroundColor = new vscode.ThemeColor(
      'statusBarItem.warningBackground'
    );
  }
}

// ─── Commands ─────────────────────────────────────────────────────────────────

function registerCommands(
  context: vscode.ExtensionContext
): vscode.Disposable[] {
  return [
    // Toggle enabled / disabled
    vscode.commands.registerCommand('terminalMeme.toggleSounds', () => {
      Settings.enabled = !Settings.enabled;
      const state = Settings.enabled ? 'ON 🔊' : 'OFF 🔇';
      vscode.window.showInformationMessage(
        `Terminal Meme Soundboard is now ${state}`
      );
      updateStatusBar();
    }),

    // Preview success sound
    vscode.commands.registerCommand('terminalMeme.testSuccess', () => {
      if (!Settings.enabled) {
        vscode.window.showWarningMessage(
          'Terminal Meme Soundboard is currently disabled.'
        );
        return;
      }
      soundManager.playSuccess();
      vscode.window.showInformationMessage('🎉 Playing success sound!');
    }),

    // Preview error sound
    vscode.commands.registerCommand('terminalMeme.testError', () => {
      if (!Settings.enabled) {
        vscode.window.showWarningMessage(
          'Terminal Meme Soundboard is currently disabled.'
        );
        return;
      }
      soundManager.playError();
      vscode.window.showInformationMessage('💥 Playing error sound!');
    }),

    // Reset both rotation indices to 0
    vscode.commands.registerCommand('terminalMeme.resetRotation', () => {
      soundManager.resetRotation();
      vscode.window.showInformationMessage(
        '🔄 Sound rotation has been reset to the beginning.'
      );
    }),
  ];
}
