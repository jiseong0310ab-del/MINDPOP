import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {readArtBundle, duplicateArtSources} from '../scripts/art-bundle.mjs';
const catalog=[{id:'brain',results:[{id:'master'}]}];
const b64='UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQq+YVvf+BiOh/AAA=';
test('art bundle accepts local WebP for known catalog paths only',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mindpop-art-'));
 try{
  assert.equal(readArtBundle(root,catalog).size,0);
  const save=files=>fs.writeFileSync(path.join(root,'art-bundle.json'),JSON.stringify({version:1,files}));
  save({'brain/cover.webp':b64,'brain/master.webp':b64});
  const art=readArtBundle(root,catalog);assert.equal(art.size,2);assert.equal(art.get('brain/cover.webp').toString('base64'),b64);
  save({'../escape.webp':b64});assert.throws(()=>readArtBundle(root,catalog),/Unknown art bundle path/);
  save({'brain/cover.webp':'AAAA'});assert.throws(()=>readArtBundle(root,catalog),/Invalid WebP/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});test('artwork in both the bundle and static/art is reported',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mindpop-art-'));
 try{
  fs.writeFileSync(path.join(root,'art-bundle.json'),JSON.stringify({version:1,files:{'brain/cover.webp':b64,'brain/master.webp':b64}}));
  const art=readArtBundle(root,catalog);
  assert.deepEqual(duplicateArtSources(root,art),[]);
  fs.mkdirSync(path.join(root,'static/art/brain'),{recursive:true});
  fs.writeFileSync(path.join(root,'static/art/brain/master.png'),'x');
  assert.deepEqual(duplicateArtSources(root,art),['static/art/brain/master.png']);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
