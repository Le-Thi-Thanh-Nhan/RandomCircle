const TWO_PI = Math.PI * 2;
export const POINTER_ANGLE = (3 * Math.PI) / 2; // 12 o'clock on canvas

/**
 * Normalizes any angle in radians to [0, 2π).
 */
export function normalizeAngle(angle) {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

/**
 * Returns a cryptographically unbiased random float in [0, 1).
 */
export function secureRandom() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] / 4294967296;
  }
  return Math.random();
}

/**
 * Picks a random integer index in [0, count - 1].
 */
export function pickRandomIndex(count) {
  if (count <= 0) return -1;
  return Math.floor(secureRandom() * count);
}

/**
 * Determines which slice index is currently under the top pointer.
 */
export function getSliceIndexAtPointer(rotation, count) {
  if (count <= 0) return -1;
  const sliceAngle = TWO_PI / count;
  const relative = normalizeAngle(POINTER_ANGLE - rotation);
  return Math.floor(relative / sliceAngle) % count;
}

/**
 * Computes the target final rotation (in radians) so that `targetIndex`
 * lands under the top pointer after `extraSpins` full revolutions.
 */
export function computeTargetRotation(currentRotation, targetIndex, count, extraSpins = 6) {
  const sliceAngle = TWO_PI / count;
  // Land randomly inside the middle 70% of the slice for natural suspense
  const innerOffset = (0.15 + secureRandom() * 0.7) * sliceAngle;
  const desiredMod = normalizeAngle(POINTER_ANGLE - (targetIndex * sliceAngle + innerOffset));
  const currentMod = normalizeAngle(currentRotation);

  let deltaMod = desiredMod - currentMod;
  if (deltaMod <= 0) {
    deltaMod += TWO_PI;
  }

  return currentRotation + extraSpins * TWO_PI + deltaMod;
}

/**
 * Quintic ease-out curve for realistic wheel deceleration.
 */
export function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}
