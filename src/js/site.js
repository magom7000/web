(function () {
  // --- video facade: nothing is loaded from Vimeo/YouTube before the visitor clicks ---
  document.querySelectorAll('.video[data-embed]').forEach(function (box) {
    var b = box.querySelector('button');
    if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = box.dataset.embed + (box.dataset.embed.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.title = 'Video';
      box.replaceChildren(f);
    });
  });

  // --- lightbox ---
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!links.length) return;
  var lb, img, cap, idx = 0, last;
  function build() {
    lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button class="x" aria-label="×">×</button><button class="pv" aria-label="‹">‹</button><img alt=""><p></p><button class="nx" aria-label="›">›</button>';
    document.body.appendChild(lb);
    img = lb.querySelector('img'); cap = lb.querySelector('p');
    lb.querySelector('.x').onclick = close;
    lb.querySelector('.pv').onclick = function () { show(idx - 1); };
    lb.querySelector('.nx').onclick = function () { show(idx + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx];
    var thumb = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = a.dataset.caption || '';
    var one = links.length < 2;
    lb.querySelector('.pv').hidden = one; lb.querySelector('.nx').hidden = one;
  }
  function open(i) { if (!lb) build(); last = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; show(i); lb.querySelector('.x').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
})();
