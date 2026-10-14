// Load the actual TypeScript course registry for local checks without a second registry.
import ts from "typescript";
import {readFile} from "node:fs/promises";
import {resolve,dirname,extname} from "node:path";
const cache=new Map();
async function moduleURL(file){
 file=resolve(file);if(cache.has(file))return cache.get(file);
 let source=await readFile(file,"utf8");
 if(extname(file)===".json")source="export default "+source;
 else source=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 const matches=[...source.matchAll(/from\s+["'](\.[^"']+)["']/g)];
 for(const match of matches){const path=resolve(dirname(file),match[1]+(extname(match[1])?"":".ts"));const url=await moduleURL(path);source=source.replace(match[0],"from "+JSON.stringify(url))}
 const url="data:text/javascript;base64,"+Buffer.from(source).toString("base64");cache.set(file,url);return url;
}
export async function sourceModule(file){return import(await moduleURL(file));}
export const curriculum=await import(await moduleURL("lib/learning/curriculum.ts"));
export const navigation=await import(await moduleURL("lib/learning/navigation.ts"));
