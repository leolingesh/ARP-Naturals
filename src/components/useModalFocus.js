import { useEffect, useEffectEvent, useRef } from 'react';

export default function useModalFocus(isOpen, dismiss) {
  const dialogRef = useRef(null);
  const onDismiss = useEffectEvent(dismiss);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function controls() {
      return [...dialog.querySelectorAll('input:not([disabled]), button:not([disabled]), a[href]')]
        .filter((element) => element.getClientRects().length > 0);
    }

    controls()[0]?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDismiss();
      }
      if (event.key !== 'Tab') return;
      const items = controls();
      const first = items[0];
      const last = items[items.length - 1];
      const target = document.activeElement;
      if (event.shiftKey && (target === first || !dialog.contains(target))) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && (target === last || !dialog.contains(target))) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return dialogRef;
}
