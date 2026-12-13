/**
 * Temporary relaxation flag requested by the user:
 * - When `true`: keeps Fullscreen SEB UI, unlocks screenshots (PrintScreen / Win+Shift+S),
 *   allows Alt+Tab / Win / F11 / minimize / Alt+F4, disables blur warnings, and allows 1-click
 *   quick exit via the round Power button without password prompts.
 * - Set back to `false` whenever the user asks to re-enable strict Safe Exam Browser lockdown.
 */
export const TEMPORARY_RELAXED_SEB_MODE = true;
