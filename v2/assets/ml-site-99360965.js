/* MatLife: wspólny skrypt podglądu (menu, stopka, Lenis, animacje, formularze) */
(function(){
  var ML = window.ML || { assets: '', urls: { shop: '/collections/all', cart: '/cart', edge: {} } };
  function IMG(p){ var k = p.indexOf('//'); if (k > -1) return p.slice(k); return ML.assets + 'ml-' + p.replace(/\//g, '-'); }
        var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* wspólne: symbole, metka z menu, stopka */

  /* prostokątne znaczniki sekcji: [numer][nazwa] */
  var li = 0;
  document.querySelectorAll('[data-lbl]').forEach(function(sec){
    li++;
    var el = document.createElement('div'); el.className = 'lbl';
    el.innerHTML = '<b>' + (li < 10 ? '0' : '') + li + '</b><span>' + sec.dataset.lbl + '</span>';
    var host = sec.querySelector('.kv__in') || sec; host.insertBefore(el, host.firstChild);
  });

  /* Lenis: płynne przewijanie całej strony */
  var lenis = null;
  if (window.Lenis && !reduce){
    lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true });
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
    var heroBg = document.querySelector('.hero__bg');
    if (heroBg) lenis.on('scroll', function(e){ if (e.scroll < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (e.scroll * 0.16).toFixed(1) + 'px,0)'; });
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) return;
    var u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || !u.hash) return;
    var target = document.querySelector(u.hash); if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.5 }); else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', u.hash);
  });

  /* napisy cięte pasami */
  document.querySelectorAll('.slice').forEach(function(el){
    /* glitch = tylko podział na pół: górna połowa stoi, dolna może być przesunięta (data-rest) */
    var txt = el.textContent, n = 2;
    var shift = (el.dataset.rest || '').split(',').map(Number).filter(function(v){ return v; })[0] || 0;
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'vh'; sr.textContent = txt; el.appendChild(sr);
    var sizer = document.createElement('span'); sizer.className = 'slice__sizer'; sizer.textContent = txt; sizer.setAttribute('aria-hidden','true'); el.appendChild(sizer);
    for (var i = 0; i < n; i++){
      var s = document.createElement('span'); s.className = 'slice__s'; s.textContent = txt; s.setAttribute('aria-hidden','true');
      var t = (i / n * 100), b = ((n - 1 - i) / n * 100);
      s.style.setProperty('--t', 'calc(' + t + '% - .5px)');
      s.style.setProperty('--b', 'calc(' + b + '% - .5px)');
      s.style.setProperty('--dx', (i ? 6 : -6) + '%');
      s.style.setProperty('--rest', (i ? shift : 0) + '%');
      s.style.setProperty('--d', (i * 60) + 'ms');
      el.appendChild(s);
    }
  });

  /* zdjęcie przesunięte pasami */
  document.querySelectorAll('[data-strips]').forEach(function(el){
    var n = +el.dataset.strips, src = el.dataset.src;
    var rest = [0,0,7,-5,0,0,16,-11,0,4,0,-8,3,0], inv = {6:1, 11:1};
    for (var i = 0; i < n; i++){
      var s = document.createElement('i');
      s.style.top = (i * 100 / n) + '%';
      s.style.height = 'calc(' + (100 / n) + '% + 1px)';
      s.style.backgroundImage = 'url(' + src + ')';
      s.style.backgroundSize = '100% ' + (n * 100) + '%';
      s.style.backgroundPosition = '0 ' + (i * 100 / (n - 1)) + '%';
      s.style.setProperty('--rest', rest[i % rest.length] + '%');
      s.style.setProperty('--from', ((i % 2 ? 1 : -1) * 34) + '%');
      s.style.setProperty('--d', (i * 45) + 'ms');
      if (inv[i]) s.className = 'inv';
      el.appendChild(s);
    }
  });

  /* belka danych */
  var belt = document.getElementById('belt');
  if (belt){
  var item = '<span>MatLife™ <svg class="ox"><use href="#ox"/></svg></span><span><em class="belt__s">Est. 2019</em> <svg class="ox"><use href="#ox"/></svg></span><span>Fightwear from the streets <svg class="ox"><use href="#ox"/></svg></span><span><em class="belt__s">Respect the grind</em> <svg class="ox"><use href="#ox"/></svg></span><span>matlife.pl <svg class="ox"><use href="#ox"/></svg></span>';
  belt.innerHTML = item + item + item + item;
  }

  /* pojawianie przy przewijaniu */
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  document.querySelectorAll('.rv, .slice, .kv__photo, .cat__row').forEach(function(el){ if (reduce) el.classList.add('in'); else io.observe(el); });

  /* kolor metki zależny od sekcji pod nią */
  var tag = document.getElementById('tag');
  /* linia pomiaru na wysokości środka metki (62 px od góry): jasna sekcja pod metką = czarna metka i czarne menu */
  var tio, toneT, toned = document.querySelectorAll('[data-tone]:not(.tag):not(.hslide)');
  function watchTone(){
    if (tio) tio.disconnect();
    tio = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) tag.dataset.tone = e.target.dataset.tone; });
    }, {rootMargin: '-62px 0px -' + Math.max(0, window.innerHeight - 63) + 'px 0px'});
    toned.forEach(function(s){ tio.observe(s); });
  }
  watchTone();
  window.addEventListener('resize', function(){ clearTimeout(toneT); toneT = setTimeout(watchTone, 150); });

  /* menu */
  var burger = document.getElementById('burger'), scrim = document.getElementById('scrim');
  function setMenu(open){
    tag.dataset.open = open; burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    document.body.classList.toggle('lock', open); scrim.classList.toggle('on', open);
    if (lenis){ if (open) lenis.stop(); else lenis.start(); }
  }
  burger.addEventListener('click', function(){ setMenu(tag.dataset.open !== 'true'); });
  scrim.addEventListener('click', function(){ setMenu(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setMenu(false); });
  tag.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });

  /* zakładki produktów */
  document.querySelectorAll('.tabs button').forEach(function(b){
    b.addEventListener('click', function(){
      b.parentNode.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-selected', x === b); });
    });
  });

  /* kolory kimona */
  var zoom = document.getElementById('zoom'), swname = document.getElementById('swname');
  document.querySelectorAll('.sw button').forEach(function(b){
    b.addEventListener('click', function(){
      document.querySelectorAll('.sw button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      if (zoom) zoom.querySelectorAll('img').forEach(function(im, i){ im.classList.toggle('on', i === +b.dataset.img); });
      if (swname) swname.textContent = b.dataset.name;
      var zd = document.getElementById('zoomd');
      if (zd){ var sets = JSON.parse(zd.dataset.sets)[+b.dataset.img]; zd.querySelectorAll('img').forEach(function(im, k){ if (sets[k]) im.src = sets[k]; }); }
      var zc = document.getElementById('zoomcta'); if (zc) zc.href = ML.urls.edge[['czarne','niebieskie','biale'][+b.dataset.img]] || ML.urls.shop;
    });
  });

  /* formularze: to podgląd, nic nie jest wysyłane */
  document.querySelectorAll('form[data-demo]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      f.classList.add('sent');
      var ok = f.querySelector('.form__ok'); if (ok) ok.focus();
    });
  });

  /* wideo zgłoszenie: podgląd wybranego pliku */
  document.querySelectorAll('[data-drop]').forEach(function(drop){
    var input = drop.querySelector('input[type=file]');
    var clip = document.getElementById(drop.dataset.drop);
    var video = clip.querySelector('video'), name = clip.querySelector('[data-name]'), url = null;
    function show(file){
      if (!file) return;
      if (url) URL.revokeObjectURL(url);
      if (file.type.indexOf('video') !== 0){ name.textContent = 'To nie jest plik wideo: ' + file.name; clip.classList.add('on'); video.removeAttribute('src'); return; }
      url = URL.createObjectURL(file); video.src = url;
      name.textContent = file.name + ' / ' + (file.size / 1048576).toFixed(1) + ' MB';
      clip.classList.add('on'); drop.style.display = 'none';
    }
    input.addEventListener('change', function(){ show(input.files[0]); });
    ['dragenter','dragover'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave','drop'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function(e){ show(e.dataTransfer.files[0]); });
    clip.querySelector('button').addEventListener('click', function(){
      if (url) URL.revokeObjectURL(url); url = null; video.removeAttribute('src'); video.load();
      input.value = ''; clip.classList.remove('on'); drop.style.display = '';
    });
  });

  /* baner jako slider: apla „Nowości” przewija produkty, a baner przełącza się na ten przypisany do produktu */
  Array.prototype.forEach.call(document.querySelectorAll('.hpanel'), function(hp){
    var hero = hp.closest('.hero'), slides = hero.querySelectorAll('.hslide');
    var its = hp.querySelectorAll('.hpanel__it'), ticks = hp.querySelectorAll('.hpanel__ticks i');
    var cur = 0, curSlide = 0, timer = null, swapT = null;
    function replay(sl){
      var els = sl.querySelectorAll('.slice, .rv');
      els.forEach(function(el){ el.classList.remove('in'); });
      void sl.offsetWidth;
      setTimeout(function(){ els.forEach(function(el){ el.classList.add('in'); }); }, reduce ? 0 : 180);
    }
    function settle(active){ slides.forEach(function(sl){ sl.classList.toggle('on', sl === active); sl.classList.remove('enter'); }); }
    function showSlide(k){
      if (k === curSlide || !slides[k]) return;
      var inc = slides[k], out = slides[curSlide];
      clearTimeout(swapT);
      settle(out);                       /* domknij ewentualne przejście w toku */
      inc.classList.add('enter'); replay(inc);
      hero.dataset.tone = inc.dataset.tone;
      var hr = hero.getBoundingClientRect(); if (hr.top <= 70 && hr.bottom > 70) tag.dataset.tone = inc.dataset.tone;
      curSlide = k;
      swapT = setTimeout(function(){ settle(inc); }, reduce ? 0 : 960);
    }
    /* kaskada kart: data-pos 0 = karta z przodu, 1..n = kolejne za nią w coraz mniejszej skali.
       Dalej: przednia wyjeżdża w prawo, reszta przeskalowuje się o jedno miejsce do przodu, a ta, która wyjechała, ląduje na końcu kaskady. Wstecz: ostatnia wjeżdża z prawej na przód. */
    var started = false, landT = null;
    function go(n){
      var prev = cur, N = its.length;
      cur = (n + N) % N;
      clearTimeout(landT);
      its.forEach(function(el){ el.classList.remove('is-out', 'is-land', 'no-tr', 'open'); });
      if (started && N > 1 && !reduce){
        if (cur === (prev + 1) % N){
          var o = its[prev]; o.classList.add('is-out');
          landT = setTimeout(function(){ o.classList.add('no-tr', 'is-land'); o.classList.remove('is-out'); void o.offsetWidth; o.classList.remove('no-tr'); o.classList.remove('is-land'); }, 640);
        } else if (cur === (prev - 1 + N) % N){
          var c = its[cur]; c.classList.add('no-tr', 'is-out'); void c.offsetWidth; c.classList.remove('no-tr');
          requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.remove('is-out'); }); });
        }
      }
      started = true;
      its.forEach(function(el, i){ el.dataset.pos = (i - cur + N) % N; });
      its.forEach(function(el, i){ el.classList.toggle('on', i === cur); });
      ticks.forEach(function(el, i){ el.classList.toggle('on', i === cur); });
      showSlide(+its[cur].dataset.slide);
    }
    function play(){ if (reduce) return; stop(); timer = setInterval(function(){ go(cur + 1); }, 4200); }
    function stop(){ if (timer) clearInterval(timer); timer = null; }
    hp.querySelectorAll('.hpanel__nav button').forEach(function(b){ b.addEventListener('click', function(){ go(cur + (+b.dataset.dir)); play(); }); });
    /* banery zmieniają się same, w pętli; zatrzymuje je tylko fokus z klawiatury w apli */
    hp.addEventListener('focusin', stop); hp.addEventListener('focusout', play);
    /* kursor nad aplą z produktami też zatrzymuje pętlę: da się spokojnie przeczytać i kliknąć */
    hp.addEventListener('mouseenter', stop); hp.addEventListener('mouseleave', play);
    /* plus na karcie: produkt bez rozmiarów trafia od razu do koszyka, inaczej nad plusem otwierają się rozmiary */
    hp.addEventListener('click', function(e){
      var plus = e.target.closest('.hpanel__plus'), sz = e.target.closest('.hpanel__sizes button');
      if (plus){
        var c = plus.closest('.hpanel__it');
        if (c.dataset.id){ addToCart({ id: +c.dataset.id, qty: 1 }); return; }
        var open = !c.classList.contains('open'); c.classList.toggle('open', open); plus.setAttribute('aria-expanded', open ? 'true' : 'false');
      } else if (sz && !sz.disabled){
        addToCart({ id: +sz.dataset.id, qty: 1 }); sz.closest('.hpanel__it').classList.remove('open');
      }
    });
    document.addEventListener('click', function(e){ if (!(e.target.closest && e.target.closest('.hpanel__buy'))) hp.querySelectorAll('.hpanel__it.open').forEach(function(c){ c.classList.remove('open'); }); });
    go(0); play();
  });

  /* kafle kategorii: aktywna pozycja (hover/fokus) zmienia zdjęcie kafla na przypisane do niej */
  document.querySelectorAll('[data-cat]').forEach(function(tile){
    var links = tile.querySelectorAll('.cat__links a'), media = tile.querySelectorAll('.cat__media > *');
    links.forEach(function(a, i){
      function act(){
        links.forEach(function(x, k){ x.classList.toggle('on', k === i); });
        media.forEach(function(m, k){ m.classList.toggle('on', k === i); });
      }
      a.addEventListener('mouseenter', act); a.addEventListener('focus', act);
    });
    /* po zjechaniu kursorem kafel wraca do pierwszej pozycji (inaczej zostaje ciemne zdjęcie pod jasnym kaflem) */
    tile.addEventListener('mouseleave', function(){
      links.forEach(function(x, k){ x.classList.toggle('on', k === 0); });
      media.forEach(function(m, k){ m.classList.toggle('on', k === 0); });
    });
  });

  /* glitch wielkiego napisu na banerze reaguje na kursor: połowy napisu przesuwają się w przeciwne strony */
  function bindGlitch(el){
    if (!el || reduce || !matchMedia('(hover:hover)').matches) return;
    var gT = 0, gC = 0, gRaf = null;
    function gTick(){
      gC += (gT - gC) * 0.14;
      el.style.setProperty('--gl', gC.toFixed(4));
      gRaf = Math.abs(gT - gC) > 0.002 ? requestAnimationFrame(gTick) : null;
    }
    el.addEventListener('mousemove', function(e){
      var r = el.getBoundingClientRect();
      gT = ((e.clientX - r.left) / r.width - 0.5) * 2;
      if (!gRaf) gRaf = requestAnimationFrame(gTick);
    });
    el.addEventListener('mouseleave', function(){ gT = 0; if (!gRaf) gRaf = requestAnimationFrame(gTick); });
  }
  bindGlitch(document.querySelector('.hero'));
  bindGlitch(document.querySelector('.foot'));

  /* popup powitalny: pojawia się chwilę po wejściu, zamyka go X, tło albo Escape */
  var pop = document.getElementById('pop');
  if (pop){
    var popBack = null;
    function popOpen(){
      if (tag.dataset.open === 'true') return;
      popBack = document.activeElement;
      pop.hidden = false; void pop.offsetWidth; pop.classList.add('on');
      if (lenis) lenis.stop();
      var x = pop.querySelector('.pop__x'); if (x) x.focus({ preventScroll: true });
    }
    function popClose(){
      pop.classList.remove('on');
      if (lenis && tag.dataset.open !== 'true') lenis.start();
      setTimeout(function(){ pop.hidden = true; }, reduce ? 0 : 450);
      if (popBack && popBack.focus) popBack.focus({ preventScroll: true });
    }
    pop.querySelectorAll('[data-pop-close]').forEach(function(el){ el.addEventListener('click', popClose); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && pop.classList.contains('on')) popClose(); });
    /* raz na sesję: po zamknięciu nie wraca przy kolejnych wejściach na stronę główną */
    var popSeen = false; try { popSeen = sessionStorage.getItem('ml-pop') === '1'; } catch (e){}
    pop.querySelectorAll('[data-pop-close]').forEach(function(el){ el.addEventListener('click', function(){ try { sessionStorage.setItem('ml-pop', '1'); } catch (e){} }); });
    if (pop.querySelector('[data-pop-now]')) setTimeout(popOpen, 300);
    else if (!popSeen) setTimeout(function(){ if (!document.querySelector('.drawer.on')) popOpen(); }, 2200);
  }

  /* sklep: filtry linii (MAT / LIFE), kategorii i koloru, sortowanie, gęstość siatki */
  var pgrid = document.getElementById('pgrid');
  if (pgrid){
    var cardsAll = Array.prototype.slice.call(pgrid.querySelectorAll('.card')), promoT = pgrid.querySelector('[data-promo]');
    var order0 = Array.prototype.slice.call(pgrid.children);
    /* liczniki z prawdziwych produktów sklepu */
    (function(){
      var by = function(k, v){ return cardsAll.filter(function(c){ return c.dataset[k] === v; }).length; };
      var set = function(id, n){ var el = document.getElementById(id); if (el) el.textContent = n; };
      set('n-all', cardsAll.length); set('n-mat', by('cat', 'mat')); set('n-life', by('cat', 'life'));
      document.querySelectorAll('#f-sub button').forEach(function(b){ var n = by('sub', b.dataset.sub), sup = b.querySelector('sup'); if (sup) sup.textContent = n; b.hidden = !n; });
      document.querySelectorAll('#f-color button').forEach(function(b){ b.hidden = !by('color', b.dataset.color); });
      var sizes = {}; cardsAll.forEach(function(c){ c.querySelectorAll('.card__sizes span:not(.off)').forEach(function(x){ sizes[x.textContent] = 1; }); c.dataset.sizes = '|' + [].map.call(c.querySelectorAll('.card__sizes span:not(.off)'), function(x){ return x.textContent; }).join('|') + '|'; });
      var fsz = document.querySelector('.fsz'); if (fsz) fsz.innerHTML = Object.keys(sizes).map(function(k){ return '<button type="button" aria-pressed="false" data-size="' + k + '">' + k + '</button>'; }).join('');
    })();
    var st8 = { cat: 'all', sub: null, color: null, sort: 'new', sizes: [] };
    var catBtns = document.querySelectorAll('.shopcats button'), subBtns = document.querySelectorAll('#f-sub button'), colBtns = document.querySelectorAll('#f-color button');
    var countEl = document.getElementById('p-count'), emptyEl = document.getElementById('p-empty');
    function plural(n){ return n === 1 ? 'produkt' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'produkty' : 'produktów'); }
    function apply(){
      var shown = 0;
      cardsAll.forEach(function(c){
        var ok = (st8.cat === 'all' || c.dataset.cat === st8.cat) && (!st8.sub || c.dataset.sub === st8.sub) && (!st8.color || c.dataset.color === st8.color) && (!st8.sizes.length || st8.sizes.some(function(z){ return (c.dataset.sizes || '').indexOf('|' + z + '|') > -1; }));
        c.hidden = !ok; if (ok) shown++;
      });
      if (promoT) promoT.hidden = !(st8.cat !== 'life' && !st8.sub && !st8.color && st8.sort === 'new');
      catBtns.forEach(function(b){ b.setAttribute('aria-selected', b.dataset.cat === st8.cat); });
      subBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.sub === st8.sub); b.classList.toggle('dim', st8.cat !== 'all' && b.dataset.cat !== st8.cat); });
      colBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.color === st8.color); });
      countEl.textContent = shown + ' ' + plural(shown);
      emptyEl.hidden = shown !== 0;
    }
    function sortGrid(){
      var list = st8.sort === 'az' ? cardsAll.slice().sort(function(a, b){ return a.dataset.name.localeCompare(b.dataset.name, 'pl'); }) : order0.slice();
      list.forEach(function(el){ pgrid.appendChild(el); });
      if (st8.sort === 'az' && promoT) pgrid.appendChild(promoT);
    }
    function resetF(){ st8.cat = 'all'; st8.sub = null; st8.color = null; st8.sizes = []; document.querySelectorAll('.fsz button').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); }); apply(); }
    catBtns.forEach(function(b){ b.addEventListener('click', function(){ st8.cat = b.dataset.cat; if (st8.sub){ var sb = document.querySelector('#f-sub button[data-sub="' + st8.sub + '"]'); if (st8.cat !== 'all' && sb.dataset.cat !== st8.cat) st8.sub = null; } apply(); }); });
    subBtns.forEach(function(b){ b.addEventListener('click', function(){ st8.sub = st8.sub === b.dataset.sub ? null : b.dataset.sub; if (st8.sub && st8.cat !== 'all' && b.dataset.cat !== st8.cat) st8.cat = b.dataset.cat; apply(); }); });
    colBtns.forEach(function(b){ b.addEventListener('click', function(){ st8.color = st8.color === b.dataset.color ? null : b.dataset.color; apply(); }); });
    document.querySelectorAll('.fsz button').forEach(function(b){ b.addEventListener('click', function(){ b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); st8.sizes = [].map.call(document.querySelectorAll('.fsz button[aria-pressed="true"]'), function(x){ return x.dataset.size; }); apply(); }); });
    document.getElementById('f-reset').addEventListener('click', resetF);
    document.querySelectorAll('[data-reset]').forEach(function(b){ b.addEventListener('click', resetF); });
    document.getElementById('p-sort').addEventListener('change', function(e){ st8.sort = e.target.value; sortGrid(); apply(); });
    document.querySelectorAll('.dens button').forEach(function(b){ b.addEventListener('click', function(){ pgrid.dataset.cols = b.dataset.cols; document.querySelectorAll('.dens button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }); });
    pgrid.querySelectorAll('a[href="#"]').forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); }); });
    /* wejście z kafla lub menu: sklep.html#mat, #life, #kimona, #bluzy ... */
    function fromHash(){
      var h = (location.hash || '').slice(1); if (!h) return;
      if (h === 'mat' || h === 'life'){ st8.cat = h; st8.sub = null; }
      else { var sb = document.querySelector('#f-sub button[data-sub="' + h + '"]'); if (sb){ st8.sub = h; st8.cat = sb.dataset.cat; } }
      apply();
    }
    window.addEventListener('hashchange', fromHash);
    apply(); fromHash();
  }

  /* ============ PANELE BOCZNE + KOSZYK (Shopify: cart drawer na Cart AJAX API, /cart/add.js, /cart/change.js) ============ */
  function zl(cents){
    var n = Math.round(cents), whole = Math.floor(n / 100), frac = n % 100;
    var t = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (frac ? ',' + (frac < 10 ? '0' : '') + frac : '');
    var f = (ML.money || '{{amount}} zł').replace(/<[^>]+>/g, '');
    return /\{\{.*?\}\}/.test(f) ? f.replace(/\{\{.*?\}\}/, t) : t + ' zł';
  }
  var cartData = { items: [], item_count: 0, total_price: 0 };
  function cartReq(url, body){
    return fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) } : { headers: { 'Accept': 'application/json' } })
      .then(function(r){ return r.json().then(function(j){ if (!r.ok) throw j; return j; }); });
  }
  function cartLoad(){ return cartReq(ML.urls.cartGet || '/cart.js').then(function(c){ cartData = c; renderCart(); return c; }).catch(function(){}); }
  function cartMsg(t){ var m = document.getElementById('cart-msg'); if (m){ m.textContent = t || ''; m.hidden = !t; } }
  document.body.insertAdjacentHTML('beforeend',
    '<div class="dscrim" id="dscrim"></div>' +
    '<aside class="drawer cart is-empty" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-t" aria-hidden="true" data-lenis-prevent>' +
      '<div class="drawer__top"><h2 class="mi" id="cart-t">Koszyk (<span data-cart-n>0</span>)</h2><button type="button" class="drawer__x" data-drawer-close aria-label="Zamknij koszyk">×</button></div>' +
      '<div class="cart__ship"><p class="mi">Do darmowej dostawy brakuje 000 zł</p><div class="cart__bar" aria-hidden="true"><i></i></div></div>' +
      '<div class="drawer__body"><p class="cart__msg mi" id="cart-msg" role="status" hidden></p><ul class="cart__list" id="cart-list"></ul>' +
        '<div class="cart__empty"><p>Koszyk jest pusty.</p><a class="btn" href="' + ML.urls.shop + '">Do sklepu <i>→</i></a></div></div>' +
      '<div class="drawer__bot cart__bot"><div class="cart__sum"><span>Suma</span><b id="cart-sum"></b></div>' +
        '<p class="mi mi--mute">Dostawę i kody rabatowe policzymy w kasie.</p>' +
        '<a class="btn cart__go" href="' + (ML.urls.checkout || '/checkout') + '">Przejdź do kasy <i>→</i></a>' +
        '<button type="button" class="lnk" data-drawer-close>Kontynuuj zakupy</button></div>' +
    '</aside>');
  var dscrim = document.getElementById('dscrim'), cartEl = document.getElementById('cart'), cartList = document.getElementById('cart-list');
  var cartBtn = document.getElementById('cartbtn');
  var openD = null, dBack = null;
  function drawer(id, on){
    var d = document.getElementById(id); if (!d) return;
    if (on){
      if (openD && openD !== d) drawer(openD.id, false);
      if (tag.dataset.open === 'true') setMenu(false);
      dBack = document.activeElement; openD = d;
      d.classList.add('on'); d.setAttribute('aria-hidden', 'false'); dscrim.classList.add('on');
      document.body.classList.add('lock'); if (lenis) lenis.stop();
      var x = d.querySelector('[data-drawer-close]'); if (x) setTimeout(function(){ x.focus(); }, 60);
    } else {
      d.classList.remove('on'); d.setAttribute('aria-hidden', 'true');
      if (openD === d){
        openD = null; dscrim.classList.remove('on');
        if (!document.body.classList.contains('lb-on')){ document.body.classList.remove('lock'); if (lenis) lenis.start(); }
        if (dBack && dBack.focus) dBack.focus();
      }
    }
  }
  function renderCart(){
    var items = cartData.items || [], n = cartData.item_count || 0;
    document.querySelectorAll('[data-cart-n]').forEach(function(el){ el.textContent = n; });
    if (cartBtn){ cartBtn.classList.toggle('has', n > 0); cartBtn.setAttribute('aria-label', 'Koszyk, liczba sztuk: ' + n); cartBtn.querySelector('b').textContent = n; }
    var lbc = document.querySelector('.lb__cart'); if (lbc){ lbc.classList.toggle('has', n > 0); lbc.setAttribute('aria-label', 'Koszyk, liczba sztuk: ' + n); }
    cartEl.classList.toggle('is-empty', !items.length);
    var ship = cartEl.querySelector('.cart__ship');
    if (ship){
      var need = ML.freeShip || 0, tot = cartData.total_price || 0;
      ship.hidden = !need; ship.style.display = need ? '' : 'none';
      if (need){ ship.querySelector('p').textContent = tot >= need ? 'Masz darmową dostawę' : 'Do darmowej dostawy brakuje ' + zl(need - tot); ship.querySelector('i').style.width = Math.min(100, tot / need * 100) + '%'; }
    }
    var cs = document.getElementById('cart-sum'); if (cs) cs.textContent = zl(cartData.total_price || 0);
    var esc = function(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    cartList.innerHTML = items.map(function(it){
      var img = it.image ? it.image + (it.image.indexOf('?') > -1 ? '&' : '?') + 'width=240' : '';
      return '<li class="cline"><a class="cline__img" href="' + esc(it.url) + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : '') + '</a>' +
        '<div class="cline__t"><b>' + esc(it.product_title) + '</b><span class="mi mi--mute">' + esc(it.variant_title || '') + '</span>' +
        '<div class="qty qty--s" role="group" aria-label="Liczba sztuk"><button type="button" data-key="' + esc(it.key) + '" data-to="' + (it.quantity - 1) + '" aria-label="Mniej">−</button><output>' + it.quantity + '</output><button type="button" data-key="' + esc(it.key) + '" data-to="' + (it.quantity + 1) + '" aria-label="Więcej">+</button></div></div>' +
        '<div class="cline__r"><span>' + zl(it.final_line_price) + '</span><button type="button" class="cline__rm mi" data-key="' + esc(it.key) + '" data-to="0">Usuń</button></div></li>';
    }).join('');
  }
  function addToCart(item){
    cartMsg('');
    return cartReq(ML.urls.cartAdd || '/cart/add.js', { items: [{ id: item.id, quantity: item.qty || 1 }] })
      .then(function(){ return cartLoad(); })
      .then(function(){ drawer('cart', true); })
      .catch(function(e){ cartLoad(); drawer('cart', true); cartMsg((e && (e.description || e.message)) || 'Nie udało się dodać produktu do koszyka.'); });
  }
  cartList.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b || b.dataset.key === undefined) return;
    cartMsg(''); cartList.classList.add('busy');
    cartReq(ML.urls.cartChange || '/cart/change.js', { id: b.dataset.key, quantity: Math.max(0, +b.dataset.to) })
      .then(function(c){ cartData = c; renderCart(); })
      .catch(function(e){ cartMsg((e && (e.description || e.message)) || 'Nie udało się zmienić koszyka.'); cartLoad(); })
      .then(function(){ cartList.classList.remove('busy'); });
  });
  document.addEventListener('click', function(e){
    var o = e.target.closest && e.target.closest('[data-drawer]');
    if (o){ e.preventDefault(); drawer(o.dataset.drawer, true); return; }
    if (e.target.closest && e.target.closest('[data-drawer-close]') && openD) drawer(openD.id, false);
  });
  dscrim.addEventListener('click', function(){ if (openD) drawer(openD.id, false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && openD) drawer(openD.id, false); });
  window.addEventListener('pageshow', function(e){ if (e.persisted) cartLoad(); });
  renderCart(); cartLoad();

  /* ============ STRONA PRODUKTU (Shopify: main-product; kolor = osobny produkt z grupy, rozmiar = wariant) ============ */
  var pbuy = document.getElementById('p-buy');
  if (pbuy){
    var PD = ML.pdp || { current: '', products: {} };
    var PROD = PD.products;
    var pv = { color: PD.current, size: null, qty: 1 };
    var $ = function(id){ return document.getElementById(id); };
    var gal = $('p-gal'), sizesEl = $('p-sizes'), hint = $('p-hint'), addBtn = $('p-add'), bar = $('p-bar');
    function two(n){ return (n < 10 ? '0' : '') + n; }
    function isOff(){ return pv.size && PROD[pv.color].off.indexOf(pv.size) > -1; }
    function setTxt(id, t){ var el = $(id); if (el) el.textContent = t; }
    function paint(){
      var p = PROD[pv.color];
      $('p-sizename').textContent = pv.size || '';
      sizesEl.innerHTML = p.single ? '' : p.sizes.map(function(s){
        var off = p.off.indexOf(s) > -1;
        return '<button type="button" data-size="' + s + '" aria-pressed="' + (pv.size === s) + '"' + (off ? ' class="off" aria-label="' + s + ', chwilowo niedostępny"' : '') + '>' + s + '</button>';
      }).join('');
      $('p-addt').textContent = isOff() ? 'Powiadom o dostępności' : 'Dodaj do koszyka';
      $('p-barvar').textContent = p.single ? p.name : p.name + ' / ' + (pv.size || 'wybierz rozmiar');
      var vv = pv.size && p.variants[pv.size]; setTxt('p-price', vv ? vv.priceText : p.priceText); setTxt('p-barprice', vv ? vv.priceText : p.priceText);
      $('p-qty').textContent = pv.qty;
      hint.textContent = isOff() ? 'Rozmiar ' + pv.size + ' w tym kolorze jest chwilowo niedostępny.' : '';
      if (pv.size) sizesEl.classList.remove('err');
    }
    function setColor(c){
      if (!PROD[c]) c = PD.current;
      if (!PROD[c]) return;
      var same = pv.color === c && gal.children.length;
      pv.color = c; var p = PROD[c];
      pv.size = p.single ? p.sizes[0] : (p.sizes.indexOf(pv.size) > -1 ? pv.size : null);
      if (!same) gal.innerHTML = p.media.map(function(m, k){
        return '<figure class="g-' + m[2] + '" tabindex="0" role="button" aria-label="Otwórz na pełnym ekranie: ' + m[1] + '"><img src="' + m[0] + '" alt="' + p.title + ': ' + m[1].toLowerCase() + '"' + (k ? ' loading="lazy"' : '') + '><figcaption class="mi"><b>' + two(k + 1) + '</b>' + m[1] + '</figcaption></figure>';
      }).join('');
      gal.scrollLeft = 0; $('p-count').textContent = '1 / ' + p.media.length;
      setTxt('p-crumb', p.title); setTxt('p-sku', p.sku); setTxt('p-colname', p.name); setTxt('p-bart', p.title);
      var h1 = pbuy.querySelector('.pdp__title');
      if (h1) { /* motyw: nazwa w cudzysłowie = cecha (duża), reszta = typ i kolor (mała, szeryfem) */
        var tp = String(p.title).split('"'), esc = function (x) { return x.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
        if (tp.length >= 3) { var kd = [tp[0].trim(), tp.slice(2).join('"').trim()].filter(Boolean).join(' / '); h1.innerHTML = (kd ? '<span class="pdp__kind">' + esc(kd) + '</span>' : '') + '<span class="pdp__name">' + esc(tp[1].trim()) + '</span>'; h1.setAttribute('aria-label', p.title); }
        else h1.innerHTML = '<span class="pdp__name">' + esc(String(p.title)) + '</span>';
      }
      if (p.media[0]) $('p-barimg').src = p.thumb || p.media[0][0];
      if (!same) document.title = p.title + ' – MatLife';
      document.querySelectorAll('#p-colors [data-color]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.color === c); });
      var shown = 0;
      document.querySelectorAll('#p-rel .card').forEach(function(a){
        if (a.dataset.rel) a.hidden = a.dataset.rel === c;
        if (!a.hidden) a.style.setProperty('--i', shown++);
      });
      paint();
    }
    $('p-colors').addEventListener('click', function(e){
      var b = e.target.closest('[data-color]'); if (!b || !PROD[b.dataset.color]) return;
      e.preventDefault();
      setColor(b.dataset.color); history.replaceState(null, '', PROD[b.dataset.color].url);
    });
    sizesEl.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      pv.size = b.dataset.size; paint();
      var again = sizesEl.querySelector('[aria-pressed="true"]'); if (again) again.focus();
    });
    pbuy.querySelectorAll('.qty button').forEach(function(b){ b.addEventListener('click', function(){ pv.qty = Math.max(1, Math.min(9, pv.qty + (+b.dataset.q))); paint(); }); });
    function buy(){
      var p = PROD[pv.color];
      if (!pv.size){
        sizesEl.classList.add('err'); hint.textContent = 'Wybierz rozmiar, żeby dodać produkt do koszyka.';
        var r = sizesEl.getBoundingClientRect();
        if (r.top < 150 || r.bottom > window.innerHeight){ if (lenis) lenis.scrollTo(pbuy, { offset: -16, duration: 1.1 }); else pbuy.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
        return;
      }
      if (isOff()){ hint.textContent = 'Ten rozmiar jest chwilowo niedostępny. Napisz do nas, damy znać, gdy wróci.'; return; }
      addToCart({ id: p.variants[pv.size].id, qty: pv.qty });
      pv.qty = 1; paint();
    }
    addBtn.addEventListener('click', buy); $('p-baradd').addEventListener('click', buy);
    /* telefon: licznik zdjęć w przesuwanej galerii */
    gal.addEventListener('scroll', function(){
      var f = gal.querySelector('figure'); if (!f) return;
      var k = Math.round(gal.scrollLeft / (f.offsetWidth + 8)) + 1;
      $('p-count').textContent = Math.min(k, PROD[pv.color].media.length) + ' / ' + PROD[pv.color].media.length;
    }, { passive: true });
    /* pasek zakupu: widoczny, gdy główny przycisk jest powyżej ekranu, chowa się przy stopce */
    var past = false, atFoot = false;
    function barState(){ var on = past && !atFoot; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', !on); }
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(en){ past = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; barState(); }).observe(addBtn);
      var ft = document.querySelector('.foot');
      if (ft) new IntersectionObserver(function(en){ atFoot = en[0].isIntersecting; barState(); }).observe(ft);
    }
    /* pełny ekran: sylwetki obok siebie jako jedna sekwencja, dalej zbliżenia na całą ramkę (jedno wypycha drugie) */
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.id = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Zdjęcia produktu na pełnym ekranie'); lb.setAttribute('aria-hidden', 'true'); lb.setAttribute('data-lenis-prevent', '');
    lb.innerHTML = '<div class="lb__frame"><div class="lb__track"></div>' +
      '<span class="lb__pill lb__meta mi" id="lb-meta"></span><span class="lb__pill lb__cap mi" id="lb-cap" aria-live="polite"></span>' +
      '<div class="lb__nav"><button type="button" data-lb="-1" aria-label="Poprzednie zdjęcie"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H2.5M7 3.5 2.5 8 7 12.5"/></svg></button><button type="button" data-lb="1" aria-label="Następne zdjęcie"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5"/></svg></button></div>' +
      '<button type="button" class="lb__x" aria-label="Zamknij pełny ekran">×</button></div>' +
      '<div class="lb__top"><svg class="lb__mark" viewBox="0 0 211 100" aria-hidden="true"><use href="#ox"/></svg>' +
      '<button type="button" class="lb__cart" data-drawer="cart" aria-label="Koszyk"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.75 5.75h10.5v7.5H2.75z"/><path d="M5.5 5.5V4.25a2.5 2.5 0 0 1 5 0V5.5"/></svg><b data-cart-n>0</b></button></div>';
    document.body.appendChild(lb); renderCart();
    var lt = lb.querySelector('.lb__track'), lcap = $('lb-cap'), lnav = lb.querySelectorAll('.lb__nav button');
    var fine = !!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches);
    if (fine) lb.classList.add('lb--js');
    var lOn = false, lBack = null, ltx = 0, lcx = 0, lraf = 0, lbase = 0, lidle = 0, lstops = [], lseqEnd = 0, lshots = [], lcloses = [];
    function lclamp(x){ return Math.max(0, Math.min(x, lt.scrollWidth - lt.clientWidth)); }
    function lmeasure(){
      var vw = lt.clientWidth, seq = lt.firstChild, n, i;
      lshots = [].slice.call(lt.querySelectorAll('.lb__shot'));
      lseqEnd = Math.max(0, seq.offsetWidth - vw); lstops = [];
      n = Math.max(1, Math.ceil(lseqEnd / (vw * 0.6)));
      if (lseqEnd > 0) for (i = 0; i <= n; i++) lstops.push(Math.round(lseqEnd * i / n)); else lstops.push(0);
      lshots.forEach(function(s){ lstops.push(s.offsetLeft); });
    }
    function lpaint(){
      var x = lt.scrollLeft, vw = lt.clientWidth, k = -1;
      lshots.forEach(function(s, i){ if (x > s.offsetLeft - vw / 2) k = i; });
      lcap.innerHTML = '<b>' + two(k + 2) + ' / ' + two(lcloses.length + 1) + '</b>' + (k < 0 ? 'Sylwetka, obrót' : lcloses[k][1]);
      lnav[0].disabled = x < 4; lnav[1].disabled = x > lt.scrollWidth - vw - 4;
    }
    function ltick(){
      lcx += (ltx - lcx) * 0.16;
      if (Math.abs(ltx - lcx) < 0.5){ lcx = ltx; lraf = 0; } else lraf = requestAnimationFrame(ltick);
      lt.scrollLeft = lcx;
    }
    function lgo(x, now){
      ltx = lclamp(x);
      if (!fine){ lt.scrollTo({ left: ltx, behavior: now || reduce ? 'auto' : 'smooth' }); return; }
      if (now || reduce){ cancelAnimationFrame(lraf); lraf = 0; lcx = ltx; lt.scrollLeft = ltx; lpaint(); return; }
      if (!lraf) lraf = requestAnimationFrame(ltick);
    }
    function lsettle(){
      if (ltx < lseqEnd - 1){ lbase = ltx; return; }           /* wewnątrz sekwencji przewijanie jest swobodne */
      var d = ltx - lbase, zone = lstops.filter(function(s){ return s >= lseqEnd - 1; }), cand = zone, best = zone[0], bd = 1e9;
      if (Math.abs(d) > lt.clientWidth * 0.1){ cand = zone.filter(function(s){ return d > 0 ? s > lbase + 1 : s < lbase - 1; }); if (!cand.length) cand = zone; }
      else if (zone.indexOf(lbase) > -1) cand = [lbase];
      cand.forEach(function(s){ if (Math.abs(s - ltx) < bd){ bd = Math.abs(s - ltx); best = s; } });
      lbase = best; lgo(best);
    }
    function lstep(dir){
      var cur = fine ? ltx : lt.scrollLeft, i, t = null;
      if (dir > 0){ for (i = 0; i < lstops.length; i++) if (lstops[i] > cur + 4){ t = lstops[i]; break; } }
      else { for (i = lstops.length - 1; i >= 0; i--) if (lstops[i] < cur - 4){ t = lstops[i]; break; } }
      if (t !== null){ lbase = t; lgo(t); }
    }
    function linert(on){ [document.querySelector('main'), tag, document.querySelector('.foot')].forEach(function(el){ if (el) el.inert = on; }); }
    function lopen(k){
      var p = PROD[pv.color], m = p.media[k] || p.media[0], h, x = 0;
      var seq = p.media.filter(function(q){ return q[2] === 'hero' || q[2] === 'model'; });
      lcloses = p.media.filter(function(q){ return q[2] === 'close' || q[2] === 'flat'; });
      h = '<div class="lb__seq">' + seq.map(function(q, i){
        return '<figure class="lb__fig"><img src="' + q[0] + '" alt="' + p.title + ', ujęcie ' + (i + 1) + ' z ' + seq.length + ': ' + q[1].toLowerCase() + '" draggable="false"><figcaption class="mi"><b>' + two(i + 1) + '</b>' + q[1] + '</figcaption></figure>';
      }).join('') + '</div>';
      lcloses.forEach(function(q){
        h += q[2] === 'flat'
          ? '<figure class="lb__shot lb__shot--flat"><img src="' + q[0] + '" alt="' + p.title + ': ' + q[1].toLowerCase() + '" loading="lazy" decoding="async" draggable="false"></figure>'
          : '<figure class="lb__shot" style="background-image:url(' + q[0] + ')"><img src="' + (q[3] || q[0]) + '" alt="' + p.title + ': ' + q[1].toLowerCase() + '" loading="lazy" decoding="async" draggable="false"></figure>';
      });
      lt.innerHTML = h; $('lb-meta').innerHTML = '<i class="mk ' + (p.line === 'LIFE' ? 'mk-x' : 'mk-o') + '"></i>[' + p.line + '] ' + p.sku;
      lBack = document.activeElement; lOn = true;
      lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock', 'lb-on'); if (lenis) lenis.stop(); linert(true);
      lmeasure();
      if (m[2] === 'close' || m[2] === 'flat') x = lshots[lcloses.indexOf(m)].offsetLeft;
      else { var f = lt.firstChild.children[Math.max(0, seq.indexOf(m))]; x = Math.min(lseqEnd, Math.max(0, f.offsetLeft + f.offsetWidth / 2 - lt.clientWidth / 2)); }
      lgo(x, true); lbase = ltx; lpaint();
      setTimeout(function(){ lb.querySelector('.lb__x').focus(); }, 60);
    }
    function lclose(){
      if (!lOn) return; lOn = false; cancelAnimationFrame(lraf); lraf = 0;
      lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock', 'lb-on'); if (lenis) lenis.start(); linert(false);
      if (lBack && lBack.focus) lBack.focus();
    }
    gal.addEventListener('click', function(e){ var f = e.target.closest('figure'); if (f) lopen([].indexOf.call(gal.children, f)); });
    gal.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'FIGURE'){ e.preventDefault(); lopen([].indexOf.call(gal.children, e.target)); } });
    lb.querySelector('.lb__x').addEventListener('click', lclose);
    lb.querySelector('.lb__nav').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) lstep(+b.dataset.lb); });
    lt.addEventListener('scroll', function(){ if (fine && !lraf && !ld) ltx = lcx = lt.scrollLeft; lpaint(); });
    lb.addEventListener('wheel', function(e){
      if (!lOn) return; e.preventDefault(); if (!fine) return;
      var d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (e.deltaMode === 1) d *= 32;
      ltx = lclamp(ltx + d * 1.2); if (!lraf) lraf = requestAnimationFrame(ltick);
      clearTimeout(lidle); lidle = setTimeout(lsettle, 170);
    }, { passive: false });
    var ld = null;
    lt.addEventListener('pointerdown', function(e){ if (!fine || e.button) return; ld = { x: e.clientX, s: ltx, m: false }; });
    window.addEventListener('pointermove', function(e){
      if (!ld) return; var dx = e.clientX - ld.x; if (!ld.m && Math.abs(dx) < 4) return;
      ld.m = true; lb.classList.add('drag'); cancelAnimationFrame(lraf); lraf = 0; ltx = lcx = lclamp(ld.s - dx); lt.scrollLeft = ltx;
    });
    window.addEventListener('pointerup', function(){ if (!ld) return; var mv = ld.m; ld = null; lb.classList.remove('drag'); if (mv) lsettle(); });
    document.addEventListener('keydown', function(e){
      if (!lOn) return;
      if (e.key === 'Escape'){ e.stopPropagation(); if (openD) drawer(openD.id, false); else lclose(); return; }   /* bez tego Escape zdjąłby blokadę przewijania spod pełnego ekranu */
      if (openD) return;
      if (e.key === 'ArrowRight'){ e.preventDefault(); lstep(1); }
      else if (e.key === 'ArrowLeft'){ e.preventDefault(); lstep(-1); }
    }, true);
    window.addEventListener('resize', function(){ if (lOn){ lmeasure(); lgo(ltx, true); lsettle(); } });
    /* zdjęcia „w użyciu”: kwadrat z plusem rozwija listę rozmiarów, klik w rozmiar dodaje ten kolor do koszyka */
    document.querySelectorAll('[data-qadd]').forEach(function(f){
      var c = f.dataset.qadd, p = PROD[c]; if (!p || p.single) return;
      var q = document.createElement('div'); q.className = 'qadd'; q.setAttribute('role', 'group'); q.setAttribute('aria-label', 'Dodaj do koszyka: ' + p.title);
      q.innerHTML = '<div class="qadd__sizes">' + p.sizes.map(function(s){
        var off = p.off.indexOf(s) > -1;
        return '<button type="button" data-s="' + s + '"' + (off ? ' class="off" disabled aria-label="' + s + ', chwilowo niedostępny"' : ' aria-label="Dodaj rozmiar ' + s + ' do koszyka"') + '>' + s + '</button>';
      }).join('') + '</div><button type="button" class="qadd__plus" aria-expanded="false" aria-label="Pokaż rozmiary: ' + p.title + '"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12"/></svg></button>';
      f.appendChild(q);
      q.addEventListener('click', function(e){
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.s){
          addToCart({ id: p.variants[b.dataset.s].id, qty: 1 });
          q.classList.remove('open'); q.querySelector('.qadd__plus').setAttribute('aria-expanded', 'false');
        } else b.setAttribute('aria-expanded', q.classList.toggle('open'));
      });
    });
    document.addEventListener('click', function(e){
      if (e.target.closest && e.target.closest('.qadd')) return;
      document.querySelectorAll('.qadd.open').forEach(function(q){ q.classList.remove('open'); q.querySelector('.qadd__plus').setAttribute('aria-expanded', 'false'); });
    });
    setColor(PD.current);
  }
  /* Kluby: slider sportów w pętli. Kafle są powielone przed i za zestawem, a po zatrzymaniu przewijania pozycja
     przeskakuje o szerokość zestawu, więc końca nie widać. Przeciąganie myszą, kreski pokazują widoczne kafle,
     co kilka sekund slider sam przesuwa się o jeden kafel (pauza pod kursorem, przy fokusie i poza ekranem). */
  var spo = document.getElementById('spo');
  if (spo){
    var st = spo.querySelector('.spo__track'), sk = [].slice.call(spo.querySelectorAll('.spo__ticks button'));
    var so = [].slice.call(st.children), sn = so.length;
    [-1, 1].forEach(function(side){
      var fr = document.createDocumentFragment();
      so.forEach(function(c){ var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); fr.appendChild(k); });
      if (side < 0) st.insertBefore(fr, st.firstChild); else st.appendChild(fr);
    });
    var sc = [].slice.call(st.children), sd = null, svis = sc.map(function(){ return false; }), swt = 0, sover = false, sseen = false;
    var sstep = function(){ return sc[1].offsetLeft - sc[0].offsetLeft; };
    var ssetw = function(){ return sc[sn].offsetLeft - sc[0].offsetLeft; };
    var sjump = function(d){ st.style.scrollSnapType = 'none'; st.scrollLeft += d; st.style.scrollSnapType = ''; };
    var swrap = function(){ if (sd) return; var w = ssetw(); if (st.scrollLeft < w * 0.5) sjump(w); else if (st.scrollLeft >= w * 1.5) sjump(-w); };
    var sgo = function(x){ st.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' }); };
    sjump(ssetw());
    st.addEventListener('scroll', function(){ clearTimeout(swt); swt = setTimeout(swrap, 140); });
    window.addEventListener('resize', function(){ swrap(); });
    sk.forEach(function(b, i){ b.addEventListener('click', function(){
      var cur = st.scrollLeft, best = null;
      sc.forEach(function(c, k){ if (k % sn !== i) return; var x = c.offsetLeft - sc[0].offsetLeft; if (best === null || Math.abs(x - cur) < Math.abs(best - cur)) best = x; });
      sgo(best);
    }); });
    if ('IntersectionObserver' in window){
      var sio = new IntersectionObserver(function(en){
        en.forEach(function(e){ svis[sc.indexOf(e.target)] = e.intersectionRatio >= 0.6; });
        sk.forEach(function(b, i){ var on = false; svis.forEach(function(v, k){ if (v && k % sn === i) on = true; }); b.classList.toggle('on', on); });
      }, { root: st, threshold: [0, 0.6, 1] });
      sc.forEach(function(c){ sio.observe(c); });
      new IntersectionObserver(function(en){ sseen = en[0].isIntersecting; }, { threshold: 0.5 }).observe(spo);
    }
    st.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse' || e.button) return; sd = { x: e.clientX, l: st.scrollLeft, m: false }; });
    window.addEventListener('pointermove', function(e){ if (!sd) return; var dx = e.clientX - sd.x; if (!sd.m && Math.abs(dx) < 4) return; sd.m = true; st.classList.add('drag'); st.scrollLeft = sd.l - dx; });
    window.addEventListener('pointerup', function(){ if (!sd) return; var moved = sd.m; sd = null; if (!moved) return;
      sgo(Math.round(st.scrollLeft / sstep()) * sstep());
      setTimeout(function(){ st.classList.remove('drag'); }, 450); });
    spo.addEventListener('mouseenter', function(){ sover = true; }); spo.addEventListener('mouseleave', function(){ sover = false; });
    if (!reduce) setInterval(function(){
      if (sover || sd || !sseen || document.hidden || spo.contains(document.activeElement)) return;
      sgo(Math.round(st.scrollLeft / sstep() + 1) * sstep());
    }, 3200);
  }
  /* przycisk ze strzałką: koło z apli jedzie do lewej krawędzi i rozlewa się na cały przycisk; tu liczymy drogę i skalę */
  document.addEventListener('pointerover', function(e){
    var b = e.target.closest && e.target.closest('.btn'); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    var i = b.querySelector('i'); if (!i) return;
    var br = b.getBoundingClientRect(), ir = i.getBoundingClientRect(), pad = ir.top - br.top;
    var far = Math.hypot(br.width - pad - ir.width / 2, br.height / 2);
    b.style.setProperty('--bx', (br.left + pad - ir.left).toFixed(1) + 'px');
    b.style.setProperty('--bs', (far / (ir.width / 2) + 0.4).toFixed(2));
  });
  /* znaczniki kategorii: [MAT]/[LIFE] w Quadro, ukośnik i podpis szeryfem */
  (function () {
    var els = document.querySelectorAll('.cat__top span, .ptile__top, .card__seal, .pdp__seal span, .mi, .mi span'); /* motyw: każdy tag [MAT]/[LIFE] na stronie, nie tylko kafle i karty */
    var re = /^(\s*)(\[(?:MAT|LIFE)\])(\s*\/?\s*(.+?))?\s*$/;
    for (var i = 0; i < els.length; i++) {
      var n = els[i].lastChild;
      if (!n || n.nodeType !== 3) continue;
      var m = re.exec(n.nodeValue);
      if (!m) continue;
      var f = document.createDocumentFragment();
      var q = document.createElement('b'); q.className = 'mq'; q.textContent = m[2]; f.appendChild(q);
      if (m[4]) { var e = document.createElement('em'); e.className = 'ms'; e.textContent = ' ' + m[4]; f.appendChild(e); }
      els[i].replaceChild(f, n);
      els[i].classList.add('has-mq');
    }
  })();
  /* kafle kategorii: wjazd z dołu; najpierw LIFE, po ok. 100 px przewinięcia MAT; zdjęcie dopiero po dojeździe kafla */
  (function () {
    /* motyw: obsługuje każdą sekcję kategorii na stronie (jest też wariant z napisami w tle) */
    document.querySelectorAll('.cat__pin').forEach(function (pin) {
      var row = pin.querySelector('.cat__row');
      if (!row) return;
      if (reduce) { row.classList.add('in-l', 'in-m'); return; }
      row.classList.add('scrub');
      var life = row.querySelector('.cat__tile--life'), mat = row.querySelector('.cat__tile:not(.cat__tile--life)');
      var D = 320, LAG = 100;
      function chk() {
        var s = window.innerHeight - pin.getBoundingClientRect().top;
        var ly = Math.max(0, D - s), my = Math.max(0, D + LAG - s);
        life.style.setProperty('--ty', ly.toFixed(1) + 'px');
        mat.style.setProperty('--ty', my.toFixed(1) + 'px');
        row.classList.toggle('in-l', ly === 0);
        row.classList.toggle('in-m', my === 0);
      }
      window.addEventListener('scroll', chk, { passive: true });
      chk();
    });
  })();
  /* znak z czaszką: pojawia się od drugiej sekcji; apla przez skalę, potem logotyp od dołu, zęby rosną w górę, na końcu oczy */
  (function () {
    var tri = document.querySelector('.tri'), sym = document.getElementById('skull');
    if (!tri || !sym) return;
    var svg = tri.querySelector('.tri__skull'), ps = sym.querySelectorAll('path');
    if (svg && ps.length) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      for (var i = 0; i < ps.length; i++) {
        var c = ps[i].cloneNode(true);
        c.setAttribute('class', i < 2 ? 'tri__eye' : 'tri__tooth');
        c.style.setProperty('--n', i < 2 ? i : i - 2);
        svg.appendChild(c);
      }
    }
    var main = document.querySelector('main'), second = main && main.children[1];
    /* w Shopify sekcje mają opakowanie display:contents (bez własnego prostokąta), więc mierzymy jego pierwsze dziecko */
    if (second && second.classList.contains('shopify-section')) second = second.firstElementChild || null;
    function chk() {
      var y = window.pageYOffset, on = y > 120 && (second ? second.getBoundingClientRect().top < window.innerHeight * 0.6 : y > window.innerHeight * 0.6);
      tri.classList.toggle('is-in', on);
    }
    tri.classList.add('tri--seq');
    window.addEventListener('scroll', chk, { passive: true });
    window.addEventListener('resize', chk);
    chk();
  })();
  /* kafle MAT/LIFE: powiększony napis (Review Wide) z rozjazdem jak logotyp w stopce: górna i dolna połowa osobno, reagują na kursor.
     Dodane w motywie (nie ma tego w prototypie HTML). */
  (function () {
    var qs = document.querySelectorAll('.cat__big .cb--q');
    for (var i = 0; i < qs.length; i++) {
      var txt = qs[i].textContent;
      qs[i].textContent = '';
      ['a', 'b'].forEach(function (k) { var s = document.createElement('span'); s.className = 'cbg cbg--' + k; s.textContent = txt; qs[i].appendChild(s); });
      bindGlitch(qs[i].closest('.cat__tile'));
    }
  })();
  /* promowany produkt: model obraca się w pętli 360° (8 ujęć na kolor); zmiana koloru nie zeruje obrotu, ruch idzie dalej od tej samej klatki */
  (function () {
    var z = document.querySelector('#zoom[data-rot]'); if (!z) return;
    var ims = z.querySelectorAll('img'), N = +z.dataset.rot || 8, f = 0, c = 0, t = null;
    function show() { for (var i = 0; i < ims.length; i++) ims[i].classList.toggle('on', +ims[i].dataset.c === c && +ims[i].dataset.f === f); }
    function ready(k) { var im = z.querySelector('img[data-c="' + c + '"][data-f="' + k + '"]'); return im && im.complete && im.naturalWidth > 0; }
    function tick() { var n = (f + 1) % N; if (!ready(n)) return; f = n; show(); }
    function play() { if (t || reduce) return; t = setInterval(tick, +z.dataset.ms || 420); }
    function stop() { clearInterval(t); t = null; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else stop(); }, { threshold: 0.15 }).observe(z); else play();
    document.querySelectorAll('.sw button').forEach(function (b) { b.addEventListener('click', function () { c = +b.dataset.img; show(); }); });
    show();
  })();
  /* promowany produkt: pionowy, zapętlony slider zdjęć (flatlay / detal na zmianę); płynie wolno, pod kursorem zwalnia do 30% prędkości */
  (function () {
    var box = document.querySelector('.zoom__r[data-vslide]'); if (!box) return;
    var tracks = box.querySelectorAll('.zr__track'), base = +box.dataset.speed || 56, k = 1, kt = 1, y = 0, cur = 0, vis = false, last = 0, raf = null;
    for (var i = 0; i < tracks.length; i++) {
      var kids = [].slice.call(tracks[i].children);
      kids.forEach(function (el) { var c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); var im = c.querySelector('img'); if (im) im.alt = ''; tracks[i].appendChild(c); });
    }
    function half() { var t = tracks[cur], g = parseFloat(getComputedStyle(t).rowGap) || 0; return (t.scrollHeight + g) / 2; }
    function frame(ts) {
      raf = null; if (!vis) return;
      var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      k += (kt - k) * Math.min(1, dt * 4);
      var h = half(); if (h > 0) { y = (y + base * k * dt) % h; tracks[cur].style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)'; }
      raf = requestAnimationFrame(frame);
    }
    function go() { if (reduce || raf) return; last = 0; raf = requestAnimationFrame(frame); }
    box.addEventListener('mouseenter', function () { kt = 0.3; });
    box.addEventListener('mouseleave', function () { kt = 1; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) go(); }, { threshold: 0.05 }).observe(box); else { vis = true; go(); }
    document.querySelectorAll('.sw button').forEach(function (b) { b.addEventListener('click', function () {
      cur = +b.dataset.img; for (var j = 0; j < tracks.length; j++) tracks[j].classList.toggle('on', j === cur);
      var h = half(); if (h > 0) y = y % h; tracks[cur].style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
    }); });
  })();
  /* „Co dostajesz”: kafle odsłaniają się kolejno przy przewijaniu sekcji, od lewej do prawej */
  (function () {
    var box = document.querySelector('[data-wt]'); if (!box) return;
    var ts = box.querySelectorAll('.wt__t');
    if (reduce) { for (var i = 0; i < ts.length; i++) ts[i].classList.add('in'); return; }
    function chk() {
      var r = box.getBoundingClientRect(), vh = window.innerHeight;
      var s = vh * 0.72 - r.top, step = Math.max(90, Math.min(160, r.height / 5));
      for (var i = 0; i < ts.length; i++) ts[i].classList.toggle('in', s > 60 + i * step);
    }
    window.addEventListener('scroll', chk, { passive: true }); window.addEventListener('resize', chk); chk();
  })();
  /* przycisk ze strzałką: tekst przycisku trafia do data-l, żeby limonkowa warstwa mogła nieść jego czarną kopię (napis zmienia kolor dokładnie na krawędzi zalewania) */
  (function () {
    function lab(b) { if (b.hasAttribute('data-l')) return; var t = ''; for (var i = 0; i < b.childNodes.length; i++) if (b.childNodes[i].nodeType === 3) t += b.childNodes[i].nodeValue; t = t.replace(/\s+/g, ' ').trim(); if (t) b.setAttribute('data-l', t); }
    document.querySelectorAll('.btn').forEach(lab);
    document.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.btn'); if (b) lab(b); });
  })();
  /* tabela rozmiarów: najechanie na wiersz podświetla odpowiedni wymiar na rysunku */
  (function () {
    var sec = document.querySelector('.psize'); if (!sec) return;
    sec.querySelectorAll('tr[data-dim]').forEach(function (tr) {
      function on() { sec.dataset.hl = tr.dataset.dim; } function off() { if (sec.dataset.hl === tr.dataset.dim) delete sec.dataset.hl; }
      tr.addEventListener('mouseenter', on); tr.addEventListener('mouseleave', off); tr.addEventListener('focus', on); tr.addEventListener('blur', off);
    });
  })();
  /* kalkulator rozmiaru: wzrost + waga + sylwetka -> podpowiedź rozmiaru (progi z ustawień sekcji) */
  (function () {
    var f = document.querySelector('[data-pcalc]'); if (!f) return;
    function nums(t) { return t.split(',').map(function (x) { return parseFloat(x); }).filter(function (x) { return !isNaN(x); }); }
    var H = nums(f.dataset.h), W = nums(f.dataset.w), S = f.dataset.sizes.split(',').map(function (x) { return x.trim(); });
    var out = document.getElementById('pcalc-out'), sz = document.getElementById('pcalc-size'), note = document.getElementById('pcalc-note'), pick = document.getElementById('pcalc-pick');
    function idx(v, arr) { for (var i = 0; i < arr.length; i++) if (v <= arr[i]) return i; return arr.length; }
    function has(n) { return S.indexOf(n) > -1; }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var h = parseFloat(f.elements.h.value), w = parseFloat(f.elements.w.value), b = (f.querySelector('input[name="b"]:checked') || {}).value || 'a';
      out.hidden = false; pick.hidden = true;
      if (!(h >= 140 && h <= 215) || !(w >= 40 && w <= 160)) { sz.textContent = '—'; note.textContent = 'Wpisz wzrost od 140 do 215 cm i wagę od 40 do 160 kg.'; return; }
      /* drabinka rozmiarów w kolejności z tabeli (A0, A1, A1L, A2, A2L, A3, A4): bierzemy wyższy szczebel z dwóch — wg wzrostu i wg wagi */
      var hi = idx(h, H), wi = idx(w, W), n = Math.max(hi, wi), top = S.length - 1;
      var lo = wi > 0 ? W[wi - 1] : 40, up = wi < W.length ? W[wi] : lo + 15, pos = (w - lo) / Math.max(1, up - lo);
      if (b === 'k' && wi >= hi && pos > 0.7) n = wi + 1;            /* mocniejsza sylwetka przy górnej granicy wagi: szczebel wyżej */
      if (b === 's' && wi > hi && pos < 0.3) n = Math.max(hi, wi - 1); /* szczupła tuż nad dolną granicą wagi: szczebel niżej */
      var over = n > top; if (over) n = top;
      var name = S[n];
      var txt = 'To podpowiedź na podstawie wzrostu, wagi i sylwetki. Porównaj wymiary z tabelą powyżej.';
      if (over) txt = 'Twoje wymiary wychodzą poza tabelę. Najbliższy rozmiar to ' + name + ', napisz do nas, pomożemy dobrać.';
      else if (wi >= hi && pos > 0.85) txt += ' Jesteś przy górnej granicy wagi dla tego rozmiaru: może być lekko przykrótki, rozważ rozmiar wyżej.';
      if (!over && wi - hi >= 2) txt += ' Rozmiar wynika z wagi: przy Twoim wzroście rękawy i nogawki mogą być za długie.';
      sz.textContent = name; 
      var btn = document.querySelector('#p-sizes [data-size="' + name + '"]');
      if (btn && !btn.classList.contains('off')) { pick.hidden = false; pick.onclick = function () { btn.click(); document.getElementById('p-buy').scrollIntoView({ block: 'start' }); }; }
      else if (btn) txt += ' Ten rozmiar jest chwilowo niedostępny.';
      else if (document.getElementById('p-sizes')) txt += ' Ten produkt nie ma tego rozmiaru w ofercie.';
      note.textContent = txt;
    });
  })();
  /* tabela rozmiarów: klik w rozmiar u góry zaznacza kolumnę; wartości z tej kolumny pojawiają się przy wymiarach na rysunku; bez zaznaczenia rysunek pokazuje wartości z kolumny pod kursorem */
  (function () {
    var sec = document.querySelector('.psize'); if (!sec) return;
    var t = sec.querySelector('.psize__t'); if (!t) return;
    var heads = [].slice.call(t.querySelectorAll('thead th')).slice(1), rows = [].slice.call(t.querySelectorAll('tr[data-dim]')), sel = -1, lab = {};
    rows.forEach(function (r) { var g = sec.querySelector('.ps-' + r.dataset.dim + ' text'); if (g) lab[r.dataset.dim] = { el: g, base: g.textContent }; });
    function val(r, c) { var td = r.querySelectorAll('td')[c]; return td ? td.textContent.trim() : ''; }
    function paint(c) { rows.forEach(function (r) { var L = lab[r.dataset.dim]; if (!L) return; var v = c > -1 ? val(r, c) : ''; L.el.textContent = v && v !== '—' ? L.base + ' ' + v : L.base; }); sec.classList.toggle('has-val', c > -1); }
    function setCol(c) {
      sel = c;
      heads.forEach(function (h, i) { h.setAttribute('aria-pressed', i === c ? 'true' : 'false'); });
      [].forEach.call(t.querySelectorAll('.is-col'), function (x) { x.classList.remove('is-col'); });
      if (c > -1) { heads[c].classList.add('is-col'); rows.forEach(function (r) { var td = r.querySelectorAll('td')[c]; if (td) td.classList.add('is-col'); }); }
      paint(c);
    }
    heads.forEach(function (h, i) {
      h.tabIndex = 0; h.setAttribute('role', 'button'); h.setAttribute('aria-pressed', 'false');
      h.addEventListener('click', function () { setCol(sel === i ? -1 : i); });
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCol(sel === i ? -1 : i); } });
    });
    t.addEventListener('mouseover', function (e) { if (sel > -1) return; var td = e.target.closest && e.target.closest('td'); if (!td || !td.parentNode.dataset.dim) return; paint([].indexOf.call(td.parentNode.querySelectorAll('td'), td)); });
    t.addEventListener('mouseleave', function () { if (sel < 0) paint(-1); });
  })();
  /* strona produktu, „Dobierz do zestawu”: plus dodaje produkt do koszyka; gdy produkt ma rozmiary, plus otwiera mały wybór rozmiaru na zdjęciu */
  (function () {
    var box = document.getElementById('p-set'); if (!box) return;
    function close(c) { c.classList.remove('open'); var b = c.querySelector('.pset__plus'); if (b) b.setAttribute('aria-expanded', 'false'); }
    box.addEventListener('click', function (e) {
      var c = e.target.closest('[data-set]'); if (!c) return;
      var plus = e.target.closest('.pset__plus'), sz = e.target.closest('.pset__sizes button');
      if (plus) {
        if (c.dataset.id) { addToCart({ id: +c.dataset.id, qty: 1 }); return; }
        var open = !c.classList.contains('open');
        box.querySelectorAll('[data-set].open').forEach(close);
        if (open) { c.classList.add('open'); plus.setAttribute('aria-expanded', 'true'); }
      } else if (sz && !sz.disabled) { addToCart({ id: +sz.dataset.id, qty: 1 }); close(c); }
    });
    document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('#p-set'))) box.querySelectorAll('[data-set].open').forEach(close); });
  })();
  /* Pytania: zawsze tylko jedno otwarte — rozwinięcie kolejnego zwija poprzednie (dotyczy sąsiednich <details> w jednym bloku) */
  document.addEventListener('toggle', function(e){
    var d = e.target; if (!d || d.tagName !== 'DETAILS' || !d.open || !d.parentElement) return;
    Array.prototype.forEach.call(d.parentElement.children, function(o){ if (o !== d && o.tagName === 'DETAILS' && o.open) o.open = false; });
  }, true);
  /* Hero „film”: kaskada kadrów (klik w mniejszy kadr wysuwa go na przód) i tryb odtwarzania filmu na całym ekranie */
  (function(){
    var hf = document.querySelector('[data-hf]'); if (!hf) return;
    var its = Array.prototype.slice.call(hf.querySelectorAll('.hf__it')), N = its.length, cur = 0, t = null;
    var v = hf.querySelector('.hf__it--film video');
    var reduceHf = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function place(){ its.forEach(function(el, i){ el.dataset.pos = (i - cur + N) % N; }); }
    function go(n){
      if (hf.classList.contains('is-play')) return;
      var prev = cur; cur = (n + N) % N; clearTimeout(t);
      its.forEach(function(el){ el.classList.remove('is-out', 'is-land', 'no-tr'); });
      if (N > 1 && cur === (prev + 1) % N){
        var o = its[prev]; o.classList.add('is-out');
        t = setTimeout(function(){ o.classList.add('no-tr', 'is-land'); o.classList.remove('is-out'); void o.offsetWidth; o.classList.remove('no-tr'); o.classList.remove('is-land'); }, 760);
      } else if (N > 1 && cur === (prev - 1 + N) % N){
        /* wstecz: ostatni kadr wjeżdża z prawej na przód, dotychczasowy cofa się do kaskady */
        var c = its[cur]; c.classList.add('no-tr', 'is-out'); void c.offsetWidth; c.classList.remove('no-tr');
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.remove('is-out'); }); });
      }
      place(); sync(true);
    }
    /* treść zależna od kadru: hasło (dwie belki), blok pod hasłem (oczy albo przycisk „Sklep”) i dolne napisy */
    var l1 = hf.querySelector('[data-hf-l1]'), l2 = hf.querySelector('[data-hf-l2]'), tagBox = hf.querySelector('[data-hf-tag]');
    var glL = hf.querySelector('[data-hf-gl="l"]'), glR = hf.querySelector('[data-hf-gl="r"]'), swapT = null, glT = null, idleT = null;
    /* karta produktu pod hasłem: kadr z danymi produktu (data-p-title) pokazuje kartę zamiast przycisku „Sklep”.
       Cenę wyłącza data-hf-price="off" na sekcji albo brak data-p-price na kadrze. */
    var card = hf.querySelector('[data-hf-card]'), priceOff = hf.getAttribute('data-hf-price') === 'off';
    function fillCard(it){
      var d = it.dataset, href = it.getAttribute('href') || '#', q = function(s){ return card.querySelector(s); };
      Array.prototype.forEach.call(card.querySelectorAll('[data-hfc-link]'), function(a){ a.setAttribute('href', href); });
      var img = q('[data-hfc-img]'); if (d.pImg && img.getAttribute('src') !== d.pImg) img.setAttribute('src', d.pImg);
      var line = (d.pLine || '').toUpperCase();
      q('[data-hfc-mk]').className = 'mk ' + (line === 'LIFE' ? 'mk-x' : 'mk-o');
      q('[data-hfc-line]').textContent = line ? '[' + line + ']' : '';
      q('[data-hfc-type]').textContent = d.pType ? ' ' + d.pType : '';
      q('[data-hfc-title]').textContent = d.pTitle || '';
      card.classList.toggle('hfc--long', (d.pTitle || '').length > 9);
      var pr = q('[data-hfc-price]'); pr.textContent = d.pPrice || ''; pr.hidden = priceOff || !d.pPrice;
      var go = q('[data-hfc-go]'), lbl = d.cta || 'Idź do sklepu';
      go.firstChild.nodeValue = lbl + ' '; go.setAttribute('data-l', lbl);
      go.setAttribute('aria-label', lbl + ': ' + [d.pTitle, d.pType, d.pColorName].filter(Boolean).join(' '));
      /* kolory to osobne produkty z tej samej grupy (data-p-group): kropka przełącza kadr, a z nim zdjęcie i link karty */
      var dots = q('[data-hfc-dots]'), grp = d.pGroup ? its.filter(function(o){ return o.dataset.pGroup === d.pGroup && o.dataset.pColor; }) : [];
      dots.textContent = ''; dots.hidden = grp.length < 2;
      grp.forEach(function(o){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'hfc__dot';
        b.setAttribute('data-hfc-dot', its.indexOf(o)); b.setAttribute('aria-label', 'Kolor: ' + (o.dataset.pColorName || ''));
        b.setAttribute('aria-pressed', o === it ? 'true' : 'false'); b.style.setProperty('--c', o.dataset.pColor);
        b.appendChild(document.createElement('i')); dots.appendChild(b);
      });
    }
    function chars(box, lines){
      if (!box) return;
      var ps = box.querySelectorAll('p');
      Array.prototype.forEach.call(ps, function(pEl, i){
        var txt = lines[i] || ''; pEl.textContent = '';
        txt.split('').forEach(function(ch){ var sp = document.createElement('span'); sp.className = 'hf__c'; sp.textContent = ch; pEl.appendChild(sp); });
      });
    }
    /* jedna klatka glitcha: w każdym bloku losowo 1 koło, 1 krzyżyk i 5 zębów; znaki zostają na miejscach */
    function frame(on){
      [glL, glR].forEach(function(box){
        if (!box) return;
        var cs = Array.prototype.filter.call(box.querySelectorAll('.hf__c'), function(c){ return c.textContent.trim() !== ''; });
        cs.forEach(function(c){ c.classList.remove('g-o', 'g-x', 'g-t'); });
        if (!on || !cs.length) return;
        ['g-o', 'g-x', 'g-t', 'g-t', 'g-t', 'g-t', 'g-t'].forEach(function(k){ cs[Math.floor(Math.random() * cs.length)].classList.add(k); });
      });
    }
    function burst(n, mid){
      clearInterval(glT); var i = 0;
      glT = setInterval(function(){
        if (mid && i === Math.floor(n / 2)) mid();
        frame(i < n - 1); if (++i >= n) clearInterval(glT);
      }, 70);
    }
    function sync(anim){
      var it = its[cur], d = it.dataset, left = (d.left || '').split('|'), right = (d.right || '').split('|');
      function apply(){
        if (l1) l1.querySelector('.hf__w').textContent = d.l1 || '';
        if (l2) l2.querySelector('.hf__w').textContent = d.l2 || '';
        /* dłuższe hasło niż „THE GRIND” zmniejsza cały blok, żeby nie weszło pod kadry */
        var lk = hf.querySelector('.hf__lock'); if (lk) lk.style.setProperty('--us', Math.min(1, 9.4 / Math.max(1, (d.l2 || '').length)).toFixed(3));
        var prod = !!(card && d.pTitle);
        if (tagBox){
          var sv = tagBox.querySelector('svg'), a = tagBox.querySelector('.hf__shop'), cta = !!d.cta && !prod;
          sv.toggleAttribute('hidden', cta); a.hidden = !cta; tagBox.classList.toggle('is-off', prod);
          if (cta){ a.firstChild.nodeValue = d.cta + ' '; a.setAttribute('data-l', d.cta); a.href = it.getAttribute('href') || a.href; }
        }
        if (card){ card.hidden = !prod; if (prod) fillCard(it); }
      }
      function texts(){ chars(glL, left); chars(glR, right); }
      clearTimeout(swapT);
      if (!anim || reduceHf){ apply(); texts(); return; }
      [l1, l2, tagBox, card].forEach(function(el, i){ if (el) setTimeout(function(){ el.classList.add('is-swap'); }, i * 50); });
      swapT = setTimeout(function(){ apply(); [l1, l2, tagBox, card].forEach(function(el, i){ if (el) setTimeout(function(){ el.classList.remove('is-swap'); }, i * 70); }); }, 360);
      burst(10, texts);
    }
    function open(){
      if (!v) return;
      hf.classList.add('is-play');
      var top = hf.getBoundingClientRect().top + window.scrollY;
      if (Math.abs(window.scrollY - top) > 4) window.scrollTo({ top: top, behavior: 'smooth' });
      v.loop = false; v.muted = false; try { v.currentTime = 0; } catch (e) {}
      var p = v.play(); if (p && p.catch) p.catch(function(){ v.muted = true; v.play(); });
    }
    function close(){
      if (!hf.classList.contains('is-play')) return;
      hf.classList.remove('is-play');
      if (v){ v.muted = true; v.loop = true; var p = v.play(); if (p && p.catch) p.catch(function(){}); }
      if (typeof playLoop === 'function') playLoop();
    }
    hf.addEventListener('click', function(e){
      if (e.target.closest('.hf__play')){ e.preventDefault(); open(); return; }
      if (e.target.closest('.hf__close') || e.target.closest('.hf__stop')){ e.preventDefault(); close(); return; }
      var dot = e.target.closest('[data-hfc-dot]');
      if (dot){ e.preventDefault(); go(+dot.getAttribute('data-hfc-dot')); return; }
      var it = e.target.closest('.hf__it');
      if (it && +it.dataset.pos > 0){ e.preventDefault(); go(its.indexOf(it)); return; }
      /* duży kadr: lewa połowa cofa, prawa przewija dalej (kursor zmienia się w strzałkę); podpis kadru prowadzi do produktu */
      if (it && !hf.classList.contains('is-play') && !e.target.closest('.hf__cap')){
        e.preventDefault();
        var r = it.getBoundingClientRect(); go(cur + (e.clientX - r.left < r.width / 2 ? -1 : 1));
      }
    });
    var curEl = hf.querySelector('.hf__cur');
    hf.addEventListener('mousemove', function(e){
      var it = e.target.closest && e.target.closest('.hf__it[data-pos="0"]');
      if (!it || hf.classList.contains('is-play') || e.target.closest('.hf__play') || e.target.closest('.hf__cap')){ hf.removeAttribute('data-nav'); return; }
      var r = it.getBoundingClientRect(); hf.setAttribute('data-nav', e.clientX - r.left < r.width / 2 ? 'prev' : 'next');
      if (curEl) curEl.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    });
    hf.addEventListener('mouseleave', function(){ hf.removeAttribute('data-nav'); });
    if (v) v.addEventListener('ended', close);
    /* kadry zmieniają się same, w pętli razem z filmem; pauza, gdy kursor jest nad kadrami albo film gra na pełnym ekranie */
    var loopT = null;
    function stopLoop(){ clearTimeout(loopT); loopT = null; }
    function playLoop(){ stopLoop(); if (reduceHf || N < 2) return; loopT = setTimeout(function(){ if (!hf.classList.contains('is-play')) go(cur + 1); playLoop(); }, its[cur].classList.contains('hf__it--film') ? 6500 : 3800); }
    var stack = hf.querySelector('.hf__stack');
    if (stack){ stack.addEventListener('mouseenter', stopLoop); stack.addEventListener('mouseleave', playLoop); }
    /* karta też zatrzymuje pętlę: nikt nie goni przycisku, który za chwilę się zmieni */
    if (card){ ['mouseenter', 'focusin'].forEach(function(ev){ card.addEventListener(ev, stopLoop); }); ['mouseleave', 'focusout'].forEach(function(ev){ card.addEventListener(ev, playLoop); }); }
    hf.addEventListener('click', function(){ if (!hf.classList.contains('is-play') && loopT) playLoop(); });
    playLoop();
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
    /* strona przewija się normalnie w dół; gdy film na pełnym ekranie wyjedzie z widoku, wraca do układu i cichnie */
    if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ if (en[0].intersectionRatio < .4) close(); }, { threshold: [0, .4, 1] }).observe(hf);
    place(); sync(false);
    /* napisy co jakiś czas „migają” same — krótki glitch, gdy sekcja jest na ekranie */
    if (!reduceHf) (function idle(){ idleT = setTimeout(function(){ var r = hf.getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight - 80 && !document.hidden && !hf.classList.contains('is-play')) burst(4); idle(); }, 2200 + Math.random() * 2600); })();
  })();
  /* Glitch glifów przy wejściu sekcji (elementy z atrybutem data-glitch): znaki tekstu na chwilę zamieniają się w elementy sygnetu — koło, krzyżyk, zęby — bez zmiany szerokości i rozstawu znaków */
  (function(){
    var els = document.querySelectorAll('[data-glitch]');
    if (!els.length || !('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    function wrap(el){
      if (el._gl) return el._gl;
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = tw.nextNode())) if (n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest('svg, script, style'))) nodes.push(n);
      var out = [];
      nodes.forEach(function(node){
        var frag = document.createDocumentFragment();
        /* słowa zostają w całości (nie łamią się między literami), odstępy zostają zwykłym tekstem */
        node.nodeValue.split(/(\s+)/).forEach(function(tok){
          if (tok === '') return;
          if (/^\s+$/.test(tok)){ frag.appendChild(document.createTextNode(tok)); return; }
          var wd = document.createElement('span'); wd.className = 'hf__wd';
          tok.split('').forEach(function(ch){ var sp = document.createElement('span'); sp.className = 'hf__c'; sp.textContent = ch; wd.appendChild(sp); out.push(sp); });
          frag.appendChild(wd);
        });
        node.parentNode.replaceChild(frag, node);
      });
      return (el._gl = out);
    }
    function run(el){
      var cs = wrap(el), i = 0, n = 9; if (!cs.length) return;
      var t = setInterval(function(){
        cs.forEach(function(c){ c.classList.remove('g-o', 'g-x', 'g-t'); });
        if (i < n - 1) ['g-o', 'g-x', 'g-t', 'g-t', 'g-t', 'g-t', 'g-t'].forEach(function(k){ cs[Math.floor(Math.random() * cs.length)].classList.add(k); });
        if (++i >= n) clearInterval(t);
      }, 70);
    }
    var io = new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting) run(e.target); }); }, { threshold: .35 });
    Array.prototype.forEach.call(els, function(el){ if (!el.hasAttribute('data-glitch-menu')) io.observe(el); });
    /* blok słów w rozwiniętym menu: glitch przy otwarciu menu i co kilka sekund, dopóki menu jest otwarte */
    var mTag = document.getElementById('tag'), mEl = document.querySelector('[data-glitch-menu]'), mT = null;
    if (mTag && mEl && window.MutationObserver) new MutationObserver(function(){
      clearInterval(mT); clearTimeout(mT);
      if (mTag.dataset.open === 'true'){ mT = setTimeout(function(){ run(mEl); mT = setInterval(function(){ run(mEl); }, 3200); }, 650); }
    }).observe(mTag, { attributes: true, attributeFilter: ['data-open'] });
  })();
  /* oczy w menu działają jak logotyp: na stronie głównej przewijają do góry, na podstronach prowadzą na stronę główną */
  (function(){
    var ey = document.querySelector('.tag__eyes'); if (!ey) return;
    ey.addEventListener('click', function(){
      var home = (window.ML && ML.urls && ML.urls.root) || '/';
      if (location.pathname === '/' || location.pathname === home) window.scrollTo({ top: 0, behavior: 'smooth' }); else location.href = home;
    });
  })();
  /* zakładki sklepu na stronie głównej: pierwsza jest w kodzie strony, kolejne dociągają karty z kolekcji (sekcja ml-karty) */
  (function(){
    document.querySelectorAll('[data-tabs]').forEach(function(tabs){
      var sec = tabs.closest('section'); if (!sec) return;
      var cards = sec.querySelector('.cards'); if (!cards) return;
      var all = sec.querySelector('[data-tabs-all]');
      var cache = { 0: cards.innerHTML };
      function show(html){
        cards.innerHTML = html;
        cards.querySelectorAll('.rv').forEach(function(e){ e.classList.add('in'); });
      }
      tabs.querySelectorAll('button').forEach(function(b, i){
        b.addEventListener('click', function(){
          var src = b.dataset.src;
          if (all && b.dataset.href) all.setAttribute('href', b.dataset.href);
          if (cache[i] != null) { show(cache[i]); return; }
          if (!src) return;
          cards.classList.add('is-load');
          fetch(src + (src.indexOf('?') > -1 ? '&' : '?') + 'sections=ml-karty', { credentials: 'same-origin' })
            .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function(d){
              var t = document.createElement('div'); t.innerHTML = d['ml-karty'] || '';
              var inner = t.querySelector('.shopify-section') || t;
              var html = inner.innerHTML.trim();
              if (!html) throw new Error('empty');
              cache[i] = html;
              if (b.getAttribute('aria-selected') === 'true') show(html);
            })
            .catch(function(){ location.href = b.dataset.href || src; })
            .then(function(){ cards.classList.remove('is-load'); });
        });
      });
    });
  })();
  /* WZ-START: strony wizerunkowe (Dla klubów, Zawodnicy) — lista oferty ze zdjęciem, które zmienia się z aktywną pozycją */
  (function(){
    document.querySelectorAll('.wzo').forEach(function(sec){
      var stage = sec.querySelector('.wzo__stage');
      var rows = [].slice.call(sec.querySelectorAll('.wzo__row'));
      if (!stage || !rows.length) return;
      var phs = rows.map(function(r){ return r.querySelector('.wzo__ph'); });
      if (!phs.some(function(p){ return p; })) return;
      var mq = window.matchMedia('(min-width:900px)');
      var cnt = stage.querySelector('b'), cur = -1;
      function place(){
        rows.forEach(function(r, i){
          var f = phs[i]; if (!f) return;
          if (mq.matches) stage.appendChild(f); else r.insertBefore(f, r.firstChild);
        });
      }
      function on(i){
        if (i < 0 || i === cur) return;
        cur = i;
        rows.forEach(function(r, k){ r.classList.toggle('is-on', k === i); });
        if (phs[i]) phs.forEach(function(p, k){ if (p) p.classList.toggle('is-on', k === i); });
        if (cnt) cnt.textContent = (i < 9 ? '0' : '') + (i + 1);
      }
      sec.classList.add('wzo--js');
      place(); on(0);
      if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
      rows.forEach(function(r, i){
        r.addEventListener('mouseenter', function(){ on(i); });
        r.addEventListener('focusin', function(){ on(i); });
      });
      if ('IntersectionObserver' in window){
        var io = new IntersectionObserver(function(es){
          es.forEach(function(e){ if (e.isIntersecting) on(rows.indexOf(e.target)); });
        }, { rootMargin: '-46% 0px -46% 0px' });
        rows.forEach(function(r){ io.observe(r); });
      }
    });
  })();
  /* WZ-END */
})();

