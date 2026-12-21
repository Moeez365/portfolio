(() => {
  const work = document.getElementById('selected-work');
  if (!work) return;
  const toggle = work.querySelector('.mw-motion');
  const cards = Array.from(work.querySelectorAll('.mw-card'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const small = matchMedia('(max-width:800px)');
  let wanted = true;
  let stop = () => {};

  cards.forEach(card => {
    const modal = card.querySelector('dialog');
    const open = card.querySelector('.mw-open');
    const hit = card.querySelector('.mw-hit');
    if (typeof modal.showModal !== 'function') return;
    const show = () => {
      if (modal.open) return;
      modal.showModal();
      modal.scrollTop = 0;
      modal.querySelector('.mw-close').focus({ preventScroll: true });
      if (work.dataset.motion === 'on' && modal.animate) {
        modal.animate([{opacity:.3, transform:'translateY(16px) scale(.98)'},{opacity:1,transform:'none'}],
          {duration:330,easing:'cubic-bezier(.2,.85,.3,1)'});
      }
    };
    open.hidden = hit.hidden = false;
    open.addEventListener('click', show);
    hit.addEventListener('click', show);
    modal.addEventListener('click', e => {
      if (e.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
    });
    modal.addEventListener('close', () => open.focus({preventScroll:true}));
  });

  function start() {
    stop();
    const enabled = wanted && !reduced.matches;
    work.dataset.motion = enabled ? 'on' : 'off';
    toggle.hidden = reduced.matches;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.querySelector('span').textContent = enabled ? 'Pause motion' : 'Play motion';
    if (!enabled) return;

    const clean = [], compact = small.matches;
    const hasGsap = !!(window.gsap && window.ScrollTrigger);
    if (hasGsap) gsap.registerPlugin(ScrollTrigger);
    const teardown = new AbortController();
    const options = {signal:teardown.signal, passive:true};
    const visible = new Set();
    const animations = new Set();
    const enter = card => {
      if (visible.has(card)) return;
      visible.add(card);
      card.classList.add('mw-in');
      if (card.dataset.appeared) return;
      card.dataset.appeared = 'yes';
      const image = card.querySelector('.mw-visual');
      const body = card.querySelector('.mw-body');
      const dir = cards.indexOf(card) % 2 === 1 ? 1 : -1;
      if (window.gsap) {
        const tl = gsap.timeline({defaults:{ease:'power3.out'}});
        tl.fromTo(image, {clipPath:'inset(10% 3% 45% 3%)',scale:.92,rotation:dir*2.4},
          {clipPath:'inset(0% 0% 0% 0%)',scale:1,rotation:0,duration:1.15,clearProps:'transform,clipPath'})
          .fromTo(body.querySelectorAll(":scope > :not(dialog)"), {y:18,opacity:.28}, {y:0,opacity:1,stagger:.045,duration:.62,clearProps:'transform,opacity'},.16);
        clean.push(()=>{tl.kill();image.style.removeProperty('clip-path');image.style.removeProperty('transform');
          body.querySelectorAll(":scope > :not(dialog)").forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('opacity')})});
      } else if (image.animate) {
        const anim=image.animate([{transform:'translateY(30px) scale(.94)',opacity:.4},{transform:'none',opacity:1}],
          {duration:780,easing:'cubic-bezier(.16,.9,.23,1)'});
        animations.add(anim);
      }
    };
    let io=null;
    if ('IntersectionObserver' in window) {
      io=new IntersectionObserver(entries => entries.forEach(e=>{
        if(e.isIntersecting) enter(e.target);
        else {visible.delete(e.target);e.target.classList.remove('mw-in')}
      }),{threshold:0});
    }
    const fallbacks=[];
    cards.forEach((card,i)=>{
      const plane=card.querySelector('.mw-plane');
      const depth=card.querySelector('.mw-depth');
      const layer=card.querySelector('.mw-layer');
      const image=card.querySelector('.mw-visual');
      const right=i%2===1;
      const strength=compact ? 12 : (right ? 58 : 36);
      const inner=compact ? 3 : (right ? 7 : 4.6);
      if(hasGsap) {
        const tl=gsap.timeline({scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:.72,invalidateOnRefresh:true}});
        tl.fromTo(plane,{y:Math.min(14,strength)},{y:-strength*.72,ease:'none',duration:1},0)
          .fromTo(depth,{yPercent:inner,rotation:right?3.4:-2.6},{yPercent:-inner,rotation:right?-3.4:2.6,ease:'none',duration:1},0);
        clean.push(()=>{tl.scrollTrigger?.kill();tl.kill()});
      } else {
        fallbacks.push(()=>{
          const r=card.getBoundingClientRect();
          const t=Math.min(1,Math.max(-1,2*(r.top+r.height/2-innerHeight/2)/(r.height+innerHeight)));
          plane.style.transform='translate3d(0,'+(t>0?Math.min(strength,14)*t:strength*.72*t)+'px,0)';
          depth.style.transform='translateY('+(inner*t)+'%) rotate('+(t*(right?3:-2))+'deg)';
        });
      }
      if (fine.matches && !compact && window.gsap) {
        const setters=['rotationX','rotationY','xPercent','yPercent','scale'].map(prop=>
          gsap.quickTo(layer,prop,{duration:.65,ease:'power3.out'}));
        function tilt(x,y,zoom) {
          setters[0](-y*9);setters[1](x*12);setters[2](x*5);setters[3](y*4);setters[4](zoom);
        }
        image.addEventListener('pointermove',e=>{
          if(e.pointerType==='touch') return;
          const r=image.getBoundingClientRect();
          tilt((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5,1.035);
        },options);
        ['pointerleave','pointercancel','click'].forEach(name=>image.addEventListener(name,()=>tilt(0,0,1),options));
        clean.push(()=>setters.forEach(set=>set.tween.kill()));
      }
      if(io) io.observe(card);else enter(card);
      clean.push(()=>{
        card.classList.remove('mw-in');
        [plane,depth,layer].forEach(el=>el.style.removeProperty('transform'));
      });
    });
    if(fallbacks.length) {
      let frame=0;
      const draw=()=>{frame=0;fallbacks.forEach(fn=>fn())};
      const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};
      draw();
      window.addEventListener('scroll',queue,options);
      window.addEventListener('resize',queue,options);
      clean.push(()=>cancelAnimationFrame(frame));
    }
    stop=()=>{
      io?.disconnect();
      teardown.abort();
      animations.forEach(anim=>anim.cancel());
      clean.forEach(fn=>fn());
      stop=()=>{};
    };
  }
  toggle.addEventListener('click',()=>{wanted=!wanted;start()});
  [reduced,fine,small].forEach(m=>m.addEventListener('change',start));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
