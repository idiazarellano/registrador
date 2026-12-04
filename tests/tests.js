;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const D=86400000,H=3600000,M=60000; const ds=new Date(); ds.setHours(0,0,0,0); const t0=ds.getTime();
chk('schema 5', data.schema===5);
chk('backupMode off desde autoBackup:false', data.settings.backupMode==='off' && !('autoBackup' in data.settings));
chk('migrate schema1 autoBackup:true -> auto', migrate({schema:1,settings:{autoBackup:true}}).settings.backupMode==='auto');
chk('migrate sin settings -> auto', migrate({schema:1}).settings.backupMode==='auto');
chk('migrate schema2 conserva ask', migrate({schema:2,settings:{backupMode:'ask'}}).settings.backupMode==='ask');
chk('snapshot diario creado', snapshotKeys().length===1 && snapshotKeys()[0]===KEY_SNAP+dayKey(Date.now()));
chk('registros intactos tras migrar', data.entries.length===3 && data.restDays.length===1);
// listado: joint entre a-b (sin hueco), gap entre b-c (20 min)
const html=entriesListHTML(t0,true);
chk('un círculo de inserción', (html.match(/data-insert=/g)||[]).length===1);
chk('un hueco', (html.match(/entry gap/g)||[]).length===1);
chk('insert en el fin de a', html.includes('data-insert="'+(t0+9*H)+'"'));
// editor con duración 0 y previsualización
let ed={id:null,cat:'c2',start:t0+9*H,end:t0+9*H,isNew:true};
chk('preview vacía con duración 0', overlapPreview(ed)==='');
ed.start-=15*M; chk('preview −15 anterior: '+overlapPreview(ed), overlapPreview(ed)==='Trabajo −15 min');
ed.end+=10*M; chk('preview ambos: '+overlapPreview(ed), overlapPreview(ed)==='Trabajo −15 min, Ocio −10 min');
let ed2={id:null,cat:'c2',start:t0+8*H,end:t0+9*H+30*M};
chk('preview eliminación: '+overlapPreview(ed2), overlapPreview(ed2).startsWith('se elimina Trabajo'));
// guardar la inserción de verdad
state.editing=ed; state.sheet='edit';
let target={id:uid(),cat:ed.cat,start:ed.start,end:ed.end}; data.entries.push(target); resolveOverlaps(target); sortEntries(); save();
const names=data.entries.map(e=>catById(e.cat).name[0]+fmtTime(e.start)+'-'+fmtTime(e.end)).join(' ');
chk('tras insertar: '+names, names==='T08:00-08:45 O08:45-09:10 O09:10-10:00 T10:20-11:00');
// wipe / undo
const n=data.entries.length;
chk('wipeEntries', wipeEntries() && data.entries.length===0 && data.restDays.length===0 && !!trash());
chk('trash n', trash().entries.length===n);
undoWipe();
chk('undo recupera', data.entries.length===n && data.restDays.length===1 && trash()===null);
// backupPending con off
chk('pending off', backupPending()===false);
data.settings.backupMode='auto'; data.meta.updated=Date.now();
chk('pending auto', backupPending()===true);
// nuke
storeMap['otra.clave']='x';
nukeEverything();
chk('nuke borra claves registrador.*', Object.keys(storeMap).join(',')==='otra.clave');
// nombre de archivo
chk('backupName '+backupName('.json'), /^registrador-\d{4}-\d{2}-\d{2}-\d{4}\.json$/.test(backupName('.json')));
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
try{ const h=viewAjustes(); chk('viewAjustes off', h.includes('Zona peligrosa')&&h.includes('data-bmode="off"')&&h.includes('data-act="share"')&&!h.includes('data-act="nuke"')); }catch(e){print('FAIL viewAjustes '+e.message)}
wipeEntries();
try{ const h=viewAjustes(); chk('viewAjustes con papelera', h.includes('data-act="nuke"')&&h.includes('data-act="wipe-undo"')); }catch(e){print('FAIL viewAjustes2 '+e.message)}
undoWipe();
for(const sh of ['wipe','nuke']){ state.sheet=sh; try{renderSheet(); chk('sheet '+sh, true);}catch(e){print('FAIL sheet '+sh+' '+e.message)} }
state.sheet='edit'; state.editing={id:null,cat:'c2',start:Date.now()-H,end:Date.now()-H,isNew:true};
try{renderSheet(); chk('sheet edit dur 0', true);}catch(e){print('FAIL sheet edit '+e.message)}
state.sheet=null; try{render(); chk('render hoy',true);}catch(e){print('FAIL render '+e.message)}
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
const H=3600000,M=60000; const ds=new Date(); ds.setHours(0,0,0,0); const t0=ds.getTime();
const T=h=>t0-86400000+h*H, show=()=>data.entries.map(e=>(e.cat==='c1'?'T':e.cat==='c2'?'O':'X')+fmtTime(e.start)+'-'+(e.end==null?'…':fmtTime(e.end))).join(' ');
const reset=(ents)=>{data.entries=ents.map((e,i)=>Object.assign({id:'e'+i},e));sortEntries();};
const base=()=>reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(10)},{cat:'c1',start:T(10)+20*M,end:T(11)}]);
const insert=(t,ds,de,cat='c2')=>{openInsertEditor(t);state.editing.cat=cat;state.editing.start+=ds*M;state.editing.end+=de*M;const pv=overlapPreview(state.editing);const ok=saveEditing();return {ok,pv};};
const noGap=(a,b)=>{const s=data.entries.filter(e=>e.start>=a&&e.start<b).sort((x,y)=>x.start-y.start);for(let i=1;i<s.length;i++) if(s[i].start!==s[i-1].end) return false; return true;};
let r;
base(); r=insert(T(9),-15,-5); chk('caso del usuario −15/−5: '+show(), show()==='T08:00-08:45 O08:45-08:55 O09:00-10:00 T10:20-11:00'); chk('  preview: '+r.pv, r.pv==='Trabajo −15 min');
base(); r=insert(T(9),-15,0); chk('−15 inicio: '+show(), show()==='T08:00-08:45 O08:45-09:00 O09:00-10:00 T10:20-11:00'); chk('  preview solo recorte: '+r.pv, r.pv==='Trabajo −15 min');
base(); r=insert(T(9),0,10); chk('+10 fin: '+show(), show()==='T08:00-09:00 O09:00-09:10 O09:10-10:00 T10:20-11:00');
base(); r=insert(T(9),5,15,'c1'); chk('+5 inicio +15 fin (hueco a la izquierda): '+show(), show()==='T08:00-09:00 T09:05-09:15 O09:15-10:00 T10:20-11:00'); chk('  preview: '+r.pv, r.pv==='Ocio −15 min');
base(); r=insert(T(9),-20,-10); chk('−20/−10: '+show(), show()==='T08:00-08:40 O08:40-08:50 O09:00-10:00 T10:20-11:00');
base(); r=insert(T(9),-10,10); chk('a ambos lados: '+show(), show()==='T08:00-08:50 O08:50-09:10 O09:10-10:00 T10:20-11:00'); chk('  sin hueco', noGap(T(8),T(10)+M));
base(); r=insert(T(9),0,0); chk('duración 0 no guarda', r.ok===false && data.entries.length===3);
base(); r=insert(T(9),-5,-10); chk('fin antes que inicio no guarda', r.ok===false && data.entries.length===3);
// el nuevo cubre entero al siguiente: se elimina y no se estira nada raro
base(); r=insert(T(9),0,70,'c1'); chk('cubre a b entero: '+show(), show()==='T08:00-09:00 T09:00-10:10 T10:20-11:00');
// el nuevo se lleva lejos (más allá de b): a no debe estirarse por encima de b
base(); r=insert(T(9),75,85); chk('movido tras b, sin estirar a: '+show(), show()==='T08:00-09:00 O09:00-10:00 O10:15-10:25 T10:20-11:00'.replace('O10:15-10:25 T10:20-11:00','O10:15-10:25 T10:25-11:00'));
// inserción en la unión con hueco real (b–c tiene 20 min): la unión es b|c a las 10:00? no hay círculo; pero probamos inserción a las 10:00 con +10: c no se acerca
base(); r=insert(T(10),0,10); chk('unión b|c con hueco de 20: '+show(), show()==='T08:00-09:00 O09:00-10:00 O10:00-10:10 T10:20-11:00');
// siguiente en marcha (end null)
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:null}]); r=insert(T(9),-15,-5); chk('siguiente en marcha: '+show(), show()==='T08:00-08:45 O08:45-08:55 O09:00-…');
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:null}]); r=insert(T(9),0,10); chk('siguiente en marcha +10: '+show(), show()==='T08:00-09:00 O09:00-09:10 O09:10-…');
// sin anterior / sin siguiente
reset([{cat:'c2',start:T(9),end:T(10)}]); r=insert(T(9),-15,-5); chk('sin anterior: '+show(), show()==='O08:45-08:55 O09:00-10:00');
reset([{cat:'c1',start:T(8),end:T(9)}]); r=insert(T(9),5,15); chk('sin siguiente: '+show(), show()==='T08:00-09:00 O09:05-09:15');
// hueco oculto de 3 min: ya no se rellena (un vecino no pasa de lo grabado)
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9)+3*M,end:T(10)}]); r=insert(T(9),-10,0); chk('hueco oculto de 3 min: '+show(), show()==='T08:00-08:50 O08:50-09:00 O09:03-10:00');
// === ediciones normales: NO cambian (pueden dejar hueco a propósito) ===
base(); state.editing={id:'e1',cat:'c2',start:T(9)+10*M,end:T(10),isNew:false}; saveEditing(); chk('editar b dejando hueco a propósito: '+show(), show()==='T08:00-09:00 O09:10-10:00 T10:20-11:00');
base(); state.editing={id:'e1',cat:'c2',start:T(8)+30*M,end:T(10),isNew:false}; saveEditing(); chk('editar b solapando a: '+show(), show()==='T08:00-08:30 O08:30-10:00 T10:20-11:00');
base(); state.editing={id:null,cat:'c1',start:T(10),end:T(10)+20*M,isNew:true}; saveEditing(); chk('rellenar hueco normal: '+show(), show()==='T08:00-09:00 O09:00-10:00 T10:00-10:20 T10:20-11:00');
base(); state.editing={id:null,cat:'c1',start:T(10),end:T(10)+10*M,isNew:true}; saveEditing(); chk('rellenar hueco a medias deja hueco: '+show(), show()==='T08:00-09:00 O09:00-10:00 T10:00-10:10 T10:20-11:00');
base(); state.editing={id:null,cat:'c1',start:T(12),end:T(13),isNew:true}; saveEditing(); chk('nuevo manual suelto: '+show(), show()==='T08:00-09:00 O09:00-10:00 T10:20-11:00 T12:00-13:00');
base(); state.editing={id:'e0',cat:'c1',start:T(8),end:T(8)+30*M,isNew:false}; saveEditing(); chk('acortar a deja hueco: '+show(), show()==='T08:00-08:30 O09:00-10:00 T10:20-11:00');
// joint no se filtra a un editor normal
base(); openInsertEditor(T(9)); closeSheet(); openEditor(data.entries[1]); chk('editor normal sin joint', !state.editing.joint);
// círculos en el listado
base(); const html=entriesListHTML(t0-86400000,true); chk('un círculo y un hueco', (html.match(/data-insert=/g)||[]).length===1&&(html.match(/entry gap/g)||[]).length===1);
// un vecino recortado puede recuperar lo grabado, pero no pasar de ahí
base(); state.editing={id:'e1',cat:'c2',start:T(8)+30*M,end:T(10),isNew:false}; saveEditing();
state.editing={id:'e1',cat:'c2',start:T(9)+30*M,end:T(10),isNew:false,joint:{prev:'e0',next:null}}; saveEditing(); chk('vecino vuelve hasta lo grabado y no más: '+show(), show()==='T08:00-09:00 O09:30-10:00 T10:20-11:00');
// deshacer recupera lo borrado por un solape
base(); state.editing={id:'e1',cat:'c2',start:T(7),end:T(12),isNew:false}; saveEditing(); undoEntries(); chk('deshacer tras solape: '+show(), show()==='T08:00-09:00 O09:00-10:00 T10:20-11:00');
print(fails?('FALLOS: '+fails):'TODO OK');
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
const H=3600000,M=60000; const ds=new Date(); ds.setHours(0,0,0,0); const t0=ds.getTime()-86400000;
const T=h=>t0+h*H, show=()=>data.entries.map(e=>(e.cat==='c1'?'T':'O')+fmtTime(e.start)+'-'+(e.end==null?'…':fmtTime(e.end))).join(' ');
const reset=(ents)=>{data.entries=ents.map((e,i)=>Object.assign({id:'e'+i},e));sortEntries();};
// edición normal que solapa el inicio de un registro en marcha: ahora se desplaza
const now=Date.now(), rs=roundTo(now)-30*M;
reset([{cat:'c1',start:rs-H,end:rs},{cat:'c2',start:rs,end:null}]);
state.editing={id:null,cat:'c1',start:rs,end:rs+10*M,isNew:true}; saveEditing();
chk('rellenar sobre el inicio del que está en marcha: '+show(), data.entries.length===3&&data.entries[2].end===null&&data.entries[2].start===rs+10*M);
// inserción dentro de un registro largo: cabecera al anterior, cola al siguiente, nada perdido
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(12)}]);
openInsertEditor(T(9)); state.editing.cat='c1'; state.editing.start+=30*M; state.editing.end+=60*M; saveEditing();
chk('nuevo dentro de b: '+show(), show()==='T08:00-09:00 T09:30-10:00 O10:00-12:00');
// inserción que se lleva lejos hacia atrás: no se estira b sobre a
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(10)}]);
openInsertEditor(T(9)); state.editing.start-=90*M; state.editing.end-=80*M; saveEditing();
chk('movido antes de a: '+show(), show()==='T07:30-07:40 T08:00-09:00 O09:00-10:00');
// 1 minuto de granularidad
data.settings.granularity=1;
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(10)}]);
openInsertEditor(T(9)); state.editing.cat='c2'; state.editing.start-=M; saveEditing();
chk('1 min: '+show(), show()==='T08:00-08:59 O08:59-09:00 O09:00-10:00');
data.settings.granularity=5;
print(fails?('FALLOS2: '+fails):'TODO OK 2');
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
const H=3600000,M=60000; const ds=new Date(); ds.setHours(0,0,0,0); const t0=ds.getTime()-86400000; const T=h=>t0+h*H;
const reset=(ents)=>{data.entries=ents.map((e,i)=>Object.assign({id:'e'+i},e));sortEntries();};
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(10)},{cat:'c1',start:T(10)+20*M,end:T(11)}]);
chk('sin asignar ayer = 20 min', unassignedOfDay(t0)===20*M);
data.restDays=[dayKey(t0)]; chk('descanso: 0', unassignedOfDay(t0)===0); data.restDays=[];
reset([{cat:'c1',start:T(8),end:T(12)},{cat:'c2',start:T(9),end:T(10)},{cat:'c1',start:T(13),end:T(14)}]);
chk('solape no cuenta, hueco 12-13', unassignedOfDay(t0)===H);
reset([{cat:'c1',start:T(23),end:T(25)},{cat:'c2',start:T(26),end:T(27)}]);
chk('cruce de medianoche: ayer 0', unassignedOfDay(t0)===0);
// hoy cuenta además desde el último registro hasta ahora (si no hay nada en marcha)
chk('cruce de medianoche: hoy 1h (01→02) más la cola hasta ahora', unassignedOfDay(t0+86400000)===H+Math.max(0,Date.now()-T(27)));
// hoy: desde el último hasta ahora si no hay nada en marcha
const now=Date.now(), td=dayStart(now);
if(now-td>2*H){
  reset([{cat:'c1',start:td,end:now-H}]);
  const u=unassignedOfDay(td); chk('hoy hasta ahora ≈1h', Math.abs(u-H)<2000);
  reset([{cat:'c1',start:td,end:now-H},{cat:'c2',start:now-H+30*M,end:null}]);
  chk('hoy con algo en marcha: 30 min', unassignedOfDay(td)===30*M);
}
reset([{cat:'c1',start:T(8),end:T(9)},{cat:'c2',start:T(9),end:T(10)},{cat:'c1',start:T(10)+20*M,end:T(11)}]);
const h=dayTotalsHTML(t0); chk('línea del día con +12 %: '+h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(), h.includes('+13 %')&&h.includes('2h 40')&&h.includes('Trabajo'));
chk('fila en totales', unassignedRowHTML(20*M,160*M).includes('+13 %'));
chk('sin huecos no hay fila', unassignedRowHTML(0,160*M)==='');
state.selDay=t0; state.range=7;
try{const v=viewRegistros(); chk('viewRegistros pinta el día elegido', v.includes('daytot')&&v.includes('Elige un día'));}catch(e){chk('viewRegistros '+e.message,false)}
try{const v=viewStats(); chk('viewStats con sin asignar', v.includes('Sin registrar'));}catch(e){chk('viewStats '+e.message,false)}
try{const v=viewTareas(); chk('viewTareas vacía', v.includes('Sin tareas'));}catch(e){chk('viewTareas '+e.message,false)}
try{const v=viewHoy(); chk('viewHoy con marcas vacías', v.includes('Marcas'));}catch(e){chk('viewHoy '+e.message,false)}
// marcas: alternar y contar
data.marks=[{id:'m1',name:'Leer',color:'#333',icon:'',archived:false}]; data.markDays={};
toggleMark('m1',t0); chk('marca puesta', isMarked('m1',t0));
toggleMark('m1',t0); chk('marca quitada', !isMarked('m1',t0)&&!Object.keys(data.markDays).length);
// tareas: crear, hacer, agrupar
data.tasks=[{id:'t1',cat:'c1',text:'Fontanero',done:false,created:1},{id:'t2',cat:'c1',text:'Ya',done:true,created:2}];
chk('tareas agrupadas por categoría', taskGroups().length===1&&taskGroups()[0].list.length===2);
chk('pendientes primero', taskGroups()[0].list[0].id==='t1');
// valoraciones: poner, cambiar, quitar, medias y contraste
data.ratings=[{id:'r1',name:'Sueño',color:'#333',icon:'',archived:false}]; data.ratingDays={};
setRating('r1',t0,4); chk('nota puesta', ratingOf('r1',t0)===4);
setRating('r1',t0,2); chk('nota cambiada', ratingOf('r1',t0)===2);
setRating('r1',t0,2); chk('nota quitada al repetir', ratingOf('r1',t0)===null&&!Object.keys(data.ratingDays).length);
chk('relaciones sin días suficientes', ratingRelations([t0]).tests.length===0);
try{const v=viewHoy(); chk('viewHoy con valoraciones', v.includes('data-rate="r1"'));}catch(e){chk('viewHoy valoraciones '+e.message,false)}
try{setRating('r1',t0,5); const v=viewStats(); chk('viewStats con valoraciones', v.includes('Valoraciones'));}catch(e){chk('viewStats valoraciones '+e.message,false)}
data.ratings=[];data.ratingDays={};
data.marks=[];data.markDays={};data.tasks=[];
try{viewHoy(); chk('viewHoy ok',true);}catch(e){chk('viewHoy '+e.message,false)}
print(fails?('FALLOS4: '+fails):'TODO OK 4');
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
// las hojas nuevas se pintan sin reventar
state.taskEdit={id:null,text:'',cat:'c1'}; state.sheet='task';
try{renderSheet(); chk('hoja tarea',true);}catch(e){chk('hoja tarea '+e.message,false)}
state.catEdit={kind:'mark',id:null,name:'',color:'#333',icon:''}; state.sheet='cat';
try{renderSheet(); chk('hoja marca',true);}catch(e){chk('hoja marca '+e.message,false)}
state.sheet=null; renderSheet();
for(const v of ['hoy','tareas','registros','stats','ajustes']){ state.view=v; try{render(); chk('render '+v,true);}catch(e){chk('render '+v+' '+e.message,false)} }
state.view='hoy';
print('FALLOS5: '+fails);
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
const H=3600000,M=60000,D=86400000; const t0=dayStart(Date.now())-D;
data.entries=[{id:'a',cat:'c1',start:t0+9*H,end:t0+11*H+30*M},{id:'b',cat:'c2',start:t0+14*H,end:t0+15*H}];
data.restDays=[];
// reparto por hora
const hm=hourMatrix([t0]);
chk('hora 9 entera en c1', hm[9].m.get('c1')===H && hm[9].t===H);
chk('hora 11 media hora', hm[11].m.get('c1')===30*M);
chk('hora 12 vacía', hm[12].t===0);
chk('hora 14 en c2', hm[14].m.get('c2')===H);
// la semana empieza en lunes
const lun=weekStart(t0); chk('weekStart cae en lunes', new Date(lun).getDay()===1);
chk('weekStart idempotente', weekStart(lun)===lun);
// las cuatro vistas se pintan
state.view='stats';
for(const a of ['resumen','diatipo','semana','progresion']){
  state.analysis=a; try{const v=viewStats(); chk('viewStats '+a, v.length>200);}catch(e){chk('viewStats '+a+' '+e.message,false)}
}
state.analysis='resumen'; state.view='hoy'; data.entries=[];
print('FALLOS6: '+fails);
})();
;(function(){
let fails=0; const chk=(n,c)=>{if(!c)fails++;print((c?'OK  ':'FAIL')+' '+n);};
const H=3600000,M=60000,D=86400000;
// huecos: entre registros, nunca antes del primero ni después del último (salvo hoy)
const t0=dayStart(Date.now())-D;
data.entries=[{id:'a',cat:'c1',start:t0+9*H,end:t0+10*H},{id:'b',cat:'c2',start:t0+11*H,end:t0+12*H}];
data.restDays=[];
let g=gapsOfDay(t0);
chk('un hueco de 1 h', g.length===1 && g[0].b-g[0].a===H);
chk('el hueco viene detrás de c1', g[0].after==='c1');
chk('coincide con unassignedOfDay', g.reduce((a,x)=>a+(x.b-x.a),0)===unassignedOfDay(t0));
data.restDays=[dayKey(t0)]; chk('día de descanso sin huecos', gapsOfDay(t0).length===0); data.restDays=[];
// días agrupables: vectores por proporción
data.entries=[];
for(let i=1;i<=20;i++){const d=dayStart(dayStart(Date.now())-i*D+12*H);
  data.entries.push({id:'x'+i,cat:i%2?'c1':'c2',start:d+9*H,end:d+13*H},{id:'y'+i,cat:i%2?'c2':'c1',start:d+14*H,end:d+15*H});}
const days=[];for(let i=1;i<=20;i++)days.push(dayStart(dayStart(Date.now())-i*D+12*H));
const dv=dayVectors(days);
chk('20 días con vector', dv.rows.length===20);
chk('vectores suman 1', dv.rows.every(r=>Math.abs(r.v.reduce((a,x)=>a+x,0)-1)<1e-9));
const km=bestClustering(dv.rows.map(r=>r.v));
chk('dos grupos claros: k='+km.k+' silueta '+km.score.toFixed(2), km.k===2 && km.score>0.8);
const km2=bestClustering(dv.rows.map(r=>r.v));
chk('mismo resultado en dos pasadas', km2.lab.join('')===km.lab.join(''));
const pc=pca2(dv.rows.map(r=>r.v));
chk('pca devuelve una coordenada por día', pc.x.length===20 && pc.y.length===20);
state.view='stats';
for(const a of ['tipos','huecos']){ state.analysis=a; try{const v=viewStats(); chk('viewStats '+a, v.length>200);}catch(e){chk('viewStats '+a+' '+e.message,false)} }
state.analysis='resumen'; state.view='hoy'; data.entries=[];
// Balanzas: contar, deshacer, migrar y no mezclarse con las marcas
chk('migrate v3 crea balanzas vacías', (()=>{const d=migrate({schema:3});return Array.isArray(d.balances)&&Array.isArray(d.balanceLog)&&d.schema===5;})());
chk('migrate rellena los dos lados', (()=>{const d=migrate({schema:4,balances:[{id:'b1',name:'X',color:'#000'}]});return d.balances[0].a.label==='A'&&d.balances[0].b.label==='B'&&d.balances[0].archived===false;})());
data.balances=[{id:'b1',name:'Comentarios',color:'#2a78d6',icon:'',archived:false,a:{label:'Me lo callé'},b:{label:'Lo dije'}}];
data.balanceLog=[];
const ayer=dayStart(t0-D+12*H);
addBalance('b1','a',t0); addBalance('b1','a',t0); addBalance('b1','b',t0); addBalance('b1','b',ayer);
chk('cuenta por lado y día', balOfDay('b1',t0,'a')===2 && balOfDay('b1',t0,'b')===1 && balOfDay('b1',t0)===3 && balOfDay('b1',ayer)===1);
chk('el toque de un día pasado cae a mediodía', data.balanceLog.filter(x=>x.t<t0)[0].t===ayer+12*H);
chk('suma de varios días', balOfDays('b1',[t0,ayer])===4 && balOfDays('b1',[t0,ayer],'a')===2);
chk('deshacer quita el último de ese día', undoBalance('b1',t0)&&balOfDay('b1',t0)===2&&balOfDay('b1',ayer)===1);
chk('deshacer en día sin ocasiones no hace nada', undoBalance('b1',dayStart(t0-5*D+12*H))===false && data.balanceLog.length===3);
chk('la fila del día se pinta', balancesHTML(t0).indexOf('Me lo callé')>0);
chk('estadística con reparto', statsBalancesHTML([t0,ayer],[]).indexOf('ocasiones')>0);
chk('sin balanzas activas no se pinta nada', (()=>{data.balances[0].archived=true;const r=balancesHTML(t0)===''&&statsBalancesHTML([t0],[])==='';data.balances[0].archived=false;return r;})());
chk('borrar registros se lleva las ocasiones pero no las balanzas', (()=>{wipeEntries();return data.balanceLog.length===0&&data.balances.length===1;})());
data.balances=[]; data.balanceLog=[];
// El inicio de lo que corre arrastra el fin de la anterior si iban pegadas: al restar
// y volver a sumar no debe quedar un hueco artificial entre las dos.
(function(){
  const ini=t0+9*H, med=t0+10*H;
  data.entries=[{id:'p',cat:'c1',start:ini,end:med},{id:'r',cat:'c2',start:med,end:null}];
  setRunningStart(med-15*MIN);
  chk('restar arrastra el fin de la anterior', data.entries[0].end===med-15*MIN);
  setRunningStart(med);
  chk('sumar lo devuelve, sin hueco', data.entries[0].end===med && data.entries[1].start===med);
  // con un hueco real de por medio, sumar no se lo come
  data.entries=[{id:'p',cat:'c1',start:ini,end:med-30*MIN},{id:'r',cat:'c2',start:med,end:null}];
  setRunningStart(med+5*MIN);
  chk('un hueco real se respeta', data.entries[0].end===med-30*MIN);
  // detener a una hora concreta
  data.entries=[{id:'r',cat:'c2',start:ini,end:null}];
  stopRunningAt(ini+40*MIN);
  chk('detener a una hora concreta', data.entries[0].end===ini+40*MIN);
  data.entries=[{id:'r',cat:'c2',start:ini,end:null}];
  stopRunningAt(ini-5*MIN);
  chk('terminar antes de empezar descarta el registro', data.entries.length===0);
  // menos de medio paso: al redondear el fin cae en el inicio y no se guarda nada
  data.entries=[{id:'r',cat:'c2',start:ini,end:null}];
  stopRunningAt(ini);
  chk('duración nula se descarta', data.entries.length===0);
  data.entries=[];
})();
print('FALLOS7: '+fails);
})();
// Supercategorías: nivel de análisis, filtro de días, hojas y rayita en Hoy
;(function(){
const chk=(n,f)=>{try{const r=f();print((r?'OK  ':'FAIL')+' '+n+(r===true||r===false?'':' → '+r));}catch(e){print('FAIL '+n+' '+e.message+' '+e.stack.split('\n')[0])}};
const H=3600000, y=dayStart(Date.now()-86400000);
data.entries=[{id:'x1',cat:'c1',start:y+9*H,end:y+11*H},{id:'x2',cat:'c2',start:y+11*H,end:y+12*H},{id:'x3',cat:'c3',start:y+12*H,end:y+13*H}];
data.groups=[{id:'g1',name:'Trabajo',color:'#2a78d6',icon:''}];
catById('c1').group='g1'; catById('c2').group='g1';
chk('migrate limpia grupo inexistente', ()=>migrate({schema:4,categories:[{id:'a',group:'zz'}]}).categories[0].group===null);
state.level='group';
chk('periodTotals por grupo', ()=>{const t=periodTotals([y]);return t.m.get('g1')===3*H&&t.m.get('__none')===H;});
for(const a of ['resumen','diatipo','semana','progresion','tipos','huecos']){ chk('stats '+a, ()=>{state.analysis=a;state.view='stats';render();return true;}); }
chk('diatipo grupo', ()=>{state.dayCat='g1';return statsDiaTipo([y]).includes('hora a hora')&&statsDiaTipo([y]).includes('Trabajo ▾');});
state.dayFilter='all'; chk('stats todos', ()=>{render();return true;});
state.level='cat'; state.dayCat=null;
chk('ajustes', ()=>viewAjustes().includes('Supercategorías')&&viewAjustes().includes('class="gbar" style="background:#2a78d6"'));
chk('hoy sin supercategorías', ()=>!viewHoy().includes('#2a78d6" title="Trabajo'));
openKindEdit('group','g1'); chk('hoja grupo', ()=>state.catEdit.cats.length===2);
openKindEdit(undefined,'c1'); chk('hoja cat', ()=>state.catEdit.group==='g1');
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const H=3600000, y=dayStart(Date.now()-3*86400000);
data.entries.push({id:'r1',cat:'c1',start:y+9*H,end:y+10*H},{id:'r2',cat:'c1',start:y+12*H,end:y+13*H});
if(!isRest(y)) data.restDays.push(dayKey(y));
state.dayFilter='work'; chk('huecos: descanso fuera con Laborables', gapsOfDay(y).length===0);
state.dayFilter='all'; chk('huecos: descanso dentro con Todos', gapsOfDay(y).length===1);
chk('sin registrar en Registros sigue a cero', unassignedOfDay(y)===0 && unassignedOfDay(y,true)===2*H);
state.dayFilter='work';
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const y=dayStart(Date.now()-86400000);
state.level='group'; chk('día a día pinta supercategorías', statsResumen([y],1).includes('background:#2a78d6'));
state.level='cat';
})();

