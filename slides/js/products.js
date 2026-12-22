/* MANNOL Infographic Studio — Product Registry (js/products.js) */
(function (global) {
  'use strict';

  const CUSTOM_KEY = 'mannol_products_custom_v1';

  const BASE_PRODUCTS = [
    {
      id: 'MN7915_4L',
      code: '7915',
      name: 'EXTREME',
      viscosity: '5W-40',
      volume: '4 л',
      isEster: true,
      category: 'Моторное • Легковые',
      coverImg: '../final/MN7915_4L.jpg',
      canisterImg: '../src/MN7915_4_F.png',
      canisterWide: true,
      bgImg: 'assets/bg_car_yellow.jpg',
      specs: {
        eyebrow: 'Назначение и спецификации',
        showTopShapka: true,
        showBottomShapka: true,
        rows: [
          {
            label: 'Тип масла',
            value: 'Моторное',
            note: ''
          },
          {
            label: 'Основа масла',
            value: 'Синтетика + ESTER',
            note: ''
          },
          {
            label: 'Тип двигателя',
            value: 'Бензин и дизель',
            note: 'С турбонаддувом и без, включая авто с пробегом'
          },
          {
            label: 'Транспорт',
            value: 'Легковой • SUV • LCV',
            note: ''
          }
        ],
        approvalsTitle: 'Спецификации и допуски OEM',
        approvalsSource: 'SCT ESTER TECHNOLOGY',
        approvals: [
          { key: 'SAE', value: '5W-40' },
          { key: 'API', value: 'SP/CH-4' },
          { key: 'ACEA', value: 'A3/B4' }
        ],
        oemList: [
          'VW 502 00 / 505 00',
          'MB 229.5 / 229.3 / 226.5',
          'BMW LL-01 / LL-98',
          'PORSCHE A40',
          'RENAULT RN0710 / RN0700',
          'PSA B71 2296',
          'FIAT 9.55535-H2 / Z2',
          'CHRYSLER MS-10850 / 10896 / 12991'
        ]
      },
      props: {
        eyebrow: 'Преимущества и характеристики',
        showTopShapka: true,
        showBottomShapka: true,
        kpis: [
          { icon: 'frost', tone: 'cold', value: '−38 °C', label: 'Температура застывания' },
          { icon: 'fire', tone: 'hot', value: '224 °C', label: 'Температура вспышки' },
          { icon: 'drop', tone: '', value: '10,05', label: 'Щелочное число (TBN)' }
        ],
        benefits: [
          {
            icon: 'shield',
            title: 'Прочная масляная плёнка ESTER',
            desc: 'Защита от износа при холодном пуске, в пробках и режиме Start-Stop'
          },
          {
            icon: 'thermo',
            title: 'Запас щелочного числа (TBN)',
            desc: 'Стабильность при топливе переменного качества (сера до 500 ppm)'
          },
          {
            icon: 'spark',
            title: 'Чистота двигателя и Long Life',
            desc: 'Высокая термоокислительная стабильность на всём интервале замены'
          }
        ],
        tds: [
          { name: 'Кинематическая вязкость при 100 °C', value: '13,32', unit: 'мм²/с' },
          { name: 'Кинематическая вязкость при 40 °C', value: '82,10', unit: 'мм²/с' },
          { name: 'Индекс вязкости', value: '165', unit: '' },
          { name: 'Вязкость HTHS при 150 °C', value: '3,70', unit: 'мПа·с' },
          { name: 'Динамическая вязкость CCS при −30 °C', value: '6443', unit: 'мПа·с' },
          { name: 'Плотность при 15 °C', value: '0,850', unit: 'г/см³' }
        ]
      }
    },
    {
      id: 'MN8104_1L',
      code: '8104',
      name: 'MTF-4',
      viscosity: '75W-80',
      volume: '1 л',
      isEster: false,
      category: 'Трансмиссия • МКПП',
      coverImg: '../final/transmission_oils/MN8104_1L.jpg',
      canisterImg: '../src/MN8104_1_F.png',
      canisterWide: false,
      bgImg: 'assets/bg_gearbox_yellow.jpg',
      specs: {
        eyebrow: 'Назначение и спецификации',
        showTopShapka: true,
        showBottomShapka: true,
        rows: [
          {
            label: 'Тип масла',
            value: 'Трансмиссионное',
            note: ''
          },
          {
            label: 'Основа масла',
            value: 'Синтетическое',
            note: ''
          },
          {
            label: 'Тип узла',
            value: 'МКПП (5- и 6-ступ.)',
            note: 'Синхронизированные КПП, в т.ч. с дифференциалом'
          },
          {
            label: 'Транспорт',
            value: 'Легковой • LCV',
            note: ''
          }
        ],
        approvalsTitle: 'Спецификации и соответствия OEM',
        approvalsSource: 'GEAR OIL GL-4',
        approvals: [
          { key: 'SAE', value: '75W-80' },
          { key: 'API', value: 'GL-4' }
        ],
        oemList: [
          'VW G 009 317 / G 052 171 / 178 / 512 / 527 / 532 / 726 / 798 / G 055 726',
          'BMW MTF LT-1 / LT-2 / LT-3 / LT-4',
          'MB 235.10',
          'FORD WSS-M2C200-D2',
          'PSA B71 2330 / 9730A2 / 9730A8',
          'TOYOTA JWS 227',
          'MITSUBISHI MZ312644',
          'NISSAN 999MP-MTF20P'
        ]
      },
      props: {
        eyebrow: 'Преимущества и характеристики',
        showTopShapka: true,
        showBottomShapka: true,
        kpis: [
          { icon: 'frost', tone: 'cold', value: '−30 °C', label: 'Лёгкое переключение до' },
          { icon: 'drop', tone: 'hot', value: 'GL-4', label: 'Стандарт защиты КПП' },
          { icon: 'fire', tone: '', value: '75W-80', label: 'Низковязкая синтетика' }
        ],
        benefits: [
          {
            icon: 'shield',
            title: 'Плавная работа синхронизаторов',
            desc: 'Антифрикционный пакет снижает трение и облегчает переключение передач'
          },
          {
            icon: 'thermo',
            title: 'Защита шестерён под нагрузкой',
            desc: 'Устойчивая масляная плёнка снижает шум, износ и пенообразование'
          },
          {
            icon: 'spark',
            title: 'Совместимость с уплотнениями',
            desc: 'Защищает от коррозии и предотвращает набухание и усадку сальников'
          }
        ],
        tds: [
          { name: 'Класс вязкости SAE', value: '75W-80', unit: '' },
          { name: 'Класс эксплуатационных свойств', value: 'API GL-4', unit: '' },
          { name: 'Тип базового масла', value: 'Синтетическое', unit: '' },
          { name: 'Рабочий порог переключения зимой', value: 'до −30', unit: '°C' }
        ]
      }
    },
    {
      id: 'MN7202_1L',
      code: '7202',
      name: '4-TAKT PLUS',
      viscosity: '10W-40',
      volume: '1 л',
      isEster: true,
      category: 'Мототехника 4T',
      coverImg: '../final/MN7202_1L.jpg',
      canisterImg: '../src/MN7202_1_F.png',
      canisterWide: false,
      bgImg: 'assets/bg_car_yellow.jpg',
      specs: {
        eyebrow: 'Назначение и спецификации',
        showTopShapka: true,
        showBottomShapka: true,
        rows: [
          {
            label: 'Тип масла',
            value: 'Моторное',
            note: ''
          },
          {
            label: 'Основа масла',
            value: 'Полусинтетика + ESTER',
            note: ''
          },
          {
            label: 'Двигатель и сцепление',
            value: '4T бензин • «Мокрое» MA2',
            note: 'Воздушное и жидкостное охлаждение, без катализатора'
          },
          {
            label: 'Техника',
            value: 'Мото • Скутеры • ATV',
            note: ''
          }
        ],
        approvalsTitle: 'Официальные спецификации',
        approvalsSource: 'SCT ESTER TECHNOLOGY',
        approvals: [
          { key: 'SAE', value: '10W-40' },
          { key: 'API', value: 'SL' },
          { key: 'JASO', value: 'MA/MA2' }
        ],
        oemList: []
      },
      props: {
        eyebrow: 'Преимущества и характеристики',
        showTopShapka: true,
        showBottomShapka: true,
        kpis: [
          { icon: 'drop', tone: 'hot', value: 'MA2', label: 'Чёткое «мокрое» сцепление' },
          { icon: 'fire', tone: '', value: '4T', label: 'Воздушное и жидк. охл.' },
          { icon: 'frost', tone: 'cold', value: '10W-40', label: 'Стабильная вязкость' }
        ],
        benefits: [
          {
            icon: 'shield',
            title: 'Без пробуксовки сцепления (MA2)',
            desc: 'Оптимальный коэффициент трения дисков при трогании и разгоне'
          },
          {
            icon: 'thermo',
            title: 'Противоизносная защита ESTER',
            desc: 'Эстеры защищают стенки цилиндров и КПП на высоких оборотах'
          },
          {
            icon: 'spark',
            title: 'Чистота и антипенные свойства',
            desc: 'Моющие присадки и ингибиторы коррозии продлевают ресурс мотора'
          }
        ],
        tds: [
          { name: 'Класс вязкости SAE', value: '10W-40', unit: '' },
          { name: 'Спецификация JASO', value: 'MA / MA2', unit: '' },
          { name: 'Рекомендация API', value: 'SL', unit: '' },
          { name: 'Тип базового масла', value: 'Полусинтетика + ESTER', unit: '' }
        ]
      }
    }
  ];

  function loadCustomProducts() {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveCustomProducts(list) {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(list || []));
    } catch (e) {
      console.warn('Cannot save custom products:', e);
    }
  }

  function getAllProducts() {
    return [...BASE_PRODUCTS, ...loadCustomProducts()];
  }

  function getProductById(id) {
    const all = getAllProducts();
    return all.find(p => p.id === id) || all[0];
  }

  function addCustomProduct(prod) {
    const list = loadCustomProducts();
    list.push(prod);
    saveCustomProducts(list);
    return prod;
  }

  global.MannolProducts = {
    BASE_PRODUCTS,
    getAllProducts,
    getProductById,
    addCustomProduct
  };
})(window);
