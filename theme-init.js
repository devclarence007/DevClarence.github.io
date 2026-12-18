/* Applique le thème enregistré avant le premier rendu (évite un flash de couleur)
   et signale que JavaScript est actif : les animations d'apparition en dépendent. */

(function () {
    var root = document.documentElement;

    root.classList.add('js');

    try {
        var stored = localStorage.getItem('theme');
        var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
        root.setAttribute('data-theme', stored || (prefersLight ? 'light' : 'dark'));
    } catch (error) {
        /* thème sombre par défaut */
    }
})();
