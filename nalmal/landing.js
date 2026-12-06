(() => {
  const config = window.NALMAL_SITE || {};
  const urls = { ios: config.appStoreUrl, android: config.googlePlayUrl, toss: config.tossUrl };
  const allowed = {
    ios: (u) => u.protocol === 'https:' && u.hostname === 'apps.apple.com',
    android: (u) => u.protocol === 'https:' && u.hostname === 'play.google.com',
    toss: (u) => (u.protocol === 'https:' && ['toss.im', 'apps-in-toss.toss.im'].some((h) => u.hostname === h || u.hostname.endsWith('.' + h))) || (u.protocol === 'intoss:' && u.hostname === 'nalmal'),
  };
  const valid = {};
  for (const [platform, value] of Object.entries(urls)) {
    if (!value) continue;
    try {
      const url = new URL(value);
      if (!allowed[platform](url)) continue;
      valid[platform] = url.href;
      const link = document.getElementById(platform + '-link');
      link.href = url.href;
      link.hidden = false;
      document.getElementById(platform + '-pending').hidden = true;
    } catch { /* 주소 미등록 시 준비 중 문구 유지 */ }
  }
  const params = new URLSearchParams(location.search);
  const ua = navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : '';
  const target = params.get('store') === 'toss' ? 'toss' : os;
  const status = document.getElementById('redirect-status');
  if (Object.keys(valid).length) status.textContent = '원하시는 곳에서 낱말찾기를 시작하세요.';
  if (params.get('stay') !== '1' && valid[target]) {
    status.textContent = '잠시 후 앱 페이지로 이동합니다. 이동하지 않으면 위 버튼을 눌러 주세요.';
    setTimeout(() => location.replace(valid[target]), 1500);
  }
})();
