// Read-only file preview. No write client, storage, or historical-ID fallback.
const MAX=1024*1024;
const required=['rider id','contract name','city name','working days','completed deliveries','actual working hours'];
const normalize=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
const idRx=/^[0-9]{1,64}$/;
const hoursRx=/^[0-9]{1,2}(?:\.[0-9]{1,12})?$/;
const code=(n)=>{throw Error(n);};
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const dayOk=(s)=>/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function csv(text){
 if(typeof text!=='string'||text.length>MAX||text.includes('\ufffd'))code('file');
 const rows=[];let row=[],cell='',quote=false,closed=false;
 const push=()=>{row.push(cell);if(row.length>80)code('file');cell='';closed=false;};
 const line=()=>{push();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>501)code('count');};
 const t=text.replace(/^\uFEFF/,'');
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(quote){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++;}else{quote=false;closed=true;}}else cell+=c;continue;}
  if(c===','){push();continue;}
  if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;line();continue;}
  if(closed)code('file');
  if(c==='"'){if(cell!=='')code('file');quote=true;}else cell+=c;
 }
 if(quote)code('file');if(cell||row.length||closed)line();return rows;
}
export function readDaily(text,{day,confirmed}){
 if(!confirmed||!dayOk(day))code('confirm');
 const [raw,...records]=csv(text);
 if(!raw||!records.length)code('count');
 const h=raw.map(normalize),key=x=>x==='work days'?'working days':x;
 const cols=h.map(key);const dates=['date','workday','work day','day'];
 if(required.some(x=>cols.filter(y=>y===x).length!==1)||cols.filter(x=>dates.includes(x)).length>1)code('headers');
 const at=Object.fromEntries(required.map(x=>[x,cols.indexOf(x)])),dateIdx=cols.findIndex(x=>dates.includes(x));
 const clean=(r,i)=>(r[i]??'').trim();
 const c=clean(records[0],at['contract name']),city=clean(records[0],at['city name']);
 if(!/^[A-Za-z0-9_-]{1,100}$/.test(c)||!city||city.length>100||/[\x00-\x1f\x7f]/.test(city)||records.some(r=>r.length!==h.length||clean(r,at['contract name'])!==c||clean(r,at['city name'])!==city))code('scope');
 const seen=new Map();for(const r of records){const id=clean(r,at['rider id']);seen.set(id,1+(seen.get(id)||0));}
 const ready=[],held=[];
 for(const [i,r] of records.entries()){
  const position=i+1,id=clean(r,at['rider id']),orders=clean(r,at['completed deliveries']),hours=clean(r,at['actual working hours']);
  const work=clean(r,at['working days']);let why='';
  if(!idRx.test(id))why='id';else if(seen.get(id)!==1)why='duplicate';
  else if(!/^1(?:\.0+)?$/.test(work))why='duration';else if(dateIdx!==-1&&clean(r,dateIdx)!==day)why='date';
  else if(!/^\d{1,3}$/.test(orders)||!hoursRx.test(hours)||Number(hours)>24)why='values';
  if(why)held.push({position,why});else ready.push({position,id,orders:Number(orders),hours});
 }
 return {day,contract:c,city,dateInFile:dateIdx!==-1,ready,held};
}
export function compareDaily(parsed,{ids,canon,account,verifiedScopes,existing}){
 if(!ids||typeof ids!=='object'||Array.isArray(ids))code('roster');
 const bound=new Map(),aliases=ids.__alias;
 for(const [name,id] of Object.entries(ids)){
  if(name.startsWith('__')||own(aliases,name)||canon(name)!==name)continue;
  // An unsafe JS number could have lost digits; do not make up an identity.
  const k=typeof id==='string'?id.trim():Number.isSafeInteger(id)&&id>=0?String(id):'';
  if(!idRx.test(k))continue;
  const a=bound.get(k)||[];a.push(name);bound.set(k,a);
 }
 const dayRows=new Map();for(const r of existing||[]){
  if(r.date!==parsed.day||String(r.co??'')!==account||typeof r.courier!=='string')continue;
  const k=canon(r.courier.trim()),a=dayRows.get(k)||[];a.push(r);dayRows.set(k,a);
 }
 const roster=verifiedScopes?.find(s=>s.account===account&&s.contract===parsed.contract&&s.city===parsed.city);
 const held=[...parsed.held],results=[];
 for(const item of parsed.ready){
  const names=bound.get(item.id)||[];
  if(names.length!==1){held.push({position:item.position,why:names.length?'ambiguous':'unmapped'});continue;}
  const name=names[0];
  // Only an already-verified account-specific Rider Id roster can make a row comparable.
  if(!roster||!roster.riderIds.includes(item.id)){held.push({position:item.position,why:'account',sourceOrders:item.orders,sourceHours:item.hours});continue;}
  const matches=dayRows.get(name)||[];
  if(matches.length>1){held.push({position:item.position,why:'existing'});continue;}
  const current=matches[0];const previousHours=current?.hours==null||current.hours===''?null:Number(current.hours);
  const previousOrders=current?.orders==null||current.orders===''?null:Number(current.orders);
  const status=!current?'new':(item.orders===previousOrders&&Number(item.hours)===previousHours)?'same':'diff';
  results.push({position:item.position,name,orders:item.orders,hours:item.hours,previousOrders,previousHours,status});
 }
 return {results,held:held.sort((a,b)=>a.position-b.position)};
}
const why={file:'الملف ناقص أو مش CSV سليم.',headers:'ناقص أعمدة Rider Id، العقد، المدينة، أيام العمل، الطلبات المكتملة أو الساعات الفعلية، أو عمود مكرر.',scope:'اختار ملف لحساب/عقد ومدينة واحدة، بأعمدة كاملة.',count:'اختار ملف فيه من ١ إلى ٥٠٠ صف.',confirm:'أكد اليوم أولًا.',roster:'تعذّر التحقق من قائمة الأرقام الحالية.',id:'رقم المندوب غير صالح.',duplicate:'رقم مكرر في الملف.',duration:'أيام العمل لا تساوي يومًا واحدًا.',date:'تاريخ الصف مختلف عن اليوم المختار.',values:'الطلبات أو الساعات غير صالحة.',ambiguous:'الرقم مكرر بين المناديب الحاليين.',unmapped:'مفيش رقم حالي مطابق.',account:'الرقم موجود في القائمة الحالية، لكن ربطه بالعقد والمدينة المختارين غير مؤكد.',existing:'فيه أكثر من تسجيل لنفس المندوب في هذا اليوم.'};
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e;};
export function mountSheetDaily(host,{day,account,accountLabel,current,readCurrentIds,existing,verifiedScopes,canon}){
 const card=el('details'),title=el('summary','معاينة تقرير هنقر برقم المندوب (CSV)');card.className='card sheet-rider-daily';
 const hint=el('p','للمراجعة فقط. لن يتغير سجل اليوم أو الشيت. صفوف العقد أو الرقم غير المؤكد تظل معلّقة.');hint.className='sub';
 const info=el('p',`${day} · ${accountLabel}`);info.className='sub';
 const confirmation=el('label'),box=el('input');box.type='checkbox';confirmation.className='sheet-rider-confirm';confirmation.append(box,el('span','أكدت إن الملف مصدّر لهذا اليوم فقط ولهذا الحساب.'));
 const pickLabel=el('label','ملف الأداء اليومي CSV'),file=el('input');file.type='file';file.accept='.csv,text/csv';file.disabled=true;pickLabel.append(file);
 const msg=el('p');msg.setAttribute('role','status');const out=el('div');out.className='sheet-rider-results';
 card.append(title,hint,info,confirmation,pickLabel,msg,out);host.replaceChildren(card);let epoch=0;
 box.addEventListener('change',()=>{epoch++;file.disabled=!box.checked;file.value='';out.replaceChildren();msg.textContent='';});
 file.addEventListener('change',async()=>{
  const seq=++epoch,f=file.files?.[0];out.replaceChildren();file.value='';if(!f||!box.checked)return;
  const here=()=>seq===epoch&&box.checked&&host.isConnected&&current();
  if(!here())return;
  if(!/\.csv$/i.test(f.name)||f.size>MAX){msg.textContent='اختار ملف CSV أصغر من ١ ميجابايت.';return;}
  msg.textContent='بنتحقق من الملف وقائمة الأرقام الحالية، من غير حفظ…';
  try{
   const parsed=readDaily(await f.text(),{day,confirmed:box.checked});if(!here())return;
   if(!parsed.ready.length){msg.textContent='مفيش صفوف صالحة للمراجعة. لم يُحفظ شيء.';render(parsed,{results:[],held:parsed.held});return;}
   const ids=await readCurrentIds();if(!here())return;
   const result=compareDaily(parsed,{ids,account,existing,verifiedScopes,canon});
   msg.textContent=`معاينة: ${result.results.length} صف قابل للمقارنة · ${result.held.length} صف معلّق. لم يُحفظ شيء.`;render(parsed,result);
  }catch(e){if(here())msg.textContent=why[e.message]||why.roster;}
 });
 function render(parsed,result){
  out.append(el('p',`نطاق الملف: ${parsed.contract} · ${parsed.city}. ${parsed.dateInFile?'راجعت تاريخ كل صف.':'الملف فيه عدد أيام العمل فقط. التاريخ حسب تأكيدك.'}`));
  const items=el('ul');for(const r of result.results){const status={same:'مطابق',diff:'فيه فرق',new:'في الملف فقط'}[r.status];
   const prior=r.status==='new'?'':` · المسجّل: ${r.previousOrders??'ناقص'} طلب، ${r.previousHours??'ناقص'} ساعة`;
   items.append(el('li',`صف ${r.position} · ${r.name} · ${r.orders} طلب، ${r.hours} ساعة في الملف${prior} · ${status}`));}
  for(const r of result.held){const source=r.sourceOrders==null?'':` · من الملف: ${r.sourceOrders} طلب، ${r.sourceHours} ساعة`;items.append(el('li',`صف ${r.position} · ${why[r.why]}${source}`));}out.append(items);
 }
}
if(typeof window!=='undefined')window.mountSheetDaily=mountSheetDaily;
