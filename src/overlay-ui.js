import { game } from './state.js';
import { overlay, overlayContent } from './dom.js';
import { overlayTemplate } from './overlay.js';

let lastOverlayFocus = null;
let lastOverlay = null;

export function showOverlay(type, delay = 0, data = {}) {
  clearTimeout(game.overlayTimer);
  lastOverlay = { type, data };
  const reveal = () => {
    overlayContent.innerHTML = overlayTemplate(game, type, data);
    overlay.inert = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'overlayTitle');
    overlay.classList.add('is-visible');
    lastOverlayFocus = document.activeElement;
    const focusTarget = overlayContent.querySelector(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    else overlay.focus({ preventScroll: true });
  };
  if (delay > 0) {
    game.overlayTimer = setTimeout(reveal, delay);
  } else {
    reveal();
  }
}

/** Перерисовывает открытое окно после смены языка. */
export function refreshOverlay() {
  if (!lastOverlay || !overlay.classList.contains('is-visible')) return;
  overlayContent.innerHTML = overlayTemplate(game, lastOverlay.type, lastOverlay.data);
}

export function hideOverlay() {
  clearTimeout(game.overlayTimer);
  lastOverlay = null;
  overlay.classList.remove('is-visible');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.removeAttribute('role');
  overlay.removeAttribute('aria-modal');
  overlay.removeAttribute('aria-labelledby');
  overlay.inert = true;
  if (overlay.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  if (lastOverlayFocus && document.contains(lastOverlayFocus)) {
    lastOverlayFocus.focus({ preventScroll: true });
  }
  lastOverlayFocus = null;
}

overlay.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusables = [
    ...overlay.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => !el.disabled && el.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    last.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === last) {
    first.focus();
    event.preventDefault();
  }
});
