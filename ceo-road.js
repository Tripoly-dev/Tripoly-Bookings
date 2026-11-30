/* Road to the year target: drawn, not described. Needs story payload S. Renders into #road. */
function roadRender(S){
 const el=document.getElementById('road');if(!el||!S)return;
 const MS=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
 const fy=+String(S.fyStart).slice(0,4),T=S.target,cur=S.curYM;
 const keys=[...Array(12)].map((_,i)=>{const m=(3+i)%12+1,y=fy+(3+i>=12?1:0);return y+'-'+String(m).padStart(2,'0')});
 const rev=k=>{const m=S.months[k]||{};return(m.FIT?m.FIT.rev:0)+(m.GIT?m.GIT.rev:0)};
 const bk=k=>{const m=S.months[k]||{};return(m.FIT?m.FIT.n:0)+(m.GIT?m.GIT.n:0)};
 const ci=keys.indexOf(cur);if(ci<0)return;
 const frac=S.days/S.fyDays;
 // completed months + month so far
 let cum=0;const act=keys.map((k,i)=>i<=ci?(cum+=rev(k)):null);
 const done=act[ci];
 const left=Math.max(0,T-done);
 const monthsLeft=Math.max(0.5,12*(1-frac));
 const need=left/monthsLeft;
 const elapsed=Math.max(0.5,12*frac),run=done/elapsed;
 const last3=keys.slice(Math.max(0,ci-2),ci).map(rev);const r3=last3.length?last3.reduce((a,b)=>a+b,0)/last3.length:run;
 const nowRate=Math.max(run,1);
 const nB=keys.slice(0,ci+1).reduce((a,k)=>a+bk(k),0),avg=nB?done/nB:0;
 const needB=avg?need/avg:0,nowB=nB/elapsed;
 const f=S.periods&&S.periods.fy&&S.periods.fy.funnel;
 let enqNow=0,enqNeed=0,conv=0;
 if(f){const E=f.FIT.enq+f.GIT.enq,B=f.FIT.book+f.GIT.book;if(E>0&&B>0){conv=B/E;enqNow=E/elapsed;enqNeed=needB/conv}}
 const W=900,H=330,L=48,R=170,Tp=16,Bm=30,iw=W-L-R,ih=H-Tp-Bm;
 const mx=Math.ceil(T/1e7/5)*5*1e7;
 const x=t=>L+iw*t/12,y=v=>Tp+ih*(1-v/mx);
 const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim();
 const ink=g('--ink2'),ln=g('--line2'),inkc=g('--ink'),bad=g('--bad'),good=g('--good'),warn=g('--warn'),leis=g('--leis'),panel=g('--panel');
 const proj=done+run*(12*(1-frac));
 const hit=proj>=T;
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Cumulative revenue against the path to the year target">`;
 for(let v=0;v<=mx;v+=1e7*5){s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${ln}" opacity=".5"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="11.5" fill="${ink}">${v/1e7}</text>`}
 s+=`<text x="${L-8}" y="9" text-anchor="end" font-size="11" fill="${ink}">₹ Cr</text>`;
 keys.forEach((k,i)=>{s+=`<text x="${x(i+.5)}" y="${H-10}" text-anchor="middle" font-size="12" fill="${ink}">${MS[i]}</text>`});
 // required path (straight line 0 -> target at Mar)
 s+=`<line x1="${x(0)}" y1="${y(0)}" x2="${x(12)}" y2="${y(T)}" stroke="${ink}" stroke-width="2" stroke-dasharray="7 6"/>`;
 // gap shading between required and actual at current point
 const cx=x(elapsed), cy=y(done), ry=y(T*frac);
 // projection
 const px=x(12),py=y(Math.min(proj,mx));
 s+=`<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${hit?good:bad}" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
 // actual area+line
 let pts=[[x(0),y(0)]];act.forEach((v,i)=>{if(v!=null)pts.push([i===ci?cx:x(i+1),y(v)])});
 const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 s+=`<path d="${path} L${pts[pts.length-1][0]} ${y(0)} L${x(0)} ${y(0)} Z" fill="${leis}" opacity=".12"/><path d="${path}" fill="none" stroke="${leis}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
 // gap bracket at today
 s+=`<line x1="${cx}" x2="${cx}" y1="${ry}" y2="${cy}" stroke="${cy>ry?bad:good}" stroke-width="3"/>`;
 s+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${leis}" stroke="${panel}" stroke-width="2.5"/><circle cx="${cx}" cy="${ry}" r="5" fill="${ink}" stroke="${panel}" stroke-width="2"/>`;
 const lab=(tx,ty,t,a,w)=>`<text x="${tx}" y="${ty}" text-anchor="${a}" font-size="12.5" font-weight="${w||600}" fill="${inkc}" stroke="${panel}" stroke-width="4" paint-order="stroke">${t}</text>`;
 const behind=T*frac-done;
 s+=lab(cx+10,Math.min(cy,ry)-(Math.abs(cy-ry)>30?-(Math.abs(cy-ry)/2):12),(behind>0?'Behind by ':'Ahead by ')+'₹'+(Math.abs(behind)/1e7).toFixed(2)+' Cr','start',700);
 s+=lab(x(12)+8,y(T)+4,'₹'+(T/1e7)+' Cr','start',700);
 s+=lab(px+8,Math.max(py,y(T)+(hit?-14:18))+0,'Ends near ₹'+(proj/1e7).toFixed(1)+' Cr','start',700);
 s+='</svg>';
 const bars=(lbl,now,needv,fm,unit)=>{const m=Math.max(now,needv,1);const c=now>=needv?good:bad;
  return `<div class="rr"><b>${lbl}</b><div class="rl">Now: <b>${fm(now)}</b> ${unit}</div><div class="rb"><span class="n" style="width:${100*now/m}%;background:${c}"></span></div><div class="rl">Needed: <b>${fm(needv)}</b> ${unit}</div><div class="rb"><span class="n" style="width:${100*needv/m}%;background:var(--ink)"></span></div></div>`};
 const cr=v=>'₹'+(v/1e7).toFixed(2)+' Cr',n0=v=>Math.round(v).toLocaleString('en-IN');
 let side=bars('Revenue per month',nowRate,need,cr,'a month');
 if(avg)side+=bars('Bookings per month',nowB,needB,n0,'a month');
 if(conv)side+=bars('Enquiries per month',enqNow,enqNeed,n0,'a month');
 side+=`<p class="cap">${avg?'Average booking is '+cr(avg)+(conv?', and '+Math.round(conv*100)+'% of enquiries this year became bookings':'')+'. ':''}Needed = what is left to reach ₹${T/1e7} Cr, spread over the months left.</p>`;
 el.innerHTML=`<div class="roadg"><div>${s}<div class="legend" style="margin-top:6px"><span><i style="background:${leis}"></i>Booked so far</span><span><i style="background:var(--ink)"></i>Straight path to target</span><span><i style="background:${hit?good:bad}"></i>Where this pace ends</span></div></div><div class="roadr">${side}</div></div>`;
}
