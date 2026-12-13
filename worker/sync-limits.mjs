// Ciphertext bytes before transport encoding. The page build embeds this same object.
export const syncLimits = Object.freeze({
  docBytes: 224 * 1024,
  batchBytes: 960 * 1024,
  maxDocs: 100,
  pageRows: 200
});
