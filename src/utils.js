// Shared utilities used by main.js

export const REDUCED_MOTION =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function callHook(iframe, fn, ...args) {
  try {
    if (iframe.contentWindow?.[fn]) iframe.contentWindow[fn](...args);
  } catch (e) {}
}
