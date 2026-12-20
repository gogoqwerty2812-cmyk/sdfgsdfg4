// Visit notice for the site owner: one short message per page view (page, source, device).
// Stores nothing in the browser. The receiver (Cloudflare Worker) adds IP and rough location.
(function () {
  var ENDPOINT = 'https://apolline-visit.gogoqwerty2812.workers.dev/';
  var HOSTS = ['apolline.site', 'www.apolline.site'];
  var LOCAL = /^(localhost|127\.0\.0\.1)$/;

  try {
    var loc = window.location;
    var params = new URLSearchParams(loc.search);
    var test = params.has('visit-test');
    var endpoint = ENDPOINT;
    var testTarget = params.get('visit-test') || '';
    if (test && testTarget) {
      // local check: only when both the page and the target are on localhost
      var t;
      try { t = new URL(testTarget); } catch (e) { return; }
      if (!(LOCAL.test(loc.hostname) && LOCAL.test(t.hostname) && t.protocol === 'http:')) return;
      endpoint = t.origin + '/';
    }
    if (HOSTS.indexOf(loc.hostname) < 0 && !(test && testTarget)) return;

    var ua = navigator.userAgent || '';
    if (navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|google|yandex|bing|curl|python|wget|preview/i.test(ua)) return;

    params.delete('visit-test');
    var q = params.toString();
    var url = loc.origin + loc.pathname + (q ? '?' + q : '') + loc.hash;

    var source = 'напрямую';
    var ref = document.referrer || '';
    if (ref) {
      try {
        var r = new URL(ref);
        var h = r.hostname.replace(/^www\./, '');
        var KNOWN = [
          [/(^|\.)google\./, 'Google'], [/(^|\.)yandex\.|(^|\.)ya\.ru$/, 'Яндекс'], [/(^|\.)bing\.com$/, 'Bing'],
          [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(^|\.)t\.me$|(^|\.)telegram\./, 'Telegram'], [/(^|\.)vk\.com$|(^|\.)vk\.ru$/, 'ВКонтакте'],
          [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, 'ChatGPT'], [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)claude\.ai$/, 'Claude'],
          [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'YouTube'], [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)instagram\.com$/, 'Instagram'],
          [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, 'Facebook'], [/(^|\.)x\.com$|(^|\.)t\.co$|(^|\.)twitter\.com$/, 'X (Twitter)'],
          [/(^|\.)linkedin\.com$/, 'LinkedIn'], [/(^|\.)reddit\.com$/, 'Reddit'], [/(^|\.)whatsapp\.com$/, 'WhatsApp']
        ];
        if (r.hostname === loc.hostname) source = 'перешёл со страницы ' + r.pathname;
        else {
          source = h;
          for (var i = 0; i < KNOWN.length; i++) if (KNOWN[i][0].test(h)) { source = KNOWN[i][1]; break; }
        }
      } catch (e) { source = 'не определён'; }
    }

    var touch = navigator.maxTouchPoints || 0;
    var os = /iPhone|iPod/.test(ua) ? 'iOS'
      : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1) ? 'iPadOS'
      : /Android/.test(ua) ? 'Android'
      : /Windows/.test(ua) ? 'Windows'
      : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
      : /CrOS/.test(ua) ? 'ChromeOS'
      : /Linux/.test(ua) ? 'Linux' : '';
    var mobile = /Mobi|iPhone|iPod|Android.*Mobile/.test(ua) || (touch > 1 && Math.min(screen.width, screen.height) < 600);

    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }

    var data = {
      title: document.title, url: url, source: source, mobile: mobile, os: os,
      screen: screen.width + '×' + screen.height, lang: navigator.language || '', tz: tz, test: test
    };

    setTimeout(function () {
      try {
        fetch(endpoint, {
          method: 'POST', keepalive: true, credentials: 'omit', mode: 'cors',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(data)
        }).catch(function () {});
      } catch (e) { /* ignore */ }
    }, 1500);
  } catch (e) { /* ignore */ }
})();
