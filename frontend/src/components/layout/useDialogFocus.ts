import { RefObject, useEffect, useEffectEvent, useState } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Only the dialog opened last reacts to the keyboard.
const openDialogs: symbol[] = [];
export const hasOpenDialog = () => openDialogs.length > 0;

/**
 * Keyboard behaviour shared by every overlay: focus moves in (to `[data-autofocus]` if present), Tab stays
 * inside, Escape closes, and focus goes back afterwards. Call it from a component that mounts when the overlay opens.
 */
export const useDialogFocus = (panel: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) => {
  // Read during the first render, before any autoFocus inside the overlay can take focus.
  const [returnTo] = useState(() => document.activeElement as HTMLElement | null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const node = panel.current;
    if (!active || !node) return;
    const id = Symbol('dialog');
    openDialogs.push(id);
    if (!node.contains(document.activeElement)) {
      (node.querySelector<HTMLElement>('[data-autofocus]') ?? node).focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openDialogs.at(-1) !== id) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = items[0];
      const last = items.at(-1);
      const current = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey ? current === first || current === node : current === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (!node.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      openDialogs.splice(openDialogs.indexOf(id), 1);
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, [active, panel, returnTo]);
};
