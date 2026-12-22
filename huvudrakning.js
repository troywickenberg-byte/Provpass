// Provpass – huvudräkningens innehåll: färdighetsträd, uppgifter och genomgångskort.
// Bara data och rena funktioner. Ingen skärm, ingen lagring. Laddas med <script src="huvudrakning.js"> och ger window.HR.
//
// VIKTIGT: ett uppgifts-id får aldrig ändras eller återanvändas, för repetitionerna sparas på det.
// Nya uppgifter får nästa lediga nummer i steget. Tas en uppgift bort lämnas numret tomt.
(function(){
'use strict';
// ---------- Hjälpfunktioner ----------
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const gcd = (a,b) => { while(b){ [a,b]=[b,a%b]; } return a; };
const fmt = x => Number(Number(x).toPrecision(10)).toLocaleString('sv-SE',{maximumFractionDigits:6});
const sup = n => String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const M = '−';
const nice = x => Math.abs(x*10-Math.round(x*10))<1e-9;
const VAL_PRIM = ['Primtal','Sammansatt'];

// Fast uppgift och mall. opt: {exakt, ok, val, lim}, se HR.ratt.
const u = (id,q,a,opt) => ({id, k:'F', q, a, ...opt});
const m = (id,name,gen,opt) => ({id, k:'M', name, gen, ...opt});

// ---------- Mallar som återkommer ----------
const pct = (id, name, ps, stora) => m(id, name, ()=>{ let p,N,r; do { p=pick(ps); N=pick([ri(2,99)*10, ri(2,40)*20, ri(1,20)*40, ...(stora?[ri(11,99)*100]:[])]); r=p*N/100; } while(!nice(r)||r<1); return {q:`${fmt(p)} % av ${fmt(N)}`, a:fmt(r)}; });
const pctOf = (id, p) => pct(id, `${fmt(p)} % av ett tal`, [p], true);
const BASES = [20,25,40,50,60,80,100,120,150,160,200,240,250,300,400,500,800];
const del = ps => { let p,b,a; do { p=pick(ps); b=pick(BASES); a=p*b/100; } while(!Number.isInteger(a)); return [p,b,a]; };
const howMany = (id, name, ps) => m(id, name, ()=>{ const [p,b,a]=del(ps); return {q:`Hur många procent är ${fmt(a)} av ${fmt(b)}?`, a:fmt(p)+' %'}; });
const whole = (id, name, ps) => m(id, name, ()=>{ const [p,b,a]=del(ps); return {q:`${fmt(a)} är ${fmt(p)} % av vilket tal?`, a:fmt(b)}; });
// Överslag: v är det exakta värdet, svaret godkänns inom ± tol.
const est = (id, name, gen) => m(id, name+' (ca, ±5 %)', ()=>{ const [q,v]=gen(); return {q:'ca '+q, a:fmt(Math.round(v)), v, tol:0.05}; });

// ---------- Trädet ----------
// Steg: [id, namn, [Lätt, Bra] i sekunder, [förkunskaper i andra färdigheter], uppgifter].
// Steget före i samma färdighet är alltid också en förkunskap (HR.krav lägger till det).
const SKILLS = [
 {id:'T', name:'Multiplikationstabellen', steps:[
  ['T1', '×3 och ×4', [2,4], [], [
   u('T1-1','3 · 4','12'), u('T1-2','3 · 6','18'), u('T1-3','3 · 7','21'), u('T1-4','3 · 8','24'),
   u('T1-5','3 · 9','27'), u('T1-6','4 · 6','24'),
  ]],
  ['T2', '×4, ×9 och ×12', [2,4], [], [
   u('T2-1','4 · 7','28'), u('T2-2','4 · 8','32'), u('T2-3','4 · 9','36'), u('T2-4','6 · 9','54'),
   u('T2-5','3 · 12','36'), u('T2-6','4 · 12','48'),
  ]],
  ['T3', 'De tre svåra, åt båda hållen', [2,4], [], [
   u('T3-1','6 · 7','42'), u('T3-2','7 · 6','42'), u('T3-3','6 · 8','48'), u('T3-4','8 · 6','48'),
   u('T3-5','7 · 8','56'), u('T3-6','8 · 7','56'),
  ]],
  ['T4', 'Svårare ×9 och ×12', [2,4], [], [
   u('T4-1','7 · 9','63'), u('T4-2','8 · 9','72'), u('T4-3','6 · 12','72'), u('T4-4','7 · 12','84'),
   u('T4-5','8 · 12','96'), u('T4-6','9 · 12','108'),
  ]],
 ]},
 {id:'K', name:'Kvadrater och rötter', steps:[
  ['K1', '3² – 10²', [2,4], [], [
   u('K1-1','3²','9'), u('K1-2','4²','16'), u('K1-3','5²','25'), u('K1-4','6²','36'),
   u('K1-5','7²','49'), u('K1-6','8²','64'), u('K1-7','9²','81'), u('K1-8','10²','100'),
  ]],
  ['K2', '11² – 15²', [2.5,5], [], [
   u('K2-1','11²','121'), u('K2-2','12²','144'), u('K2-3','13²','169'), u('K2-4','14²','196'),
   u('K2-5','15²','225'),
  ]],
  ['K3', '16² – 20² och 25²', [2.5,5], [], [
   u('K3-1','16²','256'), u('K3-2','17²','289'), u('K3-3','18²','324'), u('K3-4','19²','361'),
   u('K3-5','20²','400'), u('K3-6','25²','625'),
  ]],
  ['K4', '√9 – √100', [2,4], [], [
   u('K4-1','√9','3'), u('K4-2','√16','4'), u('K4-3','√25','5'), u('K4-4','√36','6'),
   u('K4-5','√49','7'), u('K4-6','√64','8'), u('K4-7','√81','9'), u('K4-8','√100','10'),
  ]],
  ['K5', '√121 – √400 och √625', [2.5,5], ['K3','K4'], [
   u('K5-1','√121','11'), u('K5-2','√144','12'), u('K5-3','√169','13'), u('K5-4','√196','14'),
   u('K5-5','√225','15'), u('K5-6','√256','16'), u('K5-7','√289','17'), u('K5-8','√324','18'),
   u('K5-9','√361','19'), u('K5-10','√400','20'), u('K5-11','√625','25'),
  ]],
  ['K6', '√2, √3 och √5 ungefär', [3,6], [], [
   u('K6-1','√2 ≈ ?','1,41'), u('K6-2','√3 ≈ ?','1,73'), u('K6-3','√5 ≈ ?','2,24'), u('K6-4','1,41 ≈ √?','√2',{ok:['2']}),
   u('K6-5','1,73 ≈ √?','√3',{ok:['3']}), u('K6-6','2,24 ≈ √?','√5',{ok:['5']}),
  ]],
  ['K7', 'Rötter med tal', [4,8], ['K5','K6'], [
   u('K7-1','√8 enklare','2√2',{exakt:true}), u('K7-2','√12 enklare','2√3',{exakt:true}), u('K7-3','√18 enklare','3√2',{exakt:true}), u('K7-4','√50 ≈ ?','7,07'),
   u('K7-5','√27 enklare','3√3',{exakt:true}), u('K7-6','√32 enklare','4√2',{exakt:true}), u('K7-7','3√2 = √?','√18',{ok:['18']}), u('K7-8','2√5 = √?','√20',{ok:['20']}),
  ]],
 ]},
 {id:'P', name:'Potenser', steps:[
  ['P1', '2³ – 2¹⁰', [2,4], [], [
   u('P1-1','2³','8'), u('P1-2','2⁴','16'), u('P1-3','2⁵','32'), u('P1-4','2⁶','64'),
   u('P1-5','2⁷','128'), u('P1-6','2⁸','256'), u('P1-7','2⁹','512'), u('P1-8','2¹⁰','1024'),
  ]],
  ['P2', 'Tvåpotenser baklänges', [2,4], [], [
   u('P2-1','2 upphöjt till vad är 32?','5'), u('P2-2','2 upphöjt till vad är 64?','6'), u('P2-3','2 upphöjt till vad är 128?','7'), u('P2-4','2 upphöjt till vad är 256?','8'),
   u('P2-5','2 upphöjt till vad är 512?','9'), u('P2-6','2 upphöjt till vad är 1\u00a0024?','10'),
  ]],
  ['P3', 'Kuber', [2.5,5], ['K1'], [
   u('P3-1','3³','27'), u('P3-2','4³','64'), u('P3-3','5³','125'), u('P3-4','6³','216'),
   u('P3-5','10³','1\u00a0000'),
  ]],
  ['P4', 'Potenslagar med tal', [4,8], [], [
   u('P4-1','2³ · 2⁴','2⁷ = 128'), u('P4-2','3⁵ / 3³','3² = 9'), u('P4-3','(2³)²','2⁶ = 64'), u('P4-4','5⁰','1'),
   u('P4-5','2⁵ · 2⁻²','2³ = 8'), u('P4-6','10³ · 10⁻⁵','10⁻² = 0,01'),
  ]],
  ['P5', 'Negativa exponenter', [4,8], ['B1'], [
   u('P5-1','2⁻³','1/8'), u('P5-2','10⁻²','0,01'), u('P5-3','3⁻²','1/9'), u('P5-4','(1/2)⁻²','4'),
   u('P5-5','5⁻¹','1/5 = 0,2'), u('P5-6','(2/3)⁻¹','3/2'),
  ]],
  ['P6', 'Rationella exponenter', [4,8], ['K4','P3'], [
   u('P6-1','4^(1/2)','2'), u('P6-2','8^(1/3)','2'), u('P6-3','27^(2/3)','9'), u('P6-4','9^(−1/2)','1/3'),
   m('P6-m1','Bråkpotens a^(p/q)', ()=>{ const [b,k]=pick([[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[2,5]]);
     const a=b**k, p=pick(k===2?(b<=5?[1,3]:[1]):k===3&&b<=4?[1,2]:[1]), neg=Math.random()<.35, v=b**p;
     return {q:`${a}^(${neg?M:''}${p}/${k})`, a:neg?`1/${v}`:String(v)}; }),
  ]],
  ['P7', 'Minustecken', [4,8], [], [
   u('P7-1','(−2)³','−8'), u('P7-2','(−2)⁴','16'), u('P7-3','−2⁴','−16'), u('P7-4','(−8)^(1/3)','−2'),
   m('P7-m1','Negativ bas', ()=>{ const b=pick([2,3,4,5]), n=pick([2,3,4]), kd=pick(['par','bar','root']);
     if(kd==='root'){ const c=pick([2,3]); return {q:`(${M}${c**3})^(1/3)`, a:`${M}${c}`}; }
     const v = kd==='par' ? (-b)**n : -(b**n);
     return {q: kd==='par'?`(${M}${b})${sup(n)}`:`${M}${b}${sup(n)}`, a: v<0?M+Math.abs(v):String(v)}; }),
  ]],
  ['P8', 'Potenslagar med bokstäver', [4,8], [], [
   u('P8-1','a³ · a⁵','a⁸'), u('P8-2','a⁷ / a²','a⁵'), u('P8-3','(a³)⁴','a¹²'), u('P8-4','a⁻² · a⁵','a³'),
   u('P8-5','1/a³ som potens','a⁻³',{exakt:true}), u('P8-6','√a som potens','a^(1/2)',{exakt:true, ok:['a^0,5']}),
   m('P8-m1','Förenkla aᵐ · aⁿ / aᵏ', ()=>{ const v=pick(['x','a','b','t']), e=ri(2,9), n=ri(-4,7), k=ri(1,6), r=e+n-k;
     return {q:`${v}${sup(e)} · ${v}${sup(n)} / ${v}${sup(k)}`, a:`${v}${sup(r)}`+(r===0?' = 1':r===1?` = ${v}`:'')}; }),
  ]],
 ]},
 {id:'PR', name:'Primtal', steps:[
  ['PR1', 'Primtal upp till 30', [2,4], ['T1'], [
   u('PR1-1','2','Primtal',{val:VAL_PRIM}), u('PR1-2','3','Primtal',{val:VAL_PRIM}), u('PR1-3','5','Primtal',{val:VAL_PRIM}), u('PR1-4','7','Primtal',{val:VAL_PRIM}),
   u('PR1-5','11','Primtal',{val:VAL_PRIM}), u('PR1-6','13','Primtal',{val:VAL_PRIM}), u('PR1-7','17','Primtal',{val:VAL_PRIM}), u('PR1-8','19','Primtal',{val:VAL_PRIM}),
   u('PR1-9','23','Primtal',{val:VAL_PRIM}), u('PR1-10','29','Primtal',{val:VAL_PRIM}), u('PR1-11','9','Sammansatt (3 · 3)',{val:VAL_PRIM}), u('PR1-12','15','Sammansatt (3 · 5)',{val:VAL_PRIM}),
   u('PR1-13','21','Sammansatt (3 · 7)',{val:VAL_PRIM}), u('PR1-14','25','Sammansatt (5 · 5)',{val:VAL_PRIM}), u('PR1-15','27','Sammansatt (3 · 3 · 3)',{val:VAL_PRIM}),
  ]],
  ['PR2', 'Primtal 31 – 60', [2,4], ['T3'], [
   u('PR2-1','31','Primtal',{val:VAL_PRIM}), u('PR2-2','37','Primtal',{val:VAL_PRIM}), u('PR2-3','41','Primtal',{val:VAL_PRIM}), u('PR2-4','43','Primtal',{val:VAL_PRIM}),
   u('PR2-5','47','Primtal',{val:VAL_PRIM}), u('PR2-6','53','Primtal',{val:VAL_PRIM}), u('PR2-7','59','Primtal',{val:VAL_PRIM}), u('PR2-8','33','Sammansatt (3 · 11)',{val:VAL_PRIM}),
   u('PR2-9','35','Sammansatt (5 · 7)',{val:VAL_PRIM}), u('PR2-10','39','Sammansatt (3 · 13)',{val:VAL_PRIM}), u('PR2-11','49','Sammansatt (7 · 7)',{val:VAL_PRIM}), u('PR2-12','51','Sammansatt (3 · 17)',{val:VAL_PRIM}),
   u('PR2-13','55','Sammansatt (5 · 11)',{val:VAL_PRIM}), u('PR2-14','57','Sammansatt (3 · 19)',{val:VAL_PRIM}), u('PR2-15','32','Sammansatt (2 · 2 · 2 · 2 · 2)',{val:VAL_PRIM}),
  ]],
  ['PR3', 'Primtal 61 – 100', [2,4], ['T4'], [
   u('PR3-1','61','Primtal',{val:VAL_PRIM}), u('PR3-2','67','Primtal',{val:VAL_PRIM}), u('PR3-3','71','Primtal',{val:VAL_PRIM}), u('PR3-4','73','Primtal',{val:VAL_PRIM}),
   u('PR3-5','79','Primtal',{val:VAL_PRIM}), u('PR3-6','83','Primtal',{val:VAL_PRIM}), u('PR3-7','89','Primtal',{val:VAL_PRIM}), u('PR3-8','97','Primtal',{val:VAL_PRIM}),
   u('PR3-9','63','Sammansatt (3 · 3 · 7)',{val:VAL_PRIM}), u('PR3-10','69','Sammansatt (3 · 23)',{val:VAL_PRIM}), u('PR3-11','77','Sammansatt (7 · 11)',{val:VAL_PRIM}), u('PR3-12','81','Sammansatt (3 · 3 · 3 · 3)',{val:VAL_PRIM}),
   u('PR3-13','87','Sammansatt (3 · 29)',{val:VAL_PRIM}), u('PR3-14','91','Sammansatt (7 · 13)',{val:VAL_PRIM}), u('PR3-15','93','Sammansatt (3 · 31)',{val:VAL_PRIM}), u('PR3-16','99','Sammansatt (3 · 3 · 11)',{val:VAL_PRIM}),
   u('PR3-17','75','Sammansatt (3 · 5 · 5)',{val:VAL_PRIM}), u('PR3-18','85','Sammansatt (5 · 17)',{val:VAL_PRIM}),
  ]],
 ]},
 {id:'B', name:'Bråk', steps:[
  ['B1', 'Förkorta enkla bråk', [4,8], ['T1'], [
   u('B1-1','Förkorta 12/18','2/3',{exakt:true}), u('B1-2','Förkorta 15/25','3/5',{exakt:true}), u('B1-3','Förkorta 14/21','2/3',{exakt:true}), u('B1-4','Förkorta 16/24','2/3',{exakt:true}),
   u('B1-5','Förkorta 18/24','3/4',{exakt:true}), u('B1-6','Förkorta 21/28','3/4',{exakt:true}),
  ]],
  ['B2', 'Förkorta större bråk', [4,8], ['T4'], [
   u('B2-1','Förkorta 24/36','2/3',{exakt:true}), u('B2-2','Förkorta 27/36','3/4',{exakt:true}), u('B2-3','Förkorta 35/56','5/8',{exakt:true}), u('B2-4','Förkorta 42/56','3/4',{exakt:true}),
   u('B2-5','Förkorta 45/60','3/4',{exakt:true}), u('B2-6','Förkorta 48/64','3/4',{exakt:true}),
   m('B2-m1','Förkorta (slumpat)', ()=>{ let p,q; do { q=ri(2,12); p=ri(1,q-1); } while(gcd(p,q)!==1); const k=ri(2,13); return {q:`Förkorta ${p*k}/${q*k}`, a:`${p}/${q}`}; }, {exakt:true}),
  ]],
  ['B7', 'Dela med decimaltal', [4,8], ['BP5'], [
   u('B7-1','x / 0,5 = ? · x','2'), u('B7-2','x / 0,25 = ? · x','4'), u('B7-3','x / 0,2 = ? · x','5'), u('B7-4','x / 0,125 = ? · x','8'),
   u('B7-5','x / 0,05 = ? · x','20'), u('B7-6','x / 0,04 = ? · x','25'),
  ]],
  ['B8', 'Dela med decimaltal, svårare', [4,8], [], [
   u('B8-1','x / 0,75 = ? · x','4/3'), u('B8-2','x / 1,5 = ? · x','2/3'), u('B8-3','x / (2/3) = ? · x','3/2'), u('B8-4','x / 0,4 = ? · x','5/2'),
   u('B8-5','x / 2,5 = ? · x','2/5'),
   m('B8-m1','Dela med decimaltal', ()=>{ const [d,p,q]=pick([['0,75',3,4],['1,5',3,2],['0,4',2,5],['2,5',5,2],['0,125',1,8],['0,25',1,4]]), j=ri(2,15); return {q:`${fmt(p*j)} / ${d}`, a:fmt(q*j)}; }),
  ]],
 ]},
 {id:'BP', name:'Bråk ↔ decimal ↔ procent', steps:[
  ['BP1', 'Fjärdedelar och femtedelar till procent', [3,6], [], [
   u('BP1-1','1/4 i procent','25 %'), u('BP1-2','3/4 i procent','75 %'), u('BP1-3','1/5 i procent','20 %'), u('BP1-4','2/5 i procent','40 %'),
   u('BP1-5','3/5 i procent','60 %'), u('BP1-6','4/5 i procent','80 %'),
  ]],
  ['BP2', 'Samma från procent till bråk', [3,6], [], [
   u('BP2-1','25 % som bråk','1/4',{exakt:true}), u('BP2-2','75 % som bråk','3/4',{exakt:true}), u('BP2-3','20 % som bråk','1/5',{exakt:true}), u('BP2-4','40 % som bråk','2/5',{exakt:true}),
   u('BP2-5','60 % som bråk','3/5',{exakt:true}), u('BP2-6','80 % som bråk','4/5',{exakt:true}),
  ]],
  ['BP3', 'Tredjedelar och sjättedelar', [3,6], [], [
   u('BP3-1','1/3 i procent','≈ 33,3 %'), u('BP3-2','2/3 i procent','≈ 66,7 %'), u('BP3-3','1/6 i procent','≈ 16,7 %'), u('BP3-4','5/6 i procent','≈ 83,3 %'),
   u('BP3-5','≈ 33,3 % som bråk','1/3',{exakt:true}), u('BP3-6','≈ 66,7 % som bråk','2/3',{exakt:true}), u('BP3-7','≈ 16,7 % som bråk','1/6',{exakt:true}),
  ]],
  ['BP4', 'Åttondelar', [3,6], [], [
   u('BP4-1','1/8 i procent','12,5 %'), u('BP4-2','3/8 i procent','37,5 %'), u('BP4-3','5/8 i procent','62,5 %'), u('BP4-4','7/8 i procent','87,5 %'),
   u('BP4-5','12,5 % som bråk','1/8',{exakt:true}), u('BP4-6','37,5 % som bråk','3/8',{exakt:true}), u('BP4-7','62,5 % som bråk','5/8',{exakt:true}), u('BP4-8','87,5 % som bråk','7/8',{exakt:true}),
  ]],
  ['BP5', 'Bråk ↔ decimaltal', [3,6], [], [
   u('BP5-1','1/8 som decimaltal','0,125',{exakt:true}), u('BP5-2','3/8 som decimaltal','0,375',{exakt:true}), u('BP5-3','0,625 som bråk','5/8',{exakt:true}), u('BP5-4','0,875 som bråk','7/8',{exakt:true}),
   u('BP5-5','3/4 som decimaltal','0,75',{exakt:true}), u('BP5-6','0,4 som bråk','2/5',{exakt:true}), u('BP5-7','0,6 som bråk','3/5',{exakt:true}),
  ]],
  ['BP6', 'Jämna ovanliga', [3,6], [], [
   u('BP6-1','1/16 i procent','6,25 %'), u('BP6-2','1/20 i procent','5 %'), u('BP6-3','1/25 i procent','4 %'), u('BP6-4','1/40 i procent','2,5 %'),
   u('BP6-5','1/50 i procent','2 %'), u('BP6-6','6,25 % som bråk','1/16',{exakt:true}), u('BP6-7','2,5 % som bråk','1/40',{exakt:true}), u('BP6-8','4 % som bråk','1/25',{exakt:true}),
   u('BP6-9','1/16 som decimaltal','0,0625',{exakt:true}),
  ]],
 ]},
 {id:'D', name:'Decimaltal', steps:[
  ['D1', 'Decimaltal · heltal', [4,8], ['BP2','T2'], [
   u('D1-1','0,5 · 18','9'), u('D1-2','0,25 · 12','3'), u('D1-3','0,2 · 35','7'), u('D1-4','0,75 · 8','6'),
   u('D1-5','1,5 · 14','21'), u('D1-6','2,5 · 8','20'),
  ]],
  ['D2', 'Decimaltal · heltal, svårare', [4,8], [], [
   u('D2-1','0,4 · 15','6'), u('D2-2','0,6 · 25','15'), u('D2-3','0,125 · 16','2'), u('D2-4','0,05 · 60','3'),
   u('D2-5','0,04 · 25','1'), u('D2-6','1,2 · 5','6'),
   m('D2-m1','Decimaltal · heltal (slumpat)', ()=>{ const [a,q]=pick([[.5,2],[.25,4],[.2,5],[.75,4],[1.5,2],[2.5,2],[.4,5],[.125,8]]), n=q*ri(2,12); return {q:`${fmt(a)} · ${n}`, a:fmt(a*n)}; }),
  ]],
  ['D3', 'Decimaltal · decimaltal', [4,8], [], [
   u('D3-1','0,5 · 0,5','0,25'), u('D3-2','0,2 · 0,3','0,06'), u('D3-3','0,4 · 0,5','0,2'), u('D3-4','0,6 · 0,5','0,3'),
   u('D3-5','0,1 · 0,1','0,01'), u('D3-6','0,05 · 0,2','0,01'),
   m('D3-m1','0,a · 0,b (slumpat)', ()=>{ const A=ri(1,9), B=ri(1,9); return {q:`${fmt(A/10)} · ${fmt(B/10)}`, a:fmt(A*B/100)}; }),
  ]],
  ['D4', 'Bekanta decimaltal', [4,8], ['BP5'], [
   u('D4-1','0,25 · 0,4','0,1'), u('D4-2','0,75 · 0,4','0,3'), u('D4-3','0,125 · 0,8','0,1'), u('D4-4','1,5²','2,25'),
   u('D4-5','1,2²','1,44'), u('D4-6','1,5 · 0,4','0,6'), u('D4-7','2,5 · 0,4','1'),
  ]],
  ['D5', 'Kvadrater och rötter med decimaltal', [3,6], ['K2'], [
   u('D5-1','0,3²','0,09'), u('D5-2','0,03²','0,0009'), u('D5-3','0,12²','0,0144'), u('D5-4','2,5²','6,25'),
   u('D5-5','√0,09','0,3'), u('D5-6','√1,44','1,2'), u('D5-7','√0,0004','0,02'), u('D5-8','√0,0049','0,07'),
  ]],
 ]},
 {id:'PC', name:'Procent', steps:[
  ['PC1', 'Lätta procent av ett tal', [3,6], ['BP2'], [
   pctOf('PC1-m1',10),
   pctOf('PC1-m2',50),
   pctOf('PC1-m3',25),
   pctOf('PC1-m4',20),
   pctOf('PC1-m5',5),
   pctOf('PC1-m6',1),
  ]],
  ['PC2', 'Svårare procent av ett tal', [4,8], ['BP4'], [
   pctOf('PC2-m1',15),
   pctOf('PC2-m2',75),
   pctOf('PC2-m3',12.5),
   pctOf('PC2-m4',2.5),
   pct('PC2-m5','30, 40 eller 60 % av ett tal',[30,40,60]),
   pctOf('PC2-m6',35),
   pctOf('PC2-m7',150),
  ]],
  ['PC3', 'Hur många procent? (snälla tal)', [4,8], [], [
   howMany('PC3-m1','Hälften och fjärdedelar',[25,50,75]),
   howMany('PC3-m2','Femtedelar',[20,40,60,80]),
   howMany('PC3-m3','Tiondelar',[10,30,70,90]),
   howMany('PC3-m4','Åttondelar',[12.5,37.5,62.5,87.5]),
   howMany('PC3-m5','Små procent',[1,2,4,5]),
  ]],
  ['PC4', 'Det hela från en del (snälla tal)', [4,8], [], [
   whole('PC4-m1','Hälften och fjärdedelar',[25,50,75]),
   whole('PC4-m2','Femtedelar',[20,40,60,80]),
   whole('PC4-m3','Tiondelar',[10,30,70,90]),
   whole('PC4-m4','Åttondelar',[12.5,37.5,62.5,87.5]),
   whole('PC4-m5','Små procent',[1,2,4,5]),
   whole('PC4-m6','Över 100 %',[125,150,200,250]),
  ]],
  ['PC5', 'Förändringsfaktorer', [3,6], ['D1'], [
   u('PC5-1','+20 % som faktor','1,2'), u('PC5-2','−20 % som faktor','0,8'), u('PC5-3','+5 % som faktor','1,05'), u('PC5-4','−15 % som faktor','0,85'),
   u('PC5-5','+150 % som faktor','2,5'), u('PC5-6','−2 % som faktor','0,98'), u('PC5-7','Faktor 1,08 betyder','+8 %'), u('PC5-8','Faktor 0,7 betyder','−30 %'),
   u('PC5-9','Faktor 1,25 betyder','+25 %'), u('PC5-10','Faktor 0,96 betyder','−4 %'),
  ]],
  ['PC6', 'Klassiska förändringar', [3,6], ['D4'], [
   u('PC6-1','+10 % två gånger','+21 %'), u('PC6-2','−10 % två gånger','−19 %'), u('PC6-3','+20 %, sedan −20 %','−4 %'), u('PC6-4','+50 %, sedan −50 %','−25 %'),
   u('PC6-5','Vad tar ut +25 %?','−20 %'), u('PC6-6','Vad tar ut −20 %?','+25 %'), u('PC6-7','Vad tar ut +50 %?','≈ −33,3 %'), u('PC6-8','Fördubbling två gånger','· 4 (+300 %)',{ok:['4','+300 %']}),
  ]],
 ]},
 {id:'G', name:'Geometri', steps:[
  ['G1', 'Vinklar', [2,4], [], [
   u('G1-1','Vinkelsumman i en triangel','180°'), u('G1-2','Vinkelsumman i en fyrhörning','360°'), u('G1-3','Varje vinkel i en liksidig triangel','60°'), u('G1-4','Två sidovinklar tillsammans','180°'),
   m('G1-m1','Tredje vinkeln', ()=>{ let a,b; do { a=ri(2,16)*5; b=ri(2,20)*5; } while(180-a-b<10); return {q:`Triangel: ${a}° och ${b}°. Tredje vinkeln?`, a:`${180-a-b}°`}; }, {lim:[4,8]}),
   m('G1-m2','Fjärde vinkeln', ()=>{ let a,b,c; do { a=ri(10,26)*5; b=ri(10,26)*5; c=ri(10,26)*5; } while(360-a-b-c<30||360-a-b-c>170); return {q:`Fyrhörning: ${a}°, ${b}° och ${c}°. Fjärde vinkeln?`, a:`${360-a-b-c}°`}; }, {lim:[4,8]}),
  ]],
  ['G2', 'Pythagoreiska tripplar', [3,6], ['K3'], [
   u('G2-1','Kateter 3 och 4. Hypotenusan?','5'), u('G2-2','Kateter 5 och 12. Hypotenusan?','13'), u('G2-3','Kateter 8 och 15. Hypotenusan?','17'), u('G2-4','Kateter 6 och 8. Hypotenusan?','10'),
   u('G2-5','Kateter 9 och 12. Hypotenusan?','15'), u('G2-6','Kateter 7 och 24. Hypotenusan?','25'),
  ]],
  ['G3', 'Tripplar baklänges och multiplar', [4,8], [], [
   u('G3-1','Katet ?, katet 4, hypotenusa 5','3'), u('G3-2','Katet 5, katet ?, hypotenusa 13','12'), u('G3-3','Katet ?, katet 15, hypotenusa 17','8'), u('G3-4','Katet ?, katet 24, hypotenusa 25','7'),
   u('G3-5','Kateter 12 och 16. Hypotenusan?','20'), u('G3-6','Kateter 10 och 24. Hypotenusan?','26'), u('G3-7','Kateter 15 och 20. Hypotenusan?','25'), u('G3-8','Kateter 16 och 30. Hypotenusan?','34'),
  ]],
  ['G4', 'Kvadratens diagonal och specialtrianglar', [3,6], ['K7'], [
   u('G4-1','Kvadrat med sidan s. Diagonalen?','s√2'), u('G4-2','Kvadrat med sidan 5. Diagonalen ≈ ?','≈ 7,07'), u('G4-3','Kvadratens diagonal är 6√2. Sidan?','6'), u('G4-4','45-45-90: kateterna är 1. Hypotenusan?','√2'),
   u('G4-5','30-60-90: kortaste sidan är 1. Hypotenusan?','2'), u('G4-6','30-60-90: kortaste sidan är 1. Mellersta sidan?','√3'), u('G4-7','Liksidig triangel med sidan 2. Höjden?','√3'),
  ]],
 ]},
 {id:'E', name:'Enheter', steps:[
  ['E1', 'Volym och längd', [3,6], [], [
   u('E1-1','1 dm³ = ? liter','1 l'), u('E1-2','1 liter = ? cm³','1 000 cm³'), u('E1-3','1 m³ = ? liter','1 000 l'), u('E1-4','1 cm³ = ? ml','1 ml'),
   u('E1-5','1 liter = ? dl','10 dl'), u('E1-6','1 mil = ? km','10 km'),
  ]],
  ['E2', 'Area', [3,6], ['K1'], [
   u('E2-1','1 m² = ? dm²','100 dm²'), u('E2-2','1 dm² = ? cm²','100 cm²'), u('E2-3','1 km² = ? m²','1 000 000 m²'), u('E2-4','1 hektar = ? m²','10 000 m²'),
   u('E2-5','1 cm² = ? mm²','100 mm²'),
  ]],
  ['E3', 'Tid', [4,8], ['BP2'], [
   u('E3-1','0,25 h i minuter','15 min'), u('E3-2','0,75 h i minuter','45 min'), u('E3-3','0,2 h i minuter','12 min'), u('E3-4','1,5 h i minuter','90 min'),
   u('E3-5','20 min i timmar','1/3 h ≈ 0,33 h'), u('E3-6','45 min i timmar','0,75 h'),
   m('E3-m1','Decimaltimmar ↔ minuter', ()=>{ if(Math.random()<.5){ const t=ri(1,19)/10; return {q:`${fmt(t)} h i minuter`, a:`${fmt(t*60)} min`}; } const n=pick([6,12,15,18,24,30,36,42,45,48,54]); return {q:`${n} min i timmar`, a:`${fmt(n/60)} h`}; }),
  ]],
  ['E4', 'Hastighet', [4,8], ['D1'], [
   u('E4-1','36 km/h i m/s','10 m/s'), u('E4-2','72 km/h i m/s','20 m/s'), u('E4-3','90 km/h i m/s','25 m/s'), u('E4-4','54 km/h i m/s','15 m/s'),
   u('E4-5','1 m/s i km/h','3,6 km/h'),
   m('E4-m1','km/h ↔ m/s', ()=>{ const k=ri(1,8); return Math.random()<.5 ? {q:`${18*k} km/h i m/s`, a:`${5*k} m/s`} : {q:`${5*k} m/s i km/h`, a:`${18*k} km/h`}; }),
  ]],
 ]},
 {id:'Ö', name:'Överslag', steps:[
  ['Ö1', 'Överslag med heltal', [4,8], ['T4','D2','PC1'], [
   est('Ö1-m1','4-siffrigt · 1-siffrigt', ()=>{ const a=ri(1100,9899), b=ri(3,9); return [`${fmt(a)} · ${b}`, a*b]; }),
   est('Ö1-m2','Summa av tre tal', ()=>{ const a=ri(1100,9900), b=ri(1100,9900), c=ri(1100,9900); return [`${fmt(a)} + ${fmt(b)} + ${fmt(c)}`, a+b+c]; }),
   est('Ö1-m3','Stort tal / 1-siffrigt', ()=>{ const a=ri(10100,98900), b=ri(3,9); return [`${fmt(a)} / ${b}`, a/b]; }),
  ]],
  ['Ö2', 'Överslag med decimaltal och procent', [4,8], ['PC2','D4'], [
   est('Ö2-m1','0,xx · stort tal', ()=>{ const a=ri(11,99)/100, b=ri(1100,9900); return [`${fmt(a)} · ${fmt(b)}`, a*b]; }),
   est('Ö2-m2','p % av stort tal', ()=>{ const p=ri(11,99)/10, b=ri(11000,99000); return [`${fmt(p)} % av ${fmt(b)}`, p*b/100]; }),
   est('Ö2-m3','Decimaltal · decimaltal', ()=>{ const a=ri(110,990)/10, b=ri(110,990)/10; return [`${fmt(a)} · ${fmt(b)}`, a*b]; }),
  ]],
 ]},
];

// ---------- Genomgångskort ----------
// Ett per steg, visas när steget låses upp. kind "knep" = inget nytt begrepp. Fälten innehåller HTML (<b>, <span class="math">).
const KORT = {
 T1: {
  title:'Multiplikation',
  lead:'Första steget i multiplikationstabellen.',
  what:'Talen som multipliceras kallas <b>faktorer</b> och svaret kallas <b>produkt</b>: <span class="math">faktor · faktor = produkt</span>. I <span class="math">7 · 5 = 35</span> är 7 och 5 faktorer och 35 är produkten. Faktorerna kan byta plats utan att produkten ändras. Tabellen 0–10 är värd att kunna utantill, för den används i nästan all annan räkning.',
  ex:{q:'6 · 4 = ?', steps:['Byt plats på faktorerna om det blir lättare: 6 · 4 = 4 · 6.', '4 · 6 får du genom att dubbla 6 två gånger: 12, sedan 24.'], a:'6 · 4 = <b>24</b>'},
  tip:'×3: dubbla och lägg till talet en gång till. <span class="math">3 · 7 = 14 + 7 = 21</span>.',
  src:{t:'De fyra räknesätten', u:'https://www.matteboken.se/lektioner/skolar-7/tal-och-de-fyra-raknesatten/de-fyra-raknesatten'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 T2: {
  kind:'knep',
  title:'×4, ×9 och ×12',
  tip:'<b>×4:</b> dubbla två gånger. <span class="math">4 · 8</span>: 16, sedan 32.<br><b>×9:</b> gånga med 10 och ta bort talet en gång. <span class="math">6 · 9 = 60 − 6 = 54</span>.<br><b>×12:</b> gånga med 10 och lägg till det dubbla. <span class="math">3 · 12 = 30 + 6 = 36</span>.',
  ex:{q:'12 · 5 = ?', steps:['Dela upp 12 i 10 och 2.', '10 · 5 = 50 och 2 · 5 = 10.', 'Lägg ihop: 50 + 10.'], a:'12 · 5 = <b>60</b>'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 T3: {
  kind:'knep',
  title:'De tre svåra',
  tip:'Det här är tabellens tre svåraste. Lär dem som tre fakta: <span class="math">6 · 7 = 42</span>, <span class="math">6 · 8 = 48</span>, <span class="math">7 · 8 = 56</span>. Minnesknep: <span class="math">56 = 7 · 8</span> är siffrorna 5, 6, 7, 8 i rad. Kommer du inte ihåg: <span class="math">6 · 7</span> är <span class="math">6 · 6 = 36</span> plus 6, och <span class="math">6 · 8</span> är <span class="math">3 · 8 = 24</span> dubblat. Ordningen spelar ingen roll: <span class="math">8 · 7</span> är samma som <span class="math">7 · 8</span>.',
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 T4: {
  kind:'knep',
  title:'Svårare ×9 och ×12',
  tip:'<b>×9:</b> tiotalet är ett mindre än talet, och siffrorna i svaret blir tillsammans 9. <span class="math">7 · 9</span>: tiotalet är 6 och <span class="math">6 + 3 = 9</span>, alltså 63.<br><b>×12:</b> gånga med 10 och lägg till det dubbla. <span class="math">8 · 12 = 80 + 16 = 96</span>.',
  ex:{q:'9 · 9 = ?', steps:['Tiotalet är ett mindre än 9: alltså 8.', 'Siffrorna ska bli 9 tillsammans: 8 + 1 = 9, så entalet är 1.', 'Kontroll: 90 − 9 = 81.'], a:'9 · 9 = <b>81</b>'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 K1: {
  title:'Kvadrater',
  lead:'Första steget i kvadrater och rötter.',
  what:'Att <b>kvadrera</b> ett tal är att multiplicera det med sig självt. Det skrivs som en potens med exponenten 2: <span class="math">7 · 7 = 7²</span>, som läses "sju upphöjt till två" eller "sju i kvadrat". Namnet kommer från figuren: en kvadrat med sidan 7 har arean <span class="math">7 · 7 = 49</span>.',
  ex:{q:'3² + 4² = ?', steps:['Kvadrera varje tal för sig: 3² = 3 · 3 = 9 och 4² = 4 · 4 = 16.', 'Lägg ihop: 9 + 16.'], a:'3² + 4² = <b>25</b>'},
  tip:'Kvadrattalen 1, 4, 9, 16, 25, 36, 49, 64, 81, 100 växer med udda tal: +3, +5, +7, +9 … Glömmer du <span class="math">8²</span>, ta <span class="math">7² = 49</span> och lägg till <span class="math">7 + 8 = 15</span>: 64.',
  trap:'<span class="math">6²</span> är inte <span class="math">6 · 2 = 12</span>. <span class="math">6² = 6 · 6 = 36</span>.',
  src:{t:'Potenser', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/tal-och-rakning/potenser'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 K2: {
  kind:'knep',
  title:'Tonårstalen i kvadrat',
  tip:'För tal mellan 10 och 20: lägg entalet till talet, gånga med 10 och lägg till entalet i kvadrat. <span class="math">13² = (13 + 3) · 10 + 3² = 160 + 9 = 169</span>. Knepet fungerar eftersom <span class="math">(10 + a)² = 100 + 20a + a²</span>. <span class="math">12² = 144</span> kan du redan från tabellen.',
  ex:{q:'16² = ?', steps:['Lägg entalet till talet: 16 + 6 = 22.', 'Gånga med 10: 220.', 'Lägg till entalet i kvadrat: 6² = 36, och 220 + 36.'], a:'16² = <b>256</b>'},
  goal:'Målet är under 5 sekunder per uppgift.',
 },
 K3: {
  kind:'knep',
  title:'Nära 20 och slutar på 5',
  tip:'Ankaret är <span class="math">20² = 400</span>. Nära ett runt tal: gånga grannarna och lägg till 1, till exempel <span class="math">21² = 20 · 22 + 1 = 441</span>. Slutar talet på 5: gånga tiotalssiffran med nästa heltal och sätt 25 efter.',
  ex:{q:'35² = ?', steps:['Tiotalssiffran är 3. Gånga med nästa heltal: 3 · 4 = 12.', 'Sätt 25 efter: 12 och 25.'], a:'35² = <b>1225</b>'},
  goal:'Målet är under 5 sekunder per uppgift.',
 },
 K4: {
  title:'Kvadratrot',
  lead:'Nu går du baklänges från kvadraterna.',
  what:'<b>Kvadratroten</b> ur ett tal är det tal som gånger sig självt blir talet. <span class="math">√49 = 7</span>, eftersom <span class="math">7 · 7 = 49</span>. Kvadratrot är alltså motsatsen till kvadrat: kvadrera 7 så får du 49, ta roten ur 49 så är du tillbaka på 7. Roten är aldrig negativ, så <span class="math">√49</span> är 7, inte −7.',
  ex:{q:'√36 + √64 = ?', steps:['Vilket tal gånger sig självt blir 36? 6.', 'Vilket tal gånger sig självt blir 64? 8.', 'Lägg ihop: 6 + 8.'], a:'√36 + √64 = <b>14</b>'},
  tip:'Läs kvadrattabellen baklänges. Kan du <span class="math">9² = 81</span> så kan du också <span class="math">√81 = 9</span>.',
  trap:'Roten ur en summa är inte summan av rötterna. <span class="math">√(36 + 64) = √100 = 10</span>, inte 14.',
  src:{t:'Kvadratrötter', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/potenser-och-kvadratrotter/kvadratrotter'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 K5: {
  kind:'knep',
  title:'Ringa in roten',
  tip:'Ringa först in roten mellan två kvadrater du kan: <span class="math">10² = 100</span>, <span class="math">15² = 225</span>, <span class="math">20² = 400</span>, <span class="math">25² = 625</span>. Titta sedan på sista siffran. Slutar talet på 1 slutar roten på 1 eller 9, på 4 → 2 eller 8, på 9 → 3 eller 7, på 6 → 4 eller 6, på 5 → 5 och på 0 → 0.',
  ex:{q:'√529 = ?', steps:['529 ligger mellan 20² = 400 och 25² = 625, så roten är 21, 22, 23 eller 24.', '529 slutar på 9, så roten slutar på 3 eller 7. Bara 23 passar.', 'Kontroll: 23² = 20 · 26 + 9 = 529.'], a:'√529 = <b>23</b>'},
  goal:'Målet är under 5 sekunder per uppgift.',
 },
 K6: {
  title:'Rötter som inte går jämnt ut',
  lead:'De flesta tal är inga kvadrattal.',
  what:'Inget heltal gånger sig självt blir 2. Därför ligger <span class="math">√2</span> mellan 1 och 2, och blir ett decimaltal som aldrig tar slut: 1,4142… Man använder då ett <b>närmevärde</b>, oftast med två decimaler. Tecknet ≈ betyder "ungefär lika med". De tre som är värda att kunna: <span class="math">√2 ≈ 1,41</span>, <span class="math">√3 ≈ 1,73</span> och <span class="math">√5 ≈ 2,24</span>.',
  ex:{q:'Varför är √2 ≈ 1,41?', steps:['1² = 1 och 2² = 4, så √2 ligger mellan 1 och 2, närmare 1.', 'Pröva 1,4: 1,4 · 1,4 = 1,96. Lite för litet.', 'Pröva 1,41: 1,41 · 1,41 = 1,9881. Nästan exakt 2.'], a:'√2 ≈ <b>1,41</b>'},
  tip:'Kolla ett närmevärde genom att kvadrera det: <span class="math">1,73 · 1,73 ≈ 3</span>. <span class="math">√5 ≈ 2,24</span> ligger strax över 2, eftersom 5 ligger strax över <span class="math">4 = 2²</span>.',
  trap:'Roten är inte hälften av talet. <span class="math">√5</span> är inte 2,5, för <span class="math">2,5² = 6,25</span>.',
  src:{t:'Kvadratrötter', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/potenser-och-kvadratrotter/kvadratrotter'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 K7: {
  title:'Förenkla rötter',
  lead:'Sista steget i kvadrater och rötter.',
  what:'Två rötter som multipliceras kan slås ihop under samma rottecken: <span class="math">√a · √b = √(a · b)</span>, till exempel <span class="math">√2 · √8 = √16 = 4</span>. Läser du regeln baklänges kan du dela upp en rot. Leta efter en faktor som är ett kvadrattal (4, 9, 16, 25 …) och ta ut den: <span class="math">√8 = √(4 · 2) = √4 · √2 = 2√2</span>. <span class="math">2√2</span> betyder <span class="math">2 · √2</span>.',
  ex:{q:'Skriv √45 enklare.', steps:['Hitta ett kvadrattal som delar 45: 45 = 9 · 5.', 'Dela upp roten: √45 = √9 · √5.', '√9 = 3.'], a:'√45 = <b>3√5</b>'},
  tip:'Baklänges: kvadrera talet framför roten och flytta in det. <span class="math">5√2 = √(25 · 2) = √50</span>.',
  trap:'Gångar du ett avrundat närmevärde växer felet. <span class="math">5 · 1,41 = 7,05</span>, men <span class="math">√50 ≈ 7,07</span>. Använd <span class="math">√2 ≈ 1,414</span> när du gångar med ett större tal.',
  src:{t:'Räkna med kvadratrötter', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/potenser-och-kvadratrotter/rakna-med-kvadratrotter'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 P1: {
  title:'Potenser',
  lead:'Första steget i potenser.',
  what:'En potens är ett kort sätt att skriva samma tal multiplicerat med sig självt flera gånger. <span class="math">2 · 2 · 2</span> skrivs <span class="math">2³</span> och läses "två upphöjt till tre". Talet som multipliceras kallas <b>basen</b> (2). <b>Exponenten</b> (3) säger hur många gånger basen är med.',
  ex:{q:'2⁵ = ?', steps:['Skriv ut potensen: 2 · 2 · 2 · 2 · 2.', 'Räkna från vänster: 4, 8, 16, 32.'], a:'2⁵ = <b>32</b>'},
  tip:'Varje ny tvåpotens är dubbla den förra. Kom ihåg ankaret <span class="math">2¹⁰ = 1024</span>, ungefär 1000.',
  trap:'<span class="math">2³</span> är inte <span class="math">2 · 3</span>. <span class="math">2³ = 2 · 2 · 2 = 8</span>, inte 6.',
  src:{t:'Potenser', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/tal-och-rakning/potenser'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 P2: {
  kind:'knep',
  title:'Tvåpotenser baklänges',
  tip:'Räkna hur många gånger du kan halvera talet innan du kommer till 1. Antalet halveringar är exponenten. Ännu snabbare: utgå från ankarna <span class="math">2⁵ = 32</span> och <span class="math">2¹⁰ = 1024</span> och räkna några dubbleringar upp eller ner.',
  ex:{q:'2 upphöjt till vad är 2048?', steps:['Ankaret: 2¹⁰ = 1024.', '2048 är 1024 dubblat en gång, så exponenten blir ett steg större.'], a:'2048 = 2¹¹, svaret är <b>11</b>'},
  goal:'Målet är att kunna svaret utan att räkna: under 4 sekunder.',
 },
 P3: {
  title:'Kuber',
  lead:'Tredje steget i potenser. Bygger på kvadraterna.',
  what:'Ett tal upphöjt till tre kallas talets <b>kub</b>: <span class="math">n³ = n · n · n</span>. Basen är med tre gånger som faktor. Namnet kommer från kuben: en kub med sidan 4 cm har volymen <span class="math">4³ = 64 cm³</span>.',
  ex:{q:'7³ = ?', steps:['Börja med kvadraten: 7 · 7 = 49.', 'Gånga en gång till: 49 · 7 = 350 − 7 = 343.'], a:'7³ = <b>343</b>'},
  tip:'Lär dig de första kuberna utantill: <span class="math">1, 8, 27, 64, 125, 216</span>, och <span class="math">10³ = 1000</span>. Annars: ta kvadraten först och gånga med talet en gång till.',
  trap:'<span class="math">4³</span> är inte <span class="math">4 · 3 = 12</span> och inte <span class="math">4² = 16</span>. <span class="math">4³ = 4 · 4 · 4 = 64</span>.',
  src:{t:'Potenser', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/tal-och-rakning/potenser'},
  goal:'Målet är att kunna svaret utan att räkna: under 5 sekunder.',
 },
 P4: {
  title:'Potenslagar',
  lead:'Fjärde steget i potenser.',
  what:'När potenserna har <b>samma bas</b> räknar du med exponenterna i stället för med de stora talen. Multiplikation: lägg ihop exponenterna, <span class="math">aˣ · aʸ = aˣ⁺ʸ</span>. Division: dra ifrån, <span class="math">aˣ / aʸ = aˣ⁻ʸ</span>. Potens av en potens: gånga, <span class="math">(aˣ)ʸ = aˣ·ʸ</span>. Och <span class="math">a⁰ = 1</span>, eftersom till exempel <span class="math">5³ / 5³ = 5⁰</span> och ett tal delat med sig självt är 1.',
  ex:{q:'2⁴ · 2⁶ / 2⁷ = ?', steps:['Samma bas, så räkna med exponenterna.', 'Multiplikation: 4 + 6 = 10, alltså 2¹⁰.', 'Division: 10 − 7 = 3, alltså 2³.', '2³ = 8.'], a:'2⁴ · 2⁶ / 2⁷ = <b>8</b>'},
  tip:'Tänk på varför lagen gäller: <span class="math">2³ · 2² = (2 · 2 · 2) · (2 · 2)</span>, alltså fem tvåor. Då behöver du inte plugga in reglerna.',
  trap:'Basen ändras aldrig: <span class="math">3² · 3⁴ = 3⁶</span>, inte <span class="math">9⁶</span>. Och <span class="math">(2³)² = 2⁶</span>, inte <span class="math">2⁵</span>: vid potens av potens gångar du exponenterna.',
  src:{t:'Potenser (Matte 1)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/potenser'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 P5: {
  title:'Negativa exponenter',
  lead:'Femte steget i potenser. Bygger på bråk.',
  what:'En negativ exponent betyder <b>ett delat med</b> potensen: <span class="math">a⁻ⁿ = 1/aⁿ</span>. Det följer av divisionslagen: <span class="math">4² / 4⁴ = 4²⁻⁴ = 4⁻²</span>, och samtidigt är <span class="math">4² / 4⁴ = 16/256 = 1/16 = 1/4²</span>.',
  ex:{q:'(1/3)⁻² = ?', steps:['Minus i exponenten vänder på bråket: (1/3)⁻² = 3².', 'Räkna potensen: 3² = 9.'], a:'(1/3)⁻² = <b>9</b>'},
  tip:'<span class="math">10⁻ⁿ</span> är en etta på n:te decimalen: <span class="math">10⁻³ = 0,001</span>. Och exponenten −1 vänder bara på talet: <span class="math">(3/4)⁻¹ = 4/3</span>.',
  trap:'En negativ exponent ger inte ett negativt tal. <span class="math">4⁻²</span> är <span class="math">1/16</span>, inte <span class="math">−16</span> och inte <span class="math">−8</span>.',
  src:{t:'Potenser (Matte 1)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/potenser'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 P6: {
  title:'Rationella exponenter',
  lead:'Sjätte steget i potenser. Bygger på kvadratrötter och kuber.',
  what:'Ett bråk i exponenten betyder en <b>rot</b>. <span class="math">a^(1/2) = √a</span>, eftersom <span class="math">(a^(1/2))² = a¹ = a</span>. På samma sätt är <span class="math">a^(1/3)</span> talet som gånger sig självt tre gånger blir a: <span class="math">8^(1/3) = 2</span>, eftersom <span class="math">2³ = 8</span>. I <span class="math">a^(p/q)</span> säger nämnaren q vilken rot du tar, och täljaren p vilken potens du sedan upphöjer till.',
  ex:{q:'4^(3/2) = ?', steps:['Nämnaren 2: ta kvadratroten först. √4 = 2.', 'Täljaren 3: upphöj till tre. 2³ = 8.'], a:'4^(3/2) = <b>8</b>'},
  tip:'Ta alltid roten först och upphöj sedan. Då håller sig talen små. Är exponenten negativ, räkna som vanligt och vänd på svaret: <span class="math">4^(−1/2) = 1/2</span>.',
  trap:'Bråket i exponenten är ingen division av basen. <span class="math">9^(1/2)</span> är <span class="math">√9 = 3</span>, inte <span class="math">9/2 = 4,5</span>.',
  src:{t:'Kvadratrötter och andra rötter', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/kvadratrotter-och-andra-rotter'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 P7: {
  title:'Minustecken och potenser',
  lead:'Sjunde steget i potenser.',
  what:'Det är parentesen som avgör om minustecknet hör till basen. I <span class="math">(−3)²</span> är basen −3, så <span class="math">(−3)² = (−3) · (−3) = 9</span>. I <span class="math">−3²</span> är basen bara 3, för potenser räknas före minustecknet. Då är <span class="math">−3² = −(3 · 3) = −9</span>.',
  ex:{q:'(−3)³ = ?', steps:['Parentes, så basen är −3: (−3) · (−3) · (−3).', '(−3) · (−3) = 9, och 9 · (−3) = −27.'], a:'(−3)³ = <b>−27</b>'},
  tip:'Negativ bas inom parentes: jämn exponent ger positivt svar, udda exponent ger negativt. Räkna alltså bara siffrorna och sätt tecknet sist.',
  trap:'<span class="math">−2⁴</span> är inte 16. Utan parentes upphöjs bara tvåan, och minustecknet läggs på efteråt: <span class="math">−2⁴ = −16</span>.',
  src:{t:'Potenser (Matte 1), om räkneordningen', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/potenser'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 P8: {
  title:'Potenslagar med bokstäver',
  lead:'Åttonde steget i potenser.',
  what:'Potenslagarna gäller för alla baser, också för en <b>variabel</b> som x eller a. Du kan inte räkna ut något tal, så svaret blir en potens: lägg ihop exponenterna vid multiplikation, dra ifrån vid division och gånga vid potens av potens. Bråk och rötter kan också skrivas som potenser: <span class="math">1/x² = x⁻²</span> och <span class="math">√x = x^(1/2)</span>.',
  ex:{q:'Förenkla x⁴ · x⁻¹ / x²', steps:['Samma bas, så räkna bara med exponenterna.', 'Multiplikation: 4 + (−1) = 3.', 'Division: 3 − 2 = 1.'], a:'x⁴ · x⁻¹ / x² = x¹ = <b>x</b>'},
  tip:'Skriv bara exponenterna i huvudet som en räkning: <span class="math">4 − 1 − 2 = 1</span>. Plus för det som står ovanför bråkstrecket, minus för det som står under.',
  trap:'<span class="math">a³ · a⁵</span> är <span class="math">a⁸</span>, inte <span class="math">a¹⁵</span>. Exponenterna gångas bara vid potens av potens, <span class="math">(a³)⁵ = a¹⁵</span>.',
  src:{t:'Potenser (Matte 1)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/potenser'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 PR1: {
  title:'Primtal',
  lead:'Första steget i primtal.',
  what:'Ett <b>primtal</b> är ett heltal större än 1 som bara går att dela jämnt med 1 och med sig självt, till exempel 2, 3, 5, 7 och 11. Ett tal som kan delas jämnt med något annat tal kallas <b>sammansatt</b>. Det kan skrivas som en produkt av primtal: <span class="math">12 = 2 · 2 · 3</span>. Talet 1 är varken primtal eller sammansatt.',
  ex:{q:'26: primtal eller sammansatt?', steps:['Är talet jämnt? Ja, 26 slutar på 6, så det går att dela med 2.', '26 / 2 = 13.', '26 = 2 · 13 kan delas med något annat än 1 och 26.'], a:'26 är <b>sammansatt</b> (2 · 13)'},
  tip:'Snabba test: <b>2</b> om talet är jämnt. <b>3</b> om siffersumman går att dela med 3 (27: 2 + 7 = 9). <b>5</b> om talet slutar på 0 eller 5. Under 49 räcker de tre testen: klarar talet alla, är det ett primtal.',
  trap:'Udda betyder inte primtal. <span class="math">21 = 3 · 7</span> och <span class="math">25 = 5 · 5</span>. Och 2 är ett primtal, det enda jämna.',
  src:{t:'Minsta gemensamma nämnare (primtal, sammansatta tal och delbarhet)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/aritmetik/minsta-gemensamma-namnare'},
  goal:'Målet är att se svaret direkt: under 4 sekunder.',
 },
 PR2: {
  kind:'knep',
  title:'Primtal 31 – 60',
  tip:'Testa 2, 3 och 5 som förut, och nu även <b>7</b> (eftersom <span class="math">7 · 7 = 49</span>). Det finns bara sju primtal här: <span class="math">31, 37, 41, 43, 47, 53, 59</span>. Se upp för de som ser ut som primtal: <span class="math">49 = 7 · 7</span>, <span class="math">51 = 3 · 17</span> och <span class="math">57 = 3 · 19</span>.',
  ex:{q:'45: primtal eller sammansatt?', steps:['Siffersumman är 4 + 5 = 9, som går att dela med 3.', '45 / 3 = 15. (Talet slutar också på 5.)'], a:'45 är <b>sammansatt</b> (3 · 3 · 5)'},
  goal:'Målet är att se svaret direkt: under 4 sekunder.',
 },
 PR3: {
  kind:'knep',
  title:'Primtal 61 – 100',
  tip:'Upp till 100 räcker det att testa 2, 3, 5 och 7, eftersom <span class="math">11 · 11 = 121</span> är större än 100. Primtalen här är <span class="math">61, 67, 71, 73, 79, 83, 89, 97</span>. De lömska sammansatta är 7-talen <span class="math">77 = 7 · 11</span> och <span class="math">91 = 7 · 13</span>, och <span class="math">81 = 9 · 9</span>.',
  ex:{q:'119: primtal eller sammansatt?', steps:['Inte jämnt. Siffersumman 1 + 1 + 9 = 11 går inte att dela med 3. Slutar inte på 0 eller 5.', 'Testa 7: 7 · 17 = 119.'], a:'119 är <b>sammansatt</b> (7 · 17)'},
  goal:'Målet är att se svaret direkt: under 4 sekunder.',
 },
 B1: {
  title:'Förkorta bråk',
  lead:'Första steget i bråk.',
  what:'Ett bråk har en <b>täljare</b> (talet ovanför strecket) och en <b>nämnare</b> (talet under). Att <b>förkorta</b> betyder att dela täljaren och nämnaren med samma tal. Bråket ser enklare ut men har samma värde: <span class="math">2/4 = 1/2</span>. Bråket är i <b>enklaste form</b> när inget tal större än 1 går att dela både täljare och nämnare med.',
  ex:{q:'Förkorta 20/35', steps:['Båda talen slutar på 0 eller 5, så båda går att dela med 5.', '20 / 5 = 4 och 35 / 5 = 7.', '4 och 7 har inget gemensamt tal att dela med, så bråket är klart.'], a:'20/35 = <b>4/7</b>'},
  tip:'Leta efter en tabell där båda talen finns. <span class="math">24/32</span>: båda finns i 8-tabellen (<span class="math">3 · 8</span> och <span class="math">4 · 8</span>), så svaret är <span class="math">3/4</span>.',
  trap:'Stanna inte för tidigt. <span class="math">18/30 = 9/15</span> är inte klart, för 9 och 15 går båda att dela med 3: <span class="math">3/5</span>.',
  src:{t:'Förkortning och förlängning av bråk', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/forkortning-och-forlangning-av-brak'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 B2: {
  kind:'knep',
  title:'Större bråk',
  tip:'Titta på <b>skillnaden</b> mellan nämnare och täljare. Ett tal som delar båda delar också skillnaden. <span class="math">35/56</span>: skillnaden är 21, så testa 7: <span class="math">5/8</span>. Hittar du inget stort tal direkt går det också att förkorta i flera små steg, med 2, 3 eller 5.',
  ex:{q:'Förkorta 54/72', steps:['Skillnaden är 72 − 54 = 18. Testa 18.', '54 / 18 = 3 och 72 / 18 = 4.'], a:'54/72 = <b>3/4</b>'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 B7: {
  title:'Dela med decimaltal',
  lead:'Nytt i bråk: division.',
  what:'Att dela med ett tal är samma sak som att gånga med talet <b>inverterat</b>, det vill säga bråket med täljare och nämnare bytta. <span class="math">0,5 = 1/2</span>, och inverterat blir det <span class="math">2/1 = 2</span>. Därför är <span class="math">x / 0,5 = 2 · x</span>. Tänk "hur många ryms": det ryms två halvor i varje hel.',
  ex:{q:'9 / 0,1 = ?', steps:['Skriv decimaltalet som bråk: 0,1 = 1/10.', 'Invertera: 1/10 blir 10. Att dela med 0,1 är att gånga med 10.', '9 · 10 = 90.'], a:'9 / 0,1 = <b>90</b>'},
  tip:'Skriv decimaltalet som "1 delat med något": <span class="math">0,2 = 1/5</span>, så att dela med 0,2 är att gånga med 5.',
  trap:'Svaret blir <b>större</b>, inte mindre. Delar du med ett tal under 1 växer talet: <span class="math">8 / 0,5 = 16</span>, inte 4.',
  src:{t:'Multiplikation och division av bråk', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/brak/multiplikation-och-division-av-brak'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 B8: {
  kind:'knep',
  title:'Svårare division med decimaltal',
  tip:'Skriv decimaltalet som ett förkortat bråk och vänd det upp och ned. <span class="math">0,75 = 3/4</span>, så att dela med 0,75 är att gånga med <span class="math">4/3</span>. Och <span class="math">1,5 = 3/2</span>, så att dela med 1,5 är att gånga med <span class="math">2/3</span>.',
  ex:{q:'20 / 1,25 = ?', steps:['1,25 = 125/100 = 5/4.', 'Vänd bråket: att dela med 5/4 är att gånga med 4/5.', '20 · 4/5: 20 / 5 = 4, och 4 · 4 = 16.'], a:'20 / 1,25 = <b>16</b>'},
  src:{t:'Multiplikation och division av bråk', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/brak/multiplikation-och-division-av-brak'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 BP1: {
  title:'Bråk till procent',
  lead:'Första steget i bråk ↔ decimal ↔ procent.',
  what:'Procent betyder hundradelar. För att skriva ett bråk i procent <b>förlänger</b> du det så att nämnaren blir 100: du multiplicerar täljare och nämnare med samma tal. Bråkets värde ändras inte. Täljaren är då svaret i procent, till exempel <span class="math">3/4 = 75/100 = 75 %</span>.',
  ex:{q:'9/20 i procent = ?', steps:['Vilket tal gånger 20 blir 100? <span class="math">20 · 5 = 100</span>.', 'Förläng med 5: <span class="math">9/20 = (9 · 5)/(20 · 5) = 45/100</span>.', '45 hundradelar är 45 %.'], a:'9/20 = <b>45 %</b>'},
  tip:'Kunna utantill: <span class="math">1/4 = 25 %</span> och <span class="math">1/5 = 20 %</span>. Sedan är det bara att multiplicera med täljaren: <span class="math">3/5 = 3 · 20 % = 60 %</span>.',
  trap:'<span class="math">1/5</span> är inte 5 %, och <span class="math">1/4</span> är inte 4 %. Nämnaren säger hur många delar det hela är delat i, inte hur många procent.',
  src:{t:'Förkortning och förlängning av bråk', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/forkortning-och-forlangning-av-brak'},
  goal:'Målet är att kunna svaret utan att räkna: under 6 sekunder.',
 },
 BP2: {
  kind:'knep',
  title:'Från procent till bråk',
  tip:'Räkna hur många 20 % eller 25 % det är. Antalet blir täljaren, och nämnaren blir 5 (för 20 %) eller 4 (för 25 %). Går inget av dem: skriv procenten som hundradelar och förkorta.',
  ex:{q:'125 % som bråk = ?', steps:['125 % är 5 stycken 25 %.', '25 % är en fjärdedel, så 5 stycken blir 5 fjärdedelar.'], a:'125 % = <b>5/4</b>'},
  goal:'Målet är under 6 sekunder.',
 },
 BP3: {
  kind:'knep',
  title:'Tredjedelar och sjättedelar',
  tip:'Kom ihåg <span class="math">1/3 ≈ 33,3 %</span>. En sjättedel är hälften av en tredjedel: <span class="math">1/6 ≈ 16,7 %</span>. Resten får du från 100 %: <span class="math">2/3 ≈ 100 − 33,3 = 66,7 %</span> och <span class="math">5/6 ≈ 100 − 16,7 = 83,3 %</span>.',
  ex:{q:'4/3 i procent ≈ ?', steps:['<span class="math">4/3 = 3/3 + 1/3 = 1 + 1/3</span>.', '<span class="math">1 = 100 %</span> och <span class="math">1/3 ≈ 33,3 %</span>.'], a:'4/3 ≈ <b>133,3 %</b>'},
  goal:'Målet är under 6 sekunder.',
 },
 BP4: {
  kind:'knep',
  title:'Åttondelar',
  tip:'En åttondel är hälften av en fjärdedel: <span class="math">1/8 = 12,5 %</span>. Varje åttondel till lägger på 12,5 %, så <span class="math">3/8 = 25 + 12,5 = 37,5 %</span>. Baklänges: dela procenten med 12,5 för att få täljaren.',
  ex:{q:'9/8 i procent = ?', steps:['<span class="math">9/8 = 8/8 + 1/8 = 1 + 1/8</span>.', '<span class="math">100 % + 12,5 % = 112,5 %</span>.'], a:'9/8 = <b>112,5 %</b>'},
  goal:'Målet är under 6 sekunder.',
 },
 BP5: {
  title:'Bråk och decimaltal',
  lead:'Nytt koncept i bråk ↔ decimal ↔ procent.',
  what:'Ett bråk och ett decimaltal kan visa samma andel. Bråket blir ett decimaltal om du delar täljaren med nämnaren: <span class="math">1/4 = 1 / 4 = 0,25</span>. Baklänges läser du decimalerna som tiondelar, hundradelar eller tusendelar och förkortar: <span class="math">0,4 = 4/10 = 2/5</span>.',
  ex:{q:'5/8 som decimaltal = ?', steps:['Börja med en åttondel: hälften av <span class="math">1/4 = 0,25</span> är <span class="math">0,125</span>.', '<span class="math">5/8 = 4/8 + 1/8 = 0,5 + 0,125</span>.'], a:'5/8 = <b>0,625</b>'},
  tip:'Ett decimaltal med tre decimaler är tusendelar. Förkorta i steg: <span class="math">0,375 = 375/1000 = 75/200 = 3/8</span> (först delat med 5, sedan med 25).',
  trap:'<span class="math">1/8</span> är inte 0,8. <span class="math">0,8 = 8/10</span>, alltså åtta tiondelar, medan <span class="math">1/8 = 0,125</span>.',
  src:{t:'Bråktal', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/braktal'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 BP6: {
  kind:'knep',
  title:'Ovanliga nämnare',
  tip:'Om nämnaren går jämnt upp i 100 är <span class="math">100 / nämnaren</span> procenten för en del: <span class="math">1/20 = 5 %</span>, <span class="math">1/25 = 4 %</span>, <span class="math">1/50 = 2 %</span>. Annars halverar du från ett bråk du redan kan: <span class="math">1/40</span> är hälften av <span class="math">1/20</span>, alltså 2,5 %, och <span class="math">1/16</span> är hälften av <span class="math">1/8</span>, alltså 6,25 %.',
  ex:{q:'3/40 i procent = ?', steps:['<span class="math">1/40</span> är hälften av <span class="math">1/20 = 5 %</span>, alltså 2,5 %.', '<span class="math">3/40 = 3 · 2,5 % = 7,5 %</span>.'], a:'3/40 = <b>7,5 %</b>'},
  goal:'Målet är under 6 sekunder.',
 },
 D1: {
  title:'Decimaltal gånger heltal',
  lead:'Första steget i decimaltal.',
  what:'Ett decimaltal är ett heltal räknat i tiondelar, hundradelar eller tusendelar: <span class="math">0,6 = 6 · 0,1</span> (sex tiondelar). Därför kan du räkna med heltalen och sätta tillbaka kommat på slutet. Svaret får lika många decimaler som decimaltalet hade. Vanliga decimaltal är också bråk: <span class="math">0,5 = 1/2</span>, <span class="math">0,25 = 1/4</span>, <span class="math">0,2 = 1/5</span> och <span class="math">0,75 = 3/4</span>.',
  ex:{q:'0,2 · 45 = ?', steps:['Räkna med heltal: 2 · 45 = 90.', '0,2 har en decimal, så svaret ska ha en decimal: 9,0 = 9.', 'Kontroll med bråk: 0,2 är en femtedel, och 45 / 5 = 9.'], a:'0,2 · 45 = <b>9</b>'},
  tip:'<span class="math">0,5</span>: halvera. <span class="math">0,25</span>: halvera två gånger. <span class="math">0,75</span>: ta en fjärdedel och gånga med 3. <span class="math">1,5</span>: talet plus hälften. <span class="math">2,5 · 8</span>: <span class="math">8 / 4 · 10 = 20</span>.',
  trap:'Glöm inte kommat. <span class="math">0,2 · 35</span> är <span class="math">7</span>, inte 70. När du gångar med ett tal mindre än 1 blir svaret mindre än heltalet.',
  src:{t:'Multiplikation med decimaltal', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/tal-och-de-fyra-raknesatten/multiplikation-med-decimaltal'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 D2: {
  kind:'knep',
  title:'Se bråket i decimaltalet',
  tip:'Många decimaltal är enkla bråk: <span class="math">0,125 = 1/8</span>, <span class="math">0,05 = 1/20</span>, <span class="math">0,04 = 1/25</span> och <span class="math">0,4 = 2/5</span>. Då blir gånger ett heltal i stället en division. Leta också efter par som blir jämna: <span class="math">4 · 25 = 100</span> och <span class="math">8 · 125 = 1000</span>.',
  ex:{q:'0,125 · 120 = ?', steps:['0,125 är en åttondel.', 'En åttondel av 120 är 120 / 8 = 15.', 'Kontroll med heltal: 125 · 120 = 15 000. Tre decimaler ger 15,000 = 15.'], a:'0,125 · 120 = <b>15</b>'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 D3: {
  title:'Decimaltal gånger decimaltal',
  lead:'Nytt koncept i decimaltal.',
  what:'När två decimaltal multipliceras räknar du först som om kommat inte fanns. Sedan sätter du tillbaka kommat: svaret ska ha lika många decimaler som faktorerna har <b>tillsammans</b>. Det beror på att tiondelar gånger hundradelar blir tusendelar: <span class="math">0,1 · 0,01 = 0,001</span>.',
  ex:{q:'0,8 · 0,06 = ?', steps:['Räkna utan komma: 8 · 6 = 48.', '0,8 har en decimal och 0,06 har två. Svaret ska alltså ha 1 + 2 = 3 decimaler.', 'Fyll på med nollor framför: 48 blir 0,048.'], a:'0,8 · 0,06 = <b>0,048</b>'},
  tip:'Två tal som är mindre än 1 ger en produkt som är mindre än båda. <span class="math">0,5 · 0,5 = 0,25</span>, inte 2,5.',
  trap:'Räkna decimalerna innan du stryker nollor. <span class="math">0,4 · 0,5</span>: 4 · 5 = 20, två decimaler ger <span class="math">0,20 = 0,2</span>, inte 0,02.',
  src:{t:'Multiplikation och division', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/tal-och-rakning/multiplikation-och-division'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 D4: {
  kind:'knep',
  title:'Par som blir jämna',
  tip:'Lär dig paren <span class="math">0,25 · 4 = 1</span>, <span class="math">2,5 · 4 = 10</span> och <span class="math">0,125 · 8 = 1</span>. Ser du en av faktorerna i ett par, plocka ut den: <span class="math">0,4 = 4 · 0,1</span>. För tal som slutar på ,5 gäller <span class="math">n,5² = n · (n+1) + 0,25</span>, till exempel <span class="math">3,5² = 3 · 4 + 0,25 = 12,25</span>.',
  ex:{q:'2,5 · 0,8 = ?', steps:['Dela upp 0,8 = 4 · 0,2.', '2,5 · 4 = 10.', '10 · 0,2 = 2.'], a:'2,5 · 0,8 = <b>2</b>'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 D5: {
  title:'Kvadrater och rötter med decimaltal',
  lead:'Nytt koncept i decimaltal.',
  what:'En kvadrat är ett tal gånger sig självt, så regeln för decimaler gäller: antalet decimaler <b>fördubblas</b>. <span class="math">0,3² = 0,3 · 0,3 = 0,09</span> (en decimal blir två). Roten går åt andra hållet, och antalet decimaler <b>halveras</b>: <span class="math">√0,09 = 0,3</span>.',
  ex:{q:'√0,0025 = ?', steps:['Titta på siffrorna utan komma och nollor: √25 = 5.', '0,0025 har fyra decimaler. Roten ska ha hälften, alltså två.', '5 med två decimaler är 0,05. Kontroll: 0,05 · 0,05 = 0,0025.'], a:'√0,0025 = <b>0,05</b>'},
  tip:'Att kunna kvadraterna 1–15 utantill räcker långt: <span class="math">1,3² = 1,69</span> eftersom 13² = 169.',
  trap:'<span class="math">0,3²</span> är <span class="math">0,09</span>, inte 0,9. Och <span class="math">√0,9</span> är inte 0,3. Roten går bara jämnt ut när antalet decimaler är jämnt.',
  src:{t:'Multiplikation med decimaltal och Kvadratrötter', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/potenser-och-kvadratrotter/kvadratrotter'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 PC1: {
  title:'Procent',
  lead:'Första steget i procent.',
  what:'Procent betyder <b>hundradel</b>. <span class="math">1 % = 1/100 = 0,01</span> och <span class="math">13 % = 0,13</span>. Det hela är 100 %. Samma andel kan alltså skrivas som bråk, procent eller decimaltal. För att räkna ut "procent av" används <span class="math">delen = andelen · det hela</span>, med andelen som decimaltal.',
  ex:{q:'25 % av 84 = ?', steps:['Skriv andelen som decimaltal: 25 % = 0,25.', 'Delen = andelen · det hela = 0,25 · 84.', '0,25 är en fjärdedel, så halvera två gånger: 42, sedan 21.'], a:'25 % av 84 = <b>21</b>'},
  tip:'10 %: flytta decimalkommat ett steg åt vänster (10 % av 340 = 34). 5 % är hälften av 10 %. 1 %: flytta kommat två steg. 50 % är hälften och 20 % är en femtedel.',
  src:{t:'Procent och Räkna med procent', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/procent'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 PC2: {
  kind:'knep',
  title:'Dela upp procenten',
  tip:'Bygg den svåra procenten av lätta bitar. <span class="math">15 % = 10 % + 5 %</span>, <span class="math">35 % = 25 % + 10 %</span> och <span class="math">150 % = 100 % + 50 %</span>. Vissa procent är bekanta bråk: <span class="math">12,5 % = 1/8</span> (halvera tre gånger), <span class="math">75 % = 3/4</span> och <span class="math">2,5 % = </span>hälften av 5 %.',
  ex:{q:'15 % av 260 = ?', steps:['10 % av 260: flytta kommat ett steg, 26.', '5 % är hälften av det: 13.', 'Lägg ihop: 26 + 13.'], a:'15 % av 260 = <b>39</b>'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 PC3: {
  title:'Hur många procent?',
  lead:'Tredje steget i procent.',
  what:'Här vet du delen och det hela, och vill veta andelen. Vänd på formeln från förra kortet: <span class="math">andelen = delen / det hela</span>. Du får ett bråk eller ett decimaltal, och det skriver du om till procent. Det hela är talet som står efter "av".',
  ex:{q:'Hur många procent är 21 av 28?', steps:['Andelen = delen / det hela = 21/28.', 'Förkorta med 7: 21/28 = 3/4.', '3/4 = 0,75 = 75 %.'], a:'21 av 28 är <b>75 %</b>'},
  tip:'Förkorta bråket tills du känner igen det: halvor, fjärdedelar, femtedelar (1/5 = 20 %), tiondelar och åttondelar (1/8 = 12,5 %).',
  trap:'Dela inte åt fel håll. Talet efter "av" är det hela och ska stå under bråkstrecket. 21 av 28 är <span class="math">21/28</span>, inte <span class="math">28/21</span>.',
  src:{t:'Räkna med procent', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/rakna-med-procent'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 PC4: {
  title:'Det hela från en del',
  lead:'Fjärde steget i procent.',
  what:'Nu vet du delen och andelen, och vill veta det hela. Samma formel igen, bara omvänd: <span class="math">det hela = delen / andelen</span>, med andelen som decimaltal. Ofta är det lättare att gå via 10 % eller 1 % och sedan räkna upp till 100 %.',
  ex:{q:'24 är 40 % av vilket tal?', steps:['Det hela = delen / andelen = 24 / 0,4.', 'Eller tänk i steg: 40 % är 24, så 10 % är 24 / 4 = 6.', '100 % är tio gånger så mycket: 6 · 10.'], a:'24 är 40 % av <b>60</b>'},
  tip:'Bekanta andelar ger en enkel multiplikation: är delen 20 % (en femtedel) är det hela <span class="math">5 ·</span> delen. 25 % ger <span class="math">4 ·</span>, 12,5 % ger <span class="math">8 ·</span> och 50 % ger <span class="math">2 ·</span>.',
  trap:'Räkna inte "40 % av 24". Kontrollera svaret: är procenten under 100 % ska det hela vara <b>större</b> än delen. Över 100 % blir det mindre.',
  src:{t:'Räkna med procent', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/brak-och-procent/rakna-med-procent'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 PC5: {
  title:'Förändringsfaktor',
  lead:'Femte steget i procent.',
  what:'En <b>förändringsfaktor</b> är talet du multiplicerar med för att få det nya värdet: <span class="math">det nya = förändringsfaktorn · det gamla</span>. Ökar något med 20 % blir det 120 % av det gamla, alltså faktorn <span class="math">1,2</span>. Minskar det med 20 % blir 80 % kvar, alltså faktorn <span class="math">0,8</span>.',
  ex:{q:'−35 % som förändringsfaktor = ?', steps:['En minskning: dra av från 100 %.', '100 % − 35 % = 65 %.', '65 % som decimaltal är 0,65.'], a:'−35 % ger faktorn <b>0,65</b>'},
  tip:'Baklänges: titta på skillnaden mot 1. Faktor <span class="math">0,92</span> är 0,08 under 1, alltså −8 %. Faktor <span class="math">1,3</span> är 0,3 över 1, alltså +30 %. Över 1 är en ökning, under 1 en minskning.',
  trap:'+5 % är <span class="math">1,05</span>, inte 1,5. Faktorn 1,5 betyder +50 %.',
  src:{t:'Förändringsfaktor', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/procent/forandringsfaktor'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 PC6: {
  title:'Upprepade förändringar',
  lead:'Sjätte steget i procent.',
  what:'När något förändras flera gånger i rad <b>multiplicerar</b> du förändringsfaktorerna. Procenten adderas inte, för varje ny förändring räknas på det nya värdet. Därför blir +20 % följt av −20 % inte 0 %: <span class="math">1,2 · 0,8 = 0,96</span>, alltså −4 %.',
  ex:{q:'−10 % och sedan +20 %. Total förändring?', steps:['Faktorerna är 0,9 och 1,2.', 'Multiplicera: 0,9 · 1,2 = 1,08.', '1,08 är 0,08 över 1.'], a:'Total förändring: <b>+8 %</b>'},
  tip:'Samma procent upp och sedan ner (eller tvärtom) ger alltid en liten minskning. ±10 % ger −1 %, ±20 % ger −4 % och ±30 % ger −9 %. Vill du ta ut en förändring, dela 1 med faktorn: <span class="math">1 / 1,25 = 0,8</span>, så +25 % tas ut av −20 %.',
  trap:'−10 % två gånger är inte −20 %. <span class="math">0,9 · 0,9 = 0,81</span>, alltså −19 %.',
  src:{t:'Förändringsfaktor', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/procent/forandringsfaktor'},
  goal:'Målet är under 6 sekunder per uppgift.',
 },
 G1: {
  title:'Vinkelsumma',
  lead:'Första steget i geometri.',
  what:'Vinklarna i en triangel blir alltid <span class="math">180°</span> tillsammans. Det kallas triangelns <b>vinkelsumma</b>. En fyrhörning kan delas i två trianglar med en diagonal, så dess vinkelsumma är <span class="math">2 · 180° = 360°</span>. Två <b>sidovinklar</b> ligger bredvid varandra på en rak linje och blir tillsammans <span class="math">180°</span>.',
  ex:{q:'Triangel: 48° och 67°. Tredje vinkeln?', steps:['Lägg ihop de två vinklar du vet: 48° + 67° = 115°.', 'Dra bort summan från vinkelsumman: 180° − 115° = 65°.'], a:'Tredje vinkeln = <b>65°</b>'},
  tip:'Lägg ihop de kända vinklarna först och dra sedan bort från 180° eller 360°. Det är en subtraktion i stället för två. I en liksidig triangel är alla vinklar lika: <span class="math">180° / 3 = 60°</span>.',
  trap:'Använd rätt vinkelsumma. I en fyrhörning är den <span class="math">360°</span>, inte 180°.',
  src:{t:'Trianglar', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/geometri-och-enheter/trianglar'},
  goal:'Målet är under 4 sekunder, och under 8 sekunder när du räknar ut en saknad vinkel.',
 },
 G2: {
  title:'Pythagoras sats och tripplar',
  lead:'Andra steget i geometri.',
  what:'I en <b>rätvinklig triangel</b> kallas de två sidorna vid den räta vinkeln <b>kateter</b> (a och b). Den längsta sidan, mitt emot den räta vinkeln, kallas <b>hypotenusa</b> (c). Pythagoras sats säger att <span class="math">a² + b² = c²</span>. När alla tre sidor är heltal kallas talen en <b>pythagoreisk trippel</b>, till exempel <span class="math">3-4-5</span> och <span class="math">5-12-13</span>.',
  ex:{q:'Kateter 20 och 21. Hypotenusan?', steps:['Kvadrera kateterna: 20² = 400 och 21² = 441.', 'Lägg ihop: 400 + 441 = 841. Det är c².', 'Ta roten ur: √841 = 29, eftersom 29 · 29 = 841.'], a:'Hypotenusan = <b>29</b>'},
  tip:'Lär dig de vanligaste tripplarna utantill: <span class="math">3-4-5</span>, <span class="math">5-12-13</span>, <span class="math">8-15-17</span> och <span class="math">7-24-25</span>. Känner du igen kateterna kan du säga hypotenusan direkt, utan att räkna.',
  trap:'Hypotenusan är inte kateterna lagda ihop. Kateter 3 och 4 ger <span class="math">5</span>, inte 7. Det är kvadraterna som läggs ihop.',
  src:{t:'Pythagoras sats', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/geometri/pythagoras-sats'},
  goal:'Målet är under 6 sekunder.',
 },
 G3: {
  title:'Tripplar baklänges och multiplar',
  lead:'Tredje steget i geometri.',
  what:'Gångrar du alla tre talen i en trippel med samma tal får du en ny trippel. <span class="math">6-8-10</span> är <span class="math">3-4-5</span> gånger 2, och <span class="math">15-20-25</span> är samma trippel gånger 5. Saknas en <b>katet</b> räknar du baklänges: <span class="math">b² = c² − a²</span>, alltså hypotenusans kvadrat minus den kända katetens kvadrat.',
  ex:{q:'Katet 10, hypotenusa 26. Den andra kateten?', steps:['Båda talen är delbara med 2: 10 / 2 = 5 och 26 / 2 = 13.', '5 och 13 hör till trippeln 5-12-13. Den saknade kateten är 12 innan du gångrar tillbaka.', 'Gånga tillbaka: 12 · 2 = 24. Kontroll: 26² − 10² = 676 − 100 = 576 = 24².'], a:'Kateten = <b>24</b>'},
  tip:'Leta efter en gemensam faktor först. Dela bort den, känn igen en grundtrippel och gånga tillbaka. Det går fortare än att kvadrera stora tal.',
  trap:'Baklänges ska du <b>dra bort</b>, inte lägga ihop. Katet 5 och hypotenusa 13 ger <span class="math">13² − 5² = 144</span>, alltså 12. Kateten är alltid kortare än hypotenusan.',
  src:{t:'Pythagoras sats (Matte 1)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-niva-1/geometri/pythagoras-sats'},
  goal:'Målet är under 8 sekunder.',
 },
 G4: {
  title:'Kvadratens diagonal och specialtrianglar',
  lead:'Fjärde steget i geometri.',
  what:'Diagonalen delar en kvadrat i två trianglar med vinklarna <b>45-45-90</b>. Med Pythagoras blir <span class="math">d² = s² + s² = 2s²</span>, så diagonalen är <span class="math">s√2</span>. Sidorna förhåller sig som <span class="math">1 : 1 : √2</span>. En höjd delar en liksidig triangel i två trianglar med vinklarna <b>30-60-90</b>. Där förhåller sig sidorna som <span class="math">1 : √3 : 2</span>: kortaste sidan, mellersta sidan och hypotenusan.',
  ex:{q:'Liksidig triangel med sidan 6. Höjden?', steps:['Höjden delar triangeln i två 30-60-90-trianglar. Hypotenusan är 6 och kortaste sidan är hälften, 3.', 'Sidorna är 1 : √3 : 2 gånger 3, alltså 3 : 3√3 : 6. Höjden är den mellersta sidan.', 'Kontroll med Pythagoras: 6² − 3² = 36 − 9 = 27, och √27 = 3√3 ≈ 5,2.'], a:'Höjden = <b>3√3 ≈ 5,2</b>'},
  tip:'Kom ihåg <span class="math">√2 ≈ 1,41</span> och <span class="math">√3 ≈ 1,73</span>. En kvadrat med sidan 4 har diagonalen <span class="math">4√2 ≈ 5,66</span>.',
  trap:'I 30-60-90 är hypotenusan <span class="math">2</span>, inte √3. Hypotenusan är alltid den längsta sidan, och <span class="math">√3 ≈ 1,73</span> är mindre än 2.',
  src:{t:'Trigonometri: Vinklar (Matte 3)', u:'https://www.matteboken.se/lektioner/gymnasiet/matte-fortsattning-niva-1/trigonometri/vinklar'},
  goal:'Målet är under 6 sekunder.',
 },
 E1: {
  title:'Volymenheter',
  lead:'Första steget i enheter.',
  what:'En kub med sidan 1 dm har volymen <span class="math">1 dm³</span>, och det är precis <b>1 liter</b>. Eftersom <span class="math">1 m = 10 dm</span> ryms <span class="math">10 · 10 · 10 = 1000</span> små kuber i en kub med sidan 1 m. Därför är steget mellan volymenheterna <b>1000</b>: <span class="math">1 m³ = 1000 dm³</span> och <span class="math">1 dm³ = 1000 cm³</span>. En kubikcentimeter är en milliliter: <span class="math">1 cm³ = 1 ml</span>.',
  ex:{q:'2,5 m³ = ? liter', steps:['1 m³ = 1000 dm³, så 2,5 m³ = 2,5 · 1000 = 2500 dm³.', '1 dm³ är 1 liter.'], a:'2,5 m³ = <b>2500 liter</b>'},
  tip:'Kom ihåg kedjan <span class="math">m³ → dm³ = liter → cm³ = ml</span>, med gånger 1000 i varje steg. För längd gäller vanliga prefix: <span class="math">1 mil = 10 km</span> och <span class="math">1 liter = 10 dl</span>.',
  trap:'Steget är inte 10 som för längd. <span class="math">1 m³</span> är <span class="math">1000 dm³</span>, inte 10 dm³.',
  src:{t:'Volym och volymenheter', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-9/geometri/volym-och-volymenheter'},
  goal:'Målet är att kunna svaret utan att räkna: under 6 sekunder.',
 },
 E2: {
  title:'Areaenheter',
  lead:'Andra steget i enheter.',
  what:'En kvadrat med sidan 1 m har arean <span class="math">1 m²</span>. Eftersom <span class="math">1 m = 10 dm</span> får <span class="math">10 · 10 = 100</span> små kvadrater med sidan 1 dm plats i den. Därför är steget mellan areaenheterna <b>100</b>: <span class="math">1 m² = 100 dm²</span>, <span class="math">1 dm² = 100 cm²</span> och <span class="math">1 cm² = 100 mm²</span>. Regeln: ta steget för längd och kvadrera det.',
  ex:{q:'3 m² = ? cm²', steps:['Från m till cm är steget 100 för längd.', 'För area kvadreras steget: 100 · 100 = 10 000.', '3 · 10 000 = 30 000.'], a:'3 m² = <b>30 000 cm²</b>'},
  tip:'<b>Hektar</b> är en kvadrat med sidan 100 m: <span class="math">100 · 100 = 10 000 m²</span>. <span class="math">1 km²</span> är en kvadrat med sidan 1000 m: <span class="math">1000 · 1000 = 1 000 000 m²</span>.',
  trap:'<span class="math">1 m²</span> är inte 100 cm². Det är 100 · 100 = 10 000 cm².',
  src:{t:'Enheter och skala', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-8/geometri-och-enheter/enheter-och-skala'},
  goal:'Målet är att kunna svaret utan att räkna: under 6 sekunder.',
 },
 E3: {
  title:'Tid i decimalform',
  lead:'Tredje steget i enheter.',
  what:'En timme har <b>60 minuter</b>, inte 100. Därför är <span class="math">0,25 h</span> en fjärdedel av 60 minuter, alltså 15 min. Från timmar till minuter: gånger 60. Från minuter till timmar: dela med 60, gärna som bråk (<span class="math">20 min = 20/60 h = 1/3 h</span>).',
  ex:{q:'1,3 h i minuter', steps:['1 h = 60 min.', '0,3 h = 0,3 · 60 = 18 min.', '60 + 18 = 78.'], a:'1,3 h = <b>78 min</b>'},
  tip:'<span class="math">0,1 h = 6 min</span>. Tiondelar av en timme blir alltså tiondelarna gånger 6: <span class="math">1,3 h = 13 · 6 = 78 min</span>.',
  trap:'1,3 h är inte 1 h 30 min. Decimalerna är delar av 60, så 0,3 h är 18 min.',
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 E4: {
  title:'Hastighet: km/h och m/s',
  lead:'Fjärde steget i enheter.',
  what:'Hastighet är sträcka delat med tid, <span class="math">v = s/t</span>, och mäts till exempel i km/h eller m/s. <span class="math">1 m/s</span> är 3600 meter på en timme (en timme har 3600 sekunder), alltså <span class="math">3,6 km/h</span>. Därför: km/h till m/s, <b>dela med 3,6</b>. m/s till km/h, <b>gånger 3,6</b>.',
  ex:{q:'108 km/h i m/s', steps:['Dela med 3,6: 108 / 3,6.', 'Gör om till heltal: 1080 / 36 = 30.'], a:'108 km/h = <b>30 m/s</b>'},
  tip:'<span class="math">18 km/h = 5 m/s</span>. Räkna i 18-steg: <span class="math">108 = 6 · 18</span>, så svaret är <span class="math">6 · 5 = 30 m/s</span>.',
  trap:'Talet i m/s är alltid mindre än talet i km/h. Blir svaret större har du gångrat i stället för att dela.',
  src:{t:'Hastighet, sträcka och tid', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/uttryck-och-ekvationer/hastighet-stracka-och-tid'},
  goal:'Målet är under 8 sekunder per uppgift.',
 },
 Ö1: {
  title:'Överslag',
  lead:'Första steget i överslag.',
  what:'Ett överslag är en snabb uppskattning av svaret. Du <b>avrundar</b> talen till enkla tal, ett närmevärde, och räknar med dem. Siffran efter den du avrundar till bestämmer: 0–4 avrundas nedåt och 5–9 uppåt. Här godkänns svaret om det är högst <b>5 %</b> från det exakta.',
  ex:{q:'ca 6 870 · 7', steps:['Avrunda det stora talet till hundratal: 6 870 ≈ 6 900.', '69 · 7 = 483, så 6 900 · 7 = 48 300.', 'Exakt är det 48 090, så felet är under 1 %.'], a:'6 870 · 7 ≈ <b>48 300</b>'},
  tip:'Avrunda bara det stora talet och behåll det ensiffriga. Vid division: avrunda till ett tal som går jämnt att dela, till exempel <span class="math">43 700 / 6 ≈ 43 800 / 6 = 7 300</span>.',
  trap:'Avrunda inte för grovt. <span class="math">4 450 · 8 ≈ 4 000 · 8 = 32 000</span> är 10 % fel (exakt 35 600). Behåll två siffror: <span class="math">4 500 · 8 = 36 000</span>.',
  src:{t:'Avrundning och överslagsräkning', u:'https://www.matteboken.se/lektioner/hogstadiet/skolar-7/tal-och-de-fyra-raknesatten/avrundning-och-overslagsrakning'},
  goal:'Målet är ett svar inom 5 % på under 8 sekunder.',
 },
 Ö2: {
  kind:'knep',
  title:'Avrunda åt olika håll',
  tip:'Avrunda det ena talet uppåt och det andra nedåt, så tar felen nästan ut varandra. Byt också decimaltal mot lätta bråk: <span class="math">0,49 ≈ 1/2</span>, <span class="math">0,33 ≈ 1/3</span>, <span class="math">0,25 = 1/4</span>.',
  ex:{q:'ca 4,8 % av 52 000', steps:['Avrunda procenten uppåt: 4,8 % ≈ 5 %.', 'Avrunda talet nedåt: 52 000 ≈ 50 000.', '5 % av 50 000 = 2 500. Exakt är det 2 496.'], a:'4,8 % av 52 000 ≈ <b>2 500</b>'},
  goal:'Målet är ett svar inom 5 % på under 8 sekunder.',
 },
};

// ---------- Härledda uppslag ----------
const STEG = {}, UPPG = {};
SKILLS.forEach(s=>{ s.steps = s.steps.map(([id,name,lim,pre,items],i,alla)=>{
  const st = {id, name, lim, pre, items, skill:s.id, idx:i, prev: i ? alla[i-1][0] : null, next: alla[i+1] ? alla[i+1][0] : null};
  items.forEach(it=>{ it.step = id; UPPG[it.id] = it; });
  return STEG[id] = st; }); });
const krav = id => { const st = STEG[id]; return [...(st.prev?[st.prev]:[]), ...st.pre]; };
const oppnar = id => Object.keys(STEG).filter(x=>krav(x).includes(id));

// En uppgift att visa. Fasta ger alltid samma, mallar slumpar nya tal. Id:t är uppgiftens eller mallens.
const ny = id => { const it = UPPG[id]; if(!it) return null;
  const {gen, name, ...bas} = it;
  return {...bas, lim: it.lim || STEG[it.step].lim, ...(gen ? gen() : {})}; };

// ---------- Rättning ----------
const ENHET = {liter:'l', minuter:'min', minut:'min', timmar:'h', timme:'h', tim:'h', grader:'°', procent:'%', kvm:'m^2', ha:'hektar'};
const norm = s => String(s).toLowerCase().replace(/\s/g,'').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/[*×]/g,'·')
  .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, t=>'^'+[...t].map(c=>c==='⁻'?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
  .replace(/\^\((-?\d+)\)/g,'^$1').replace(/rotenur|sqrt|rot/g,'√').replace(/√\((\d+)\)/g,'√$1').replace(/·√/g,'√').replace(/^(≈|ca)/,'');
const tal = s => { const t = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\/(\d+))?([^\d.].*)?$/.exec(s); if(!t || t[2]==='0') return null;
  const e = t[3]||''; return {v: t[1]/(t[2]||1), taljare:+t[1], namnare: t[2]?+t[2]:0, dec:(t[1].split('.')[1]||'').length, enhet: ENHET[e]||e}; };
// Är det skrivna svaret rätt? upp är det som ny() gav.
// Enhet får utelämnas men inte vara fel. exakt = svaret måste ha facits form (förkortat bråk, decimaltal, potens).
const ratt = (upp, svar) => {
  const s = norm(svar); if(!s) return false;
  if(upp.val) return s === norm(upp.a.split(' ')[0]);
  const x = tal(s);
  if(upp.tol) return !!x && !x.enhet && Math.abs(x.v-upp.v) <= Math.abs(upp.v)*upp.tol + 1e-9;
  const ca = /≈/.test(upp.q+upp.a);
  return [...upp.a.split(/[=≈]/), ...(upp.ok||[])].map(norm).filter(Boolean).some(f=>{
    if(f === s) return true;
    const y = tal(f); if(!x || !y || (x.enhet && x.enhet !== y.enhet)) return false;
    if(upp.exakt && (x.namnare !== y.namnare || (y.namnare && x.taljare !== y.taljare))) return false;
    if(ca && !y.namnare && y.dec) return Math.abs(Number(x.v.toFixed(y.dec)) - y.v) < 1e-9;
    return Math.abs(x.v-y.v) < 1e-9; }); };

window.HR = {SKILLS, STEG, UPPG, KORT, krav, oppnar, ny, ratt};
})();
