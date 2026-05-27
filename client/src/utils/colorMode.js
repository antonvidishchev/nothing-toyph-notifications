export const COLOR_MODE_COOKIE_NAME = 'glyph_color_mode';
export const COLOR_MODE_FIVE = '5';
export const COLOR_MODE_TWO = '2';
export const COLOR_MODE_MAX_AGE_SECONDS = 31536000;

export function readColorModeCookie() {
  if (typeof document === 'undefined') return COLOR_MODE_TWO;

  const prefix = `${COLOR_MODE_COOKIE_NAME}=`;
  const entry = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  if (!entry) return COLOR_MODE_TWO;
  const value = decodeURIComponent(entry.slice(prefix.length));
  if (value === COLOR_MODE_TWO || value === COLOR_MODE_FIVE) return value;
  return COLOR_MODE_TWO;
}

export function writeColorModeCookie(mode) {
  if (typeof document === 'undefined') return;
  const normalizedMode = mode === COLOR_MODE_TWO ? COLOR_MODE_TWO : COLOR_MODE_FIVE;
  document.cookie = `${COLOR_MODE_COOKIE_NAME}=${normalizedMode}; path=/; max-age=${COLOR_MODE_MAX_AGE_SECONDS}; SameSite=Lax`;
}
