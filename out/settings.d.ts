/**
 * Strongly-typed wrapper around the extension's VS Code configuration.
 * All reads go through here so there is a single source of truth.
 */
export declare class Settings {
    private static readonly SECTION;
    /** Whether the entire soundboard is active. */
    static get enabled(): boolean;
    static set enabled(value: boolean);
    /** Playback volume in the range [0.0, 1.0]. */
    static get volume(): number;
    /** Whether success sounds are enabled. */
    static get enableSuccess(): boolean;
    /** Whether error sounds are enabled. */
    static get enableError(): boolean;
    private static get;
    private static update;
}
//# sourceMappingURL=settings.d.ts.map