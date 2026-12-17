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
