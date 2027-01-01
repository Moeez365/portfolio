(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const header = $('header');
  const menu = $('#menu');
  const nav = $('#navigation');
  menu.hidden = false;

  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    if (open) $('a', nav).focus({preventScroll:true});
  }
  menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', () => showMenu(false));
  document.addEventListener('pointerdown', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) showMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      showMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:800px)').addEventListener('change', () => showMenu(false));

  // One measurement per frame for the reading progress and current anchor.
  const links = all('a', nav);
  const sections = links.map(link => $(link.hash));
  let scheduled = false;
  let current = -1;
  function updateHeader() {
    scheduled = false;
    const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const edge = header.offsetHeight + 40;
    let next = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= edge) next = i;
    });
    if (scrollY >= range - 2) next = sections.length - 1;
    header.style.setProperty('--read', Math.min(1, Math.max(0, scrollY / range)));
    if (next === current) return;
    current = next;
    links.forEach((link, i) => {
      if (i === next) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(updateHeader);
    scheduled = true;
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  updateHeader();

  const clock = new Intl.DateTimeFormat('en-US',{
    timeZone:'Asia/Karachi',hour:'numeric',minute:'2-digit'
  });
  function tick() { $('#pkt').textContent = clock.format(new Date()); }
  tick();
  setInterval(tick, 15000);
  $('#year').textContent = new Date().getFullYear();

  const ribbon = $('.diagonal-ticker-wrap');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (target === ribbon) {
          ribbon.classList.toggle('rolling',isIntersecting);
        } else if (isIntersecting) {
          target.classList.add('revealed');
          observer.unobserve(target);
        }
      });
    });
    observer.observe(ribbon);
    all('[data-reveal]').forEach(el => observer.observe(el));
  }

  function pressed(button, selector) {
    all(selector, button.parentElement).forEach(item =>
      item.setAttribute('aria-pressed',String(item === button)));
  }
  function pickCategory(category) {
    const choice = all('[data-category]').find(el => el.dataset.category === category);
    pressed(choice,'[data-category]');
    all('[data-tools]').forEach(list => { list.hidden = list.dataset.tools !== category; });
  }
  all('[data-category]').forEach(btn =>
    btn.addEventListener('click', () => pickCategory(btn.dataset.category)));
  all('[data-pick]').forEach(link =>
    link.addEventListener('click', () => pickCategory(link.dataset.pick)));

  // Recreate each miniature on open. Closing discards input and demonstration state.
  const sample = $('#sample');
  const body = $('#sample-body');
  const examples = {
    design() {
      all('[data-layout]', body).forEach(button => button.onclick = () => {
        pressed(button,'[data-layout]');
        $('.mini-site', body).dataset.size = button.dataset.layout;
      });
    },
    dev() {
      const input = $('input', body);
      $('.composer', body).onsubmit = e => {
        e.preventDefault();
        const message = input.value.trim();
        if (!message) { input.focus(); return; }
        all('.inbox',body).forEach(inbox => {
          const bubble = document.createElement('span');
          bubble.textContent = message;
          inbox.append(bubble);
          if (inbox.children.length > 25) inbox.firstElementChild.remove();
          inbox.scrollTop = inbox.scrollHeight;
        });
        input.value = '';
        input.focus();
      };
    },
    store() {
      all('[data-color]', body).forEach(button => button.onclick = () => {
        pressed(button,'[data-color]');
        $('.product svg',body).style.color = 'var(--' + button.dataset.color + ')';
      });
      const [minus,plus] = all('.checkout button',body);
      let quantity = 1;
      function adjust(delta) {
        quantity = Math.max(1,Math.min(99,quantity + delta));
        minus.disabled = quantity === 1;
        plus.disabled = quantity === 99;
        $('#quantity').textContent = quantity;
        $('output',body).textContent = 'Total $' + (quantity * 24);
      }
      minus.onclick = () => adjust(-1);
      plus.onclick = () => adjust(1);
    },
    wordpress() {
      $('#headline').oninput = e => {
        $('.editor strong',body).textContent = e.target.value.trim() || 'Untitled';
      };
    }
  };
  all('[data-demo]').forEach(button => button.addEventListener('click', () => {
    const name = $('.service-name',button).textContent;
    const id = button.dataset.demo;
    $('#sample-title').textContent = name;
    $('#discuss').href = 'https://wa.me/923083811132?text=' +
      encodeURIComponent('Hi Moeez, I’d like to discuss ' + name + ' for my project.');
    body.replaceChildren($('#' + id).content.cloneNode(true));
    examples[id]();
    sample.showModal();
    sample.scrollTop = 0;
  }));
  sample.addEventListener('close', () => body.replaceChildren());
  sample.addEventListener('click', e => {
    if (e.target !== sample) return;
    const r = sample.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sample.close();
  });

  const email = $('#email-btn-label');
  const address = email.textContent;
  let reset;
  $('#copy-email-btn').addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(address);
      email.textContent = 'Email copied';
      reset = setTimeout(() => { email.textContent = address; }, 2000);
    } catch {
      email.textContent = address;
      window.getSelection().selectAllChildren(email);
    }
  });
})();
