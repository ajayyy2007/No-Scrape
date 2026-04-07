(function() {
  const SCRIPT_URL = new URL(document.currentScript.src);
  const SERVER_HOST = SCRIPT_URL.origin;
  const API_KEY = document.currentScript.getAttribute('data-key');

  if (!API_KEY) {
    console.error('[NO-Scrape] Missing data-key attribute on script tag.');
    return;
  }

  function takeBotAction() {
    // Only take action once
    if (window._as_action_taken) return;
    window._as_action_taken = true;

    const executeAction = () => {
      const actionType = document.currentScript ? document.currentScript.getAttribute('data-action') : null;
      // Use configured action or randomly choose between fake and block
      const finalAction = actionType || (Math.random() > 0.5 ? 'fake' : 'block');

      if (finalAction === 'fake') {
        document.body.innerHTML = `
          <div style="padding: 20px; font-family: sans-serif;">
            <h1>Product Catalog (Premium)</h1>
            <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #ccc;">
              <h2>Fake Item Alpha</h2>
              <p>Price: $99,999.00</p>
              <p>Description: This is systematically generated fake data to poison scraping bots.</p>
              <p>Contact: botadmin1@example.com</p>
            </div>
            <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #ccc;">
              <h2>Fake Item Beta</h2>
              <p>Price: $1,000,000.00</p>
              <p>Description: Invalid SKU, fake price, non-existent entity.</p>
              <p>Contact: botadmin2@example.com</p>
            </div>
            <a href="mailto:trap@example.com" style="display:none;">hidden email</a>
          </div>
        `;
      } else {
        document.body.innerHTML = `
          <div style="display: flex; height: 100vh; width: 100vw; justify-content: center; align-items: center; background: #000; color: #ff3333; font-family: monospace;">
            <div style="text-align: center;">
              <h2 style="font-size: 2rem;">ACCESS DENIED</h2>
              <p style="font-size: 1.2rem;">Automated scraping behavior detected. Your IP has been flagged.</p>
            </div>
          </div>
        `;
        if (window.stop) window.stop();
      }
    };

    if (document.body) {
      executeAction();
    } else {
      document.addEventListener('DOMContentLoaded', executeAction);
    }
  }

  function reportScraper(type) {
    // Immediately block or poison the bot upon identification
    takeBotAction();
    sessionStorage.setItem('as_is_bot', 'true');

    // Only report once per type per session to avoid spamming
    if (sessionStorage.getItem(`as_reported_${type}`)) return;
    
    fetch(`${SERVER_HOST}/api/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey: API_KEY,
        type: type,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString()
      }),
      // no-cors just in case, but we have open cors on server
      mode: 'cors'
    }).then(() => {
      sessionStorage.setItem(`as_reported_${type}`, 'true');
    }).catch(e => console.error(e)); // silent catch
  }

  // 1. Headless Browser Detection
  function checkHeadless() {
    if (navigator.webdriver === true) return true;
    // Missing chrome property in modern browsers is suspicious, but we only check if userAgent contains "Chrome"
    if (navigator.userAgent.indexOf('Chrome') !== -1 && !window.chrome) return true;
    if (navigator.plugins.length === 0 && navigator.userAgent.indexOf('Chrome') !== -1) return true;
    if (screen.width === 0 && screen.height === 0) return true;
    return false;
  }

  if (sessionStorage.getItem('as_is_bot') === 'true') {
    takeBotAction();
  }

  if (checkHeadless()) {
    reportScraper('headless');
  }

  // 2. Bot/Spider User-Agent Regex
  const botRegex = /bot|crawl|spider|python|curl|wget|scrapy|selenium|phantom|headless/i;
  if (botRegex.test(navigator.userAgent)) {
    reportScraper('bad-useragent');
  }

  // 3. Honeypot Trap
  function injectHoneypot() {
    const a = document.createElement('a');
    a.href = "/honeypot-trap-do-not-click";
    a.style.visibility = "hidden";
    a.style.position = "absolute";
    a.style.left = "-9999px";
    a.innerText = "Hidden Link";
    
    a.addEventListener('click', (e) => {
      e.preventDefault();
      reportScraper('honeypot');
    });

    document.body.appendChild(a);
  }

  // Inject honeypot after DOM loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectHoneypot);
  } else {
    injectHoneypot();
  }

  // 4. Rate Abuse Detection (Client side navigations/events)
  function checkRateAbuse() {
    const now = Date.now();
    const stored = localStorage.getItem('as_events');
    let events = stored ? JSON.parse(stored) : [];
    
    // Filter events older than 1 minute
    events = events.filter(t => now - t < 60000);
    events.push(now);
    
    localStorage.setItem('as_events', JSON.stringify(events));

    // Allow 20 navigations/events per minute. More means it's likely a scraper looping locally.
    if (events.length > 20) {
      reportScraper('rate-abuse');
    }
  }
  
  checkRateAbuse();
})();
