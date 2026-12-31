// One tag for Astro and the standalone blog page. No measurement on local previews.
(() => {
  if (location.origin !== 'https://mimrankhan.com') return;
  const id = 'G-98S97VYPW9';
  const key = 'portfolio-analytics';
  const settings = document.querySelector('[data-analytics-choice]');
  const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Storage may be blocked. */ }

  if (privacySignal) return;
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'Analytics preferences');
  panel.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:60;max-width:min(390px,calc(100% - 24px));padding:16px;box-sizing:border-box;background:#161b22;border:1px solid #52606d;border-radius:12px;color:#f0f6fc;font:14px/1.45 system-ui;box-shadow:0 6px 24px #0004';
  panel.innerHTML = '<p style="margin:0 0 12px">May I use Google Analytics cookies to see how people find this site, how far they scroll and which links and media they use? You can change this in the footer.</p>';
  for (const value of ['yes', 'no']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = value === 'yes' ? 'Allow analytics' : 'No thanks';
    button.style.cssText = 'cursor:pointer;color:#f0f6fc;background:#21262d;border:1px solid #748190;border-radius:6px;padding:9px 12px;margin:2px 8px 2px 0;font:inherit';
    button.addEventListener('click', () => {
      try { localStorage.setItem(key, value); } catch { /* Use a per-page choice. */ }
      panel.hidden = true;
      if (choice === 'yes' && value === 'no') {
        window['ga-disable-' + id] = true;
        // Remove first-party GA cookies when consent is withdrawn.
        for (const name of document.cookie.split(';').map(part => part.trim().split('=')[0])) {
          if (name === '_ga' || name === '_ga_' + id.slice(2)) {
            document.cookie = name + '=; Max-Age=0; Path=/; Secure';
            document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
          }
        }
        location.reload();
        return;
      }
      if (value === 'yes' && choice !== 'yes') start();
      choice = value;
      if (openedFromFooter) settings.focus();
    });
    panel.append(button);
  }
  let openedFromFooter = false;
  panel.hidden = choice === 'yes' || choice === 'no';
  document.body.append(panel);
  if (settings) {
    settings.hidden = false;
    settings.addEventListener('click', () => {
      openedFromFooter = true;
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  }
  if (choice === 'yes') start();

  function start() {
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
    const track = (event, params = {}) => gtag('event', event, params);
    if (group === 'Home' && 'IntersectionObserver' in window) {
      // Observe a section's heading rather than a percentage of a long section.
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
          observer.unobserve(entry.target);
          track('section_view', {section_name: entry.target.closest('section[id]').id});
        }
      }, {threshold: 0.5});
      for (const name of ['series','blog','research','experience','projects','beyond-code','contact']) {
        const heading = document.querySelector('#' + name + ' h2');
        if (heading) observer.observe(heading);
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
