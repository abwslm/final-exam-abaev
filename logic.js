/* Pure business rules. Dates are ISO calendar dates, not locale strings. */
(function(root){
 const iso=d=>{if(typeof d==='string')return d.slice(0,10);const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
 const parse=s=>{const [y,m,d]=iso(s).split('-').map(Number);return new Date(Date.UTC(y,m-1,d));};
 const addDays=(s,n)=>{const d=parse(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const weekdaysBetween=(a,b)=>{let n=0;for(let x=addDays(a,1);x<=b;x=addDays(x,1)){const day=parse(x).getUTCDay();if(day!==0&&day!==6)n++}return n};
 function validateHabit(h={}){const name=String(h.name||'').trim(),goal=Number(h.goal_per_week);return {valid:!!name&&name.length<=80&&Number.isInteger(goal)&&goal>=1&&goal<=7,errors:{name:!name?'required':name.length>80?'too_long':null,goal:!Number.isInteger(goal)||goal<1||goal>7?'invalid':null}}}
 function validateCheckin(date, existing=[], today=iso(new Date())){date=iso(date);return {valid:date<=iso(today)&&!existing.map(iso).includes(date),reason:date>iso(today)?'future':existing.map(iso).includes(date)?'duplicate':null}}
 function calcCurrentStreak(dates,today=iso(new Date())){const set=new Set(dates.map(iso).filter(x=>x<=iso(today)));if(!set.size)return 0;let cursor=iso(today);if(!set.has(cursor)){cursor=addDays(cursor,-1);let wd=parse(cursor).getUTCDay();if(wd===0)cursor=addDays(cursor,-2);else if(wd===6)cursor=addDays(cursor,-1);if(!set.has(cursor))return 0;}let count=1;while(true){let prev=addDays(cursor,-1);const day=parse(prev).getUTCDay();if(day===0)prev=addDays(prev,-2);else if(day===6)prev=addDays(prev,-1);if(set.has(prev)){count++;cursor=prev;}else break;}return count}
 function calcLongestStreak(dates){const set=new Set(dates.map(iso)),ordered=[...set].sort();let best=0,n=0,last=null;for(const d of ordered){if(!last)n=1;else if(weekdaysBetween(last,d)===0)n++;else if(weekdaysBetween(last,d)===1)n++;else n=1;best=Math.max(best,n);last=d;}return best}
 const xpForCheckin=()=>10,levelForXp=x=>Math.floor(Math.max(0,Number(x)||0)/100)+1,xpProgress=x=>Math.max(0,Number(x)||0)%100;
 function weeklyProgress(dates,goal,today=iso(new Date())){const d=parse(today),dow=(d.getUTCDay()+6)%7,start=addDays(today,-dow);const count=new Set(dates.map(iso).filter(x=>x>=start&&x<=today)).size;return {count,goal:Number(goal)||0,percent:Math.min(100,Math.round(count/(Number(goal)||1)*100))}}
 function habitStats(h,checkins,today=iso(new Date())){const rows=checkins.filter(c=>c.habit_id===h.id),dates=rows.map(c=>c.checkin_date);return {total:rows.length,xp:rows.reduce((a,c)=>a+(Number(c.xp_earned)||10),0),currentStreak:calcCurrentStreak(dates,today),longestStreak:calcLongestStreak(dates),weekly:weeklyProgress(dates,h.goal_per_week,today),dates}}
 root.ReadTrackLogic={iso,addDays,weekdaysBetween,validateHabit,validateCheckin,calcCurrentStreak,calcLongestStreak,xpForCheckin,levelForXp,xpProgress,weeklyProgress,habitStats};
})(typeof window!=='undefined'?window:globalThis);


if(typeof module!=='undefined'&&module.exports)module.exports.ReadTrackLogic=globalThis.ReadTrackLogic;
