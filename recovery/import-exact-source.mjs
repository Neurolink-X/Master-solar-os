#!/usr/bin/env node
// Copy only original, manifest-verified bytes. No Git, network, or deployment writes.
import {readFile, lstat, mkdir, writeFile, unlink, realpath} from 'node:fs/promises';
import {resolve, dirname, relative, sep, isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const [sourceArg, mode='--check']=process.argv.slice(2);
if(!sourceArg||!['--check','--copy'].includes(mode)||process.argv.length>4)throw Error('Usage: node recovery/import-exact-source.mjs <original-source-directory> [--check|--copy]');
const manifest=JSON.parse(await readFile(resolve(here,'source-manifest.json'),'utf8'));
if(manifest.deployment!=='dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP'||manifest.files.length!==216)throw Error('Unexpected source manifest');
const src=await realpath(resolve(sourceArg)), dest=resolve(here,'source');
const inside=(root,p)=>{const r=relative(root,p);return r!==''&&!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep)};
if(src===dest||inside(src,dest)||inside(dest,src))throw Error('Use a separate original-source directory');
const digest=b=>createHash('sha1').update(b).digest('hex');
async function regularPath(root,path,allowMissing=false){
 const rel=relative(root,path);let cur=root;
 for(const [i,part] of [root,...rel.split(sep)].entries()){
  if(i)cur=resolve(cur,part);
  let st;try{st=await lstat(cur)}catch(e){if(allowMissing&&e.code==='ENOENT')return false;throw e;}
  if(st.isSymbolicLink()||(cur===path?!st.isFile():!st.isDirectory()))throw Error('Unsafe filesystem path: '+path);
 }return true;
}
const seen=new Set(), pending=[], problems=[];let verified=0,unchanged=0;
for(const f of manifest.files){
 const p=f.path,id=f.vercel_file_id;
 if(typeof p!=='string'||p.includes('\\')||p.split('/').some(x=>!x||x==='.'||x==='..'||x.toLowerCase()==='.git')||isAbsolute(p)||seen.has(p)||!/^[a-f0-9]{40}$/.test(id))throw Error('Invalid manifest entry');
 seen.add(p);const from=resolve(src,p),to=resolve(dest,p);
 if(!inside(src,from)||!inside(dest,to))throw Error('Invalid source or destination');
 try{
  await regularPath(src,from);const bytes=await readFile(from);
  if(digest(bytes)!==id)throw Error('Original SHA-1 mismatch');
  verified++;
  if(await regularPath(dest,to,true)){
   if(digest(await readFile(to))!==id)throw Error('Existing destination differs; preserve and review manually');
   unchanged++;
  }else pending.push({p,to,bytes,id});
 }catch(e){problems.push({path:p,reason:e.message});}
}
console.log(JSON.stringify({expected:216,verified,unchanged,missingDestination:pending.length,problems},null,2));
if(problems.length||verified!==216){console.error('STOP: no source files changed.');process.exitCode=1;}
else if(mode==='--check')console.log('All source bytes verified. Review for secrets before explicitly using --copy.');
else{
 const created=[];
 try{
  for(const item of pending){await regularPath(dest,item.to,true);await mkdir(dirname(item.to),{recursive:true,mode:0o700});await writeFile(item.to,item.bytes,{flag:'wx',mode:0o600});created.push(item.to);if(digest(await readFile(item.to))!==item.id)throw Error('Post-copy checksum mismatch');}
  console.log('Copied '+created.length+' exact source files; preserved '+unchanged+' existing files. Review for secrets before staging any Git changes. No commit or deployment performed.');
 }catch(e){for(const p of created.reverse())await unlink(p);throw e;}
}
