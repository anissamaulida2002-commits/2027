'use strict';
const YEAR = 2027;
const TZ = 'Asia/Jakarta';
const KEY = 'one-day-2027.v1';
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const GOALS = [
  { id:'workout', title:'Workout', icon:'↗', target:150, unit:'days', score:e=>Number(e.workout) },
  { id:'sugar', title:'Sugar-free', icon:'◇', target:150, unit:'days', score:e=>Number(!e.sugar) },
  { id:'korean', title:'Korean study', icon:'한', target:12000, unit:'hrs', score:e=>e.korean },
  { id:'coffee', title:'Coffee-free', icon:'☕', target:120, unit:'days', score:e=>Number(!e.coffee) }
];
const $ = id => document.getElementById(id);
const dateFmt = new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
const longDateFmt = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const isoToday = () => { const p = Object.fromEntries(dateFmt.formatToParts(new Date()).map(x=>[x.type,x.value])); return p.year+'-'+p.month+'-'+p.day; };
const dateKey = (month,day) => YEAR+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
const weekdayDate = key => longDateFmt.format(new Date(key+'T12:00:00Z'));
const prevDay = key => {const d=new Date(key+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);};
const validKey = k => typeof k==='string' && /^2027-\d{2}-\d{2}$/.test(k) && !isNaN(Date.parse(k+'T12:00:00Z')) && new Date(k+'T12:00:00Z').toISOString().slice(0,10)===k && k<=isoToday();
const validEntry = e => e && typeof e.workout==='boolean' && typeof e.sugar==='boolean' && typeof e.coffee==='boolean' && Number.isInteger(e.korean) && e.korean>=0 && e.korean<=1440 && typeof e.savedAt==='string' && !isNaN(Date.parse(e.savedAt));
let entries = {};
let observedToday = isoToday();
const defaultDate = () => isoToday() > '2027-12-31' ? '2027-12-31' : isoToday();
let date = defaultDate();
let dialogDate = null;
let toastTimer;
let storageIssue = false;
function sanitized(source){
  const result = {};
  if (!source || typeof source!=='object' || Array.isArray(source)) return result;
  for(const [k,e] of Object.entries(source)) if(validKey(k)&&validEntry(e)) result[k]={workout:e.workout,sugar:e.sugar,korean:e.korean,coffee:e.coffee,savedAt:e.savedAt};
  return result;
}
try {const stored=localStorage.getItem(KEY);if(stored)entries=sanitized(JSON.parse(stored));} catch(e){storageIssue=true;}
function writeEntries(next){
  try{localStorage.setItem(KEY,JSON.stringify(next));entries=next;storageIssue=false;return true;}catch(e){notify('Could not save. Check whether browser storage is available.');return false;}
}
function notify(message){
  $('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3600);
}
function formatHours(minutes){return (Math.round(minutes/60*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});}
function duration(minutes){const h=Math.floor(minutes/60),m=minutes%60;return (h?h+' hr'+(h>1?'s':''):'')+(h&&m?' ':'')+(m?m+' min':'')||'0 min';}
const form = $('checkin');
function radio(name){return form.querySelector('input[name="'+name+'"]:checked')?.value ?? null;}
function select(name,value){const el=form.querySelector('input[name="'+name+'"][value="'+value+'"]');if(el)el.checked=true;}
function minutesAnswer(){
  const answer=radio('korean');
  if(answer===null)return null;
  const raw=answer==='custom'?$('custom-minutes').value:answer;
  if(String(raw).trim()==='')return null;
  const value=Number(raw);
  return Number.isInteger(value)&&value>=0&&value<=1440?value:null;
}
function formState(){
  const w=radio('workout'),s=radio('sugar'),k=minutesAnswer(),c=radio('coffee');
  return {workout:w===null?null:w==='yes',sugar:s===null?null:s==='yes',korean:k,coffee:c===null?null:c==='yes'};
}
function updateForm(){
  const state=formState();
  const count=Object.values(state).filter(v=>v!==null).length;
  const custom=radio('korean')==='custom';
  $('custom-time').hidden=!custom;
  $('custom-conversion').textContent=custom&&state.korean!==null?duration(state.korean):'';
  $('answered-count').textContent=count+'/4';
  $('completion-fill').style.width=(count*25)+'%';
  const saved=entries[date];
  $('save-button').disabled=count!==4;
  const isToday = date===isoToday();
  $('summary-status').textContent=saved?(isToday?'Checked in today ✓':'Check-in saved ✓'):(isToday?"Today's check-in":'Past-day check-in');
  $('summary-note').textContent=saved?'You can update the saved answers.':'Answer all four questions to save.';
  $('save-button').innerHTML=(saved?'Update check-in':isToday?'Save today’s check-in':'Save past-day check-in')+' <span aria-hidden="true">→</span>';
  $('form-note').textContent=count===4?'Ready to save. Your pixels will appear in Progress.':'Every question needs an answer, even if it’s no.';
}
function loadDay(key = date){
  date = validKey(key) ? key : defaultDate();
  const now = isoToday();
  observedToday = now;
  $('today-date').textContent=weekdayDate(date);
  const dayPhrase=date===now?'today':'that day';
  $('workout-question').textContent='Did you work out '+dayPhrase+'?';
  $('sugar-question').textContent='Did you have sugar '+dayPhrase+'?';
  $('coffee-question').textContent='Did you have coffee '+dayPhrase+'?';
  const active=validKey(date);
  $('date-selection').hidden = !active;
  $('log-date').max = now < '2027-12-31' ? now : '2027-12-31';
  $('log-date').value = active ? date : '';
  $('return-today').disabled = !validKey(now) || date === now;
  form.hidden=!active;$('year-closed').hidden=active;$('check-summary').hidden=!active;
  form.reset();
  const saved=entries[date];
  if(saved){
    select('workout',saved.workout?'yes':'no');select('sugar',saved.sugar?'yes':'no');select('coffee',saved.coffee?'yes':'no');
    if([0,30,60,90,120].includes(saved.korean))select('korean',String(saved.korean));else{select('korean','custom');$('custom-minutes').value=saved.korean;}
  }
  updateForm();
}
$('log-date').addEventListener('change',()=>{
  const next=$('log-date').value;
  if(!validKey(next)){ $('log-date').value=date; notify('Choose a date in 2027 that is today or earlier.'); return; }
  loadDay(next);
});
$('return-today').addEventListener('click',()=>loadDay(isoToday()));
function refreshDay(){
  const now = isoToday();
  if(now!==observedToday){const wasToday=date===observedToday;loadDay(wasToday?defaultDate():date);renderProgress();}
}
form.addEventListener('change',updateForm);
$('custom-minutes').addEventListener('input',updateForm);
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!validKey(date)){loadDay();notify('Choose a valid date in 2027. Future dates are locked.');return;}
  const state=formState();
  if(Object.values(state).some(v=>v===null)){notify('Please answer all four questions.');return;}
  if(writeEntries({...entries,[date]:{...state,savedAt:new Date().toISOString()}})){
    updateForm();renderProgress();location.hash='progress';notify('Check-in saved. Progress updated!');
  }
});
function totals(goal){return Object.values(entries).reduce((sum,entry)=>sum+goal.score(entry),0);}
function metricValue(n,unit){return unit==='hrs'?formatHours(n):String(n);}
function currentStreak(){
  const today=isoToday();
  if(today<'2027-01-01')return 0;
  let cursor=today>'2027-12-31'?'2027-12-31':today;
  if(cursor===today&&!entries[cursor])cursor=prevDay(cursor);
  let count=0;while(entries[cursor]){count++;cursor=prevDay(cursor);}
  return count;
}
function setMetric(id,num,suffix){const el=$(id);el.replaceChildren(document.createTextNode(String(num)));const span=document.createElement('span');span.textContent=suffix;el.append(span);}
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function showDay(key){
  const e=entries[key];if(!e)return;
  dialogDate=key;
  $('dialog-date').textContent=weekdayDate(key);
  const details=$('dialog-details');details.replaceChildren();
  [['Worked out',e.workout?'Yes':'No'],['Had sugar',e.sugar?'Yes':'No'],['Korean study',duration(e.korean)],['Had coffee',e.coffee?'Yes':'No']].forEach(([name,value])=>{
    const row=el('div','detail-row');row.append(el('span','',name),el('span','',value));details.append(row);
  });
  const d=$('day-dialog');if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
}
function calendar(goal){
  const grid=el('div','pixel-calendar');grid.setAttribute('aria-label',goal.title+' daily calendar for 2027');
  grid.append(el('span','date-axis',''));
  for(let day=1;day<=31;day++) grid.append(el('span','date-axis',[1,5,10,15,20,25,31].includes(day)?day:''));
  const currentMonth=isoToday().slice(0,7);
  MONTHS.forEach((month,m)=>{
    grid.append(el('span','month-label'+(currentMonth===dateKey(m,1).slice(0,7)?' current-month':''),month));
    const days=new Date(Date.UTC(YEAR,m+1,0)).getUTCDate();
    for(let d=1;d<=31;d++){
      const key=dateKey(m,d), entry=d<=days?entries[key]:null;
      if(!entry){const blank=el('span','pixel');blank.setAttribute('aria-hidden','true');grid.append(blank);continue;}
      const value=goal.score(entry);
      const pixel=el('button','pixel logged'+(value===0?' miss':goal.id==='korean'&&value<120?' partial':''));
      pixel.type='button';
      if(goal.id==='korean'&&value>0)pixel.style.setProperty('--strength',Math.round(30+Math.min(value/120,1)*70)+'%');
      const result=goal.id==='korean'?duration(value):value?'accomplished':'logged, not met';
      pixel.setAttribute('aria-label',weekdayDate(key)+': '+goal.title+', '+result);
      pixel.title=weekdayDate(key)+': '+result;pixel.addEventListener('click',()=>showDay(key));grid.append(pixel);
    }
  });
  return grid;
}
function renderProgress(){
  setMetric('logged-days',Object.keys(entries).length,' / 365');const streak=currentStreak();setMetric('streak',streak,streak===1?' day':' days');setMetric('goals-reached',GOALS.filter(g=>totals(g)>=g.target).length,' / 4');
  const cards=$('goal-cards');cards.replaceChildren();
  for(const goal of GOALS){
    const total=totals(goal),remaining=Math.max(0,goal.target-total),percent=Math.round(total/goal.target*100);
    const card=el('article','goal-card '+goal.id);
    const header=el('div','goal-header'),heading=el('div','goal-heading'),copy=el('div');
    const icon=el('span','q-icon',goal.icon);icon.setAttribute('aria-hidden','true');
    copy.append(el('h2','',goal.title),el('p','',goal.target===12000?'200 hours this year':goal.target+' days this year'));
    heading.append(icon,copy);header.append(heading,el('span','percent',percent+'%'));card.append(header);
    const metric=el('div','goal-value',metricValue(total,goal.unit));
    metric.append(el('span','',' / '+metricValue(goal.target,goal.unit)+' '+goal.unit));card.append(metric);
    const track=el('div','goal-track');track.setAttribute('role','progressbar');track.setAttribute('aria-label',goal.title+' progress');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(goal.target));track.setAttribute('aria-valuenow',String(Math.min(total,goal.target)));
    const fill=el('div');fill.style.width=Math.min(100,total/goal.target*100)+'%';track.append(fill);card.append(track);
    card.append(el('p','goal-remaining',remaining===0?'Goal reached!':metricValue(remaining,goal.unit)+' '+goal.unit+' to go'));
    card.append(calendar(goal));
    card.append(el('p','calendar-note',goal.id==='korean'?'Darker color = more minutes • tap a logged pixel for details':'Tap a logged pixel to see the day’s check-in.'));
    cards.append(card);
  }
}
function route(){
  let page=location.hash.slice(1);if(!['today','progress','settings'].includes(page))page='today';
  refreshDay();
  if(page==='progress')renderProgress();
  for(const p of ['today','progress','settings']){$(p+'-page').hidden=p!==page;}
  document.querySelectorAll('.nav-link').forEach(nav=>{if(nav.dataset.page===page)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');});
  window.scrollTo({top:0,behavior:'instant'});
}
$('settings-button').addEventListener('click',()=>location.hash='settings');
$('view-progress').addEventListener('click',()=>location.hash='progress');
$('close-dialog').addEventListener('click',()=>$('day-dialog').close());
$('edit-day').addEventListener('click',()=>{if(dialogDate&&validKey(dialogDate)){$('day-dialog').close();loadDay(dialogDate);location.hash='today';}});
$('day-dialog').addEventListener('click',e=>{if(e.target===$('day-dialog'))$('day-dialog').close();});
$('export-button').addEventListener('click',()=>{
  const backup={app:'one-day',schema:1,year:YEAR,exportedAt:new Date().toISOString(),entries};
  const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='one-day-2027-backup-'+isoToday()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  notify('Backup prepared.');
});
$('import-file').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
    if(file.size>1000000)throw Error('File too large');
    const backup=JSON.parse(await file.text());
    if(backup.app!=='one-day'||backup.schema!==1||backup.year!==YEAR||!backup.entries||typeof backup.entries!=='object'||Array.isArray(backup.entries))throw Error('Invalid backup');
    const incoming=sanitized(backup.entries);
    if(Object.keys(incoming).length!==Object.keys(backup.entries).length)throw Error('Invalid entry or future date');
    const next={...entries};let count=0;
    for(const [k,v] of Object.entries(incoming)){if(!next[k]||Date.parse(v.savedAt)>Date.parse(next[k].savedAt)){next[k]=v;count++;}}
    if(writeEntries(next)){loadDay();renderProgress();notify(count+' check-in'+(count===1?'':'s')+' restored.');}
  }catch(e){notify('Invalid backup. Choose an exported One Day 2027 JSON file.');}finally{e.target.value='';}
});
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{if(e.key===KEY){try{entries=sanitized(JSON.parse(e.newValue||'{}'));loadDay();renderProgress();}catch{notify('Could not read updated check-ins.');}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay();});
setInterval(refreshDay,30000);
loadDay();renderProgress();route();
if(storageIssue)notify('Could not read the previous check-ins. Try restoring a backup.');
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{ /* online app remains usable */ });
