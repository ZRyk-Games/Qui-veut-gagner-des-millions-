/**
 *
 * @param {string} chaine
 * @returns
 */
function utf8ToBase64(chaine) {
  const bytes = new TextEncoder().encode(chaine);
  const binString = Array.from(bytes, (byte) =>
    String.fromCodePoint(byte),
  ).join("");
  return btoa(binString);
}

/**
 *
 * @param {string} base64
 * @returns
 */
function base64ToUtf8(base64) {
  const binString = atob(base64);
  const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0));
  return new TextDecoder().decode(bytes);
}