/* ===== HOME V2 · 01 — podpis MatLife i kafle „Bez obietnic” (11.12.2026) ===== */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* Podpis: rysuje się, gdy czytelnik zjeżdża w dół i dojeżdża do końca części o nas.
     Przy powrocie od dołu stoi gotowy, bez animacji. Przy kolejnym zjeździe od góry rysuje się od nowa. */
  var sig = document.querySelector('[data-mz-sig]');
  if (sig){
    if (reduce || !hasIO) sig.classList.add('is-done');
    else {
      var last = sig.querySelector('path:last-of-type');
      if (last) last.addEventListener('animationend', function(){ sig.classList.remove('is-draw'); sig.classList.add('is-done'); });
      /* widoczność: skąd podpis wjechał albo dokąd wyjechał */
      new IntersectionObserver(function(es){
        var e = es[es.length - 1], r = e.boundingClientRect, vh = window.innerHeight;
        if (e.isIntersecting){
          if (r.top < vh * .5 && !sig.classList.contains('is-draw')) sig.classList.add('is-done');   /* wjazd od góry ekranu = powrót od dołu strony */
        } else if (r.top >= vh - 1){
          sig.classList.remove('is-draw', 'is-done');                                               /* schował się pod ekranem: następny zjazd rysuje od nowa */
        } else {
          sig.classList.remove('is-draw'); sig.classList.add('is-done');                            /* został nad ekranem: przy powrocie stoi gotowy */
        }
      }, {threshold: 0}).observe(sig);
      /* start rysowania: hasło dojeżdża do końca części, czyli podpis jest już w górnej części ekranu
         (komputer: górne 55% ekranu, telefon: górne 78%) */
      var wide = window.matchMedia && matchMedia('(min-width: 901px)').matches;
      new IntersectionObserver(function(es){
        var e = es[es.length - 1];
        if (e.isIntersecting && !sig.classList.contains('is-done')) sig.classList.add('is-draw');
      }, {threshold: 1, rootMargin: wide ? '0px 0px -45% 0px' : '0px 0px -22% 0px'}).observe(sig);
    }
  }

  /* Kafle: na telefonie i na ekranach dotykowych zapalają się po kolei przy wejściu w sekcję i już nie gasną.
     Na komputerze kafel zapala się po najechaniu (CSS). */
  var box = document.querySelector('[data-mz-tiles]');
  if (box){
    var tiles = Array.prototype.slice.call(box.querySelectorAll('.mz__t'));
    var touch = window.matchMedia && matchMedia('(hover: none), (max-width: 900px)').matches;
    if (touch){
      if (!hasIO) tiles.forEach(function(t){ t.classList.add('is-lit'); });
      else {
        var tio = new IntersectionObserver(function(es){
          es.forEach(function(e){
            if (!e.isIntersecting) return;
            var k = tiles.indexOf(e.target);
            for (var i = 0; i <= k; i++){ tiles[i].classList.add('is-lit'); tio.unobserve(tiles[i]); }
          });
        }, {threshold: .6, rootMargin: '0px 0px -8% 0px'});
        tiles.forEach(function(t){ tio.observe(t); });
      }
    }
  }
})();

