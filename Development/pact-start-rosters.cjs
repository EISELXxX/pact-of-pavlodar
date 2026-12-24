const division = (name, type, battalions, deployed, support = []) =>
  ({ name, type, battalions, deployed, support })

const fleet = (name, ports, destroyers, submarines = []) => ({ name, ports, destroyers, submarines })

module.exports = {
  QDN: {
    population: 21_000_000, industry: [10, 3, 4], research: 4, convoys: 75, stability: 0.73, warSupport: 0.34,
    divisions: [
      division('Кантонская стрелковая дивизия', 'infantry', 6, 14, ['engineer']),
      division('Бригада Белой Кошки', 'marine', 5, 4, ['engineer']),
      division('Полк береговой стражи Уайтхолма', 'infantry', 4, 10),
    ],
    fleet: fleet('Флот свободных кантонов', ['Кошачья Гавань', 'Кантонские Верфи'],
      ['Уайтхолм', 'Белая Кошка', 'Монро', 'Вельдфьорд', 'Голос Кантонов', 'Северная Чайка'],
      ['Тихая Лапа', 'Морской Устав']),
  },
  QAD: {
    population: 21_000_000, industry: [8, 4, 3], research: 4, convoys: 52, stability: 0.56, warSupport: 0.52,
    divisions: [
      division('Дивизия трудовых когорт', 'infantry', 7, 15, ['artillery']),
      division('Адамштадтская моторизованная колонна', 'motorized', 6, 5, ['engineer']),
      division('Полк Красного Шпиля', 'infantry', 4, 9, ['engineer']),
    ],
    fleet: fleet('Четвёртый флот', ['Верфи Четвёртого Флота', 'Железная Пристань'],
      ['Красный Шпиль', 'Адамштадт', 'Кронхоф', 'Деревянный Плот', 'Чёрный Уголь'],
      ['Тень Адмирала', 'Глубинный Дозор', 'Когорта']),
  },
  QIM: {
    population: 17_000_000, industry: [8, 3, 2], research: 7, convoys: 40, stability: 0.48, warSupport: 0.38,
    divisions: [
      division('Гвардейская дивизия Дома Имрана', 'infantry', 6, 11, ['artillery']),
      division('Караульный полк Егора', 'infantry', 4, 9, ['engineer']),
      division('Мобильная колонна Дома Руслана', 'motorized', 5, 3, ['recon']),
    ],
    fleet: fleet('Королевская эскадра Трёх домов', ['Порт Трёх Братьев', 'Кремниевая Бухта'],
      ['Имран', 'Егор', 'Руслан']),
  },
  QMK: {
    population: 13_000_000, industry: [6, 3, 1], research: 4, convoys: 32, stability: 0.69, warSupport: 0.47,
    divisions: [
      division('Максимильянская дивизия Короны', 'infantry', 6, 12, ['engineer']),
      division('Бригада Львиного перевала', 'mountaineers', 5, 4, ['recon']),
      division('Полк императорского манежа', 'cavalry', 4, 5),
    ],
    fleet: fleet('Львиная эскадра', ['Львиные Верфи', 'Порт Короны'], ['Золотой Лев', 'Палатин']),
  },
  QAR: {
    population: 11_000_000, industry: [6, 2, 1], research: 4, convoys: 28, stability: 0.62, warSupport: 0.42,
    divisions: [
      division('Дивизия шахских кадетов', 'infantry', 6, 9, ['engineer']),
      division('Каратауская горная бригада', 'mountaineers', 5, 4, ['recon']),
      division('Конный полк караванной стражи', 'cavalry', 4, 5),
    ],
    fleet: fleet('Шахская морская стража', ['Шахская Гавань'], ['Три Ковра', 'Арыс']),
  },
  QNR: {
    population: 10_000_000, industry: [5, 2, 0], research: 4, convoys: 24, stability: 0.62, warSupport: 0.57,
    divisions: [
      division('Тумен Дельты Трёх Родов', 'cavalry', 7, 12, ['recon']),
      division('Сарыжальская конная сотня', 'cavalry', 4, 7),
      division('Пешая стража Нурасыл-Аула', 'infantry', 5, 5, ['artillery']),
    ],
  },
  QRS: {
    population: 5_000_000, industry: [5, 2, 0], research: 4, convoys: 20, stability: 0.68, warSupport: 0.35,
    divisions: [
      division('Сводная дивизия Трёх советов', 'infantry', 6, 6, ['engineer']),
      division('Разъезд Жангирского рубежа', 'cavalry', 4, 2, ['recon']),
      division('Улано-Расульский полк Союзного Торга', 'infantry', 4, 4),
    ],
  },
  QOT: {
    population: 9_000_000, industry: [5, 3, 0], research: 4, convoys: 24, stability: 0.50, warSupport: 0.58,
    divisions: [
      division('Дивизия Чёрного Пояса', 'infantry', 6, 11, ['artillery']),
      division('Горное братство Пустого Престола', 'mountaineers', 6, 4, ['recon', 'engineer']),
      division('Караул Священного Кимоно', 'infantry', 4, 6),
    ],
  },
  QZK: {
    population: 24_000_000, industry: [7, 6, 1], research: 4, convoys: 30, stability: 0.58, warSupport: 0.59,
    divisions: [
      division('Новосибирская ударная стрелковая дивизия', 'infantry', 9, 16, ['artillery', 'engineer']),
      division('Барнаульская таёжная бригада', 'infantry', 6, 12, ['recon']),
      division('Кедровый конный разъезд', 'cavalry', 5, 6, ['recon']),
    ],
    fleet: fleet('Обская сторожевая флотилия', ['Обская Гавань'], ['Кедр', 'Холодная Обь']),
  },
  QMD: {
    population: 19_000_000, industry: [8, 5, 1], research: 6, convoys: 35, stability: 0.66, warSupport: 0.44,
    divisions: [
      division('Дивизия Северных Доджанов', 'infantry', 7, 18, ['engineer']),
      division('Бригада Тульбулакского перевала', 'mountaineers', 6, 4, ['recon', 'engineer']),
      division('Моторизованный полк Белого Пояса', 'motorized', 5, 4, ['recon']),
    ],
    fleet: fleet('Дозор Морского Доджана', ['Морской Доджан', 'Адлетов порт'], ['Тульбулак', 'Адлет', 'Белый Пояс']),
  },
  QDV: {
    population: 31_000_000, industry: [10, 6, 2], research: 5, convoys: 56, stability: 0.71, warSupport: 0.48,
    divisions: [
      division('Имперская дивизия Двух Печатей', 'infantry', 7, 24, ['engineer', 'artillery']),
      division('Моторизованная бригада Тинкера', 'motorized', 6, 8, ['engineer', 'recon']),
      division('Морская бригада Хангана', 'marine', 5, 4, ['engineer']),
    ],
    fleet: fleet('Восточный имперский флот', ['Порт Тэхан', 'Амбрельская Гавань'],
      ['Тэхан', 'Ханган', 'Чхонволь', 'Две Печати'], ['Тинкер', 'Восточный Зонд']),
  },
  QAB: {
    population: 2_600_000, industry: [5, 2, 1], research: 4, convoys: 34, stability: 0.75, warSupport: 0.45,
    divisions: [
      division('Группа быстрого реагирования «Красный Зонт»', 'infantry', 6, 2, ['engineer', 'recon']),
      division('Карантинный гарнизон Белого Дока', 'infantry', 4, 4, ['engineer']),
      division('Рифовый десантный батальон', 'marine', 4, 2),
    ],
    fleet: fleet('Рифовая флотилия Амбреллы', ['Рифовый Порт', 'Белый Док'],
      ['Карантин', 'Белый Док'], ['Красный Зонт', 'Чёрный Риф']),
  },
  QTS: {
    population: 6_000_000, industry: [6, 2, 1], research: 4, convoys: 26, stability: 0.74, warSupport: 0.29,
    divisions: [
      division('Тридцать девятая академическая дивизия', 'infantry', 6, 5, ['engineer']),
      division('Полевой отряд лабораторий', 'motorized', 4, 2, ['recon']),
      division('Портовый караул Академии', 'infantry', 4, 2),
    ],
    fleet: fleet('Дозор Академического союза', ['Научный Рейд'], ['Академия', 'Полевой Опыт']),
  },
  QNS: {
    population: 8_000_000, industry: [6, 2, 0], research: 4, convoys: 0, stability: 0.69, warSupport: 0.34,
    divisions: [
      division('Республиканская дивизия Девятой школы', 'infantry', 6, 5, ['engineer']),
      division('Разведывательный полк Девятого двора', 'cavalry', 4, 2, ['recon']),
      division('Караул Последнего звонка', 'infantry', 4, 3),
    ],
  },
  QLP: {
    population: 11_000_000, industry: [6, 2, 1], research: 4, convoys: 30, stability: 0.70, warSupport: 0.36,
    divisions: [
      division('Дивизия охраны Консорциума', 'infantry', 6, 6, ['engineer']),
      division('Моторизованная группа Олимпиад', 'motorized', 5, 2, ['recon']),
      division('Лицейский портовый караул', 'infantry', 4, 3),
    ],
    fleet: fleet('Флотилия «Лидер Плюс»', ['Грантовые Верфи'], ['Лицей', 'Олимпиада']),
  },
}
