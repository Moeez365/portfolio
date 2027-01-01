(() => {
  'use strict';
  const work = document.getElementById('selected-work');
  const toggle = work.querySelector('.mw-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...work.querySelectorAll('.mw-open')];
  const art = document.querySelector('.contact-art');
  const floats = [];
  let requested = true;
  let visible = false;
  let enabled = false;

  // Random high and low points create an independent, seamless loop for each sticker.
  const between = (min,max) => min + Math.random() * (max - min);
  function startDrift() {
    if (!art || !art.animate || floats.length) return;
    for (const icon of art.children) {
      if (icon.hidden) continue;
      const points = Array.from({length:6}, (_,i) => ({
        transform: 'translate3d(' + between(-5,5) + 'px,' +
          (i % 2 ? -1 : 1) * between(6,14) + 'px,0) rotate(' + between(-7,7) + 'deg)',
        easing:'cubic-bezier(.42,0,.58,1)'
      }));
      const duration = between(12500,19000);
      const drift = icon.animate([...points,points[0]], {duration,iterations:Infinity});
      drift.currentTime = Math.random() * duration;
      floats.push(drift);
    }
  }
  function syncDrift() {
    if (!enabled) {
      floats.splice(0).forEach(animation => animation.cancel());
      return;
    }
    if (visible) startDrift();
    floats.forEach(animation => visible ? animation.play() : animation.pause());
  }
  function setMotion() {
    enabled = requested && !reduced.matches;
    work.dataset.motion = enabled ? 'on' : 'off';
    toggle.hidden = reduced.matches;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.querySelector('span').textContent = enabled ? 'Pause motion' : 'Play motion';
    if (!enabled) work.querySelectorAll('dialog').forEach(d => d.getAnimations().forEach(a => a.cancel()));
    syncDrift();
  }
  toggle.addEventListener('click', () => { requested = !requested; setMotion(); });
  reduced.addEventListener('change',setMotion);
  setMotion();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        if (el === art) {
          visible = entry.isIntersecting;
          syncDrift();
        } else if (entry.isIntersecting) {
          observer.unobserve(el);
          if (!enabled) continue;
          const delay = cards.indexOf(el) % 2 * 105;
          setTimeout(() => {
            if (!enabled) return;
            el.classList.add('arriving');
            setTimeout(() => el.classList.remove('arriving'),1450);
          }, delay);
        }
      }
    },{threshold:.12});
    cards.forEach(card => observer.observe(card));
    if (art) observer.observe(art);
  } else {
    visible = true;
    syncDrift();
  }

  cards.forEach(card => {
    const modal = document.getElementById(card.getAttribute('aria-controls'));
    card.addEventListener('pointermove', e => {
      if (!enabled || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--x', x * 100 + '%');
      card.style.setProperty('--y', y * 100 + '%');
      card.style.setProperty('--dx', (x - .5) * 18 + 'px');
      card.style.setProperty('--dy', (y - .5) * 12 - 5 + 'px');
    });
    card.addEventListener('click', () => {
      const origin = card.querySelector('.mw-icon').getBoundingClientRect();
      modal.showModal();
      modal.scrollTop = 0;
      if (!enabled || !modal.animate) return;
      const x = (origin.left + origin.width/2 - innerWidth/2) * .32;
      const y = (origin.top + origin.height/2 - innerHeight/2) * .32;
      modal.animate([
        {opacity:0,transform:'translate(' + x + 'px,' + y + 'px) scale(.65)'},
        {opacity:1,transform:'translate(0,0) scale(1)'}
      ],{duration:440,easing:'cubic-bezier(.17,.9,.24,1.08)'});
    });
    modal.addEventListener('click', e => {
      if (e.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
    });
    modal.addEventListener('close', () => card.focus({preventScroll:true}));
  });
})();
