document.addEventListener('DOMContentLoaded',()=>{
  const toggle=document.querySelector('.mobile-toggle');
  const links=document.querySelector('.site-nav .nav-links');
  if(toggle&&links){
    const setOpen=(open)=>{links.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Închide meniul':'Deschide meniul');};
    toggle.addEventListener('click',()=>setOpen(!links.classList.contains('open')));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){setOpen(false);toggle.focus();}});
    document.addEventListener('click',e=>{if(!e.target.closest('.site-nav'))setOpen(false);});
    links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
    window.matchMedia('(min-width:1181px)').addEventListener('change',()=>setOpen(false));
  }
  if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.12});
    document.querySelectorAll('.fade-up').forEach(el=>io.observe(el));
  } else document.querySelectorAll('.fade-up').forEach(el=>el.classList.add('visible'));

  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const match=(s,q)=>norm(q).split(/\s+/).every(word=>norm(s).includes(word));
  document.querySelectorAll('[data-catalog]').forEach(catalog=>{
    const input=catalog.querySelector('input[type="search"]');
    const groups=[...catalog.querySelectorAll('[data-catalog-group]')];
    const cards=[...catalog.querySelectorAll('[data-search]')];
    const status=catalog.querySelector('[data-search-status]');
    const empty=catalog.querySelector('[data-no-results]');
    const categoryNav=catalog.querySelector('.endo-category-nav,.catalog-categories');
    const feature=catalog.querySelector('.catalog-feature');
    if(!input||!groups.length)return;
    const update=()=>{
      let count=0;const q=input.value.trim();
      groups.forEach(group=>{
        const within=[...group.querySelectorAll('[data-search]')];
        within.forEach(card=>{
          const visible=!q||match(card.dataset.search+' '+card.textContent+' '+group.querySelector('h2').textContent,q);
          card.hidden=!visible;if(visible)count++;
        });
        group.hidden=within.every(c=>c.hidden);
      });
      if(categoryNav)categoryNav.hidden=!!q;
      if(feature)feature.hidden=!!q;
      if(empty)empty.hidden=count!==0;
      if(status)status.textContent=q?count+(count===1?' material găsit':' materiale găsite'):'';
    };
    input.addEventListener('input',update);update();
  });

  // One chronological source of truth: the latest blog entries populate the homepage.
  // Static cards remain visible if the request fails or JavaScript is unavailable.
  const homepage=document.getElementById('homepage-news');
  const feature=document.querySelector('.catalog-feature');
  const urlKey=href=>{try{const u=new URL(href,document.baseURI);return u.origin===location.origin?u.pathname.replace(/\.html$/,'').replace(/\/$/,'')+u.hash:'';}catch(e){return '';}};
  const getEntry=a=>{
    const href=a.getAttribute('href'), title=a.querySelector('h3')?.textContent.trim(), desc=a.querySelector('.update-card p')?.textContent.trim(), date=a.querySelector('.update-date')?.textContent.trim();
    if(!href||!title||!desc||!date||!urlKey(href))return null;
    return {href,title,desc,date};
  };
  if(homepage||feature){
    fetch('blog.html',{headers:{Accept:'text/html'},cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('News unavailable');return r.text();}).then(markup=>{
      const doc=new DOMParser().parseFromString(markup,'text/html');
      const items=[...doc.querySelectorAll('.updates-timeline .update-entry')].map(getEntry).filter(Boolean);
      if(homepage&&items.length>=3){
        const fragment=document.createDocumentFragment();
        items.slice(0,3).forEach(n=>{
          const card=document.createElement('a');card.href=n.href;card.className='card news-preview-card';
          for(const [tag,cls,label] of [['div','news-date',n.date],['h3','',n.title],['p','',n.desc],['span','card-link','Citiți articolul →']]){
            const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=label;card.appendChild(el);
          }
          fragment.appendChild(card);
        });
        homepage.replaceChildren(fragment);
      }
      if(feature){
        const known=[...document.querySelectorAll('.endo-article-grid a[href]')];
        const latest=items.find(n=>urlKey(n.href).startsWith('/endometrioza-')&&known.some(a=>urlKey(a.getAttribute('href'))===urlKey(n.href)));
        if(latest&&urlKey(latest.href)!==urlKey(feature.getAttribute('href'))){
          const card=known.find(a=>urlKey(a.getAttribute('href'))===urlKey(latest.href));
          feature.href=latest.href;feature.querySelector('h2').textContent=card.querySelector('h3')?.textContent||latest.title;
          feature.querySelector('.news-date').textContent='Cel mai recent ghid · '+latest.date;
          feature.querySelector('.catalog-feature-copy p').textContent=card.querySelector('p')?.textContent||latest.desc;
          feature.classList.add('without-cover');
        }
      }
    }).catch(()=>{/* Static previews are intentionally kept. */});
  }

  const newsControls=document.getElementById('news-controls');
  const newsTimeline=document.getElementById('news-timeline');
  if(newsControls&&newsTimeline){
    const entries=[...newsTimeline.querySelectorAll('.update-entry')], input=document.getElementById('news-search'), more=document.getElementById('news-more'), status=document.getElementById('news-status'), filters=[...newsControls.querySelectorAll('[data-news-filter]')];
    let filter='all',limit=6;
    const update=()=>{
      let visible=0,matching=0;
      entries.forEach(entry=>{
        const professional=/profesional|formare|congres|pregatire/i.test(norm(entry.querySelector('.update-label')?.textContent));
        const includes=(filter==='all'||(filter==='professional'?professional:!professional))&&match(entry.textContent,input.value);
        if(includes)matching++;
        entry.hidden=!(includes&&visible<limit);
        if(!entry.hidden){visible++;entry.classList.add('visible');}
      });
      status.textContent=matching===0?'Nu am găsit noutăți pentru această căutare.':'Afișate '+visible+' din '+matching+' noutăți';
      more.hidden=visible>=matching;
    };
    newsControls.hidden=false;
    filters.forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.newsFilter;limit=6;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));update();}));
    input.addEventListener('input',()=>{limit=6;update();});more.addEventListener('click',()=>{limit+=6;update();});update();
  }
});
/* Întrebări frecvente, afișate în ghidurile medicale */
(()=>{const el=document.createElement('script');el.src='faq.js';document.head.appendChild(el);})();
