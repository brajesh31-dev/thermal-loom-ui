# Architecture
Each instrument is a standalone, guarded custom-element module. The root module simply imports the three; route pages never import the umbrella. Shadow DOM isolates per-instance SVG definitions, styles, native controls, and feedback. SVG artwork is embedded in the source for offline installs and no external fetches. The static build copies known browser-safe files and records the exact source revision.

```mermaid
flowchart LR
    A[Native input] --> B[Validate and commit]
    C[Point on shutter plot] --> D[Pointer-captured draft]
    D -->|release| B
    D -->|Escape or cancel| E[Restore committed display]
    B --> F[Pure calculation]
    F --> G[Native status and table]
    F --> H[Layered SVG shutters]
    G --> I[Composed event]
```

Readings are passive. Sample Aperture groups visible output but computes summary from raw samples. The Comparator diffs integer tenths. Band Preview replays serially from the first sample so selecting a position cannot change history. To preserve behavior in reduced motion, state is committed synchronously; transitions never control business logic.
