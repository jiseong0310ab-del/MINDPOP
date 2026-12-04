// Optional single-file art handoff for phone-only maintainers. No external API.
import fs from 'node:fs';
import path from 'node:path';
const MAX_FILE=2*1024*1024, MAX_TOTAL=24*1024*1024;
export function readArtBundle(root, tests) {
  const file=path.join(root,'art-bundle.json');
  const output=new Map();
  if(!fs.existsSync(file))return output;
  if(fs.statSync(file).size>MAX_TOTAL*2)throw Error('Art bundle exceeds size limit');
  const bundle=JSON.parse(fs.readFileSync(file,'utf8'));
  if(bundle.version!==1||!bundle.files||Array.isArray(bundle.files)||typeof bundle.files!=='object')throw Error('Invalid art bundle');
  const allowed=new Set(tests.flatMap(t=>['cover',...t.results.map(r=>r.id)].map(id=>t.id+'/'+id+'.webp')));
  let total=0;
  for(const [name,b64] of Object.entries(bundle.files)){
    if(!allowed.has(name))throw Error('Unknown art bundle path: '+name);
    if(typeof b64!=='string'||b64.length>MAX_FILE*2||!(/^[A-Za-z0-9+/]+={0,2}$/.test(b64))||b64.length%4)throw Error('Invalid base64: '+name);
    const bytes=Buffer.from(b64,'base64');total+=bytes.length;
    if(bytes.toString('base64')!==b64||bytes.length>MAX_FILE||bytes.length<16||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw Error('Invalid WebP: '+name);
    if(total>MAX_TOTAL)throw Error('Art bundle exceeds decoded size limit');
    output.set(name,bytes);
  }
  return output;
}

/** Bundle entries that also exist under static/art in any raster format. The build copies
 * static files first and the bundle over them, so a static copy would be silently ignored. */
export function duplicateArtSources(root, artFiles) {
  const dupes=[];
  for(const name of artFiles.keys()){
    const base=name.replace(/\.webp$/,'');
    for(const ext of ['webp','png','jpg','jpeg']){
      const rel=path.join('static','art',base+'.'+ext);
      if(fs.existsSync(path.join(root,rel)))dupes.push(rel.split(path.sep).join('/'));
    }
  }
  return dupes;
}
