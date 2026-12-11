// Brain 3D viewer for Obsidian. Rendering = Three.js (bundled). Mesh + atlas = BrainBrowser example data (AAL atlas on a MNI cortical surface).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const CSS = `
.b3d{display:flex;gap:10px;flex-wrap:wrap;font-size:14px;line-height:1.45}
.b3d *{box-sizing:border-box}
.b3d-view{position:relative;flex:2 1 460px;min-width:280px;height:560px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 50% 40%,#1c2233,#0b0e16)}
.b3d-view canvas{display:block;width:100%;height:100%;touch-action:none}
.b3d-tip{position:absolute;pointer-events:none;background:rgba(10,12,20,.9);color:#fff;padding:3px 8px;border-radius:6px;font-size:12px;display:none;white-space:nowrap}
.b3d-bar{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;flex-wrap:wrap}
.b3d-bar button,.b3d-chip{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer;box-shadow:none;height:auto}
.b3d-bar button.on{background:rgba(120,160,255,.55)}
.b3d-sel{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px 8px;font-size:12px;height:auto}.b3d-sel option{color:#000}
.b3d-tabs{display:flex;gap:4px;margin-bottom:8px;position:sticky;top:0;background:var(--background-primary);padding:2px 0}.b3d-tab{flex:1;text-align:center;padding:5px 0;border-radius:8px;cursor:pointer;background:var(--background-modifier-hover);color:var(--text-muted)}.b3d-tab.on{background:var(--interactive-accent);color:var(--text-on-accent)}
.b3d-row{padding:5px 8px;border-radius:6px;cursor:pointer}.b3d-row:hover{background:var(--background-modifier-hover)}.b3d-row.on{background:var(--interactive-accent);color:var(--text-on-accent)}
.b3d-search{width:100%;margin-bottom:4px}
.b3d-lbl{position:absolute;pointer-events:none;color:#fff;font-size:11px;background:rgba(10,12,20,.72);padding:1px 6px;border-radius:5px;white-space:nowrap;transform:translate(-50%,-130%)}
.b3d-lbl.main{background:rgba(255,210,74,.92);color:#111;font-weight:600}
.b3d:fullscreen{background:var(--background-primary);padding:8px;height:100vh;overflow:auto}.b3d:fullscreen .b3d-view{height:calc(100vh - 16px)}.b3d:fullscreen .b3d-side{max-height:calc(100vh - 16px)}
.b3d-back{cursor:pointer;color:var(--text-accent);font-size:12px}
@media (max-width:700px){.b3d-view{height:420px;flex-basis:100%}.b3d-side{max-height:none;flex-basis:100%}}
.b3d-vol2{display:block}.b3d-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.b3d-grid.one{grid-template-columns:1fr}
.b3d-pan{background:var(--background-secondary);border-radius:10px;padding:8px}.b3d-pt{font-weight:600;margin-bottom:4px}.b3d-ps{font-weight:400;color:var(--text-muted);font-size:12px}
.b3d-pw{position:relative;background:#000;border-radius:8px;overflow:hidden}.b3d-pw canvas{display:block;width:100%;height:auto;cursor:crosshair;touch-action:none}
.b3d-o{position:absolute;color:rgba(255,255,255,.7);font-size:11px;font-weight:700;pointer-events:none}.b3d-o.t{top:3px;left:50%}.b3d-o.b{bottom:3px;left:50%}.b3d-o.l{left:5px;top:50%}.b3d-o.r{right:5px;top:50%}
.b3d-ptip{position:absolute;display:none;pointer-events:none;background:rgba(10,12,20,.9);color:#fff;padding:2px 7px;border-radius:6px;font-size:12px;white-space:nowrap}
.b3d-info label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0;font-size:13px}.b3d-coord input{width:62px}.b3d-coord{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0;font-size:13px}.b3d-btns{margin:6px 0}.b3d-tiny{color:var(--text-muted);font-size:12px;margin-top:6px}
@media (max-width:700px){.b3d-grid{grid-template-columns:1fr}}
.b3d-expanded{position:fixed!important;inset:0;z-index:9999;background:var(--background-primary);padding:10px;overflow:auto;margin:0!important;max-width:none!important}
.b3d-expanded .b3d-view{height:calc(100vh - 20px)!important;flex-basis:70%}.b3d-expanded .b3d-side{max-height:calc(100vh - 20px)!important}
.b3d-gizmo{position:absolute;left:8px;bottom:8px;width:124px;text-align:center;color:rgba(255,255,255,.7);font-size:11px;line-height:1.2}.b3d-gizmo canvas{display:block;width:124px;height:124px;cursor:pointer}
.b3d-nm{position:absolute;pointer-events:none;color:rgba(255,255,255,.92);font-size:10.5px;text-shadow:0 0 3px #000,0 0 3px #000,0 0 5px #000;white-space:nowrap;transform:translate(-50%,-50%)}
.b3d-hint{position:absolute;left:10px;bottom:8px;color:rgba(255,255,255,.6);font-size:11px}
.b3d-side{flex:1 1 300px;min-width:260px;max-height:560px;overflow:auto;padding:4px 6px}
.b3d-side h3{margin:.2em 0 .3em}
.b3d-side .b3d-chip{color:var(--text-normal);background:var(--background-modifier-hover);border-color:var(--background-modifier-border);margin:2px 3px 2px 0;display:inline-block}
.b3d-side .b3d-chip.on{background:var(--interactive-accent);color:var(--text-on-accent)}
.b3d-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.b3d-sec{margin:.6em 0 .2em;font-weight:600;color:var(--text-muted);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.b3d-card{background:var(--background-secondary);border-radius:8px;padding:8px 10px;margin:6px 0}
.b3d-card p{margin:.25em 0}
.b3d-open{display:inline-block;background:var(--interactive-accent);color:var(--text-on-accent)!important;border-radius:6px;padding:3px 10px;margin:3px 4px 3px 0;text-decoration:none;cursor:pointer}
.b3d-conn{cursor:pointer;display:block;padding:2px 0}
.b3d-conn:hover{color:var(--text-accent)}
.b3d-err{color:#f66;padding:10px}
`;
const KINDCOL = { blue: 0x4f7fd9, red: 0xe0524f, orange: 0xf29a3a, grey: 0x9aa3b3 };

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function md(app, text, ctx){
  // tiny markdown: **bold**, [[link|label]], bullets, paragraphs
  const out=[]; let inList=false;
  for (let line of text.split("\n")){
    let l=esc(line);
    l=l.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<i>$1</i>");
    l=l.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,p,lab)=>`<a class="b3d-note" data-p="${p.replace(/"/g,"&quot;")}">${lab||p.split("/").pop()}</a>`);
    if (/^\s*- /.test(l)){ if(!inList){out.push("<ul>");inList=true;} out.push("<li>"+l.replace(/^\s*- /,"")+"</li>"); }
    else { if(inList){out.push("</ul>");inList=false;} if(l.trim()) out.push("<p>"+l+"</p>"); }
  }
  if(inList) out.push("</ul>");
  return out.join("");
}

export async function mount(container, opts){
  const { app, dir, vaultName } = opts;
  if (!document.getElementById("b3d-css")){ const st=document.createElement("style"); st.id="b3d-css"; st.textContent=CSS; document.head.appendChild(st); }
  const cacheKey="__b3dData:"+dir;
  if(!window[cacheKey]){
    const read = async (n)=>app.vault.adapter.readBinary(dir+"/"+n);
    const js = async (n)=>JSON.parse(new TextDecoder().decode(await read(n)));
    const [meta, regs, posB, idxB, labB, subJ, subB, thickB] = await Promise.all([js("brain-meta.json"),js("brain-regions.json"),read("brain-pos.i16"),read("brain-idx.u32"),read("brain-lab.u8"),js("subcortical.json"),read("subcortical.bin"),read("brain-thick.u8")]);
    window[cacheKey]={meta,regs,posB,idxB,labB,subJ,subB,thickB};   // kept in memory: re-opening the note is instant
  }
  const {meta,regs,posB,idxB,labB,subJ,subB,thickB}=window[cacheKey];
  const pos16 = new Int16Array(posB), idx = new Uint32Array(idxB), lab = new Uint8Array(labB);
  const nv = meta.nv;
  const positions = new Float32Array(nv*3); for (let i=0;i<nv*3;i++) positions[i]=pos16[i]*meta.scale;

  // Dataview re-renders the block whenever any vault file changes. Keep ONE live viewer and just re-attach it.
  const instKey="__b3dInst:"+dir+":3d";
  if(window[instKey]&&window[instKey].root){ container.innerHTML=""; window[instKey].attach(container); return; }
  container.empty?.(); container.innerHTML="";
  const root=container.createDiv?container.createDiv({cls:"b3d"}):container.appendChild(document.createElement("div"));
  root.className="b3d";
  root.innerHTML=`<div class="b3d-view"><div class="b3d-bar"></div><div class="b3d-tip"></div><div class="b3d-gizmo"><canvas width="208" height="208"></canvas><div class="b3d-gcap"></div></div></div><div class="b3d-side"></div>`;
  const view=root.querySelector(".b3d-view"), bar=root.querySelector(".b3d-bar"), tip=root.querySelector(".b3d-tip"), side=root.querySelector(".b3d-side");

  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(1);
  renderer.localClippingEnabled=true;
  view.insertBefore(renderer.domElement,view.firstChild);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(40,1,1,2000);
  const target=new THREE.Vector3(0,-14,10);
  camera.position.set(0,-14,10).add(new THREE.Vector3(330,0,40)); // looks at the left... see presets
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.target.copy(target); controls.enableDamping=true; controls.dampingFactor=.12; controls.update();
  scene.add(new THREE.AmbientLight(0xffffff,0.75));
  const l1=new THREE.DirectionalLight(0xffffff,1.0); l1.position.set(200,150,250); scene.add(l1);
  const l2=new THREE.DirectionalLight(0xaabbff,0.5); l2.position.set(-250,-100,100); scene.add(l2);
  // MNI: +x right, +y anterior, +z up. Make Z up for orbiting.
  camera.up.set(0,0,1);

  const byId={}; regs.regions.forEach(r=>byId[r.id]=r); const groupById={}; regs.groups.forEach(g=>groupById[g.id]=g);
  const sysById={}; regs.systems.forEach(s=>sysById[s.id]=s);
  const expand=(id)=>groupById[id]?groupById[id].members:[id];

  // ---------- cortex
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  geo.computeVertexNormals();
  const labToReg=new Array(256).fill(null), regVerts={};
  regs.regions.forEach(r=>{ if(r.atlas){ r.atlas.forEach(a=>labToReg[a]=r.id); regVerts[r.id]=[]; }});
  for(let i=0;i<nv;i++){ const r=labToReg[lab[i]]; if(r) regVerts[r].push(i); }
  const base=new Float32Array(nv*3), cur=new Float32Array(nv*3);
  const c0=new THREE.Color(0x56607a);
  for(let i=0;i<nv;i++){ base[i*3]=c0.r;base[i*3+1]=c0.g;base[i*3+2]=c0.b; }
  const regColor={};
  regs.regions.forEach(r=>{
    let c;
    if(r.atlas){ c=new THREE.Color().setHSL((r.hue||220)/360,0.55,0.55); } else c=new THREE.Color(KINDCOL[r.kind]);
    regColor[r.id]=c;
    if(r.atlas) regVerts[r.id].forEach(i=>{base[i*3]=c.r;base[i*3+1]=c.g;base[i*3+2]=c.b;});
  });
  const baseReg=new Float32Array(base), baseThick=new Float32Array(nv*3);
  { const th=new Uint8Array(thickB), st=[[.27,0,.33],[.23,.32,.55],[.13,.57,.55],[.37,.79,.38],[.99,.9,.14]];
    for(let i=0;i<nv;i++){ const x=th[i]/255*4, k=Math.min(3,Math.floor(x)), f=x-k; for(let c=0;c<3;c++) baseThick[i*3+c]=st[k][c]*(1-f)+st[k+1][c]*f; } }
  const NETS=["dmn","salience","cen"], NETCOL={dmn:0xa06bff,salience:0xff7a59,cen:0x4aa3ff};
  const netOf={}; NETS.forEach(n=>regs.systems.find(s=>s.id===n).members.flatMap(expand).forEach(id=>{ if(!netOf[id]) netOf[id]=n; }));
  const baseNet=new Float32Array(nv*3);
  { const g=new THREE.Color(0x3a4052); for(let i=0;i<nv;i++){ baseNet[i*3]=g.r;baseNet[i*3+1]=g.g;baseNet[i*3+2]=g.b; }
    Object.entries(netOf).forEach(([id,n])=>{ const c=new THREE.Color(NETCOL[n]); (regVerts[id]||[]).forEach(i=>{ baseNet[i*3]=c.r;baseNet[i*3+1]=c.g;baseNet[i*3+2]=c.b; }); }); }
  cur.set(base);
  geo.setAttribute("color",new THREE.BufferAttribute(cur,3));
  const cutPlane=new THREE.Plane(new THREE.Vector3(1,0,0),0);
  const cortexMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,side:THREE.DoubleSide,transparent:true,opacity:1,clippingPlanes:[]});
  const cortex=new THREE.Mesh(geo,cortexMat); cortex.userData.cortex=true; scene.add(cortex);

  // ---------- subcortical meshes
  const subMeshes=[]; const regMeshes={};
  const subMats=[];
  function mkMat(r){ const m=new THREE.MeshStandardMaterial({color:KINDCOL[r.kind],roughness:.4,emissive:KINDCOL[r.kind],emissiveIntensity:.15,clippingPlanes:[],depthWrite:!(r.alpha<1)}); subMats.push(m); return m; }
  function addMesh(r,g,mat){ const m=new THREE.Mesh(g,mat); m.userData.reg=r.id; scene.add(m); subMeshes.push(m); (regMeshes[r.id]=regMeshes[r.id]||[]).push(m); return m; }
  function ell(r,s,mirror){
    const g=new THREE.SphereGeometry(1,28,20);
    const sides=mirror===false?[1]:[1,-1];
    sides.forEach(sg=>{
      const m=addMesh(r,g,mkMat(r)); m.scale.set(s.r[0],s.r[1],s.r[2]);
      m.position.set(s.c[0]*sg*(mirror===false?1:1),s.c[1],s.c[2]);
      if(s.rot) m.rotation.set(s.rot[0],s.rot[1]*sg,s.rot[2]*sg);
    });
  }
  const realMesh={};
  subJ.forEach(e=>{
    const q=new Int16Array(subB,e.pos,e.nv*3), f=new Uint32Array(subB,e.idx,e.nf*3);
    const p=new Float32Array(e.nv*3); for(let i=0;i<p.length;i++) p[i]=q[i]/100;
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(p,3)); g.setIndex(new THREE.BufferAttribute(f,1)); g.computeVertexNormals();
    const r=byId[e.region]; const m=addMesh(r,g,mkMat(r)); m.userData.side=e.side; (realMesh[e.region]=realMesh[e.region]||[]).push({m,p});
  });
  regs.regions.forEach(r=>{
    const s=r.shape; if(!s||realMesh[r.id]) return;
    if(s.type==="ellipsoid") ell(r,s,s.mirror);
    else if(s.type==="multi") s.parts.forEach(p=>ell(r,p,p.mirror));
    else if(s.type==="tube"){
      const curve=new THREE.CatmullRomCurve3(s.pts.map(p=>new THREE.Vector3(...p)));
      const g=new THREE.TubeGeometry(curve,40,s.radius,12,false);
      const m=addMesh(r,g,mkMat(r)); m.scale.set(1.4,1,1);
    }
  });
  // anchors (where connection lines attach)
  const anchors={};
  regs.regions.forEach(r=>{
    if(r.atlas){
      const L=new THREE.Vector3(),Rr=new THREE.Vector3(); let nl=0,nr=0;
      regVerts[r.id].forEach(i=>{ const x=positions[i*3]; (x<0?L:Rr).add(new THREE.Vector3(x,positions[i*3+1],positions[i*3+2])); x<0?nl++:nr++; });
      const snap=(sum,n,sign)=>{ if(!n) return null; const c=sum.clone().divideScalar(n); let best=1e9,bi=0; for(const i of regVerts[r.id]){ if((positions[i*3]<0)!==(sign<0)) continue; const dx=positions[i*3]-c.x,dy=positions[i*3+1]-c.y,dz=positions[i*3+2]-c.z; const dd=dx*dx+dy*dy+dz*dz; if(dd<best){best=dd;bi=i;} } const p=new THREE.Vector3(positions[bi*3],positions[bi*3+1],positions[bi*3+2]); const na=geo.attributes.normal; p.userData={n:new THREE.Vector3(na.getX(bi),na.getY(bi),na.getZ(bi))}; return p; };
      anchors[r.id]=[snap(L,nl,-1),snap(Rr,nr,1)].filter(Boolean);
    } else {
      const ms=regMeshes[r.id]||[];
      if(realMesh[r.id]){ anchors[r.id]=realMesh[r.id].map(({p})=>{ const c=new THREE.Vector3(); const n=p.length/3; for(let i=0;i<p.length;i+=3){c.x+=p[i];c.y+=p[i+1];c.z+=p[i+2];} return c.divideScalar(n); }); return; }
      anchors[r.id]=ms.map(m=>{ if(r.shape.type==="tube"){ return new THREE.Vector3(0,-8,26);} const p=m.position.clone(); return p; });
      if(r.shape.type==="multi"){ const ps=anchors[r.id]; const L=ps.filter(p=>p.x<0),Rr=ps.filter(p=>p.x>=0); const avg=a=>a.reduce((s,p)=>s.add(p),new THREE.Vector3()).divideScalar(a.length||1); anchors[r.id]=[avg(L),avg(Rr)]; }
    }
  });

  // ---------- state & helpers
  let dirty=true;
  const state={names:true,hist:[],tab:"info",mode:"regions",sel:null,sys:null,cortexMode:"solid",cutLeft:false,spin:false,hover:null};
  const lineGroup=new THREE.Group(); scene.add(lineGroup);
  const pulses=[];
  function clearLines(){ while(lineGroup.children.length){ const o=lineGroup.children.pop(); o.geometry&&o.geometry.dispose(); } pulses.length=0; }
  function arc(a,b){
    const mid=a.clone().add(b).multiplyScalar(.5); const out=mid.clone().sub(target).normalize().multiplyScalar(Math.min(a.distanceTo(b)*.35,45));
    mid.add(out); return new THREE.QuadraticBezierCurve3(a,mid,b);
  }
  function drawLink(aId,bId,color,label){
    const A=[],B=[];
    expand(aId).forEach(x=>A.push(...(anchors[x]||[]).map(p=>({p,id:x}))));
    expand(bId).forEach(x=>B.push(...(anchors[x]||[]).map(p=>({p,id:x}))));
    const used=new Set();
    A.forEach(a=>{
      // connect each side with same-side (or midline) target
      let cands=B.filter(b=>Math.sign(b.p.x)===Math.sign(a.p.x)||Math.abs(b.p.x)<3||Math.abs(a.p.x)<3);
      if(!cands.length) cands=B;
      cands.forEach(b=>{ if(a.p.distanceTo(b.p)<1) return; const key=a.p.x+","+a.p.y+","+b.p.x+","+b.p.y; if(used.has(key)) return; used.add(key);
        const cv=arc(a.p,b.p);
        const g=new THREE.TubeGeometry(cv,30,0.7,6,false);
        const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85,depthTest:false}));
        m.renderOrder=10; lineGroup.add(m);
        const ball=new THREE.Mesh(new THREE.SphereGeometry(1.8,10,8),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.95}));
        ball.renderOrder=11; lineGroup.add(ball); pulses.push({ball,cv,t:Math.random()});
      });
    });
  }
  function paint(){
    dirty=true;
    cur.set(base);
    const set=(id,col,mix)=>{ (regVerts[id]||[]).forEach(i=>{ cur[i*3]+=(col.r-cur[i*3])*mix; cur[i*3+1]+=(col.g-cur[i*3+1])*mix; cur[i*3+2]+=(col.b-cur[i*3+2])*mix; }); };
    const white=new THREE.Color(1,1,1), yellow=new THREE.Color(1,.85,.3);
    const hi=new Set();
    if(state.sys){ sysById[state.sys].members.flatMap(expand).forEach(id=>hi.add(id)); }
    if(state.sel){ hi.add(state.sel); linksOf(state.sel).forEach(l=>{expand(l.other).forEach(x=>hi.add(x));}); }
    const dim=hi.size>0;
    regs.regions.forEach(r=>{ if(r.atlas && dim && !hi.has(r.id)) set(r.id,new THREE.Color(.28,.3,.38),.65); });
    hi.forEach(id=>set(id,yellow,.25));
    if(state.sel) set(state.sel,white,.55);
    if(state.hover&&state.hover!==state.sel) set(state.hover,white,.35);
    geo.attributes.color.needsUpdate=true;
    subMeshes.forEach(m=>{ const id=m.userData.reg; const mat=m.material; const al=byId[id].alpha||1; const kc=state.mode==='networks'?(netOf[id]?NETCOL[netOf[id]]:0x3a4052):KINDCOL[byId[id].kind]; mat.emissiveIntensity=.15; mat.color.setHex(kc); mat.opacity=al; mat.transparent=al<1;
      if(dim && !hi.has(id)){ mat.transparent=true; mat.opacity=Math.min(al,.25); }
      if(id===state.sel){ mat.emissive.setHex(0xffffff); mat.emissiveIntensity=.6; } else if(hi.has(id)){ mat.emissive.setHex(0xffd24a); mat.emissiveIntensity=.55; } else { mat.emissive.setHex(kc); }
      if(id===state.hover&&id!==state.sel){ mat.emissive.setHex(0xffffff); mat.emissiveIntensity=.4; }
    });
  }
  function linksOf(id){
    const res=[]; regs.links.forEach(l=>{ const A=expand(l.a),B=expand(l.b); if(A.includes(id)) res.push({other:l.b,label:l.label,dir:"out"}); else if(B.includes(id)) res.push({other:l.a,label:l.label,dir:"in"}); });
    return res;
  }
  function refreshLines(){
    clearLines();
    if(state.sys){ const s=sysById[state.sys]; s.links.forEach(([a,b,lab])=>drawLink(a,b,new THREE.Color(s.color),lab)); }
    else if(state.mode==="networks"&&!state.sel){ NETS.forEach(n=>sysById[n].links.forEach(([a,b])=>drawLink(a,b,NETCOL[n]))); }
    else if(state.sel){ linksOf(state.sel).forEach(l=>drawLink(state.sel,l.other,l.dir==="out"?0xffd24a:0x6bd0ff,l.label)); }
  }
  function openNote(p){ if(!p) return; app.workspace.openLinkText(p,"",false); }
  function uri(p){ return `obsidian://open?vault=${encodeURIComponent(vaultName)}&file=${encodeURIComponent(p)}`; }
  function cardHtml(id){ const c=regs.cards[id]; return `<div class="b3d-card"><b>${esc(c.title)}</b>${md(app,c.text)}</div>`; }
  function nameOf(id){ return groupById[id]?groupById[id].name.replace(/ \(PFC\)/,""):(byId[id]?byId[id].name:id); }
  function chip(label,attr,val,on){ return `<span class="b3d-chip${on?" on":""}" data-${attr}="${val}">${label}</span>`; }

  function renderSide(){
    let h=`<div class="b3d-tabs">${[["info","Info"],["regions","Regions"],["systems","Systems"]].map(([t,n])=>`<span class="b3d-tab${state.tab===t?" on":""}" data-tab="${t}">${n}</span>`).join("")}</div>`;
    if(state.tab==="info"){
    if(state.hist.length&&(state.sel||state.sys)) h+=`<div><span class="b3d-back" data-back="1">← Back</span></div>`;
    if(state.sel){
      const r=byId[state.sel];
      h+=`<h3><span class="b3d-dot" style="background:#${new THREE.Color(regColor[r.id]).getHexString()}"></span>${esc(r.name)}</h3>`;
      const gs=regs.groups.filter(g=>g.members.includes(r.id));
      gs.forEach(g=>h+=`<div>Part of ${chip(esc(nameOf(g.id)),"grp",g.id,false)}</div>`);
      if(r.card) h+=`<div>${md(app,regs.cards[r.card].text)}</div>`; else if(r.blurb) h+=`<div>${md(app,r.blurb)}</div>`;
      if(r.extra) r.extra.forEach(c=>h+=`<details><summary>${esc(regs.cards[c].title)}</summary>${md(app,regs.cards[c].text)}</details>`);
      if(!r.own) h+=`<div class="b3d-card"><b>No note of your own for this yet.</b> <a class="b3d-open b3d-create" data-reg="${r.id}">Create a note</a></div>`;
      h+=`<div class="b3d-prev" data-prev="${esc(r.note||"")}"></div>`;
      h+=`<div>`;
      if(r.note) h+=`<a class="b3d-open b3d-note" data-p="${esc(r.note)}">Open note: ${esc(r.note.split("/").pop())}</a>`;
      gs.forEach(g=>{ if(g.note) h+=`<a class="b3d-open b3d-note" data-p="${esc(g.note)}">Open: ${esc(g.note.split("/").pop())}</a>`; });
      h+=`<a class="b3d-open b3d-note" data-p="${esc(regs.canvas)}">Open the brain canvas</a><a class="b3d-open b3d-slices" data-reg="${r.id}">Show on MRI slices</a></div>`;
      const ls=linksOf(r.id);
      if(ls.length){ h+=`<div class="b3d-sec">Connections (arrows on your canvas)</div>`; ls.forEach(l=>{ const o=expand(l.other)[0]; h+=`<span class="b3d-conn" data-reg="${o}">${l.dir==="out"?"→":"←"} <b>${esc(nameOf(l.other))}</b>${l.label?` <span style="color:var(--text-muted)">· ${esc(l.label)}</span>`:""}</span>`; }); }
      const ss=regs.systems.filter(s=>s.members.flatMap(expand).includes(r.id));
      if(ss.length){ h+=`<div class="b3d-sec">Systems and topics it takes part in</div>`; ss.forEach(s=>h+=chip(esc(s.name),"sys",s.id,false)); }
    } else if(state.sys){
      const s=sysById[state.sys];
      h+=`<h3>${esc(s.name)}</h3>`+s.cards.map(cardHtml).join("");
      h+=`<div class="b3d-sec">Regions involved</div>`+s.members.map(m=>chip(esc(nameOf(m)),"reg",expand(m)[0],false)).join("");
      h+=`<div class="b3d-sec">Lines</div>`+s.links.map(([a,b,l])=>`<div>${esc(nameOf(a))} → ${esc(nameOf(b))}${l?` <span style="color:var(--text-muted)">· ${esc(l)}</span>`:""}</div>`).join("");
    } else {
      h+=`<h3>Brain 3D</h3><p>Click a region on the brain, or find one under <b>Regions</b>. Pick a network, chemical or topic under <b>Systems</b>. A yellow line goes to what a region sends to, a blue line comes from what sends to it.</p><p style="color:var(--text-muted)">Text comes from your <a class="b3d-note" data-p="${esc(regs.canvas)}">Brain and neuroscience map</a>.</p>`;
    }
    } else if(state.tab==="regions"){
      h+=`<input class="b3d-search" type="search" placeholder="Search regions…">`;
      [["blue","Cortex"],["red","Emotion and body state"],["orange","Reward and action"],["grey","Relays and brainstem"]].forEach(([k,n])=>{
        h+=`<div class="b3d-sec"><span class="b3d-dot" style="background:#${new THREE.Color(KINDCOL[k]).getHexString()}"></span>${n}</div>`+regs.regions.filter(r=>r.kind===k).map(r=>`<div class="b3d-row${r.id===state.sel?" on":""}" data-reg="${r.id}" data-name="${esc(r.name.toLowerCase())}">${esc(r.name)}</div>`).join("");
      });
    } else {
      [["network","Networks"],["chemical","Chemicals"],["circuit","Circuits"],["life","Your life"]].forEach(([k,t])=>{ h+=`<div class="b3d-sec">${t}</div>`+regs.systems.filter(s=>s.kind===k).map(s=>`<div class="b3d-row${s.id===state.sys?" on":""}" data-sys="${s.id}">${esc(s.name)}</div>`).join(""); });
    }
    side.innerHTML=h; side.scrollTop=0;
    const se=side.querySelector(".b3d-search"); if(se) se.addEventListener("input",()=>{ const q=se.value.trim().toLowerCase(); side.querySelectorAll(".b3d-row").forEach(el=>el.style.display=!q||el.dataset.name.includes(q)?"":"none"); });
    const pv=side.querySelector(".b3d-prev"); if(pv&&pv.dataset.prev) preview(pv,pv.dataset.prev,state.sel);
  }
  async function preview(el,path,forSel){
    try{
      const f=app.vault.getAbstractFileByPath(path+".md"); if(!f) return;
      let t=await app.vault.cachedRead(f); if(state.sel!==forSel) return;
      t=t.replace(/^---[\s\S]*?---\s*/,"").replace(/^#+ .*\n/,"").trim(); if(!t) return;
      if(t.length>700) t=t.slice(0,700).replace(/\s+\S*$/,"")+" …";
      el.innerHTML=`<details open><summary>Preview of ${esc(path.split("/").pop())}</summary>${md(app,t)}</details>`;
    }catch(e){}
  }
  async function createNote(id){
    const r=byId[id]; const card=r.card?regs.cards[r.card]:null;
    const name=r.name.replace(/ \(.*\)$/,"").replace(/[\\/:*?"<>|#^\[\]]/g," ").replace(/ +/g," ").trim();
    const path="50 Knowledge/"+name+".md";
    if(app.vault.getAbstractFileByPath(path)){ openNote(path); return; }
    const body=`---\ntype: knowledge\ntags: [brain]\n---\n# ${name}\n\nStarted from [[70 Maps/Brain 3D|Brain 3D]] and the [[${regs.canvas}|Brain and neuroscience map]].\n\n${card?card.text.replace(/^### .*\n/,"")+"\n\n":""}## My notes\n\n`;
    await app.vault.create(path,body); openNote(path);
  }
  function pushHist(){ if(state.sel||state.sys){ const last=state.hist[state.hist.length-1]; if(!last||last.sel!==state.sel||last.sys!==state.sys) state.hist.push({sel:state.sel,sys:state.sys}); if(state.hist.length>30) state.hist.shift(); } }
  function goBack(){ const h=state.hist.pop(); if(!h) return; state.tab="info"; state.sel=h.sel; state.sys=h.sys; refresh(); if(h.sel) focusOn(h.sel); }
  function select(id){ pushHist(); state.tab="info"; state.sel=id; state.sys=null; refresh(); focusOn(id); }
  function selectSys(id){ pushHist(); state.tab="info"; state.sys=id; state.sel=null; refresh(); }
  function selectGrp(id){ state.tab="info"; state.sel=null; state.sys=null; const g=groupById[id]; state.sys="__g"; sysById.__g={id:"__g",name:g.name,color:"#ffd24a",cards:[g.card],members:g.members,links:[]}; refresh(); side.insertAdjacentHTML("afterbegin",g.note?`<a class="b3d-open b3d-note" data-p="${esc(g.note)}">Open note: ${esc(g.note.split("/").pop())}</a>`:""); }
  let labels=[];
  function setLabels(){
    labels.forEach(l=>l.el.remove()); labels=[];
    let ids=[];
    if(state.sys){ ids=sysById[state.sys].members.flatMap(expand).map(i=>[i,false]); }
    else if(state.sel){ ids=[[state.sel,true],...linksOf(state.sel).flatMap(l=>expand(l.other)).map(i=>[i,false])]; }
    const seen=new Set();
    ids.filter(([i])=>!seen.has(i)&&seen.add(i)).slice(0,10).forEach(([i,main])=>{ const a=anchors[i]; if(!a||!a.length) return; const el=document.createElement("div"); el.className="b3d-lbl"+(main?" main":""); el.textContent=byId[i].name.replace(/ \(.*\)$/,""); view.appendChild(el); labels.push({el,p:a[a.length-1],id:i}); });
  }
  const _v=new THREE.Vector3();
  function placeLabels(){ if(!labels.length) return; const w=view.clientWidth,h=view.clientHeight; labels.forEach(l=>{ _v.copy(l.p).project(camera); const vis=_v.z<1&&!(state.cutLeft&&l.p.x<-0.5); l.el.style.display=vis?"block":"none"; if(vis){ l.el.style.left=((_v.x+1)/2*w)+"px"; l.el.style.top=((1-_v.y)/2*h)+"px"; } }); }
  function refresh(){ paint(); refreshLines(); renderSide(); setLabels(); }
  function focusOn(id){ const a=anchors[id]; if(!a||!a.length) return; const p=a.reduce((s,v)=>s.add(v),new THREE.Vector3()).divideScalar(a.length); goal={p:p.clone().multiplyScalar(.5).add(target.clone().multiplyScalar(.5)),t:0}; }
  let goal=null;
  side.addEventListener("click",(e)=>{
    const sl=e.target.closest(".b3d-slices"); if(sl){ e.preventDefault(); window.__b3dSlices=sl.dataset.reg; openNote("70 Maps/Brain slices"); return; }
    const cr=e.target.closest(".b3d-create"); if(cr){ e.preventDefault(); createNote(cr.dataset.reg); return; }
    if(e.target.closest("[data-back]")){ goBack(); return; }
    const tb=e.target.closest("[data-tab]"); if(tb){ state.tab=tb.dataset.tab; renderSide(); return; }
    const t=e.target.closest("[data-reg],[data-sys],[data-grp],.b3d-note"); if(!t) return;
    if(t.dataset.reg) select(t.dataset.reg); else if(t.dataset.sys) selectSys(t.dataset.sys); else if(t.dataset.grp) selectGrp(t.dataset.grp);
    else if(t.dataset.p){ e.preventDefault(); openNote(t.dataset.p); }
  });
  // ---------- toolbar
  const mkBtn=(label,fn)=>{ const b=document.createElement("button"); b.textContent=label; b.addEventListener("click",()=>fn(b)); bar.appendChild(b); return b; };
  const modes=["solid","glass","hidden"], mb=mkBtn("Cortex: solid",()=>{ state.cortexMode=modes[(modes.indexOf(state.cortexMode)+1)%3]; mb.textContent="Cortex: "+state.cortexMode; applyMode(); });
  const colb=mkBtn("Colour: regions",()=>{ const order=["regions","thickness","networks"]; state.mode=order[(order.indexOf(state.mode)+1)%3]; colb.textContent="Colour: "+state.mode; base.set(state.mode==="thickness"?baseThick:state.mode==="networks"?baseNet:baseReg); legend.innerHTML=legendHtml(); legend.style.display=state.mode==="regions"?"none":"block"; refresh(); });
  const legendHtml=()=>state.mode==="thickness"?'cortical thickness <span style="display:inline-block;width:90px;height:8px;vertical-align:middle;background:linear-gradient(90deg,#450054,#3b5189,#218f8c,#5eca61,#fde724)"></span> 1 to 6 mm':'<span style="color:#a06bff">&#9632;</span> default mode &nbsp; <span style="color:#ff7a59">&#9632;</span> salience &nbsp; <span style="color:#4aa3ff">&#9632;</span> central executive &nbsp; <span style="color:#6b7388">&#9632;</span> other';
  const legend=document.createElement("div"); legend.className="b3d-hint"; legend.style.cssText="left:auto;right:10px;display:none"; view.appendChild(legend);
  const cb=mkBtn("Cut left side",()=>{ state.cutLeft=!state.cutLeft; cb.classList.toggle("on",state.cutLeft); applyMode(); });
  const fsb=mkBtn("Full screen",()=>setExpanded(!expanded));
  const nmb=mkBtn("Names: on",()=>{ state.names=!state.names; nmb.textContent="Names: "+(state.names?"on":"off"); dirty=true; });
  const sb=mkBtn("Spin",()=>{ state.spin=!state.spin; sb.classList.toggle("on",state.spin); });
  const views={Left:[-1,0,0.12],Right:[1,0,0.12],Top:[0,-.001,1],Front:[0,1,0.1],Back:[0,-1,0.1]};
  const vs=document.createElement("select"); vs.className="b3d-sel"; vs.innerHTML='<option value="">View…</option>'+Object.keys(views).map(n=>`<option>${n}</option>`).join(""); bar.appendChild(vs);
  const snapView=v=>{ const d=new THREE.Vector3(...v).normalize().multiplyScalar(340); camera.position.copy(target).add(d); controls.update(); dirty=true; };
  vs.addEventListener("change",()=>{ const v=views[vs.value]; if(!v) return; snapView(v); vs.value=""; });
  mkBtn("Reset",()=>{ state.sel=null; state.sys=null; cb.classList.remove("on"); state.cutLeft=false; state.cortexMode="solid"; mb.textContent="Cortex: solid"; state.mode="networks"; colb.click(); camera.position.copy(target).add(new THREE.Vector3(-300,120,90)); controls.target.copy(target); applyMode(); refresh(); });
  function applyMode(){
    dirty=true;
    const m=state.cortexMode; cortex.visible=m!=="hidden"; cortexMat.opacity=m==="glass"?.22:1; cortexMat.depthWrite=m!=="glass";
    const cl=state.cutLeft?[cutPlane]:[]; cortexMat.clippingPlanes=cl; subMats.forEach(x=>x.clippingPlanes=cl); cortexMat.needsUpdate=true; subMats.forEach(x=>x.needsUpdate=true);
  }
  camera.position.copy(target).add(new THREE.Vector3(-300,120,90));

  // ---------- picking
  const ray=new THREE.Raycaster(), mouse=new THREE.Vector2();
  function pick(ev){
    const rc=renderer.domElement.getBoundingClientRect();
    mouse.set(((ev.clientX-rc.left)/rc.width)*2-1,-((ev.clientY-rc.top)/rc.height)*2+1);
    ray.setFromCamera(mouse,camera);
    const ok=(h)=>!(state.cutLeft&&h.point.x<-0.5);
    // subcortical first (they sit inside the cortex)
    const subHits=ray.intersectObjects(subMeshes,false).filter(ok);
    const cortexHits=cortex.visible?ray.intersectObject(cortex,false).filter(ok):[];
    if(subHits.length&&(state.cortexMode!=="solid"||!cortexHits.length||subHits[0].distance<cortexHits[0].distance)){ const near=subHits.filter(h=>h.distance<subHits[0].distance+40); const sm=near.find(h=>byId[h.object.userData.reg].small); return (sm||subHits[0]).object.userData.reg; }
    if(cortexHits.length){ const f=cortexHits[0].face; const r=labToReg[lab[f.a]]||labToReg[lab[f.b]]||labToReg[lab[f.c]]; return r; }
    return null;
  }
  const short=id=>{ const r=byId[id]; const t=r.card?regs.cards[r.card].text:(r.blurb||""); const mm=t.match(/\*\*Does:\*\*\s*([^\n]+)/); let s=(mm?mm[1]:t.split("\n")[0]).replace(/\*\*/g,"").replace(/[✅🟡🔸]/g,"").trim(); return s.length>120?s.slice(0,117).replace(/\s+\S*$/,"")+"…":s; };
  let down=null, lastPick=0;
  renderer.domElement.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY};});
  renderer.domElement.addEventListener("pointerup",e=>{ if(!down) return; const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y); down=null; if(moved>5) return; const id=pick(e); if(id) select(id); else { state.sel=null; state.sys=null; refresh(); } });
  renderer.domElement.addEventListener("pointermove",e=>{
    if(e.buttons) return; const now=performance.now(); if(now-lastPick<60) return; lastPick=now; const id=pick(e);
    if(id!==state.hover){ state.hover=id; paint(); }
    if(id){ const rc=view.getBoundingClientRect(); tip.style.display="block"; tip.innerHTML="<b>"+esc(byId[id].name)+"</b><br><span style='opacity:.8'>"+esc(short(id))+"</span>"; tip.style.whiteSpace="normal"; tip.style.maxWidth="260px"; const x=e.clientX-rc.left+14,y=e.clientY-rc.top+14; tip.style.left=Math.min(x,rc.width-270)+"px"; tip.style.top=Math.min(y,rc.height-70)+"px"; } else tip.style.display="none";
  });
  renderer.domElement.addEventListener("pointerleave",()=>{tip.style.display="none"; if(state.hover){state.hover=null;paint();}});
  // hover a row in the Regions tab to see where it is on the brain
  side.addEventListener("mouseover",e=>{ const r=e.target.closest(".b3d-row[data-reg]"); const id=r?r.dataset.reg:null; if(id!==state.hover){ state.hover=id; paint(); } });
  side.addEventListener("mouseleave",()=>{ if(state.hover){ state.hover=null; paint(); } });

  // ---- orientation gizmo (clickable: snaps the view)
  const gc=root.querySelector(".b3d-gizmo canvas"), gcap=root.querySelector(".b3d-gcap"), gx=gc.getContext("2d");
  const AX=[{v:[1,0,0],p:"R",n:"L",c:"#ff6b6b",view:[1,0,.12],viewN:[-1,0,.12]},{v:[0,1,0],p:"A",n:"P",c:"#6bdc8b",view:[0,1,.1],viewN:[0,-1,.1]},{v:[0,0,1],p:"S",n:"I",c:"#6bb6ff",view:[0,-.001,1],viewN:[0,-.001,-1]}];
  const gHits=[]; const _g=new THREE.Vector3();
  function drawGizmo(){
    const W=gc.width,c=W/2,Rr=W*.30; gx.clearRect(0,0,W,W); gHits.length=0;
    const items=[];
    AX.forEach(a=>{ [[1,a.p,a.view],[-1,a.n,a.viewN]].forEach(([s,lab,view])=>{ _g.set(a.v[0]*s,a.v[1]*s,a.v[2]*s).transformDirection(camera.matrixWorldInverse); items.push({x:c+_g.x*Rr,y:c-_g.y*Rr,z:_g.z,lab,col:a.c,pos:s>0,view}); }); });
    items.sort((p,q)=>p.z-q.z);
    gx.font="bold 22px sans-serif"; gx.textAlign="center"; gx.textBaseline="middle";
    items.forEach(it=>{ gx.strokeStyle=it.col; gx.globalAlpha=it.pos?.95:.45; gx.lineWidth=it.pos?4:2.5; gx.beginPath(); gx.moveTo(c,c); gx.lineTo(it.x,it.y); gx.stroke();
      gx.globalAlpha=1; gx.fillStyle=it.pos?it.col:"rgba(255,255,255,.55)"; gx.beginPath(); gx.arc(it.x,it.y,it.pos?15:12,0,6.3); gx.fillStyle="rgba(10,12,20,.8)"; gx.fill(); gx.strokeStyle=it.col; gx.lineWidth=2; gx.stroke(); gx.fillStyle=it.pos?it.col:"rgba(255,255,255,.7)"; gx.font=(it.pos?"bold 20px":"16px")+" sans-serif"; gx.fillText(it.lab,it.x,it.y+1); gHits.push(it); });
    const d=camera.position.clone().sub(target).normalize(); const ad=[Math.abs(d.x),Math.abs(d.y),Math.abs(d.z)]; const mx=ad.indexOf(Math.max(...ad));
    gcap.textContent="Looking at the brain from the "+(mx===0?(d.x>0?"right":"left"):mx===1?(d.y>0?"front":"back"):(d.z>0?"top":"bottom"));
  }
  gc.addEventListener("click",e=>{ const r=gc.getBoundingClientRect(),k=gc.width/r.width,px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k; let best=null,bd=1e9; gHits.forEach(h=>{ const dd=Math.hypot(h.x-px,h.y-py); if(dd<bd){bd=dd;best=h;} }); if(best&&bd<26) snapView(best.view); });

  // ---- names on the brain (only areas that face the camera, no overlaps)
  const nameEls={}; regs.regions.forEach(r=>{ const el=document.createElement("div"); el.className="b3d-nm"; el.textContent=r.name.replace(/ \(.*\)$/,"").replace("Ventromedial / medial prefrontal cortex","Ventromedial PFC").replace("Dorsolateral prefrontal cortex","Dorsolateral PFC").replace("Orbitofrontal cortex","Orbitofrontal").replace("Anterior and mid cingulate cortex","Cingulate (ACC)").replace("Posterior cingulate and precuneus","Precuneus / PCC").replace("Inferior frontal gyrus","Broca's area").replace(/ cortex$/,"").replace("Auditory cortex and superior temporal gyrus","Auditory"); el.style.display="none"; view.appendChild(el); nameEls[r.id]=el; });
  const _n=new THREE.Vector3(), _s=new THREE.Vector3();
  function placeNames(){
    const w=view.clientWidth,h=view.clientHeight, placed=[]; const mainIds=new Set(labels.map(l=>l.id));
    const order=regs.regions.map(r=>r.id).sort((a,b)=>(a===state.sel?-1:0)-(b===state.sel?-1:0));
    const camPos=camera.position;
    order.forEach(id=>{ const el=nameEls[id]; const r=byId[id]; let show=false;
      if(state.names&&!mainIds.has(id)&&anchors[id]){
        const surface=!!r.atlas; if((surface&&state.cortexMode!=="solid")||(!surface&&state.cortexMode==="solid")) { el.style.display="none"; return; }
        let best=null,bd=1e9;
        anchors[id].forEach(p=>{ if(state.cutLeft&&p.x<-0.5) return; if(surface&&p.userData&&p.userData.n){ _s.copy(camPos).sub(p); if(_s.dot(p.userData.n)<=0) return; } const dd=p.distanceTo(camPos); if(dd<bd){bd=dd;best=p;} });
        if(best){ _n.copy(best).project(camera); if(_n.z<1&&Math.abs(_n.x)<1&&Math.abs(_n.y)<1){ const x=(_n.x+1)/2*w,y=(1-_n.y)/2*h, bw=el.textContent.length*6+6; if(!placed.some(q=>Math.abs(q.x-x)<(q.w+bw)/2&&Math.abs(q.y-y)<13)){ placed.push({x,y,w:bw}); el.style.left=x+"px"; el.style.top=y+"px"; show=true; } } }
      }
      el.style.display=show?"block":"none"; });
  }

  function resize(){ const w=view.clientWidth,h=view.clientHeight; if(!w||!h) return; const dpr=window.devicePixelRatio||1; const pr=Math.min(dpr, (w*h*dpr*dpr>2.2e6)?1.0:1.5); renderer.setPixelRatio(pr); renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); dirty=true; }
  const ro=new ResizeObserver(resize); ro.observe(view);
  controls.addEventListener("change",()=>{dirty=true;});
  // ---- full screen = a fixed overlay (not browser fullscreen): survives Dataview re-renders and is fast
  let expanded=false, host=container;
  function setExpanded(on){
    expanded=on; fsb.textContent=on?"Close full screen":"Full screen";
    if(on){ root.classList.add("b3d-expanded"); document.body.appendChild(root); document.addEventListener("keydown",esc_); }
    else { root.classList.remove("b3d-expanded"); document.removeEventListener("keydown",esc_); host.appendChild(root); }
    resize(); dirty=true;
  }
  function esc_(e){ if(e.key==="Escape") setExpanded(false); }
  // ---- render loop: draws only when something changed, pauses when hidden
  let running=false, paused=false, inView=true;
  const io=new IntersectionObserver(es=>{ inView=es[0].isIntersecting; if(inView){ dirty=true; kick(); } }); io.observe(view);
  function kick(){ if(!running&&!paused){ running=true; requestAnimationFrame(frame); } }
  function frame(){
    if(!root.isConnected){ running=false; paused=true; return; }
    if(!inView&&!expanded){ running=false; return; }
    requestAnimationFrame(frame);
    let animating=false;
    if(state.spin){ const a=.004,x=camera.position.x-target.x,y=camera.position.y-target.y; camera.position.x=target.x+x*Math.cos(a)-y*Math.sin(a); camera.position.y=target.y+x*Math.sin(a)+y*Math.cos(a); animating=true; }
    if(goal){ controls.target.lerp(goal.p,.12); goal.t+=1; if(goal.t>40) goal=null; animating=true; }
    if(pulses.length){ pulses.forEach(p=>{ p.t=(p.t+.006)%1; p.ball.position.copy(p.cv.getPoint(p.t)); }); animating=true; }
    if(controls.update()) dirty=true;
    if(dirty||animating){ dirty=false; renderer.render(scene,camera); drawGizmo(); placeLabels(); placeNames(); }
  }
  const instance={root,attach(c){ host=c; if(!expanded) c.appendChild(root); paused=false; resize(); dirty=true; kick(); }};
  window[instKey]=instance;
  resize(); applyMode(); refresh(); kick();
  if(window.__b3dFocus&&byId[window.__b3dFocus]){ const f=window.__b3dFocus; window.__b3dFocus=null; select(f); }
}

