(function () {
  'use strict';

  var VALID_THEMES = ['barber', 'estetica', 'clasico', 'natural'];
  var DEFAULT_THEME = 'barber';
  var DEFAULT_NAME = 'Tu Salón';
  var DEMO_NAME_KEY = 'demoNombre';
  var AVAILABLE_HOURS = ['10:00', '11:00', '12:30', '16:30', '18:00', '19:30'];
  var WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  var params = new URLSearchParams(window.location.search);

  function resolveInitialName() {
    var urlName = params.get('n');
    if (typeof urlName === 'string' && urlName.trim().length > 0) {
      var cleanUrlName = urlName.trim();
      try {
        localStorage.setItem(DEMO_NAME_KEY, cleanUrlName);
      } catch (err) {
        // Ignorar si localStorage no está disponible
      }
      return cleanUrlName;
    }

    try {
      var storedName = localStorage.getItem(DEMO_NAME_KEY);
      if (typeof storedName === 'string' && storedName.trim().length > 0) {
        return storedName.trim();
      }
    } catch (err) {
      // Ignorar si localStorage no está disponible
    }

    return DEFAULT_NAME;
  }

  var state = {
    tema: sanitizeTheme(params.get('tema')),
    nombre: resolveInitialName()
  };

  function sanitizeTheme(value) {
    if (value && VALID_THEMES.indexOf(value) !== -1) {
      return value;
    }
    return DEFAULT_THEME;
  }

  function sanitizeName(value) {
    if (typeof value === 'string') {
      var trimmed = value.trim();
      if (trimmed.length > 0) {
        return trimmed;
      }
    }
    return DEFAULT_NAME;
  }

  function buildBaseQuery() {
    var q = new URLSearchParams();
    q.set('tema', state.tema);
    q.set('n', state.nombre);
    return q.toString();
  }

  function syncUrl() {
    var nextParams = new URLSearchParams(window.location.search);
    nextParams.set('tema', state.tema);
    nextParams.set('n', state.nombre);
    var nextUrl = window.location.pathname + '?' + nextParams.toString();
    window.history.replaceState(null, '', nextUrl);
  }

  function propagateLinks() {
    var links = document.querySelectorAll('a[data-nav-link]');
    for (var i = 0; i < links.length; i++) {
      var rawHref = links[i].getAttribute('data-base-href') || links[i].getAttribute('href');
      links[i].setAttribute('data-base-href', rawHref);
      var parts = rawHref.split('?');
      var basePath = parts[0];
      var linkParams = new URLSearchParams(parts[1] || '');
      linkParams.set('tema', state.tema);
      linkParams.set('n', state.nombre);
      links[i].setAttribute('href', basePath + '?' + linkParams.toString());
    }
  }

  function applyTheme() {
    document.body.setAttribute('data-tema', state.tema);

    var dots = document.querySelectorAll('.theme-dot[data-set-tema]');
    for (var i = 0; i < dots.length; i++) {
      var dotTheme = dots[i].getAttribute('data-set-tema');
      if (dotTheme === state.tema) {
        dots[i].classList.add('is-active');
        dots[i].setAttribute('aria-pressed', 'true');
      } else {
        dots[i].classList.remove('is-active');
        dots[i].setAttribute('aria-pressed', 'false');
      }
    }

    updateThemeImages();
    propagateLinks();
  }

  function applyBrandName() {
    var nameEls = document.querySelectorAll('[data-brand-name]');
    for (var i = 0; i < nameEls.length; i++) {
      nameEls[i].textContent = state.nombre;
    }
    propagateLinks();
  }

  function updateThemeImages() {
    var cards = document.querySelectorAll('.photo-card[data-photo-index]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var idx = card.getAttribute('data-photo-index');
      var path = 'img/' + state.tema + '/imagen_' + state.tema + '_foto' + idx + '.webp';
      var img = card.querySelector('img');
      var fallback = card.querySelector('.photo-fallback');

      if (fallback) {
        fallback.textContent = path;
      }

      if (img) {
        card.classList.remove('is-fallback');
        img.alt = 'Muestra ' + idx + ' de ' + state.nombre;
        img.src = path;
      }
    }
  }

  function initThemeSwitcher() {
    var dots = document.querySelectorAll('.theme-dot[data-set-tema]');
    for (var i = 0; i < dots.length; i++) {
      dots[i].addEventListener('click', function () {
        var nextTheme = sanitizeTheme(this.getAttribute('data-set-tema'));
        if (nextTheme === state.tema) return;
        state.tema = nextTheme;
        applyTheme();
        syncUrl();
      });
    }
  }

  function initInlineNameEditor() {
    var titleEl = document.getElementById('brand-name');
    if (!titleEl) return;

    var editing = false;
    var lastTap = 0;

    function startEditing() {
      if (editing) return;
      editing = true;

      var wrap = titleEl.parentElement;
      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'brand-name-input';
      input.value = state.nombre;
      input.maxLength = 40;
      input.setAttribute('aria-label', 'Nombre del negocio');

      titleEl.hidden = true;
      wrap.appendChild(input);
      input.focus();
      input.select();

      function commit(save) {
        if (!editing) return;
        editing = false;

        if (save) {
          state.nombre = sanitizeName(input.value);
          try {
            localStorage.setItem(DEMO_NAME_KEY, state.nombre);
          } catch (err) {
            // Ignorar si localStorage no está disponible
          }
          applyBrandName();
          syncUrl();
        }

        if (input.parentElement) {
          input.parentElement.removeChild(input);
        }
        titleEl.hidden = false;
      }

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          commit(false);
        }
      });

      input.addEventListener('blur', function () {
        commit(true);
      });
    }

    titleEl.addEventListener('dblclick', function (e) {
      e.preventDefault();
      startEditing();
    });

    titleEl.addEventListener('touchend', function (e) {
      var now = Date.now();
      if (now - lastTap > 0 && now - lastTap < 350) {
        e.preventDefault();
        lastTap = 0;
        startEditing();
      } else {
        lastTap = now;
      }
    });
  }

  var KEY_APPOINTMENTS = 'reservas_demo_citas';
  var KEY_BLOCKS = 'reservas_demo_bloqueos';
  var KEY_NOSHOWS = 'reservas_demo_faltas';
  var KEY_STAMPS = 'reservas_demo_sellos';
  var KEY_ACTIVE = 'reservas_demo_cita_activa';
  var KEY_SEEDED = 'reservas_demo_seeded';

  function formatDateKey(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Ignorar si localStorage no está disponible
    }
  }

  function getCurrentWeekDates() {
    var now = new Date();
    var day = now.getDay();
    var diffToMonday = day === 0 ? -6 : 1 - day;
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    var week = [];
    var shortNames = ['L', 'M', 'X', 'J', 'V', 'S'];
    for (var i = 0; i < 6; i++) {
      var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      week.push({
        date: d,
        dateKey: formatDateKey(d),
        short: shortNames[i],
        dayNum: String(d.getDate())
      });
    }
    return week;
  }

  function seedDemoDataIfNeeded() {
    if (localStorage.getItem(KEY_SEEDED) === '1') return;

    var week = getCurrentWeekDates();
    var existing = readJson(KEY_APPOINTMENTS, []);
    var faltas = readJson(KEY_NOSHOWS, {});

    var demoTemplates = [
      { dayIdx: 0, hora: '10:00', cliente: 'Carlos Ruiz', tel: '611223344', estado: 'completada' },
      { dayIdx: 0, hora: '12:30', cliente: 'Javier Martín', tel: '622334455', estado: 'completada' },
      { dayIdx: 1, hora: '11:00', cliente: 'Lucía Gómez', tel: '633445566', estado: 'cancelada' },
      { dayIdx: 1, hora: '18:00', cliente: 'Marcos López', tel: '644556677', estado: 'no_presentado' },
      { dayIdx: 2, hora: '10:00', cliente: 'Elena Navarro', tel: '655667788', estado: 'completada' },
      { dayIdx: 2, hora: '16:30', cliente: 'Pablo Sánchez', tel: '666778899', estado: 'activa' },
      { dayIdx: 3, hora: '11:00', cliente: 'Marcos López', tel: '644556677', estado: 'activa' },
      { dayIdx: 3, hora: '19:30', cliente: 'Sofía Díaz', tel: '677889900', estado: 'activa' },
      { dayIdx: 4, hora: '12:30', cliente: 'Hugo Torres', tel: '688990011', estado: 'activa' },
      { dayIdx: 4, hora: '18:00', cliente: 'Ana Vidal', tel: '699001122', estado: 'activa' },
      { dayIdx: 5, hora: '10:00', cliente: 'David Mora', tel: '612987654', estado: 'activa' },
      { dayIdx: 5, hora: '11:00', cliente: 'Nuria Castro', tel: '623876543', estado: 'activa' }
    ];

    for (var i = 0; i < demoTemplates.length; i++) {
      var tpl = demoTemplates[i];
      var dk = week[tpl.dayIdx].dateKey;
      var conflict = existing.some(function (c) {
        return c.dateKey === dk && c.hora === tpl.hora && c.estado !== 'cancelada';
      });
      if (!conflict) {
        existing.push({
          id: 'demo-' + dk + '-' + tpl.hora,
          dateKey: dk,
          diaLabel: week[tpl.dayIdx].short + ' ' + week[tpl.dayIdx].dayNum,
          hora: tpl.hora,
          cliente: tpl.cliente,
          tel: tpl.tel,
          estado: tpl.estado
        });
      }
    }

    if (!faltas['644556677']) {
      faltas['644556677'] = 1;
    }

    writeJson(KEY_APPOINTMENTS, existing);
    writeJson(KEY_NOSHOWS, faltas);
    localStorage.setItem(KEY_SEEDED, '1');
  }

  function isSlotBlocked(dateKey, hour) {
    var blocks = readJson(KEY_BLOCKS, []);
    return blocks.some(function (b) {
      return b.dateKey === dateKey && b.hora === hour;
    });
  }

  function isSlotOccupied(dateKey, hour, excludeId) {
    var citas = readJson(KEY_APPOINTMENTS, []);
    return citas.some(function (c) {
      return c.dateKey === dateKey && c.hora === hour && c.estado === 'activa' && c.id !== excludeId;
    });
  }

  function getNextFourDays() {
    var days = [];
    var today = new Date();

    for (var i = 0; i < 4; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var label;
      if (i === 0) {
        label = 'Hoy';
      } else if (i === 1) {
        label = 'Mañana';
      } else {
        label = WEEKDAYS_SHORT[d.getDay()];
      }
      var num = String(d.getDate());
      days.push({
        label: label,
        num: num,
        fullLabel: label + ' ' + num,
        dateKey: formatDateKey(d)
      });
    }

    return days;
  }

  function initBookingPage() {
    var daysContainer = document.getElementById('days-row');
    var hoursContainer = document.getElementById('hours-grid');
    var form = document.getElementById('booking-form');

    if (!daysContainer || !hoursContainer || !form) return;

    var isReschedule = params.get('modo') === 'cambiar';
    var activeBookingRaw = localStorage.getItem('reservas_demo_cita_activa');
    var activeBooking = null;
    if (isReschedule && activeBookingRaw) {
      try {
        activeBooking = JSON.parse(activeBookingRaw);
      } catch (err) {
        activeBooking = null;
      }
    }
    if (!activeBooking || !activeBooking.dia || !activeBooking.hora) {
      isReschedule = false;
    }

    var days = getNextFourDays();
    var selectedDayObj = days[0];
    if (isReschedule) {
      for (var dIdx = 0; dIdx < days.length; dIdx++) {
        if (days[dIdx].fullLabel === activeBooking.dia || days[dIdx].dateKey === activeBooking.dateKey) {
          selectedDayObj = days[dIdx];
          break;
        }
      }
    }
    var selectedDay = isReschedule ? (activeBooking.dia || selectedDayObj.fullLabel) : selectedDayObj.fullLabel;
    var selectedDateKey = isReschedule ? (activeBooking.dateKey || selectedDayObj.dateKey) : selectedDayObj.dateKey;
    var selectedHour = null;

    var banner = document.getElementById('current-booking-banner');
    var bannerText = document.getElementById('current-booking-text');
    var modeTitle = document.getElementById('booking-mode-title');
    var rescheduleActions = document.getElementById('reschedule-actions');
    var confirmRescheduleBtn = document.getElementById('confirm-reschedule-btn');

    if (isReschedule) {
      form.hidden = true;
      if (banner && bannerText) {
        bannerText.textContent = activeBooking.dia + ' · ' + activeBooking.hora;
        banner.hidden = false;
      }
      if (modeTitle) {
        modeTitle.textContent = 'Elige nuevo día y hora';
      }
      if (rescheduleActions) {
        rescheduleActions.hidden = false;
      }
    }

    function renderDays() {
      daysContainer.innerHTML = '';
      for (var i = 0; i < days.length; i++) {
        (function (dayObj) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'day-btn' + (selectedDateKey === dayObj.dateKey ? ' is-selected' : '');
          btn.innerHTML =
            '<span class="day-name">' + dayObj.label + '</span>' +
            '<span class="day-num">' + dayObj.num + '</span>';

          btn.addEventListener('click', function () {
            selectedDay = dayObj.fullLabel;
            selectedDateKey = dayObj.dateKey;
            if (isReschedule && selectedDateKey === activeBooking.dateKey && selectedHour === activeBooking.hora) {
              selectedHour = null;
            }
            renderDays();
            renderHours();
            updateFormVisibility();
          });

          daysContainer.appendChild(btn);
        })(days[i]);
      }
    }

    function renderHours() {
      hoursContainer.innerHTML = '';
      for (var i = 0; i < AVAILABLE_HOURS.length; i++) {
        (function (hour) {
          var isCurrentSlot = isReschedule && selectedDay === activeBooking.dia && hour === activeBooking.hora;
          var isUnavailable = !isCurrentSlot && (isSlotBlocked(selectedDateKey, hour) || isSlotOccupied(selectedDateKey, hour, activeBooking && activeBooking.id));
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hour-btn';
          if (isCurrentSlot) {
            btn.classList.add('is-current');
            btn.disabled = true;
            btn.textContent = hour + ' Actual';
          } else if (isUnavailable) {
            btn.classList.add('is-current');
            btn.disabled = true;
            btn.textContent = hour;
          } else {
            if (selectedHour === hour) {
              btn.classList.add('is-selected');
            }
            btn.textContent = hour;
            btn.addEventListener('click', function () {
              selectedHour = hour;
              renderHours();
              updateFormVisibility();
            });
          }

          hoursContainer.appendChild(btn);
        })(AVAILABLE_HOURS[i]);
      }
    }

    function updateFormVisibility() {
      if (isReschedule) {
        if (confirmRescheduleBtn) {
          var isDifferent = Boolean(selectedDay && selectedHour && !(selectedDay === activeBooking.dia && selectedHour === activeBooking.hora));
          confirmRescheduleBtn.disabled = !isDifferent;
        }
        return;
      }

      if (selectedDay && selectedHour) {
        var wasHidden = form.hidden;
        form.hidden = false;
        if (wasHidden) {
          form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }

    renderDays();
    renderHours();

    if (isReschedule && confirmRescheduleBtn) {
      confirmRescheduleBtn.addEventListener('click', function () {
        if (!selectedDay || !selectedHour) return;
        var citas = readJson(KEY_APPOINTMENTS, []);
        for (var i = 0; i < citas.length; i++) {
          if (citas[i].id === activeBooking.id) {
            citas[i].dateKey = selectedDateKey;
            citas[i].diaLabel = selectedDay;
            citas[i].hora = selectedHour;
          }
        }
        writeJson(KEY_APPOINTMENTS, citas);

        activeBooking.dia = selectedDay;
        activeBooking.dateKey = selectedDateKey;
        activeBooking.hora = selectedHour;
        writeJson(KEY_ACTIVE, activeBooking);
        window.location.href = 'confirmada.html?' + buildBaseQuery();
      });

      initCancelModal(activeBooking);
    }

    var nameInput = document.getElementById('client-name');
    var phoneInput = document.getElementById('client-phone');
    var nameError = document.getElementById('error-name');
    var phoneError = document.getElementById('error-phone');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (isReschedule || !selectedDay || !selectedHour) return;

      var clientName = nameInput.value.trim();
      var clientPhone = phoneInput.value.trim();
      var digitsOnly = normalizePhone(clientPhone);
      var valid = true;

      nameError.textContent = '';
      phoneError.textContent = '';

      if (clientName.length < 2) {
        nameError.textContent = 'Escribe tu nombre';
        nameInput.focus();
        valid = false;
      } else if (digitsOnly.length < 6) {
        phoneError.textContent = 'Escribe un teléfono válido';
        phoneInput.focus();
        valid = false;
      }

      if (!valid) return;

      var bookingId = 'cita-' + Date.now();
      var citas = readJson(KEY_APPOINTMENTS, []);
      citas.push({
        id: bookingId,
        dateKey: selectedDateKey,
        diaLabel: selectedDay,
        hora: selectedHour,
        cliente: clientName,
        tel: clientPhone,
        estado: 'activa'
      });
      writeJson(KEY_APPOINTMENTS, citas);

      writeJson(KEY_ACTIVE, {
        id: bookingId,
        negocio: state.nombre,
        dateKey: selectedDateKey,
        dia: selectedDay,
        hora: selectedHour,
        cliente: clientName,
        tel: clientPhone
      });

      var nextParams = new URLSearchParams();
      nextParams.set('tema', state.tema);
      nextParams.set('n', state.nombre);
      nextParams.set('dia', selectedDay);
      nextParams.set('hora', selectedHour);
      nextParams.set('cliente', clientName);
      nextParams.set('tel', clientPhone);

      window.location.href = 'confirmada.html?' + nextParams.toString();
    });
  }

  function initCancelModal(activeBooking) {
    var openBtn = document.getElementById('open-cancel-modal-btn');
    var modal = document.getElementById('cancel-modal');
    var modalText = document.getElementById('cancel-modal-text');
    var keepBtn = document.getElementById('keep-booking-btn');
    var confirmBtn = document.getElementById('confirm-cancel-btn');
    var cancelledCard = document.getElementById('reservar-cancelled-card');
    var banner = document.getElementById('current-booking-banner');
    var daySection = document.getElementById('day-section');
    var hourSection = document.getElementById('hour-section');
    var rescheduleActions = document.getElementById('reschedule-actions');

    if (!openBtn || !modal || !modalText || !keepBtn || !confirmBtn || !cancelledCard) return;

    openBtn.addEventListener('click', function () {
      modalText.textContent = '¿Seguro que quieres cancelar tu cita del ' + activeBooking.dia + ' a las ' + activeBooking.hora + '?';
      modal.hidden = false;
      keepBtn.focus();
    });

    keepBtn.addEventListener('click', function () {
      modal.hidden = true;
    });

    confirmBtn.addEventListener('click', function () {
      var citas = readJson(KEY_APPOINTMENTS, []);
      for (var i = 0; i < citas.length; i++) {
        if (citas[i].id === activeBooking.id) {
          citas[i].estado = 'cancelada';
        }
      }
      writeJson(KEY_APPOINTMENTS, citas);
      localStorage.removeItem(KEY_ACTIVE);
      modal.hidden = true;
      if (banner) banner.hidden = true;
      if (daySection) daySection.hidden = true;
      if (hourSection) hourSection.hidden = true;
      if (rescheduleActions) rescheduleActions.hidden = true;
      cancelledCard.hidden = false;
    });
  }

  function initConfirmationPage() {
    var ticketDay = document.getElementById('ticket-day');
    var ticketHour = document.getElementById('ticket-hour');
    var ticketClient = document.getElementById('ticket-client');

    if (!ticketDay || !ticketHour) return;

    var storedBooking = null;
    try {
      storedBooking = JSON.parse(localStorage.getItem('reservas_demo_cita_activa') || 'null');
    } catch (err) {
      storedBooking = null;
    }

    var dia = params.get('dia') || (storedBooking && storedBooking.dia) || 'Hoy';
    var hora = params.get('hora') || (storedBooking && storedBooking.hora) || '10:00';
    var cliente = params.get('cliente') || (storedBooking && storedBooking.cliente) || 'Cliente';

    ticketDay.textContent = dia;
    ticketHour.textContent = hora;
    if (ticketClient) {
      ticketClient.textContent = cliente;
    }

    localStorage.setItem('reservas_demo_cita_activa', JSON.stringify({
      negocio: state.nombre,
      dia: dia,
      hora: hora,
      cliente: cliente
    }));

    updateGoogleCalendarLink(dia, hora);
    initLoyaltyCard();
  }

  function formatGCalDate(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    var hh = String(date.getHours()).padStart(2, '0');
    var mm = String(date.getMinutes()).padStart(2, '0');
    return '' + y + m + d + 'T' + hh + mm + '00';
  }

  function updateGoogleCalendarLink(dia, hora) {
    var gcalLink = document.getElementById('gcal-link');
    if (!gcalLink) return;

    var now = new Date();
    var targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var dayMatch = dia.match(/\d+/);
    if (dayMatch) {
      var dayNum = parseInt(dayMatch[0], 10);
      if (dayNum < now.getDate()) {
        targetDate.setMonth(targetDate.getMonth() + 1);
      }
      targetDate.setDate(dayNum);
    }

    var timeParts = hora.split(':');
    var hours = parseInt(timeParts[0], 10) || 10;
    var mins = parseInt(timeParts[1], 10) || 0;
    targetDate.setHours(hours, mins, 0, 0);

    var endDate = new Date(targetDate.getTime() + 30 * 60000);

    var gcalParams = new URLSearchParams();
    gcalParams.set('action', 'TEMPLATE');
    gcalParams.set('text', 'Cita en ' + state.nombre);
    gcalParams.set('dates', formatGCalDate(targetDate) + '/' + formatGCalDate(endDate));
    gcalParams.set('details', 'Reserva confirmada en ' + state.nombre + ' (' + dia + ' a las ' + hora + ').');

    gcalLink.href = 'https://calendar.google.com/calendar/render?' + gcalParams.toString();
  }

  function initManageBooking() {
    var manageBtn = document.getElementById('manage-booking-btn');
    var manageCard = document.getElementById('manage-card');
    var cancelBtn = document.getElementById('cancel-booking-btn');
    var cancelledCard = document.getElementById('cancelled-card');
    var confirmActions = document.getElementById('confirm-actions');

    if (!manageBtn || !manageCard || !cancelBtn || !cancelledCard) return;

    manageBtn.addEventListener('click', function () {
      manageCard.hidden = !manageCard.hidden;
      if (!manageCard.hidden) {
        manageCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    cancelBtn.addEventListener('click', function () {
      localStorage.removeItem('reservas_demo_cita_activa');
      manageCard.hidden = true;
      if (confirmActions) {
        confirmActions.hidden = true;
      }
      cancelledCard.hidden = false;
      cancelledCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function initLoyaltyCard() {
    var headerEl = document.getElementById('loyalty-header');
    var gridEl = document.getElementById('loyalty-grid');
    if (!headerEl || !gridEl) return;

    var STORAGE_KEY = 'reservas_demo_sellos';
    var totalStamps = 10;
    var stored = localStorage.getItem(STORAGE_KEY);
    var completed = stored !== null ? parseInt(stored, 10) : 3;

    if (isNaN(completed) || completed < 0 || completed >= totalStamps) {
      completed = 3;
    }

    localStorage.setItem(STORAGE_KEY, String(completed));

    var remaining = totalStamps - completed;
    headerEl.textContent = 'En ' + remaining + ' visitas un 50% de descuento';

    gridEl.innerHTML = '';
    for (var i = 1; i <= totalStamps; i++) {
      var circle = document.createElement('div');
      circle.className = 'stamp-circle';
      circle.setAttribute('role', 'listitem');

      if (i <= completed) {
        circle.classList.add('is-completed');
      }

      if (i === totalStamps) {
        circle.classList.add('is-reward');
        circle.innerHTML = '<span>50%</span>';
        circle.setAttribute('aria-label', 'Visita 10: 50% de descuento');
      } else {
        circle.textContent = String(i);
        circle.setAttribute('aria-label', 'Visita ' + i + (i <= completed ? ' completada' : ' pendiente'));
      }

      gridEl.appendChild(circle);
    }
  }

  function initLogoUpload() {
    var DEMO_LOGO_KEY = 'demoLogo';
    var savedLogo = localStorage.getItem(DEMO_LOGO_KEY);

    function renderLogo(dataUrl) {
      var slots = document.querySelectorAll('.brand-logo-slot');
      var svgs = document.querySelectorAll('.brand-logo-svg');
      var imgs = document.querySelectorAll('.brand-logo-img');
      var hasLogo = Boolean(dataUrl);

      for (var s = 0; s < slots.length; s++) {
        slots[s].classList.toggle('has-logo', hasLogo);
      }
      for (var i = 0; i < imgs.length; i++) {
        if (hasLogo) {
          imgs[i].src = dataUrl;
          imgs[i].hidden = false;
          imgs[i].style.display = 'block';
        } else {
          imgs[i].hidden = true;
          imgs[i].style.display = 'none';
        }
      }
      for (var j = 0; j < svgs.length; j++) {
        svgs[j].hidden = hasLogo;
        svgs[j].style.display = hasLogo ? 'none' : '';
      }
    }

    if (savedLogo) {
      renderLogo(savedLogo);
    }

    var triggers = document.querySelectorAll('[data-logo-trigger]');
    var inputs = document.querySelectorAll('[data-logo-input]');

    for (var i = 0; i < triggers.length; i++) {
      (function (idx) {
        triggers[idx].addEventListener('click', function () {
          if (inputs[idx]) {
            inputs[idx].click();
          }
        });
      })(i);
    }

    for (var k = 0; k < inputs.length; k++) {
      inputs[k].addEventListener('change', function () {
        var file = this.files && this.files[0];
        if (!file) return;

        var reader = new FileReader();
        reader.onload = function (e) {
          var img = new Image();
          img.onload = function () {
            var maxSide = 256;
            var w = img.width;
            var h = img.height;
            if (w > h && w > maxSide) {
              h = Math.round((h * maxSide) / w);
              w = maxSide;
            } else if (h >= w && h > maxSide) {
              w = Math.round((w * maxSide) / h);
              h = maxSide;
            }

            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);

            var dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            try {
              localStorage.setItem(DEMO_LOGO_KEY, dataUrl);
            } catch (err) {
              // Ignorar si localStorage está lleno
            }
            renderLogo(dataUrl);
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
        this.value = '';
      });
    }
  }

  function initAdminPage() {
    var weekGrid = document.getElementById('admin-week-grid');
    var monthGrid = document.getElementById('admin-month-grid');
    var agendaList = document.getElementById('admin-agenda-list');
    var chartEl = document.getElementById('admin-chart');

    if (!weekGrid || !monthGrid || !agendaList || !chartEl) return;

    seedDemoDataIfNeeded();

    var weekDates = getCurrentWeekDates();
    var todayKey = formatDateKey(new Date());
    var selectedDateKey = weekDates.some(function (w) { return w.dateKey === todayKey; }) ? todayKey : weekDates[0].dateKey;
    var calendarMode = 'week';
    var agendaFilter = 'all';
    var pendingManualHour = null;

    var toggleBtn = document.getElementById('toggle-calendar-view');
    var calendarHeading = document.getElementById('calendar-heading');
    var agendaTitle = document.getElementById('agenda-day-title');
    var filterBtns = document.querySelectorAll('[data-agenda-filter]');

    var modal = document.getElementById('admin-book-modal');
    var modalForm = document.getElementById('admin-book-form');
    var modalTitle = document.getElementById('admin-book-title');
    var modalNameInput = document.getElementById('admin-client-name');
    var modalPhoneInput = document.getElementById('admin-client-phone');
    var modalNameErr = document.getElementById('admin-error-name');
    var modalCancelBtn = document.getElementById('admin-book-cancel');

    function getFreeCountForDate(dateKey) {
      var citas = readJson(KEY_APPOINTMENTS, []);
      var blocks = readJson(KEY_BLOCKS, []);
      var busy = 0;
      for (var i = 0; i < AVAILABLE_HOURS.length; i++) {
        var h = AVAILABLE_HOURS[i];
        var hasCita = citas.some(function (c) {
          return c.dateKey === dateKey && c.hora === h && c.estado !== 'cancelada';
        });
        var hasBlock = blocks.some(function (b) {
          return b.dateKey === dateKey && b.hora === h;
        });
        if (hasCita || hasBlock) {
          busy++;
        }
      }
      return AVAILABLE_HOURS.length - busy;
    }

    function renderKPIsAndChart() {
      var citas = readJson(KEY_APPOINTMENTS, []);
      var weekKeys = weekDates.map(function (w) { return w.dateKey; });
      var weekCitas = citas.filter(function (c) { return weekKeys.indexOf(c.dateKey) !== -1; });

      var totalWeek = weekCitas.filter(function (c) { return c.estado !== 'cancelada'; }).length;
      var cancelled = weekCitas.filter(function (c) { return c.estado === 'cancelada'; }).length;
      var noShow = weekCitas.filter(function (c) { return c.estado === 'no_presentado'; }).length;

      document.getElementById('kpi-total').textContent = String(totalWeek);
      document.getElementById('kpi-cancelled').textContent = String(cancelled);
      document.getElementById('kpi-noshow').textContent = String(noShow);

      var counts = weekDates.map(function (w) {
        return weekCitas.filter(function (c) {
          return c.dateKey === w.dateKey && c.estado !== 'cancelada';
        }).length;
      });
      var maxCount = Math.max.apply(null, counts.concat([1]));

      chartEl.innerHTML = '';
      for (var i = 0; i < weekDates.length; i++) {
        var pct = Math.round((counts[i] / maxCount) * 100);
        var col = document.createElement('div');
        col.className = 'bar-col';
        col.innerHTML =
          '<span class="bar-count">' + counts[i] + '</span>' +
          '<div class="bar-track"><div class="bar-fill" style="height:' + pct + '%"></div></div>' +
          '<span class="bar-label">' + weekDates[i].short + '</span>';
        chartEl.appendChild(col);
      }
    }

    function renderCalendar() {
      if (calendarMode === 'week') {
        weekGrid.hidden = false;
        monthGrid.hidden = true;
        if (calendarHeading) calendarHeading.textContent = 'Esta semana';
        if (toggleBtn) toggleBtn.textContent = 'Ver mes';

        weekGrid.innerHTML = '';
        for (var i = 0; i < weekDates.length; i++) {
          (function (w) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'admin-day-btn' + (selectedDateKey === w.dateKey ? ' is-selected' : '');
            var free = getFreeCountForDate(w.dateKey);
            btn.innerHTML =
              '<span class="admin-day-name">' + w.short + '</span>' +
              '<span class="admin-day-num">' + w.dayNum + '</span>' +
              '<span class="admin-day-free">' + free + ' lib</span>';
            btn.addEventListener('click', function () {
              selectedDateKey = w.dateKey;
              renderAll();
            });
            weekGrid.appendChild(btn);
          })(weekDates[i]);
        }
      } else {
        weekGrid.hidden = true;
        monthGrid.hidden = false;
        var refParts = selectedDateKey.split('-');
        var year = parseInt(refParts[0], 10);
        var month = parseInt(refParts[1], 10) - 1;
        var monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        if (calendarHeading) calendarHeading.textContent = monthNames[month] + ' ' + year;
        if (toggleBtn) toggleBtn.textContent = 'Ver semana';

        monthGrid.innerHTML = '';
        var headers = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
        for (var h = 0; h < headers.length; h++) {
          var lbl = document.createElement('span');
          lbl.className = 'month-weekday';
          lbl.textContent = headers[h];
          monthGrid.appendChild(lbl);
        }

        var firstDay = new Date(year, month, 1).getDay();
        var offset = firstDay === 0 ? 6 : firstDay - 1;
        for (var e = 0; e < offset; e++) {
          var empty = document.createElement('span');
          empty.className = 'month-day-btn is-empty';
          monthGrid.appendChild(empty);
        }

        var daysInMonth = new Date(year, month + 1, 0).getDate();
        for (var d = 1; d <= daysInMonth; d++) {
          (function (dayNum) {
            var dk = formatDateKey(new Date(year, month, dayNum));
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'month-day-btn' + (selectedDateKey === dk ? ' is-selected' : '');
            btn.textContent = String(dayNum);
            btn.addEventListener('click', function () {
              selectedDateKey = dk;
              renderAll();
            });
            monthGrid.appendChild(btn);
          })(d);
        }
      }
    }

    function renderAgenda() {
      var citas = readJson(KEY_APPOINTMENTS, []);
      var blocks = readJson(KEY_BLOCKS, []);
      var faltas = readJson(KEY_NOSHOWS, {});

      if (agendaTitle) {
        var parts = selectedDateKey.split('-');
        agendaTitle.textContent = 'Agenda · ' + parts[2] + '/' + parts[1];
      }

      agendaList.innerHTML = '';
      var renderedCount = 0;

      for (var i = 0; i < AVAILABLE_HOURS.length; i++) {
        (function (hour) {
          var cita = null;
          for (var c = 0; c < citas.length; c++) {
            if (citas[c].dateKey === selectedDateKey && citas[c].hora === hour && citas[c].estado !== 'cancelada') {
              cita = citas[c];
              break;
            }
          }
          var isBlocked = blocks.some(function (b) {
            return b.dateKey === selectedDateKey && b.hora === hour;
          });

          if (agendaFilter === 'occupied' && !cita) return;

          renderedCount++;
          var card = document.createElement('div');
          card.className = 'slot-card';

          if (cita) {
            var statusLabel = cita.estado === 'completada' ? 'Completada' : (cita.estado === 'no_presentado' ? 'No presentado' : 'Confirmada');
            var cleanTel = normalizePhone(cita.tel);
            var priorNoShows = cleanTel ? (faltas[cleanTel] || 0) : 0;

            var topHtml =
              '<div class="slot-top">' +
                '<span class="slot-hour">' + hour + '</span>' +
                '<span class="slot-status' + (cita.estado === 'activa' ? ' is-accent' : '') + '">' + statusLabel + '</span>' +
              '</div>';

            var badgeHtml = priorNoShows > 0
              ? '<span class="noshow-badge">⚠ ' + priorNoShows + (priorNoShows === 1 ? ' falta' : ' faltas') + '</span>'
              : '';

            var shortcutsHtml = '';
            if (cleanTel) {
              var waDigits = cleanTel.length === 9 ? '34' + cleanTel : cleanTel;
              shortcutsHtml =
                '<div class="contact-shortcuts">' +
                  '<a href="tel:' + cleanTel + '" class="icon-action" aria-label="Llamar">Tel</a>' +
                  '<a href="https://wa.me/' + waDigits + '" target="_blank" rel="noopener" class="icon-action" aria-label="WhatsApp">WA</a>' +
                '</div>';
            }

            var clientHtml =
              '<div class="slot-client-row">' +
                '<div class="slot-client-info">' +
                  '<span class="slot-client-name">' + cita.cliente + badgeHtml + '</span>' +
                  '<span class="slot-client-phone">' + (cita.tel || 'Sin teléfono') + '</span>' +
                '</div>' +
                shortcutsHtml +
              '</div>';

            card.innerHTML = topHtml + clientHtml;

            if (cita.estado === 'activa') {
              var actionsDiv = document.createElement('div');
              actionsDiv.className = 'slot-actions';

              var vinoBtn = document.createElement('button');
              vinoBtn.type = 'button';
              vinoBtn.className = 'slot-btn-primary';
              vinoBtn.textContent = 'Vino';
              vinoBtn.addEventListener('click', function () {
                markAppointmentStatus(cita.id, 'completada', cleanTel);
              });

              var noshowBtn = document.createElement('button');
              noshowBtn.type = 'button';
              noshowBtn.className = 'slot-btn-secondary';
              noshowBtn.textContent = 'No presentado';
              noshowBtn.addEventListener('click', function () {
                markAppointmentStatus(cita.id, 'no_presentado', cleanTel);
              });

              actionsDiv.appendChild(vinoBtn);
              actionsDiv.appendChild(noshowBtn);
              card.appendChild(actionsDiv);
            }
          } else {
            card.innerHTML =
              '<div class="slot-top">' +
                '<span class="slot-hour">' + hour + '</span>' +
                '<span class="slot-status">' + (isBlocked ? 'Bloqueada' : 'Libre') + '</span>' +
              '</div>';

            var freeActions = document.createElement('div');
            freeActions.className = 'slot-actions';

            if (!isBlocked) {
              var bookBtn = document.createElement('button');
              bookBtn.type = 'button';
              bookBtn.className = 'slot-btn-primary';
              bookBtn.textContent = 'Agendar';
              bookBtn.addEventListener('click', function () {
                openManualBookingModal(hour);
              });
              freeActions.appendChild(bookBtn);
            }

            var blockBtn = document.createElement('button');
            blockBtn.type = 'button';
            blockBtn.className = 'slot-btn-secondary';
            blockBtn.textContent = isBlocked ? 'Desbloquear' : 'Bloquear';
            blockBtn.addEventListener('click', function () {
              toggleBlockSlot(selectedDateKey, hour);
            });
            freeActions.appendChild(blockBtn);

            card.appendChild(freeActions);
          }

          agendaList.appendChild(card);
        })(AVAILABLE_HOURS[i]);
      }

      if (renderedCount === 0) {
        var emptyMsg = document.createElement('p');
        emptyMsg.className = 'helper-caption';
        emptyMsg.textContent = 'No hay citas ocupadas para este día.';
        agendaList.appendChild(emptyMsg);
      }
    }

    function markAppointmentStatus(citaId, newStatus, cleanTel) {
      var citas = readJson(KEY_APPOINTMENTS, []);
      for (var i = 0; i < citas.length; i++) {
        if (citas[i].id === citaId) {
          citas[i].estado = newStatus;
          break;
        }
      }
      writeJson(KEY_APPOINTMENTS, citas);

      if (newStatus === 'completada') {
        var currentStamps = parseInt(localStorage.getItem(KEY_STAMPS) || '3', 10);
        if (isNaN(currentStamps)) currentStamps = 3;
        var nextStamps = currentStamps + 1;
        if (nextStamps >= 10) nextStamps = 0;
        localStorage.setItem(KEY_STAMPS, String(nextStamps));
      } else if (newStatus === 'no_presentado' && cleanTel) {
        var faltas = readJson(KEY_NOSHOWS, {});
        faltas[cleanTel] = (faltas[cleanTel] || 0) + 1;
        writeJson(KEY_NOSHOWS, faltas);
      }

      renderAll();
    }

    function toggleBlockSlot(dateKey, hour) {
      var blocks = readJson(KEY_BLOCKS, []);
      var idx = -1;
      for (var i = 0; i < blocks.length; i++) {
        if (blocks[i].dateKey === dateKey && blocks[i].hora === hour) {
          idx = i;
          break;
        }
      }
      if (idx !== -1) {
        blocks.splice(idx, 1);
      } else {
        blocks.push({ dateKey: dateKey, hora: hour });
      }
      writeJson(KEY_BLOCKS, blocks);
      renderAll();
    }

    function openManualBookingModal(hour) {
      pendingManualHour = hour;
      if (modalTitle) modalTitle.textContent = 'Agendar · ' + hour;
      if (modalNameInput) modalNameInput.value = '';
      if (modalPhoneInput) modalPhoneInput.value = '';
      if (modalNameErr) modalNameErr.textContent = '';
      if (modal) {
        modal.hidden = false;
        if (modalNameInput) modalNameInput.focus();
      }
    }

    if (modalCancelBtn && modal) {
      modalCancelBtn.addEventListener('click', function () {
        modal.hidden = true;
        pendingManualHour = null;
      });
    }

    if (modalForm) {
      modalForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!pendingManualHour) return;
        var nameVal = modalNameInput.value.trim();
        var phoneVal = modalPhoneInput.value.trim();

        if (nameVal.length < 2) {
          modalNameErr.textContent = 'Escribe el nombre del cliente';
          modalNameInput.focus();
          return;
        }

        var citas = readJson(KEY_APPOINTMENTS, []);
        citas.push({
          id: 'manual-' + Date.now(),
          dateKey: selectedDateKey,
          diaLabel: selectedDateKey,
          hora: pendingManualHour,
          cliente: nameVal,
          tel: phoneVal,
          estado: 'activa'
        });
        writeJson(KEY_APPOINTMENTS, citas);

        modal.hidden = true;
        pendingManualHour = null;
        renderAll();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        calendarMode = calendarMode === 'week' ? 'month' : 'week';
        renderCalendar();
      });
    }

    for (var f = 0; f < filterBtns.length; f++) {
      filterBtns[f].addEventListener('click', function () {
        agendaFilter = this.getAttribute('data-agenda-filter');
        for (var j = 0; j < filterBtns.length; j++) {
          filterBtns[j].classList.toggle('is-active', filterBtns[j] === this);
        }
        renderAgenda();
      });
    }

    function renderAll() {
      renderKPIsAndChart();
      renderCalendar();
      renderAgenda();
    }

    initAdminNameEditor();
    renderAll();
  }

  function initAdminNameEditor() {
    var openBtns = document.querySelectorAll('[data-edit-name-trigger], #admin-edit-name-btn');
    var modal = document.getElementById('admin-name-modal');
    var form = document.getElementById('admin-name-form');
    var input = document.getElementById('admin-brand-input');
    var errorEl = document.getElementById('admin-error-brand');
    var cancelBtn = document.getElementById('admin-name-cancel');

    if (!openBtns.length || !modal || !form || !input) return;

    for (var i = 0; i < openBtns.length; i++) {
      openBtns[i].addEventListener('click', function () {
        input.value = state.nombre;
        if (errorEl) errorEl.textContent = '';
        modal.hidden = false;
        input.focus();
        input.select();
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        modal.hidden = true;
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var trimmed = input.value.trim();
      if (trimmed.length === 0) {
        if (errorEl) errorEl.textContent = 'Escribe un nombre para el negocio';
        input.focus();
        return;
      }

      state.nombre = trimmed;
      try {
        localStorage.setItem(DEMO_NAME_KEY, state.nombre);
      } catch (err) {
        // Ignorar si localStorage no está disponible
      }
      applyBrandName();
      syncUrl();
      modal.hidden = true;
    });
  }

  // Inicialización global
  applyTheme();
  applyBrandName();
  initLogoUpload();
  initThemeSwitcher();
  initInlineNameEditor();
  initAdminNameEditor();
  initBookingPage();
  initConfirmationPage();
  initAdminPage();
})();
