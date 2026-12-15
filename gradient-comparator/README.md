# Gradient Comparator
Load `./gradient-comparator.js` and add `<thermal-gradient-comparator>`. Glazed thermometer columns respond to the absolute readings; the pivot responds to their signed difference. The accompanying status is exact even when the diagram's pivot reaches its decorative limits.
- `readings = { inside, outside }` expects Celsius values −60 to 80 in tenths.
- The getter returns a copy with `difference` (inside minus outside) and `warmer` (`inside`, `outside`, or `equal`).
- `thermal-compare` fires on accepted changed user input, including Swap. Invalid draft editing retains the last accepted comparison.
- This reports an observed temperature difference, not heat flow.
