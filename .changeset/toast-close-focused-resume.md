---
"@kobalte/core": patch
---

Toast: closing a toast that has focus no longer leaves the timers of the other and later toasts paused in browsers that don't fire `focusout` when the focused element is removed, such as Firefox.
