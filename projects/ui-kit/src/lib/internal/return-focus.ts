/**
 * Where focus goes back to when an overlay closes.
 *
 * Safari doesn't focus a button when it is clicked, so the focused element is often
 * the page itself when an overlay opens. Remembering what was last pressed gives
 * focus somewhere sensible to return to, as it does in other browsers.
 */
const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

let lastPressed: HTMLElement | null = null;

function remember(event: Event) {
  const target = event.target instanceof Element ? event.target : null;
  lastPressed = target?.closest<HTMLElement>(FOCUSABLE) ?? null;
}

// Listens from the start, because the press that opens an overlay can also mount it.
if (typeof document !== 'undefined') document.addEventListener('pointerdown', remember, true);

/** The element to give focus back to: the focused one, or the one just pressed. */
export function currentOpener(): HTMLElement | null {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) return active;
  return lastPressed?.isConnected ? lastPressed : null;
}

/** Focuses `element` if it is still on the page. Returns whether it could. */
export function restoreFocus(element: HTMLElement | null) {
  if (!element?.isConnected) return false;
  element.focus({ preventScroll: true });
  return document.activeElement === element;
}
