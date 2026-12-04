#!/usr/bin/env node
// Read-only, lossless recovery. Node 22+. No deployment, no Git writes.
import {readFile,mkdir,writeFile,lstat,rename} from 'node:fs/promises';
import {resolve,dirname,join,relative,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
const token=process.env.VERCEL_TOKEN;
if(!token)throw Error('Set VERCEL_TOKEN locally. Never share it in chat or commit it.');
const manifest=JSON.parse(await readFile(new URL('./source-manifest.json',import.meta.url),'utf8'));
const dest=resolve(process.argv[2]??'master-solar-restored');
if(manifest.deployment!=='dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP'||manifest.files.length!==216)throw Error('Unexpected recovery inventory');
try{await lstat(dest);throw Error('Destination already exists. Choose a new, empty path.')}catch(e){if(e.code!=='ENOENT')throw e;}
await mkdir(dest,{mode:0o700});
const seen=new Set(),report=[];
const hash=(data)=>createHash('sha1').update(data).digest('hex');
for(const f of manifest.files){
 const p=f.path,id=f.vercel_file_id;
 if(typeof p!=='string'||isAbsolute(p)||p.includes('\\')||p.split('/').some(x=>!x||x==='.'||x==='..'||x==='.git')||seen.has(p)||!/^[a-f0-9]{40}$/.test(id))throw Error('Invalid inventory entry');
 seen.add(p);const target=resolve(dest,p);if(relative(dest,target).startsWith('..'))throw Error('Invalid destination');
 try{
 const url=new URL('https://api.vercel.com/v8/deployments/'+encodeURIComponent(manifest.deployment)+'/files/'+encodeURIComponent(id));
 url.searchParams.set('teamId','team_jjcuOvfhQsFSt1A9xTbVlETm');
 let response;
 for(let attempt=0;attempt<4;attempt++){
 response=await fetch(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(60000)});
 if(response.ok)break;if(response.status!==429&&response.status<500)break;
 await response.body?.cancel();await new Promise(r=>setTimeout(r,1000*2**attempt));
 }
 if(!response.ok)throw Error('Vercel HTTP '+response.status);
 const j=await response.json();const encoded=typeof j==='string'?j:j.data;
 if(typeof encoded!=='string'||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded))throw Error('Noncanonical or incomplete base64');
 const data=Buffer.from(encoded,'base64');if(data.toString('base64')!==encoded)throw Error('Base64 roundtrip failed');
 const digest=hash(data);if(digest!==id)throw Error('SHA-1 differs from deployment file ID; inspect original bytes before proceeding');
 await mkdir(dirname(target),{recursive:true,mode:0o700});await writeFile(target,data,{flag:'wx',mode:0o600});
 report.push({path:p,status:'verified',bytes:data.length,sha1:digest});console.log('OK '+p);
 }catch(e){report.push({path:p,status:'blocked',reason:e.message});console.error('BLOCKED '+p+': '+e.message);}
}
const verified=report.filter(x=>x.status==='verified').length;
await writeFile(join(dest,'RECOVERY-REPORT.json'),JSON.stringify({deployment:manifest.deployment,expected:216,verified,complete:verified===216,files:report},null,2),{flag:'wx',mode:0o600});
console.log('Verified '+verified+'/216 files. No Git or production changes made.');
if(verified!==216)process.exitCode=1;
