(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }

    var SEG_WIDTH = 144;
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var isReducedMotion = function () {
        return !!(motionQuery && motionQuery.matches);
    };

    var hasStickyHeader = !!document.querySelector('.site-header');
    if (!hasStickyHeader) {
        document.body.classList.add('ny-top-offset');
    }

    var garland = document.createElement('div');
    garland.className = 'ny-garland' + (hasStickyHeader ? ' ny-garland--sticky' : '');
    garland.setAttribute('aria-hidden', 'true');

    function buildSegment() {
        var seg = document.createElement('span');
        seg.className = 'ny-garland-seg';
        seg.innerHTML =
            '<svg class="ny-garland-wire" viewBox="0 0 144 16" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
            '<path d="M0 1 C18 9 30 9 48 3 C66 9 78 9 96 3 C114 9 126 9 144 1" stroke="rgba(148,163,184,0.28)" stroke-width="1.2"/>' +
            '</svg>' +
            '<span class="ny-bulb ny-bulb--cyan"></span>' +
            '<span class="ny-bulb ny-bulb--gold"></span>' +
            '<span class="ny-bulb ny-bulb--mint"></span>' +
            '<span class="ny-bulb ny-bulb--frost"></span>';
        return seg;
    }

    function syncGarlandSegments() {
        var needed = Math.ceil((window.innerWidth || 1200) / SEG_WIDTH) + 1;
        var current = garland.childElementCount;
        while (current < needed) {
            garland.appendChild(buildSegment());
            current++;
        }
        while (current > needed && garland.lastElementChild) {
            garland.removeChild(garland.lastElementChild);
            current--;
        }
    }

    syncGarlandSegments();
    document.body.insertBefore(garland, document.body.firstChild);

    /* ================= Static Snow Caps (Landing Only) ================= */
    var SVG_NS = 'http://www.w3.org/2000/svg';

    function createSnowCapSvg(cfg) {
        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'ny-snow-cap ' + cfg.cls);
        svg.setAttribute('viewBox', cfg.viewBox);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');

        var defs = document.createElementNS(SVG_NS, 'defs');

        var grad = document.createElementNS(SVG_NS, 'linearGradient');
        grad.setAttribute('id', cfg.gradId);
        grad.setAttribute('x1', '0%');
        grad.setAttribute('y1', '0%');
        grad.setAttribute('x2', '0%');
        grad.setAttribute('y2', '100%');

        var stops = [
            { offset: '0%', color: '#ffffff', opacity: cfg.topOpacity || '0.97' },
            { offset: '52%', color: '#e0f2fe', opacity: cfg.midOpacity || '0.92' },
            { offset: '100%', color: '#bae6fd', opacity: cfg.botOpacity || '0.78' }
        ];
        for (var i = 0; i < stops.length; i++) {
            var st = document.createElementNS(SVG_NS, 'stop');
            st.setAttribute('offset', stops[i].offset);
            st.setAttribute('stop-color', stops[i].color);
            st.setAttribute('stop-opacity', stops[i].opacity);
            grad.appendChild(st);
        }
        defs.appendChild(grad);

        var hlGrad = document.createElementNS(SVG_NS, 'linearGradient');
        hlGrad.setAttribute('id', cfg.gradId + '-hl');
        hlGrad.setAttribute('x1', '0%');
        hlGrad.setAttribute('y1', '0%');
        hlGrad.setAttribute('x2', '0%');
        hlGrad.setAttribute('y2', '100%');
        var hlStops = [
            { offset: '0%', color: '#ffffff', opacity: '0.95' },
            { offset: '100%', color: '#f0f9ff', opacity: '0.08' }
        ];
        for (var j = 0; j < hlStops.length; j++) {
            var hst = document.createElementNS(SVG_NS, 'stop');
            hst.setAttribute('offset', hlStops[j].offset);
            hst.setAttribute('stop-color', hlStops[j].color);
            hst.setAttribute('stop-opacity', hlStops[j].opacity);
            hlGrad.appendChild(hst);
        }
        defs.appendChild(hlGrad);

        svg.appendChild(defs);

        var basePath = document.createElementNS(SVG_NS, 'path');
        basePath.setAttribute('d', cfg.d);
        basePath.setAttribute('fill', 'url(#' + cfg.gradId + ')');
        svg.appendChild(basePath);

        if (cfg.highlightFill) {
            var topLayer = document.createElementNS(SVG_NS, 'path');
            topLayer.setAttribute('d', cfg.highlightFill);
            topLayer.setAttribute('fill', 'url(#' + cfg.gradId + '-hl)');
            svg.appendChild(topLayer);
        }

        if (cfg.highlight) {
            var hl = document.createElementNS(SVG_NS, 'path');
            hl.setAttribute('d', cfg.highlight);
            hl.setAttribute('fill', 'none');
            hl.setAttribute('stroke', 'rgba(255,255,255,0.88)');
            hl.setAttribute('stroke-width', cfg.hlWidth || '1.2');
            hl.setAttribute('stroke-linecap', 'round');
            svg.appendChild(hl);
        }

        return svg;
    }

    function mountSnowCaps() {
        var helpBtn = document.querySelector('.site-header .help-nav-btn');
        if (helpBtn && !helpBtn.querySelector('.ny-snow-cap')) {
            helpBtn.appendChild(createSnowCapSvg({
                cls: 'ny-snow-cap--btn',
                gradId: 'ny-snow-grad-btn',
                viewBox: '0 0 140 16',
                topOpacity: '0.96',
                midOpacity: '0.88',
                botOpacity: '0.72',
                d: 'M2 10 C12 2.2, 34 0.8, 56 2.8 C74 4.4, 92 2.6, 114 4.8 C126 6, 135 7.4, 138 10.2 C136 12.6, 126 11.4, 114 12.6 C100 14, 86 11, 70 13 C52 15.2, 34 11.6, 18 13.4 C8 14.4, 3 12.4, 2 10 Z',
                highlightFill: 'M6 9 C16 2.8, 36 1.4, 56 3.2 C72 4.6, 92 3.2, 114 5.2 C100 7.2, 78 6.8, 58 7.8 C36 8.8, 18 8.2, 6 9 Z',
                highlight: 'M8 7.6 C20 2.6, 38 1.6, 58 3.4 C76 4.8, 98 3.4, 122 6',
                hlWidth: '1.0'
            }));
        }

        var planConfigs = {
            start: {
                cls: 'ny-snow-cap--start',
                gradId: 'ny-snow-grad-start',
                viewBox: '0 0 320 28',
                d: 'M2 16 C16 4, 56 1.2, 102 3.4 C144 5.4, 178 10.6, 224 12 C258 13, 294 11.6, 318 15.4 C314 19.6, 298 18.2, 280 20.6 C258 23.4, 238 19.2, 212 22.2 C184 25.4, 158 20.2, 124 24.4 C90 27.6, 62 21.4, 32 24 C14 25.6, 4 20.4, 2 16 Z',
                highlightFill: 'M10 14 C24 4.6, 60 2, 102 4 C140 5.8, 176 11, 224 12.6 C250 13.4, 280 12.8, 304 14.8 C274 16.4, 236 16.2, 198 15.4 C150 14.4, 112 12.4, 68 13.6 C38 14.4, 20 14.4, 10 14 Z',
                highlight: 'M12 12.4 C32 4.2, 66 2.2, 106 4.2 C146 6.2, 184 11.2, 234 12.8'
            },
            premium: {
                cls: 'ny-snow-cap--premium',
                gradId: 'ny-snow-grad-premium',
                viewBox: '0 0 320 34',
                d: 'M2 20 C14 7, 46 3.8, 82 6.8 C108 9, 128 1.6, 172 2.4 C208 3.2, 230 12.4, 264 14.8 C286 16.2, 304 15.4, 318 18.8 C314 23.4, 298 21.8, 280 24.2 C256 27.4, 234 22.8, 206 27.6 C178 32.2, 152 25.2, 120 29.8 C88 33.6, 60 25.8, 32 29.2 C14 31.2, 4 24.8, 2 20 Z',
                highlightFill: 'M10 18 C22 7.8, 50 4.8, 82 7.4 C110 9.6, 132 2.6, 172 3.2 C204 3.8, 224 12.2, 254 14.8 C226 16.8, 194 14.6, 162 15.8 C124 17.2, 92 15.4, 54 16.8 C30 17.6, 18 18, 10 18 Z',
                highlight: 'M10 15.8 C28 7.2, 54 5.2, 84 7.6 C110 9.6, 132 3, 172 3.6 C200 4, 222 11, 248 14.2'
            },
            vip: {
                cls: 'ny-snow-cap--vip',
                gradId: 'ny-snow-grad-vip',
                viewBox: '0 0 320 38',
                d: 'M2 22 C16 7.5, 48 4.4, 78 8.8 C100 12, 114 14.6, 134 11.4 C156 7.8, 178 1.6, 212 3.2 C238 4.4, 250 13.8, 272 12.2 C288 11, 304 13.8, 318 19.6 C314 24.8, 298 23.8, 280 26.8 C258 30.4, 236 25.4, 210 31.8 C184 37.6, 158 28.4, 128 33.4 C98 37.8, 72 28.4, 44 33.2 C22 36.8, 6 28.2, 2 22 Z',
                highlightFill: 'M10 20 C22 8.2, 50 5.4, 78 9.6 C100 12.8, 116 14.6, 136 11.8 C158 8.4, 180 2.6, 212 4 C236 5, 248 13.6, 270 13.2 C240 16.8, 204 14.4, 172 17.8 C134 21.8, 98 16.8, 62 19.2 C36 21, 20 20.6, 10 20 Z',
                highlight: 'M10 17.8 C26 8, 52 5.8, 78 9.8 M138 11.6 C160 7.8, 180 3.2, 212 4.4 C232 5.2, 246 11.8, 266 12.6'
            }
        };

        var cards = document.querySelectorAll('.plan-card[data-plan]');
        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            var plan = card.getAttribute('data-plan');
            var cfg = planConfigs[plan];
            if (cfg && !card.querySelector('.ny-snow-cap')) {
                card.insertBefore(createSnowCapSvg(cfg), card.firstChild);
            }
        }
    }

    mountSnowCaps();

    /* ================= Subtle Snowfall Canvas ================= */
    var canvas = null;
    var ctx = null;
    var flakes = [];
    var rafId = 0;
    var lastTime = 0;
    var width = 0;
    var height = 0;
    var dpr = 1;

    function createFlake(randomY) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -6,
            r: 1.0 + Math.random() * 1.4,
            vy: 16 + Math.random() * 20,
            vx: (Math.random() - 0.5) * 6,
            phase: Math.random() * Math.PI * 2,
            sway: 6 + Math.random() * 8,
            alpha: 0.16 + Math.random() * 0.28,
            tint: Math.random() > 0.25 ? '226, 232, 240' : '186, 230, 253'
        };
    }

    function resizeSnow() {
        if (!canvas || !ctx) return;
        width = window.innerWidth || document.documentElement.clientWidth || 1024;
        height = window.innerHeight || document.documentElement.clientHeight || 768;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var targetCount = width < 768 ? 22 : 38;
        while (flakes.length < targetCount) {
            flakes.push(createFlake(true));
        }
        if (flakes.length > targetCount) {
            flakes.length = targetCount;
        }
        for (var i = 0; i < flakes.length; i++) {
            if (flakes[i].x > width) flakes[i].x = Math.random() * width;
            if (flakes[i].y > height) flakes[i].y = Math.random() * height;
        }
    }

    function tick(now) {
        if (isReducedMotion() || document.hidden || !ctx) {
            rafId = 0;
            return;
        }
        if (!lastTime) lastTime = now;
        var dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        ctx.clearRect(0, 0, width, height);
        var timeSec = now * 0.001;

        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.vy * dt;
            f.x += (f.vx + Math.sin(timeSec * 0.8 + f.phase) * f.sway) * dt;

            if (f.y > height + 6) {
                f.y = -6;
                f.x = Math.random() * width;
            }
            if (f.x < -8) {
                f.x = width + 8;
            } else if (f.x > width + 8) {
                f.x = -8;
            }

            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + f.tint + ',' + f.alpha.toFixed(2) + ')';
            ctx.fill();
        }

        rafId = window.requestAnimationFrame(tick);
    }

    function stopSnow() {
        if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
        }
        lastTime = 0;
        if (canvas && canvas.parentNode) {
            canvas.parentNode.removeChild(canvas);
        }
        canvas = null;
        ctx = null;
        flakes = [];
    }

    function startSnow() {
        if (isReducedMotion() || document.hidden) return;
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'ny-snow-canvas';
            canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(canvas);
            ctx = canvas.getContext('2d');
            if (!ctx) {
                stopSnow();
                return;
            }
            resizeSnow();
        }
        if (!rafId) {
            lastTime = 0;
            rafId = window.requestAnimationFrame(tick);
        }
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
            syncGarlandSegments();
            resizeSnow();
        }, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
            lastTime = 0;
        } else if (!isReducedMotion()) {
            startSnow();
        }
    });

    if (motionQuery) {
        var onMotionChange = function () {
            if (isReducedMotion()) {
                stopSnow();
            } else {
                startSnow();
            }
        };
        if (typeof motionQuery.addEventListener === 'function') {
            motionQuery.addEventListener('change', onMotionChange);
        } else if (typeof motionQuery.addListener === 'function') {
            motionQuery.addListener(onMotionChange);
        }
    }

    if (!isReducedMotion()) {
        startSnow();
    }
})();
