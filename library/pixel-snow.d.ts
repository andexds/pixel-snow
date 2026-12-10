/**
 * Type declarations for the standalone pixel-snow module.
 *
 * @module
 */
/** Options for mounting a decorative snow scene on the current document. */
export interface PixelSnowOptions {
    /** Size of one pixel cell in CSS pixels. Defaults to 2 */
    cellSize?: number;
    /** Whether existing snow follows the page during scrolling. Defaults to 'fixed' */
    scroll?: 'fixed' | 'page';
    /**
     * Behaviour on touch screens. 'simple' keeps the snow on the screen and ignores obstacles,
     * so it only piles on the floor; 'full' uses every option as on desktop. Defaults to 'simple'
     */
    mobile?: 'simple' | 'full';
    /** Multiplier for how often new flakes appear. Defaults to 1 */
    density?: number;
    /**
     * Weather from 0 (calm: slow snow straight down) to 1 (blizzard: fast snow on a turning wind
     * that comes from the top and both sides). Sets the fall speed, wind and snowfall rate. Defaults to 0.3
     */
    storm?: number;
    /** Time between clearing base layers, in milliseconds. Use zero to disable. Defaults to 4000 */
    meltInterval?: number;
    /** Maximum number of settled cells across the whole scene. Defaults to 8000 */
    maxSettled?: number;
    /** Upper limit on the number of whole flying flakes. Defaults to 48 */
    maxFlakes?: number;
    /** Stacking order of the decorative layer. Defaults to 1000 */
    zIndex?: number;
    /** CSS selector for solid obstacles. Defaults to '[data-snow-obstacle]' */
    selector?: string;
    /** Optional random source returning numbers in [0, 1). */
    random?: () => number;
}

/** Options that can change while snow is running. */
export type PixelSnowSettings = Pick<PixelSnowOptions, 'storm' | 'density' | 'meltInterval' | 'maxSettled'>;

/** Controls a mounted snow scene. */
export interface PixelSnowController {
    /** Updates settings in place. */
    configure(settings: PixelSnowSettings): void;
    /** Freezes the scene at its current position. */
    pause(): void;
    /** Resumes the scene. */
    resume(): void;
    /** Stops playback and removes the overlay and its listeners. */
    destroy(): void;
}

/** Mounts pixel snow after document.body exists. */
export function mountPixelSnow(options?: PixelSnowOptions): PixelSnowController;
