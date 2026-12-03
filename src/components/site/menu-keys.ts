import type { KeyboardEvent as ReactKeyboardEvent } from "react";

const ITEMS = "a[href], button:not([disabled])";

/** The links and buttons inside a menu panel, in order. */
export function menuItems(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>(ITEMS)) : [];
}

/**
 * Keyboard for an open menu panel: Arrow Down and Up move focus (wrapping), Home and End go to the ends, Escape closes the menu and
 * hands focus back to the control that opened it. Tab is left alone so focus can leave the menu, which closes it (the parent's onBlur).
 * Returns true when it handled the key.
 */
export function panelKeyDown(event: ReactKeyboardEvent, panel: HTMLElement | null, close: () => void, trigger: HTMLElement | null): boolean {
  const items = menuItems(panel);
  const at = items.indexOf(document.activeElement as HTMLElement);
  const go = (index: number) => {
    event.preventDefault();
    items[(index + items.length) % items.length]?.focus();
  };
  switch (event.key) {
    case "ArrowDown":
      go(at + 1);
      return true;
    case "ArrowUp":
      go(at < 0 ? items.length - 1 : at - 1);
      return true;
    case "Home":
      go(0);
      return true;
    case "End":
      go(items.length - 1);
      return true;
    case "Escape":
      event.preventDefault();
      event.stopPropagation();
      close();
      trigger?.focus();
      return true;
    default:
      return false;
  }
}
