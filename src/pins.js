// Files.md targets Windows, where path casing and separator style should not
// produce duplicate pins (or duplicate entries in the recent-file menu).
const pathKey = (path) => typeof path === "string" ? path.replace(/\\/g, "/").toLowerCase() : "";

export const samePath = (a, b) => !!pathKey(a) && pathKey(a) === pathKey(b);

function uniquePaths(paths) {
  const seen = new Set();
  return (Array.isArray(paths) ? paths : []).filter((path) => {
    const key = pathKey(path);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function isPinned(pinned, path) {
  return Array.isArray(pinned) && pinned.some((p) => samePath(p, path));
}

export function setPinned(pinned, path, value) {
  const files = uniquePaths(pinned);
  if (!pathKey(path)) return files;
  if (!value) return files.filter((p) => !samePath(p, path));
  return isPinned(files, path) ? files : [...files, path];
}

// The underlying recent history is untouched. A file appears only once in
// the menu, regardless of when it was last opened or whether it is open now.
export function fileGroups(pinned, recent) {
  const pins = uniquePaths(pinned);
  return { pinned: pins, recent: uniquePaths(recent).filter((p) => !isPinned(pins, p)) };
}

// Stable partition: leave the user's drag order intact within each group.
export function prioritizeTabs(tabs, pinned) {
  const first = [], rest = [];
  for (const tab of tabs) (isPinned(pinned, tab.path) ? first : rest).push(tab);
  return [...first, ...rest];
}
