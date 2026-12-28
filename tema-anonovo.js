/* ============================================================================
   TEMA ANO NOVO 2027 — FOGOS DE ARTIFÍCIO, BRILHOS DE CHAMPANHE & LUZES
   ============================================================================ */
(function () {
    'use strict';

    function initTemaAnoNovo() {
        if (document.getElementById('anonovo-fx-canvas')) return;

        // 0. Atualiza favicon para o ícone de Ano Novo 2027
        var existingIcons = document.querySelectorAll('link[rel*="icon"]');
        existingIcons.forEach(function (link) {
            link.href = 'favicon-anonovo.svg?v=1';
            if (link.rel.toLowerCase() !== 'apple-touch-icon') {
                link.type = 'image/svg+xml';
            }
        });
        if (existingIcons.length === 0) {
            var fav = document.createElement('link');
            fav.rel = 'icon';
            fav.type = 'image/svg+xml';
            fav.href = 'favicon-anonovo.svg?v=1';
            document.head.appendChild(fav);
        }

        // 0b. Coloca selo dourado "2027" no logo do cabeçalho
        document.querySelectorAll('header .logo-img').forEach(function (img) {
            if (img.parentElement && !img.parentElement.classList.contains('ny-logo-wrap')) {
                var wrap = document.createElement('span');
                wrap.className = 'ny-logo-wrap';
                img.parentNode.insertBefore(wrap, img);
                wrap.appendChild(img);
                var badge = document.createElement('span');
                badge.className = 'ny-year-badge';
                badge.setAttribute('aria-hidden', 'true');
                badge.textContent = '2027';
                wrap.appendChild(badge);
            }
        });

        // Em metricas.html, troca o troféu do título do header por fogos
        var metTitle = document.querySelector('header .logo .title');
        if (metTitle && metTitle.textContent.indexOf('🏆') !== -1) {
            metTitle.innerHTML = metTitle.innerHTML.replace('🏆', '🎆');
        }

        // 1. Injeta a barra de luzinhas estelares abaixo do header
        var headerEl = document.querySelector('header');
        if (headerEl) {
            var lightsBar = document.createElement('div');
            lightsBar.className = 'anonovo-lights-bar';
            lightsBar.setAttribute('aria-hidden', 'true');

            var cores = ['gold', 'cyan', 'violet', 'champagne'];
            var qtd = window.innerWidth < 768 ? 16 : 32;
            var frag = document.createDocumentFragment();
            for (var i = 0; i < qtd; i++) {
                var sp = document.createElement('span');
                sp.className = 'ny-spark ' + cores[i % cores.length];
                frag.appendChild(sp);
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

        // 2. Estado salvo pelo usuário
        var fxPaused = false;
        try {
            fxPaused = localStorage.getItem('anonovo_fx_paused') === '1';
        } catch (e) {
            fxPaused = false;
        }

        // 3. Canvas de borbulhas douradas + fogos de artifício suaves
        var canvas = document.createElement('canvas');
        canvas.id = 'anonovo-fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        if (fxPaused) canvas.classList.add('fx-paused');
        document.body.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var width = window.innerWidth;
        var height = window.innerHeight;
        var rafId = null;

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });

        // Partículas cintilantes subindo (borbulhas de champanhe)
        var sparkles = [];
        var sparkCount = width < 768 ? 28 : 54;
        var sparkPalette = ['#FFD740', '#FFF5B8', '#5CE1FF', '#E082FF'];

        for (var j = 0; j < sparkCount; j++) {
            sparkles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 2.1 + 0.9,
                vy: -(Math.random() * 0.55 + 0.25),
                vx: (Math.random() - 0.5) * 0.28,
                phase: Math.random() * Math.PI * 2,
                color: sparkPalette[j % sparkPalette.length],
                alpha: Math.random() * 0.5 + 0.25
            });
        }

        // Fogos de artifício discretos no topo/laterais
        var bursts = [];
        var fireworkColors = ['#FFD740', '#5CE1FF', '#FF6BD6', '#FFF5B8', '#38BDF8'];

        function spawnFirework() {
            if (fxPaused || document.hidden) return;
            var cx = width * (0.12 + Math.random() * 0.76);
            var cy = height * (0.12 + Math.random() * 0.34);
            var mainColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
            var count = width < 768 ? 22 : 34;
            for (var p = 0; p < count; p++) {
                var angle = (Math.PI * 2 * p) / count + (Math.random() - 0.5) * 0.15;
                var speed = Math.random() * 2.4 + 1.1;
                bursts.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: Math.random() * 1.9 + 1.0,
                    alpha: 1,
                    decay: 0.015 + Math.random() * 0.012,
                    color: (p % 3 === 0) ? '#FFF7D6' : mainColor
                });
            }
        }

        var lastFirework = 0;

        function drawFrame(now) {
            if (fxPaused || document.hidden) {
                rafId = null;
                return;
            }
            ctx.clearRect(0, 0, width, height);

            // Dispara um fogo suave a cada ~3.2s
            if (!lastFirework || now - lastFirework > 3200) {
                spawnFirework();
                lastFirework = now;
            }

            // Desenha borbulhas de champanhe
            for (var k = 0; k < sparkles.length; k++) {
                var s = sparkles[k];
                s.phase += 0.025;
                s.y += s.vy;
                s.x += s.vx + Math.sin(s.phase) * 0.22;

                if (s.y < -8) {
                    s.y = height + 8;
                    s.x = Math.random() * width;
                }
                if (s.x > width + 8) s.x = -8;
                if (s.x < -8) s.x = width + 8;

                var twinkle = s.alpha * (0.65 + 0.35 * Math.sin(s.phase * 1.6));
                ctx.globalAlpha = Math.max(0.1, Math.min(1, twinkle));
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Desenha partículas de fogos de artifício
            for (var b = bursts.length - 1; b >= 0; b--) {
                var pt = bursts[b];
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.vy += 0.03; // gravidade leve
                pt.vx *= 0.985;
                pt.vy *= 0.985;
                pt.alpha -= pt.decay;

                if (pt.alpha <= 0) {
                    bursts.splice(b, 1);
                    continue;
                }
                ctx.globalAlpha = pt.alpha;
                ctx.fillStyle = pt.color;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.globalAlpha = 1;
            rafId = requestAnimationFrame(drawFrame);
        }

        function startFx() {
            if (!fxPaused && !rafId) {
                rafId = requestAnimationFrame(drawFrame);
            }
        }

        function stopFx() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            bursts = [];
            ctx.clearRect(0, 0, width, height);
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            } else {
                startFx();
            }
        });

        // 4. Botão flutuante para pausar/ativar efeitos de Ano Novo
        var toggleBtn = document.createElement('button');
        toggleBtn.id = 'anonovo-fx-toggle';
        toggleBtn.type = 'button';
        toggleBtn.title = 'Alternar fogos e brilhos de Ano Novo 2027';
        toggleBtn.textContent = fxPaused ? '🎆 2027: Off' : '🎆 Feliz 2027';

        toggleBtn.addEventListener('click', function () {
            fxPaused = !fxPaused;
            try {
                localStorage.setItem('anonovo_fx_paused', fxPaused ? '1' : '0');
            } catch (e) {}
            toggleBtn.textContent = fxPaused ? '🎆 2027: Off' : '🎆 Feliz 2027';
            if (fxPaused) {
                canvas.classList.add('fx-paused');
                stopFx();
                var activeBanner = document.querySelector('.ny-banner-fly');
                if (activeBanner) activeBanner.remove();
            } else {
                canvas.classList.remove('fx-paused');
                startFx();
            }
        });

        document.body.appendChild(toggleBtn);

        // 5. Faixa comemorativa "✨ Feliz 2027 · Boas Festas! 🥂" passando de vez em quando
        var bannerTimer = null;
        function scheduleBanner(delayMs) {
            if (bannerTimer) clearTimeout(bannerTimer);
            bannerTimer = setTimeout(launchBanner, delayMs);
        }

        function launchBanner() {
            if (fxPaused || document.hidden) {
                scheduleBanner(20000);
                return;
            }
            var old = document.querySelector('.ny-banner-fly');
            if (old) old.remove();

            var el = document.createElement('div');
            el.className = 'ny-banner-fly';
            el.setAttribute('aria-hidden', 'true');
            el.style.top = (14 + Math.floor(Math.random() * 22)) + 'vh';
            el.textContent = '🥂 Feliz 2027 · Sucesso nas Entregas! ✨';
            document.body.appendChild(el);

            // Dispara 2 fogos extras na chegada da faixa
            spawnFirework();
            setTimeout(spawnFirework, 600);

            el.addEventListener('animationend', function () {
                if (el.parentNode) el.parentNode.removeChild(el);
            });

            scheduleBanner(28000 + Math.floor(Math.random() * 16000));
        }

        // Primeira passagem aos 4 segundos
        scheduleBanner(4000);

        startFx();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTemaAnoNovo);
    } else {
        initTemaAnoNovo();
    }
})();
