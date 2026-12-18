/** Gives a canvas's pixels back now. A dropped canvas keeps its backing store until the garbage
 * collector finalizes the element, and WebKitGTK holds full-size ones outside the JS heap, where
 * they don't push it to collect (#72: the page reached 19 GB on Linux). Only for canvases nothing
 * draws from any more. */
export function freeCanvas(...cs: (HTMLCanvasElement | null | undefined)[]) {
  for (const c of cs) {
    if (!c) continue;
    c.width = 0;
    c.height = 0;
  }
}
