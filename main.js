(function () {
  'use strict';

  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- theme (dark by default, visitor can switch) ---------- */
  var themeBtn = $('#theme');
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('rk-theme', t); } catch (e) {} }
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  var startTheme = 'dark';
  try { if (localStorage.getItem('rk-theme') === 'light') startTheme = 'light'; } catch (e) {}
  setTheme(startTheme, false);
  if (themeBtn) themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
  });

  /* year */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- scroll reveal ---------- */
  var reveals = $$('.reveal');
  function showNow(el) { el.classList.add('in'); }
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(showNow);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { showNow(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) showNow(el); else io.observe(el);
    });
    /* safety net so content is never stuck hidden */
    setTimeout(function () { reveals.forEach(function (el) { if (!el.classList.contains('in')) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight) showNow(el); } }); }, 1800);
  }

  /* ---------- counters ---------- */
  function runCount(el) {
    var to = parseFloat(el.getAttribute('data-to')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = to.toFixed(dec) + suf; return; }
    var t0 = null, dur = 1600;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counts = $$('.count');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counts.forEach(function (c) { cio.observe(c); });
  } else { counts.forEach(runCount); }

  /* ---------- typing ---------- */
  var typed = $('#typed');
  if (typed && !reduce) {
    var roles = ['Java Full Stack Developer', 'Aspiring Software Engineer', 'Computer Science Graduate', 'Open to Fresher Roles'];
    var ri = 0, ci = 0, del = false;
    typed.textContent = '';
    (function tick() {
      var word = roles[ri];
      ci += del ? -1 : 1;
      typed.textContent = word.slice(0, ci);
      var wait = del ? 36 : 70;
      if (!del && ci === word.length) { wait = 1700; del = true; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  }

  /* ---------- scroll progress + active nav ---------- */
  var bar = $('#progress'), ticking = false;
  function onScroll() {
    var h = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var navLinks = $$('.links a');
  if ('IntersectionObserver' in window) {
    var secs = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { sio.observe(s); });
  }

  /* ---------- cursor glow ---------- */
  var glow = $('#glow');
  if (glow && fine && !reduce) {
    var gx = 0, gy = 0, tx = 0, ty = 0, started = false;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!started) { gx = tx; gy = ty; started = true; glow.classList.add('on'); loop(); }
    }, { passive: true });
    function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      requestAnimationFrame(loop);
    }
  }

  /* ---------- tilt + spotlight cards ---------- */
  if (fine && !reduce) {
    $$('.tilt').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        var rx = ((y / r.height) - 0.5) * -6, ry = ((x / r.width) - 0.5) * 6;
        card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
        card.classList.add('moving');
        card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        card.classList.remove('moving');
        card.style.transform = '';
      });
    });
    /* magnetic buttons */
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- request flow through the stack ---------- */
  var layers = $$('.layer'), wires = $$('.wire'), cap = $('#cap'), capdir = $('#capdir');
  if (layers.length) {
    var seq = [0, 1, 2, 3, 2, 1];
    var downCaps = ['React sends an HTTP request from the browser.', 'A Spring Boot controller receives the request and routes it.', 'Spring Data JPA turns the call into a database query.', 'MySQL stores the rows and returns the result.'];
    var upCaps = { 2: 'Entities come back as Java objects.', 1: 'The API returns the result as JSON.', 0: 'React renders the response on screen.' };
    var pos = 0, paused = false, timer = null;
    function setStep(i, dir, text) {
      layers.forEach(function (l, k) { l.classList.toggle('active', k === i); });
      wires.forEach(function (w) { w.classList.remove('down', 'up'); });
      if (dir === 'down' && i > 0) { var w1 = wires[i - 1]; void w1.offsetWidth; w1.classList.add('down'); }
      if (dir === 'up' && i < wires.length) { var w2 = wires[i]; void w2.offsetWidth; w2.classList.add('up'); }
      capdir.textContent = dir === 'down' ? 'Request ↓' : dir === 'up' ? 'Response ↑' : 'Layer';
      cap.textContent = text;
    }
    function advance() {
      if (paused) return;
      var i = seq[pos], goingDown = pos < 3;
      setStep(i, goingDown ? 'down' : 'up', goingDown ? downCaps[i] : upCaps[i]);
      if (pos === 3) { capdir.textContent = 'Query ↓'; }
      pos = (pos + 1) % seq.length;
    }
    function startFlow() { advance(); timer = setInterval(advance, 1700); }
    var box = $('.arch');
    layers.forEach(function (l, i) {
      function focusLayer() { paused = true; setStep(i, null, l.getAttribute('data-cap')); }
      l.addEventListener('mouseenter', focusLayer);
      l.addEventListener('focus', focusLayer);
    });
    box.addEventListener('mouseleave', function () { paused = false; });
    box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget)) paused = false; });
    if (reduce) { setStep(0, null, downCaps[0]); }
    else if ('IntersectionObserver' in window) {
      var aio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !timer) startFlow();
          else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
        });
      }, { threshold: 0.3 });
      aio.observe(box);
    } else { startFlow(); }
  }

  /* ---------- hero particle network ---------- */
  var cv = $('#net');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), pts = [], mouse = { x: -999, y: -999 }, running = true;
    var hero = cv.parentElement;
    function size() {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(80, Math.round(W * H / 16000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.4 + 0.6 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var lt = root.getAttribute('data-theme') === 'light';
      var dotC = lt ? 'rgba(179,90,0,0.7)' : 'rgba(255,184,77,0.75)', lnC = lt ? 'rgba(31,95,191,' : 'rgba(95,163,224,', msC = lt ? 'rgba(179,90,0,' : 'rgba(255,167,38,', lnA = lt ? 0.34 : 0.22;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = dotC; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 14400) {
            ctx.strokeStyle = lnC + (lnA * (1 - d / 14400)).toFixed(3) + ')';
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
        if (md < 22500) {
          ctx.strokeStyle = msC + (0.5 * (1 - md / 22500)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      if (running && !reduce) requestAnimationFrame(draw);
    }
    size(); draw();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce) draw(); }, 200); });
    hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    hero.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var vis = es[0].isIntersecting;
        if (vis && !running) { running = true; if (!reduce) requestAnimationFrame(draw); }
        running = vis;
      }, { threshold: 0 }).observe(hero);
    }
  }

  /* ---------- contact ---------- */
  var email = 'rekhachithaluri@gmail.com';
  var copyBtn = $('#copy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    function fallback() {
      var r = doc.createRange(); r.selectNodeContents($('#email'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      copyBtn.textContent = 'Selected';
    }
    try {
      navigator.clipboard.writeText(email).then(function () {
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1800);
      }, fallback);
    } catch (e) { fallback(); }
  });

  /* ---------- contact form ----------
     To send messages straight to your inbox: create a free form at formspree.io,
     copy its endpoint (https://formspree.io/f/xxxxxxxx) and paste it between the quotes. */
  var FORM_ENDPOINT = '';
  var form = $('#form'), status = $('#status'), sent = $('#sent'), lastMsg = '';
  function showSent(subject, body) {
    $('#send-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('#send-mailto').href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    lastMsg = 'To: ' + email + '\nSubject: ' + subject + '\n\n' + body;
    $('#sent-text').textContent = lastMsg;
    sent.hidden = false;
  }
  var sendCopy = $('#send-copy');
  if (sendCopy) sendCopy.addEventListener('click', function () {
    function pick() {
      var r = doc.createRange(); r.selectNodeContents($('#sent-text'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      sendCopy.textContent = 'Selected, press copy';
    }
    try {
      navigator.clipboard.writeText(lastMsg).then(function () {
        sendCopy.textContent = 'Copied';
        setTimeout(function () { sendCopy.textContent = 'Copy message'; }, 1800);
      }, pick);
    } catch (err) { pick(); }
  });
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = $('#f-name').value.trim(), m = $('#f-email').value.trim(), msg = $('#f-msg').value.trim();
    sent.hidden = true;
    if (!n || !m || !msg) { status.textContent = 'Please fill in your name, email and message.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(m)) { status.textContent = 'That email address does not look right.'; return; }
    var subject = 'Portfolio enquiry from ' + n;
    var body = msg + '\n\n' + n + '\n' + m;
    if (FORM_ENDPOINT) {
      status.textContent = 'Sending...';
      var fd = new FormData(form); fd.append('_subject', subject);
      fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then(function (r) {
        if (!r.ok) throw new Error('failed');
        form.reset(); status.textContent = 'Thank you, your message was sent. I will reply soon.';
      }).catch(function () {
        status.textContent = 'The message could not be sent from here. Use one of the options below.';
        showSent(subject, body);
      });
    } else {
      status.textContent = '';
      showSent(subject, body);
    }
  });

  /* ---------- resume: view and download ---------- */
  /* On the live site these are ordinary links. Inside the Claude preview, which blocks downloads and new tabs, they use the viewer instead. */
  var inViewer = !!(window.claude && typeof window.claude.use === 'function');
  var rdlg = $('#resume-lb');
  function openResume() {
    if (!rdlg) return;
    if (rdlg.open) return;
    if (rdlg.showModal) rdlg.showModal(); else rdlg.setAttribute('open', '');
  }
  $$('[data-view-resume]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (inViewer) { e.preventDefault(); openResume(); } });
  });
  if (rdlg) {
    $('#rlb-close').addEventListener('click', function () { rdlg.close(); });
    rdlg.addEventListener('click', function (e) { if (e.target === rdlg) rdlg.close(); });
  }
  $$('[data-dl]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!inViewer) return;
      e.preventDefault();
      window.claude.use('downloads').then(function (d) {
        if (!d) { openResume(); return; }
        return fetch(a.getAttribute('href')).then(function (r) { return r.blob(); }).then(function (blob) {
          return d.save({ filename: 'Rekha-Chittaloori-Resume.pdf', data: blob });
        });
      }).catch(function (err) { if (!err || err.code !== 'declined') openResume(); });
    });
  });
})();
