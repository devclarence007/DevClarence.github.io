/* Interactions communes à toutes les pages : thème, menu mobile, progression,
   retour en haut, apparitions au défilement, compteurs, copie et inclinaison. */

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

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    /* ---------- Progression de lecture & retour en haut ---------- */

    const progress = document.getElementById('progress');
    const backToTop = document.getElementById('back-to-top');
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

    /* ---------- Apparition au défilement ---------- */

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

    const bindCopyButton = (button, options = {}) => {
        const originalLabel = button.getAttribute('aria-label') || 'Copier';
        const originalText = options.originalText || button.textContent;

        button.addEventListener('click', async () => {
            let command = button.dataset.copy || '';
            if (!command && button.dataset.copyTarget) {
                const target = document.getElementById(button.dataset.copyTarget);
                command = target ? target.textContent.trim() : '';
            }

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
            if (button.classList.contains('copy-btn')) button.textContent = '✓';
            else button.textContent = 'Copié';
            button.setAttribute('aria-label', 'Commande copiée');

            setTimeout(() => {
                button.classList.remove('copied');
                button.textContent = originalText;
                button.setAttribute('aria-label', originalLabel);
            }, 1600);
        });
    };

    document.querySelectorAll('.copy-btn').forEach((button) => bindCopyButton(button, { originalText: '⧉' }));
    document.querySelectorAll('[data-copy-target]').forEach((button) => {
        if (!button.classList.contains('copy-btn')) bindCopyButton(button, { originalText: button.textContent.trim() });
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

    /* ---------- Détection OS + infos navigateur (indicatives) ---------- */

    const detectPanel = document.querySelector('[data-detect-panel]');
    if (detectPanel) {
        const setText = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        const ua = navigator.userAgent || '';
        const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
        const isWindows = /Windows/i.test(platform) || /Windows/i.test(ua);
        const isMac = /Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua);
        const isLinux = /Linux/i.test(platform) || (/Linux/i.test(ua) && !/Android/i.test(ua));
        const isAndroid = /Android/i.test(ua);

        let osName = 'Système inconnu';
        let scriptHref = 'scripts/synthese.sh';
        let scriptLabel = 'Télécharger le script Linux';
        let command = 'bash scripts/synthese.sh';
        let terminalTitle = 'terminal';
        let steps = [
            'Téléchargez le script.',
            'Ouvrez un terminal dans le dossier du script.',
            'Exécutez la commande affichée (ou lancez le script).'
        ];

        if (isWindows) {
            osName = 'Windows';
            scriptHref = 'scripts/synthese.cmd';
            scriptLabel = 'Télécharger le script Windows';
            command = '.\\synthese.cmd';
            terminalTitle = 'invite de commandes';
            steps = [
                'Téléchargez le script Windows.',
                'Ouvrez l’invite de commandes ou PowerShell dans le dossier où se trouve le fichier téléchargé.',
                'Exécutez la commande affichée. Le script utilise PowerShell pour lire les composants.'
            ];
        } else if (isLinux && !isAndroid) {
            osName = 'Linux';
            scriptHref = 'scripts/synthese.sh';
            scriptLabel = 'Télécharger le script Linux';
            command = 'chmod +x ./synthese.sh && ./synthese.sh';
            terminalTitle = 'bash';
            steps = [
                'Téléchargez le script Linux.',
                'Ouvrez un terminal dans le dossier où se trouve le fichier téléchargé.',
                'Rendez-le exécutable puis lancez-le avec la commande affichée.'
            ];
        } else if (isMac) {
            osName = 'macOS';
            scriptHref = 'scripts/synthese.sh';
            scriptLabel = 'Télécharger le script (terminal)';
            command = 'chmod +x ./synthese.sh && ./synthese.sh';
            terminalTitle = 'terminal macOS';
            steps = [
                'Téléchargez le script.',
                'Ouvrez le Terminal dans le dossier du script.',
                'Exécutez la commande affichée (certaines infos peuvent nécessiter des outils macOS).'
            ];
        } else if (isAndroid) {
            osName = 'Android';
            scriptHref = 'scripts/synthese.sh';
            scriptLabel = 'Télécharger le script (informatif)';
            command = 'bash scripts/synthese.sh';
            terminalTitle = 'terminal';
            steps = [
                'Un script de synthèse PC n’est pas prévu pour Android.',
                'Utilisez plutôt un ordinateur Windows ou Linux pour exécuter le script local.'
            ];
        }

        setText('detect-title', 'Système détecté : ' + osName);
        setText('detect-summary', isWindows || isLinux
            ? 'Le bon script est proposé ci-dessous. Il doit être lancé manuellement par l’utilisateur.'
            : 'Un script est proposé à titre indicatif. Pour une synthèse fiable, lancez-le sur un PC Windows ou Linux.');
        setText('detect-pill', osName);
        setText('detect-os', osName);
        setText('detect-terminal-title', terminalTitle);
        setText('detect-script-note', isWindows
            ? 'Script Windows (.cmd) : lit le processeur, la RAM, les disques, la carte graphique et le système via PowerShell/CIM.'
            : 'Script Linux (.sh) : lit le processeur, la RAM, les modules mémoire, les disques et la carte graphique via les commandes système.');

        const download = document.getElementById('detect-download');
        if (download) {
            download.href = scriptHref;
            download.setAttribute('download', scriptHref.split('/').pop());
            download.innerHTML = scriptLabel + ' <span aria-hidden="true">↓</span>';
        }

        const commandEl = document.getElementById('detect-command');
        if (commandEl) commandEl.textContent = command;

        const stepsEl = document.getElementById('detect-steps');
        if (stepsEl) {
            stepsEl.innerHTML = '';
            steps.forEach((step) => {
                const li = document.createElement('li');
                li.textContent = step;
                stepsEl.appendChild(li);
            });
        }

        const cores = navigator.hardwareConcurrency;
        setText('detect-cores', typeof cores === 'number' && cores > 0 ? String(cores) + ' cœurs logiques' : 'Non disponible');

        const memory = navigator.deviceMemory;
        setText('detect-memory', typeof memory === 'number' && memory > 0 ? '~ ' + memory + ' Go (valeur approximative exposée par le navigateur)' : 'Non disponible (API navigateur non exposée)');

        if (navigator.storage && navigator.storage.estimate) {
            navigator.storage.estimate().then((estimate) => {
                if (estimate && typeof estimate.quota === 'number') {
                    const quotaGb = (estimate.quota / (1024 * 1024 * 1024)).toFixed(1).replace('.', ',');
                    setText('detect-storage', '~ ' + quotaGb + ' Go de quota navigateur (pas la taille du disque)');
                } else {
                    setText('detect-storage', 'Non disponible');
                }
            }).catch(() => setText('detect-storage', 'Non disponible'));
        }

        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) {
                const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
                setText('detect-gpu', renderer ? String(renderer) : 'Information limitée');
            }
        } catch (error) {
            setText('detect-gpu', 'Non disponible');
        }
    }
})();
