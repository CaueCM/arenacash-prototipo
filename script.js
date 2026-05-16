/* =========================================================
   ArenaCash — Protótipo: Tela de Retenção
   Comportamento de app: navegação, modais, validação de forms.
   Vanilla JS, sem libs.
   ========================================================= */

(function () {
  'use strict';

  const body = document.body;
  const screens = document.querySelectorAll('.screen-wrapper');
  const demoToggle = document.getElementById('demo-mode-toggle');

  // Pilha de navegação — entrada inicial é "profile"
  const screenStack = [];

  // =========================================================
  // Analytics — track()
  // Helper centralizado que injeta props default e loga no console.
  // Trocar pelo SDK real quando sair do protótipo.
  // Convenções: snake_case, padrão {tela}_{ação} ou {tela}_screen
  // conforme Guia_de_Eventos_ArenaCash.pdf v1.0.
  // =========================================================
  const DEFAULT_PROPS = {
    user_id: 'usr_mock_marina',
    plan: 'pro',
    ab_variant: 'retention_screen',
  };

  function track(eventName, properties = {}) {
    const payload = {
      ...DEFAULT_PROPS,
      timestamp: new Date().toISOString(),
      ...properties,
    };
    console.log(`[track] ${eventName}`, payload);
  }

  // =========================================================
  // Navegação entre telas
  // =========================================================
  function showScreen(screenName, pushToStack = true) {
    const target = document.querySelector(
      `.screen-wrapper[data-screen="${screenName}"]`
    );
    if (!target) return;

    screens.forEach((s) => s.classList.remove('is-active'));
    target.classList.add('is-active');

    if (pushToStack) {
      // Evita duplicar tela no topo
      if (screenStack[screenStack.length - 1] !== screenName) {
        screenStack.push(screenName);
      }
    }

    closeAllModals();
    // Sobe pro topo da tela
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Eventos de visualização de tela
    if (screenName === 'profile') {
      track('profile_screen', { entry_point: 'tab_bar' });
    } else if (screenName === 'retention') {
      track('retention_screen_viewed', {
        balance_brl: 8420.50,
        pro_benefits_count: 3,
      });
    } else if (screenName === 'paused') {
      track('retention_pause_confirmed', {
        reactivation_date: '2026-06-15',
      });
    }
  }

  function goBack() {
    if (screenStack.length <= 1) return;
    const current = screenStack[screenStack.length - 1];
    // Voltar saindo da retenção é dismissal por back
    if (current === 'retention') {
      track('retention_dismissed', { dismissal_method: 'back' });
    }
    screenStack.pop();
    const previous = screenStack[screenStack.length - 1];
    showScreen(previous, false);
  }

  // "profile" é a home — sempre reseta a pilha
  function navigateTo(screenName) {
    if (screenName === 'profile') {
      screenStack.length = 0;
      showScreen(screenName, true);
    } else {
      showScreen(screenName, true);
    }
  }

  // =========================================================
  // Modais
  // =========================================================
  function openModal(modalName) {
    const modal = document.getElementById(`modal-${modalName}`);
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');

    // Foco no primeiro campo interativo
    const firstField = modal.querySelector(
      'input:not([type="hidden"]), select, textarea'
    );
    if (firstField) {
      setTimeout(() => firstField.focus(), 50);
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');

    // Reseta forms e estados
    const form = modal.querySelector('form');
    if (form) {
      form.reset();
      clearErrors(form);
    }

    modal.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
    });

    // Reseta botões que dependem de validação inline
    modal.querySelectorAll('button[data-validates]').forEach((btn) => {
      btn.disabled = true;
    });
  }

  function closeAllModals() {
    document.querySelectorAll('.modal').forEach((m) => closeModal(m));
  }

  // =========================================================
  // Toast
  // =========================================================
  let toastTimer = null;

  function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  // =========================================================
  // Validação inline
  // =========================================================
  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach((e) => (e.textContent = ''));
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));
  }

  function setError(input, message) {
    const field = input.closest('.field');
    if (field) field.classList.add('has-error');
    const errorEl = document.querySelector(`[data-error-for="${input.id}"]`);
    if (errorEl) errorEl.textContent = message;
  }

  // =========================================================
  // Maps de tracking
  // =========================================================
  // Modais que representam um caminho de retenção
  const PATH_BY_MODAL = {
    downgrade: 'downgrade',
    contact: 'contact',
    cancel: 'cancel',
  };

  // Texto do menu → chave de propriedade (snake_case)
  const MENU_ITEM_KEY = {
    'Dados pessoais': 'personal_data',
    'Plano': 'plan',
    'Segurança': 'security',
    'Notificações': 'notifications',
  };
  const HELP_ITEM_KEY = {
    'Central de ajuda': 'help_center',
    'Falar com a gente': 'contact',
  };

  // =========================================================
  // Event delegation: cliques globais
  // =========================================================
  document.addEventListener('click', (e) => {
    // --- Cliques sugeridos (fora do mapeamento atual da planilha) ---

    // Ícone de configurações no header do perfil
    if (e.target.closest('[aria-label="Configurações"]')) {
      track('profile_settings_click');
    }

    // Menu items do perfil — bloco "Conta"
    const accountMenuItem = e.target.closest(
      '.menu-list[aria-label="Configurações da conta"] .menu-item'
    );
    if (accountMenuItem) {
      const label = accountMenuItem.querySelector('.menu-item-text')?.textContent.trim();
      track('profile_menu_click', { menu_item: MENU_ITEM_KEY[label] || 'unknown' });
    }

    // Menu items do perfil — bloco "Ajuda"
    const helpMenuItem = e.target.closest(
      '.menu-list[aria-label="Ajuda e suporte"] .menu-item'
    );
    if (helpMenuItem) {
      const label = helpMenuItem.querySelector('.menu-item-text')?.textContent.trim();
      track('profile_help_click', { help_item: HELP_ITEM_KEY[label] || 'unknown' });
    }

    // Bottom tab bar
    const tabItem = e.target.closest('.bottom-tab .tab-item');
    if (tabItem) {
      const tabName = tabItem.textContent.trim().toLowerCase();
      track('tab_bar_click', { tab_name: tabName });
    }

    // --- Cliques mapeados na planilha ---

    // Link "Cancelar conta" no rodapé do perfil
    if (e.target.closest('.danger-link')) {
      track('profile_cancel_click');
    }

    // Navegação direta
    const navTo = e.target.closest('[data-nav-to]');
    if (navTo) {
      e.preventDefault();
      const target = navTo.dataset.navTo;
      const currentScreen = screenStack[screenStack.length - 1];

      // Card "Pausar 30 dias" → caminho pause
      if (target === 'paused' && navTo.classList.contains('exit-card')) {
        track('retention_path_selected', { path: 'pause' });
      }

      // × fechar na retenção → dismissed por close
      if (
        target === 'profile' &&
        currentScreen === 'retention' &&
        navTo.classList.contains('icon-btn')
      ) {
        track('retention_dismissed', { dismissal_method: 'close' });
      }

      // Botão "Entendi" na tela pausada
      if (
        target === 'profile' &&
        currentScreen === 'paused' &&
        navTo.classList.contains('btn-primary')
      ) {
        track('pause_acknowledged');
      }

      navigateTo(target);
      return;
    }

    // Voltar
    const back = e.target.closest('[data-nav-back]');
    if (back) {
      e.preventDefault();
      goBack();
      return;
    }

    // Abrir modal
    const openTrigger = e.target.closest('[data-modal-open]');
    if (openTrigger) {
      e.preventDefault();
      const modalName = openTrigger.dataset.modalOpen;

      // Cards de downgrade/contact + link "Quero cancelar mesmo assim"
      if (PATH_BY_MODAL[modalName]) {
        track('retention_path_selected', { path: PATH_BY_MODAL[modalName] });
      }

      // "Reativar antes do prazo" na tela pausada
      if (modalName === 'reactivate') {
        track('pause_reactivate_click');
      }

      openModal(modalName);
      return;
    }

    // Fechar modal (backdrop ou botão)
    const closeTrigger = e.target.closest('[data-modal-close]');
    if (closeTrigger) {
      e.preventDefault();
      closeModal(closeTrigger.closest('.modal'));
      return;
    }
  });

  // ESC fecha modal aberto
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModalEl = document.querySelector('.modal:not([hidden])');
      if (openModalEl) closeModal(openModalEl);
    }
  });

  // =========================================================
  // Modal: Downgrade (checkbox required)
  // =========================================================
  const downgradeCheckbox = document.getElementById('downgrade-confirm');
  const downgradeSubmit = document.getElementById('downgrade-submit');

  if (downgradeCheckbox && downgradeSubmit) {
    downgradeSubmit.dataset.validates = 'true';
    downgradeCheckbox.addEventListener('change', () => {
      downgradeSubmit.disabled = !downgradeCheckbox.checked;
    });

    downgradeSubmit.addEventListener('click', () => {
      if (!downgradeCheckbox.checked) return;
      track('retention_downgrade_confirmed', {
        previous_plan: 'pro',
        subscription_days_remaining: 18,
      });
      closeModal(downgradeSubmit.closest('.modal'));
      showToast('Pronto. Você é Free agora.');
      navigateTo('profile');
    });
  }

  // =========================================================
  // Modal: Falar com atendimento (form com select + textarea)
  // =========================================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(contactForm);

      const reason = document.getElementById('contact-reason');
      const message = document.getElementById('contact-message');
      let valid = true;

      if (!reason.value) {
        setError(reason, 'Escolhe um motivo.');
        track('retention_contact_validation_error', {
          field_name: 'reason',
          error_type: 'empty',
        });
        valid = false;
      }
      const trimmedMessage = message.value.trim();
      if (trimmedMessage.length < 10) {
        setError(message, 'Conta com um pouco mais de detalhe (mínimo 10 caracteres).');
        track('retention_contact_validation_error', {
          field_name: 'message',
          error_type: trimmedMessage.length === 0 ? 'empty' : 'too_short',
        });
        valid = false;
      }

      if (!valid) return;

      track('retention_contact_opened', {
        contact_reason: reason.value,
        message_length: trimmedMessage.length,
      });
      closeModal(contactForm.closest('.modal'));
      showToast('Chat aberto. Cancelamento em espera.');
      navigateTo('profile');
    });

    // Limpa erro do campo ao corrigir
    contactForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        const wrapper = field.closest('.field');
        if (wrapper && wrapper.classList.contains('has-error')) {
          wrapper.classList.remove('has-error');
          const errorEl = document.querySelector(
            `[data-error-for="${field.id}"]`
          );
          if (errorEl) errorEl.textContent = '';
        }
      });
    });
  }

  // =========================================================
  // Modal: Cancelar mesmo assim (digite CANCELAR)
  // =========================================================
  const cancelInput = document.getElementById('cancel-confirm-input');
  const cancelSubmit = document.getElementById('cancel-submit');
  const cancelForm = document.getElementById('cancel-form');

  if (cancelInput && cancelSubmit && cancelForm) {
    cancelSubmit.dataset.validates = 'true';

    cancelInput.addEventListener('input', () => {
      cancelSubmit.disabled = cancelInput.value !== 'CANCELAR';
    });

    cancelForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cancelInput.value !== 'CANCELAR') return;
      track('retention_cancel_proceeded');
      closeModal(cancelForm.closest('.modal'));
      showToast('Conta cancelada.');
      navigateTo('profile');
    });
  }

  // =========================================================
  // Modal: Reativar antes do prazo
  // =========================================================
  const reactivateSubmit = document.getElementById('reactivate-submit');
  if (reactivateSubmit) {
    reactivateSubmit.addEventListener('click', () => {
      track('pause_reactivate_confirmed', {
        days_into_pause: 8,
      });
      closeModal(reactivateSubmit.closest('.modal'));
      showToast('Conta reativada.');
      navigateTo('profile');
    });
  }

  // =========================================================
  // Demo mode toggle
  // =========================================================
  function setMode(demoOn) {
    body.classList.toggle('demo-mode', demoOn);
    body.classList.toggle('app-mode', !demoOn);
    // Em modo demo, mostra todas as telas (sem is-active filtrando)
    if (demoOn) {
      screens.forEach((s) => s.classList.remove('is-active'));
    } else {
      // Volta pra home ao sair do modo demo
      screenStack.length = 0;
      showScreen('profile', true);
    }
  }

  if (demoToggle) {
    demoToggle.addEventListener('change', () => setMode(demoToggle.checked));
  }

  // =========================================================
  // Init
  // =========================================================
  setMode(false);
})();
