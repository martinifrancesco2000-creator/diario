const C=require('../calcoli.js');const A=eval(require('fs').readFileSync(__dirname+'/../alimenti.js','utf8')+';ALIMENTI');
console.log(A.length,'doppi',A.length-new Set(A.map(a=>a.id)).size,'nomi doppi',A.length-new Set(A.map(a=>a.n)).size);
const alc={'crea405020':10.7,'crea404010':2.8,'crea409000':12.1};
for(const a of A){const e=4*a.p+3.75*a.c+9*a.l+2*a.f+7*(alc[a.id]||0);if([a.k,a.p,a.c,a.l,a.f].some(isNaN)||Math.abs(e-a.k)>Math.max(8,a.k*.06))console.log('CONTROLLA',a.n,a.k,e.toFixed(0))}
for(const a of A)for(const x of [a.n,...a.alias]){const r=C.cercaAlimenti(x,A,{},{},true)[0];if(r?.id!==a.id)console.log('nome ambiguo:',x,'→',r?.n)}