/* ===== HOME V2 · 02 — sekcja team: zdjęcia wlatujące wokół przycisku (komputer), odsłonięcie slidera jednym scrollem (telefon) ===== */
(function(){
  var ride = document.querySelector('[data-tm]'); if (!ride) return;
  var photos = ride.querySelector('[data-tm-photos]');
  var ps = Array.prototype.slice.call(ride.querySelectorAll('.tm__p'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = window.matchMedia ? matchMedia('(max-width: 900px)') : { matches: false };
  var touch = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);

  /* komputer: zdjęcia wlatują po bokach, gdy wchodzą w ekran */
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold: .12, rootMargin: '0px 0px -6% 0px'});
    ps.forEach(function(p){ io.observe(p); });
  } else ps.forEach(function(p){ p.classList.add('in'); });

  /* telefon: jeden scroll odpala całą animację (0,6 s): strona dojeżdża do przypięcia sceny, maska odsłania slider,
     przycisk zjeżdża na dół ekranu. W tym czasie kolejne scrolle są ignorowane; potem nic nie jest blokowane. */
  var DUR = 600, open = false, busy = false, lastY = window.pageYOffset, tick = false;
  function instant(v){
    ride.classList.add('is-instant'); open = v; ride.classList.toggle('is-open', v);
    void ride.offsetWidth; ride.classList.remove('is-instant');
  }
  function block(e){ if (busy && e.cancelable) e.preventDefault(); }
  window.addEventListener('wheel', block, {passive: false});
  window.addEventListener('touchmove', block, {passive: false});
  window.addEventListener('keydown', function(e){ if (busy && /^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| |Spacebar)$/.test(e.key)) e.preventDefault(); });
  function nudge(){
    /* krótka wskazówka, że zdjęcia da się przesuwać: slider wychyla się i wraca */
    if (!photos || !photos.scrollTo || photos.scrollLeft > 2) return;
    photos.scrollTo({left: 64, behavior: 'smooth'});
    setTimeout(function(){ photos.scrollTo({left: 0, behavior: 'smooth'}); }, 420);
  }
  function reveal(){
    busy = true; open = true;
    var from = window.pageYOffset, to = Math.round(from + ride.getBoundingClientRect().top), t0 = null;
    if (touch) document.documentElement.classList.add('tm-lock');
    document.body.setAttribute('data-lenis-prevent', '');   /* płynne przewijanie (Lenis) nie zbiera w tym czasie kółka myszy */
    ride.classList.add('is-open');
    (function step(t){
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / DUR), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      if (touch) window.scrollTo(0, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
      else {
        document.documentElement.classList.remove('tm-lock');
        document.body.removeAttribute('data-lenis-prevent');
        busy = false; lastY = window.pageYOffset;
        setTimeout(nudge, 180);
      }
    })(performance.now());
  }
  function check(){
    tick = false;
    var y = window.pageYOffset, dy = y - lastY; lastY = y;
    if (!phone.matches){ if (open) instant(false); return; }
    if (busy) return;
    var top = ride.getBoundingClientRect().top, vh = window.innerHeight;
    if (!open){
      if (top <= vh * .32){
        if (!reduce && dy > 0 && top > -8) reveal();
        else instant(true);                     /* wejście od dołu strony albo przeskok: scena od razu odsłonięta */
      }
    } else if (top > vh * .9) instant(false);   /* powrót nad sekcję: następny zjazd odsłania od nowa */
  }
  window.addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(check); } }, {passive: true});
  window.addEventListener('resize', function(){ if (!tick){ tick = true; requestAnimationFrame(check); } });
  check();
})();

