const PICSUM_BASE = "https://picsum.photos/seed";

/**
 * Get a deterministic Picsum image URL for a character (same character = same image).
 */
export function getPicsumImageUrl(seed, width = 400, height = 300) {
  const safeSeed = encodeURIComponent(String(seed || "default"));
  return `${PICSUM_BASE}/${safeSeed}/${width}/${height}`;
}

/**
 * Simple string hash to number (for consistent color from species URL).
 */
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/**
 * Get a background color for a card based on the character's species (SWAPI species URL array).
 * Same species URL = same color. No species = neutral grey.
 */
export function getSpeciesColor(speciesUrls) {
  if (!speciesUrls || speciesUrls.length === 0) {
    return "hsl(0, 0%, 35%)";
  }
  const seed = speciesUrls[0];
  const n = hashString(seed);
  const hue = n % 360;
  const saturation = 45 + (n % 25);
  const lightness = 32 + (n % 18);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
