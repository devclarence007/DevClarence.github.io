/* Interactions du rapport de stage : thème, navigation, animations légères. */

(() => {
    'use strict';

    const root = document.documentElement;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduceMotion = () => motionQuery.matches;

    /* ---------- Thème clair / sombre ---------- */

    const themeToggle = document.getElementById('theme-toggle');

    const syncThemeButton = () => {
        if (!themeToggle) return;
        const isLight = root.getAttribute('data-theme') === 'light';
        const label = isLight ? 'Passer au thème sombre' : 'Passer au thème clair';
        themeToggle.setAttribute('aria-label', label);
        themeToggle.setAttribute('title', label);
        themeToggle.setAttribute('aria-pressed', String(isLight));
    };

    if (themeToggle) {
        syncThemeButton();
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            try {
                localStorage.setItem('theme', next);
            } catch (error) { /* stockage indisponible : le thème reste appliqué */ }
            syncThemeButton();
        });
    }

    /* ---------- Menu mobile ---------- */

    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('nav-links');

    const closeMenu = () => {
        if (!navLinks || !burger) return;
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Ouvrir le menu');
    };

    if (burger && navLinks) {
        burger.addEventListener('click', () => {
            const open = navLinks.classList.toggle('open');
            burger.classList.toggle('open', open);
            burger.setAttribute('aria-expanded', String(open));
            burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });
    }

    /* ---------- Progression, lien actif, retour en haut ---------- */

    const progress = document.getElementById('progress');
    const backToTop = document.getElementById('back-to-top');
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
    let ticking = false;

    const onScroll = () => {
        const scrollTop = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;

        if (progress) {
            progress.style.transform = `scaleX(${max > 0 ? Math.min(scrollTop / max, 1) : 0})`;
        }

        if (backToTop) {
            backToTop.classList.toggle('visible', scrollTop > 480);
        }

        const position = scrollTop + 140;
        let currentId = '';
        for (const section of sections) {
            if (section.offsetTop <= position) currentId = section.id;
        }

        navAnchors.forEach((anchor) => {
            anchor.classList.toggle('active', anchor.getAttribute('href') === `#${currentId}`);
        });

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });

    onScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
        });
    }

    /* ---------- Apparition au scroll ---------- */

    const revealItems = document.querySelectorAll('.reveal');

    revealItems.forEach((item) => {
        if (item.dataset.delay) {
            item.style.setProperty('--delay', item.dataset.delay);
        }
    });

    if ('IntersectionObserver' in window && !reduceMotion()) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealItems.forEach((item) => revealObserver.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    /* ---------- Compteurs animés ---------- */

    const counters = document.querySelectorAll('[data-counter]');

    const animateCounter = (element) => {
        const target = parseFloat(element.dataset.counter);
        const decimals = parseInt(element.dataset.decimals || '0', 10);
        const suffix = element.dataset.suffix || '';
        const duration = 1300;
        const start = performance.now();

        const step = (now) => {
            const ratio = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - ratio, 3);
            element.textContent = (target * eased).toFixed(decimals).replace('.', ',') + suffix;
            if (ratio < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window && !reduceMotion()) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        counters.forEach((counter) => counterObserver.observe(counter));
    }

    /* ---------- Copie des commandes ---------- */

    const fallbackCopy = (text) => {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        field.remove();
    };

    document.querySelectorAll('.copy-btn').forEach((button) => {
        const originalLabel = button.getAttribute('aria-label');

        button.addEventListener('click', async () => {
            const command = button.dataset.copy || '';

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(command);
                } else {
                    fallbackCopy(command);
                }
            } catch (error) {
                fallbackCopy(command);
            }

            button.classList.add('copied');
            button.textContent = '✓';
            button.setAttribute('aria-label', 'Commande copiée');

            setTimeout(() => {
                button.classList.remove('copied');
                button.textContent = '⧉';
                button.setAttribute('aria-label', originalLabel);
            }, 1600);
        });
    });

    /* ---------- Inclinaison douce des cartes ---------- */

    if (window.matchMedia('(hover: hover)').matches && !reduceMotion()) {
        document.querySelectorAll('.tilt').forEach((card) => {
            card.addEventListener('mousemove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                card.style.setProperty('--rx', `${((0.5 - y) * 5).toFixed(2)}deg`);
                card.style.setProperty('--ry', `${((x - 0.5) * 5).toFixed(2)}deg`);
                card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
                card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
            });

            card.addEventListener('mouseleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });
    }
})();
