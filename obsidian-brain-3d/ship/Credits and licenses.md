---
type: reference
created: 2026-12-11
tags: [brain-3d]
---
# Brain 3D: credits and licenses

Part of [[70 Maps/Brain 3D|Brain 3D]]. Files live in this folder.

## What is used

| Part | From | License |
|---|---|---|
| Cortical surface mesh (`brain-pos.i16`, `brain-idx.u32`) | Example surface `brain-surface.obj` shipped in the BrainBrowser repository (MNI space, 81,924 vertices). Converted to a compact binary form. | BrainBrowser repo, AGPL-3.0 (see below). The repo does not state a separate origin or license for this file. |
| Region labels (`brain-lab.u8`) | `atlas-values.txt` from the same repo: the **AAL atlas** projected on that surface. Region names are in `atlas-labels.txt`. | AAL atlas: Tzourio-Mazoyer et al. (2002) *NeuroImage* 15:273-289. Please cite this if you ever share the viewer. |
| Idea and loading approach | [BrainBrowser](https://github.com/aces/brainbrowser), McGill Centre for Integrative Neuroscience, Sherif et al. (2015) *Frontiers in Neuroinformatics* 9:22 | **AGPL-3.0**, not MIT. Full text: `LICENSE-BrainBrowser-AGPL-3.0.txt` |
| Cortical thickness colouring (`brain-thick.u8`) | `cortical-thickness.txt` from the same BrainBrowser repo (one value per surface vertex, 1.25 to 5.46 mm), stored as 8 bit. | BrainBrowser repo, AGPL-3.0 |
| Brain slices (`mni-t1.u8`, `mni-labels.rle`) | **MNI152 T1 1 mm** standard brain (FSL 5.0 copy, from the `atlasreader` package), cropped to the brain. The coloured areas are the same regions as in the 3D model, rasterised from AAL2, Harvard-Oxford and my approximate shapes by `source/vol.py`. Atlases and template come from slightly different MNI versions, so borders can be off by a few mm. | FSL licence (non-commercial). Personal use only. |
| Rendering | [Three.js](https://threejs.org) r170, bundled into `brain3d.js` (with OrbitControls) | MIT, `LICENSE-three-MIT.txt` |
| Hippocampus, amygdala, thalamus, basal ganglia (caudate, putamen, pallidum), cerebellum (`subcortical.bin`) | Real shapes: the **AAL2** atlas (Rolls, Joliot & Tzourio-Mazoyer 2015 *NeuroImage*; same group as AAL), taken from the `atlasreader` Python package (BSD-3) and turned into surface meshes by `source/subcort.py`. 2 mm voxels, so the shapes are smooth and coarse. | GIN describes AAL2 as copyright freeware under the GNU GPL; the atlasreader package lists its license as "unknown". Personal use with credit. |
| Brainstem and nucleus accumbens (`subcortical.bin`) | **Harvard-Oxford subcortical atlas** (Makris, Goldstein, Kennedy et al. 2006; Frazier et al. 2005; Desikan et al. 2006; Goldstein et al. 2007), from the `atlasreader` package. | FSL licence (free for non-commercial use). Personal use only. |
| VTA, substantia nigra, habenula, hypothalamus, pituitary, PAG, locus coeruleus, raphe, corpus callosum | My own schematic shapes at approximate MNI positions. **Not an atlas**: AAL2 has no mesh for these. | Yours |
| Text, arrows, chemicals, notes | Your own [[70 Maps/Canvas/Brain and neuroscience map.canvas\|Brain and neuroscience map]] | Yours |

## What was ported and what was rewritten

- **Kept from BrainBrowser:** the data (mesh and atlas) and the model of "surface + per-vertex label".
- **Rewritten:** the OBJ parser (small Python converter, so the viewer reads plain binary), the whole viewer in Three.js (BrainBrowser's own viewer is an older bundled Three.js build with its own UI; none of that code is used here).
- Because the viewer is rewritten and only the data comes from the repo, the code in `brain3d.js` and `source/` is mine. Keep the AGPL file with the data anyway.

## Rebuilding

`source/` holds the viewer (`main.js`), `vol.py` (MRI slices data), the converters (`conv.py` for the cortex, `subcort.py` for the deep structures), the generator that builds `brain-regions.json` from the canvas (`gen.py`) and the bundler script (`build.mjs`, needs `npm i three esbuild`). To change a region's atlas parts, colour or position, edit `brain-regions.json` directly.
