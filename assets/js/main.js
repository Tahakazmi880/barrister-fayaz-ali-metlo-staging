if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('anim'); }

// Videos play on this page: tapping a poster swaps in the YouTube player, in place.
        document.querySelectorAll(".vid-facade").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var id = btn.getAttribute("data-yt");
            if (!id) return;
            var frame = document.createElement("iframe");
            frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
            frame.title = btn.getAttribute("aria-label") || "Video";
            frame.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
            frame.setAttribute("allowfullscreen", "");
            frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
            btn.replaceWith(frame);
          });
        });

// Image safety net: if any photo ever fails to load on a slow or blocked connection,
        // swap in one of the verified photos already used on this page, never an empty box.
        (function () {
          var FALLBACK = "assets/img/fayaz-ali-metlo-black-suit.webp";
          var FALLBACK2 = "assets/img/ajrak-cloth.webp";
          function rescue(img) {
            var src = img.getAttribute("src") || "";
            if (src.indexOf(FALLBACK) === -1 && src.indexOf(FALLBACK2) === -1) {
              img.src = FALLBACK;
            } else if (src.indexOf(FALLBACK2) === -1) {
              img.src = FALLBACK2;
            }
          }
          document.addEventListener("error", function (e) {
            if (e.target && e.target.tagName === "IMG") rescue(e.target);
          }, true);
          document.querySelectorAll("img").forEach(function (img) {
            if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) rescue(img);
          });
        })();

(function () {
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var animated = document.documentElement.classList.contains('anim');

        // Duplicate marquee content for a seamless CSS loop
        var track = document.getElementById('marqueeTrack');
        if (track) { track.innerHTML += track.innerHTML; }

        // Copy phone number
        var copyBtn = document.getElementById('copyBtn');
        var toast = document.getElementById('toast');
        function showToast(msg) {
          if (!toast) return;
          toast.textContent = msg;
          window.setTimeout(function () { toast.textContent = ''; }, 3600);
        }
        if (copyBtn) {
          copyBtn.addEventListener('click', function () {
            var num = '0336-2404060';
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(num).then(function () {
                showToast('Number copied: ' + num);
              }, function () { showToast('Campaign number: ' + num); });
            } else { showToast('Campaign number: ' + num); }
          });
        }

        // Support pledge (in-memory for this visit)
        var pledges = 0;
        var pledged = false;
        var pledgeBtn = document.getElementById('pledgeBtn');
        var pledgeCount = document.getElementById('pledgeCount');
        if (pledgeBtn && pledgeCount) {
          pledgeBtn.addEventListener('click', function () {
            if (!pledged) {
              pledged = true;
              pledges += 1;
              pledgeCount.textContent = pledges;
              pledgeBtn.textContent = 'Support Recorded. Thank You!';
              showToast('Thank you. Please also send it on WhatsApp so the campaign receives it.');
            } else {
              showToast('Your support is already recorded on this device.');
            }
          });
        }

        // Lightbox
        var lb = document.getElementById('lightbox');
        var lbImg = document.getElementById('lbImg');
        var lbCap = document.getElementById('lbCap');
        var lbClose = document.getElementById('lbClose');
        function openLb(src, cap, alt) {
          if (!lb) return;
          lbImg.src = src; lbImg.alt = alt || cap || '';
          lbCap.textContent = cap || '';
          lb.classList.add('open');
          document.body.style.overflow = 'hidden';
        }
        function closeLb() {
          if (!lb) return;
          lb.classList.remove('open');
          lbImg.src = '';
          document.body.style.overflow = '';
        }
        document.querySelectorAll('[data-lightbox]').forEach(function (el) {
          el.addEventListener('click', function () {
            var img = el.querySelector('img');
            openLb(el.getAttribute('data-lightbox'), el.getAttribute('data-caption'), img ? img.alt : '');
          });
        });
        if (lbClose) lbClose.addEventListener('click', closeLb);
        if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

        // Timeline progress line, updated on scroll with a rAF throttle
        var tl = document.getElementById('timeline');
        var fill = document.getElementById('tlFill');
        function drawLine() {
          if (!tl || !fill) return;
          var r = tl.getBoundingClientRect();
          var vh = window.innerHeight || 800;
          var progress = (vh * 0.72 - r.top) / r.height;
          progress = Math.max(0, Math.min(1, progress));
          fill.style.height = (progress * (r.height - 12)) + 'px';
        }
        var ticking = false;
        window.addEventListener('scroll', function () {
          if (!ticking) { window.requestAnimationFrame(function () { drawLine(); ticking = false; }); ticking = true; }
        }, { passive: true });
        window.addEventListener('resize', drawLine);
        drawLine();

        if (!animated || reduceMotion) { return; }

        // Hero entrance: headline lines rise, copy staggers in, photo settles, seal pops
        function addIn(el) { if (el) el.classList.add('in'); }
        document.querySelectorAll('.hero [data-line]').forEach(function (el, i) {
          window.setTimeout(function () { addIn(el); }, 60 + i * 130);
        });
        document.querySelectorAll('.hero [data-hero]').forEach(function (el, i) {
          window.setTimeout(function () { addIn(el); }, 260 + i * 85);
        });
        var heroPhoto = document.querySelector('[data-hero-photo]');
        window.setTimeout(function () { addIn(heroPhoto); }, 380);
        window.setTimeout(function () { if (heroPhoto) heroPhoto.classList.add('float'); }, 1500);
        window.setTimeout(function () { addIn(document.querySelector('[data-seal]')); }, 720);
        window.setTimeout(function () { addIn(document.getElementById('waFloat')); }, 950);

        // Scroll reveals: one observer for the whole page, each element animates once
        var revealEls = document.querySelectorAll('[data-reveal]');
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('in');
                io.unobserve(entry.target);
              }
            });
          }, { rootMargin: '0px 0px 320px 0px', threshold: 0 });
          revealEls.forEach(function (el) { io.observe(el); });
        } else {
          revealEls.forEach(addIn);
        }
        // Safety net: nothing stays hidden if an observer callback is ever missed
        window.setTimeout(function () {
          document.querySelectorAll('[data-reveal]:not(.in)').forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < (window.innerHeight || 800)) el.classList.add('in');
          });
        }, 2500);

        // Magnetic pull on the main call-to-action buttons (fine pointers only)
        if (window.matchMedia('(pointer: fine)').matches) {
          document.querySelectorAll('.magnetic').forEach(function (btn) {
            btn.addEventListener('mousemove', function (e) {
              var r = btn.getBoundingClientRect();
              btn.style.transition = 'transform 0.35s ease';
              btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px)';
            });
            btn.addEventListener('mouseleave', function () {
              btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.4, 0.64, 1)';
              btn.style.transform = '';
            });
          });
        }
      })();

(function () {
        var b = document.getElementById('menuBtn'), m = document.getElementById('mobileMenu');
        if (!b || !m) return;
        var hdr = document.querySelector('header.site');
        if (hdr) { var onScr = function () { hdr.classList.toggle('scrolled', window.scrollY > 8); }; window.addEventListener('scroll', onScr, { passive: true }); onScr(); }
        b.addEventListener('click', function () {
          var o = m.classList.toggle('open');
          b.classList.toggle('open', o);
          b.setAttribute('aria-expanded', o ? 'true' : 'false');
        });
        m.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('click', function () { m.classList.remove('open'); b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
        });
      })();
