/**
 * Compress a binary payload using the given format.
 *
 * Placeholder implementation that returns the input unchanged until native
 * `CompressionStream` based logic is added.
 *
 * @param data - Raw uncompressed bytes.
 * @param format - Compression algorithm (gzip or deflate).
 */
export const compress: (
  data: Uint8Array,
  format: "gzip" | "deflate",
) => Promise<Uint8Array> = (() => {
  return (_data: Uint8Array, _format: "gzip" | "deflate") => {
    return Promise.resolve(_data);
  };
})();

/**
 * Decompress a binary payload previously compressed with the given format.
 *
 * Currently a passthrough; real implementation will utilize
 * `DecompressionStream`.
 *
 * @param data - Compressed bytes.
 * @param format - Compression algorithm used.
 */
export const decompress: (
  data: Uint8Array,
  format: "gzip" | "deflate",
) => Promise<Uint8Array> = (() => {
  return (_data: Uint8Array, _format: "gzip" | "deflate") => {
    return Promise.resolve(_data);
  };
})();
