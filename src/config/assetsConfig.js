/**
 * 3D asset slots for the cinematic intro.
 *
 * The intro ships with procedurally built placeholder models so it works
 * with zero downloads. To use production assets, drop properly licensed,
 * Draco/Meshopt-compressed GLB files into /public/models and set the paths:
 *
 *   horse:   a single horse with a gallop clip (it is instanced 3×)
 *   chariot: the royal chariot (origin at the axle centre, facing −Z)
 *
 * If a model fails to load, the scene falls back to the placeholder.
 */

export const assetsConfig = {
  models: {
    horse: null, // e.g. '/models/horse.glb'
    horseScale: 1,
    horseGallopClip: null, // clip name; null = first clip in the file
    chariot: null, // e.g. '/models/chariot.glb'
    chariotScale: 1,
  },
}
