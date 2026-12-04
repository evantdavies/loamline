/**
 * The smallest shared view of the menu navigation layer (FocusNav), for modules that must not
 * import it directly (lazy chunks such as photo mode). FocusNav fills these in at start-up.
 */
export const navState = {
  /** Is the pad / keyboard navigation layer showing a focused control inside `el`? */
  focusWithin(_el: Element | null): boolean {
    return false;
  },
};