/* ===== V2 ETAP 2 · A2 — znaczek „do góry”: pokazuje się po przewinięciu półtora ekranu, chowa się przy dolnym wierszu stopki
   oraz na telefonie tam, gdzie stoi przypięty przycisk teamu ===== */
(function(){
  var t = document.querySelector('.tri'); if (!t) return;
  var hold = {};
  function upd(){ t.classList.toggle('is-on', (window.scrollY || window.pageYOffset) > window.innerHeight * 1.5); }
  function setHold(k, v){ hold[k] = v; t.classList.toggle('is-hold', !!(hold.foot || hold.ride || hold.bar)); }
  window.mlTriHold = setHold;
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  if (!('IntersectionObserver' in window)) return;
  var base = document.querySelector('footer.foot .foot__base') || document.querySelector('footer.foot');
  if (base) new IntersectionObserver(function(e){ setHold('foot', e[0].isIntersecting); }).observe(base);
  var ride = document.querySelector('.tm__ride');
  if (ride) new IntersectionObserver(function(e){ setHold('ride', e[0].isIntersecting && window.matchMedia('(max-width:900px)').matches); }).observe(ride);
})();

/* ===== V2 ETAP 2 · formularze w podglądzie: nic nie jest wysyłane, po „wyślij” pokazuje się podziękowanie ===== */
(function(){
  document.querySelectorAll('form.form, form.nl__form').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault(); f.classList.add('sent');
      var ok = f.querySelector('.form__ok') || (f.parentNode && f.parentNode.querySelector('.nl__ok'));
      if (ok){ ok.hidden = false; if (ok.focus) ok.focus(); }
    });
  });
})();


