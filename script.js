/* 原地跑酷官网脚本：打字机标题 + 读取 version.json + 弹窗交互 */
(function () {
  'use strict';

  /* ---------- 打字机 ---------- */
  function typeText(el, text, speed, done) {
    var i = 0;
    el.textContent = '';
    (function step() {
      if (i < text.length) {
        el.textContent += text.charAt(i++);
        setTimeout(step, speed);
      } else if (done) {
        done();
      }
    })();
  }

  var titleEl = document.getElementById('titleText');
  var subEl = document.getElementById('subText');
  var fullTitle = titleEl ? titleEl.textContent.trim() : '原地跑酷';
  var fullSub = subEl ? subEl.textContent.trim() : '';

  if (titleEl && subEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typeText(titleEl, fullTitle, 90, function () {
      typeText(subEl, fullSub, 45);
    });
  }

  /* ---------- 读取 version.json 刷新版本信息 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function setText(id, txt) {
    var el = document.getElementById(id);
    if (el && txt) el.textContent = txt;
  }

  function applyVersion(v) {
    if (!v) return;
    var ver = v.version || 'v9';
    setText('verBadge', ver);
    if (v.date) setText('verDate', '更新于 ' + v.date);
    if (v.size) setText('verSize', v.size);
    if (v.android) setText('verAndroid', 'Android ' + v.android);
    if (v.downloads) {
      if (v.downloads.primary) {
        ['btnDownload', 'btnDownload2', 'optPrimary'].forEach(function (id) {
          var a = document.getElementById(id);
          if (a) a.setAttribute('href', v.downloads.primary);
        });
      }
      if (v.downloads.backup) {
        var b = document.getElementById('optBackup');
        if (b) b.setAttribute('href', v.downloads.backup);
      }
    }
    var fileLabel = '原地跑酷_' + ver.replace(/^v/i, 'v') + '.apk';
    ['optPrimary', 'optBackup'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var span = el.querySelector('.opt-main span');
      if (span) span.textContent = fileLabel;
    });
    if (Array.isArray(v.changelog)) {
      var box = document.getElementById('changelogList');
      if (box) {
        box.innerHTML = '';
        v.changelog.forEach(function (item) {
          var div = document.createElement('div');
          div.className = 'log';
          var head = document.createElement('div');
          head.className = 'log-head';
          var vv = document.createElement('span');
          vv.className = 'log-ver';
          vv.textContent = item.version || '';
          var dd = document.createElement('span');
          dd.className = 'log-date';
          dd.textContent = item.date || '';
          head.appendChild(vv); head.appendChild(dd);
          var ul = document.createElement('ul');
          (item.items || []).forEach(function (line) {
            var li = document.createElement('li');
            li.textContent = line;
            ul.appendChild(li);
          });
          div.appendChild(head); div.appendChild(ul);
          box.appendChild(div);
        });
      }
    }
  }

  fetch('version.json?t=' + Date.now())
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(applyVersion)
    .catch(function () { /* 离线打开时保留 HTML 内默认版本信息 */ });

  /* ---------- 备用下载弹窗 ---------- */
  var modal = document.getElementById('backupModal');
  var btnBackup = document.getElementById('btnBackup');
  var btnClose = document.getElementById('btnModalClose');

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }
  if (btnBackup) btnBackup.addEventListener('click', openModal);
  if (btnClose) btnClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- 下载提示 ---------- */
  var btnDownload = document.getElementById('btnDownload');
  if (btnDownload) {
    btnDownload.addEventListener('click', function () {
      toast('开始下载原地跑酷安装包…');
    });
  }
})();
