/* Falling petals and the confetti burst.
   Adapted from "Royal Indian Wedding Invitation" by yashGit06 (MIT, see ../LICENSE-original.txt). */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fit(c) { c.width = window.innerWidth; c.height = window.innerHeight; }

  window.KKPetals = function () {
    var canvas = document.getElementById('petals-canvas'), btn = document.getElementById('petals-toggle-btn');
    if (!canvas) return;
    if (reduce) { canvas.style.display = 'none'; if (btn) btn.style.display = 'none'; return; }
    var ctx = canvas.getContext('2d');
    fit(canvas);
    window.addEventListener('resize', function () { fit(canvas); });
    var colors = ['rgba(251,229,224,.8)', 'rgba(243,158,153,.65)', 'rgba(255,252,247,.85)', 'rgba(214,185,217,.6)', 'rgba(181,168,139,.45)', 'rgba(255,179,0,.45)'];
    var petals = [];
    for (var i = 0; i < 24; i++) petals.push({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height, size: Math.random() * 8 + 8,
      vy: Math.random() * 0.8 + 0.4, vx: Math.random() * 0.5 - 0.25, rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02, color: colors[i % colors.length], sway: Math.random() * Math.PI * 2, vs: Math.random() * 0.015 + 0.005
    });
    var paused = false;
    function draw() {
      if (paused) return;
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      petals.forEach(function (p) {
        p.y += p.vy; p.sway += p.vs; p.x += Math.sin(p.sway) * 0.6 + p.vx; p.rot += p.vr;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(p.size / 2, -p.size / 2, p.size, p.size / 3, 0, p.size * 1.3);
        ctx.bezierCurveTo(-p.size, p.size / 3, -p.size / 2, -p.size / 2, 0, 0);
        ctx.fill(); ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();
    if (btn) btn.addEventListener('click', function () {
      paused = !paused;
      btn.lastChild.textContent = paused ? 'ફૂલ વરસાવો' : 'ફૂલ રોકો';
      if (!paused) draw(); else ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  };

  window.KKConfetti = function () {
    var canvas = document.getElementById('confetti-canvas'), btn = document.getElementById('confetti-btn');
    if (!canvas || !btn) return;
    var ctx = canvas.getContext('2d');
    fit(canvas);
    window.addEventListener('resize', function () { fit(canvas); });
    var colors = ['#2273B3', '#658FCB', '#B5A88B', '#DFCFA8', '#F39E99', '#D6B9D9', '#FBE5E0', '#FFB300'];
    var parts = [], running = false;
    function burst() {
      var w = canvas.width, h = canvas.height, o = [w * 0.2, w * 0.5, w * 0.8];
      for (var i = 0; i < 140; i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.4, v = Math.random() * 18 + 14;
        parts.push({ x: o[i % 3], y: h + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: Math.random() * 8 + 6, color: colors[i % colors.length],
          rot: Math.random() * 360, vr: (Math.random() - 0.5) * 12, tilt: Math.random() * 10 - 5, vt: Math.random() * 0.12 + 0.05, op: 1, round: Math.random() < 0.4 });
      }
      if (!running) { running = true; step(); }
    }
    function step() {
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        p.vx *= 0.982; p.vy = p.vy * 0.982 + 0.42; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.tilt += p.vt;
        if (p.y > h * 0.7) p.op -= 0.015;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180); ctx.scale(Math.cos(p.tilt), 1);
        ctx.globalAlpha = Math.max(0, p.op); ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      parts = parts.filter(function (p) { return p.y < h + 40 && p.op > 0; });
      if (parts.length) requestAnimationFrame(step); else { ctx.clearRect(0, 0, w, h); running = false; }
    }
    btn.addEventListener('click', burst);
    window.KKConfetti.burst = burst;
  };
})();
