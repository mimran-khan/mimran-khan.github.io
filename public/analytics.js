// Shared by Astro and the standalone blog. No measurement on previews.
(() => {
  if (location.origin !== 'https://mimrankhan.com') return;
  const id = 'G-98S97VYPW9';
  const key = 'portfolio-analytics';
  const settings = document.querySelector('[data-analytics-choice]');
  const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let choice;
  try { choice = localStorage.getItem(key); } catch { choice = 'no'; }
  if (privacySignal) return;
  if (choice === null) choice = 'basic';
  if (!['basic', 'yes', 'no'].includes(choice)) choice = 'no';

  // This is the public site identifier from Cloudflare Web Analytics.
  function startCounts() {
    const siteId = '__CF_WEB_ANALYTICS_SITE_ID__';
    if (!/^[a-f0-9]{32}$/.test(siteId)) return;
    const beacon = document.createElement('script');
    beacon.type = 'module';
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.dataset.cfBeacon = JSON.stringify({token: siteId});
    beacon.referrerPolicy = 'origin';
    document.body.append(beacon);
  }

  function disableGoogle() {
    window['ga-disable-' + id] = true;
    for (const name of document.cookie.split(';').map(part => part.trim().split('=')[0])) {
      if (name === '_ga' || name === '_ga_' + id.slice(2)) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
      }
    }
  }

  if (choice !== 'no') startCounts();
  if (choice === 'yes') startGoogle();

  // Create the preference dialog only when the visitor opens it from the footer.
  if (settings) {
    settings.hidden = false;
    settings.setAttribute('aria-haspopup', 'dialog');
    settings.addEventListener('click', () => {
      const panel = document.createElement('dialog');
      panel.setAttribute('aria-labelledby', 'analytics-title');
      panel.style.cssText = 'margin:auto;width:min(420px,calc(100% - 32px));padding:22px;box-sizing:border-box;background:#161b22;border:1px solid #52606d;border-radius:14px;color:#f0f6fc;font:15px/1.45 system-ui;box-shadow:0 8px 44px #0006';
      panel.innerHTML = `
        <form method="dialog">
          <h2 id="analytics-title" style="font-size:20px;font-weight:600;margin:0 0 14px">Analytics settings</h2>
          <fieldset style="border:0;margin:0;padding:0;min-width:0">
            <legend style="margin-bottom:10px">Choose what this site measures.</legend>
          </fieldset>
          <p role="status" style="margin:10px 0;color:#ffce91"></p>
          <div style="display:flex;gap:12px;justify-content:flex-end">
            <button type="button" style="padding:10px;color:inherit;background:transparent;border:0;cursor:pointer">Cancel</button>
            <button type="submit" style="padding:10px 16px;border-radius:7px;background:#52ce70;color:#09150b;font-weight:600;cursor:pointer">Save choice</button>
          </div>
        </form>`;
      const form = panel.querySelector('form');
      for (const [value, title, detail] of [
        ['basic', 'Basic counts', 'Cloudflare counts page views and visits without analytics cookies.'],
        ['yes', 'Detailed analytics', 'Basic counts plus Google Analytics cookies to measure visits, clicks and reading depth.'],
        ['no', 'Off', 'Disable both services on this browser.'],
      ]) {
        const label = document.createElement('label');
        label.style.cssText = 'display:flex;align-items:flex-start;gap:12px;padding:10px 0;cursor:pointer';
        label.innerHTML = '<input type="radio" name="level" style="margin:4px 0 0;accent-color:#52ce70">' +
          '<span><strong>' + title + '</strong><span style="display:block;color:#bbc6d2;font-size:14px">' + detail + '</span></span>';
        const radio = label.querySelector('input');
        radio.value = value;
        radio.checked = choice === value;
        form.querySelector('fieldset').append(label);
      }
      panel.addEventListener('close', () => { panel.remove(); settings.focus(); }, {once: true});
      form.querySelector('[type="button"]').onclick = () => panel.close();
      form.onsubmit = event => {
        event.preventDefault();
        const value = form.elements.level.value;
        try { localStorage.setItem(key, value); } catch {
          panel.querySelector('[role="status"]').textContent = 'This browser blocked saving your preference. Refresh with site storage enabled to change it.';
          return;
        }
        panel.close();
        updateChoice(value);
      };
      document.body.append(panel);
      panel.showModal();
    });
  }

  function updateChoice(value) {
    if (choice === value) return;
    const previous = choice;
    choice = value;
    if (previous === 'yes') disableGoogle();
    // A reload removes previously loaded third-party scripts on opt-out.
    if (value === 'no' || previous === 'yes') return location.reload();
    if (previous === 'no') startCounts();
    if (value === 'yes') startGoogle();
  }
  window.addEventListener('storage', event => {
    if (event.key === key && ['yes', 'no', 'basic'].includes(event.newValue)) updateChoice(event.newValue);
  });

  function startGoogle() {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    const path = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href).pathname;
    const isArchive = url => /^\/series\/[^/]+\/?$/.test(url);
    const group = path === '/' ? 'Home'
      : isArchive(path) ? 'Series archive'
      : path.startsWith('/series/') ? 'Episode'
      : path.startsWith('/blog/') ? 'Blog'
      : path.startsWith('/research/') ? 'Research' : 'Community';
    // Keep the URL clean and attribute only known public campaign labels.
    const query = new URLSearchParams(location.search);
    const source = query.get('utm_source')?.toLowerCase();
    const medium = query.get('utm_medium')?.toLowerCase();
    const campaign = query.get('utm_campaign')?.toLowerCase();
    const attribution = {};
    if (['linkedin','github','whatsapp','newsletter','x','medium','youtube','reddit'].includes(source)
      && ['social','organic_social','email','referral'].includes(medium)) {
      attribution.campaign_source = source;
      attribution.campaign_medium = medium;
      if (['demystifying_ai','research','blog','portfolio','series_finale','engineering'].includes(campaign)) {
        attribution.campaign_name = campaign;
      }
    }
    gtag('js', new Date());
    gtag('config', id, {
      ...attribution,
      content_group: group,
      page_location: location.origin + path,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    document.head.append(tag);

    // Only fixed labels and public content slugs, never search text or contact addresses.
    const track = (event, params = {}) => {
      if (choice === 'yes') gtag('event', event, params);
    };
    if (group === 'Home' && 'IntersectionObserver' in window) {
      // Associate headings with their tracked parent even when sections are nested.
      const sectionNames = new Map();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
          observer.unobserve(entry.target);
          track('section_view', {section_name: sectionNames.get(entry.target)});
        }
      }, {threshold: 0.5});
      for (const name of ['series','blog','research','experience','projects','beyond-code','contact']) {
        const heading = document.querySelector('#' + name + ' h2');
        if (heading) {
          sectionNames.set(heading, name);
          observer.observe(heading);
        }
      }
    }
    if (['Episode','Blog','Research'].includes(group)) {
      // Each threshold fires once per page. Reaching it does not prove a full read.
      const content = document.querySelector('main article') || document.querySelector('main') || document.body;
      const thresholds = [50, 90];
      function measureDepth() {
        const {top, height} = content.getBoundingClientRect();
        if (height <= innerHeight || document.hidden) return;
        const percent = 100 * (innerHeight - top) / height;
        while (thresholds.length && percent >= thresholds[0]) {
          track('content_depth', {depth_percent: thresholds.shift()});
        }
        if (!thresholds.length) window.removeEventListener('scroll', measureDepth);
      }
      window.addEventListener('scroll', measureDepth, {passive: true});
    }
    // Count the first two distinct choices once per demo, after consent.
    if (group === 'Episode') for (const demo of document.querySelectorAll('main [data-demo]')) {
      const labels = {article: path.split('/').pop(), demo: demo.dataset.demo};
      if ('IntersectionObserver' in window) {
        const visible = new IntersectionObserver(entries => {
          if (!entries.some(entry => entry.isIntersecting)) return;
          visible.disconnect();
          track('demo_view', labels);
        });
        visible.observe(demo);
      }
      const states = new Set();
      function changed() {
        const state = demo.dataset.state;
        if (!state || states.size >= 2 || states.has(state)) return;
        states.add(state);
        track(states.size === 1 ? 'demo_start' : 'demo_compare', labels);
      }
      demo.addEventListener('practice-complete', () => track('practice_complete', labels), {once:true});
      demo.addEventListener('change', changed);
      demo.addEventListener('submit', changed);
      demo.addEventListener('click', event => {
        if (event.target.closest('.modes button, .actions button, .words button, .presets button')) changed();
      });
    }
    document.querySelector('#ep-search')?.addEventListener('input', () => track('series_search'), {once:true});
    document.addEventListener('click', event => {
      if (event.target.closest('[data-cite-btn]')) return track('citation_click');
      if (event.target.closest('.share-copy-btn')) return track('share_click', {method: 'copy_link'});
      const gallery = event.target.closest('[data-event-id]');
      if (gallery) {
        track('milestone_open', {item: gallery.dataset.eventId});
        return;
      }
      const a = event.target.closest('a');
      if (!a) return;
      const placement = a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'content';
      if (a.hostname === 'www.linkedin.com' && a.pathname === '/shareArticle') track('share_click', {method: 'linkedin'});
      else if (a.hostname === 'wa.me') track('share_click', {method: 'whatsapp'});
      else if (a.protocol === 'mailto:') track('email_click', {placement});
      else if (a.hostname === 'topmate.io') track('booking_click', {placement});
      else if (a.matches('[data-paper-link]')) track('paper_open', {paper: path.split('/').pop()});
      else if (a.closest('#projects')) track('project_open', {project: (a.closest('article') || a).querySelector('h3')?.textContent.trim() || 'All repositories'});
      else if (a.origin === location.origin && a.pathname !== location.pathname && a.pathname.startsWith('/research/')) {
        track('research_open', {paper: a.pathname.split('/').pop()});
      } else if (a.hostname === 'www.linkedin.com' && a.pathname.startsWith('/in/')) track('linkedin_click', {placement});
      else if (a.hostname === 'github.com' && a.pathname === '/mimran-khan') track('github_click', {placement});
      else if (a.hash === '#projects') track('projects_click', {placement});
      else if (a.hash === '#research') track('research_click', {placement});
      else if (a.pathname === '/beyond-code') track('community_open', {placement});
      else if (a.hash === '#blog') track('blog_click', {placement});
      else if (a.origin === location.origin && isArchive(a.pathname) && !a.hash) track('series_click', {placement});
      else if (a.origin === location.origin && a.pathname !== location.pathname && /^\/(blog|series)\//.test(a.pathname)) {
        track('article_open', {article: a.pathname.replace(/\/$/, '').split('/').pop()});
      }
      else if (a.hash === '#contact') track('contact_click', {placement});
    });
    const video = document.querySelector('[data-vp-video]');
    video?.addEventListener('playing', () => track('explainer_start'), {once:true});
    video?.addEventListener('ended', () => track('explainer_complete'), {once:true});
    const slides = document.querySelector('[data-pptx-root]');
    if (slides) {
      const engage = () => {
        track('slides_engaged');
        slides.removeEventListener('click', engage, true);
        slides.removeEventListener('keydown', onKey);
      };
      const onKey = e => { if (['ArrowLeft','ArrowRight','PageDown','PageUp'].includes(e.key)) engage(); };
      slides.addEventListener('click', engage, true);
      slides.addEventListener('keydown', onKey);
    }
  }
})();
