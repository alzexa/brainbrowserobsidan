---
type: map
created: 2026-12-11
tags: [brain-3d, map]
---
# Brain slices (MRI volume viewer)

A T1 MRI of one person (BrainBrowser's example scan), shown as three slices. **Click or drag on any slice** to move the yellow crosshair; the other two slices follow. Use the sliders to scroll through the brain. Back to [[70 Maps/Brain 3D|Brain 3D]].

```dataviewjs
try { await dv.view("90 System/Brain 3D/view-volume"); } catch (e) { dv.paragraph("Brain slices failed: " + e.message); }
```

> [!note] Good to know
> This is a 2 mm version of the scan (the original is 46 MB). It is in the scanner's own orientation, so the head is slightly tilted (the dark wedge in the side view is outside the scan). It does not line up with the 3D brain, because that one is in standard MNI space. Credits: [[90 System/Brain 3D/Credits and licenses|Credits and licenses]].
