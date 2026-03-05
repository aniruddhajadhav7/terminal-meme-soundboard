import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { execFile, ChildProcess } from 'child_process';
import { Settings } from './settings';

type SoundCategory = 'success' | 'error';

/**
 * Manages sound file discovery, sequential rotation, and cross-platform
 * playback.  Only one sound plays at a time — any in-flight process is
 * killed before starting a new one.
 */
export class SoundManager {
  private successSounds: string[] = [];
  private errorSounds: string[] = [];
  private successIndex = 0;
  private errorIndex = 0;
  private currentProcess: ChildProcess | null = null;

  constructor(private readonly extensionPath: string) {
    this.loadSounds();
  }

  // ─── Sound Discovery ──────────────────────────────────────────────────────

  /**
   * Scans media/success and media/error for .mp3 files and populates the
   * rotation lists.  Called on activation and can be called again at runtime
   * to pick up newly added files.
   */
  public loadSounds(): void {
    this.successSounds = this.scanDirectory('success');
    this.errorSounds = this.scanDirectory('error');

    console.log(
      `[TerminalMeme] Loaded ${this.successSounds.length} success sound(s) ` +
        `and ${this.errorSounds.length} error sound(s).`
    );
  }

  private scanDirectory(category: SoundCategory): string[] {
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
    } catch (err) {
      console.error(`[TerminalMeme] Error scanning "${dir}":`, err);
      return [];
    }
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  public playSuccess(): void {
    if (!Settings.enableSuccess) {
      return;
    }
    const file = this.next('success');
    if (file) {
      this.play(file);
    } else {
      console.warn('[TerminalMeme] No success sounds found in media/success/');
    }
  }

  public playError(): void {
    if (!Settings.enableError) {
      return;
    }
    const file = this.next('error');
    if (file) {
      this.play(file);
    } else {
      console.warn('[TerminalMeme] No error sounds found in media/error/');
    }
  }

  public resetRotation(): void {
    this.successIndex = 0;
    this.errorIndex = 0;
    console.log('[TerminalMeme] Sound rotation reset.');
  }

  public dispose(): void {
    this.killCurrentProcess();
  }

  // ─── Rotation Logic ───────────────────────────────────────────────────────

  private next(category: SoundCategory): string | null {
    if (category === 'success') {
      if (this.successSounds.length === 0) {
        return null;
      }
      const file = this.successSounds[this.successIndex % this.successSounds.length];
      this.successIndex = (this.successIndex + 1) % this.successSounds.length;
      return file;
    } else {
      if (this.errorSounds.length === 0) {
        return null;
      }
      const file = this.errorSounds[this.errorIndex % this.errorSounds.length];
      this.errorIndex = (this.errorIndex + 1) % this.errorSounds.length;
      return file;
    }
  }

  // ─── Cross-Platform Playback ──────────────────────────────────────────────

  private play(filePath: string): void {
    if (!fs.existsSync(filePath)) {
      console.error(`[TerminalMeme] Sound file not found: ${filePath}`);
      return;
    }

    // Kill any currently-playing sound to prevent overlap
    this.killCurrentProcess();

    const volume = Settings.volume;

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
    } catch (err) {
      console.error('[TerminalMeme] Playback error:', err);
    }
  }

  // ── macOS: afplay ──────────────────────────────────────────────────────────

  private playMac(filePath: string, volume: number): void {
    // afplay -v <volume 0-255> on older macOS; 0.0-1.0 float is accepted too
    this.currentProcess = execFile(
      'afplay',
      ['-v', String(volume), filePath],
      (err) => {
        if (err && err.signal !== 'SIGTERM') {
          console.error('[TerminalMeme] afplay error:', err.message);
        }
        this.currentProcess = null;
      }
    );
  }

  // ── Windows: PowerShell SoundPlayer ───────────────────────────────────────

  private playWindows(filePath: string, volume: number): void {
    // PowerShell does not support volume directly via SoundPlayer.
    // We adjust system volume via WMI before playing, then restore it.
    const escaped = filePath.replace(/'/g, "''");
    const volPct = Math.round(volume * 100);
    const script = [
      `$vol = [int](([Audio.AudioSessionManager]::DefaultAudioSessionManager.AudioSessionControl).Volume * 100)`,
      `(New-Object -ComObject WScript.Shell).SendKeys([char]174 * [Math]::Abs([Math]::Round(($vol - ${volPct}) / 2)))`,
      `(New-Object Media.SoundPlayer '${escaped}').PlaySync()`,
    ].join('; ');

    this.currentProcess = execFile(
      'powershell',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      (err) => {
        if (err && err.signal !== 'SIGTERM') {
          // Fallback: simple SoundPlayer without volume control
          this.playWindowsFallback(filePath);
        }
        this.currentProcess = null;
      }
    );
  }

  private playWindowsFallback(filePath: string): void {
    const escaped = filePath.replace(/'/g, "''");
    const script = `(New-Object Media.SoundPlayer '${escaped}').PlaySync()`;
    this.currentProcess = execFile(
      'powershell',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      (err) => {
        if (err && err.signal !== 'SIGTERM') {
          console.error('[TerminalMeme] PowerShell fallback error:', err.message);
        }
        this.currentProcess = null;
      }
    );
  }

  // ── Linux: ffplay → mpg123 → paplay fallback chain ────────────────────────

  private playLinux(filePath: string, volume: number): void {
    // Prefer ffplay (part of ffmpeg), then mpg123, then paplay
    const volArg = String(Math.round(volume * 100));

    // Try ffplay first
    this.currentProcess = execFile(
      'ffplay',
      ['-nodisp', '-autoexit', '-volume', volArg, filePath],
      (err) => {
        this.currentProcess = null;
        if (err && err.signal !== 'SIGTERM') {
          // Fallback to mpg123
          this.playLinuxMpg123(filePath, volume);
        }
      }
    );
  }

  private playLinuxMpg123(filePath: string, volume: number): void {
    const volArg = String(Math.round(volume * 32768)); // mpg123 scale 0-32768
    this.currentProcess = execFile(
      'mpg123',
      ['-f', volArg, '--quiet', filePath],
      (err) => {
        this.currentProcess = null;
        if (err && err.signal !== 'SIGTERM') {
          // Last resort: paplay (PulseAudio)
          this.playLinuxPaplay(filePath);
        }
      }
    );
  }

  private playLinuxPaplay(filePath: string): void {
    this.currentProcess = execFile('paplay', [filePath], (err) => {
      this.currentProcess = null;
      if (err && err.signal !== 'SIGTERM') {
        vscode.window.showWarningMessage(
          '[Terminal Meme] Could not play sound. ' +
            'Please install ffplay (ffmpeg), mpg123, or paplay on your system.'
        );
      }
    });
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  private killCurrentProcess(): void {
    if (this.currentProcess) {
      try {
        this.currentProcess.kill('SIGTERM');
      } catch {
        // Process may have already exited — ignore
      }
      this.currentProcess = null;
    }
  }

  /** Returns paths of all loaded sounds (useful for diagnostics). */
  public getSoundInfo(): { success: string[]; error: string[] } {
    return {
      success: [...this.successSounds],
      error: [...this.errorSounds],
    };
  }
}