/* Kategorie na telefonie: z dwóch kafli sekcji powstają taby MAT / Life i jeden panel z czterema typami.
   Treść (nazwy, linki, zdjęcia) bierze się z istniejących kafli, więc zmiana w sekcji zmienia też taby. */
(function(){
  var sec = document.querySelector('.cat'); if (!sec || sec.querySelector('.catm')) return;
  var tiles = Array.prototype.slice.call(sec.querySelectorAll('.cat__tile')); if (tiles.length < 2) return;
  var worlds = tiles.map(function(t){
    var life = t.classList.contains('cat__tile--life'), big = t.querySelector('.cat__big'), cap = t.querySelector('.cat__top');
    var m = /\[(MAT|LIFE)\]\s*\/?\s*(.*)$/.exec(cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '');
    return { key: life ? 'life' : 'mat', word: life ? 'Life' : 'MAT', href: big ? big.getAttribute('href') : '#', sub: m ? m[2] : '',
      imgs: Array.prototype.slice.call(t.querySelectorAll('.cat__media img')), links: Array.prototype.slice.call(t.querySelectorAll('.cat__links a')) };
  });
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var box = el('div', 'catm'), tabs = el('div', 'catm__tabs'), panel = el('div', 'catm__panel');
  tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Linie MatLife');
  panel.id = 'catm-panel'; panel.setAttribute('role', 'tabpanel');
  worlds.forEach(function(w, i){
    var b = el('button', 'catm__tab catm__tab--' + w.key); b.type = 'button'; b.id = 'catm-tab-' + w.key;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'catm-panel'); b.appendChild(el('span', 'catm__w', w.word));
    b.addEventListener('click', function(){ show(i); }); w.tab = b; tabs.appendChild(b);
  });
  function show(n){
    var w = worlds[n]; box.setAttribute('data-world', w.key); panel.setAttribute('aria-labelledby', w.tab.id); panel.textContent = '';
    worlds.forEach(function(o, i){ o.tab.setAttribute('aria-selected', i === n ? 'true' : 'false'); o.tab.tabIndex = i === n ? 0 : -1; });
    var cap = el('p', 'catm__cap mi has-mq'), l = el('span');
    l.appendChild(el('i', 'mk ' + (w.key === 'life' ? 'mk-x' : 'mk-o'))); l.appendChild(el('b', 'mq', '[' + w.key.toUpperCase() + ']')); l.appendChild(el('em', 'ms', ' ' + w.sub));
    cap.appendChild(l); cap.appendChild(el('small', '', w.links.length + ' typy')); panel.appendChild(cap);
    var grid = el('div', 'catm__grid');
    w.links.forEach(function(a, i){
      var it = el('a', 'catm__it'), ph = el('span', 'catm__ph'), lb = el('span', 'catm__lb'), sp = a.querySelectorAll('span');
      it.href = a.getAttribute('href');
      if (w.imgs[i]){ var im = el('img'); im.src = w.imgs[i].getAttribute('src'); im.alt = ''; im.loading = 'lazy'; ph.appendChild(im); }
      lb.appendChild(el('span', 'mi', sp[0] ? sp[0].textContent : '')); lb.appendChild(el('b', '', sp[1] ? sp[1].textContent : a.textContent));
      var ar = el('i', '', '→'); ar.setAttribute('aria-hidden', 'true'); lb.appendChild(ar);
      it.appendChild(ph); it.appendChild(lb); grid.appendChild(it);
    });
    panel.appendChild(grid);
    var all = el('a', 'catm__all', 'Cała linia ' + w.key.toUpperCase() + ' '); all.href = w.href; var ai = el('i', '', '→'); ai.setAttribute('aria-hidden', 'true'); all.appendChild(ai); panel.appendChild(all);
  }
  tabs.addEventListener('keydown', function(e){ if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var n = box.getAttribute('data-world') === worlds[0].key ? 1 : 0; show(n); worlds[n].tab.focus(); });
  box.appendChild(tabs); box.appendChild(panel);
  var pin = sec.querySelector('.cat__pin'); pin.parentNode.insertBefore(box, pin);
  show(0);
})();

