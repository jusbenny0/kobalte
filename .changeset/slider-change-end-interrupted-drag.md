---
"@kobalte/core": patch
---

Slider and ColorSlider: `onChangeEnd` is now called when the browser interrupts a drag (for example when a touch turns into a scroll), when the thumb loses focus during the drag, and when the slider is disabled during the drag.

A drag now belongs to the pointer that started it, so two thumbs can be dragged at once and `onChangeEnd` is called after the last one is released. A second pointer on the same thumb, pressed on the thumb or on the track, ends the first drag and takes over. Removing a thumb during its drag no longer stops later drags from calling `onChangeEnd`. For this, `onSlideMove` and `onSlideEnd` in the value returned by `useSliderContext` accept the pointer id as an optional last argument, and `onSlideStart` as an optional third one.
