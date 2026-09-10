import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export const COLS = 9;

// Width of the content column: 90% of the screen (5% margins on each side)
// but never wider than the cap. Phones never reach the cap — the widest
// iPhone is 440pt and 90% of that is 396 — so everything there is computed
// exactly as before. It only binds on a tablet, where otherwise a board cell
// grows from 39pt to 82pt and the board stops fitting by height.
const CONTENT_RATIO = 0.9;
export const MAX_CONTENT_WIDTH = 500;

// The height every hard-coded vertical offset in the screens was tuned for.
const REFERENCE_HEIGHT = 852;

// From this height up the hard-coded offsets are guaranteed to fit and need
// no adjustment. Below it they do not: at 667 points (iPhone SE, and exactly
// the window iPadOS hands to iPhone-only apps) the tutorial content overlaps
// the button.
const SAFE_PHONE_HEIGHT = 812;

// Board layout measurements taken from the running app.
// Everything above the play area: the score header, the divider and the row
// of lives. Device-independent, since font sizes and paddings are fixed.
const BOARD_CHROME = 131;
// Everything inside the play area other than the cells themselves: the
// sentence panel with its margins and the borders of the board and zone bar.
const BOARD_FIXED = 88;

// Shared gap between the header and the safe area, identical on every screen.
export const HEADER_TOP_GAP = 5;

export interface Metrics {
    width: number;
    height: number;
    /** Column width: the board, buttons, panels and header all align to it. */
    contentWidth: number;
    /** Margin from the screen edge to the column. On a phone, the same ~5%. */
    sideGap: number;
    /** Side of a board cell — the base unit every size is derived from. */
    cellSize: number;
    /**
     * The column hit the cap, meaning the screen is noticeably wider than a
     * phone's. A sign that extra room appeared at the sides and below, and
     * that it has to be distributed differently than on a phone.
     */
    isWide: boolean;
    /**
     * Multiplier for vertical offsets. Exactly one on every current iPhone,
     * so the layout there stays pixel-identical. Grows on wide screens, where
     * the content would otherwise bunch into the top third, and shrinks on
     * short ones, where the hard-coded offsets stop fitting.
     */
    vScale: number;
}

export function getMetrics(width: number, height: number): Metrics {
    const contentWidth = Math.min(width * CONTENT_RATIO, MAX_CONTENT_WIDTH);
    const capped = width * CONTENT_RATIO > MAX_CONTENT_WIDTH;

    return {
        width,
        height,
        contentWidth,
        sideGap: (width - contentWidth) / 2,
        cellSize: (contentWidth - 4) / COLS,
        isWide: capped,
        vScale: !capped && height >= SAFE_PHONE_HEIGHT ? 1 : height / REFERENCE_HEIGHT,
    };
}

/**
 * Board cell size that also respects the available height.
 *
 * Cells are square and the board is eleven of them, so its height follows
 * from its width. In a short window the board fits by width but not by
 * height, and the bottom edge clips the zone bar. So take the smaller of two
 * limits: what the column width allows and what the height leaves.
 *
 * When width decides — which is every current iPhone and tablet — the values
 * come back untouched.
 */
export function getBoardMetrics(m: Metrics, insetTop: number, insetBottom: number, rows: number): Metrics {
    const usable = m.height - insetTop - insetBottom - BOARD_CHROME - BOARD_FIXED;
    // rows board cells plus one more cell for the zone bar.
    const cellByHeight = usable / (rows + 1);
    if (cellByHeight >= m.cellSize) return m;

    const cellSize = Math.max(1, cellByHeight);
    const contentWidth = cellSize * COLS + 4;
    return {
        ...m,
        cellSize,
        contentWidth,
        sideGap: (m.width - contentWidth) / 2,
    };
}

/**
 * Dimensions of the current window. A hook rather than a one-time read of
 * Dimensions: on iPadOS 26 iPhone-only apps launch in a resizable window, and
 * values captured once at module import go stale there forever.
 */
export function useMetrics(): Metrics {
    const { width, height } = useWindowDimensions();
    return useMemo(() => getMetrics(width, height), [width, height]);
}
