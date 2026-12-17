(function () {
    'use strict';

    var root = document.documentElement;
    var THEME_KEY = 'md-theme';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme ---------- */
    function setTheme(theme, save) {
        root.dataset.theme = theme;
        var label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            btn.setAttribute('aria-label', label);
        });
        document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
            m.setAttribute('content', theme === 'dark' ? '#071226' : '#faf8f3');
        });
        if (save) { try { localStorage.setItem(THEME_KEY, theme); } catch (e) {} }
    }
    setTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
            setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
        });
    });

    /* ---------- Mobile menu ---------- */
    var menuBtn = document.getElementById('menuToggle');
    var menu = document.getElementById('mobileMenu');
    function setMenu(open) {
        menu.hidden = !open;
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuBtn.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    }
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960 && !menu.hidden) setMenu(false); });

    /* ---------- Scroll effects ---------- */
    var navbar = document.getElementById('navbar');
    var progress = document.getElementById('scrollProgress');
    var toTop = document.getElementById('backToTop');
    var ticking = false;
    function onScroll() {
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        navbar.classList.toggle('scrolled', y > 10 || !menu.hidden);
        progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
        toTop.classList.toggle('visible', y > 500);
        if (y < window.innerHeight * 0.4) {
            document.querySelectorAll('.nav-link.active').forEach(function (l) {
                l.classList.remove('active'); l.removeAttribute('aria-current');
            });
        }
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    menuBtn.addEventListener('click', onScroll);
    onScroll();
    toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* ---------- Active nav link ---------- */
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);
    if ('IntersectionObserver' in window) {
        var navObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                links.forEach(function (l) {
                    var on = l.getAttribute('href') === '#' + entry.target.id;
                    l.classList.toggle('active', on);
                    if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (s) { navObs.observe(s); });
    }

    /* ---------- Reveal on scroll ---------- */
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        var revObs = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { revObs.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Typing animation ---------- */
    var typed = document.getElementById('typed');
    var phrases = [
        'second-year medical student',
        'future physician',
        'student MP for MD2',
        'Changia Damu partner',
        'community health enthusiast'
    ];
    if (typed) {
        if (reduceMotion) {
            typed.textContent = phrases[0];
        } else {
            var p = 0, c = 0, deleting = false;
            (function tick() {
                var word = phrases[p];
                c += deleting ? -1 : 1;
                typed.textContent = word.slice(0, c);
                var delay = deleting ? 36 : 70;
                if (!deleting && c === word.length) { deleting = true; delay = 1900; }
                else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 380; }
                setTimeout(tick, delay);
            }());
        }
    }

    /* ---------- Year ---------- */
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
}());
