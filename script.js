const qs=(s,p=document)=>p.querySelector(s); const qsa=(s,p=document)=>[...p.querySelectorAll(s)];

const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('visible'); observer.unobserve(e.target); }
}), {threshold:.12});
qsa('.reveal').forEach(el => observer.observe(el));

// Cursor spotlight + subtle escape-room atmosphere.
window.addEventListener('pointermove', e => {
  document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
  document.documentElement.style.setProperty('--my', `${e.clientY}px`);
});

// Archive filters with a soft re-layout.
const filterButtons = qsa('.filters button');
const cards = qsa('.card');
filterButtons.forEach(btn => btn.addEventListener('click', () => {
  filterButtons.forEach(b=>b.classList.remove('active')); btn.classList.add('active');
  const f=btn.dataset.filter;
  cards.forEach((card,i) => {
    const hide=f !== 'all' && card.dataset.type !== f;
    setTimeout(()=>card.classList.toggle('hide',hide),i*35);
  });
}));

// Image lightbox; note cards flip instead of opening.
const modal = qs('.modal'); const modalImg = qs('img',modal); const caption=qs('figcaption',modal);
qsa('.card:not(.note-card) .media').forEach(media => media.addEventListener('click', () => {
  const card=media.closest('.card'); modalImg.src=qs('img',media).src;
  caption.textContent=`${qs('h3',card)?.textContent || ''} — ${qs('p',card)?.textContent || ''}`;
  modal.classList.add('show'); modal.setAttribute('aria-hidden','false');
}));
qsa('.note-card').forEach(card => card.addEventListener('click', e => {
  if(e.target.closest('h3, p, small') && !e.target.closest('.note-flipper')) return;
  card.classList.toggle('flipped');
}));
const closeModal=()=>{modal.classList.remove('show');modal.setAttribute('aria-hidden','true')};
qs('button',modal).addEventListener('click',closeModal); modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

// Parallax / floating cards follow the pointer very slightly.
qsa('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r=card.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5; const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(800px) rotateX(${-y*3}deg) rotateY(${x*4}deg) translateY(-7px)`;
  });
  card.addEventListener('pointerleave',()=>card.style.transform='');
});
const heroObj=qs('.hero-object');
window.addEventListener('pointermove', e => {
  const x=(e.clientX/window.innerWidth-.5)*14, y=(e.clientY/window.innerHeight-.5)*14;
  if(heroObj) heroObj.style.translate=`${x}px ${y}px`;
  const map=qs('.hero-map'); if(map) map.style.translate=`${-x*.35}px ${-y*.35}px`;
});

// Timeline unfolds according to scroll progress through the section.
const timeline=qs('.timeline'); const progress=qs('.timeline-progress span'); const steps=qsa('.step');
function updateTimeline(){
  if(!timeline) return; const r=timeline.getBoundingClientRect();
  const start=window.innerHeight*.75, end=-r.height*.15;
  const p=Math.max(0,Math.min(1,(start-r.top)/(start-end)));
  if(progress) progress.style.width=`${p*100}%`;
  steps.forEach((s,i)=>s.classList.toggle('active',p >= i/(steps.length-.2)));
}
window.addEventListener('scroll',updateTimeline,{passive:true}); updateTimeline();

// Magnetic buttons.
qsa('.magnetic').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.12}px)`});
  el.addEventListener('pointerleave',()=>el.style.transform='');
});

qs('.secret-button')?.addEventListener('click',()=>qs('.secret-message').classList.toggle('show'));
// Expanded encounter-room sequence.
const chapters=qsa('.timeline-chapter');
const timelineImage=qs('#timeline-image'); const timelineTime=qs('#timeline-time'); const timelineCaption=qs('#timeline-caption');
if(chapters.length && timelineImage){
  const chapterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting) return;
    chapters.forEach(c=>c.classList.remove('active')); entry.target.classList.add('active');
    const frame=timelineImage.closest('.evidence-frame'); frame.classList.add('changing');
    setTimeout(()=>{timelineImage.src=entry.target.dataset.image; timelineTime.textContent=entry.target.dataset.time; timelineCaption.textContent=entry.target.dataset.caption; frame.classList.remove('changing');},220);
    const index=chapters.indexOf(entry.target); qsa('.room-code span').forEach((digit,i)=>digit.style.transform=i<=index?`translateY(-${Math.min(index,3)}px)`:'');
  }),{rootMargin:'-32% 0px -45% 0px',threshold:0}); chapters.forEach(c=>chapterObserver.observe(c));
  qsa('.clue-button').forEach(btn=>btn.addEventListener('click',()=>btn.nextElementSibling.classList.toggle('open')));
}
