/* ============================================================================
   TEMA NATALINO PREMIUM — EFEITOS LEVES (NEVE + LUZINHAS + PAPAI NOEL NO TRENÓ)
   ============================================================================ */
(function () {
    'use strict';

    function initTemaNatal() {
        if (document.getElementById('natal-snow-canvas')) return;

        // 0. Atualiza o favicon da aba do navegador para o ícone natalino
        var existingIcons = document.querySelectorAll('link[rel*="icon"]');
        existingIcons.forEach(function (link) {
            link.href = 'favicon-natal.svg?v=4';
            if (link.rel.toLowerCase() !== 'apple-touch-icon') {
                link.type = 'image/svg+xml';
            }
        });
        if (existingIcons.length === 0) {
            var fav = document.createElement('link');
            fav.rel = 'icon';
            fav.type = 'image/svg+xml';
            fav.href = 'favicon-natal.svg?v=4';
            document.head.appendChild(fav);
        }

        // 0b. Coloca gorrinho de Papai Noel no ícone/logo do cabeçalho
        var hatSvg =
            '<svg class="natal-santa-hat" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
                '<path d="M8 34 Q18 8 36 14 Q42 16 42 23 L38 24 Q33 19 25 22 Q19 24 16 34 Z" fill="#FF2A44" stroke="#C8102E" stroke-width="1.5"/>' +
                '<circle cx="42" cy="24" r="4.8" fill="#FFFFFF"/>' +
                '<rect x="5" y="31" width="28" height="7" rx="3.5" fill="#FFFFFF"/>' +
            '</svg>';
        document.querySelectorAll('header .logo-img').forEach(function (img) {
            if (img.parentElement && !img.parentElement.classList.contains('natal-logo-wrap')) {
                var wrap = document.createElement('span');
                wrap.className = 'natal-logo-wrap';
                img.parentNode.insertBefore(wrap, img);
                wrap.appendChild(img);
                wrap.insertAdjacentHTML('beforeend', hatSvg);
            }
        });

        // Em metricas.html, troca o troféu do título do header por árvore de Natal
        var metTitle = document.querySelector('header .logo .title');
        if (metTitle && metTitle.textContent.indexOf('🏆') !== -1) {
            metTitle.innerHTML = metTitle.innerHTML.replace('🏆', '🎄');
        }

        // 1. Injeta o fio de luzinhas natalinas abaixo do header
        var headerEl = document.querySelector('header');
        if (headerEl) {
            var lightsBar = document.createElement('div');
            lightsBar.className = 'natal-lights-bar';
            lightsBar.setAttribute('aria-hidden', 'true');

            var cores = ['red', 'gold', 'green', 'warm'];
            var qtdLuzes = window.innerWidth < 768 ? 16 : 32;
            var frag = document.createDocumentFragment();
            for (var i = 0; i < qtdLuzes; i++) {
                var bulb = document.createElement('span');
                bulb.className = 'natal-bulb ' + cores[i % cores.length];
                frag.appendChild(bulb);
            }
            lightsBar.appendChild(frag);
            document.body.appendChild(lightsBar);

            function syncLightsTop() {
                var rect = headerEl.getBoundingClientRect();
                var h = headerEl.offsetHeight || 68;
                lightsBar.style.top = (rect.top >= 0 ? Math.min(rect.bottom, h) : h) + 'px';
            }
            syncLightsTop();
            window.addEventListener('resize', syncLightsTop, { passive: true });
            window.addEventListener('scroll', syncLightsTop, { passive: true });
        }

        // 2. Estado salvo pelo usuário (não trava automaticamente pelo Windows)
        var snowPaused = false;
        try {
            snowPaused = localStorage.getItem('natal_snow_paused') === '1';
        } catch (e) {
            snowPaused = false;
        }

        // 3. Canvas de neve suave
        var canvas = document.createElement('canvas');
        canvas.id = 'natal-snow-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        if (snowPaused) canvas.classList.add('snow-paused');
        document.body.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var width = window.innerWidth;
        var height = window.innerHeight;
        var flakes = [];
        var rafId = null;

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });

        var flakeCount = width < 768 ? 36 : 68;
        for (var j = 0; j < flakeCount; j++) {
            var isGoldSpark = (j % 9 === 0);
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: isGoldSpark ? (Math.random() * 1.8 + 1.0) : (Math.random() * 2.6 + 1.0),
                vy: Math.random() * 0.85 + 0.35,
                vx: (Math.random() - 0.5) * 0.4,
                phase: Math.random() * Math.PI * 2,
                opacity: Math.random() * 0.55 + 0.25,
                gold: isGoldSpark
            });
        }

        function drawSnow() {
            if (snowPaused || document.hidden) {
                rafId = null;
                return;
            }
            ctx.clearRect(0, 0, width, height);

            for (var k = 0; k < flakes.length; k++) {
                var f = flakes[k];
                f.phase += 0.012;
                f.y += f.vy;
                f.x += f.vx + Math.sin(f.phase) * 0.35;

                if (f.y > height + 6) {
                    f.y = -6;
                    f.x = Math.random() * width;
                }
                if (f.x > width + 6) f.x = -6;
                if (f.x < -6) f.x = width + 6;

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                if (f.gold) {
                    ctx.fillStyle = 'rgba(255, 208, 40, ' + Math.min(1, f.opacity + 0.2).toFixed(2) + ')';
                } else {
                    ctx.fillStyle = 'rgba(255, 252, 245, ' + Math.min(1, f.opacity + 0.1).toFixed(2) + ')';
                }
                ctx.fill();
            }

            rafId = requestAnimationFrame(drawSnow);
        }

        function startSnow() {
            if (!snowPaused && !rafId) {
                rafId = requestAnimationFrame(drawSnow);
            }
        }

        function stopSnow() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            ctx.clearRect(0, 0, width, height);
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            } else {
                startSnow();
            }
        });

        // 4. Botão discreto para pausar/ativar efeitos natalinos
        var toggleBtn = document.createElement('button');
        toggleBtn.id = 'natal-snow-toggle';
        toggleBtn.type = 'button';
        toggleBtn.title = 'Alternar efeitos natalinos (neve e trenó)';
        toggleBtn.textContent = snowPaused ? '❄️ Neve: Off' : '❄️ Natal';

        toggleBtn.addEventListener('click', function () {
            snowPaused = !snowPaused;
            try {
                localStorage.setItem('natal_snow_paused', snowPaused ? '1' : '0');
            } catch (e) {}
            toggleBtn.textContent = snowPaused ? '❄️ Neve: Off' : '❄️ Natal';
            if (snowPaused) {
                canvas.classList.add('snow-paused');
                stopSnow();
                var activeSleigh = document.querySelector('.natal-sleigh');
                if (activeSleigh) activeSleigh.remove();
            } else {
                canvas.classList.remove('snow-paused');
                startSnow();
            }
        });

        document.body.appendChild(toggleBtn);

        // 5. Papai Noel no trenó passando de vez em quando
        var sleighTimer = null;
        var sleighSvg =
            '<svg viewBox="0 0 260 95" xmlns="http://www.w3.org/2000/svg" fill="none">' +
                '<g class="sleigh-sparkle">' +
                    '<circle cx="10" cy="48" r="2.2" fill="#FFD028"/>' +
                    '<circle cx="22" cy="58" r="1.6" fill="#FFF4C2"/>' +
                    '<circle cx="18" cy="36" r="1.8" fill="#FF2A44"/>' +
                    '<path d="M30 44 L32 39 L34 44 L39 46 L34 48 L32 53 L30 48 L25 46 Z" fill="#FFD028"/>' +
                '</g>' +
                '<ellipse cx="64" cy="45" rx="13" ry="12" fill="#18C46C" stroke="#FFD028" stroke-width="1.5"/>' +
                '<rect x="58" y="34" width="12" height="5" rx="2" fill="#FFD028"/>' +
                '<circle cx="84" cy="44" r="10" fill="#FF2A44"/>' +
                '<circle cx="84" cy="30" r="6.5" fill="#FFE0C2"/>' +
                '<path d="M78 32 Q84 42 90 32 Z" fill="#FFFFFF"/>' +
                '<path d="M77 27 Q84 15 92 25 L96 29 L91 27 Z" fill="#FF2A44"/>' +
                '<circle cx="96" cy="29" r="2.5" fill="#FFFFFF"/>' +
                '<rect x="77" y="25" width="14" height="3.2" rx="1.6" fill="#FFFFFF"/>' +
                '<path d="M89 40 L99 30" stroke="#FF2A44" stroke-width="4" stroke-linecap="round"/>' +
                '<circle cx="100" cy="29" r="2.6" fill="#FFFFFF"/>' +
                '<path d="M46 52 Q50 67 66 67 L102 67 Q114 67 116 54 L106 54 Q102 60 94 60 L60 60 Q54 60 52 52 Z" fill="#D91E36" stroke="#FFD028" stroke-width="2"/>' +
                '<path d="M44 74 Q54 78 110 74 Q122 73 126 64" stroke="#FFD028" stroke-width="3" stroke-linecap="round" fill="none"/>' +
                '<line x1="62" y1="67" x2="60" y2="75" stroke="#FFD028" stroke-width="2.5"/>' +
                '<line x1="98" y1="67" x2="100" y2="74" stroke="#FFD028" stroke-width="2.5"/>' +
                '<path d="M112 52 Q145 48 172 44" stroke="#FFD028" stroke-width="1.3" stroke-dasharray="3 2"/>' +
                '<path d="M112 55 Q165 53 224 44" stroke="#FFD028" stroke-width="1.3" stroke-dasharray="3 2"/>' +
                '<g transform="translate(152, 34)">' +
                    '<ellipse cx="18" cy="24" rx="13" ry="6.5" fill="#A86B3E"/>' +
                    '<circle cx="29" cy="14" r="5.5" fill="#A86B3E"/>' +
                    '<path d="M27 9 L25 2 M27 6 L31 3 M30 9 L33 3" stroke="#5C381E" stroke-width="1.6" stroke-linecap="round"/>' +
                    '<line x1="10" y1="28" x2="6" y2="40" stroke="#7A4B2A" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="15" y1="29" x2="14" y2="41" stroke="#7A4B2A" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="23" y1="29" x2="26" y2="40" stroke="#7A4B2A" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="27" y1="28" x2="33" y2="38" stroke="#7A4B2A" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<rect x="23" y="18" width="7" height="2.6" rx="1" fill="#FF2A44"/>' +
                    '<circle cx="34.5" cy="14" r="1.4" fill="#2B1810"/>' +
                '</g>' +
                '<g transform="translate(204, 30)">' +
                    '<ellipse cx="18" cy="24" rx="13" ry="6.5" fill="#BD7B4A"/>' +
                    '<circle cx="29" cy="14" r="5.5" fill="#BD7B4A"/>' +
                    '<path d="M27 9 L25 2 M27 6 L31 3 M30 9 L33 3" stroke="#5C381E" stroke-width="1.6" stroke-linecap="round"/>' +
                    '<line x1="10" y1="28" x2="5" y2="40" stroke="#8C5630" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="15" y1="29" x2="14" y2="41" stroke="#8C5630" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="23" y1="29" x2="27" y2="40" stroke="#8C5630" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<line x1="27" y1="28" x2="34" y2="37" stroke="#8C5630" stroke-width="2.4" stroke-linecap="round"/>' +
                    '<rect x="23" y="18" width="7" height="2.6" rx="1" fill="#18C46C"/>' +
                    '<circle class="rudolph-nose" cx="35.5" cy="14" r="2.8" fill="#FF2A44"/>' +
                '</g>' +
            '</svg>';

        function scheduleSleigh(delayMs) {
            if (sleighTimer) clearTimeout(sleighTimer);
            sleighTimer = setTimeout(launchSantaSleigh, delayMs);
        }

        function launchSantaSleigh() {
            if (snowPaused || document.hidden) {
                scheduleSleigh(18000);
                return;
            }
            var existing = document.querySelector('.natal-sleigh');
            if (existing) existing.remove();

            var el = document.createElement('div');
            var goRight = Math.random() >= 0.4;
            el.className = 'natal-sleigh ' + (goRight ? 'fly-ltr' : 'fly-rtl');
            el.setAttribute('aria-hidden', 'true');
            el.style.top = (14 + Math.floor(Math.random() * 28)) + 'vh';
            el.innerHTML = sleighSvg;
            document.body.appendChild(el);

            el.addEventListener('animationend', function () {
                if (el.parentNode) el.parentNode.removeChild(el);
            });

            // Próxima aparição entre 24s e 40s
            scheduleSleigh(24000 + Math.floor(Math.random() * 16000));
        }

        // Primeira aparição logo aos 4 segundos
        scheduleSleigh(4000);

        startSnow();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTemaNatal);
    } else {
        initTemaNatal();
    }
})();
