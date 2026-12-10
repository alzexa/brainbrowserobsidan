import {build} from "esbuild";
await build({entryPoints:["src/main.js"],bundle:true,minify:true,format:"iife",globalName:"Brain3D",outfile:"out/brain3d.js",legalComments:"none",target:"es2020",banner:{js:"/* Brain 3D viewer. Three.js (MIT) bundled; see Credits and licenses.md */"}});
