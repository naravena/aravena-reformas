(() => {
  const form = document.querySelector('#quoteWizard');
  const filters = document.querySelectorAll('[data-gallery-filter]');
  const galleryItems = document.querySelectorAll('[data-gallery-item]');
  const lightbox = document.querySelector('.project-lightbox');

  const language = () => document.documentElement.lang === 'en' ? 'en' : 'es';
  const serviceCategories = {
    white: 'interior_painting',
    colour: 'colour_painting',
    ceiling: 'ceiling_painting',
    smoothing: 'wall_smoothing',
    'gotelé': 'gotelé_removal',
  };
  const categoryForService = (value) => serviceCategories[value] || 'interior_painting';
  let activeFilter = 'all';
  const galleryStatus = document.querySelector('[data-gallery-status]');
  const trackWizardEvent = (name, serviceCategory, stage) => {
    window.dispatchEvent(new CustomEvent('aravena:analytics', {
      detail: {
        name,
        params: {
          event_location: 'quote_wizard',
          service_category: categoryForService(serviceCategory),
          wizard_stage: stage
        }
      }
    }));
  };
  const copy = {
    es: {
      step: (number) => `Paso ${number} de 3`,
      areaRequired: 'Indica una superficie real entre 1 y 1.000 m² para continuar.',
      estimate: (amount) => `Desde ${amount.toLocaleString('es-ES')} € + IVA`,
      summary: (service, area, city) => `${service} · ${area} m² de superficie${city ? ` · ${city}` : ''}`,
      message: (service, area, condition, city, amount) => `Hola Aravena Reformas, quiero consultar un presupuesto.\n\nTrabajo: ${service}\nSuperficie aproximada: ${area} m² de pared o techo\nEstado: ${condition}\nLocalidad: ${city || 'Málaga'}\nOrientación publicada: desde ${amount.toLocaleString('es-ES')} € + IVA\n\n¿Podéis valorar el trabajo? Entiendo que el precio final dependerá del estado y el alcance.`,
      condition: { normal: 'Estado normal', repair: 'Necesita alguna reparación', unsure: 'No estoy seguro' },
      lightbox: 'Fotografía del proyecto ampliada',
      filterResults: (name, count) => `Se ${count === 1 ? 'muestra' : 'muestran'} ${count} ${count === 1 ? 'proyecto' : 'proyectos'} de ${name}.`,
      filterNames: { all: 'Todos', painting: 'Pintura', smoothing: 'Alisado', repairs: 'Reparaciones' },
    },
    en: {
      step: (number) => `Step ${number} of 3`,
      areaRequired: 'Enter an actual surface area between 1 and 1,000 m² to continue.',
      estimate: (amount) => `From €${amount.toLocaleString('en-GB')} + VAT`,
      summary: (service, area, city) => `${service} · ${area} m² of surface${city ? ` · ${city}` : ''}`,
      message: (service, area, condition, city, amount) => `Hello Aravena Reformas, I’d like to ask about a quote.\n\nWork: ${service}\nApproximate surface: ${area} m² of wall or ceiling\nCondition: ${condition}\nLocation: ${city || 'Málaga'}\nPublished guide price: from €${amount.toLocaleString('en-GB')} + VAT\n\nCould you assess the work? I understand the final price depends on condition and scope.`,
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

  if (lightbox) {
    const image = lightbox.querySelector('img');
    const caption = lightbox.querySelector('p');
    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const thumbnail = item.querySelector('img');
        image.src = item.dataset.fullImage;
        image.alt = thumbnail.alt;
        caption.textContent = item.querySelector('.project-caption > span')?.textContent.trim() || thumbnail.alt;
        lightbox.setAttribute('aria-label', copy[language()].lightbox);
        lightbox.showModal();
      });
    });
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
    backButton.hidden = step === 1 || isResult;
    nextButton.hidden = isResult;
    resetButton.hidden = !isResult;
    form.querySelector('.wizard-controls').hidden = false;
    if (focus) {
      const panel = panels.find((entry) => entry.hidden === false);
      const focusTarget = isResult
        ? panel?.querySelector('.wizard-whatsapp')
        : panel?.querySelector('input:not([type="radio"])') || panel?.querySelector('input[type="radio"]');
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

  const renderQuoteSummary = () => {
    const service = form.querySelector('[name="service"]:checked');
    const condition = form.querySelector('[name="condition"]:checked');
    const area = Number(areaInput.value);
    if (!service || !condition || !Number.isFinite(area) || area < 1 || area > 1000) return null;

    const amount = Number(service.dataset.rate) * area;
    const city = form.querySelector('[name="city"]').value.trim().slice(0, 80);
    const serviceLabel = service.dataset[`label${language() === 'en' ? 'En' : 'Es'}`];
    const conditionLabel = copy[language()].condition[condition.value];
    const areaLabel = area.toLocaleString(language() === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 });
    form.querySelector('[data-wizard-summary-title]').textContent = copy[language()].summary(serviceLabel, areaLabel, city);
    form.querySelector('[data-wizard-estimate]').textContent = copy[language()].estimate(amount);
    const message = copy[language()].message(serviceLabel, areaLabel, conditionLabel, city, amount);
    whatsappLink.href = `https://wa.me/34613112148?text=${encodeURIComponent(message)}`;
    whatsappLink.dataset.serviceCategory = categoryForService(service.value);
    return service.value;
  };

  nextButton.addEventListener('click', () => {
    clearErrors();
    if (currentStep === 1) {
      const selectedService = form.querySelector('[name="service"]:checked');
      if (!selectedService) {
        form.querySelector('[name="service"]')?.focus();
        return;
      }
      trackWizardEvent('quote_step_completed', selectedService.value, 1);
      showStep(2);
    } else if (currentStep === 2) {
      const area = Number(areaInput.value);
      if (!Number.isFinite(area) || area < 1 || area > 1000) {
        areaError.textContent = copy[language()].areaRequired;
        areaError.hidden = false;
        areaInput.setAttribute('aria-invalid', 'true');
        areaInput.focus();
        return;
      }
      const selectedService = form.querySelector('[name="service"]:checked');
      trackWizardEvent('quote_step_completed', selectedService?.value, 2);
      showStep(3);
    } else if (currentStep === 3) {
      const service = form.querySelector('[name="service"]:checked');
      const condition = form.querySelector('[name="condition"]:checked');
      const area = Number(areaInput.value);
      if (!service || !condition || !Number.isFinite(area) || area < 1 || area > 1000) {
        estimateMessage.textContent = copy[language()].areaRequired;
        estimateMessage.hidden = false;
        return;
      }
      const completedService = renderQuoteSummary();
      if (!completedService) {
        estimateMessage.textContent = copy[language()].areaRequired;
        estimateMessage.hidden = false;
        return;
      }
      trackWizardEvent('quote_step_completed', completedService, 3);
      trackWizardEvent('quote_completed', completedService, 3);
      showStep('result');
    }
  });

  backButton.addEventListener('click', () => {
    clearErrors();
    showStep(currentStep - 1);
  });

  resetButton.addEventListener('click', () => {
    form.reset();
    clearErrors();
    showStep(1);
    form.querySelector('[name="service"]')?.focus();
  });

  document.addEventListener('aravena:language-changed', () => {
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

  showStep(1, { focus: false });
})();
