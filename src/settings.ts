import * as vscode from 'vscode';

/**
 * Strongly-typed wrapper around the extension's VS Code configuration.
 * All reads go through here so there is a single source of truth.
 */
export class Settings {
  private static readonly SECTION = 'terminalMeme';

  /** Whether the entire soundboard is active. */
  static get enabled(): boolean {
    return this.get<boolean>('enabled', true);
  }

  static set enabled(value: boolean) {
    this.update('enabled', value);
  }

  /** Playback volume in the range [0.0, 1.0]. */
  static get volume(): number {
    const raw = this.get<number>('volume', 0.8);
    // Clamp to valid range defensively
    return Math.min(1.0, Math.max(0.0, raw));
  }

  /** Whether success sounds are enabled. */
  static get enableSuccess(): boolean {
    return this.get<boolean>('enableSuccess', true);
  }

  /** Whether error sounds are enabled. */
  static get enableError(): boolean {
    return this.get<boolean>('enableError', true);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private static get<T>(key: string, defaultValue: T): T {
    const config = vscode.workspace.getConfiguration(this.SECTION);
    return config.get<T>(key, defaultValue);
  }

  private static update(key: string, value: unknown): void {
    const config = vscode.workspace.getConfiguration(this.SECTION);
    config.update(key, value, vscode.ConfigurationTarget.Global).then(
      undefined,
      (err: unknown) => console.error(`[TerminalMeme] Failed to update setting "${key}":`, err)
    );
  }
}
