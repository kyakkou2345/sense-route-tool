import {mkdir, readdir, cp, rm} from 'node:fs/promises';
const out='worker-dist';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
for(const entry of await readdir('.',{withFileTypes:true})){
  if(entry.isFile() && /\.(html|css|js|png|ico|svg|webmanifest)$/i.test(entry.name)) await cp(entry.name,out+'/'+entry.name);
  if(entry.isDirectory() && ['assets','fonts','images','img','icons'].includes(entry.name)) await cp(entry.name,out+'/'+entry.name,{recursive:true});
}
