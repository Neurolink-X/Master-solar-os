#!/usr/bin/env node
// Apply to an isolated, complete original source checkout, never the live deployment.
import {readFile,writeFile,mkdir,lstat} from 'node:fs/promises';
import {resolve,dirname,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url));
const [arg,mode='--check']=process.argv.slice(2);
if(!arg||!['--check','--apply'].includes(mode))throw Error('Usage: node recovery/apply-google-oauth.mjs <isolated-original-source> [--check|--apply]');
const root=resolve(arg),manifest=JSON.parse(await readFile(resolve(here,'source-manifest.json'),'utf8'));
if(manifest.files.length!==216)throw Error('Invalid manifest');
for(const f of manifest.files){
 const p=resolve(root,f.path),rel=relative(root,p);
 if(!rel||isAbsolute(rel)||rel.startsWith('..'))throw Error('Unsafe source path');
 const st=await lstat(p);if(!st.isFile()||st.isSymbolicLink())throw Error('Not a regular source file: '+f.path);
 const hash=createHash('sha1').update(await readFile(p)).digest('hex');
 if(hash!==f.vercel_file_id)throw Error('Original source checksum mismatch: '+f.path);
}
const changes=[
 ['app/account/layout.js', "import RoleEntry from '../role-entry';", "import RoleEntry from '../role-entry';import GoogleEntry from './google-entry';"],
 ['app/account/layout.js','<>{children}<RoleEntry/></>','<><GoogleEntry/>{children}<RoleEntry/></>'],
 ['app/hash-bridge.js','function go(){const h=location.hash;', "function go(){if(location.pathname==='/auth/google/callback')return;const h=location.hash;"],
 ['next.config.mjs',"{source:'/account/:path*',","{source:'/auth/google/callback',headers:[{key:'Referrer-Policy',value:'no-referrer'},{key:'Cache-Control',value:'private, no-store'}]},{source:'/account/:path*',"]
];
const writes=new Map();
for(const [path,from,to] of changes){const dest=resolve(root,path);const source=writes.get(dest)??await readFile(dest,'utf8');if(source.split(from).length!==2)throw Error('Patch anchor mismatch: '+path);writes.set(dest,source.replace(from,to));}
const additions=['lib/google-oauth.mjs','lib/google-oauth-client.js','app/account/google-entry.js','app/auth/google/callback/page.js','app/auth/google/callback/layout.js','scripts/google-oauth.test.mjs'];
for(const path of additions){const dest=resolve(root,path);try{await lstat(dest);throw Error('Refusing to overwrite '+path)}catch(e){if(e.code!=='ENOENT')throw e;}writes.set(dest,await readFile(resolve(here,'patches/google-oauth',path),'utf8'));}
console.log('216 original files verified; '+writes.size+' planned file changes.');
if(mode==='--apply'){for(const [path,body] of writes){await mkdir(dirname(path),{recursive:true});await writeFile(path,body,{flag:additions.some(p=>resolve(root,p)===path)?'wx':'w'});}console.log('Patch applied to isolated workspace. Review, test and build before committing or deploying.');}
