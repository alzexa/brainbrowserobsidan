// Brain slices loader for dataviewjs. Called from "70 Maps/Brain slices.md"
try {
  const app = dv.app;
  const dir = "90 System/Brain 3D";
  const box = dv.container.createDiv();
  box.setText("Loading the MRI…");
  // reload the viewer code and data whenever the files changed (no need to restart Obsidian)
  const st = await app.vault.adapter.stat(dir + "/brain3d.js");
  const ver = String(st ? st.mtime + ":" + st.size : "0");
  if (!window.Brain3D || window.__b3dVer !== ver) {
    for (const k of Object.keys(window)) if (k.startsWith("__b3dData:") || k.startsWith("__b3dVol:") || k.startsWith("__b3dInst:")) delete window[k];
    const code = await app.vault.adapter.read(dir + "/brain3d.js");
    (0, eval)(code);
    window.__b3dVer = ver;
  }
  await window.Brain3D.mountVolume(box, { app, dir });
} catch (e) {
  const d = dv.container.createDiv();
  d.style.color = "#f66";
  d.setText("Brain slices failed to load: " + (e && e.message ? e.message : e));
  console.error(e);
}
