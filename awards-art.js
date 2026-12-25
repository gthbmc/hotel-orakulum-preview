// The same canvas is displayed, downloaded and shared. No name or artwork leaves
// the browser when a preview is rendered.
window.HotelArt = (() => {
  'use strict';
  const sans = 'Jost, system-ui, sans-serif', serif = 'Georgia, "Times New Roman", serif';
  const cream = '#fff6e8', gold = '#ebd19d';
  const roman = ['I', 'II', 'III', 'IV', 'V'];
  const W = 1200, paper = 297 / 210;
  const fonts = document.fonts && Promise.all([
    document.fonts.load('400 47px Limelight', 'Hotel Orákulum'),
    document.fonts.load('400 44px Jost', 'Abc ŽŤ'),
    document.fonts.load('500 24px Jost', 'Abc ŽŤ')
  ]).catch(() => {}); // System faces are sufficient if a local font is unavailable.

  function face(c, size, family, weight, tracking) {
    c.font = weight + ' ' + size + 'px ' + family;
    if ('letterSpacing' in c) c.letterSpacing = (tracking * size) + 'px';
  }

  // Balance short headings. Reduce type for long translations and wrap even an
  // unbroken name without dropping any of its characters.
  function fit(c, text, width, maxSize, maxLines, family = sans, weight = 400, tracking = 0) {
    const words = text.trim().split(/\s+/u);
    const measure = t => c.measureText(t).width;
    function wrap(limit) {
      const result = [];
      let row = '';
      for (const word of words) {
        const next = row ? row + ' ' + word : word;
        if (row && measure(next) > limit) {
          result.push(row);
          row = word;
        } else row = next;
      }
      result.push(row);
      return result;
    }
    let size = maxSize, lines;
    for (; size > 16; size--) {
      face(c, size, family, weight, tracking);
      lines = wrap(width);
      if (lines.length <= maxLines && lines.every(t => measure(t) <= width)) break;
    }
    if (size === 16 || (maxLines > 1 && size < maxSize * .45 && words.length === 1)) {
      // For a single, unusually long string, use the second line as well.
      const letters = Array.from(text.normalize('NFC'));
      lines = maxLines > 1 ? [letters.slice(0, Math.ceil(letters.length / 2)).join(''),
        letters.slice(Math.ceil(letters.length / 2)).join('')] : [text];
      size = maxSize;
      while (size > 16) {
        face(c, size, family, weight, tracking);
        if (lines.every(t => measure(t) <= width)) break;
        size--;
      }
    } else if (lines.length > 1) {
      let lo = 0, hi = width;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2, rows = wrap(mid);
        if (rows.length <= lines.length) { hi = mid; lines = rows; }
        else lo = mid;
      }
    }
    return {
      height: size * (1 + 1.22 * (lines.length - 1)),
      paint(x, top, color, align = 'left') {
        face(c, size, family, weight, tracking);
        c.textAlign = align;
        c.fillStyle = color;
        lines.forEach((s, i) => c.fillText(s, x, top + size * (.81 + 1.22 * i), width));
      }
    };
  }

  function logo(c, x, y, color, size) {
    face(c, size, 'Limelight, Georgia, serif', 400, 0);
    c.textAlign = 'left';
    c.fillStyle = color;
    c.fillText('Hotel', x, y + size * .8);
    c.fillText('Orákulum', x, y + size * 1.85);
  }

  // Reuse the game's Elemír vector primitives directly. This keeps fine lines
  // sharp in the PDF and avoids any SVG image decode or external requests.
  function attendant(c, { character, color, kind }, x, bottom, width) {
    if (!character) return;
    const figure = new DOMParser().parseFromString(
      '<svg xmlns="http://www.w3.org/2000/svg">' + character + '</svg>', 'image/svg+xml'
    ).documentElement.firstElementChild;
    const promo = kind === 'game';
    const scale = width / (promo ? 177 : 164);
    c.save();
    c.translate(x, bottom);
    c.scale(scale, scale);
    c.beginPath();
    c.rect(0, -184, promo ? 177 : 164, 184);
    c.clip();
    c.translate(promo ? 12 : 9, promo ? -192 : -197);
    function paint(node, key) {
      const at = k => node.getAttribute(k);
      if (node.localName === 'g') {
        // The only nested group is the prop on the serving tray.
        c.save();
        c.translate(32, promo ? 137 : 136);
        if (!promo) c.scale(1.11, 1.11);
        for (const p of node.children) paint(p, true);
        c.restore();
        return;
      }
      let path;
      if (node.localName === 'path') path = new Path2D(at('d'));
      else {
        path = new Path2D();
        path.ellipse(+at('cx'), +at('cy'), +(at('r') || at('rx')), +(at('r') || at('ry')), 0, 0, 2 * Math.PI);
      }
      if (at('fill') !== 'none') {
        c.fillStyle = kind === 'cert' && node.localName === 'ellipse'
          ? (at('cy') === '136' ? '#eee4d3' : '#a69680') : at('fill') || '#000';
        c.fill(path);
      }
      if (at('stroke')) {
        c.strokeStyle = key && !promo ? color : at('stroke');
        c.lineWidth = +at('stroke-width') || 1;
        c.lineCap = at('stroke-linecap') || 'butt';
        c.stroke(path);
      }
    }
    if (figure) for (const shape of figure.children) paint(shape, false);
    c.restore();
  }

  function heading(c, o) {
    const cert = o.kind === 'cert', margin = cert ? 80 : 72, top = cert ? 62 : 58;
    logo(c, margin, top, cream, 47);
    if (o.demo) fit(c, o.ui.demo.toLocaleUpperCase(o.lang), 360, 24, 1, sans, 500, .1)
      .paint(600, top + 8, gold, 'center');
    fit(c, roman[o.stage - 1] + ' / V', 180, 32, 1, serif, 400, .065)
      .paint(W - margin, top + 5, gold, 'right');
    return fit(c, o.ui.cert.toLocaleUpperCase(o.lang), cert ? 1000 : 930, 23, 1, sans, 500, .155);
  }

  function certificate(c, o, h) {
    // The top edge of the paper echoes the arch of a hotel window.
    const sky = c.createLinearGradient(0, 0, 0, 325);
    sky.addColorStop(0, '#0b3d46');
    sky.addColorStop(.52, '#105457');
    sky.addColorStop(1, '#3c8884');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, h);
    const paper = c.createLinearGradient(0, 196, 0, 350);
    paper.addColorStop(0, '#eff6f1');
    paper.addColorStop(1, '#fffefa');
    c.fillStyle = paper;
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, 322);
    c.bezierCurveTo(266, 146, 934, 146, W, 322);
    c.lineTo(W, h);
    c.fill();
    c.strokeStyle = '#e2c289';
    c.lineWidth = 1.7;
    c.stroke(new Path2D('M0 306C266 135 934 135 1200 306'));

    c.strokeStyle = '#c9a76e';
    c.lineWidth = 1.5;
    c.strokeRect(26, 26, W - 52, h - 52);
    const caption = heading(c, o);
    const name = o.name || '··················';
    let who = fit(c, name, 1000, 88, 2, serif, 400, -.025);
    if (who.height > 76 * 2.22) who = fit(c, name, 1000, 76, 2, serif, 400, -.025);
    const title = fit(c, o.title, 890, 44, 2, sans, 450);
    // Keep multi-line names and course titles on the light part of the page.
    const spacing = Math.min(108, 360 - caption.height - who.height - title.height);
    const start = 455 - (caption.height + spacing + who.height + title.height) / 2;
    caption.paint(600, start, '#805727', 'center');
    const y = start + caption.height + spacing * .43;
    who.paint(600, y, '#0b4046', 'center');
    c.save();
    c.translate(600, y + who.height + spacing * .27);
    c.lineWidth = 1.8;
    c.strokeStyle = '#b29054';
    c.stroke(new Path2D('M-80 4H-35V0H-19V-4H19V0H35V4H80'));
    c.restore();
    title.paint(600, y + who.height + spacing * .57, '#10494c', 'center');
    fit(c, o.ui.date + ' · ' + o.date, 815, 26, 1).paint(80, h - 105, '#465f60');
    attendant(c, o, 954, h - 27, 164);
  }

  function card(c, o, h) {
    c.fillStyle = '#0b3f4a';
    c.fillRect(0, 0, W, h);
    const caption = heading(c, o);
    const course = fit(c, o.title, 966, 68, 2, serif, 400, -.022);
    const signature = o.name && fit(c, o.name, 805, 41, 2, sans, 450);
    const height = caption.height + 26 + course.height + (signature ? 23 + signature.height : 0);
    const y = 327 - height / 2;
    caption.paint(72, y, '#edd099');
    course.paint(72, y + caption.height + 26, cream);
    if (signature) signature.paint(72, y + height - signature.height, '#f6e5c4');
    c.fillStyle = '#e0c58f80';
    c.fillRect(72, 507, 792, 1.5);
    fit(c, o.date, 377, 26, 1).paint(72, 542, '#e3e5df');
    fit(c, o.brand, 390, 26, 1).paint(864, 542, '#e3e5df', 'right');
    attendant(c, o, 945, h, 196);
  }

  function skyline(c) {
    const sky = c.createLinearGradient(0, 0, W, 630);
    sky.addColorStop(.23, '#0b3d4c');
    sky.addColorStop(1, '#16717b');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, 630);
    c.save();
    c.translate(624, 0);
    c.scale(576 / 330, 576 / 330);
    function arc(r, start = 0, end = Math.PI * 2) {
      c.beginPath();
      c.arc(205, 141, r, start, end);
    }
    arc(113);
    c.fillStyle = '#ffe8b5';
    c.fill();
    c.strokeStyle = '#fff5b776';
    arc(122);
    c.stroke();
    c.strokeStyle = '#ffedb43d';
    c.lineWidth = .6;
    for (let i = 0; i < 13; i++) {
      arc(136 + i * 2.7, 3.62, 5.25);
      c.stroke();
    }
    function tower(x, y, width, rows, cols) {
      c.save();
      c.translate(x, y);
      c.fillStyle = '#bd503d';
      c.fillRect(0, -8, width, 12);
      c.fillRect(width * .12, -15, width * .76, 9);
      c.fillRect(width * .28, -22, width * .44, 9);
      c.fillStyle = '#ffe18a';
      c.fillRect(width * .3, -24, width * .4, 2);
      for (let b = 0; b < rows; b++) {
        c.fillStyle = b % 2 ? '#ef7956' : '#f38760';
        c.fillRect(0, b * 25, width, 25);
        for (let a = 0; a < cols; a++) {
          const X = 5 + (a + .5) * ((width - 10) / cols), Y = 11 + b * 25;
          c.fillStyle = (a + 3 * b) % 5 === 0 || (a + 2 * b) % 11 === 0
            ? '#64283a' : (a + b) % 2 ? '#ffdb79' : '#fff2bf';
          c.beginPath();
          c.arc(X, Y, 4.7, Math.PI, 0);
          c.lineTo(X + 4.7, Y + 9);
          c.lineTo(X - 4.7, Y + 9);
          c.fill();
        }
      }
      c.restore();
    }
    tower(20, 179, 150, 9, 9);
    tower(248, 105, 130, 12, 8);
    c.fillStyle = '#ffe4a0';
    const star = new Path2D('M0 -1.6 Q.09 -.08 1 0 Q.09 .11 0 1.6 Q-.09 .11 -1 0 Q-.09 -.08 0 -1.6');
    for (const [x, y, r] of [[43, 51, 4], [135, 32, 3], [244, 33, 2], [40, 188, 3]]) {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      c.fill(star);
      c.restore();
    }
    c.restore();
  }

  function game(c, o, h) {
    skyline(c);
    attendant(c, o, 728, h + 13, 466);
    logo(c, 67, 68, cream, 100);
    const question = fit(c, o.ui.teaser, 570, 45, 3, sans, 450);
    const course = fit(c, o.ui.course, 559, 30, 1);
    question.paint(67, 367 - question.height / 2, cream);
    course.paint(67, 467, '#f4e3bf');
    fit(c, o.brand, 555, 25, 1, sans, 400, .02).paint(67, 541, '#ead9af');
  }

  const latest = new WeakMap();
  async function draw(canvas, options) {
    latest.set(canvas, options);
    await fonts;
    if (latest.get(canvas) !== options) return;
    latest.delete(canvas);
    const cert = options.kind === 'cert';
    const height = cert ? W / paper : 630, scale = cert ? 2 : 1.5;
    canvas.width = W * scale;
    canvas.height = Math.round(height * scale);
    const c = canvas.getContext('2d', { alpha: false });
    c.scale(scale, canvas.height / height);
    if (cert) certificate(c, options, height);
    else if (options.kind === 'card') card(c, options, height);
    else game(c, options, height);
  }

  // One A4 page with a full-bleed JPEG. The page uses the browser's actual
  // typography, including fallback scripts and accented names, also offline.
  function pdf(image, width, height) {
    const chunks = [], offsets = [0];
    let length = 0;
    function write(part) {
      chunks.push(part);
      length += typeof part === 'string' ? part.length : part.size; // All syntax is ASCII.
    }
    function object(id, content, stream) {
      offsets[id] = length;
      write(id + ' 0 obj\n<< ' + content + ' >>\n');
      if (stream) {
        write('stream\n');
        write(stream);
        write('\nendstream\n');
      }
      write('endobj\n');
    }
    write('%PDF-1.4\n');
    object(1, '/Type /Catalog /Pages 2 0 R');
    object(2, '/Type /Pages /Kids [3 0 R] /Count 1');
    object(3, '/Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] ' +
      '/Resources << /XObject << /Art 5 0 R >> >> /Contents 4 0 R');
    const paint = 'q 841.89 0 0 595.28 0 0 cm /Art Do Q';
    object(4, '/Length ' + paint.length, paint);
    object(5, '/Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 ' +
      '/Width ' + width + ' /Height ' + height + ' /Filter /DCTDecode /Length ' + image.size, image);
    const start = length;
    write('xref\n0 6\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) write(String(offset).padStart(10, '0') + ' 00000 n \n');
    write('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n');
    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function file(canvas, kind, filename) {
    const cert = kind === 'cert', { width, height } = canvas;
    const image = await new Promise(resolve => canvas.toBlob(resolve, cert ? 'image/jpeg' : 'image/png', .97));
    if (!image || (cert && image.type !== 'image/jpeg')) throw Error('export');
    const blob = cert ? pdf(image, width, height) : image;
    return new File([blob], filename + (cert ? '.pdf' : '.png'), { type: blob.type });
  }

  return { draw, file };
})();
