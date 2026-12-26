document.addEventListener('DOMContentLoaded',()=>{
 const D=window.NEX_DATA||{channels:[],socials:[]}; const $=s=>document.querySelector(s); const $$=s=>document.querySelectorAll(s);
 const year=$('#year'); if(year)year.textContent=new Date().getFullYear();
 const menu=$('#menuBtn'),nav=$('#nav'); if(menu&&nav)menu.addEventListener('click',()=>nav.classList.toggle('open'));
 const channelCard=c=>`<a class="tile channel-card" href="${c.url}" target="_blank" rel="noopener"><span class="tile-icon">${c.icon}</span><span class="channel-text"><h3>${c.ku}</h3><p>${c.en}</p></span><span class="open">↗</span></a>`;
 const socialCard=s=>`<a class="tile social-card" href="${s.url}" target="_blank" rel="noopener"><span class="social-icon">${s.icon}</span><span><h3>${s.ku}</h3><p>${s.en}</p></span><span class="arrow">↗</span></a>`;
 if($('#homeChannels'))$('#homeChannels').innerHTML=D.channels.slice(0,8).map(channelCard).join('');
 if($('#allChannels')){const box=$('#allChannels');box.className='';
  const cups=['Champions League','Europa League','Copa América','EURO','Nations League','Friendlies'],teams=['Amedspor','Al Nassr','Inter Miami'];
  const group=(t,f)=>`<h2 class="group-title">${t}</h2><div class="grid four">${D.channels.filter(f).map(channelCard).join('')}</div>`;
  box.innerHTML=group('خولەکان',c=>!cups.includes(c.en)&&!teams.includes(c.en))+group('پاڵەوانێتی و هەڵبژاردەکان',c=>cups.includes(c.en))+group('یانەکان',c=>teams.includes(c.en))}
 if($('#homeSocial'))$('#homeSocial').innerHTML=D.socials.slice(0,3).map(socialCard).join('');
 if($('#allSocial'))$('#allSocial').innerHTML=D.socials.map(socialCard).join('');
 const leagues=[{id:'eng.1',name:'پرێمەرلیگ',en:'Premier League',flag:'🏴'},{id:'esp.1',name:'لالیگا',en:'La Liga',flag:'🇪🇸'},{id:'ita.1',name:'سێریا ئەی',en:'Serie A',flag:'🇮🇹'},{id:'ger.1',name:'بۆندسلیگا',en:'Bundesliga',flag:'🇩🇪'},{id:'fra.1',name:'لیگی فەرەنسا',en:'Ligue 1',flag:'🇫🇷'}];
 if($('#homeLeagues'))$('#homeLeagues').innerHTML=leagues.map(l=>`<a class="tile" href="tables.html"><div class="tile-icon">${l.flag}</div><h3>${l.name}</h3><p>${l.en}</p><span class="arrow">خشتە و ڕیزبەندی ←</span></a>`).join('');
 const all=leagues.concat([{id:'uefa.champions',name:'چامپیۆنزلیگ'},{id:'uefa.europa',name:'یۆرۆپالیگ'},{id:'uefa.nations',name:'نەیشنزلیگ'}]);
 const API='https://site.api.espn.com/apis';
 const esc=v=>String(v??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
 const msg=(el,t)=>el.innerHTML=`<div class="empty">${t}</div>`;
 const get=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const ymd=n=>{const d=new Date();d.setDate(d.getDate()+n);return ''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
 const scores=async id=>(await get(`${API}/site/v2/sports/soccer/${id}/scoreboard?dates=${ymd(-3)}-${ymd(7)}&limit=100`)).events||[];
 const when=d=>new Date(d).toLocaleString('ku',{dateStyle:'medium',timeStyle:'short'});
 const side=(e,h)=>e.competitions?.[0]?.competitors?.find(x=>x.homeAway===h);
 function row(e){const a=side(e,'home'),b=side(e,'away'),st=e.status?.type||{},live=st.state==='in',pre=st.state==='pre';
  return `<div class="match"><div><small>${esc(e.lg)} · ${when(e.date)}</small><div class="teams"><span>${esc(a?.team?.displayName)}</span><span class="vs">VS</span><span>${esc(b?.team?.displayName)}</span></div></div><div><div class="score" dir="rtl">${pre?'–':esc(a?.score)} : ${pre?'–':esc(b?.score)}</div><div class="state ${live?'live':''}">${live?'● ڕاستەوخۆ '+esc(e.status.displayClock):pre?'چاوەڕوان':'کۆتایی هات'}</div></div></div>`}
 function tabs(box,list,fn){const f=$(box);f.innerHTML=list.map((l,i)=>`<button class="filter ${i?'':'active'}" data-id="${l.id}">${l.name}</button>`).join('');f.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;f.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));fn(b.dataset.id)});fn(list[0].id)}
 let current='all';
 async function matches(sel,id){const el=$(sel);current=id;const ls=id==='all'?all:all.filter(l=>l.id===id);
  const res=await Promise.allSettled(ls.map(async l=>(await scores(l.id)).map(e=>({...e,lg:l.name}))));
  if(current!==id)return;
  if(res.every(r=>r.status==='rejected'))return msg(el,'نەتوانرا داتا بار بکرێت.');
  const ev=res.flatMap(r=>r.value||[]),order={in:0,pre:1,post:2};
  ev.sort((a,b)=>{const x=order[a.status?.type?.state],y=order[b.status?.type?.state];return x-y||(x===2?-1:1)*(new Date(a.date)-new Date(b.date))});
  el.innerHTML=ev.length?ev.slice(0,sel==='#homeMatches'?8:80).map(row).join(''):'<div class="empty">لەم ماوەیەدا یاری نییە.</div>'}
 if($('#homeMatches')){matches('#homeMatches','all');setInterval(()=>matches('#homeMatches','all'),60000)}
 if($('#matchesList')){tabs('#matchFilters',[{id:'all',name:'هەموو'}].concat(all),id=>{$('#matchesList').innerHTML='<div class="loading">بار دەکرێت...</div>';matches('#matchesList',id)});setInterval(()=>matches('#matchesList',current),60000)}
 let table='';
 async function standings(id){const el=$('#standings');table=id;try{
  const d=await get(`${API}/v2/sports/soccer/${id}/standings`);if(table!==id)return;
  const list=d.children?.[0]?.standings?.entries||[];if(!list.length)throw Error('empty');
  const val=(x,n)=>x.stats.find(z=>z.name===n)?.displayValue??'–';
  list.sort((a,b)=>val(a,'rank')-val(b,'rank'));
  el.innerHTML=`<h2>${all.find(l=>l.id===id).name}</h2><div class="table-wrap"><table><thead><tr><th>#</th><th>یانە</th><th>خاڵ</th><th>یاری</th><th>بردنەوە</th><th>یەکسان</th><th>دۆڕان</th><th>جیاوازی</th></tr></thead><tbody>${list.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.team?.displayName)}</td><td><b>${val(x,'points')}</b></td>${['gamesPlayed','wins','ties','losses','pointDifferential'].map(n=>`<td dir="ltr">${val(x,n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 }catch(e){if(table===id)msg(el,'خشتە بار نەکرا. ('+esc(e.message)+')')}}
 if($('#standings')){tabs('#leagueFilters',all.filter(l=>l.id!=='uefa.nations'),id=>{$('#standings').innerHTML='<div class="loading">بار دەکرێت...</div>';standings(id)});setInterval(()=>standings(table),300000)}
 if($('#lineupList')){const el=$('#lineupList'),out=$('#lineupDetail');let lg='',pick='';
  tabs('#lineupFilters',all,async id=>{lg=id;pick='';out.innerHTML='';el.innerHTML='<div class="loading">بار دەکرێت...</div>';try{const ev=await scores(id);if(lg!==id)return;if(!ev.length)return msg(el,'یاری نییە.');ev.sort((a,b)=>Math.abs(new Date(a.date)-Date.now())-Math.abs(new Date(b.date)-Date.now()));el.innerHTML=ev.slice(0,15).map(e=>`<button class="tile pick" data-event="${e.id}"><b>${esc(e.name)}</b><p>${when(e.date)}</p></button>`).join('');(el.querySelector(`[data-event="${(ev.find(e=>e.status?.type?.state!=='pre')||ev[0]).id}"]`)||el.querySelector('[data-event]')).click()}catch(e){if(lg===id)msg(el,'نەتوانرا بار بکرێت.')}});
  el.addEventListener('click',async e=>{const b=e.target.closest('[data-event]');if(!b)return;const id=pick=b.dataset.event;out.innerHTML='<div class="loading">بار دەکرێت...</div>';if(e.isTrusted)out.scrollIntoView({behavior:'smooth'});
   try{const d=await get(`${API}/site/v2/sports/soccer/${lg}/summary?event=${id}`);if(pick!==id)return;const r=(d.rosters||[]).filter(t=>t.roster?.length);if(!r.length)return msg(out,'پێکهاتە هێشتا بڵاو نەکراوەتەوە (زۆربەی جار نزیکەی کاتژمێرێک پێش یاری).');
   const li=p=>`<p><b>${esc(p.jersey)}</b> ${esc(p.athlete?.displayName)} <small>${esc(p.position?.abbreviation)}</small></p>`;
   out.innerHTML='<div class="grid two">'+r.map(t=>`<div class="tile"><h3>${esc(t.team?.displayName)} ${esc(t.formation)}</h3><h4 class="lime">سەرەکی</h4>${t.roster.filter(p=>p.starter).map(li).join('')}<h4 class="lime">یەدەگ</h4>${t.roster.filter(p=>!p.starter).map(li).join('')}</div>`).join('')+'</div>'
   }catch(err){if(pick===id)msg(out,'نەتوانرا پێکهاتە بار بکرێت.')}})}
});
