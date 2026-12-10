---
type: map
created: 2026-12-11
tags: [brain-3d, map]
---
# Brain 3D

An interactive 3D brain built from your own [[70 Maps/Canvas/Brain and neuroscience map.canvas|Brain and neuroscience map]]. Click a region to read its card, see its connections as lines, and open your note about it.

- **Click** a region on the brain, or pick it from the list on the right.
- **Yellow lines** go to what the region sends signals to, **blue lines** come from what sends to it (these are the arrows on your canvas).
- **Chips under Networks, Chemicals, Circuits, Your life** light up several regions at once and draw their pathways (default mode, dopamine, stress, procrastination, ...).
- **Cortex: solid / glass / hidden** lets you see the deep structures. **Cut left side** shows the inner wall (cingulate, precuneus).
- Credits and licenses: [[90 System/Brain 3D/Credits and licenses|Credits and licenses]]. Back to [[70 Maps/Hubs/Body and brain health hub|Body and brain health]].

```dataviewjs
try { await dv.view("90 System/Brain 3D/view"); } catch (e) { dv.paragraph("Brain 3D failed: " + e.message); }
```

> [!note] Good to know
> The cortex is a real surface with the AAL atlas on it. The deep structures (amygdala, hippocampus, thalamus, basal ganglia, brainstem, ...) are **schematic shapes in roughly the right place**, not an atlas. Needs the Dataview plugin with JavaScript queries on. Works on desktop; on mobile it should run if WebGL is available, but it has not been tested there.
