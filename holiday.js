/* ==========================================================================
   Holiday theme switch. Load in <head> (not deferred) so the class is set
   before first paint. Turns itself on from Dec 1 to Jan 6.
   Override for previewing: ?holiday=1 forces it on, ?holiday=0 forces it off.
   The homepage showreel swaps to the holiday film on its own (see index.html).
   ========================================================================== */
(function () {
  var root = document.documentElement;
  var q = /[?&]holiday=([01])/.exec(location.search);
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var inSeason = m === 11 || (m === 0 && d <= 6);
  var on = q ? q[1] === '1' : inSeason;
  if (!on) return;
  root.classList.add('holiday');

  // Greeting changes through the season: a countdown to Christmas, then New Year wishes.
  function greeting() {
    if (m === 11 && d < 25) {
      var left = 25 - d;
      return '<span class="hol-count">' + left + '</span> ' + (left === 1 ? 'day' : 'days') + ' to Christmas';
    }
    if (m === 11) return 'Merry Christmas from TheImageDept';
    return 'Happy New Year from TheImageDept';
  }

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
        '<span>' + greeting() + '<span class="hol-long"> &mdash; planning a new-year launch?</span></span>' +
        '<u>Let&rsquo;s talk</u><span aria-hidden="true">&rarr;</span></a>';
      nav.insertBefore(ribbon, nav.firstChild);
      var onScroll = function () { nav.classList.toggle('hol-collapsed', (window.scrollY || 0) > 80); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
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
  });
})();
