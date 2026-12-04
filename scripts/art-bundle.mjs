// Optional single-file and incremental art handoffs for phone-only maintainers. No external API.
import fs from 'node:fs';
import path from 'node:path';
const MAX_FILE=2*1024*1024, MAX_TOTAL=24*1024*1024;
export function readArtBundle(root, tests) {
  const output=new Map();
  const allowed=new Set(tests.flatMap(t=>['cover',...t.results.map(r=>r.id)].map(id=>t.id+'/'+id+'.webp')));
  const names=fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isFile()&&/^art-bundle(?:-[a-z0-9-]+)?\.json$/.test(e.name)).map(e=>e.name).sort();
  let total=0;
  for(const filename of names){
    const file=path.join(root,filename);
    if(fs.statSync(file).size>MAX_TOTAL*2)throw Error('Art bundle exceeds size limit: '+filename);
    const bundle=JSON.parse(fs.readFileSync(file,'utf8'));
    if(bundle.version!==1||!bundle.files||Array.isArray(bundle.files)||typeof bundle.files!=='object')throw Error('Invalid art bundle: '+filename);
    for(const [name,b64] of Object.entries(bundle.files)){
      if(!allowed.has(name))throw Error('Unknown art bundle path: '+name);
      if(output.has(name))throw Error('Duplicate art bundle path: '+name);
      if(typeof b64!=='string'||b64.length>MAX_FILE*2||!(/^[A-Za-z0-9+/]+={0,2}$/.test(b64))||b64.length%4)throw Error('Invalid base64: '+name);
      const bytes=Buffer.from(b64,'base64');total+=bytes.length;
      if(bytes.toString('base64')!==b64||bytes.length>MAX_FILE||bytes.length<16||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw Error('Invalid WebP: '+name);
      if(total>MAX_TOTAL)throw Error('Art bundle exceeds decoded size limit');
      output.set(name,bytes);
    }
  }
  return output;
}
