(function(root){
'use strict';
const SUBJECTS={
 'SEC 101':{name:'Analytical Reasoning and Aptitude Skills – I',short:'Reasoning & aptitude',color:'#b25623',bg:'#fff0e5'},
 'CSE 101':{name:'Fundamentals of Computing and Programming in C',short:'Computing & programming',color:'#3862bd',bg:'#edf2ff'},
 'FIC 125':{name:'Economics for Engineers',short:'Economics for engineers',color:'#24795c',bg:'#e8f5ee'},
 'AEC 101':{name:'Art of Listening, Speaking and Reading Skills',short:'Communication skills',color:'#8d4fab',bg:'#f5edfb'},
 'FIC 103':{name:'Calculus for Engineers',short:'Calculus for engineers',color:'#a07117',bg:'#fff5d9'}
};
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function today(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
function clock(now=new Date()){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);return minutes(p);}
function addDays(date,n){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function weekday(date){return new Date(date+'T12:00:00Z').getUTCDay();}
function monday(date){return addDays(date,-((weekday(date)+6)%7));}
function minutes(time){const [h,m]=time.split(':').map(Number);return h*60+m;}
function duration(e){const d=minutes(e.end)-minutes(e.start);return d>0?d:d+1440;}
function uid(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'e'+Date.now().toString(36)+Math.random().toString(36).slice(2);}
function seed(){const rows=[[1,9,'SEC 101','V 204'],[1,11,'CSE 101','V 106'],[1,12,'CSE 101','V 106'],[1,14,'FIC 125','V 204'],[1,15,'FIC 125','V 204'],[2,9,'SEC 101','V 204'],[2,10,'SEC 101','V 204'],[2,11,'CSE 101','V 403'],[2,12,'CSE 101','V 403'],[3,9,'CSE 101','V 204'],[3,10,'CSE 101','V 204'],[4,13,'AEC 101','V 204'],[4,14,'AEC 101','V 204'],[4,15,'FIC 103','V 204'],[5,9,'FIC 125','V 204'],[5,10,'FIC 103','V 204'],[5,11,'FIC 103','V 204'],[5,12,'CSE 101','V 204']];return {version:1,events:rows.map(([day,h,subject,room],i)=>({id:'class-'+i,title:SUBJECTS[subject].short,subject,room,category:'Class',date:'2026-09-01',start:String(h).padStart(2,'0')+':00',end:String(h).padStart(2,'0')+':50',days:[day],until:null,notes:'',reminder:null,exceptions:{}})),tasks:[],completions:{},settings:{theme:'light',hour24:false,reminders:false}};}
function baseOccurs(e,date){return date>=e.date&&(!e.until||date<=e.until)&&(e.days.length?e.days.includes(weekday(date)):date===e.date);}
function occurs(events,date){const out=[];for(const e of events){if(baseOccurs(e,date)&&!Object.prototype.hasOwnProperty.call(e.exceptions,date)){out.push({...e,date,anchor:date,key:e.id+'~'+date});}for(const [anchor,x]of Object.entries(e.exceptions)){if(x&&x.date===date)out.push({...e,...x,id:e.id,anchor,key:e.id+'~'+anchor});}}return out.sort((a,b)=>a.start.localeCompare(b.start)||a.title.localeCompare(b.title));}
function itemsForDay(events,date){return [...occurs(events,addDays(date,-1)).filter(e=>minutes(e.end)<minutes(e.start)).map(e=>({...e,carry:true})),...occurs(events,date)];}
function range(e,viewDate){let start=minutes(e.start);if(e.date<viewDate)start-=1440;else if(e.date>viewDate)start+=1440;return [start,start+duration(e)];}
function conflicts(events,candidate,excludeKey){const all=[...occurs(events,addDays(candidate.date,-1)),...occurs(events,candidate.date),...occurs(events,addDays(candidate.date,1))];const [a,b]=range(candidate,candidate.date);return all.filter(e=>e.key!==excludeKey).filter(e=>{const [c,d]=range(e,candidate.date);return a<d&&c<b;});}
function applyEvent(data,original,anchor,next,scope='only'){const copy=structuredClone(data);if(!original){copy.events.push({...next,id:uid(),exceptions:{},until:null});return copy;}const e=copy.events.find(x=>x.id===original.id);if(!e)throw new Error('Activity no longer exists. Reopen it and try again.');if(scope==='only'||!e.days.length){if(!e.days.length){if(next)Object.assign(e,next);else copy.events=copy.events.filter(x=>x.id!==e.id);}else e.exceptions[anchor]=next?{...next}:null;return copy;}const oldUntil=e.until;e.until=addDays(anchor,-1);const futureExceptions=Object.fromEntries(Object.entries(e.exceptions).filter(([d])=>d>=anchor));delete futureExceptions[anchor];e.exceptions=Object.fromEntries(Object.entries(e.exceptions).filter(([d])=>d<anchor));if(next){const id=uid();copy.events.push({...next,id,until:oldUntil,exceptions:futureExceptions});for(const k of Object.keys(copy.completions)){if(k.startsWith(e.id+'~')&&k.slice(e.id.length+1)>=anchor){copy.completions[id+k.slice(e.id.length)]=copy.completions[k];delete copy.completions[k];}}}return copy;}
function dayPlan(events,date,start=360,end=1380){const all=itemsForDay(events,date);const items=all.filter(e=>{const [a,b]=range(e,date);return a<end&&b>start;}).sort((a,b)=>range(a,date)[0]-range(b,date)[0]);const blocks=[];let cursor=start,occupied=0;for(const e of items){const [a,b]=range(e,date),from=Math.max(start,a),to=Math.min(end,b);if(from>cursor)blocks.push({type:'free',start:cursor,end:from});occupied+=Math.max(0,to-Math.max(cursor,from));blocks.push({type:'activity',start:from,end:to,event:e});cursor=Math.max(cursor,to);}if(cursor<end)blocks.push({type:'free',start:cursor,end});return {start,end,items,blocks,occupied,free:end-start-occupied,outside:all.filter(e=>!items.some(x=>x.key===e.key))};}
function weekReview(data,start){if(!validDate(start))throw new Error('Choose a valid week.');const days=Array.from({length:7},(_,i)=>{const date=addDays(monday(start),i);const items=occurs(data.events,date).map(e=>({...e,status:data.completions[e.key]||'pending'}));const completed=items.filter(e=>e.status==='completed').length,skipped=items.filter(e=>e.status==='skipped').length;return {date,items,total:items.length,completed,skipped,pending:items.length-completed-skipped,recorded:completed+skipped,rate:items.length?Math.round(completed/items.length*100):null};});const totals=days.reduce((a,d)=>{for(const k of ['total','completed','skipped','pending','recorded'])a[k]+=d[k];return a;},{total:0,completed:0,skipped:0,pending:0,recorded:0});return {start:monday(start),end:addDays(monday(start),6),days,...totals,rate:totals.total?Math.round(totals.completed/totals.total*100):null};}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;}
function validate(data){const str=(s,max)=>typeof s==='string'&&s.length<=max;const time=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);const event=e=>e&&str(e.title,180)&&e.title.trim()&&validDate(e.date)&&time(e.start)&&time(e.end)&&e.start!==e.end&&Array.isArray(e.days)&&e.days.length<=7&&e.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)&&str(e.notes,4000)&&str(e.room,120)&&str(e.category,40)&&str(e.subject,40)&&(e.reminder===null||[0,5,10,15,30,60].includes(e.reminder));
 if(!data||data.version!==1||!Array.isArray(data.events)||data.events.length>10000||!Array.isArray(data.tasks)||data.tasks.length>10000||!data.completions||typeof data.completions!=='object'||Array.isArray(data.completions))throw new Error('This file is not a valid My Daily Planner backup.');
 const ids=new Set();for(const e of data.events){if(!event(e)||!str(e.id,100)||ids.has(e.id)||(e.until!==null&&!validDate(e.until))||!e.exceptions||typeof e.exceptions!=='object'||Array.isArray(e.exceptions))throw new Error('The backup contains an invalid activity.');ids.add(e.id);for(const [date,x]of Object.entries(e.exceptions)){if(!validDate(date)||(x!==null&&!event(x)))throw new Error('The backup contains an invalid repeat exception.');}}
 const taskIds=new Set();for(const t of data.tasks){if(!t||!str(t.id,100)||taskIds.has(t.id)||!str(t.title,180)||!t.title.trim()||!str(t.subject,40)||!['Assignment','Study','Other'].includes(t.type)||!validDate(t.due)||typeof t.done!=='boolean'||!str(t.notes,4000))throw new Error('The backup contains an invalid task.');taskIds.add(t.id);}
 for(const [key,status]of Object.entries(data.completions)){if(!str(key,120)||!['completed','skipped','pending'].includes(status))throw new Error('Invalid completion history.');}
 if(data.reviews!==undefined){if(!data.reviews||typeof data.reviews!=='object'||Array.isArray(data.reviews))throw new Error('Invalid weekly reflections.');for(const [date,r]of Object.entries(data.reviews)){if(!validDate(date)||monday(date)!==date||!r||!str(r.wentWell,2000)||!str(r.improve,2000))throw new Error('Invalid weekly reflection.');}}
 const s=data.settings;if(!s||!['light','dark','system'].includes(s.theme)||typeof s.hour24!=='boolean'||typeof s.reminders!=='boolean')throw new Error('The backup contains invalid settings.');return data;
}
const DAILY_QUOTES=[
 'Follow your plan, not your mood.',
 'One focused hour is a promise kept to your future self.',
 'Start small. Show up. Repeat.',
 'Make today a little better than yesterday.',
 'Your next small step matters more than a perfect plan.',
 'Consistency turns ordinary days into extraordinary progress.',
 'Give your goals a place in your day.',
 'You do not need to finish everything. Begin the next right thing.',
 'A little progress, made daily, becomes a different life.',
 'Discipline is choosing what matters when distractions are easier.',
 'Protect your focus. It is how you build your future.',
 'Learn something. Move your body. Keep one promise to yourself.',
 'You can begin again at any hour of the day.',
 'Make room for the work that makes you proud.',
 'Small efforts count, especially on difficult days.',
 'Do the work you can do today. Let tomorrow build on it.',
 'A steady pace will take you farther than a perfect start.',
 'Your habits are the quiet builders of your future.',
 'Focus on the next step, not the whole staircase.',
 'Rest with intention. Return with focus.',
 'Keep showing up for the person you want to become.',
 'The time you give your goals is an investment in yourself.',
 'Let action turn your intentions into progress.',
 'Choose a purpose for this hour. Then give it your attention.',
 'You grow through the things you practise, not just the things you plan.',
 'Aim for consistency, not a flawless day.',
 'A finished small task is a real step forward.',
 'Your future is shaped by what you repeat today.',
 'Make the next choice a useful one.',
 'Be patient with your progress and faithful to your effort.',
 'You versus yesterday. One step better today.'
];
function dailyQuote(date=today()){if(!validDate(date))throw new Error('A valid quote date is required.');const index=((Math.floor(Date.parse(date+'T00:00:00Z')/86400000)%DAILY_QUOTES.length)+DAILY_QUOTES.length)%DAILY_QUOTES.length;return {date,index,text:DAILY_QUOTES[index]};}
const api={SUBJECTS,DAYS,today,clock,addDays,weekday,monday,minutes,duration,uid,seed,baseOccurs,occurs,itemsForDay,range,conflicts,applyEvent,dayPlan,weekReview,validate,validDate,dailyQuote};root.Planner=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
