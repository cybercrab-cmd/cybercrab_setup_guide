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

    /* ================= Illustrated Wrapping Snow Caps (Landing Only) ================= */
    var SVG_NS = 'http://www.w3.org/2000/svg';

    function makeEl(tag, attrs) {
        var el = document.createElementNS(SVG_NS, tag);
        for (var k in attrs) {
            if (Object.prototype.hasOwnProperty.call(attrs, k)) {
                el.setAttribute(k, String(attrs[k]));
            }
        }
        return el;
    }

    function addLinearGrad(defs, id, stops, x1, y1, x2, y2) {
        var g = makeEl('linearGradient', {
            id: id,
            x1: x1 || '0%',
            y1: y1 || '0%',
            x2: x2 || '0%',
            y2: y2 || '100%'
        });
        for (var i = 0; i < stops.length; i++) {
            g.appendChild(makeEl('stop', stops[i]));
        }
        defs.appendChild(g);
    }

    function buildIciclePath(x, yTop, w, len) {
        var hw = w / 2;
        var tipX = x + hw * 0.08;
        return 'M' + (x - hw).toFixed(1) + ' ' + yTop.toFixed(1) +
            ' C' + (x - hw * 0.65).toFixed(1) + ' ' + (yTop + len * 0.42).toFixed(1) + ', ' +
            (tipX - 0.9).toFixed(1) + ' ' + (yTop + len * 0.85).toFixed(1) + ', ' +
            tipX.toFixed(1) + ' ' + (yTop + len).toFixed(1) +
            ' C' + (tipX + 0.9).toFixed(1) + ' ' + (yTop + len * 0.85).toFixed(1) + ', ' +
            (x + hw * 0.65).toFixed(1) + ' ' + (yTop + len * 0.42).toFixed(1) + ', ' +
            (x + hw).toFixed(1) + ' ' + yTop.toFixed(1) + ' Z';
    }

    function buildBaseDefs(svg, prefix) {
        var defs = makeEl('defs', {});
        // Main snow body: bright white top -> soft frost -> cool icy blue underside
        addLinearGrad(defs, prefix + '-body', [
            { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.99' },
            { offset: '55%', 'stop-color': '#f0f9ff', 'stop-opacity': '0.97' },
            { offset: '86%', 'stop-color': '#bae6fd', 'stop-opacity': '0.96' },
            { offset: '100%', 'stop-color': '#7dd3fc', 'stop-opacity': '0.92' }
        ]);
        // Underside shadow fold (cartoony volume like reference images)
        addLinearGrad(defs, prefix + '-shade', [
            { offset: '0%', 'stop-color': '#bae6fd', 'stop-opacity': '0.0' },
            { offset: '40%', 'stop-color': '#93c5fd', 'stop-opacity': '0.52' },
            { offset: '100%', 'stop-color': '#60a5fa', 'stop-opacity': '0.72' }
        ]);
        // Crisp pure-white top pillow highlight
        addLinearGrad(defs, prefix + '-puff', [
            { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '1' },
            { offset: '70%', 'stop-color': '#f8fafc', 'stop-opacity': '0.92' },
            { offset: '100%', 'stop-color': '#e0f2fe', 'stop-opacity': '0.15' }
        ]);
        // Translucent icy-glass icicle gradient
        addLinearGrad(defs, prefix + '-ice', [
            { offset: '0%', 'stop-color': '#e0f2fe', 'stop-opacity': '0.95' },
            { offset: '52%', 'stop-color': '#bae6fd', 'stop-opacity': '0.86' },
            { offset: '100%', 'stop-color': '#7dd3fc', 'stop-opacity': '0.72' }
        ]);
        svg.appendChild(defs);
    }

    function createPillSnowSvg(btnW, isMobile) {
        var padX = isMobile ? 2 : 3;
        var w = Math.max(96, Math.round(btnW) + padX * 2);
        var h = isMobile ? 28 : 30;
        var prefix = 'ny-snow-btn';

        var svg = makeEl('svg', {
            'class': 'ny-snow-cap ny-snow-cap--btn',
            viewBox: '0 0 ' + w + ' ' + h,
            width: w,
            height: h,
            'aria-hidden': 'true',
            focusable: 'false'
        });
        buildBaseDefs(svg, prefix);

        var r = 19; // matches pill curve visually inside ~40px tall button
        var lx = 2;
        var rx = w - 2;
        var topY = isMobile ? 9 : 10;

        // Subtle icicles along left-shoulder and right edge (away from center icon/label)
        var icicles = isMobile
            ? [
                { x: 11, y: 12.6, w: 3.2, len: 5.2 },
                { x: w - 15, y: 12.4, w: 3.6, len: 7.5 }
            ]
            : [
                { x: 11, y: 12.6, w: 3.4, len: 6.4 },
                { x: w - 16, y: 12.6, w: 4.0, len: 9.2 },
                { x: w - 26, y: 11.8, w: 2.9, len: 5.8 }
            ];

        for (var i = 0; i < icicles.length; i++) {
            var ic = icicles[i];
            svg.appendChild(makeEl('path', {
                d: buildIciclePath(ic.x, ic.y, ic.w, ic.len),
                fill: 'url(#' + prefix + '-ice)',
                stroke: 'rgba(186, 230, 253, 0.55)',
                'stroke-width': '0.5'
            }));
            svg.appendChild(makeEl('line', {
                x1: (ic.x - 0.5).toFixed(1),
                y1: (ic.y + 1.2).toFixed(1),
                x2: (ic.x - 0.1).toFixed(1),
                y2: (ic.y + ic.len * 0.62).toFixed(1),
                stroke: 'rgba(255, 255, 255, 0.85)',
                'stroke-width': '0.8',
                'stroke-linecap': 'round'
            }));
        }

        // Main fluffy snow cap wrapping around BOTH rounded pill shoulders
        var p1 = w * 0.24;
        var p2 = w * 0.48;
        var p3 = w * 0.74;
        var bodyD =
            'M' + lx + ' ' + (topY + 11.5) +
            ' C' + (lx - 1.5) + ' ' + (topY + 4.5) + ', ' + (lx + 5.5) + ' ' + (topY - 2.5) + ', ' + (lx + r) + ' ' + (topY - 2.8) +
            ' C' + p1.toFixed(1) + ' ' + (topY - 8.2) + ', ' + (p2 - 12).toFixed(1) + ' ' + (topY - 3.6) + ', ' + p2.toFixed(1) + ' ' + (topY - 5.2) +
            ' C' + (p2 + 16).toFixed(1) + ' ' + (topY - 8.8) + ', ' + (p3 - 10).toFixed(1) + ' ' + (topY - 4.2) + ', ' + p3.toFixed(1) + ' ' + (topY - 4.8) +
            ' C' + (rx - r * 0.9).toFixed(1) + ' ' + (topY - 5.5) + ', ' + (rx + 1.5) + ' ' + (topY + 1.5) + ', ' + rx + ' ' + (topY + 10.5) +
            ' C' + (rx - 2) + ' ' + (topY + 13.5) + ', ' + (rx - 5) + ' ' + (topY + 11.2) + ', ' + (rx - 8.5) + ' ' + (topY + 6.8) +
            ' C' + (rx - 14) + ' ' + (topY + 2.8) + ', ' + (p3 + 12).toFixed(1) + ' ' + (topY + 4.5) + ', ' + p3.toFixed(1) + ' ' + (topY + 3.2) +
            ' C' + (p2 + 14).toFixed(1) + ' ' + (topY + 1.8) + ', ' + (p2 + 2).toFixed(1) + ' ' + (topY + 5.2) + ', ' + (p2 - 10).toFixed(1) + ' ' + (topY + 3.2) +
            ' C' + (p1 + 10).toFixed(1) + ' ' + (topY + 1.8) + ', ' + (lx + r + 2) + ' ' + (topY + 4.4) + ', ' + (lx + 10) + ' ' + (topY + 6.2) +
            ' C' + (lx + 5.5) + ' ' + (topY + 8.6) + ', ' + (lx + 3.5) + ' ' + (topY + 14) + ', ' + lx + ' ' + (topY + 11.5) + ' Z';

        // Main fluffy snow body wrapped cleanly with clipPath so shading/puffs never poke outside
        var clipId = prefix + '-clip';
        var clipPath = makeEl('clipPath', { id: clipId });
        clipPath.appendChild(makeEl('path', { d: bodyD }));
        svg.querySelector('defs').appendChild(clipPath);

        svg.appendChild(makeEl('path', {
            d: bodyD,
            fill: 'url(#' + prefix + '-body)'
        }));

        var inner = makeEl('g', { 'clip-path': 'url(#' + clipId + ')' });

        // Soft icy-blue underside fold hugging the bottom rim of the snow
        var shadeD =
            'M' + (lx + 2) + ' ' + (topY + 10.5) +
            ' C' + (lx + 5.5) + ' ' + (topY + 7.4) + ', ' + (lx + 9.5) + ' ' + (topY + 3.4) + ', ' + (lx + 18) + ' ' + (topY + 1.8) +
            ' C' + (p1 + 8).toFixed(1) + ' ' + (topY + 0.8) + ', ' + (p2 - 10).toFixed(1) + ' ' + (topY + 3.0) + ', ' + (p2 + 4).toFixed(1) + ' ' + (topY + 1.8) +
            ' C' + (p3 - 10).toFixed(1) + ' ' + (topY + 0.5) + ', ' + (rx - 18) + ' ' + (topY + 1.4) + ', ' + (rx - 9) + ' ' + (topY + 4.6) +
            ' C' + (rx - 5) + ' ' + (topY + 6.2) + ', ' + (rx - 3) + ' ' + (topY + 9.8) + ', ' + (rx - 1) + ' ' + (topY + 10.2) +
            ' C' + (rx - 3) + ' ' + (topY + 12.6) + ', ' + (rx - 5.5) + ' ' + (topY + 10.6) + ', ' + (rx - 8.5) + ' ' + (topY + 6.8) +
            ' C' + (rx - 14) + ' ' + (topY + 2.8) + ', ' + (p3 + 12).toFixed(1) + ' ' + (topY + 4.5) + ', ' + p3.toFixed(1) + ' ' + (topY + 3.2) +
            ' C' + (p2 + 14).toFixed(1) + ' ' + (topY + 1.8) + ', ' + (p2 + 2).toFixed(1) + ' ' + (topY + 5.2) + ', ' + (p2 - 10).toFixed(1) + ' ' + (topY + 3.2) +
            ' C' + (p1 + 10).toFixed(1) + ' ' + (topY + 1.8) + ', ' + (lx + r + 2) + ' ' + (topY + 4.4) + ', ' + (lx + 10) + ' ' + (topY + 6.2) +
            ' C' + (lx + 5.5) + ' ' + (topY + 8.6) + ', ' + (lx + 3.5) + ' ' + (topY + 13.4) + ', ' + (lx + 2) + ' ' + (topY + 10.5) + ' Z';

        inner.appendChild(makeEl('path', {
            d: shadeD,
            fill: 'url(#' + prefix + '-shade)'
        }));

        // Pure-white fluffy upper pillow highlights
        var puffD =
            'M' + (lx + 10) + ' ' + (topY - 0.5) +
            ' C' + (lx + 18) + ' ' + (topY - 6.2) + ', ' + (p1 + 4).toFixed(1) + ' ' + (topY - 7.4) + ', ' + (p2 - 14).toFixed(1) + ' ' + (topY - 3.6) +
            ' C' + (p2 - 4).toFixed(1) + ' ' + (topY - 1.5) + ', ' + (p1 + 2).toFixed(1) + ' ' + (topY + 0.4) + ', ' + (lx + 10) + ' ' + (topY - 0.5) + ' Z ' +
            'M' + (p2 - 4).toFixed(1) + ' ' + (topY - 2.6) +
            ' C' + (p2 + 12).toFixed(1) + ' ' + (topY - 7.8) + ', ' + (p3 - 8).toFixed(1) + ' ' + (topY - 5.2) + ', ' + (rx - 14) + ' ' + (topY - 2.0) +
            ' C' + (p3 + 4).toFixed(1) + ' ' + (topY + 0.6) + ', ' + (p2 + 8).toFixed(1) + ' ' + (topY + 0.2) + ', ' + (p2 - 4).toFixed(1) + ' ' + (topY - 2.6) + ' Z';

        inner.appendChild(makeEl('path', {
            d: puffD,
            fill: 'url(#' + prefix + '-puff)'
        }));
        svg.appendChild(inner);

        svg.appendChild(makeEl('path', {
            d: bodyD,
            fill: 'none',
            stroke: 'rgba(125, 211, 252, 0.58)',
            'stroke-width': '0.9',
            'stroke-linejoin': 'round'
        }));

        return svg;
    }

    function createCardSnowSvg(plan, cardW, isMobile) {
        var overhang = isMobile ? 5 : 6;
        var w = Math.max(260, Math.round(cardW) + overhang * 2);
        var variant = {
            start: {
                h: isMobile ? 64 : 70,
                topBase: isMobile ? 16 : 18,
                leftDrip: isMobile ? 34 : 40,
                rightDrip: isMobile ? 25 : 29,
                crests: [
                    [0.18, -7.5], [0.31, -11.5], [0.46, -6], [0.63, -3.5], [0.79, -4.5], [0.91, -2.5]
                ],
                folds: [
                    [0.86, 5.5], [0.72, 2.5], [0.56, 6.2], [0.39, 3.8], [0.23, 9.2], [0.10, 5.8]
                ],
                icicles: [
                    { x: w * 0.22, yOff: 8.2, w: 5.0, len: 12.0 },
                    { x: w * 0.56, yOff: 5.4, w: 4.0, len: 8.5 }
                ],
                puffs: [
                    [0.09, 0.40, -10.5, 4.2],
                    [0.54, 0.85, -4.5, 3.4]
                ]
            },
            premium: {
                h: isMobile ? 68 : 74,
                topBase: isMobile ? 18 : 21,
                leftDrip: isMobile ? 42 : 48,
                rightDrip: isMobile ? 31 : 35,
                crests: [
                    [0.16, -9.0], [0.27, -6.2], [0.40, -14.0], [0.53, -10.2], [0.65, -3.5], [0.79, -1.5], [0.92, -3.2]
                ],
                folds: [
                    [0.87, 4.8], [0.74, 2.2], [0.59, 6.8], [0.43, 4.5], [0.28, 9.8], [0.13, 6.2]
                ],
                icicles: [
                    { x: w * 0.28, yOff: 9.0, w: 5.4, len: 14.0 },
                    { x: w * 0.44, yOff: 4.8, w: 4.2, len: 9.2 },
                    { x: w * 0.59, yOff: 6.4, w: 4.4, len: 10.5 }
                ],
                puffs: [
                    [0.06, 0.24, -9.5, 4.6],
                    [0.26, 0.58, -14.0, 5.2]
                ]
            },
            vip: {
                h: isMobile ? 74 : 80,
                topBase: isMobile ? 21 : 24,
                leftDrip: isMobile ? 48 : 54,
                rightDrip: isMobile ? 36 : 42,
                crests: [
                    [0.17, -10.5], [0.26, -12.5], [0.35, -7.2], [0.48, -17.0], [0.61, -8.8], [0.72, -2.0], [0.87, -2.5], [0.95, -5.5]
                ],
                folds: [
                    [0.88, 5.2], [0.74, 2.6], [0.58, 7.6], [0.45, 5.2], [0.32, 10.2], [0.18, 6.8], [0.08, 9.6]
                ],
                icicles: [
                    { x: w * 0.17, yOff: 6.8, w: 5.0, len: 12.5 },
                    { x: w * 0.32, yOff: 9.6, w: 5.6, len: 16.0 },
                    { x: w * 0.58, yOff: 7.0, w: 4.8, len: 12.0 }
                ],
                puffs: [
                    [0.05, 0.29, -13.0, 5.2],
                    [0.34, 0.62, -16.8, 5.8],
                    [0.86, 0.96, -5.2, 3.6]
                ]
            }
        }[plan];

        var prefix = 'ny-snow-' + plan;
        var svg = makeEl('svg', {
            'class': 'ny-snow-cap ny-snow-cap--card ny-snow-cap--' + plan,
            viewBox: '0 0 ' + w + ' ' + variant.h,
            width: w,
            height: variant.h,
            'aria-hidden': 'true',
            focusable: 'false'
        });
        buildBaseDefs(svg, prefix);

        var tb = variant.topBase;
        var lx = 2.5;
        var rx = w - 2.5;
        var lCornerEnd = overhang + 22;
        var rCornerStart = w - overhang - 22;

        // 1. Hanging icicles underneath the snow rim
        for (var i = 0; i < variant.icicles.length; i++) {
            var ic = variant.icicles[i];
            var iy = tb + ic.yOff;
            svg.appendChild(makeEl('path', {
                d: buildIciclePath(ic.x, iy, ic.w, ic.len),
                fill: 'url(#' + prefix + '-ice)',
                stroke: 'rgba(125, 211, 252, 0.62)',
                'stroke-width': '0.7'
            }));
            svg.appendChild(makeEl('line', {
                x1: (ic.x - 0.6).toFixed(1),
                y1: (iy + 1.5).toFixed(1),
                x2: (ic.x - 0.1).toFixed(1),
                y2: (iy + ic.len * 0.64).toFixed(1),
                stroke: 'rgba(255, 255, 255, 0.88)',
                'stroke-width': '1.0',
                'stroke-linecap': 'round'
            }));
        }

        // 2. Main thick snowdrift wrapping BOTH top-left & top-right rounded corners
        var d = 'M' + (lx + 1.5) + ' ' + (tb + variant.leftDrip) +
            ' C' + (lx - 1.5) + ' ' + (tb + variant.leftDrip - 8) + ', ' + (lx + 0.5) + ' ' + (tb + 14) + ', ' + lx + ' ' + (tb + 6) +
            ' C' + (lx + 0.5) + ' ' + (tb - 4) + ', ' + (lx + 10) + ' ' + (tb - 7) + ', ' + lCornerEnd + ' ' + (tb - 3);

        var prevX = lCornerEnd;
        var prevY = tb - 3;
        for (var c = 0; c < variant.crests.length; c++) {
            var cx = w * variant.crests[c][0];
            var cy = tb + variant.crests[c][1];
            var mx = (prevX + cx) / 2;
            d += ' C' + mx.toFixed(1) + ' ' + (prevY - 3.5).toFixed(1) + ', ' + mx.toFixed(1) + ' ' + (cy - 2.5).toFixed(1) + ', ' + cx.toFixed(1) + ' ' + cy.toFixed(1);
            prevX = cx;
            prevY = cy;
        }

        d += ' C' + (rx - 14) + ' ' + (tb - 5) + ', ' + (rx + 1) + ' ' + (tb + 1) + ', ' + rx + ' ' + (tb + 11) +
            ' C' + (rx + 1) + ' ' + (tb + 19) + ', ' + (rx + 1) + ' ' + (tb + variant.rightDrip - 6) + ', ' + (rx - 2.2) + ' ' + (tb + variant.rightDrip) +
            ' C' + (rx - 6.8) + ' ' + (tb + variant.rightDrip + 2.5) + ', ' + (rx - 8.2) + ' ' + (tb + variant.rightDrip - 10) + ', ' + (rx - 8.6) + ' ' + (tb + 18) +
            ' C' + (rx - 9) + ' ' + (tb + 8) + ', ' + (rCornerStart + 10) + ' ' + (tb + 5.5) + ', ' + rCornerStart + ' ' + (tb + 5.2);

        prevX = rCornerStart;
        prevY = tb + 5.2;
        for (var f = 0; f < variant.folds.length; f++) {
            var fx = w * variant.folds[f][0];
            var fy = tb + variant.folds[f][1];
            var fmx = (prevX + fx) / 2;
            d += ' C' + fmx.toFixed(1) + ' ' + (prevY + 2.4).toFixed(1) + ', ' + fmx.toFixed(1) + ' ' + (fy + 1.8).toFixed(1) + ', ' + fx.toFixed(1) + ' ' + fy.toFixed(1);
            prevX = fx;
            prevY = fy;
        }

        d += ' C' + (lx + 16) + ' ' + (tb + 7) + ', ' + (lx + 9.2) + ' ' + (tb + 12) + ', ' + (lx + 9.0) + ' ' + (tb + 22) +
            ' C' + (lx + 8.8) + ' ' + (tb + variant.leftDrip - 8) + ', ' + (lx + 6.8) + ' ' + (tb + variant.leftDrip + 2.8) + ', ' + (lx + 1.5) + ' ' + (tb + variant.leftDrip) + ' Z';

        var clipId = prefix + '-clip';
        var clipPath = makeEl('clipPath', { id: clipId });
        clipPath.appendChild(makeEl('path', { d: d }));
        svg.querySelector('defs').appendChild(clipPath);

        svg.appendChild(makeEl('path', {
            d: d,
            fill: 'url(#' + prefix + '-body)'
        }));

        var inner = makeEl('g', { 'clip-path': 'url(#' + clipId + ')' });

        // 3. Soft icy-blue underside shadow ribbon following the lower contour
        var shadePath =
            'M' + (lx + 3.2) + ' ' + (tb + variant.leftDrip - 4) +
            ' C' + (lx + 6.5) + ' ' + (tb + 18) + ', ' + (lx + 9.5) + ' ' + (tb + 7) + ', ' + (lx + 24) + ' ' + (tb + 3.5);
        for (var sf = variant.folds.length - 1; sf >= 0; sf--) {
            shadePath += ' L' + (w * variant.folds[sf][0]).toFixed(1) + ' ' + (tb + variant.folds[sf][1] - 3.6).toFixed(1);
        }
        shadePath += ' L' + rCornerStart + ' ' + (tb + 1.8) +
            ' C' + (rx - 10) + ' ' + (tb + 3.0) + ', ' + (rx - 6) + ' ' + (tb + 12) + ', ' + (rx - 4) + ' ' + (tb + variant.rightDrip - 4) +
            ' C' + (rx - 7.5) + ' ' + (tb + variant.rightDrip - 2) + ', ' + (rx - 8.4) + ' ' + (tb + variant.rightDrip - 10) + ', ' + (rx - 8.6) + ' ' + (tb + 18) +
            ' C' + (rx - 9) + ' ' + (tb + 8) + ', ' + (rCornerStart + 10) + ' ' + (tb + 5.5) + ', ' + rCornerStart + ' ' + (tb + 5.2);
        prevX = rCornerStart;
        prevY = tb + 5.2;
        for (var f2 = 0; f2 < variant.folds.length; f2++) {
            var fx2 = w * variant.folds[f2][0];
            var fy2 = tb + variant.folds[f2][1];
            var fmx2 = (prevX + fx2) / 2;
            shadePath += ' C' + fmx2.toFixed(1) + ' ' + (prevY + 2.4).toFixed(1) + ', ' + fmx2.toFixed(1) + ' ' + (fy2 + 1.8).toFixed(1) + ', ' + fx2.toFixed(1) + ' ' + fy2.toFixed(1);
            prevX = fx2;
            prevY = fy2;
        }
        shadePath += ' C' + (lx + 16) + ' ' + (tb + 7) + ', ' + (lx + 9.2) + ' ' + (tb + 12) + ', ' + (lx + 9.0) + ' ' + (tb + 22) +
            ' C' + (lx + 8.8) + ' ' + (tb + variant.leftDrip - 8) + ', ' + (lx + 6.8) + ' ' + (tb + variant.leftDrip + 2.2) + ', ' + (lx + 3.2) + ' ' + (tb + variant.leftDrip - 4) + ' Z';

        inner.appendChild(makeEl('path', {
            d: shadePath,
            fill: 'url(#' + prefix + '-shade)'
        }));

        // 4. Pillowy pure-white top highlight mounds
        for (var p = 0; p < variant.puffs.length; p++) {
            var pf = variant.puffs[p];
            var x0 = w * pf[0];
            var x1 = w * pf[1];
            var topOff = pf[2];
            var botOff = pf[3];
            var mid = (x0 + x1) / 2;
            var pd = 'M' + x0.toFixed(1) + ' ' + (tb + botOff * 0.45).toFixed(1) +
                ' C' + (x0 + (x1 - x0) * 0.16).toFixed(1) + ' ' + (tb + topOff - 1).toFixed(1) + ', ' +
                (mid + (x1 - x0) * 0.16).toFixed(1) + ' ' + (tb + topOff - 1.5).toFixed(1) + ', ' +
                x1.toFixed(1) + ' ' + (tb + botOff * 0.35).toFixed(1) +
                ' C' + (x1 - (x1 - x0) * 0.2).toFixed(1) + ' ' + (tb + botOff + 1.4).toFixed(1) + ', ' +
                (x0 + (x1 - x0) * 0.2).toFixed(1) + ' ' + (tb + botOff + 1.2).toFixed(1) + ', ' +
                x0.toFixed(1) + ' ' + (tb + botOff * 0.45).toFixed(1) + ' Z';
            inner.appendChild(makeEl('path', {
                d: pd,
                fill: 'url(#' + prefix + '-puff)'
            }));
        }

        // 5. Crisp top-left snow specular rim along outer draped edge
        inner.appendChild(makeEl('path', {
            d: 'M' + (lx + 3.2) + ' ' + (tb + variant.leftDrip * 0.62).toFixed(1) +
                ' C' + (lx + 1.5) + ' ' + (tb + 10) + ', ' + (lx + 2.5) + ' ' + (tb + 1) + ', ' + (lx + 15) + ' ' + (tb - 3.2),
            fill: 'none',
            stroke: 'rgba(255, 255, 255, 0.9)',
            'stroke-width': '1.6',
            'stroke-linecap': 'round'
        }));

        svg.appendChild(inner);

        svg.appendChild(makeEl('path', {
            d: d,
            fill: 'none',
            stroke: 'rgba(125, 211, 252, 0.62)',
            'stroke-width': '1.05',
            'stroke-linejoin': 'round'
        }));

        return svg;
    }

    var lastCapWidths = {};

    function mountSnowCaps(force) {
        var isMobile = (window.innerWidth || 1200) <= 640;

        var helpBtn = document.querySelector('.site-header .help-nav-btn');
        if (helpBtn) {
            var bw = Math.round(helpBtn.getBoundingClientRect().width);
            if (bw > 0 && (force || lastCapWidths.btn !== bw + ':' + isMobile)) {
                var oldBtn = helpBtn.querySelector('.ny-snow-cap');
                if (oldBtn) oldBtn.parentNode.removeChild(oldBtn);
                helpBtn.appendChild(createPillSnowSvg(bw, isMobile));
                lastCapWidths.btn = bw + ':' + isMobile;
            }
        }

        var cards = document.querySelectorAll('.plan-card[data-plan]');
        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            var plan = card.getAttribute('data-plan');
            if (plan !== 'start' && plan !== 'premium' && plan !== 'vip') continue;
            var cw = Math.round(card.getBoundingClientRect().width);
            if (cw > 0 && (force || lastCapWidths[plan] !== cw + ':' + isMobile)) {
                var oldCard = card.querySelector('.ny-snow-cap');
                if (oldCard) oldCard.parentNode.removeChild(oldCard);
                card.insertBefore(createCardSnowSvg(plan, cw, isMobile), card.firstChild);
                lastCapWidths[plan] = cw + ':' + isMobile;
            }
        }
    }

    mountSnowCaps(true);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            mountSnowCaps(false);
        });
    }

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
            mountSnowCaps(false);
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
