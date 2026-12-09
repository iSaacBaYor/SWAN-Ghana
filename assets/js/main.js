(() => {
  const root = document.documentElement;
  const stored = localStorage.getItem('theme');
  if (stored) root.setAttribute('data-theme', stored);

  document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    const toTop = document.querySelector('.to-top');
    const onScroll = () => {
      const y = window.scrollY;
      navbar?.classList.toggle('scrolled', y > 20);
      toTop?.classList.toggle('show', y > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const menuBtn = document.querySelector('.menu-toggle');
    const closeMenu = () => { document.body.classList.remove('menu-open'); menuBtn?.setAttribute('aria-expanded', 'false'); };
    menuBtn?.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (window.innerWidth > 960) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    document.querySelector('.theme-toggle')?.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));

    const slider = document.querySelector('.hero-slider');
    if (slider) {
      const slides = [...slider.querySelectorAll('img')], dotsWrap = slider.querySelector('.slider-dots');
      let current = 0, timer;
      const dots = slides.map((_, i) => {
        const d = document.createElement('button');
        d.type = 'button'; d.setAttribute('aria-label', `Show slide ${i + 1}`);
        d.addEventListener('click', () => { show(i); start(); });
        dotsWrap.appendChild(d); return d;
      });
      const show = i => {
        slides[current].classList.remove('active'); dots[current].classList.remove('active');
        current = (i + slides.length) % slides.length;
        slides[current].classList.add('active'); dots[current].classList.add('active');
      };
      const start = () => { clearInterval(timer); timer = setInterval(() => show(current + 1), 5000); };
      dots[0].classList.add('active');
      start();
    }

    const counterIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target, target = +el.dataset.count, suffix = el.dataset.suffix || '';
        const start = performance.now(), dur = 1600;
        const tick = now => {
          const p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterIO.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach(el => counterIO.observe(el));

    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
      const f = btn.dataset.filter;
      document.querySelectorAll('.project').forEach(p => {
        p.classList.toggle('hide', f !== 'all' && p.dataset.category !== f);
      });
    }));

    const form = document.querySelector('#contact-form');
    if (form) {
      const rules = {
        name: v => v.trim().length >= 2 || 'Please enter your name.',
        email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email.',
        subject: v => v.trim().length > 0 || 'Please choose a subject.',
        message: v => v.trim().length >= 10 || 'Message should be at least 10 characters.'
      };
      const validate = input => {
        const rule = rules[input.name]; if (!rule) return true;
        const res = rule(input.value), field = input.closest('.field');
        field.classList.toggle('invalid', res !== true);
        field.querySelector('.error').textContent = res === true ? '' : res;
        return res === true;
      };
      form.querySelectorAll('input,textarea,select').forEach(i => {
        i.addEventListener('blur', () => validate(i));
        i.addEventListener('input', () => i.closest('.field')?.classList.contains('invalid') && validate(i));
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const ok = [...form.querySelectorAll('input,textarea,select')].map(validate).every(Boolean);
        if (!ok) { form.querySelector('.invalid input,.invalid textarea,.invalid select')?.focus(); return; }
        const btn = form.querySelector('button[type=submit]'), label = btn.innerHTML;
        btn.disabled = true; btn.textContent = 'Sending...';
        setTimeout(() => {
          btn.disabled = false; btn.innerHTML = label; form.reset();
          const s = document.querySelector('.form-success'); s.classList.add('show');
          setTimeout(() => s.classList.remove('show'), 6000);
        }, 1100);
      });
    }

    document.querySelectorAll('.newsletter').forEach(n => n.addEventListener('submit', e => {
      e.preventDefault();
      const i = n.querySelector('input'); i.value = ''; i.placeholder = 'Thanks for subscribing!';
    }));

    const y = document.querySelector('#year'); if (y) y.textContent = new Date().getFullYear();
  });
})();
