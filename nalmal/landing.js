(() => {
  // 이전 HTML이 캐시된 경우에만 기존 config.js 값을 사용한다.
  const config = window.NALMAL_SITE || {};
  const urls = { ios: config.appStoreUrl, android: config.googlePlayUrl, toss: config.tossUrl };
  const allowed = {
    ios: (u) => u.protocol === 'https:' && u.hostname === 'apps.apple.com',
    android: (u) => u.protocol === 'https:' && u.hostname === 'play.google.com',
    toss: (u) => (u.protocol === 'https:' && ['toss.im', 'apps-in-toss.toss.im'].some((h) => u.hostname === h || u.hostname.endsWith('.' + h))) || (u.protocol === 'intoss:' && u.hostname === 'nalmal'),
  };
  const valid = {};
  for (const platform of Object.keys(urls)) {
    const link = document.getElementById(platform + '-link');
    if (!link) continue;
    const value = link.getAttribute('href') || urls[platform];
    if (!value) continue;
    try {
      const url = new URL(value);
      if (!allowed[platform](url)) continue;
      valid[platform] = url.href;
      link.href = url.href;
      link.hidden = false;
    } catch { /* 잘못된 주소로 이동하지 않는다. */ }
  }
  const params = new URLSearchParams(location.search);
  const ua = navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : '';
  const target = params.get('store') === 'toss' ? 'toss' : os;
  const status = document.getElementById('redirect-status');
  if (Object.keys(valid).length) {
    document.querySelectorAll('.pending').forEach(item => { item.hidden = true; });
    status.textContent = '사용하는 휴대폰에 맞는 버튼을 눌러 주세요.';
  }
  if (params.get('stay') !== '1' && valid[target]) {
    status.textContent = '잠시 후 앱 페이지로 이동합니다. 이동하지 않으면 위 버튼을 눌러 주세요.';
    const timer = setTimeout(() => location.replace(valid[target]), 1500);
    // 직접 선택한 스토어로 이동했다가 뒤로 왔을 때 자동 이동하지 않는다.
    const cancel = () => clearTimeout(timer);
    document.addEventListener('click', cancel, { once: true });
    window.addEventListener('pagehide', cancel, { once: true });
  }
})();
