// REACT COMPONENTS
import { useEffect, useState } from 'react';

/*
 * The project tracks pin and slide only when the screen is tall enough and motion is allowed.
 * Otherwise ("free" mode) each track is a native swipe row and the chapters are static dividers.
 */

// Scroll distances of a chapter transition, as fractions of the viewport height:
// WIPE is the sweep of the sheet over the last frame of a track, HOLD the glide of the title.
export const WIPE = 0.8;
export const HOLD = 0.7;

const MIN_PIN_HEIGHT = 520;

const isFree = () =>
    typeof window === 'undefined' ||
    window.innerHeight < MIN_PIN_HEIGHT ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function useTrackMode() {
    const [free, setFree] = useState(isFree);

    useEffect(() => {
        const mq = matchMedia('(prefers-reduced-motion: reduce)');
        const check = () => setFree(isFree());
        window.addEventListener('resize', check);
        mq.addEventListener?.('change', check);
        return () => {
            window.removeEventListener('resize', check);
            mq.removeEventListener?.('change', check);
        };
    }, []);

    return free;
}

export const clamp01 = (n) => Math.min(1, Math.max(0, n));
