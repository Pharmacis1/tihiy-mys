(() => {
  const cfg = window.GLAMPING_CONFIG;
  if (!cfg) return;

  const MONTHS_NOMINATIVE = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const MONTHS_GENITIVE = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  const MIN_YEAR = 2026;
  const MIN_MONTH = 5; // 0-indexed: June
  const MIN_ISO = '2026-06-01';

  const state = {
    cabinId: '01',
    filter: 'all',
    checkIn: '2026-06-14',
    nights: 2,
    viewYear: 2026,
    viewMonth: 5,
    guests: 2,
    addons: {
      tub: false,
      banya: false
    }
  };

  const els = {
    heroForm: document.getElementById('hero-booking-bar'),
    heroCheckin: document.getElementById('hero-checkin'),
    heroCheckout: document.getElementById('hero-checkout'),
    heroGuests: document.getElementById('hero-guests'),
    filterPills: document.getElementById('filter-pills'),
    landmarkPier: document.getElementById('landmark-pier'),
    inspectorPhoto: document.getElementById('inspector-photo'),
    inspectorBadge: document.getElementById('inspector-badge'),
    inspectorTitle: document.getElementById('inspector-title'),
    inspectorSpecs: document.getElementById('inspector-specs'),
    inspectorTags: document.getElementById('inspector-tags'),
    calPrevMonth: document.getElementById('cal-prev-month'),
    calMonthLabel: document.getElementById('cal-month-label'),
    calNextMonth: document.getElementById('cal-next-month'),
    nightsPills: document.getElementById('nights-pills'),
    availabilityGrid: document.getElementById('availability-grid'),
    addonsList: document.getElementById('addons-list'),
    totalLabel: document.getElementById('total-label'),
    totalPrice: document.getElementById('total-price'),
    bookBtn: document.getElementById('book-cta-btn'),
    modal: document.getElementById('booking-modal'),
    modalClose: document.getElementById('modal-close'),
    leadName: document.getElementById('lead-name'),
    leadPhone: document.getElementById('lead-phone'),
    tgMessage: document.getElementById('tg-message'),
    copyBtn: document.getElementById('copy-booking-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    siteNav: document.getElementById('site-nav')
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function toISO(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function makeISO(year, month, day) {
    return `${year}-${pad2(month + 1)}-${pad2(day)}`;
  }

  function addDays(iso, delta) {
    const dt = parseISO(iso);
    dt.setDate(dt.getDate() + delta);
    return toISO(dt);
  }

  function diffDays(startIso, endIso) {
    const a = parseISO(startIso);
    const b = parseISO(endIso);
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / 86400000);
  }

  function daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  function mondayWeekdayIndex(year, month, day) {
    return (new Date(year, month, day).getDay() + 6) % 7;
  }

  function formatRuDate(iso) {
    const dt = parseISO(iso);
    return `${dt.getDate()} ${MONTHS_GENITIVE[dt.getMonth()]}`;
  }

  function formatRuRange(checkInIso, nights) {
    const checkOutIso = addDays(checkInIso, nights);
    const a = parseISO(checkInIso);
    const b = parseISO(checkOutIso);
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      return `${a.getDate()} - ${b.getDate()} ${MONTHS_GENITIVE[a.getMonth()]} ${a.getFullYear()}`;
    }
    if (a.getFullYear() === b.getFullYear()) {
      return `${a.getDate()} ${MONTHS_GENITIVE[a.getMonth()]} - ${b.getDate()} ${MONTHS_GENITIVE[b.getMonth()]} ${b.getFullYear()}`;
    }
    return `${formatRuDate(checkInIso)} ${a.getFullYear()} - ${formatRuDate(checkOutIso)} ${b.getFullYear()}`;
  }

  function formatRub(val) {
    return Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function nightsWord(n) {
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 19) return `${n} ночей`;
    if (mod10 === 1) return `${n} ночь`;
    if (mod10 >= 2 && mod10 <= 4) return `${n} ночи`;
    return `${n} ночей`;
  }

  function getBookedDaysForMonth(cabin, year, month) {
    if (year === 2026 && month === 5) {
      return cabin.bookedDays;
    }
    const totalDays = daysInMonth(year, month);
    const seed = Number(cabin.id) * 17 + year * 13 + month * 7;
    const booked = [];
    const offsets = [2, 6, 11, 16, 21, 26];
    offsets.forEach((base, idx) => {
      const candidate = ((base + seed + idx * 3) % totalDays) + 1;
      if (!booked.includes(candidate)) booked.push(candidate);
    });
    return booked;
  }

  function isDayBooked(cabin, iso) {
    const dt = parseISO(iso);
    const booked = getBookedDaysForMonth(cabin, dt.getFullYear(), dt.getMonth());
    return booked.includes(dt.getDate());
  }

  function isRangeFree(cabin, startIso, nights) {
    if (startIso < MIN_ISO) return false;
    for (let offset = 0; offset < nights; offset++) {
      const iso = addDays(startIso, offset);
      if (isDayBooked(cabin, iso)) return false;
    }
    return true;
  }

  function findFirstFreeDate(cabin, nights, year, month) {
    const totalDays = daysInMonth(year, month);
    for (let day = 1; day <= totalDays; day++) {
      const iso = makeISO(year, month, day);
      if (isRangeFree(cabin, iso, nights)) return iso;
    }
    return makeISO(year, month, 1);
  }

  function getSelectedDateSet() {
    const set = new Set();
    for (let offset = 0; offset < state.nights; offset++) {
      set.add(addDays(state.checkIn, offset));
    }
    return set;
  }

  function computeTotal() {
    const cabin = cfg.cabins[state.cabinId];
    let total = cabin.pricePerNight * state.nights;
    Object.values(cfg.addons).forEach((addon) => {
      if (state.addons[addon.id]) total += addon.price;
    });
    return total;
  }

  function syncHeroDates() {
    const checkOutIso = addDays(state.checkIn, state.nights);
    els.heroCheckin.min = MIN_ISO;
    els.heroCheckin.value = state.checkIn;
    els.heroCheckout.min = addDays(state.checkIn, 1);
    els.heroCheckout.value = checkOutIso;
  }

  function renderPins() {
    Object.keys(cfg.cabins).forEach((id) => {
      const cabin = cfg.cabins[id];
      const pin = document.getElementById('pin-' + id);
      if (!pin) return;

      const isSelected = id === state.cabinId;
      const matchesFilter = cabin.filters.includes(state.filter);
      const matchesGuests = cabin.maxGuests >= state.guests;
      const matchesDates = isRangeFree(cabin, state.checkIn, state.nights);
      const isAvailable = matchesFilter && matchesGuests && matchesDates;

      pin.setAttribute('opacity', isAvailable ? '1' : '0.28');
      pin.querySelector('.pin-ring')?.setAttribute('opacity', isSelected ? '1' : '0');
      pin.querySelector('.pin-bg')?.setAttribute('fill', isSelected ? '#C88746' : '#2C4035');
      pin.querySelector('.pin-bg')?.setAttribute('stroke', isSelected ? '#F4F1EA' : '#2E4237');
      pin.querySelector('.pin-num')?.setAttribute('fill', isSelected ? '#111E17' : '#F4F1EA');
    });

    if (els.landmarkPier) {
      els.landmarkPier.setAttribute('opacity', state.filter === 'all' || state.filter === 'pier' ? '1' : '0.45');
    }
  }

  function syncCalendarHeader() {
    els.calMonthLabel.textContent = `${MONTHS_NOMINATIVE[state.viewMonth]} ${state.viewYear}`;
    const isAtMin = state.viewYear === MIN_YEAR && state.viewMonth <= MIN_MONTH;
    els.calPrevMonth.disabled = isAtMin;
  }

  function renderAvailability() {
    const cabin = cfg.cabins[state.cabinId];
    syncCalendarHeader();
    syncHeroDates();

    const selectedDates = getSelectedDateSet();
    const bookedDays = getBookedDaysForMonth(cabin, state.viewYear, state.viewMonth);
    const totalDays = daysInMonth(state.viewYear, state.viewMonth);
    const leadingEmpty = mondayWeekdayIndex(state.viewYear, state.viewMonth, 1);

    els.availabilityGrid.innerHTML = '';

    for (let i = 0; i < leadingEmpty; i++) {
      const empty = document.createElement('span');
      empty.className = 'day-empty';
      empty.setAttribute('aria-hidden', 'true');
      els.availabilityGrid.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
      const iso = makeISO(state.viewYear, state.viewMonth, day);
      if (bookedDays.includes(day)) {
        const span = document.createElement('span');
        span.className = 'day-booked tabular-nums';
        span.title = 'Занято';
        span.textContent = String(day);
        els.availabilityGrid.appendChild(span);
        continue;
      }

      const isSelected = selectedDates.has(iso);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn tabular-nums' + (isSelected ? ' is-selected' : '');
      btn.textContent = String(day);
      btn.addEventListener('click', () => {
        if (isRangeFree(cabin, iso, state.nights)) {
          state.checkIn = iso;
        } else {
          state.nights = 1;
          state.checkIn = iso;
          syncNightPills();
        }
        renderAvailability();
        renderTotal();
        renderPins();
      });
      els.availabilityGrid.appendChild(btn);
    }
  }

  function renderTotal() {
    els.totalLabel.textContent = `Итого за ${nightsWord(state.nights)}`;
    els.totalPrice.textContent = formatRub(computeTotal());
  }

  function syncNightPills() {
    els.nightsPills.querySelectorAll('.night-pill').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.nights) === state.nights);
    });
  }

  function ensureCabinDateConsistency() {
    const cabin = cfg.cabins[state.cabinId];
    if (!isRangeFree(cabin, state.checkIn, state.nights)) {
      state.checkIn = findFirstFreeDate(cabin, state.nights, state.viewYear, state.viewMonth);
    }
  }

  function renderInspector(adjustDatesIfNeeded = false) {
    const cabin = cfg.cabins[state.cabinId];
    if (adjustDatesIfNeeded) {
      ensureCabinDateConsistency();
    }

    els.inspectorPhoto.src = cabin.photo;
    els.inspectorPhoto.alt = cabin.name;
    els.inspectorBadge.textContent = cabin.badge;
    els.inspectorTitle.textContent = cabin.name;
    els.inspectorSpecs.textContent = cabin.specs;

    els.inspectorTags.innerHTML = cabin.tags
      .map((tag) => `<span class="tag-chip">${tag}</span>`)
      .join('');

    renderAvailability();
    renderTotal();
    renderPins();
  }

  function selectCabin(cabinId) {
    if (!cfg.cabins[cabinId]) return;
    state.cabinId = cabinId;
    const cabin = cfg.cabins[cabinId];
    if (state.guests > cabin.maxGuests) {
      state.guests = cabin.maxGuests;
      els.heroGuests.value = String(cabin.maxGuests);
    }
    renderInspector(true);
  }

  function applyFilter(filterKey) {
    state.filter = filterKey;
    els.filterPills.querySelectorAll('.filter-pill').forEach((btn) => {
      const match = btn.dataset.filter === filterKey;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    });

    const activeCabin = cfg.cabins[state.cabinId];
    const activeFits =
      activeCabin.filters.includes(filterKey) &&
      activeCabin.maxGuests >= state.guests &&
      isRangeFree(activeCabin, state.checkIn, state.nights);

    if (!activeFits) {
      const match =
        Object.values(cfg.cabins).find(
          (c) => c.filters.includes(filterKey) && c.maxGuests >= state.guests && isRangeFree(c, state.checkIn, state.nights)
        ) ||
        Object.values(cfg.cabins).find((c) => c.filters.includes(filterKey) && c.maxGuests >= state.guests) ||
        Object.values(cfg.cabins).find((c) => c.filters.includes(filterKey));
      if (match) state.cabinId = match.id;
    }

    renderInspector(true);
  }

  function applyHeroDateSelection(newCheckIn, newNights) {
    state.checkIn = newCheckIn < MIN_ISO ? MIN_ISO : newCheckIn;
    state.nights = Math.max(1, Math.min(14, newNights));

    const dt = parseISO(state.checkIn);
    state.viewYear = dt.getFullYear();
    state.viewMonth = dt.getMonth();

    const activeCabin = cfg.cabins[state.cabinId];
    if (!isRangeFree(activeCabin, state.checkIn, state.nights) || activeCabin.maxGuests < state.guests) {
      const suited =
        Object.values(cfg.cabins).find(
          (c) => c.filters.includes(state.filter) && c.maxGuests >= state.guests && isRangeFree(c, state.checkIn, state.nights)
        ) ||
        Object.values(cfg.cabins).find(
          (c) => c.maxGuests >= state.guests && isRangeFree(c, state.checkIn, state.nights)
        );
      if (suited) state.cabinId = suited.id;
    }

    syncNightPills();
    renderInspector(false);
  }

  function buildFilterPills() {
    cfg.filters.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill' + (f.id === state.filter ? ' is-active' : '');
      btn.dataset.filter = f.id;
      btn.setAttribute('aria-pressed', String(f.id === state.filter));
      btn.textContent = f.label;
      btn.addEventListener('click', () => applyFilter(f.id));
      els.filterPills.appendChild(btn);
    });
  }

  function buildAddons() {
    Object.values(cfg.addons).forEach((addon) => {
      const label = document.createElement('label');
      label.className = 'addon-row';

      const left = document.createElement('span');
      left.className = 'addon-left';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = Boolean(state.addons[addon.id]);
      input.addEventListener('change', () => {
        state.addons[addon.id] = input.checked;
        renderTotal();
      });
      const text = document.createElement('span');
      text.textContent = addon.label;
      left.append(input, text);

      const price = document.createElement('span');
      price.className = 'addon-price tabular-nums';
      price.textContent = `+${formatRub(addon.price)}`;

      label.append(left, price);
      els.addonsList.appendChild(label);
    });
  }

  function buildTelegramText() {
    const cabin = cfg.cabins[state.cabinId];
    const clientName = (els.leadName.value || '').trim() || 'Екатерина';
    const clientPhone = (els.leadPhone.value || '').trim() || '+7 921 555-32-10';
    const selectedAddons = Object.values(cfg.addons).filter((a) => state.addons[a.id]);
    const addonsText = selectedAddons.length
      ? selectedAddons.map((a) => `${a.label} (+${formatRub(a.price)})`).join(', ')
      : 'без допов';

    return [
      `Бронь с сайта «${cfg.retreat.name}»`,
      ``,
      `Гость: ${clientName}`,
      `Контакт: ${clientPhone}`,
      ``,
      `Домик: ${cabin.name}`,
      `Даты: ${formatRuRange(state.checkIn, state.nights)} (${nightsWord(state.nights)})`,
      `Количество гостей: ${state.guests}`,
      `Дополнительно: ${addonsText}`,
      ``,
      `Проживание (${cabin.pricePerNight.toLocaleString('ru-RU')} ₽ × ${state.nights}): ${formatRub(cabin.pricePerNight * state.nights)}`,
      `Итого: ${formatRub(computeTotal())}`
    ].join('\n');
  }

  function openModal() {
    els.tgMessage.textContent = buildTelegramText();
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.modalClose.focus();
  }

  function closeModal() {
    els.modal.hidden = true;
    document.body.style.overflow = '';
  }

  buildFilterPills();
  buildAddons();

  Object.keys(cfg.cabins).forEach((id) => {
    const pin = document.getElementById('pin-' + id);
    if (!pin) return;
    pin.addEventListener('click', () => selectCabin(id));
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCabin(id);
      }
    });
  });

  els.calPrevMonth.addEventListener('click', () => {
    if (state.viewYear === MIN_YEAR && state.viewMonth <= MIN_MONTH) return;
    state.viewMonth -= 1;
    if (state.viewMonth < 0) {
      state.viewMonth = 11;
      state.viewYear -= 1;
    }
    renderAvailability();
  });

  els.calNextMonth.addEventListener('click', () => {
    state.viewMonth += 1;
    if (state.viewMonth > 11) {
      state.viewMonth = 0;
      state.viewYear += 1;
    }
    renderAvailability();
  });

  els.nightsPills.querySelectorAll('.night-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.nights = Number(btn.dataset.nights);
      syncNightPills();
      renderInspector(true);
    });
  });

  els.heroCheckin.addEventListener('change', () => {
    const val = els.heroCheckin.value;
    if (!val) {
      syncHeroDates();
      return;
    }
    applyHeroDateSelection(val, state.nights);
  });

  els.heroCheckout.addEventListener('change', () => {
    const val = els.heroCheckout.value;
    if (!val) {
      syncHeroDates();
      return;
    }
    const delta = diffDays(state.checkIn, val);
    applyHeroDateSelection(state.checkIn, delta >= 1 ? delta : 1);
  });

  els.heroGuests.addEventListener('change', () => {
    state.guests = Number(els.heroGuests.value);
    const current = cfg.cabins[state.cabinId];
    if (current.maxGuests < state.guests) {
      const suited = Object.values(cfg.cabins).find((c) => c.maxGuests >= state.guests);
      if (suited) state.cabinId = suited.id;
    }
    renderInspector(true);
  });

  els.heroForm.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' });
  });

  els.bookBtn.addEventListener('click', openModal);
  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
  });
  els.leadName.addEventListener('input', () => {
    els.tgMessage.textContent = buildTelegramText();
  });
  els.leadPhone.addEventListener('input', () => {
    els.tgMessage.textContent = buildTelegramText();
  });

  els.copyBtn.addEventListener('click', async () => {
    const text = buildTelegramText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    const prev = els.copyBtn.textContent;
    els.copyBtn.textContent = 'Заявка скопирована';
    setTimeout(() => {
      els.copyBtn.textContent = prev;
    }, 2000);
  });

  if (els.menuToggle && els.siteNav) {
    const closeMenu = () => {
      els.siteNav.classList.remove('is-open');
      els.menuToggle.setAttribute('aria-expanded', 'false');
    };
    els.menuToggle.addEventListener('click', () => {
      const open = els.siteNav.classList.toggle('is-open');
      els.menuToggle.setAttribute('aria-expanded', String(open));
    });
    els.siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        if (!els.modal.hidden) closeModal();
      }
    });
  }

  renderInspector(false);
})();