export async function mountVolume(container,{app,dir}){
  if (!document.getElementById("b3d-css")){ const st=document.createElement("style"); st.id="b3d-css"; st.textContent=CSS; document.head.appendChild(st); }
  const key="__b3dVol:"+dir;
  if(!window[key]){
    const read=async n=>app.vault.adapter.readBinary(dir+"/"+n);
    const js=async n=>JSON.parse(new TextDecoder().decode(await read(n)));
    const [meta,regs,tb,rb]=await Promise.all([js("mni-meta.json"),js("brain-regions.json"),read("mni-t1.u8"),read("mni-labels.rle")]);
    const [nx,ny,nz]=meta.dims, n=nx*ny*nz, lab=new Uint8Array(n), r8=new Uint8Array(rb);
    let o=0; for(let p=0;p<r8.length;p+=3){ const v=r8[p], len=r8[p+1]|(r8[p+2]<<8); lab.fill(v,o,o+len); o+=len; }
    window[key]={meta,regs,t1:new Uint8Array(tb),lab};
  }
  const {meta,regs,t1,lab}=window[key];
  const [nx,ny,nz]=meta.dims, [ox,oy,oz]=meta.origin, ids=meta.regions;
  const byId={}; regs.regions.forEach(r=>byId[r.id]=r);
  const hex=r=>{ if(r.atlas){ const h=(r.hue||220)/360,s=.55,l=.55,a=s*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));}; return [f(0)*255,f(8)*255,f(4)*255].map(Math.round);} const c={blue:[79,127,217],red:[224,82,79],orange:[242,154,58],grey:[154,163,179]}[r.kind]; return c; };
  const col=ids.map(id=>byId[id]?hex(byId[id]):[128,128,128]);
  const instKey="__b3dInst:"+dir+":vol";
  if(window[instKey]&&window[instKey].root){ container.innerHTML=""; container.appendChild(window[instKey].root); if(window.__b3dSlices&&window[instKey].jumpTo){ window[instKey].jumpTo(window.__b3dSlices); window.__b3dSlices=null; } return; }
  container.innerHTML="";
  const root=document.createElement("div"); root.className="b3d b3d-vol2"; container.appendChild(root);
  root.innerHTML=`<div class="b3d-grid"></div>`;
  const grid=root.querySelector(".b3d-grid");
  const S={x:0,y:0,z:0,ov:"fill",op:55,lo:0,hi:100,cmap:"gray",big:null};
  const idx=(x,y,z)=>((x-ox)*ny+(y-oy))*nz+(z-oz);
  const inb=(x,y,z)=>x>=ox&&x<ox+nx&&y>=oy&&y<oy+ny&&z>=oz&&z<oz+nz;
  const labAt=(x,y,z)=>inb(x,y,z)?lab[idx(x,y,z)]:0, t1At=(x,y,z)=>inb(x,y,z)?t1[idx(x,y,z)]:0;
  const regionAt=(x,y,z)=>{ const l=labAt(x,y,z); return l?ids[l-1]:null; };
  const cmaps={gray:v=>[v,v,v],hot:v=>[Math.min(255,v*3),Math.max(0,Math.min(255,(v-85)*3)),Math.max(0,Math.min(255,(v-170)*3))],spectral:v=>{ const t=v/255; return [Math.round(255*Math.min(1,Math.max(0,1.5-Math.abs(4*t-3)))),Math.round(255*Math.min(1,Math.max(0,1.5-Math.abs(4*t-2)))),Math.round(255*Math.min(1,Math.max(0,1.5-Math.abs(4*t-1))))]; },blue:v=>[v*.45,v*.75,v]};
  // panels: horizontal axis, vertical axis (up), fixed axis
  const P=[{name:"Axial",fix:"z",h:"x",v:"y",L:["L","R","P","A"]},{name:"Coronal",fix:"y",h:"x",v:"z",L:["L","R","I","S"]},{name:"Sagittal",fix:"x",h:"y",v:"z",L:["P","A","I","S"]}];
  const lim={x:[ox,ox+nx-1],y:[oy,oy+ny-1],z:[oz,oz+nz-1]};
  P.forEach(p=>{
    const d=document.createElement("div"); d.className="b3d-pan";
    d.innerHTML=`<div class="b3d-pt">${p.name}<span class="b3d-ps"></span></div><div class="b3d-pw"><canvas></canvas><span class="b3d-o t">${p.L[3]}</span><span class="b3d-o b">${p.L[2]}</span><span class="b3d-o l">${p.L[0]}</span><span class="b3d-o r">${p.L[1]}</span><div class="b3d-ptip"></div></div>`;
    grid.appendChild(d); p.el=d; p.cv=d.querySelector("canvas"); p.tip=d.querySelector(".b3d-ptip"); p.ps=d.querySelector(".b3d-ps");
    p.w=lim[p.h][1]-lim[p.h][0]+1; p.hh=lim[p.v][1]-lim[p.v][0]+1;
    p.off=document.createElement("canvas"); p.off.width=p.w; p.off.height=p.hh; p.octx=p.off.getContext("2d"); p.img=p.octx.createImageData(p.w,p.hh);
    p.cv.width=p.w*3; p.cv.height=p.hh*3; p.ctx=p.cv.getContext("2d");
    const pos=e=>{ const r=p.cv.getBoundingClientRect(); const a=Math.floor((e.clientX-r.left)/r.width*p.w), b=p.hh-1-Math.floor((e.clientY-r.top)/r.height*p.hh); return {a:Math.max(0,Math.min(p.w-1,a)),b:Math.max(0,Math.min(p.hh-1,b))}; };
    const set=e=>{ const {a,b}=pos(e); S[p.h]=lim[p.h][0]+a; S[p.v]=lim[p.v][0]+b; draw(); };
    let down=false;
    p.cv.addEventListener("pointerdown",e=>{down=true;p.cv.setPointerCapture(e.pointerId);set(e);});
    p.cv.addEventListener("pointermove",e=>{ if(down){set(e);return;} const {a,b}=pos(e); const c={x:S.x,y:S.y,z:S.z}; c[p.h]=lim[p.h][0]+a; c[p.v]=lim[p.v][0]+b; const r=regionAt(c.x,c.y,c.z); if(r){ const rc=p.cv.getBoundingClientRect(); p.tip.style.display="block"; p.tip.textContent=byId[r].name; p.tip.style.left=(e.clientX-rc.left+12)+"px"; p.tip.style.top=(e.clientY-rc.top+12)+"px"; } else p.tip.style.display="none"; });
    p.cv.addEventListener("pointerleave",()=>p.tip.style.display="none");
    p.cv.addEventListener("pointerup",()=>down=false);
    p.cv.addEventListener("wheel",e=>{ e.preventDefault(); S[p.fix]=Math.max(lim[p.fix][0],Math.min(lim[p.fix][1],S[p.fix]+(e.deltaY>0?-1:1))); draw(); },{passive:false});
    p.cv.addEventListener("dblclick",()=>{ S.big=S.big===p.name?null:p.name; layout(); });
  });
  const info=document.createElement("div"); info.className="b3d-pan b3d-info"; grid.appendChild(info);
  info.innerHTML=`<div class="b3d-pt">Where am I?</div>
  <div class="b3d-where"></div>
  <div class="b3d-coord">MNI mm <label>x <input type="number" data-c="x"></label><label>y <input type="number" data-c="y"></label><label>z <input type="number" data-c="z"></label></div>
  <div class="b3d-btns"><a class="b3d-open b3d-go3d">Show in Brain 3D</a><a class="b3d-open b3d-note2">Open note</a></div>
  <div class="b3d-ctl"><label>Find a region <select class="b3d-find"><option value="">Jump to…</option></select></label>
  <label>Atlas overlay <select class="b3d-ov"><option value="fill">Colour fill</option><option value="outline">Outlines</option><option value="off">Off</option></select></label>
  <label>Overlay strength <input type="range" class="b3d-op" min="10" max="90" value="55"></label>
  <label>Colours <select class="b3d-cm"><option value="gray">Grey</option><option value="hot">Hot</option><option value="spectral">Spectral</option><option value="blue">Blue</option></select></label>
  <label>Darkest <input type="range" class="b3d-lo" min="0" max="80" value="0"></label>
  <label>Brightest <input type="range" class="b3d-hi" min="30" max="100" value="100"></label></div>
  <div class="b3d-tiny">Click or drag in a slice to move. Mouse wheel scrolls through slices. Double-click a slice to enlarge it.</div>`;
  const q=s=>info.querySelector(s);
  const sel=q(".b3d-find"); (meta.used).slice().sort((a,b)=>byId[a].name.localeCompare(byId[b].name)).forEach(id=>{ const o=document.createElement("option"); o.value=id; o.textContent=byId[id].name.replace(/ \(.*\)$/,""); sel.appendChild(o); });
  sel.addEventListener("change",()=>{ jump(sel.value); sel.value=""; });
  q(".b3d-ov").addEventListener("change",e=>{S.ov=e.target.value;draw();}); q(".b3d-op").addEventListener("input",e=>{S.op=+e.target.value;draw();});
  q(".b3d-cm").addEventListener("change",e=>{S.cmap=e.target.value;draw();}); q(".b3d-lo").addEventListener("input",e=>{S.lo=+e.target.value;draw();}); q(".b3d-hi").addEventListener("input",e=>{S.hi=+e.target.value;draw();});
  info.querySelectorAll("[data-c]").forEach(inp=>inp.addEventListener("change",()=>{ S[inp.dataset.c]=Math.max(lim[inp.dataset.c][0],Math.min(lim[inp.dataset.c][1],Math.round(+inp.value))); draw(); }));
  q(".b3d-go3d").addEventListener("click",()=>{ const r=regionAt(S.x,S.y,S.z); if(r){ window.__b3dFocus=r; app.workspace.openLinkText("70 Maps/Brain 3D","",false); } });
  q(".b3d-note2").addEventListener("click",()=>{ const r=regionAt(S.x,S.y,S.z); const n=r&&byId[r].note; app.workspace.openLinkText(n||regs.canvas,"",false); });
  function jump(id){ const c=meta.centroids[id]; if(!c) return; S.x=c[0];S.y=c[1];S.z=c[2]; draw(); }
  function layout(){ P.forEach(p=>p.el.style.display=(!S.big||S.big===p.name)?"":"none"); info.style.display=S.big?"none":""; grid.classList.toggle("one",!!S.big); }
  function draw(){
    const lo=S.lo*2.55, hi=Math.max(lo+1,S.hi*2.55), cm=cmaps[S.cmap];
    P.forEach(p=>{
      const d=p.img.data;
      for(let b=0;b<p.hh;b++) for(let a=0;a<p.w;a++){
        const c={x:S.x,y:S.y,z:S.z}; c[p.h]=lim[p.h][0]+a; c[p.v]=lim[p.v][0]+(p.hh-1-b);
        const i=idx(c.x,c.y,c.z), o=(b*p.w+a)*4;
        let v=t1[i]; if(v===0){ d[o]=d[o+1]=d[o+2]=0; d[o+3]=255; continue; }
        v=Math.max(0,Math.min(255,(v-lo)/(hi-lo)*255)); let rgb=cm(v);
        const l=lab[i];
        if(l&&S.ov!=="off"){
          const cc=col[l-1];
          if(S.ov==="fill"){ const k=S.op/100; rgb=[rgb[0]*(1-k)+cc[0]*k,rgb[1]*(1-k)+cc[1]*k,rgb[2]*(1-k)+cc[2]*k]; }
          else { const A=lim[p.h][0]+a, Bv=lim[p.v][0]+(p.hh-1-b); const nb=[[1,0],[-1,0],[0,1],[0,-1]].some(([da,db])=>{ const q2={x:S.x,y:S.y,z:S.z}; q2[p.h]=A+da; q2[p.v]=Bv+db; return labAt(q2.x,q2.y,q2.z)!==l; }); if(nb) rgb=cc; }
        }
        d[o]=rgb[0];d[o+1]=rgb[1];d[o+2]=rgb[2];d[o+3]=255;
      }
      p.octx.putImageData(p.img,0,0);
      p.ctx.imageSmoothingEnabled=true; p.ctx.imageSmoothingQuality="high"; p.ctx.fillStyle="#000"; p.ctx.fillRect(0,0,p.cv.width,p.cv.height); p.ctx.drawImage(p.off,0,0,p.cv.width,p.cv.height);
      const k=3, cx=(S[p.h]-lim[p.h][0]+.5)*k, cy=(p.hh-(S[p.v]-lim[p.v][0])-.5)*k;
      p.ctx.strokeStyle="rgba(255,210,74,.85)"; p.ctx.lineWidth=1; p.ctx.beginPath(); p.ctx.moveTo(cx,0);p.ctx.lineTo(cx,p.cv.height);p.ctx.moveTo(0,cy);p.ctx.lineTo(p.cv.width,cy);p.ctx.stroke();
      p.ps.textContent="  "+p.fix+" = "+S[p.fix]+" mm";
    });
    const r=regionAt(S.x,S.y,S.z), rr=r&&byId[r];
    q(".b3d-where").innerHTML=rr?`<span class="b3d-dot" style="background:rgb(${col[ids.indexOf(r)].join(",")})"></span><b>${esc(rr.name)}</b><div style="color:var(--text-muted);font-size:12px">${esc((rr.blurb||regs.cards[rr.card]?.text||"").replace(/\*\*/g,"").split("\n")[0].replace(/^\*?\*?(Where|Does):\*?\*?\s*/,"").slice(0,170))}</div>`:`<span style="color:var(--text-muted)">${t1At(S.x,S.y,S.z)?"Inside the brain, no named region here":"Outside the brain"}</span>`;
    ["x","y","z"].forEach(a=>{ const inp=q(`[data-c=${a}]`); if(document.activeElement!==inp) inp.value=S[a]; });
    q(".b3d-go3d").style.display=r?"":"none"; q(".b3d-note2").style.display=r?"":"none";
  }
  // start: centre of the brain, or jump from Brain 3D
  S.x=0;S.y=-15;S.z=10;
  if(window.__b3dSlices){ const id=window.__b3dSlices; window.__b3dSlices=null; if(meta.centroids[id]) jump(id); }
  layout(); draw();
  window[instKey]={root,jumpTo:id=>{ jump(id); }};
}
