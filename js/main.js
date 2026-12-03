(function(){
  /* ---------- copy email ---------- */
  document.querySelectorAll('.copy').forEach(function(btn){
    btn.addEventListener('click',function(){
      var el=document.getElementById(btn.dataset.copy), txt=el.textContent.trim();
      var done=function(){btn.textContent='copied';setTimeout(function(){btn.textContent='copy'},1400)};
      var fallback=function(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r)};
      try{navigator.clipboard.writeText(txt).then(done,fallback)}catch(e){fallback()}
    });
  });

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- light / dark toggle (dark is the default) ---------- */
  var themeBtn=document.getElementById('themeBtn'), themeLabel=document.getElementById('themeLabel'), themeColor=document.getElementById('themeColor');
  function syncTheme(){
    var light=document.documentElement.getAttribute('data-theme')==='light';
    if(themeLabel)themeLabel.textContent=light?'Dark':'Light';
    if(themeBtn)themeBtn.setAttribute('aria-label',light?'다크 모드로 보기':'라이트 모드로 보기');
    if(themeColor)themeColor.setAttribute('content',light?'#f6f6f5':'#232323');
  }
  if(themeBtn)themeBtn.addEventListener('click',function(){
    var light=document.documentElement.getAttribute('data-theme')!=='light';
    if(light)document.documentElement.setAttribute('data-theme','light');else document.documentElement.removeAttribute('data-theme');
    try{localStorage.setItem('theme',light?'light':'dark')}catch(e){}
    syncTheme();
  });
  syncTheme();

  /* ---------- intro (Main only): split the quote into words, lock scroll until it finishes ---------- */
  var root=document.documentElement;
  var quote=document.querySelector('.home .quote');
  if(quote){
    quote.innerHTML=quote.textContent.trim().split(/\s+/).map(function(w,i){return '<span class="qw" style="--w:'+i+'">'+w+'</span>'}).join(' ');
  }
  var startHash=location.hash.slice(1);
  if(!reduce&&(startHash===''||startHash==='home')){
    root.classList.add('intro','intro-lock');
    setTimeout(function(){root.classList.remove('intro-lock')},2800);
  }

  /* ---------- review button hover: swap the memoji ---------- */
  var side=document.querySelector('.about-side'), rbtn=document.getElementById('openReviews');
  if(side&&rbtn){
    ['mouseenter','focus'].forEach(function(ev){rbtn.addEventListener(ev,function(){
      if(ev==='focus'&&!rbtn.matches(':focus-visible'))return;
      side.classList.add('peek');
    })});
    ['mouseleave','blur'].forEach(function(ev){rbtn.addEventListener(ev,function(){side.classList.remove('peek')})});
  }

  /* ---------- About Me sub-tabs (sliding pill + directional panel slide) ---------- */
  var tabs=[].slice.call(document.querySelectorAll('.subtabs [role="tab"]'));
  var tablist=document.querySelector('.subtabs');
  var pill=null;
  if(tablist){pill=document.createElement('span');pill.className='pill';pill.setAttribute('aria-hidden','true');tablist.insertBefore(pill,tablist.firstChild)}
  var curTab=-1;
  function movePill(tab){
    if(!pill||!tab.offsetWidth)return;
    pill.style.width=tab.offsetWidth+'px';
    pill.style.transform='translateX('+tab.offsetLeft+'px)';
  }
  function selectTab(tab){
    var idx=tabs.indexOf(tab), dir=idx>curTab?'from-right':'from-left';
    tabs.forEach(function(t){
      var on=t===tab;
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
      var panel=document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden=!on;
      if(on&&curTab>-1){panel.classList.remove('from-left','from-right');void panel.offsetWidth;panel.classList.add(dir)}
    });
    curTab=idx;movePill(tab);
  }
  window.addEventListener('resize',function(){if(tabs[curTab])movePill(tabs[curTab])});
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){selectTab(t)});
    t.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!d)return;
      var n=tabs[(i+d+tabs.length)%tabs.length];selectTab(n);n.focus();e.preventDefault();
    });
  });
  if(tabs.length)selectTab(tabs[0]);

  /* ---------- reviews dialog ---------- */
  var dlg=document.getElementById('reviews');
  var openBtn=document.getElementById('openReviews');
  if(dlg&&openBtn){
    openBtn.addEventListener('click',function(){
      if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
      document.body.style.overflow='hidden';
    });
    document.getElementById('closeReviews').addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.classList.contains('reviews-inner'))dlg.close()});
    dlg.addEventListener('close',function(){
      document.body.style.overflow='';
      openBtn.focus({preventScroll:true});
      var s=document.querySelector('.about-side');if(s)s.classList.remove('peek');
    });
  }

  /* ---------- notice toast for links that cannot be opened ---------- */
  var toast=document.getElementById('toast'), toastTimer;
  document.querySelectorAll('[data-notice]').forEach(function(b){
    b.addEventListener('click',function(){
      if(!toast)return;
      toast.textContent=b.dataset.notice;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer=setTimeout(function(){toast.classList.remove('show')},2600);
    });
  });

  /* ---------- project image viewer ---------- */
  var gal=document.getElementById('gallery');
  if(gal){
    var gImg=document.getElementById('galImg'),gTitle=document.getElementById('galTitle'),gCount=document.getElementById('galCount'),gNav=document.getElementById('galNav'),gList=[],gAt=0,gFrom=null;
    function gShow(i){
      gAt=(i+gList.length)%gList.length;
      gImg.src=gList[gAt];
      gImg.alt=gTitle.textContent+' 이미지 '+(gAt+1);
      gCount.textContent=(gAt+1)+' / '+gList.length;
    }
    document.querySelectorAll('[data-images]').forEach(function(b){
      b.addEventListener('click',function(){
        var list=b.dataset.images.split(',').map(function(s){return s.trim()}).filter(Boolean);
        if(!list.length){
          if(toast){toast.textContent='이미지를 준비 중입니다.';toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove('show')},2600)}
          return;
        }
        gList=list;gFrom=b;
        var card=b.closest('.card');
        gTitle.textContent=card?card.querySelector('h3').textContent:'';
        gNav.hidden=list.length<2;
        gShow(0);
        if(gal.showModal)gal.showModal();else gal.setAttribute('open','');
      });
    });
    document.getElementById('galPrev').addEventListener('click',function(){gShow(gAt-1)});
    document.getElementById('galNext').addEventListener('click',function(){gShow(gAt+1)});
    gal.addEventListener('keydown',function(e){
      if(gList.length<2)return;
      if(e.key==='ArrowLeft')gShow(gAt-1);
      if(e.key==='ArrowRight')gShow(gAt+1);
    });
    gal.addEventListener('click',function(e){if(e.target===gal||e.target.closest('[data-close]'))gal.close()});
    gal.addEventListener('close',function(){if(gFrom)gFrom.focus({preventScroll:true})});
  }

  /* ---------- Project board: filter + expand all ---------- */
  var fbtns=[].slice.call(document.querySelectorAll('.filters button'));
  var cards=[].slice.call(document.querySelectorAll('.board .card'));
  fbtns.forEach(function(b){b.addEventListener('click',function(){
    var f=b.dataset.f;
    fbtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    var n=0;
    cards.forEach(function(c){
      var show=f==='all'||c.dataset.cat.split(' ').indexOf(f)>-1;
      c.hidden=!show;
      c.classList.remove('reveal');
      if(show){c.style.setProperty('--i',n++);void c.offsetWidth;c.classList.add('reveal')}
    });
  })});
  cards.forEach(function(c,i){c.style.setProperty('--i',i)});

  /* ---------- card click -> popup with the details ---------- */
  var pop=document.getElementById('projPop');
  if(pop){
    var popMeta=document.getElementById('popMeta'),popTitle=document.getElementById('popTitle'),popRow=document.getElementById('popRow'),popBody=document.getElementById('popBody'),lastCard=null;
    cards.forEach(function(c){
      var det=c.querySelector('details');
      if(!det)return;
      c.tabIndex=0;c.setAttribute('role','button');
      c.setAttribute('aria-label',c.querySelector('h3').textContent+' 자세히 보기');
      var more=document.createElement('p');more.className='card-more';more.textContent='자세히 보기';
      c.querySelector('.card-body').appendChild(more);
      function open(){
        lastCard=c;
        popMeta.innerHTML=c.querySelector('.card-meta').innerHTML;
        popTitle.textContent=c.querySelector('h3').textContent;
        popRow.innerHTML='';
        var row=c.querySelector('.card-row')||c.querySelector('.result,.tags,.role');
        var res=c.querySelector('.card-body > .result');
        if(res&&row!==res)popRow.appendChild(res.cloneNode(true));
        var act=c.querySelector('.card-actions'),line=popRow;
        if(row){
          var copy=row.cloneNode(true);
          if(act&&!copy.classList.contains('card-row')){
            // show the result and the image button on one line in the popup
            line=document.createElement('div');line.className='card-row';line.appendChild(copy);copy=line;
          }
          popRow.appendChild(copy);line=copy;
        }
        if(act){
          if(line===popRow){line=document.createElement('div');line.className='card-row';line.appendChild(document.createElement('span'));popRow.appendChild(line)}
          [].slice.call(act.querySelectorAll('.site-link')).forEach(function(orig){
            // keep image buttons working inside the popup
            var l=orig.cloneNode(true);
            l.addEventListener('click',function(ev){ev.stopPropagation();pop.close();orig.click()});
            line.appendChild(l);
          });
        }
        popBody.innerHTML='';
        [].slice.call(det.children).forEach(function(ch){if(ch.tagName!=='SUMMARY')popBody.appendChild(ch.cloneNode(true))});
        if(pop.showModal)pop.showModal();else pop.setAttribute('open','');
      }
      c.addEventListener('click',function(e){if(e.target.closest('.site-link'))return;open()});
      c.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target===c){e.preventDefault();open()}});
    });
    pop.addEventListener('click',function(e){if(e.target===pop||e.target.closest('[data-close]'))pop.close()});
    pop.addEventListener('close',function(){if(lastCard)lastCard.focus({preventScroll:true})});
  }

  /* ---------- views: home first, others only via the menu ---------- */
  var views=[].slice.call(document.querySelectorAll('[data-view]'));
  var ids=views.map(function(v){return v.dataset.view});
  var names={home:'Home',about:'About Me',project:'Project',contact:'Contact'};
  var navLinks=[].slice.call(document.querySelectorAll('.top nav a'));

  views.forEach(function(v,i){
    if(v.dataset.view==='home')return;
    var prev=ids[i-1], next=ids[i+1]||'home';
    var nav=document.createElement('nav');nav.className='pager';nav.setAttribute('aria-label','이전·다음');
    if(prev&&prev!=='home')nav.innerHTML+='<a class="prev" href="#'+prev+'"><span class="lbl">← 이전</span><b>'+names[prev]+'</b></a>';
    nav.innerHTML+='<a class="next" href="#'+next+'"><span class="lbl">'+(next==='home'?'처음으로 →':'다음 →')+'</span><b>'+names[next]+'</b></a>';
    v.appendChild(nav);
  });

  /* page transition: a curtain rises with the next page's name, then lifts away */
  var curtain=document.createElement('div');curtain.className='curtain';curtain.setAttribute('aria-hidden','true');
  curtain.innerHTML='<span class="curtain-idx"></span><span class="curtain-label"></span>';
  document.body.appendChild(curtain);
  var current=null, busy=false, pending=null;

  function targetId(){var id=location.hash.slice(1);return ids.indexOf(id)<0?'home':id}

  function route(){
    var id=targetId();
    if(current===null||reduce){show(id);return}
    if(id===current)return;
    if(busy){pending=id;return}
    busy=true;
    var num=ids.indexOf(id);
    curtain.querySelector('.curtain-idx').textContent=id==='home'?'00':('0'+num);
    curtain.querySelector('.curtain-label').textContent=id==='home'?'Main':names[id];
    curtain.classList.remove('out');void curtain.offsetWidth;curtain.classList.add('in');
    setTimeout(function(){
      show(id);
      curtain.classList.remove('in');curtain.classList.add('out');
      setTimeout(function(){
        curtain.classList.remove('out');busy=false;
        if(pending&&pending!==current){var p=pending;pending=null;if(targetId()===p)route()}else pending=null;
      },650);
    },620);
  }

  function show(id){
    current=id;
    views.forEach(function(v){v.classList.toggle('active',v.dataset.view===id)});
    document.body.classList.toggle('on-home',id==='home');
    if(id!=='home')root.classList.remove('intro');
    if(id==='about'&&tabs[curTab])requestAnimationFrame(function(){movePill(tabs[curTab])});
    navLinks.forEach(function(a){
      var on=a.getAttribute('href')==='#'+id;
      a.classList.toggle('on',on);
      if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    document.title=(id==='home'?'송채은 | Portfolio':names[id]+' | 송채은 Portfolio');
    window.scrollTo({top:0,left:0,behavior:'instant'});
  }
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.addEventListener('hashchange',route);
  route();
  window.addEventListener('load',function(){window.scrollTo({top:0,left:0,behavior:'instant'})});

  /* ---------- header border + TOP button ---------- */
  var bar=document.getElementById('topbar'), top=document.getElementById('toTop');
  function onScroll(){
    var y=window.scrollY;
    bar.classList.toggle('scrolled',y>8);
    top.classList.toggle('show',y>600);
  }
  var raf;window.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(onScroll)},{passive:true});
  onScroll();
  top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
})();
