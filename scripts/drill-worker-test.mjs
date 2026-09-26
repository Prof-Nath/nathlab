// Run the production worker with real Pyodide. Browser-only transport is
// adapted to Node; browser rendering and asset delivery are not covered here.
import {parentPort} from "node:worker_threads";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import vm from "node:vm";
const require=createRequire(import.meta.url);
globalThis.self=globalThis;
self.postMessage=data=>parentPort.postMessage(data);
globalThis.fetch=async path=>({ok:true,text:()=>readFile(new URL("../public"+path,import.meta.url),"utf8"),json:async()=>JSON.parse(await readFile(new URL("../public"+path,import.meta.url),"utf8"))});
globalThis.importScripts=()=>{
 const {loadPyodide}=require("../public/vendor/pyodide/pyodide.js");
 globalThis.loadPyodide=options=>loadPyodide({...options,indexURL:fileURLToPath(new URL("../public/vendor/pyodide/",import.meta.url))});
};
vm.runInThisContext(await readFile(new URL("../public/drills/python-worker.js",import.meta.url),"utf8"));
parentPort.on("message",data=>self.onmessage({data}));
