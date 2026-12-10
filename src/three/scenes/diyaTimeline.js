/**
 * The shared clock of the Five Sacred Diyas: how scroll progress through
 * the pinned track maps to the stage reached. Kept apart from the scene so
 * the page can use it without loading three.js.
 */
export const LAMPS = 5

/** Scroll progress (0..1 over the pinned track) to the stage reached, as a float. */
export const stageAt = (p) => p * (LAMPS + 1) - 0.6
/** The inverse: the progress at which the camera rests on stage `i`. */
export const progressAt = (i) => (i + 0.6) / (LAMPS + 1)
/** A lamp is lit once the visitor comes within this much of its stage. */
export const IGNITE_LEAD = 0.3
/** Past this the camera draws back for the closing view. */
export const FINALE = 4.3