;(function(){
const chk=(n,f)=>{try{print((f()?'OK  ':'FAIL')+' '+n);}catch(e){print('FAIL '+n+' '+e.message)}};
state.view='stats'; state.analysis='progresion';
chk('datos: dos filas arriba', ()=>{const h=viewStats();return h.includes('class="atabs"')&&h.includes('<option value="26" selected>26 semanas')&&h.includes('data-act="toggle-rest" aria-pressed="false"')&&!h.includes('data-range=');});
for(const sh of ['unitpick']){ state.unitFor='statcat'; state.sheet=sh; chk('hoja '+sh, ()=>{renderSheet();return true;}); }
state.sheet=null; state.analysis='resumen';
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
state.view='stats'; state.range=30; state.level='group'; render();
const v=JSON.parse(storeMap['registrador.v1.view']||'{}');
chk('Datos recuerda lo elegido', v.range===30&&v.level==='group');
chk('nivel con las dos palabras', viewStats().includes('<span class="off" aria-hidden="true">Categorías</span><span class="on" aria-hidden="false">Supercat.</span>'));
state.range=7; state.level='cat'; state.view='hoy'; render();
})();
;(function(){
const chk=(n,f)=>{try{print((f()?'OK  ':'FAIL')+' '+n);}catch(e){print('FAIL '+n+' '+e.message)}};
const H=3600000, y=dayStart(Date.now()-5*86400000);
data.entries.push({id:'h1',cat:'c1',start:y+9*H,end:y+10*H},{id:'h2',cat:'c1',start:y+12*H,end:y+13*H});
state.level='cat'; state.dayFilter='work';
chk('huecos en Día', ()=>{const h=statsDiaTipoCat([y],'__gaps');return h.includes('hora a hora')&&unitSpans(y,'__gaps').length===1;});
chk('huecos en Progreso', ()=>{state.statCat='__gaps';state.weeks=12;return statsProgresion().includes('Huecos ▾');});
chk('botón Con 🌴', ()=>viewStats().includes('>Con 🌴</button>'));
state.statCat=null;
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const d1=dayStart(Date.now())-2*86400000+3600000*12, d2=d1-86400000;
data.invalidDays=[]; data.restDays=[]; toggleInvalid(d1);
state.withInvalid=false; chk('no válido fuera de Datos', filterDays([d1,d2]).length===1);
state.withInvalid=true; chk('Con ⚠️ lo incluye', filterDays([d1,d2]).length===2);
state.withInvalid=false; toggleInvalid(d1); chk('desmarcar', !isInvalid(d1));
try{ state.view='stats'; viewStats(); chk('viewStats con ⚠️', viewStats().includes('toggle-invalid')); }catch(e){print('FAIL viewStats '+e.message)}
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const ds=dayStart(Date.now())-3*86400000+3600000*12; data.invalidDays=[];
data.entries=data.entries.filter(e=>!(e.start<dayEnd(ds)&&endOf(e)>ds)); data.entries.push({id:'lw',cat:'c1',start:ds+8*3600000,end:ds+10*3600000});
chk('día con 2 h es bajo', lowDays([ds]).length===1 && Math.round(coveredOfDay(ds)/3600000)===2);
chk('aviso en Datos', lowDaysHTML([ds]).includes('mark-low-invalid'));
data.invalidDays.push(dayKey(ds)); chk('marcado ya no avisa', lowDays([ds]).length===0); data.invalidDays=[];
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const ds=dayStart(Date.now())-5*86400000+3600000*12, H=3600000;
data.entries=data.entries.filter(e=>e.cat!=='c8'); data.entries.push({id:'n1',cat:'c8',start:ds-H,end:ds+7*H},{id:'n2',cat:'c8',start:ds+15*H,end:ds+16*H});
chk('noche: 23:00–7:00, sin la siesta', nightOf(ds,'c8')===8*H);
chk('reconoce la categoría del sueño', sleepCat()==='c8');
})();
;(function(){
const chk=(n,c)=>print((c?'OK  ':'FAIL')+' '+n);
const ds=dayStart(Date.now())-40*86400000+3600000*12;
data.dayNotes={}; data.dayNotes[dayKey(ds)]=[{id:'x1',text:'nota de prueba',t:0}];
state.selDay=dayStart(ds); let h=''; try{ h=viewRegistros(); }catch(e){ print('FAIL viewRegistros '+e.message); }
chk('Registros: nota y selector de fecha', h.includes('nota de prueba') && h.includes('id="dayPick"'));
chk('botones solo icono', restBtn(ds).includes('>🌴</button>') && invalidBtn(ds).includes('>⚠️</button>'));
data.ratings=[{id:'rz',name:'Foco',color:'#000',icon:'',archived:false,desc:'1 disperso · 5 absorto'}];
chk('descripción solo tras ⓘ', ratingsHTML(ds).includes('data-rateinfo="rz"') && !ratingsHTML(ds).includes('>1 disperso'));
chk('notas antiguas en texto pasan a lista', Array.isArray(migrate({dayNotes:{'2026-01-01':'hola'}}).dayNotes['2026-01-01']));
state.rateInfo='rz'; chk('recuadro de qué mide abierto', ratingsHTML(ds).includes('rateinfo-box')); state.rateInfo=null; chk('cerrado por defecto', !ratingsHTML(ds).includes('rateinfo-box'));
chk('migrate añade dayNotes', typeof migrate({}).dayNotes==='object');
// Mover el inicio de lo que corre por encima de otro registro no lo pisa: solo cuenta el intervalo al finalizar.
(function(){
  const d0=dayStart(Date.now()), H=3600000, a=d0+12*H, b=d0+13*H;
  data.entries=[{id:'p',cat:'c1',start:a,end:b},{id:'r',cat:'c2',start:roundTo(Date.now()),end:null}];
  setRunningStart(d0+9*H); setRunningStart(d0+9*H);
  chk('mover el inicio no pisa el registro de 12 a 13', data.entries.find(e=>e.id==='p').end===b);
  stopRunningAt(d0+10*H);
  chk('finalizar a las 10 deja intacto el de 12 a 13', (()=>{const p=data.entries.find(e=>e.id==='p');return p&&p.start===a&&p.end===b;})());
  data.entries=[{id:'p',cat:'c1',start:a,end:b},{id:'r',cat:'c2',start:d0+9*H,end:null}];
  stopRunningAt(d0+12*H+30*60000);
  chk('si al finalizar sí solapa, se recorta', data.entries.find(e=>e.id==='p').start===d0+12*H+30*60000);
  data.entries=[];
})();
// Subcategorías
(function(){
  const c=data.categories[0]; c.subs=[{id:'s1',name:'Lectura'},{id:'s2',name:'Clases',archived:true}]; c.defSub='s1';
  chk('defSub da la ★', defSub(c.id)==='s1');
  c.defSub='s2'; chk('una archivada no es la por defecto', defSub(c.id)==='s1');
  chk('activeSubs oculta las archivadas', activeSubs(c.id).length===1);
  chk('migrate conserva subcategorías', migrate({categories:[{id:'x',name:'X',subs:[{id:'a',name:'A'}]}]}).categories[0].defSub==='a');
  delete c.subs; delete c.defSub;
})();
})();
