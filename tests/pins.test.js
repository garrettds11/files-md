import test from "node:test";
import assert from "node:assert/strict";
import { samePath, isPinned, setPinned, fileGroups, prioritizeTabs } from "../src/pins.js";

test("existing settings without a pinned array and invalid entries are safe", () => {
  assert.deepEqual(fileGroups(undefined, ["A.md"]), { pinned: [], recent: ["A.md"] });
  assert.deepEqual(setPinned(null, "A.md", true), ["A.md"]);
  assert.deepEqual(setPinned([null, "", 42], null, true), []);
  assert.equal(isPinned(undefined, "A.md"), false);
});

test("pins persist independently of the ten-file recent history and clearing it", () => {
  let pinned = [];
  for (let i = 0; i < 15; i++) pinned = setPinned(pinned, `file${i}.md`, true);
  const recent = Array.from({ length: 10 }, (_, i) => `recent${i}.md`);
  const restored = JSON.parse(JSON.stringify({ pinned, recent }));
  assert.deepEqual(fileGroups(restored.pinned, restored.recent), { pinned, recent });
  assert.deepEqual(fileGroups(restored.pinned, []), { pinned, recent: [] });
});

test("pinning and unpinning handle Windows path variants without duplicates", () => {
  const path = "C:\\Docs\\README.md";
  const alias = "c:/docs/readme.md";
  const pinned = setPinned([], path, true);
  assert.ok(samePath(path, alias));
  assert.ok(isPinned(pinned, alias));
  assert.deepEqual(setPinned(pinned, alias, true), [path]);
  assert.deepEqual(fileGroups(pinned, [alias, "other.md"]), { pinned: [path], recent: ["other.md"] });
  assert.deepEqual(fileGroups(setPinned(pinned, alias, false), [alias]), { pinned: [], recent: [alias] });
  assert.deepEqual(pinned, [path]); // no mutation of the old settings snapshot
});

test("same basenames in different directories remain distinct", () => {
  const a = "C:\\one\\README.md", b = "C:\\two\\README.md";
  assert.deepEqual(setPinned(setPinned([], a, true), b, true), [a, b]);
});

test("open pins precede normal tabs, preserving drag order within each group", () => {
  const welcome = { kind: "welcome", path: null };
  const a = { path: "a.md" }, b = { path: "b.md" }, c = { path: "c.md" }, d = { path: "d.md" };
  const tabs = [welcome, a, b, c, d];
  assert.deepEqual(prioritizeTabs(tabs, ["d.md", "b.md", "closed.md"]), [b, d, welcome, a, c]);
  assert.deepEqual(prioritizeTabs([d, b, welcome, c, a], ["b.md", "d.md"]), [d, b, welcome, c, a]);
  assert.deepEqual(prioritizeTabs([d, b, welcome, c, a], ["b.md"]), [b, d, welcome, c, a]);
  assert.deepEqual(tabs, [welcome, a, b, c, d]);
});
