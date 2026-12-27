(() => {
  const form = document.querySelector('#quoteWizard');
  const filters = document.querySelectorAll('[data-gallery-filter]');
  const galleryItems = document.querySelectorAll('[data-gallery-item]');
  const lightbox = document.querySelector('.project-lightbox');

  const language = () => document.documentElement.lang === 'en' ? 'en' : 'es';
  let activeFilter = 'all';
  const galleryStatus = document.querySelector('[data-gallery-status]');
  const copy = {
    es: {
      step: (number) => `Paso ${number} de 3`,
      areaRequired: 'Indica una superficie real entre 1 y 1.000 m² para continuar.',
      estimate: (amount) => `Desde ${amount.toLocaleString('es-ES')} € + IVA`,
      condition: { normal: 'Estado normal', repair: 'Necesita alguna reparación', unsure: 'No estoy seguro' },
      lightbox: 'Fotografía del proyecto ampliada',
      filterResults: (name, count) => `Se ${count === 1 ? 'muestra' : 'muestran'} ${count} ${count === 1 ? 'proyecto' : 'proyectos'} de ${name}.`,
      filterNames: { all: 'Todos', painting: 'Pintura', smoothing: 'Alisado', repairs: 'Reparaciones' },
    },
    en: {
      step: (number) => `Step ${number} of 3`,
      areaRequired: 'Enter an actual surface area between 1 and 1,000 m² to continue.',
      estimate: (amount) => `From €${amount.toLocaleString('en-GB')} + VAT`,
      condition: { normal: 'In normal condition', repair: 'Some repairs needed', unsure: 'I’m not sure' },
      lightbox: 'Expanded project photograph',
      filterResults: (name, count) => `Showing ${count} ${count === 1 ? 'project' : 'projects'} for ${name}.`,
      filterNames: { all: 'all projects', painting: 'painting', smoothing: 'wall smoothing', repairs: 'repairs' },
    },
  };

  const updateGallery = () => {
    const visibleItems = [...galleryItems].filter((item) => !item.hidden);
    const activeCopy = copy[language()];
    if (galleryStatus && activeFilter !== 'all') {
      galleryStatus.textContent = activeCopy.filterResults(
        activeCopy.filterNames[activeFilter],
        visibleItems.length,
      );
    }
  };

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      activeFilter = filter.dataset.galleryFilter;
      filters.forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
      filter.closest('.projects-showcase')?.querySelector('.project-gallery')?.setAttribute('data-active-filter', activeFilter);
      galleryItems.forEach((item) => {
        item.hidden = activeFilter !== 'all' && item.dataset.galleryCategory !== activeFilter;
      });
      updateGallery();
    });
  });

  const projectFilters = document.querySelectorAll('[data-project]');
  projectFilters.forEach(filter => filter.onclick = () => {
    projectFilters.forEach(button => button.setAttribute('aria-pressed', button === filter));
    document.querySelectorAll('.work-project').forEach(section => {
      section.hidden = Boolean(filter.dataset.project && section.id !== filter.dataset.project);
    });
  });
  if (lightbox) {
    let current, start;
    const move = delta => {
      const items = [...galleryItems].filter(item => !item.closest('[hidden]'));
      const index = (items.indexOf(current) + delta + items.length) % items.length;
      if (items[index]) display(items[index]);
    };
    lightbox.querySelectorAll('[data-move]').forEach(button => {
      button.onclick = () => move(Number(button.dataset.move));
    });
    lightbox.onkeydown = event => {
      if(event.key === 'ArrowLeft') move(-1);
      if(event.key === 'ArrowRight') move(1);
    };
    lightbox.ontouchstart = event => {start = event.touches[0].clientX};
    lightbox.ontouchend = event => {
      const distance = start - event.changedTouches[0].clientX;
      if(Math.abs(distance) > 48) move(Math.sign(distance));
    };
    const image = lightbox.querySelector('img');
    const caption = lightbox.querySelector('p');
    function display(item) {
        current = item;
        const thumbnail = item.querySelector('img');
        image.src = item.dataset.fullImage;
        image.alt = thumbnail.alt;
        caption.textContent = item.querySelector('.project-caption > span')?.textContent.trim() || thumbnail.alt;
        lightbox.setAttribute('aria-label', copy[language()].lightbox);
        if (!lightbox.open) lightbox.showModal();
    }
    galleryItems.forEach(item => item.onclick = () => display(item));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  if (!form) return;

  const panels = [...form.querySelectorAll('[data-wizard-panel]')];
  const progress = form.querySelector('.wizard-progress');
  const progressFill = progress.querySelector('span');
  const stepLabel = form.querySelector('[data-wizard-step-label]');
  const nextButton = form.querySelector('[data-wizard-next]');
  const backButton = form.querySelector('[data-wizard-back]');
  const resetButton = form.querySelector('[data-wizard-reset]');
  const areaInput = form.querySelector('#surfaceArea');
  const areaError = form.querySelector('[data-wizard-error="area"]');
  const estimateMessage = form.querySelector('[data-wizard-error="estimate"]');
  const whatsappLink = form.querySelector('[data-quote-message]');
  let currentStep = 1;

  const showStep = (step, { focus = true } = {}) => {
    currentStep = step;
    panels.forEach((panel) => {
      const active = Number(panel.dataset.wizardPanel) === step || panel.dataset.wizardPanel === 'result' && step === 'result';
      panel.hidden = !active;
    });
    const isResult = step === 'result';
    progress.hidden = isResult;
    stepLabel.hidden = isResult;
    if (!isResult) stepLabel.textContent = copy[language()].step(step);
    progress.setAttribute('aria-valuenow', String(isResult ? 3 : step));
    progressFill.style.width = `${isResult ? 100 : (step / 3) * 100}%`;
    backButton.hidden = step === 1;
    nextButton.hidden = isResult;
    resetButton.hidden = !isResult;
    form.querySelector('.wizard-controls').hidden = false;
    if (focus) {
      const panel = panels.find((entry) => entry.hidden === false);
      const focusTarget = isResult
        ? panel?.querySelector('.wizard-whatsapp')
        : panel?.querySelector('input:checked') || panel?.querySelector('input');
      focusTarget?.focus();
    }
  };

  const clearErrors = () => {
    areaError.hidden = true;
    areaError.textContent = '';
    estimateMessage.hidden = true;
    estimateMessage.textContent = '';
    areaInput.removeAttribute('aria-invalid');
  };

  const basis = () => form.elements.basis.value;
  const en = () => language() === 'en';
  const t = (es, english) => en() ? english : es;
  const updateArea = () => {
    const unknown = basis() === 'unknown';
    form.querySelector('#measurements').hidden = unknown;
    areaInput.disabled = unknown;
    form.querySelector('.area-label').textContent = basis() === 'floor'
      ? t('Superficie de la vivienda (m²)', 'Floor area (m²)')
      : t('Pared o techo a tratar (m²)', 'Wall or ceiling area (m²)');
  };
  const error = form.querySelector('#serviceError');
  form.addEventListener('input', (event) => {
    error.hidden = true;
    clearErrors();
    if (event.target.name === 'basis') {
      areaInput.value = '';
      updateArea();
    }
  });
  form.addEventListener('submit', event => event.preventDefault());
  const draft = form.querySelector('#draft');
  const { greeting, setMessage } = window.aravenaContact;
  const syncMessage = () => setMessage(whatsappLink, draft.value);
  let edited = false;
  draft.addEventListener('input', () => { edited = true; syncMessage(); });
  const renderQuoteSummary = () => {
    const service = form.querySelector('[name="service"]:checked');
    const label = en() ? service.dataset.labelEn : service.dataset.labelEs;
    const rate = Number(service.dataset.rate);
    const priced = basis() === 'surface' && rate > 0;
    const area = Number(areaInput.value);
    const size = area.toLocaleString(en() ? 'en-GB' : 'es-ES');
    const estimate = priced ? copy[language()].estimate(Math.round(rate * area * 100) / 100) : '';
    const summary = [
      label,
      basis() === 'unknown' ? t('Medidas por confirmar', 'Measurements pending')
        : (basis() === 'floor' ? t('Vivienda', 'Floor area') : t('Pared o techo', 'Wall or ceiling')) + ': ' + size + ' m²',
      copy[language()].condition[form.elements.condition.value],
      form.querySelector('[name=furniture]:checked')?.dataset[en() ? 'labelEn' : 'labelEs'],
      form.elements.city.value.trim(),
      form.elements.rooms.value.trim(),
      form.elements.dates.value.trim()
    ].filter(Boolean).join('\n');
    form.querySelector('[data-wizard-summary-title]').textContent = summary;
    form.querySelector('[data-wizard-estimate]').textContent = estimate || t('Valoración personalizada', 'Individual assessment');
    form.querySelector('.estimate-disclaimer').hidden = !priced;
    const message = [greeting(language()) + t('me gustaría pedir presupuesto para este trabajo.', 'I’d like a quote for this work.'), summary,
      estimate && t('Orientación inicial: ', 'Starting estimate: ') + estimate].filter(Boolean).join('\n');
    if (!edited) {
      draft.value = message;
      edited = false;
    }
    syncMessage();
  };

  nextButton.addEventListener('click', () => {
    clearErrors();
    const service = form.elements.service.value;
    if (!service) {
      error.hidden = false;
      form.querySelector('[name="service"]').focus();
      return;
    }
    if (currentStep === 2 && basis() !== 'unknown' &&
        (!areaInput.value || !areaInput.validity.valid)) {
      areaError.textContent = copy[language()].areaRequired;
      areaError.hidden = false;
      areaInput.setAttribute('aria-invalid', 'true');
      areaInput.focus();
      return;
    }
    if (currentStep < 3) return showStep(currentStep + 1);
    renderQuoteSummary();
    showStep('result');
  });

  backButton.addEventListener('click', () => {
    clearErrors();
    showStep(currentStep === 'result' ? 3 : currentStep - 1);
  });

  resetButton.addEventListener('click', () => {
    form.reset();
    edited = false;
    syncMessage();
    updateArea();
    clearErrors();
    showStep(1);
    form.querySelector('[name="service"]')?.focus();
  });

  document.addEventListener('aravena:language-changed', () => {
    updateArea();
    if (currentStep === 'result') renderQuoteSummary();
    else showStep(currentStep, { focus: false });
    updateGallery();
    if (lightbox?.open) lightbox.setAttribute('aria-label', copy[language()].lightbox);
  });

  form.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229 && event.target instanceof HTMLInputElement && event.target.type !== 'radio') {
      event.preventDefault();
      nextButton.click();
    }
  });

  updateArea();
  showStep(1, { focus: false });
})();
