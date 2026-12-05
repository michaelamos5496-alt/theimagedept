/* ==========================================================================
   Holiday theme switch. Load in <head> (not deferred) so the class is set
   before first paint. Turns itself on from Dec 1 to Jan 6.
   Override for previewing: ?holiday=1 forces it on, ?holiday=0 forces it off.
   ========================================================================== */
(function () {
  var root = document.documentElement;
  var q = /[?&]holiday=([01])/.exec(location.search);
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var inSeason = m === 11 || (m === 0 && d <= 6);
  var on = q ? q[1] === '1' : inSeason;
  if (!on) return;
  root.classList.add('holiday');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var nav = document.getElementById('nav');

    // Seasonal copy swaps: <el data-holiday-text="...">
    document.querySelectorAll('[data-holiday-text]').forEach(function (el) {
      el.textContent = el.getAttribute('data-holiday-text');
    });

    // Greeting ribbon at the top of the header; folds away once you scroll.
    if (nav) {
      var ribbon = document.createElement('div');
      ribbon.className = 'hol-ribbon';
      ribbon.innerHTML =
        '<a href="contact.html"><span class="hol-star" aria-hidden="true">&#10022;</span>' +
        '<span>Happy holidays from TheImageDept<span class="hol-long"> &mdash; planning a new-year launch?</span></span>' +
        '<u>Let&rsquo;s talk</u><span aria-hidden="true">&rarr;</span></a>';
      nav.insertBefore(ribbon, nav.firstChild);
      var onScroll = function () { nav.classList.toggle('hol-collapsed', (window.scrollY || 0) > 80); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // String lights hanging under the nav bar.
    if (nav) {
      var lights = document.createElement('div');
      lights.className = 'hol-lights';
      lights.setAttribute('aria-hidden', 'true');
      nav.appendChild(lights);
      var colors = ['b-red', 'b-gold', 'b-green', 'b-white'];
      var drawLights = function () {
        var w = nav.clientWidth;
        var gap = w < 640 ? 44 : 58;
        var n = Math.max(2, Math.round(w / gap));
        var step = w / n, sag = 9, path = 'M0,1', bulbs = '';
        for (var i = 0; i < n; i++) {
          var x0 = i * step, x1 = x0 + step, mx = x0 + step / 2;
          path += ' Q' + mx.toFixed(1) + ',' + (1 + sag * 2) + ' ' + x1.toFixed(1) + ',1';
          var by = 1 + sag; // lowest point of the arc
          var delay = (-(Math.random() * 2.6)).toFixed(2);
          bulbs +=
            '<rect class="cap" x="' + (mx - 2).toFixed(1) + '" y="' + (by - 1) + '" width="4" height="3.5" rx="0.8"/>' +
            '<ellipse class="bulb ' + colors[i % colors.length] + '" cx="' + mx.toFixed(1) + '" cy="' + (by + 6.5) +
            '" rx="3.2" ry="4.8" style="animation-delay:' + delay + 's"/>';
        }
        lights.innerHTML =
          '<svg viewBox="0 0 ' + w + ' 26" preserveAspectRatio="none"><path class="wire" d="' + path + '"/>' + bulbs + '</svg>';
      };
      drawLights();
      var t;
      window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(drawLights, 150); }, { passive: true });
    }

    // Footer sign-off next to the copyright line.
    var copy = Array.prototype.find.call(document.querySelectorAll('footer span'), function (s) {
      return /©/.test(s.textContent);
    });
    if (copy && copy.parentNode) {
      var sign = document.createElement('span');
      sign.className = 'hol-signoff';
      sign.innerHTML = 'Happy holidays &amp; a bright new year &#10022;';
      copy.parentNode.insertBefore(sign, copy.nextSibling);
    }

    if (!reduceMotion) startSnow();
  });

  // Gentle snowfall. Flakes drift with a little wind and part around the cursor.
  function startSnow() {
    var canvas = document.createElement('canvas');
    canvas.id = 'hol-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0, flakes = [], mouse = { x: -9999, y: -9999 };

    function makeFlake(randomY) {
      var depth = Math.random();            // 0 = far, 1 = near
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10,
        r: 0.8 + depth * 2.4,
        vy: 0.25 + depth * 0.9,
        sway: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        a: 0.35 + depth * 0.55,
        ox: 0
      };
    }
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var target = Math.round(Math.min(120, (w * h) / 13000));
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = target;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });

    var last = performance.now(), running = true;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) { last = performance.now(); requestAnimationFrame(frame); }
    });

    function frame(now) {
      if (!running) return;
      var dt = Math.min(48, now - last) / 16.67; last = now;
      var t = now / 1000, wind = Math.sin(t * 0.15) * 0.35;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt;
        f.x += (wind + Math.sin(t * f.sway + f.phase) * 0.3) * dt;
        // part around the cursor
        var dx = f.x - mouse.x, dy = f.y - mouse.y, dist2 = dx * dx + dy * dy;
        if (dist2 < 8100) { var dist = Math.sqrt(dist2) || 1; f.ox += (dx / dist) * (1 - dist / 90) * 2.2 * dt; }
        f.ox *= 0.94;
        if (f.y > h + 10) { flakes[i] = makeFlake(false); continue; }
        if (f.x < -10) f.x = w + 10; else if (f.x > w + 10) f.x = -10;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x + f.ox, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
