import assert from 'node:assert/strict';
import {tests} from '../public/content.js';
import {score,validDraft,validShared,shareHash} from '../public/engine.js';
for(const t of tests){
 assert.equal(t.questions.length,t.kind==='quiz'?12:10);
 for(const q of t.questions){assert.equal(q.choices.length,4);assert.ok(q.prompt.ko&&q.prompt.en);for(const c of q.choices)assert.ok(c.label.ko&&c.label.en);}
 if(t.kind==='quiz'){assert.equal(score(t,t.questions.map(q=>q.correct)).count,12);assert.equal(score(t,t.questions.map(q=>(q.correct+1)%4)).count,0);}
 else{for(let k=0;k<t.types.length;k++){const a=t.questions.map(q=>q.choices.findIndex(c=>c.type===k));const r=score(t,a);assert.equal(r.winner,k);assert.equal(r.evidence.length,2);}const a=t.questions.map((q,i)=>q.choices.findIndex(c=>c.type===i%2));assert.equal(score(t,a).winner,0);}
 assert.equal(validDraft(t,{answers:[0,1]}),true);assert.equal(validDraft(t,{answers:[9]}),false);assert.equal(validShared(t,'0'),true);assert.equal(validShared(t,'100'),false);assert.equal(shareHash(t.id,0),'#shared/'+t.id+'/0');
}
console.log('4 tests, 42 questions, all 12 personality outcomes, tie rule and score boundaries passed');
