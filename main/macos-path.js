const path = require("path");

// Apps launched from Finder or the Dock inherit launchd's minimal PATH
// (/usr/bin:/bin:/usr/sbin:/sbin), not the shell's. FFmpeg and ffprobe are
// resolved by bare name throughout the main process, so without this a
// Homebrew install that works from Terminal is invisible to the packaged app.
const MACOS_TOOL_DIRECTORIES = Object.freeze([
  "/opt/homebrew/bin", // Homebrew on Apple silicon
  "/usr/local/bin", // Homebrew on Intel, manual installs
  "/opt/local/bin", // MacPorts
]);

function withMacToolDirectories(currentPath, platform = process.platform) {
  if (platform !== "darwin") return currentPath;
  const entries = String(currentPath ?? "")
    .split(path.posix.delimiter)
    .filter(Boolean);
  const missing = MACOS_TOOL_DIRECTORIES.filter((dir) => !entries.includes(dir));
  if (missing.length === 0) return currentPath;
  // Appended, not prepended, so a PATH the user deliberately set still wins.
  return [...entries, ...missing].join(path.posix.delimiter);
}

function applyMacToolPath(env = process.env, platform = process.platform) {
  const next = withMacToolDirectories(env.PATH, platform);
  if (next !== env.PATH) env.PATH = next;
  return env.PATH;
}

module.exports = {
  MACOS_TOOL_DIRECTORIES,
  applyMacToolPath,
  withMacToolDirectories,
};
