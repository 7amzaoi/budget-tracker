/**
 * Reference-counted body scroll lock.
 *
 * Several dialogs/sheets can be mounted at once (edit dialog + delete confirm +
 * the top-bar add dialog). The old per-component "save prev, restore prev"
 * pattern leaks: if two lockers overlap, the second captures `prev = "hidden"`
 * and restores that on close, freezing the page until a reload.
 *
 * Here the body is locked when the count goes 0 -> 1 and only unlocked when it
 * returns to 0. Each release is idempotent, so a double cleanup can't
 * under-count and unlock early.
 */
let count = 0;
let prevOverflow = "";

export function lockScroll(): () => void {
  if (count === 0) {
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  count++;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    count = Math.max(0, count - 1);
    if (count === 0) document.body.style.overflow = prevOverflow;
  };
}
