export function score(test, answers) {
 if(answers.length!==test.questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=test.questions[i].choices.length)) throw new Error("Incomplete answers");
 if(test.kind==="quiz"){const areas={};let count=0;test.questions.forEach((q,i)=>{const a=areas[q.area]??={correct:0,total:0};a.total++;if(answers[i]===q.correct){count++;a.correct++;}});return {count,areas};}
 const totals=Array(test.types.length).fill(0);test.questions.forEach((q,i)=>totals[q.choices[answers[i]].type]++);
 const top=Math.max(...totals);const tied=totals.map((n,i)=>n===top?i:-1).filter(i=>i>=0);
 // Tie: earliest answer among the tied types (first scenario is the anchor).
 const winner=test.questions.map((q,i)=>q.choices[answers[i]].type).find(i=>tied.includes(i));
 const evidence=test.questions.map((q,i)=>({question:q.prompt,choice:q.choices[answers[i]].label,type:q.choices[answers[i]].type})).filter(x=>x.type===winner).slice(0,2);
 return {winner,totals,evidence};
}
export function validDraft(test,draft){return !!draft&&Array.isArray(draft.answers)&&draft.answers.length<=test.questions.length&&draft.answers.every((a,i)=>Number.isInteger(a)&&a>=0&&a<test.questions[i].choices.length);}
export function shareHash(id,result){return "#shared/"+encodeURIComponent(id)+"/"+encodeURIComponent(String(result));}
export function validShared(test,value){return /^\d+$/.test(value)&&Number(value)>=0&&Number(value)<=(test.kind==="quiz"?test.questions.length:test.types.length-1);}
