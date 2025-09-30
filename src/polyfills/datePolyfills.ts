/**
 * datePolyfills.ts
 * Patch global Date.prototype methods to safely handle invalid Date objects.
 * This prevents `RangeError: Invalid time value` when calling toISOString() on invalid dates.
 *
 * Important: this file must be imported once at app startup (e.g. in main.tsx) BEFORE any code that formats dates.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

declare global {
  interface Date {
    toISOString: () => string;
    toLocaleString: (...args: any[]) => string;
  }
}

(() => {
  if (typeof Date === 'undefined' || !Date.prototype) return;

  const origToISOString = Date.prototype.toISOString;
  if (origToISOString && origToISOString.name !== 'patchedToISOString') {
    Object.defineProperty(Date.prototype, 'toISOString', {
      configurable: true,
      writable: true,
      value: function patchedToISOString(this: Date) {
        // If date is invalid, return empty string instead of throwing.
        if (isNaN(this.getTime())) return '';
        // @ts-ignore
        return origToISOString.call(this);
      }
    });
  }

  const origToLocaleString = Date.prototype.toLocaleString;
  if (origToLocaleString && origToLocaleString.name !== 'patchedToLocaleString') {
    Object.defineProperty(Date.prototype, 'toLocaleString', {
      configurable: true,
      writable: true,
      value: function patchedToLocaleString(this: Date, ...args: any[]) {
        if (isNaN(this.getTime())) return '';
        // @ts-ignore
        return origToLocaleString.apply(this, args);
      }
    });
  }

  // toUTCString / toDateString rarely throw, but patch defensively
  const origToUTCString = Date.prototype.toUTCString;
  if (origToUTCString) {
    Object.defineProperty(Date.prototype, 'toUTCString', {
      configurable: true,
      writable: true,
      value: function patchedToUTCString(this: Date, ...args: any[]) {
        if (isNaN(this.getTime())) return '';
        // @ts-ignore
        return origToUTCString.apply(this, args);
      }
    });
  }
})();

export {}; // ensure module scope
