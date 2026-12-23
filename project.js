/* Builds a project page from projects.js. Nothing to edit here when numbers change. */
{
const $=i=>document.getElementById(i);
const p=PROJECTS.find(p=>p.id===document.body.dataset.project);
/* Profile pictures: same sprite order as creators.js */
const order=Object.fromEntries(CREATORS.map(([h],i)=>[h.toLowerCase(),i]));
const av=h=>{const i=order[h.toLowerCase()];return i==null
  ?`<span class="av" aria-hidden="true" style="background-image:none">${h.replace(/[^a-z]/gi,'')[0].toUpperCase()}</span>`
  :`<span class="av" aria-hidden="true" style="background-position:${i%12/11*100}% ${Math.floor(i/12)/11*100}%"></span>`};
const post=(h,id)=>`https://x.com/${h}/status/${id}`;
const day=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Karachi'});
const dl=(rows,cls='')=>`<dl class="${cls}">${rows.map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const t=p.tweet, NAMES=['Views','Likes','Reposts','Replies'];
/* Most viewed first, posts without numbers last */
p.kols.sort((a,b)=>(b.stats?toNumber(b.stats[0]):-1)-(a.stats?toNumber(a.stats[0]):-1));
const some=p.withStats.length, every=some===p.kols.length;

$('page').innerHTML=`
<section class="hero">
  <div class="id"><div><img src="${p.logo}" alt="" width="72" height="72"><h1>${p.name}</h1><p>${p.about}</p><a href="https://x.com/${p.x}" target="_blank" rel="noopener">@${p.x} on X</a></div>
  ${dl([[p.kols.length,'KOLs used'],[p.communities.length,'Collabs done']])}</div>
  <div class="tweet"><h2>Launch tweet, ${day(t.date)}</h2><p class="big">${t.views}</p><p>views</p>
  ${dl([[t.likes,'Likes'],[t.reposts,'Reposts'],[t.replies,'Replies'],[t.bookmarks,'Bookmarks']])}
  <a class="btn" href="${post(p.x,t.id)}" target="_blank" rel="noopener">Open the launch tweet</a></div>
</section>
${p.results.length?`<section class="after"><h2>${p.resultsTitle}</h2>${dl(p.results)}</section>`:''}
<section class="lists">
  <div class="tools"><div class="row" role="group" aria-label="Choose a list"><button class="btn" type="button" data-tab="kols">KOL posts (${p.kols.length})</button><button class="btn" type="button" data-tab="communities">Partner communities (${p.communities.length})</button></div>
  <label class="sr" for="q">Search by handle</label><input id="q" type="search" placeholder="Search a handle" autocomplete="off" spellcheck="false"></div>
  <div id="kols"><h2 class="sr">KOL posts</h2>
  ${some?`<div class="sum"><h3>All KOL posts together</h3>${dl(NAMES.map((n,i)=>[shortNumber(p.totals[i]),n]))}<p>Checked ${STATS_DATE}.${every?'':` Counts ${some} of ${p.kols.length} posts.`}</p></div>`:''}
  <div class="kols">${p.kols.map((k,i)=>`<div class="kol" data-h="${k.h.toLowerCase()}">${av(k.h)}<div><a href="https://x.com/${k.h}" target="_blank" rel="noopener">@${k.h}</a><small>Posted ${day(k.date)}</small></div><button class="btn" type="button" data-i="${i}" aria-label="See the post by @${k.h}">See post</button>${k.stats?dl(k.stats.map((s,j)=>[s,NAMES[j]])):''}</div>`).join('')}</div></div>
  <div id="communities"><h2 class="sr">Partner communities</h2><ul class="coms">${p.communities.map(h=>`<li data-h="${h.toLowerCase()}"><a href="https://x.com/${h}" target="_blank" rel="noopener">@${h}</a></li>`).join('')}</ul></div>
  <p class="none" id="none" hidden>No handle matches that search.</p>
</section>`;

let tab=location.hash==='#communities'?'communities':'kols';
const paint=()=>{const s=$('q').value.trim().toLowerCase().replace(/^(https?:\/\/)?((www\.)?(x|twitter)\.com\/)?@?/,'');let n=0;
  for(const id of ['kols','communities']){$(id).hidden=id!==tab;
    document.querySelector(`[data-tab=${id}]`).setAttribute('aria-pressed',id===tab);
    $(id).querySelectorAll('[data-h]').forEach(e=>{e.hidden=!e.dataset.h.includes(s);if(id===tab&&!e.hidden)n++})}
  $('none').hidden=n>0};
paint();
$('q').addEventListener('input',paint);

/* The post itself, live from X, loaded only when someone opens one */
let at=0,job=0,lib;
const load=()=>lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://platform.twitter.com/widgets.js';s.async=true;s.onload=()=>window.twttr?window.twttr.ready(ok):no();s.onerror=()=>{lib=null;no()};document.head.append(s)}));
const show=async i=>{at=(i+p.kols.length)%p.kols.length;const k=p.kols[at],me=++job,box=$('embed');
  $('dT').textContent=`@${k.h}, post ${at+1} of ${p.kols.length}`;$('open').href=post(k.h,k.id);
  box.innerHTML='<p>Loading the post from X…</p>';
  const fail=()=>{if(me===job)box.innerHTML='<p>X didn’t load the post here. Use “Open on X” to see it.</p>'};
  const slow=setTimeout(fail,12000);
  try{const tw=await load(),hold=document.createElement('div');hold.style.minHeight='1px';
    if(me!==job)return clearTimeout(slow);
    box.append(hold);
    const el=await tw.widgets.createTweet(k.id,hold,{theme:'dark',dnt:true,align:'center',conversation:'none'});
    clearTimeout(slow);if(me!==job)return;
    if(el)box.querySelector('p')?.remove();else fail();
  }catch(e){clearTimeout(slow);fail()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab],[data-i]');if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;$('q').value='';history.replaceState(null,'',tab==='kols'?location.pathname:'#communities');paint()}
  else{$('dlg').showModal();show(+b.dataset.i)}});
$('prev').onclick=()=>show(at-1);$('next').onclick=()=>show(at+1);
$('close').onclick=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{job++;$('embed').innerHTML=''});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});
}
