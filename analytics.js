/*
 * Aravena Reformas — GA4 + OpenAI Ads Pixel
 *
 * Eventos de contacto:
 * - whatsapp_click / phone_click / email_click: clics, no contactos confirmados.
 * - lead_created: solo debe enviarse cuando se confirma una solicitud real.
 *
 * La analítica y el píxel publicitario solo se cargan tras aceptar el aviso.
 */
(() => {
  const MEASUREMENT_ID = 'G-06YQGNJ08G';
  const OPENAI_PIXEL_ID = '3nydohYceLHXJVnbondp5m';
  const CONSENT_KEY = 'aravena_analytics_consent';

  if (!/^G-[A-Z0-9]+$/i.test(MEASUREMENT_ID) || MEASUREMENT_ID === 'G-XXXXXXXXXX') return;

  const getUtmParams = () => {
    const params = new URLSearchParams(location.search);
    const keys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
    const current = {};
    let hasUtm = false;
    keys.forEach((key) => {
      const value = params.get(key);
      if (value) { current[key] = value; hasUtm = true; }
    });

    if (hasUtm) {
      try { sessionStorage.setItem('aravena_utm', JSON.stringify(current)); } catch (_) {}
    }

    try {
      const stored = JSON.parse(sessionStorage.getItem('aravena_utm') || '{}');
      return {
        utm_source: current.utm_source || stored.utm_source || undefined,
        utm_medium: current.utm_medium || stored.utm_medium || undefined,
        utm_campaign: current.utm_campaign || stored.utm_campaign || undefined,
        utm_content: current.utm_content || stored.utm_content || undefined,
        utm_term: current.utm_term || stored.utm_term || undefined
      };
    } catch (_) {
      return current;
    }
  };

  const send = (name, params = {}) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, {
        page_path: location.pathname,
        page_title: document.title,
        ...getUtmParams(),
        ...params
      });
    }
  };

  const categoryForCurrentPath = () => {
    const path = location.pathname.toLowerCase();
    if (/airless/.test(path)) return 'airless_painting';
    if (/alisado|gotel/.test(path)) return 'wall_smoothing';
    if (/reparacion/.test(path)) return 'wall_repairs';
    if (/pladur/.test(path)) return 'plasterboard';
    if (/reformas/.test(path)) return 'interior_renovation';
    if (/techo/.test(path)) return 'ceiling_painting';
    if (/pintura|pintar/.test(path)) return 'interior_painting';
    return undefined;
  };

  const eventLocationFor = (target) => target.dataset.analyticsLocation
    || (target.closest('header') ? 'header'
      : target.closest('footer') ? 'footer'
        : target.closest('nav') ? 'navigation'
          : target.closest('form') ? 'form'
            : target.closest('section[id]')?.id || 'page_content');

  const sendWizardEvent = (event) => {
    if (!(event instanceof CustomEvent) || !event.detail?.name) return;
    send(event.detail.name, event.detail.params || {});
    if (['quote_started', 'estimate_generated'].includes(event.detail.name)) {
      sendOpenAIContactEvent(event.detail.name);
    }
  };

  const trackVisibleSections = () => {
    if (typeof IntersectionObserver !== 'function') return;
    const sections = document.querySelectorAll('[data-analytics-view]');
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const section = entry.target;
        send(section.dataset.analyticsView, {
          event_location: section.dataset.analyticsLocation || section.id || undefined,
          service_category: section.dataset.serviceCategory || categoryForCurrentPath()
        });
        observer.unobserve(section);
      });
    }, { threshold: 0.15 });
    sections.forEach((section) => observer.observe(section));
  };

  const loadOpenAIPixel = () => {
    if (window.__aravenaOpenAIPixelLoaded) return;
    window.__aravenaOpenAIPixelLoaded = true;

    if (!window.oaiq) {
      (function (w, d, s, u) {
        const q = function () { q.q.push(arguments); };
        q.q = [];
        w.oaiq = q;
        const script = d.createElement(s);
        script.async = true;
        script.src = u;
        const firstScript = d.getElementsByTagName(s)[0];
        firstScript.parentNode.insertBefore(script, firstScript);
      })(window, document, 'script', 'https://bzrcdn.openai.com/sdk/oaiq.min.js');
    }

    window.oaiq('init', { pixelId: OPENAI_PIXEL_ID, debug: false });
  };

  const sendOpenAIContactEvent = (eventName) => {
    const eventMap = {
      quote_started: 'quote_started',
      estimate_generated: 'estimate_generated',
      whatsapp_click: 'whatsapp_click',
      phone_click: 'phone_click',
      email_click: 'email_click'
    };
    const customEventName = eventMap[eventName];

    if (customEventName && typeof window.oaiq === 'function') {
      window.oaiq('measure', 'custom', { type: 'custom' }, {
        custom_event_name: customEventName
      });
    }
  };

  const trackQrVisit = () => {
    const params = new URLSearchParams(location.search);
    if (
      params.get('utm_source') === 'tarjeta' &&
      params.get('utm_medium') === 'qr' &&
      params.get('utm_campaign') === 'tarjeta_visita'
    ) {
      send('qr_visit', { qr_code: params.get('utm_content') || 'tarjeta' });
    }
  };

  const loadAnalytics = () => {
    if (window.__aravenaAnalyticsLoaded) return;
    window.__aravenaAnalyticsLoaded = true;

    loadOpenAIPixel();
    // Vercel Analytics is optional too and must respect the same consent choice.
    if (typeof window.__aravenaEnableVercelAnalytics === 'function') {
      window.__aravenaEnableVercelAnalytics();
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      page_title: document.title,
      page_location: window.location.href
    });

    trackQrVisit();

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);

    document.addEventListener('click', (event) => {
      const clickedElement = event.target instanceof Element ? event.target : null;
      const target = clickedElement ? clickedElement.closest('[data-analytics-event]') : null;
      if (!target) return;

      const eventName = target.matches('summary')
        ? (target.parentElement.open ? 'faq_close' : 'faq_open')
        : target.dataset.analyticsEvent;
      const selectedService = document.querySelector('#quoteWizard [name="service"]:checked');
      const link = target instanceof HTMLAnchorElement ? new URL(target.href, location.href) : null;
      if (link?.hostname === 'wa.me') link.search = '';
      const serviceCategory = target.dataset.serviceCategory || selectedService?.dataset.analyticsCategory || categoryForCurrentPath();
      const params = {
        link_url: link?.toString(),
        link_text: target.textContent.trim() || undefined,
        event_location: eventLocationFor(target),
        service_category: serviceCategory,
        content_topic: target.dataset.analyticsTopic || undefined,
        wizard_stage: target.dataset.wizardStage || undefined
      };

      send(eventName, params);
      const additionalEvents = (target.dataset.analyticsEvents || '').split(/\s+/).filter(Boolean);
      additionalEvents.forEach((additionalEvent) => send(additionalEvent, params));
      sendOpenAIContactEvent(eventName);
    });
    document.addEventListener('aravena:analytics', sendWizardEvent);
    trackVisibleSections();
  };

  let currentConsent = null;
  try { currentConsent = localStorage.getItem(CONSENT_KEY); } catch (_) {}

  if (currentConsent === 'accepted') {
    loadAnalytics();
    return;
  }
  if (currentConsent === 'rejected') return;

  const banner = document.createElement('aside');
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Preferencias de analítica y medición publicitaria');
  banner.dataset.analyticsConsentBanner = 'true';
  banner.setAttribute('data-aria-label-en', 'Analytics and advertising measurement preferences');
  banner.style.cssText = [
    'position:fixed','left:14px','right:14px','bottom:14px','z-index:9999',
    'background:#111313','color:#fff','padding:16px','border:1px solid #3a3d3b',
    'border-radius:10px','font:14px system-ui,-apple-system,Segoe UI,Arial,sans-serif',
    'box-shadow:0 10px 30px rgba(0,0,0,.25)'
  ].join(';');

  banner.innerHTML =
    '<strong data-copy-en="Analytics and advertising measurement">Analítica y medición publicitaria</strong>' +
    '<p data-copy-en="If you accept, Google Analytics, the OpenAI pixel and Vercel Analytics measure visits and actions such as quote guidance, project browsing and contact clicks. Analytics records the selected work category and interface section, but not the entered area, locality or surface condition. You can reject optional measurement tools." style="margin:7px 0 12px;color:#d0cec7">Si aceptas, Google Analytics, el píxel de OpenAI y Vercel Analytics miden visitas e interacciones como el asistente de presupuesto, la exploración de proyectos y los clics de contacto. La analítica registra la categoría de trabajo y la sección utilizada, no los metros, la localidad ni el estado de la superficie. Puedes rechazar estas herramientas opcionales.</p>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button id="aravenaAccept" type="button" data-copy-en="Accept" style="padding:9px 14px;border:0;border-radius:7px;background:#c9972f;color:#171817;font-weight:700">Aceptar</button>' +
    '<button id="aravenaReject" type="button" data-copy-en="Reject" style="padding:9px 14px;border:1px solid #666;border-radius:7px;background:transparent;color:#fff">Rechazar</button>' +
    '</div>';

  document.body.appendChild(banner);

  document.getElementById('aravenaAccept').addEventListener('click', () => {
    try { localStorage.setItem(CONSENT_KEY, 'accepted'); } catch (_) {}
    banner.remove();
    loadAnalytics();
  });

  document.getElementById('aravenaReject').addEventListener('click', () => {
    try { localStorage.setItem(CONSENT_KEY, 'rejected'); } catch (_) {}
    banner.remove();
  });
})();
