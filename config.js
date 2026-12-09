// Единый конфиг глэмпинга «Тихий мыс».
// Чтобы адаптировать карту под другую базу отдыха, ресторан или глэмпинг,
// достаточно обновить список объектов, фильтры, фото и расценки в этом файле.

window.GLAMPING_CONFIG = {
  retreat: {
    name: 'Тихий мыс',
    coords: '61.12° N · 30.14° E',
    coordsNav: ['61.1248° N', '30.1419° E'],
    distance: '1,5 часа от города',
    phone: '+7 (812) 409-18-24',
    phoneHref: 'tel:+78124091824',
    checkInTime: '15:00',
    checkOutTime: '12:00',
    developerTelegram: '@an_stelmakh',
    developerTelegramUrl: 'https://t.me/an_stelmakh',
    developerGithubUrl: 'https://github.com/Pharmacis1/tihiy-mys'
  },

  filters: [
    { id: 'all', label: 'Все домики' },
    { id: 'water', label: 'У воды' },
    { id: 'tub', label: 'С горячим чаном' },
    { id: 'pets', label: 'Можно с питомцем' },
    { id: 'pier', label: 'Баня и пирс' }
  ],

  cabins: {
    '01': {
      id: '01',
      shortName: 'Берег',
      name: '01 · Панорамный домик Берег',
      badge: 'У ВОДЫ · 15 М',
      specs: 'до 2 гостей · 32 м² · 15 м до воды',
      maxGuests: 2,
      photo: 'assets/cabin-bereg.jpg',
      pricePerNight: 12000,
      tags: ['Горячий чан', 'Камин', 'Можно с питомцем'],
      filters: ['all', 'water', 'tub', 'pets'],
      bookedDays: [12, 13, 18, 22, 23]
    },
    '02': {
      id: '02',
      shortName: 'Сосна',
      name: '02 · Лесной домик Сосна',
      badge: 'В СОСНАХ · 40 М',
      specs: 'до 4 гостей · 44 м² · 40 м до воды',
      maxGuests: 4,
      photo: 'assets/cabin-sosna.jpg',
      pricePerNight: 14500,
      tags: ['Горячий чан', 'Терраса', '2 спальни'],
      filters: ['all', 'tub'],
      bookedDays: [15, 16, 17, 24]
    },
    '03': {
      id: '03',
      shortName: 'Тишина',
      name: '03 · Уединённый домик Тишина',
      badge: 'ГЛУБЬ ЛЕСА · 65 М',
      specs: 'до 2 гостей · 28 м² · 65 м до воды',
      maxGuests: 2,
      photo: 'assets/cabin-tishina.jpg',
      pricePerNight: 10500,
      tags: ['Камин', 'Можно с питомцем', 'Гамак'],
      filters: ['all', 'pets'],
      bookedDays: [13, 19, 20]
    },
    '04': {
      id: '04',
      shortName: 'Мох',
      name: '04 · Домик у залива Мох',
      badge: 'У ВОДЫ · 20 М',
      specs: 'до 2 гостей · 30 м² · 20 м до воды',
      maxGuests: 2,
      photo: 'assets/cabin-bereg.jpg',
      pricePerNight: 11500,
      tags: ['Панорамное окно', 'Можно с питомцем'],
      filters: ['all', 'water', 'pets'],
      bookedDays: [12, 16, 17, 25]
    },
    '05': {
      id: '05',
      shortName: 'Мыс',
      name: '05 · Мысовой домик Мыс',
      badge: 'У ПИРСА · 12 М',
      specs: 'до 4 гостей · 48 м² · 12 м до воды',
      maxGuests: 4,
      photo: 'assets/cabin-sosna.jpg',
      pricePerNight: 16000,
      tags: ['Горячий чан', 'Рядом с баней', 'Вид на мыс'],
      filters: ['all', 'water', 'tub', 'pier'],
      bookedDays: [14, 15, 21, 22]
    }
  },

  calendarDays: [
    { day: 12, wk: 'пт' },
    { day: 13, wk: 'сб' },
    { day: 14, wk: 'вс' },
    { day: 15, wk: 'пн' },
    { day: 16, wk: 'вт' },
    { day: 17, wk: 'ср' },
    { day: 18, wk: 'чт' },
    { day: 19, wk: 'пт' },
    { day: 20, wk: 'сб' },
    { day: 21, wk: 'вс' },
    { day: 22, wk: 'пн' },
    { day: 23, wk: 'вт' },
    { day: 24, wk: 'ср' },
    { day: 25, wk: 'чт' }
  ],

  addons: {
    tub: { id: 'tub', label: 'Растопить чан', price: 4500 },
    banya: { id: 'banya', label: 'Баня на 2 часа', price: 5000 }
  }
};
