---
type: map
created: 2026-12-11
tags: [brain-3d, map]
---
# Brain slices (MRI atlas viewer)

A standard MRI brain (MNI152) cut in three directions, with the brain areas from [[70 Maps/Brain 3D|Brain 3D]] coloured on top. It works like the BrainBrowser volume viewer.

- **Click or drag** in a slice to move the yellow crosshair. The other two slices follow, and the box "Where am I?" names the area under it.
- **Mouse wheel** over a slice scrolls through it. **Double-click** a slice to enlarge it.
- **Find a region** jumps the crosshair to that area. **Show in Brain 3D** opens the 3D brain on the same area, and in Brain 3D the button **Show on MRI slices** does the reverse.
- Change the atlas overlay (fill, outlines, off), colours, and brightness range on the right. The x, y, z boxes are standard brain (MNI) coordinates in millimetres and can be edited.

```dataviewjs
try { await dv.view("90 System/Brain 3D/view-volume"); } catch (e) { dv.paragraph("Brain slices failed: " + e.message); }
```

> [!note] Good to know
> The MRI is the MNI152 average brain, not your own. Coloured areas are approximate: the atlases come from slightly different standard brains, so borders can be a few millimetres off, and the smallest centers (VTA, habenula, locus coeruleus and so on) are rough shapes. Credits: [[90 System/Brain 3D/Credits and licenses|Credits and licenses]].
