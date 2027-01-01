(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Only animate elements below the initial viewport. Content is visible without JS.
  const hero = document.querySelector('.hero-section');
  if ('IntersectionObserver' in window && !motion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.replace('waiting', 'revealed');
        reveal.unobserve(target);
      }
    }, { rootMargin: '0px 0px -4% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * .9) return;
      el.classList.add('waiting');
      reveal.observe(el);
    });
  }

  const portrait = document.querySelector('.portrait-frame');
  let frame;
  function positionSun() {
    frame = null;
    const box = hero.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const offset = motion.matches ? 0 : Math.min(55, Math.max(0, -box.top * .12));
    portrait.style.setProperty('--shift', offset + 'px');
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(positionSun);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  motion.addEventListener('change', schedule);
  schedule();

  // Use the original procedural renderer on demand, including its CPU fallback.
  const toggle = byId('portrait-toggle');
  const stage = byId('avatar-stage');
  const status = byId('portrait-status');
  const controls = portrait.querySelector('.avatar-controls');
  let loaded = false;
  function showModel(show) {
    stage.hidden = !show;
    byId('portrait-photo').hidden = show;
    controls.hidden = !show;
    portrait.classList.toggle('is-model', show);
    toggle.setAttribute('aria-expanded', String(show));
    toggle.querySelector('span').textContent = show ? 'View photo' : 'View in 3D';
    status.textContent = show ? 'Drag to rotate or use the arrow keys.' : 'Showing photo.';
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    if (loaded) return showModel(stage.hidden);
    toggle.disabled = true;
    toggle.querySelector('span').textContent = 'Loading…';
    const script = document.createElement('script');
    script.src = 'js/avatar.js';
    script.onload = () => {
      loaded = true;
      toggle.disabled = false;
      showModel(true);
    };
    script.onerror = () => {
      toggle.disabled = false;
      showModel(false);
      status.textContent = 'Could not load the portrait. Try again.';
    };
    document.head.append(script);
  });

  // Opening a lower row can collapse a taller one above the viewport.
  document.querySelectorAll('.projects details').forEach(row => {
    row.addEventListener('toggle', () => {
      if (row.open && row.querySelector('summary') === document.activeElement &&
          row.getBoundingClientRect().top < 0) {
        row.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  });

  // QuickChat demo runs locally, with a small, bounded conversation history.
  const demo = byId('quickchat-demo');
  const launch = byId('quickchat-jump');
  const unread = byId('chat-unread');
  const thread = demo.querySelector('.thread');
  const tabs = demo.querySelectorAll('[data-chat]');
  const messages = ['Ready for the trip?', 'Did you pack the camera?', 'The train leaves at nine.', 'See you at the station!'];
  let active, incoming, count;
  function renderChat() {
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.chat === active)));
    unread.hidden = !count;
    unread.textContent = count;
    thread.replaceChildren();
    const visible = active === 'leo' ? ['I’ll send the playlist later.'] : incoming;
    visible.forEach(text => {
      const bubble = document.createElement('p');
      bubble.textContent = text;
      thread.append(bubble);
    });
    thread.scrollTop = thread.scrollHeight;
  }
  function reset() {
    active = 'leo';
    incoming = [messages[0]];
    count = 0;
    renderChat();
    byId('demo-status').textContent = 'Demo reset. Reading Leo’s chat.';
  }
  if (demo.showModal) {
    launch.hidden = false;
    launch.addEventListener('click', () => { reset(); demo.showModal(); });
    tabs.forEach(tab => tab.addEventListener('click', () => {
      active = tab.dataset.chat;
      if (active === 'ava') count = 0;
      renderChat();
      byId('demo-status').textContent = 'Reading ' + tab.dataset.chat + '’s chat.';
    }));
    byId('demo-receive').addEventListener('click', () => {
      const previous = messages.indexOf(incoming.at(-1));
      incoming.push(messages[(previous + 1) % messages.length]);
      if (incoming.length > 20) incoming.shift();
      if (active !== 'ava') count++;
      renderChat();
      byId('demo-status').textContent = count ? 'Unread from Ava: ' + count : 'Message received.';
    });
    byId('demo-reset').addEventListener('click', reset);
    demo.addEventListener('click', event => {
      if (event.target !== demo) return;
      const b = demo.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) demo.close();
    });
  }

  const copy = byId('copy-email');
  const feedback = byId('copy-status');
  let timer;
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(byId('contact-email').textContent);
        feedback.textContent = 'Copied!';
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(byId('contact-email'));
        feedback.textContent = 'Selected — copy manually';
      }
      timer = setTimeout(() => { feedback.textContent = ''; }, 2200);
    });
  }
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit'
  });
  function updateTime() {
    byId('clock').textContent = formatter.format(new Date()) + ' PKT';
  }
  updateTime();
  setInterval(updateTime, 15000);
})();
