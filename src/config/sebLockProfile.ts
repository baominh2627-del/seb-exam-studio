/**
 * Temporary relaxation flags requested by the user:
 * - `TEMPORARY_RELAXED_SEB_MODE`: unlocks screenshots (PrintScreen / Win+Shift+S),
 *   allows Alt+Tab / Win / F11 / minimize / Alt+F4, disables blur warnings, and allows 1-click
 *   quick exit without password prompts.
 * - `TEMPORARY_ALLOW_ZALO_NOTIFICATIONS`: uses borderless maximized mode instead of exclusive OS
 *   fullscreen (`setFullScreen(true)`) so Windows Focus Assist / Do Not Disturb is not triggered
 *   and Zalo / Windows desktop notifications continue popping up on top of the app.
 *
 * Set both back to `false` whenever the user asks to re-enable strict Safe Exam Browser lockdown.
 */
export const TEMPORARY_RELAXED_SEB_MODE = true;
export const TEMPORARY_ALLOW_ZALO_NOTIFICATIONS = true;
