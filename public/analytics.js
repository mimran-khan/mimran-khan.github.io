// One tag for Astro and the standalone blog page. No measurement on local previews.
(() => {
  if (location.origin !== 'https://mimran-khan.github.io') return;
  const id = 'G-SW4GRWXV31';
  const key = 'portfolio-analytics';
  const settings = document.querySelector('[data-analytics-choice]');
  const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Storage may be blocked. */ }

  if (privacySignal) return;
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'Analytics preferences');
  panel.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:60;max-width:min(390px,calc(100% - 24px));padding:16px;box-sizing:border-box;background:#161b22;border:1px solid #52606d;border-radius:12px;color:#f0f6fc;font:14px/1.45 system-ui;box-shadow:0 6px 24px #0004';
  panel.innerHTML = '<p style="margin:0 0 12px">May I use Google Analytics cookies to see which pages and links people use? You can change this in the footer.</p>';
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
    gtag('js', new Date());
    gtag('config', id, {
      page_location: location.origin + path,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    document.head.append(tag);

    // Only fixed labels and public content slugs, never search text or contact addresses.
    const track = (event, params = {}) => gtag('event', event, params);
    document.querySelector('#ep-search')?.addEventListener('input', () => track('series_search'), {once:true});
    document.addEventListener('click', event => {
      const gallery = event.target.closest('[data-event-id]');
      if (gallery) {
        track('milestone_open', {item: gallery.dataset.eventId});
        return;
      }
      const a = event.target.closest('a');
      if (!a) return;
      const placement = a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'content';
      if (a.protocol === 'mailto:') track('email_click', {placement});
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
      else if (a.origin === location.origin && a.pathname === '/series/demystifying-ai' && !a.hash) track('series_click', {placement});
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