/* ===== V2 ETAP 2 · C — Kluby: taby oferty na telefonie; „Wybierz i wyceń” zaznacza pakiet i zakres w formularzu ===== */
(function(){
  var ko = document.querySelector('.ko'); if (!ko) return;
  ko.querySelectorAll('.ko__tabs button').forEach(function(b){
    b.addEventListener('click', function(){
      ko.setAttribute('data-tab', b.dataset.tab);
      ko.querySelectorAll('.ko__tabs button').forEach(function(x){ x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    });
  });
  ko.querySelectorAll('a[data-pakiet]').forEach(function(a){
    a.addEventListener('click', function(){
      var sel = document.getElementById('k11'); if (sel) sel.value = a.dataset.pakiet;
      document.querySelectorAll('#ml-form-kluby input[name="contact[Zakres]"]').forEach(function(r){ r.checked = r.value === a.dataset.zakres; });
    });
  });
})();

/* ===== V2 ETAP 2 · D — Kontakt: temat formularza jako przyciski; temat z adresu (?temat=tworcy) i z linków [data-temat]; pola zależne od tematu ===== */
(function(){
  var f = document.getElementById('ml-form-kontakt'); if (!f) return;
  var radios = [].slice.call(f.querySelectorAll('input[name="contact[Temat]"]'));
  function set(key){
    var r = radios.filter(function(x){ return x.dataset.key === key; })[0]; if (!r) return false;
    r.checked = true; f.setAttribute('data-temat', key); return true;
  }
  radios.forEach(function(r){ r.addEventListener('change', function(){ if (r.checked) f.setAttribute('data-temat', r.dataset.key); }); });
  document.querySelectorAll('a[data-temat]').forEach(function(a){ a.addEventListener('click', function(){ set(a.dataset.temat); }); });
  try { var t = new URLSearchParams(location.search).get('temat'); if (t) set(t.toLowerCase()); } catch (e) {}
})();

/* ===== V2 ETAP 2 · E — sklep: rozmiary po kolei i zwijane, sortowanie po cenie, kropki kolorów, „Powiadom mnie” na kartach,
   telefon: pasek na dole oraz filtry i sortowanie jako panele (panele korzystają z istniejącego mechanizmu [data-drawer]) ===== */
(function(){
  var pgrid = document.getElementById('pgrid'), fil = document.getElementById('filters'); if (!pgrid || !fil) return;
  var cards = [].slice.call(pgrid.querySelectorAll('.card')), countEl = document.getElementById('p-count'), sortSel = document.getElementById('p-sort');

  /* 1. rozmiary: odzież XXS–XXL, kimona i pasy A0–A4, rozmiary w cm osobno i zwinięte */
  var panel = document.getElementById('f-size-panel'), head = document.getElementById('f-size-head'), selEl = document.getElementById('f-size-sel');
  if (panel && head){
    var row1 = panel.querySelector('.fsz'), note = panel.querySelector('.fsize__note'), btns = [].slice.call(row1.querySelectorAll('button'));
    var L = ['XXS','XS','S','M','L','XL','XXL','XXXL'], A = ['A0','A1','A1L','A2','A2L','A3','A4','A5'], g = { l: [], a: [], n: [], o: [] };
    btns.forEach(function(b){ var s = b.dataset.size || b.textContent.trim(); if (L.indexOf(s) > -1) g.l.push(b); else if (A.indexOf(s) > -1) g.a.push(b); else if (/^\d+$/.test(s)) g.n.push(b); else g.o.push(b); });
    var by = function(arr){ return function(x, y){ return arr.indexOf(x.dataset.size) - arr.indexOf(y.dataset.size); }; };
    g.l.sort(by(L)); g.a.sort(by(A)); g.n.sort(function(x, y){ return (+x.dataset.size) - (+y.dataset.size); });
    var mk = function(list, cls){ var d = document.createElement('div'); d.className = 'fsz' + (cls ? ' ' + cls : ''); list.forEach(function(b){ d.appendChild(b); }); return d; };
    g.l.concat(g.o).forEach(function(b){ row1.appendChild(b); });
    if (g.a.length) panel.insertBefore(mk(g.a), note);
    if (g.n.length){
      var tog = document.createElement('button'); tog.type = 'button'; tog.className = 'fsize__tog'; tog.setAttribute('aria-expanded', 'false');
      tog.innerHTML = '<span>Rozmiary w cm</span><sup>' + g.n.length + '</sup><i aria-hidden="true"></i>';
      var cm = mk(g.n, 'fsz--cm'); cm.hidden = true;
      tog.addEventListener('click', function(){ var on = tog.getAttribute('aria-expanded') !== 'true'; tog.setAttribute('aria-expanded', on); cm.hidden = !on; });
      panel.insertBefore(tog, note); panel.insertBefore(cm, note);
    }
    if (!row1.children.length) row1.hidden = true;
    head.addEventListener('click', function(){ var on = head.getAttribute('aria-expanded') !== 'true'; head.setAttribute('aria-expanded', on); panel.hidden = !on; });
  }

  /* 2. sortowanie po cenie (cena bieżąca = ostatnia kwota na karcie) */
  function price(c){ var m = c.querySelectorAll('.price .money'); var t = m.length ? m[m.length - 1].textContent : ''; return parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.')) || 0; }
  function priceSort(){
    var v = sortSel.value; if (v !== 'pa' && v !== 'pd') return;
    cards.slice().sort(function(a, b){ return v === 'pa' ? price(a) - price(b) : price(b) - price(a); }).forEach(function(c){ pgrid.appendChild(c); });
  }
  if (sortSel) sortSel.addEventListener('change', priceSort);

  /* 3. kropki kolorów: ten sam model w kilku kolorach = ta sama nazwa bez ostatniego słowa, które jest nazwą koloru */
  var COL = { 'BIAŁE': '#FFFFFF', 'BIAŁY': '#FFFFFF', 'CZARNE': '#131314', 'CZARNY': '#131314', 'NIEBIESKIE': '#1F3FD0', 'NIEBIESKI': '#1F3FD0', 'PURPUROWE': '#7234A0', 'PURPUROWY': '#7234A0', 'BRĄZOWE': '#6B4A2F', 'BRĄZOWY': '#6B4A2F' };
  var fam = {};
  cards.forEach(function(c){ var m = (c.dataset.name || '').trim().toUpperCase().match(/^(.*\S)\s+(\S+)$/); if (m && COL[m[2]]) (fam[m[1]] = fam[m[1]] || []).push({ c: c, hex: COL[m[2]], word: m[2] }); });
  Object.keys(fam).forEach(function(k){
    var list = fam[k]; if (list.length < 2) return;
    list.forEach(function(me){
      var meta = me.c.querySelector('.card__meta'), alt = me.c.querySelector('.card__alt'); if (!meta) return;
      var box = document.createElement('span'); box.className = 'card__dots'; box.setAttribute('aria-hidden', 'true');
      var keep = alt ? { src: alt.getAttribute('src'), srcset: alt.getAttribute('srcset') } : null;
      list.forEach(function(o){
        var d = document.createElement('span'); d.style.setProperty('--c', o.hex); d.title = o.word.charAt(0) + o.word.slice(1).toLowerCase(); d.innerHTML = '<i></i>';
        if (o === me) d.className = 'is-cur';
        else {
          d.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); location.href = o.c.getAttribute('href'); });
          var img = o.c.querySelector('figure img');
          if (alt && img) d.addEventListener('mouseenter', function(){ alt.setAttribute('srcset', img.getAttribute('srcset') || ''); alt.setAttribute('src', img.getAttribute('src')); });
        }
        if (o === me) d.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); });
        box.appendChild(d);
      });
      if (alt && keep) box.addEventListener('mouseleave', function(){ if (keep.srcset) alt.setAttribute('srcset', keep.srcset); else alt.removeAttribute('srcset'); alt.setAttribute('src', keep.src); });
      meta.appendChild(box);
    });
  });

  /* 4. wyprzedany rozmiar na karcie -> „Powiadom mnie” na stronie produktu */
  cards.forEach(function(c){
    var box = c.querySelector('.card__sizes'); if (!box) return;
    box.querySelectorAll('span.off').forEach(function(s){
      var z = s.textContent.trim();
      s.addEventListener('mouseenter', function(){ box.setAttribute('data-tip', z + ' wyprzedany · Powiadom mnie'); });
      s.addEventListener('mouseleave', function(){ box.removeAttribute('data-tip'); });
      s.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); location.href = c.getAttribute('href').split('#')[0] + '?powiadom=' + encodeURIComponent(z); });
    });
  });

  /* 5. telefon: filtry jako panel, pasek na dole, panel sortowania */
  var bar = document.getElementById('sbar'), sheet = document.getElementById('sortsheet'), home = fil.parentNode, mq = window.matchMedia('(max-width:900px)');
  var showEl = document.getElementById('f-show'), badge = document.getElementById('sbar-f'), list = document.getElementById('produkty');
  function place(){
    if (mq.matches){
      if (fil.parentNode !== document.body){ fil.classList.add('drawer'); fil.setAttribute('role', 'dialog'); fil.setAttribute('aria-modal', 'true'); fil.setAttribute('aria-hidden', 'true'); fil.setAttribute('aria-labelledby', 'filters-t'); document.body.appendChild(fil); }
    } else if (fil.parentNode === document.body){
      fil.classList.remove('drawer', 'on'); ['role', 'aria-modal', 'aria-hidden', 'aria-labelledby'].forEach(function(a){ fil.removeAttribute(a); }); home.insertBefore(fil, home.firstChild);
    }
  }
  place(); if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
  function sync(){
    if (showEl && countEl) showEl.textContent = 'Pokaż ' + countEl.textContent;
    var n = fil.querySelectorAll('#f-sub [aria-pressed="true"], #f-color [aria-pressed="true"], .fsz [aria-pressed="true"]').length;
    if (badge){ badge.textContent = n; badge.hidden = !n; }
    if (selEl) selEl.textContent = [].map.call(fil.querySelectorAll('.fsz [aria-pressed="true"]'), function(b){ return b.dataset.size; }).join(', ');
  }
  if (countEl && 'MutationObserver' in window) new MutationObserver(sync).observe(countEl, { childList: true, characterData: true, subtree: true });
  sync();
  if (sheet && sortSel) sheet.querySelectorAll('[data-sort]').forEach(function(b){
    b.addEventListener('click', function(){
      sortSel.value = b.dataset.sort; sortSel.dispatchEvent(new Event('change', { bubbles: true }));
      sheet.querySelectorAll('[data-sort]').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });
  if (bar && list && 'IntersectionObserver' in window) new IntersectionObserver(function(e){
    var on = e[0].isIntersecting; bar.classList.toggle('on', on);
    if (window.mlTriHold) window.mlTriHold('bar', on && mq.matches);
  }).observe(list);
})();

