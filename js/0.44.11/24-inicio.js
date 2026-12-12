dockSync();

(function () {
  const current = $('buildVersion').textContent.trim();
  let next = '',
    dismissed = '',
    checking = false;
  const notice = document.createElement('div');
  notice.style.cssText =
    'position:fixed;z-index:1000;top:48px;right:8px;width:min(340px,calc(100vw - 16px));background:#223239;border:1px solid #a98b56;border-radius:8px;padding:12px;box-shadow:0 4px 18px #0008;color:#e1e7e3';
  notice.hidden = true;
  notice.innerHTML =
    '<strong style="color:#edc482">Nova versão disponível</strong><p style="margin:6px 0" data-version></p><p style="margin:6px 0" data-status>Sua partida será salva antes de atualizar.</p><div style="display:flex;gap:8px"><button data-later>Mais tarde</button><button data-update style="background:#876633">Salvar e atualizar</button></div>';
  document.body.appendChild(notice);
  const status = notice.querySelector('[data-status]');
  notice.querySelector('[data-later]').onclick = () => {
    dismissed = next;
    notice.hidden = true;
  };
  const parts = (v) =>
    v
      .replace(/^v/, '')
      .split(/[.\-r]+/)
      .map(Number);
  const newer = (a, b) => {
    const x = parts(a),
      y = parts(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d > 0;
    }
    return false;
  };
  async function check() {
    if (checking || document.hidden) return;
    checking = true;
    try {
      const url = new URL('index.html', location.href);
      url.searchParams.set('check', Date.now());
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) return;
      const html = await response.text();
      const version = new DOMParser()
        .parseFromString(html, 'text/html')
        .getElementById('buildVersion')
        ?.textContent.trim();
      if (version && /^v\d+\.\d+\.\d+(?:-r\d+)?$/.test(version) && newer(version, current) && version !== dismissed) {
        next = version;
        notice.querySelector('[data-version]').textContent = 'FABRIK ' + version;
        notice.hidden = false;
      }
    } catch (e) {
    } finally {
      checking = false;
    }
  }
  notice.querySelector('[data-update]').onclick = () => {
    try {
      if (saveBlocked)
        throw Error('Salvamento bloqueado. Exporte sua partida antes de atualizar ou importe uma partida válida.');
      const raw = snapshot();
      validateSave(JSON.parse(raw));
      localStorage.setItem('fabrik0103', raw);
      if (localStorage.getItem('fabrik0103') !== raw) throw Error('Não foi possível confirmar o salvamento.');
      const url = new URL('index.html', location.href);
      url.searchParams.set('v', next);
      url.searchParams.set('reload', Date.now());
      location.replace(url.href);
    } catch (e) {
      status.textContent = 'Atualização cancelada: ' + e.message;
    }
  };
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check();
  });
  check();
})();
