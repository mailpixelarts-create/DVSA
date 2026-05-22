/* ═══════════════════════════════════════════
   GLOBAL STATE
   ═══════════════════════════════════════════ */
let lang = localStorage.getItem('diya-lang') || 'en';
let currentPage = window.location.pathname.substring(1) || 'home';

/* ═══════════════════════════════════════════
   ROUTER & HISTORY STATE SYNCHRONIZATION
   ═══════════════════════════════════════════ */
function navigate(page, pushState = true){
  if(page===currentPage) return closeMM();
  closeMM();
  const app=document.getElementById('app');
  const veil=document.getElementById('veil');
  veil.style.opacity='1';
  veil.style.pointerEvents='all';
  setTimeout(()=>{
    currentPage=page;
    app.innerHTML = PAGES[page]||PAGES.home;
    window.scrollTo(0,0);
    initPageBehaviours();
    applyLang(lang);
    veil.style.opacity='0';
    veil.style.pointerEvents='none';
    
    // Sync browser address bar dynamically
    if (pushState) {
      const urlPath = page === 'home' ? '/' : '/' + page;
      history.pushState({ page }, '', urlPath);
    }
    
    // mark active menu links
    document.querySelectorAll('.mmc-links a[data-page], .flinks a[data-page]').forEach(a=>{
      a.classList.toggle('cur',a.dataset.page===page);
    });
  },420);
}

// Support native back/forward browser history navigation
window.addEventListener('popstate', (e) => {
  const page = (e.state && e.state.page) || window.location.pathname.substring(1) || 'home';
  navigate(page, false);
});

/* ═══════════════════════════════════════════
   LOADER SYSTEM
   ═══════════════════════════════════════════ */
function initLoader(){
  const ldr=document.getElementById('loader');
  const bar=document.getElementById('lbar-f');
  const skip=document.getElementById('lskip');
  if (!ldr || !bar || !skip) return;
  setTimeout(()=>{bar.style.width='100%';},80);
  function openDoors(){
    ldr.querySelector('.loader-mark').style.opacity='0';
    ldr.querySelector('.loader-mark').style.transform='scale(.95)';
    ldr.querySelector('.loader-mark').style.transition='opacity .4s,transform .4s';
    setTimeout(()=>{
      ldr.classList.add('doors-open');
      setTimeout(()=>{
        ldr.classList.add('hidden');
        setTimeout(()=>ldr.style.display='none',650);
      },1150);
    },350);
  }
  // Adjust door opening to occur after typing animation completes (approx 5s)
  setTimeout(openDoors, 5200);
  skip.addEventListener('click',openDoors);

}

/* ═══════════════════════════════════════════
   CUSTOM MAGNETIC CURSOR
   ═══════════════════════════════════════════ */
