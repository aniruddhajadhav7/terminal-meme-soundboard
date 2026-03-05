/**
 * Manages sound file discovery, sequential rotation, and cross-platform
 * playback.  Only one sound plays at a time — any in-flight process is
 * killed before starting a new one.
 */
export declare class SoundManager {
    private readonly extensionPath;
    private successSounds;
    private errorSounds;
    private successIndex;
    private errorIndex;
    private currentProcess;
    constructor(extensionPath: string);
    /**
     * Scans media/success and media/error for .mp3 files and populates the
     * rotation lists.  Called on activation and can be called again at runtime
     * to pick up newly added files.
     */
    loadSounds(): void;
    private scanDirectory;
    playSuccess(): void;
    playError(): void;
    resetRotation(): void;
    dispose(): void;
    private next;
    private play;
    private playMac;
    private playWindows;
    private playWindowsFallback;
    private playLinux;
    private playLinuxMpg123;
    private playLinuxPaplay;
    private killCurrentProcess;
    /** Returns paths of all loaded sounds (useful for diagnostics). */
    getSoundInfo(): {
        success: string[];
        error: string[];
    };
}
//# sourceMappingURL=soundManager.d.ts.map