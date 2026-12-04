/* ============================================================================
   TEMA NATALINO PREMIUM — EFEITOS LEVES (NEVE + LUZINHAS NATALINAS)
   ============================================================================ */
(function () {
    'use strict';

    function initTemaNatal() {
        if (document.getElementById('natal-snow-canvas')) return;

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

        // 2. Respeita preferência de movimento reduzido
        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var snowPaused = reducedMotion || localStorage.getItem('natal_snow_paused') === '1';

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

        // 4. Botão discreto para pausar/ativar neve
        if (!reducedMotion) {
            var toggleBtn = document.createElement('button');
            toggleBtn.id = 'natal-snow-toggle';
            toggleBtn.type = 'button';
            toggleBtn.title = 'Alternar efeito de neve natalina';
            toggleBtn.textContent = snowPaused ? '❄️ Neve: Off' : '❄️ Natal';

            toggleBtn.addEventListener('click', function () {
                snowPaused = !snowPaused;
                localStorage.setItem('natal_snow_paused', snowPaused ? '1' : '0');
                toggleBtn.textContent = snowPaused ? '❄️ Neve: Off' : '❄️ Natal';
                if (snowPaused) {
                    canvas.classList.add('snow-paused');
                    stopSnow();
                } else {
                    canvas.classList.remove('snow-paused');
                    startSnow();
                }
            });

            document.body.appendChild(toggleBtn);
        }

        startSnow();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTemaNatal);
    } else {
        initTemaNatal();
    }
})();