function initCursor(){
  const dot=document.getElementById('cdot');
  const ring=document.getElementById('cring');
  if (!dot || !ring) return;
  let mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove',e=>{
    mx=e.clientX;my=e.clientY;
    dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`;
  });
  (function lag(){
    rx+=(mx-rx)*.1;ry+=(my-ry)*.1;
    ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(lag);
  })();
  document.addEventListener('mouseover',e=>{
    if(e.target.closest('a,button,.sc,.book-card,.prod-card,.sadh-card,.course-card,.evi,.full-ev,.level-card,.free-item'))
      dot.classList.add('big');
    else dot.classList.remove('big');
  });
}

/* ═══════════════════════════════════════════
   NAVIGATION SCROLL EFFECTS
   ═══════════════════════════════════════════ */
function initNav(){
  const nav=document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll',()=>nav.classList.toggle('s',window.scrollY>55),{passive:true});
}

/* ═══════════════════════════════════════════
   MEGA MENU CONTROLS
   ═══════════════════════════════════════════ */
function openMM(){
  const mm = document.getElementById('mm');
  const mbtn = document.getElementById('mbtn');
  if (mm) mm.classList.add('open');
  if (mbtn) mbtn.classList.add('open');
  document.body.style.overflow='hidden';
}

function closeMM(){
  const mm = document.getElementById('mm');
  const mbtn = document.getElementById('mbtn');
  if (mm) mm.classList.remove('open');
  if (mbtn) mbtn.classList.remove('open');
  document.body.style.overflow='';
}

function initMM(){
  const mbtn = document.getElementById('mbtn');
  const mmClose = document.getElementById('mm-close');
  const mm = document.getElementById('mm');
  if (mbtn) {
    mbtn.addEventListener('click',()=>{
      mm && mm.classList.contains('open')?closeMM():openMM();
    });
  }
  if (mmClose) mmClose.addEventListener('click',closeMM);
  if (mm) {
    mm.addEventListener('click',e=>{if(e.target===mm)closeMM();});
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMM();});
}

/* ═══════════════════════════════════════════
   SCROLL REVEAL (LAZY INTERSECTION OBSERVER)
   ═══════════════════════════════════════════ */
function initReveal(){
  const els=document.querySelectorAll('[data-r]');
  if(!els.length)return;
  const ro=new IntersectionObserver(en=>{en.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on');});},{threshold:.1});
  els.forEach(el=>ro.observe(el));
}

/* ═══════════════════════════════════════════
   PAGE-LEVEL BEHAVIOURS
   ═══════════════════════════════════════════ */
function initSlider(){
  const slider = document.querySelector('.books-slider');
  const prevBtn = document.querySelector('.slider-nav.prev');
  const nextBtn = document.querySelector('.slider-nav.next');
  if(!slider) return;

  // Arrow Navigation
  if(prevBtn && nextBtn){
    prevBtn.addEventListener('click', () => {
      slider.scrollBy({ left: -400, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      slider.scrollBy({ left: 400, behavior: 'smooth' });
    });
  }

  // Grab-to-Scroll
  let isDown = false;
  let startX;
  let scrollLeft;

  slider.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.classList.add('active');
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
    slider.style.scrollSnapType = 'none'; // Disable snap while dragging
  });

  slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.style.scrollSnapType = 'x mandatory';
  });

  slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.style.scrollSnapType = 'x mandatory';
  });

  slider.addEventListener('mousemove', (e) => {
    if(!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 2; // Scroll speed
    slider.scrollLeft = scrollLeft - walk;
  });
}

function initPageBehaviours(){
  initReveal();
  initSlider();
  
  // Page links dynamic routing
  document.querySelectorAll('[data-page]').forEach(el=>{
    // Prevent duplicate events
    el.removeAttribute('onclick');
    const newEl = el.cloneNode(true);
    el.parentNode.replaceChild(newEl, el);
    
    newEl.addEventListener('click',e=>{
      if(newEl.tagName==='A'||newEl.tagName==='BUTTON') e.preventDefault();
      navigate(newEl.dataset.page);
    });
  });
  
  // Tagline cycling (home page only)
  const tags=document.querySelectorAll('.h-tag');
  if(tags.length){
    let ti=0;
    // Clear any previous interval to prevent leaks
    if (window.taglineInterval) clearInterval(window.taglineInterval);
    window.taglineInterval = setInterval(()=>{
      tags[ti].classList.remove('act');
      ti=(ti+1)%tags.length;
      tags[ti].classList.add('act');
    },3800);
  }
  
  // Catalog filter buttons (shop and sadhana pages)
  document.querySelectorAll('.filter-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const container = btn.closest('.shop-filters,.sadh-filters');
      if (container) {
        container.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('on'));
      }
      btn.classList.add('on');
      const f=btn.dataset.filter;
      document.querySelectorAll('[data-cat]').forEach(card=>{
        card.style.display=(f==='all'||card.dataset.cat===f)?'':'none';
      });
    });
  });
}

/* ═══════════════════════════════════════════
   i18n TRANSLATION ENGINE
   ═══════════════════════════════════════════ */
const I18N={
  en:{'brand':'Divya Jivan Siddha Ashram','tagline':'Preserving the ancient flame of Brahma Vidya','loc':'Borigumma · Hradali · Odisha','nav-home':'Home','nav-about':'About','nav-shop':'Shop','nav-events':'Events','nav-diksha':'Diksha','nav-books':'Books','nav-courses':'Courses','nav-sadhana':'Sadhana','close-mandala':'Close Mandala'},
  hi:{'brand':'दिव्य जीवन सिद्ध आश्रम','tagline':'ब्रह्म विद्या की प्राचीन ज्वाला को संरक्षित करना','loc':'बोरीगुम्मा · हृदली · ओडिशा','nav-home':'होम','nav-about':'परिचय','nav-shop':'दुकान','nav-events':'आयोजन','nav-diksha':'दीक्षा','nav-books':'पुस्तकें','nav-courses':'पाठ्यक्रम','nav-sadhana':'साधना','close-mandala':'मंडल बंद करें'},
  od:{'brand':'ଦିବ୍ୟ ଜୀବନ ସିଦ୍ଧ ଆଶ୍ରମ','tagline':'ବ୍ରହ୍ମ ବିଦ୍ୟାର ପ୍ରାଚୀନ ଜ୍ୟୋତି ଅଖଣ୍ଡ ରଖିବା','loc':'ବୋରୀଗୁମ୍ମା · ହ୍ରଦଲି · ଓଡ଼ିଶା','nav-home':'ଘର','nav-about':'ବିଷୟରେ','nav-shop':'ଦୋକାନ','nav-events':'ଇଭେଣ୍ଟ','nav-diksha':'ଦୀକ୍ଷା','nav-books':'ପୁସ୍ତକ','nav-courses':'ପାଠ୍ୟକ୍ରମ','nav-sadhana':'ସାଧନା','close-mandala':'ମଣ୍ଡଳ ବନ୍ଦ କର'}
};

function applyLang(l){
  lang=l;localStorage.setItem('diya-lang',l);
  const t=I18N[l]||I18N.en;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(t[k])el.textContent=t[k];});
  document.querySelectorAll('.lb').forEach(b=>b.classList.toggle('on',b.dataset.lang===l));
  document.querySelectorAll('.mm-lang a').forEach(a=>a.classList.toggle('on',a.dataset.lang===l));
}

/* ═══════════════════════════════════════════
   INITIALIZATION BOOTSTRAP
   ═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  // Veil fade in
  const veil=document.getElementById('veil');
  if (veil) {
    setTimeout(()=>{veil.style.opacity='0';veil.style.pointerEvents='none';},60);
  }

  initLoader();
  initCursor();
  initNav();
  initMM();

  // Bind logo and footer navigation links
  document.querySelectorAll('[data-page]').forEach(el=>{
    el.addEventListener('click',e=>{
      if(el.tagName==='A'||el.tagName==='BUTTON') e.preventDefault();
      navigate(el.dataset.page);
    });
  });

  // Bind language switch triggers (header switches + megamenu language selectors)
  document.querySelectorAll('.lb, .mm-lang a').forEach(b=>{
    b.addEventListener('click',e=>{
      e.preventDefault();
      applyLang(b.dataset.lang);
    });
  });

  // Load EJS pre-rendered page logic
  initPageBehaviours();
  applyLang(lang);
});
