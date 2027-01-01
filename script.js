/* ============================================================
   原地跑酷 官网脚本
   1) 导航 / 滚动出现 / 卡片聚光
   2) version.json 驱动版本信息、下载链接与更新日志
   3) 原版 / 原地跑酷 一键对比
   4) FAQ 手风琴、备用下载弹窗、图片灯箱、Toast
   5) 首屏 Canvas 互动小游戏（永久不死 · 滑板变窄 · 金币只增）
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------- 1. 导航 ---------------- */
  var nav = $('#nav');
  var navToggle = $('#navToggle');
  var navLinks = $('#navLinks');

  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', navLinks).forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- 2. 滚动出现 ---------------- */
  var reveals = $$('.reveal');
  function revealInView() {
    $$('.reveal:not(.in)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
  window.addEventListener('scroll', revealInView, { passive: true });
  window.addEventListener('resize', revealInView);
  revealInView();

  /* ---------------- 3. 卡片聚光 ---------------- */
  $$('.spotlight').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- 4. Toast ---------------- */
  var toast = $('#toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  /* ---------------- 5. 版本信息（version.json 驱动） ---------------- */
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  }

  function applyVersion(v) {
    if (!v) return;
    var ver = v.version || '';
    var dl = v.downloads || {};

    setText('heroVer', ver);
    setText('heroDate', v.date || '');
    setText('btnSize', v.size || '');
    setText('metaSize', v.size || '');
    setText('metaAndroid', 'Android ' + (v.android || ''));
    setText('verBadge', ver);
    setText('verDate', v.date || '');
    setText('verSize', v.size || '');
    setText('verAndroid', 'Android ' + (v.android || ''));
    setText('verPkg', v.package || '');
    setText('baseGame', v.baseGame || '');
    setText('dlFileName', '原地跑酷_' + ver + '.apk');
    setText('siteVer', v.siteVersion || '');
    document.title = (v.name || '原地跑酷') + ' ' + ver + ' · 官方下载';

    if (dl.primary) {
      ['btnDownload', 'btnDownloadMain', 'navDownload'].forEach(function (id) {
        var a = document.getElementById(id);
        if (a) a.setAttribute('href', dl.primary);
      });
    }
    if (dl.backup) {
      var b = $('.opt[data-link="backup"]');
      if (b) b.setAttribute('href', dl.backup);
    }
    if (dl.repo) {
      var r = $('.opt[data-link="repo"]');
      if (r) r.setAttribute('href', dl.repo);
    }
    var optP = $('.opt[data-link="primary"]');
    if (optP && dl.primary) optP.setAttribute('href', dl.primary);
    $$('.opt .opt-main span').forEach(function (sp) {
      if (sp.textContent.indexOf('.apk') > -1) sp.textContent = '原地跑酷_' + ver + '.apk';
    });

    if (Array.isArray(v.highlights) && v.highlights.length) {
      var hl = $('#highlightList');
      if (hl) {
        hl.innerHTML = '';
        v.highlights.forEach(function (h) {
          var li = document.createElement('li');
          li.textContent = h.label + ' · ' + h.value;
          hl.appendChild(li);
        });
      }
    }

    if (Array.isArray(v.changelog) && v.changelog.length) {
      var list = $('#changelogList');
      if (list) {
        list.innerHTML = '';
        v.changelog.forEach(function (log, idx) {
          var art = document.createElement('article');
          art.className = 'tl-item reveal in';
          var items = (log.items || []).map(function (it) {
            var li = document.createElement('li');
            li.textContent = it;
            return li.outerHTML;
          }).join('');
          art.innerHTML =
            '<div class="tl-dot"></div>' +
            '<div class="tl-card">' +
              '<div class="tl-head"><span class="tl-ver"></span><time></time></div>' +
              '<ul>' + items + '</ul>' +
            '</div>';
          $('.tl-ver', art).textContent = log.version || '';
          $('time', art).textContent = log.date || '';
          list.appendChild(art);
          if (idx !== 0 && 'IntersectionObserver' in window) {
            requestAnimationFrame(function () { art.classList.add('in'); });
          }
        });
      }
    }
  }

  function readFallback() {
    var el = $('#versionFallback');
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  function loadVersion() {
    fetch('version.json?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(applyVersion)
      .catch(function () { applyVersion(readFallback()); });
  }
  loadVersion();

  /* ---------------- 6. 原版 / 原地跑酷 一键对比 ---------------- */
  var cmpSwitch = $('#compareSwitch');
  if (cmpSwitch) {
    cmpSwitch.addEventListener('click', function () {
      var on = cmpSwitch.getAttribute('aria-checked') !== 'false'; // 当前为「原地跑酷」则切到原版
      cmpSwitch.setAttribute('aria-checked', on ? 'false' : 'true');
      document.body.classList.toggle('mode-off', on);
      $$('#compareGrid .compare-row b').forEach(function (b) {
        var next = on ? b.getAttribute('data-off') : b.getAttribute('data-on');
        if (next) b.textContent = next;
      });
      showToast(on ? '已切换到：原版地铁跑酷' : '已切换到：原地跑酷 v9');
    });
  }

  /* ---------------- 7. FAQ ---------------- */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    var a = $('.faq-a', item);
    if (!q || !a) return;
    q.addEventListener('click', function () {
      var open = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('open');
        $('.faq-q', other).setAttribute('aria-expanded', 'false');
        $('.faq-a', other).style.maxHeight = '0px';
      });
      item.classList.toggle('open', !open);
      q.setAttribute('aria-expanded', !open ? 'true' : 'false');
      a.style.maxHeight = !open ? a.scrollHeight + 'px' : '0px';
    });
  });

  /* ---------------- 8. 备用下载弹窗 ---------------- */
  var modal = $('#backupModal');
  var lastFocus = null;
  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var close = $('#btnModalClose');
    if (close) close.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  ['btnBackup', 'btnBackup2'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', openModal);
  });
  if (modal) {
    $('#btnModalClose').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  }

  /* ---------------- 9. 图片灯箱 ---------------- */
  var lightbox = $('#lightbox');
  var lbImg = $('#lightboxImg');
  var lbCap = $('#lightboxCap');
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  $$('.shot').forEach(function (fig) {
    fig.addEventListener('click', function () {
      var img = $('img', fig);
      if (!img || !lightbox) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lbCap.textContent = fig.getAttribute('data-caption') || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
  if (lightbox) {
    $('#lightboxClose').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      closeLightbox();
    }
  });

  /* ---------------- 10. 下载提示 ---------------- */
  $$('a[href*="aka.doubaocdn.com"]').forEach(function (a) {
    a.addEventListener('click', function () {
      showToast('开始下载：原地跑酷安装包');
    });
  });

  /* ============================================================
     11. 首屏 Canvas 互动小游戏
     永久不死（碰撞只出 SAFE 波纹）· 滑板 0.35× 钻车缝 · 金币只增
     ============================================================ */
  var canvas = $('#gameCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var hudScore = $('#hudScore');
  var hudCoins = $('#hudCoins');
  var gameHint = $('#gameHint');
  var phone = $('#heroPhone');

  var W = 0, H = 0, DPR = 1;
  var running = true, visible = true;
  var lastT = 0, elapsed = 0;
  var score = 0, coins = 0;

  var player = { x: 0, y: 0, vy: 0, w: 26, h: 42, onGround: true, jumpLock: false };
  var GRAV = 1900, JUMP_V = -720;
  var groundY = 0;

  var obstacles = [];
  var pickups = [];
  var ripples = [];
  var skylineA = [], skylineB = [];
  var spawnTimer = 0.9, coinTimer = 0.4;
  var iconImg = new Image();
  var iconReady = false;
  iconImg.onload = function () { iconReady = true; };
  iconImg.src = 'assets/icon.png';

  function resize() {
    var r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(r.width);
    H = Math.round(r.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    groundY = H * 0.8;
    player.x = W * 0.24;
    player.w = Math.max(30, W * 0.11);
    player.h = Math.max(46, W * 0.18);
    if (player.y === 0) player.y = groundY;
    buildSkyline();
  }

  function buildSkyline() {
    skylineA = []; skylineB = [];
    var x = 0;
    while (x < W + 80) {
      var bw = 24 + Math.random() * 46;
      var bh = 40 + Math.random() * (H * 0.28);
      skylineA.push({ x: x, w: bw, h: bh, lit: Math.random() });
      x += bw + 4 + Math.random() * 10;
    }
    x = 0;
    while (x < W + 80) {
      var bw2 = 30 + Math.random() * 60;
      var bh2 = 24 + Math.random() * (H * 0.18);
      skylineB.push({ x: x, w: bw2, h: bh2, lit: Math.random() });
      x += bw2 + 8 + Math.random() * 14;
    }
  }

  function jump() {
    if (!running) return;
    if (player.onGround) {
      player.vy = JUMP_V;
      player.onGround = false;
      if (gameHint) gameHint.classList.add('hidden');
    }
  }

  canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); jump(); });
  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space' && !e.repeat) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (isNearViewport()) { e.preventDefault(); jump(); }
    }
  });

  function isNearViewport() {
    var r = canvas.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }

  function spawnObstacle() {
    // 两列并排火车，中间留一条窄缝；滑板 0.35× 直接穿过
    var gap = Math.max(18, W * 0.075);
    var trainW = W * 0.34;
    var trainH = H * 0.27;
    var x = W + 20;
    obstacles.push({ x: x, y: groundY - trainH, w: trainW, h: trainH, type: 'train', hue: 12 });
    obstacles.push({ x: x + trainW + gap, y: groundY - trainH * 0.82, w: trainW, h: trainH * 0.82, type: 'train', hue: 268 });
    spawnTimer = 1.35 + Math.random() * 0.9;
  }

  function spawnCoins() {
    var n = 2 + Math.floor(Math.random() * 3);
    var baseY = groundY - player.h * (1.4 + Math.random() * 1.8);
    var startX = W + 20;
    for (var i = 0; i < n; i++) {
      pickups.push({ x: startX + i * 26, y: baseY - Math.sin(i / (n - 1 || 1) * Math.PI) * 30, r: 7, taken: false });
    }
    coinTimer = 1.1 + Math.random() * 0.9;
  }

  function update(dt) {
    elapsed += dt;
    var speed = Math.min(460, 250 + elapsed * 16);
    score += dt * speed * 0.08;
    if (hudScore) hudScore.textContent = Math.floor(score).toString();
    if (hudCoins) hudCoins.textContent = coins.toString();

    // 玩家物理
    player.vy += GRAV * dt;
    player.y += player.vy * dt;
    if (player.y >= groundY) {
      player.y = groundY;
      player.vy = 0;
      player.onGround = true;
    }

    // 生成
    spawnTimer -= dt;
    if (spawnTimer <= 0) spawnObstacle();
    coinTimer -= dt;
    if (coinTimer <= 0) spawnCoins();

    // 障碍移动 + 碰撞（永远不死，只弹 SAFE 波纹）
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var o = obstacles[i];
      o.x -= speed * dt;
      var pw = player.w * 0.35; // 滑板变窄 0.35×
      var px = player.x - pw / 2;
      var ph = player.h;
      var overlap = px + pw > o.x && px < o.x + o.w && player.y > o.y && player.y - ph < o.y + o.h;
      if (overlap && !o.hit) {
        o.hit = true;
        ripples.push({ x: player.x, y: player.y - ph * 0.5, r: 4, a: 1, text: 'SAFE' });
      }
      if (o.x + o.w < -30) obstacles.splice(i, 1);
    }

    // 金币吸收（只增不减）
    for (var j = pickups.length - 1; j >= 0; j--) {
      var c = pickups[j];
      c.x -= speed * dt;
      var dx = c.x - player.x, dy = c.y - (player.y - player.h * 0.6);
      if (!c.taken && Math.sqrt(dx * dx + dy * dy) < player.w * 1.6) {
        c.taken = true;
        coins += 100; // 买多少加多少的既视感
        ripples.push({ x: c.x, y: c.y, r: 3, a: 1, text: '+100', coin: true });
      }
      if (c.taken || c.x < -20) pickups.splice(j, 1);
    }

    // 波纹
    for (var k = ripples.length - 1; k >= 0; k--) {
      var rp = ripples[k];
      rp.r += dt * 120;
      rp.a -= dt * 1.4;
      if (rp.a <= 0) ripples.splice(k, 1);
    }
  }

  function drawRoundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBg() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#111832');
    g.addColorStop(0.55, '#1a1630');
    g.addColorStop(1, '#0a0d18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 远处光晕
    var halo = ctx.createRadialGradient(W * 0.8, H * 0.18, 0, W * 0.8, H * 0.18, W * 0.9);
    halo.addColorStop(0, 'rgba(255,122,26,.28)');
    halo.addColorStop(0.5, 'rgba(139,108,255,.12)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // 月亮
    ctx.beginPath();
    ctx.arc(W * 0.78, H * 0.16, W * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 200, 130, .85)';
    ctx.fill();

    // 远景天际线 A
    var off = (elapsed * 18) % 1000;
    ctx.fillStyle = 'rgba(12, 16, 34, .85)';
    for (var a = 0; a < skylineA.length; a++) {
      var b = skylineA[a];
      var bx = ((b.x - off) % (W + 120) + W + 120) % (W + 120) - 60;
      ctx.fillRect(bx, groundY - b.h, b.w, b.h);
    }

    // 近景天际线 B
    var off2 = (elapsed * 42) % 1000;
    ctx.fillStyle = 'rgba(6, 9, 20, .92)';
    for (var c = 0; c < skylineB.length; c++) {
      var s = skylineB[c];
      var sx = ((s.x - off2) % (W + 140) + W + 140) % (W + 140) - 70;
      ctx.fillRect(sx, groundY - s.h, s.w, s.h);
      // 亮灯窗
      ctx.fillStyle = 'rgba(255, 176, 32, .55)';
      if (s.lit > 0.45) ctx.fillRect(sx + s.w * 0.3, groundY - s.h + 8, 4, 5);
      ctx.fillStyle = 'rgba(6, 9, 20, .92)';
    }

    // 地面
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.strokeStyle = 'rgba(255, 176, 32, .55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 1);
    ctx.lineTo(W, groundY + 1);
    ctx.stroke();

    // 地面速度线
    var dashOff = (elapsed * 300) % 48;
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 2;
    for (var x = -48; x < W + 48; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x - dashOff, groundY + 14);
      ctx.lineTo(x - dashOff + 22, groundY + 14);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    for (var x2 = -48; x2 < W + 48; x2 += 48) {
      ctx.beginPath();
      ctx.moveTo(x2 - dashOff * 0.6, groundY + 30);
      ctx.lineTo(x2 - dashOff * 0.6 + 16, groundY + 30);
      ctx.stroke();
    }
  }

  function drawTrains() {
    obstacles.forEach(function (o) {
      var top = o.y;
      // 车身
      var grad = ctx.createLinearGradient(o.x, top, o.x, top + o.h);
      if (o.hue > 100) {
        grad.addColorStop(0, '#5b3cff');
        grad.addColorStop(1, '#2a1b6e');
      } else {
        grad.addColorStop(0, '#ff8a2b');
        grad.addColorStop(1, '#a83e0d');
      }
      ctx.save();
      ctx.shadowColor = o.hue > 100 ? 'rgba(91,60,255,.45)' : 'rgba(255,122,26,.45)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = grad;
      drawRoundRect(o.x, top, o.w, o.h, 10);
      ctx.fill();
      ctx.restore();

      // 车窗
      ctx.fillStyle = 'rgba(10, 14, 26, .72)';
      var winW = o.w * 0.24, winH = o.h * 0.28;
      for (var i = 0; i < 2; i++) {
        drawRoundRect(o.x + o.w * 0.12 + i * o.w * 0.42, top + o.h * 0.14, winW, winH, 4);
        ctx.fill();
      }
      // 车灯
      ctx.fillStyle = 'rgba(255, 240, 200, .9)';
      ctx.beginPath();
      ctx.arc(o.x + 4, top + o.h * 0.78, 3, 0, Math.PI * 2);
      ctx.fill();

      // 车顶条纹
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(o.x + 8, top + 6, o.w - 16, 3);
    });
  }

  function drawCoins() {
    pickups.forEach(function (c) {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 200, 60, .9)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      var g = ctx.createLinearGradient(c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r);
      g.addColorStop(0, '#fff3b0');
      g.addColorStop(0.5, '#ffc53d');
      g.addColorStop(1, '#e08a00');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(120, 70, 0, .55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function drawPlayer() {
    var pw = player.w * 0.35; // 滑板变窄 0.35×
    var px = player.x - pw / 2;
    var py = player.y;

    // 滑板
    ctx.save();
    ctx.shadowColor = 'rgba(56, 232, 255, .8)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#38e8ff';
    drawRoundRect(player.x - player.w * 0.55, py + 3, player.w * 1.1, 6, 3);
    ctx.fill();
    ctx.restore();

    // 拖尾速度线
    ctx.strokeStyle = 'rgba(255, 176, 32, .5)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var ly = py - player.h * (0.25 + i * 0.25);
      ctx.beginPath();
      ctx.moveTo(px - 6, ly);
      ctx.lineTo(px - 22 - i * 8, ly);
      ctx.stroke();
    }

    // 身体（窄身）
    var grad = ctx.createLinearGradient(px, py - player.h, px + pw, py);
    grad.addColorStop(0, '#ffb020');
    grad.addColorStop(1, '#ff5e1a');
    ctx.fillStyle = grad;
    drawRoundRect(px, py - player.h * 0.72, pw, player.h * 0.7, pw * 0.42);
    ctx.fill();

    // 猪妞头部（真实图标）
    var headR = pw * 0.78;
    var hx = player.x, hy = py - player.h * 0.82;
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, hy, headR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (iconReady) {
      ctx.drawImage(iconImg, hx - headR, hy - headR, headR * 2, headR * 2);
    } else {
      ctx.fillStyle = '#ffb020';
      ctx.fillRect(hx - headR, hy - headR, headR * 2, headR * 2);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, .85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy, headR, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawRipples() {
    ripples.forEach(function (rp) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, rp.a);
      ctx.strokeStyle = rp.coin ? '#ffd34d' : '#c6ff3d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = rp.coin ? '#ffd34d' : '#c6ff3d';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(rp.text, rp.x, rp.y - rp.r - 4);
      ctx.restore();
    });
  }

  function frame(t) {
    if (!lastT) lastT = t;
    var dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    if (running && visible) {
      update(dt);
    }
    drawBg();
    drawTrains();
    drawCoins();
    drawPlayer();
    drawRipples();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window && phone) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(phone);
  }
  document.addEventListener('visibilitychange', function () { visible = !document.hidden && isNearViewport(); });

  resize();
  requestAnimationFrame(frame);
})();
