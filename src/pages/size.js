// Sizes as the page writes them, shared by the result messages and the status bar (spec 013 FR-9).

/** Human-readable size, e.g. "1.5 MB". */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
