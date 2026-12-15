# Sample Aperture
Load `./aperture-sampler.js` and add `<thermal-aperture-sampler>`. The illustrated shutter height follows each raw reading. Press/drag opens a tentative span; release commits, while Escape, pointer cancellation, or capture loss restores the previous span. The keyboard-accessible selects work without the plot. Dashed guides and the table summarize adjoining groups of 1–4 readings; the last group keeps its remaining samples.
- `samples`: 2–32 finite Celsius readings, −100 to 150, copied on input/output; changing them resets the interval.
- `window`: partial setter / full getter for inclusive zero-based `start`, `end`, and integer `resolution` 1–4. Invalid order throws.
- `statistics`: count, raw minimum/maximum/mean and group objects with inclusive offsets and means.
- `thermal-preview`, `thermal-cancel`, `thermal-window`: composed events containing a snapshot of the interval and corresponding statistics. Programmatic changes do not emit user-input events.
