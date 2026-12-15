# Band Preview
Load `./band-preview.js` and add `<thermal-band-preview>`. Readings below `low` or above `high` open the corresponding lantern. The reset margin keeps a previous alarm state inside the edge until the trace moves far enough back inside. Readings can cross straight from below-band to above-band or vice versa.
- `band = { low, high, margin }`: partial setter; finite tenths, ordered edges; nonnegative margin at most half the band width.
- `samples`: 1–48 finite Celsius tenths, −60 to 80. Writing them restarts replay at position zero.
- `position`: zero-based replay cursor; `timeline` returns a copied array of `{index, reading, state, changed}`.
- `thermal-band` fires after committed user selection or threshold editing, with the selected record and band. This is exclusively a local simulation.
