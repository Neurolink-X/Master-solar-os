import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files={'commercial.webp':'3aeec2d593abd05816cfc4d38e45f4c074d1540f','installation.webp':'14c79c552b800b967820e3cac54fe523c3fdff43','residential.webp':'f557ff32f6d40852e2a3692c43da97971980dcba'};
for(const [name,expected] of Object.entries(files)){
const data=await readFile(new URL('../public/images/'+name,import.meta.url));
if(data.length<30||data.length>330000||data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WEBP'||data.readUInt32LE(4)!==data.length-8)throw Error('Invalid WebP: '+name);
let p=12,frames=0;
while(p+8<=data.length){const type=data.toString('ascii',p,p+4),n=data.readUInt32LE(p+4);if(type==='ANIM'||type==='ANMF')throw Error('Animated image: '+name);if(p+8+n>data.length)throw Error('Truncated image: '+name);if(type==='VP8 '||type==='VP8L')frames++;if(type==='VP8X'&&n===10&&(data[p+8]&2))throw Error('Animation flag: '+name);p+=8+n+(n%2);}
if(p!==data.length||frames!==1)throw Error('Invalid static image structure: '+name);
if(createHash('sha1').update(data).digest('hex')!==expected)throw Error('Asset checksum changed; review the new image and update its expected checksum intentionally: '+name);
console.log('LOCAL_IMAGE_VERIFIED '+name+' '+data.length+' bytes');
}