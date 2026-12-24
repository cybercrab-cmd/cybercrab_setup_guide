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
        var br = Math.max(1.8, hw * 0.72); // soft rounded bulb at the bottom
        var tipY = yTop + len;
        return 'M' + (x - hw - br * 0.55).toFixed(1) + ' ' + yTop.toFixed(1) +
            ' C' + (x - hw * 0.85).toFixed(1) + ' ' + (yTop + len * 0.16).toFixed(1) + ', ' +
            (x - br).toFixed(1) + ' ' + (tipY - br * 2.0).toFixed(1) + ', ' +
            (x - br).toFixed(1) + ' ' + (tipY - br).toFixed(1) +
            ' A' + br.toFixed(1) + ' ' + br.toFixed(1) + ' 0 0 0 ' +
            (x + br).toFixed(1) + ' ' + (tipY - br).toFixed(1) +
            ' C' + (x + br).toFixed(1) + ' ' + (tipY - br * 2.0).toFixed(1) + ', ' +
            (x + hw * 0.85).toFixed(1) + ' ' + (yTop + len * 0.16).toFixed(1) + ', ' +
            (x + hw + br * 0.55).toFixed(1) + ' ' + yTop.toFixed(1) + ' Z';
    }

    function buildBaseDefs(svg, prefix) {
        var defs = makeEl('defs', {});
        // Layer 1 (underside shadow lip): richer glacial blue for unmistakable 3D depth
        addLinearGrad(defs, prefix + '-lip', [
            { offset: '0%', 'stop-color': '#a6e0fa', 'stop-opacity': '0.99' },
            { offset: '56%', 'stop-color': '#6dc2ee', 'stop-opacity': '0.98' },
            { offset: '100%', 'stop-color': '#4aa3db', 'stop-opacity': '0.96' }
        ]);
        // Layer 2 (main frost body): cool curved shading between shadow lip and sunlit top
        addLinearGrad(defs, prefix + '-mid', [
            { offset: '0%', 'stop-color': '#eefaff', 'stop-opacity': '1' },
            { offset: '58%', 'stop-color': '#cbecfe', 'stop-opacity': '0.99' },
            { offset: '100%', 'stop-color': '#9edaf7', 'stop-opacity': '0.98' }
        ]);
        // Layer 3 (upper pillow): crisp bright pure snow-white
        addLinearGrad(defs, prefix + '-top', [
            { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '1' },
            { offset: '70%', 'stop-color': '#f5fcff', 'stop-opacity': '0.99' },
            { offset: '100%', 'stop-color': '#dcf3fe', 'stop-opacity': '0.18' }
        ]);
        svg.appendChild(defs);
    }

    function buildWavePath(pts, baseY, offsetY, ctrlPull) {
        var s = '';
        var pull = ctrlPull || 0;
        for (var i = 1; i < pts.length; i++) {
            var px = pts[i - 1][0];
            var py = baseY + pts[i - 1][1] + offsetY;
            var cx = pts[i][0];
            var cy = baseY + pts[i][1] + offsetY;
            var mx = (px + cx) / 2;
            s += ' C' + mx.toFixed(1) + ' ' + (py + pull).toFixed(1) + ', ' +
                mx.toFixed(1) + ' ' + (cy + pull).toFixed(1) + ', ' +
                cx.toFixed(1) + ' ' + cy.toFixed(1);
        }
        return s;
    }

    function createPillSnowSvg(btnW, isMobile) {
        var padX = isMobile ? 2 : 3;
        var w = Math.max(96, Math.round(btnW) + padX * 2);
        var h = isMobile ? 24 : 26;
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

        var lx = 2;
        var rx = w - 2;
        var tb = isMobile ? 10 : 11;

        var topPts = [
            [lx + 15, -2.2],
            [w * 0.28, -7.8],
            [w * 0.56, -5.6],
            [w * 0.78, -6.4],
            [rx - 13, -2.0]
        ];
        // Broad, gentle asymmetric underside (fuller left shoulder, tucked right)
        var botPts = [
            [rx - 12, 3.6],
            [w * 0.68, 2.8],
            [w * 0.44, 4.8],
            [w * 0.24, 3.0],
            [lx + 13, 5.0]
        ];

        var d = 'M' + (lx + 3.2).toFixed(1) + ' ' + (tb + 10.6).toFixed(1) +
            ' C' + (lx - 1.2).toFixed(1) + ' ' + (tb + 7.2).toFixed(1) + ', ' +
            (lx + 1.8).toFixed(1) + ' ' + (tb - 1.2).toFixed(1) + ', ' +
            topPts[0][0].toFixed(1) + ' ' + (tb + topPts[0][1]).toFixed(1) +
            buildWavePath(topPts, tb, 0, 0) +
            ' C' + (rx - 1.8).toFixed(1) + ' ' + (tb - 1.0).toFixed(1) + ', ' +
            (rx + 1.0).toFixed(1) + ' ' + (tb + 4.8).toFixed(1) + ', ' +
            (rx - 2.6).toFixed(1) + ' ' + (tb + 7.6).toFixed(1) +
            ' C' + (rx - 5.2).toFixed(1) + ' ' + (tb + 9.2).toFixed(1) + ', ' +
            (rx - 8.2).toFixed(1) + ' ' + (tb + 4.2).toFixed(1) + ', ' +
            botPts[0][0].toFixed(1) + ' ' + (tb + botPts[0][1]).toFixed(1) +
            buildWavePath(botPts, tb, 0, 0) +
            ' C' + (lx + 8.6).toFixed(1) + ' ' + (tb + 6.2).toFixed(1) + ', ' +
            (lx + 6.4).toFixed(1) + ' ' + (tb + 12.2).toFixed(1) + ', ' +
            (lx + 3.2).toFixed(1) + ' ' + (tb + 10.6).toFixed(1) + ' Z';

        var clipId = prefix + '-clip';
        var clipPath = makeEl('clipPath', { id: clipId });
        clipPath.appendChild(makeEl('path', { d: d }));
        svg.querySelector('defs').appendChild(clipPath);

        svg.appendChild(makeEl('path', { d: d, fill: 'url(#' + prefix + '-lip)' }));

        var inner = makeEl('g', { 'clip-path': 'url(#' + clipId + ')' });

        var midD = 'M' + (lx - 2) + ' ' + (tb + 6.0) +
            ' L' + (lx - 2) + ' ' + (tb - 14) +
            ' L' + (rx + 2) + ' ' + (tb - 14) +
            ' L' + (rx + 2) + ' ' + (tb + 4.4) +
            ' L' + botPts[0][0].toFixed(1) + ' ' + (tb + botPts[0][1] - 3.4).toFixed(1) +
            buildWavePath(botPts, tb, -3.4, 0) +
            ' L' + (lx - 2) + ' ' + (tb + 6.0) + ' Z';
        inner.appendChild(makeEl('path', { d: midD, fill: 'url(#' + prefix + '-mid)' }));

        var topD = 'M' + (lx + 2) + ' ' + (tb + 1.0) +
            ' L' + (lx + 2) + ' ' + (tb - 14) +
            ' L' + (rx - 2) + ' ' + (tb - 14) +
            ' L' + (rx - 2) + ' ' + (tb + 0.6) +
            ' C' + (w * 0.72).toFixed(1) + ' ' + (tb - 3.2).toFixed(1) + ', ' +
            (w * 0.48).toFixed(1) + ' ' + (tb - 1.2).toFixed(1) + ', ' +
            (w * 0.25).toFixed(1) + ' ' + (tb - 3.0).toFixed(1) +
            ' C' + (lx + 14) + ' ' + (tb - 0.8) + ', ' + (lx + 6) + ' ' + (tb + 0.6) + ', ' +
            (lx + 2) + ' ' + (tb + 1.0) + ' Z';
        inner.appendChild(makeEl('path', { d: topD, fill: 'url(#' + prefix + '-top)' }));

        svg.appendChild(inner);
        svg.appendChild(makeEl('path', {
            d: d,
            fill: 'none',
            stroke: 'rgba(116, 206, 244, 0.56)',
            'stroke-width': '0.9',
            'stroke-linejoin': 'round'
        }));

        return svg;
    }

    function createCardSnowSvg(plan, cardW, isMobile) {
        var overhang = isMobile ? 5 : 6;
        var w = Math.max(260, Math.round(cardW) + overhang * 2);

        // Distinct organic corner silhouettes with wide, round marshmallow curves (NO sharp pinches!):
        //   start:   single soft left drape + short tucked right curl
        //   premium: double rounded left cascade + plump single right curl
        //   vip:     long smooth single left sweep + double rounded right drape
        var variant = {
            start: {
                h: isMobile ? 62 : 68,
                tb: isMobile ? 18 : 20,
                left: { mode: 'single', outer: isMobile ? 27 : 32, elbowX: 14, width: 12 },
                right: { mode: 'short', outer: isMobile ? 12 : 14 },
                top: [
                    [0.09, -3.5], [0.29, -11.5], [0.56, -6.8], [0.79, -5.6], [0.91, -2.6]
                ],
                bot: [
                    [0.86, 3.6], [0.68, 5.4], [0.46, 3.0], [0.26, 5.6], [0.13, 4.4]
                ]
            },
            premium: {
                h: isMobile ? 70 : 76,
                tb: isMobile ? 20 : 23,
                left: { mode: 'double', outer: isMobile ? 35 : 41, inner: isMobile ? 16 : 19 },
                right: { mode: 'single', outer: isMobile ? 23 : 27, elbowX: 13, width: 11 },
                top: [
                    [0.09, -4.5], [0.26, -13.2], [0.45, -15.4], [0.64, -6.2], [0.80, -2.4], [0.92, -3.4]
                ],
                bot: [
                    [0.85, 4.2], [0.69, 2.8], [0.53, 6.4], [0.35, 3.4], [0.19, 5.8]
                ]
            },
            vip: {
                h: isMobile ? 78 : 84,
                tb: isMobile ? 23 : 27,
                left: { mode: 'single', outer: isMobile ? 43 : 49, elbowX: 16, width: 13 },
                right: { mode: 'double', outer: isMobile ? 33 : 39, inner: isMobile ? 17 : 20 },
                top: [
                    [0.09, -5.4], [0.24, -14.2], [0.40, -11.0], [0.56, -18.2], [0.71, -4.0], [0.86, -3.2], [0.93, -4.8]
                ],
                bot: [
                    [0.81, 6.2], [0.63, 3.4], [0.45, 7.0], [0.27, 3.6], [0.14, 5.4]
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

        var tb = variant.tb;
        var lx = 2.5;
        var rx = w - 2.5;

        var topPts = variant.top.map(function (pt) { return [w * pt[0], pt[1]]; });
        var botPts = variant.bot.map(function (pt) { return [w * pt[0], pt[1]]; });
        var lStart = topPts[0];
        var rEnd = topPts[topPts.length - 1];
        var bFirst = botPts[0];
        var bLast = botPts[botPts.length - 1];

        var lc = variant.left;
        var rc = variant.right;

        // Build left-side upward edge from bottom tip -> top-left shoulder
        var leftUp =
            'M' + (lx + 5.8).toFixed(1) + ' ' + (tb + lc.outer).toFixed(1) +
            ' C' + (lx + 0.6).toFixed(1) + ' ' + (tb + lc.outer - 0.5).toFixed(1) + ', ' +
            (lx - 0.8).toFixed(1) + ' ' + (tb + lc.outer * 0.52).toFixed(1) + ', ' +
            (lx + 0.8).toFixed(1) + ' ' + (tb + 7).toFixed(1) +
            ' C' + (lx + 2.4).toFixed(1) + ' ' + (tb - 3.5).toFixed(1) + ', ' +
            (lStart[0] - 10).toFixed(1) + ' ' + (tb + lStart[1] - 0.6).toFixed(1) + ', ' +
            lStart[0].toFixed(1) + ' ' + (tb + lStart[1]).toFixed(1);

        // Build right-side downward edge from top-right shoulder -> bottom tip
        var rightDown =
            ' C' + (rEnd[0] + 10).toFixed(1) + ' ' + (tb + rEnd[1] - 0.6).toFixed(1) + ', ' +
            (rx - 2.0).toFixed(1) + ' ' + (tb - 2.0).toFixed(1) + ', ' +
            (rx - 0.4).toFixed(1) + ' ' + (tb + 8).toFixed(1) +
            ' C' + (rx + 1.2).toFixed(1) + ' ' + (tb + rc.outer * 0.55).toFixed(1) + ', ' +
            (rx - 0.4).toFixed(1) + ' ' + (tb + rc.outer).toFixed(1) + ', ' +
            (rx - 5.4).toFixed(1) + ' ' + (tb + rc.outer).toFixed(1);

        // Build right-side return curve (bottom tip -> bFirst) — fully rounded, zero pinches!
        var rightReturn = '';
        if (rc.mode === 'short') {
            rightReturn =
                ' C' + (rx - 10.6).toFixed(1) + ' ' + (tb + rc.outer).toFixed(1) + ', ' +
                (rx - 14.5).toFixed(1) + ' ' + (tb + 5.2).toFixed(1) + ', ' +
                bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1]).toFixed(1);
        } else if (rc.mode === 'single') {
            rightReturn =
                ' C' + (rx - 11.4).toFixed(1) + ' ' + (tb + rc.outer).toFixed(1) + ', ' +
                (rx - rc.width).toFixed(1) + ' ' + (tb + 13).toFixed(1) + ', ' +
                (rx - rc.elbowX - 4).toFixed(1) + ' ' + (tb + 7.2).toFixed(1) +
                ' C' + (rx - rc.elbowX - 9).toFixed(1) + ' ' + (tb + 2.8).toFixed(1) + ', ' +
                (bFirst[0] + 12).toFixed(1) + ' ' + (tb + bFirst[1] - 0.5).toFixed(1) + ', ' +
                bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1]).toFixed(1);
        } else {
            // Smooth double rounded wave (wide U-valley, no sharp V!)
            rightReturn =
                ' C' + (rx - 11.6).toFixed(1) + ' ' + (tb + rc.outer).toFixed(1) + ', ' +
                (rx - 10.8).toFixed(1) + ' ' + (tb + 14).toFixed(1) + ', ' +
                (rx - 15.8).toFixed(1) + ' ' + (tb + 11.0).toFixed(1) +
                ' C' + (rx - 19.6).toFixed(1) + ' ' + (tb + 9.2).toFixed(1) + ', ' +
                (rx - 20.6).toFixed(1) + ' ' + (tb + rc.inner).toFixed(1) + ', ' +
                (rx - 26.8).toFixed(1) + ' ' + (tb + rc.inner).toFixed(1) +
                ' C' + (rx - 33.4).toFixed(1) + ' ' + (tb + rc.inner).toFixed(1) + ', ' +
                (bFirst[0] + 12).toFixed(1) + ' ' + (tb + bFirst[1] - 0.2).toFixed(1) + ', ' +
                bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1]).toFixed(1);
        }

        // Build left-side return curve (bLast -> bottom tip) — fully rounded, zero pinches!
        var leftReturn = '';
        if (lc.mode === 'single') {
            leftReturn =
                ' C' + (bLast[0] - 12).toFixed(1) + ' ' + (tb + bLast[1] - 0.6).toFixed(1) + ', ' +
                (lx + lc.elbowX + 10).toFixed(1) + ' ' + (tb + 3.2).toFixed(1) + ', ' +
                (lx + lc.elbowX + 4).toFixed(1) + ' ' + (tb + 8.6).toFixed(1) +
                ' C' + (lx + lc.width + 0.5).toFixed(1) + ' ' + (tb + 14.5).toFixed(1) + ', ' +
                (lx + 11.8).toFixed(1) + ' ' + (tb + lc.outer).toFixed(1) + ', ' +
                (lx + 5.8).toFixed(1) + ' ' + (tb + lc.outer).toFixed(1) + ' Z';
        } else {
            // Smooth double rounded cascade (wide gentle U-valley!)
            leftReturn =
                ' C' + (bLast[0] - 12).toFixed(1) + ' ' + (tb + bLast[1] - 0.4).toFixed(1) + ', ' +
                (lx + 34.0).toFixed(1) + ' ' + (tb + lc.inner).toFixed(1) + ', ' +
                (lx + 27.6).toFixed(1) + ' ' + (tb + lc.inner).toFixed(1) +
                ' C' + (lx + 21.0).toFixed(1) + ' ' + (tb + lc.inner).toFixed(1) + ', ' +
                (lx + 20.4).toFixed(1) + ' ' + (tb + 9.2).toFixed(1) + ', ' +
                (lx + 16.4).toFixed(1) + ' ' + (tb + 11.0).toFixed(1) +
                ' C' + (lx + 11.6).toFixed(1) + ' ' + (tb + 13.8).toFixed(1) + ', ' +
                (lx + 12.2).toFixed(1) + ' ' + (tb + lc.outer).toFixed(1) + ', ' +
                (lx + 5.8).toFixed(1) + ' ' + (tb + lc.outer).toFixed(1) + ' Z';
        }

        var d = leftUp + buildWavePath(topPts, tb, 0, 0) + rightDown + rightReturn + buildWavePath(botPts, tb, 0, 0) + leftReturn;

        var clipId = prefix + '-clip';
        var clipPath = makeEl('clipPath', { id: clipId });
        clipPath.appendChild(makeEl('path', { d: d }));
        svg.querySelector('defs').appendChild(clipPath);

        // Layer 1: saturated ice-blue shadow lip
        svg.appendChild(makeEl('path', { d: d, fill: 'url(#' + prefix + '-lip)' }));

        var inner = makeEl('g', { 'clip-path': 'url(#' + clipId + ')' });

        // Layer 2: main pale-frost body shifted gently up from the entire bottom edge
        var midLeft = lc.mode === 'double'
            ? ' C' + (bLast[0] - 10).toFixed(1) + ' ' + (tb + bLast[1] - 4.2).toFixed(1) + ', ' +
              (lx + 32).toFixed(1) + ' ' + (tb + lc.inner - 4.4).toFixed(1) + ', ' +
              (lx + 24).toFixed(1) + ' ' + (tb + lc.inner - 4.8).toFixed(1) +
              ' C' + (lx + 15).toFixed(1) + ' ' + (tb + 5.8).toFixed(1) + ', ' +
              (lx + 10).toFixed(1) + ' ' + (tb + lc.outer - 7.5).toFixed(1) + ', ' +
              (lx - 4) + ' ' + (tb + lc.outer - 6.0).toFixed(1)
            : ' C' + (bLast[0] - 10).toFixed(1) + ' ' + (tb + bLast[1] - 4.4).toFixed(1) + ', ' +
              (lx + 20).toFixed(1) + ' ' + (tb + 1.8).toFixed(1) + ', ' +
              (lx + 12).toFixed(1) + ' ' + (tb + 6.5).toFixed(1) +
              ' C' + (lx + 8).toFixed(1) + ' ' + (tb + lc.outer - 9).toFixed(1) + ', ' +
              (lx + 2).toFixed(1) + ' ' + (tb + lc.outer - 6).toFixed(1) + ', ' +
              (lx - 4) + ' ' + (tb + lc.outer - 6).toFixed(1);

        var midRight = rc.mode === 'short'
            ? ' L' + (rx + 4) + ' ' + (tb + rc.outer - 5.2).toFixed(1) +
              ' C' + (rx - 10).toFixed(1) + ' ' + (tb + 2.0).toFixed(1) + ', ' +
              (bFirst[0] + 10).toFixed(1) + ' ' + (tb + bFirst[1] - 4.0).toFixed(1) + ', ' +
              bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1)
            : rc.mode === 'single'
                ? ' L' + (rx + 4) + ' ' + (tb + rc.outer - 6.0).toFixed(1) +
                  ' C' + (rx - 8).toFixed(1) + ' ' + (tb + rc.outer - 8).toFixed(1) + ', ' +
                  (rx - 12).toFixed(1) + ' ' + (tb + 5.5).toFixed(1) + ', ' +
                  (rx - 20).toFixed(1) + ' ' + (tb + 1.8).toFixed(1) +
                  ' C' + (bFirst[0] + 10).toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1) + ', ' +
                  (bFirst[0] + 4).toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1) + ', ' +
                  bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1)
                : ' L' + (rx + 4) + ' ' + (tb + rc.outer - 6.0).toFixed(1) +
                  ' C' + (rx - 8).toFixed(1) + ' ' + (tb + rc.outer - 8).toFixed(1) + ', ' +
                  (rx - 13).toFixed(1) + ' ' + (tb + 6.0).toFixed(1) + ', ' +
                  (rx - 22).toFixed(1) + ' ' + (tb + rc.inner - 4.8).toFixed(1) +
                  ' C' + (rx - 30).toFixed(1) + ' ' + (tb + rc.inner - 4.4).toFixed(1) + ', ' +
                  (bFirst[0] + 10).toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1) + ', ' +
                  bFirst[0].toFixed(1) + ' ' + (tb + bFirst[1] - 4.2).toFixed(1);

        var midD =
            'M' + (lx - 4) + ' ' + (tb + lc.outer - 6.8).toFixed(1) +
            ' L' + (lx - 4) + ' ' + (tb - 30) +
            ' L' + (rx + 4) + ' ' + (tb - 30) +
            midRight +
            buildWavePath(botPts, tb, -5.6, 0) +
            midLeft + ' Z';
        inner.appendChild(makeEl('path', { d: midD, fill: 'url(#' + prefix + '-mid)' }));

        // Layer 3: bright pure-white top pillow sweep
        var topD =
            'M' + (lx - 4) + ' ' + (tb + 8).toFixed(1) +
            ' L' + (lx - 4) + ' ' + (tb - 30) +
            ' L' + (rx + 4) + ' ' + (tb - 30) +
            ' L' + (rx + 4) + ' ' + (tb + 6).toFixed(1) +
            ' C' + (rx - 14) + ' ' + (tb - 1.2).toFixed(1) + ', ' +
            (w * 0.72).toFixed(1) + ' ' + (tb - 3.6).toFixed(1) + ', ' +
            (w * 0.56).toFixed(1) + ' ' + (tb - 1.4).toFixed(1) +
            ' C' + (w * 0.40).toFixed(1) + ' ' + (tb - 4.2).toFixed(1) + ', ' +
            (w * 0.22).toFixed(1) + ' ' + (tb - 2.2).toFixed(1) + ', ' +
            (lx - 4) + ' ' + (tb + 8).toFixed(1) + ' Z';
        inner.appendChild(makeEl('path', { d: topD, fill: 'url(#' + prefix + '-top)' }));

        // Soft glossy highlight curve along outer left drape + right drape
        inner.appendChild(makeEl('path', {
            d: 'M' + (lx + 3.4).toFixed(1) + ' ' + (tb + lc.outer * 0.56).toFixed(1) +
                ' C' + (lx + 2.0).toFixed(1) + ' ' + (tb + 10).toFixed(1) + ', ' +
                (lx + 3.0).toFixed(1) + ' ' + (tb + 0.5).toFixed(1) + ', ' +
                (lx + 18).toFixed(1) + ' ' + (tb - 3.6).toFixed(1),
            fill: 'none',
            stroke: 'rgba(255, 255, 255, 0.94)',
            'stroke-width': '2.1',
            'stroke-linecap': 'round'
        }));
        inner.appendChild(makeEl('path', {
            d: 'M' + (rx - 16).toFixed(1) + ' ' + (tb - 2.2).toFixed(1) +
                ' C' + (rx - 5.2).toFixed(1) + ' ' + (tb - 0.8).toFixed(1) + ', ' +
                (rx - 2.8).toFixed(1) + ' ' + (tb + 4.8).toFixed(1) + ', ' +
                (rx - 3.0).toFixed(1) + ' ' + (tb + Math.min(rc.outer * 0.52, 16)).toFixed(1),
            fill: 'none',
            stroke: 'rgba(255, 255, 255, 0.72)',
            'stroke-width': '1.6',
            'stroke-linecap': 'round'
        }));

        svg.appendChild(inner);

        svg.appendChild(makeEl('path', {
            d: d,
            fill: 'none',
            stroke: 'rgba(116, 206, 244, 0.58)',
            'stroke-width': '1.0',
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