/* ===== V2 ETAP 2 · F — karta produktu: „Powiadom mnie” przy wyprzedanym rozmiarze (w podglądzie nic nie jest wysyłane),
   wejście z karty w sklepie (?powiadom=A2), panel „Rozmiary”, wysoka kolumna zakupu przykleja się dołem, znaczek „do góry” ustępuje paskowi zakupu ===== */
(function(){
  var buy = document.getElementById('p-buy'); if (!buy) return;
  var sizes = document.getElementById('p-sizes'), opt = buy.querySelector('.pdp__opt'), nf = document.getElementById('p-notify');
  var add = document.getElementById('p-add'), badd = document.getElementById('p-baradd'), bar = document.getElementById('p-bar');
  function sel(){ return sizes ? sizes.querySelector('button[aria-pressed="true"]') : null; }
  function isOff(){ var b = sel(); return !!(b && b.classList.contains('off')); }
  if (nf && sizes && opt){
    var ns = document.getElementById('p-notsize'), ok = document.getElementById('p-notok'), mail = document.getElementById('p-notmail');
    var sync = function(){
      var b = sel(), off = isOff();
      if (off && nf.dataset.size !== b.dataset.size){ nf.classList.remove('sent'); ok.hidden = true; nf.dataset.size = b.dataset.size; ns.textContent = b.dataset.size; }
      nf.hidden = !off; opt.classList.toggle('has-not', off);
      var at = document.getElementById('p-addt'); if (off && at) at.textContent = 'Powiadom mnie';
    };
    sizes.addEventListener('click', sync); buy.querySelectorAll('.qty button').forEach(function(q){ q.addEventListener('click', sync); });
    var toMail = function(){ if (!isOff() || nf.classList.contains('sent')) return; var r = nf.getBoundingClientRect(); if (r.top < 90 || r.bottom > window.innerHeight) nf.scrollIntoView({ block: 'center' }); mail.focus({ preventScroll: true }); };
    if (add) add.addEventListener('click', toMail); if (badd) badd.addEventListener('click', toMail);
    nf.addEventListener('submit', function(e){
      e.preventDefault(); if (!mail.value || (mail.checkValidity && !mail.checkValidity())){ mail.focus(); return; }
      nf.classList.add('sent'); ok.hidden = false; ok.focus();
    });
    try {
      var want = new URLSearchParams(location.search).get('powiadom');
      if (want){ var wb = [].filter.call(sizes.querySelectorAll('button'), function(x){ return x.dataset.size === want; })[0]; if (wb){ wb.click(); setTimeout(function(){ var r = buy.getBoundingClientRect(); if (r.top > window.innerHeight * .5) nf.scrollIntoView({ block: 'center' }); }, 700); } }
    } catch (e) {}
  }
  /* panel „Rozmiary”: link do tabeli otwiera górę panelu, pytanie o dobór przewija do konfiguratora */
  document.querySelectorAll('[data-drawer="psizes"][data-part]').forEach(function(a){
    a.addEventListener('click', function(){ var t = document.getElementById('psz-' + a.dataset.part); if (t) setTimeout(function(){ var bd = t.closest('.drawer__body'); if (bd) bd.scrollTop = a.dataset.part === 'tabela' ? 0 : t.offsetTop - 12; }, 60); });
  });
  /* kolumna zakupu wyższa niż okno: przykleja się tak, żeby jej dół był w zasięgu */
  function stick(){
    buy.style.top = ''; var cs = getComputedStyle(buy); if (cs.position !== 'sticky') return;
    var base = parseFloat(cs.top); if (isNaN(base)) base = 40;
    buy.style.top = Math.min(base, window.innerHeight - buy.offsetHeight - 16) + 'px';
  }
  stick(); window.addEventListener('resize', stick); if ('ResizeObserver' in window) new ResizeObserver(stick).observe(buy);
  /* telefon: pasek zakupu zajmuje dół ekranu, znaczek „do góry” chowa się na ten czas */
  if (bar && 'MutationObserver' in window){
    var mq = window.matchMedia('(max-width:900px)'), hold = function(){ if (window.mlTriHold) window.mlTriHold('bar', bar.classList.contains('on') && mq.matches); };
    new MutationObserver(hold).observe(bar, { attributes: true, attributeFilter: ['class'] }); hold();
  }
})();
