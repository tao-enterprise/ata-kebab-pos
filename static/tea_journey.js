// ═══════════════════════════════════════════════════════════════════════════
// 隐韵茶社 — HIDDEN NOTE TEA JOURNEY ENGINE
// Three-step guided journey: Region → Brewing Method → Apparatus
// Used by both patron portal (Menu tab) and POS (Hidden Note Mode)
// ═══════════════════════════════════════════════════════════════════════════

const TEA_JOURNEY = (() => {

// ─────────────────────────────────────────────────────────────────────────────
// I. DATA: FOUR REGIONS → SIX TEA CATEGORIES
// ─────────────────────────────────────────────────────────────────────────────
const REGIONS = {
    yunnan: {
        id: 'yunnan',
        name: '云南茶区',
        nameEn: 'Yunnan',
        subtitle: 'Southwest Ancient Forests',
        description: 'The cradle of all tea. Ancient arbor trees thousands of years old. The birthplace of Pu\'er, where tea is still harvested from wild trees rooted before the Pyramids were built.',
        climate: 'Tropical highland, 1200–2500m altitude',
        character: 'Bold, ancient, transformative',
        accent: '#8B6914',
        teas: ['puer_raw', 'puer_ripe', 'yunnan_black', 'yunnan_white']
    },
    fujian: {
        id: 'fujian',
        name: '福建茶区',
        nameEn: 'Fujian',
        subtitle: 'Mountains of Mist & Rock',
        description: 'Home of White Tea and Oolong. The rocky cliffs of Wuyi and the coastal mists of Fuding produce teas of extraordinary mineral depth and floral complexity.',
        climate: 'Subtropical coast & mountain, mineral-rich soil',
        character: 'Floral, mineral, nuanced',
        accent: '#4A7C59',
        teas: ['white_silver_needle', 'white_peony', 'wuyi_rock', 'tieguanyin', 'fujian_black']
    },
    zhejiang: {
        id: 'zhejiang',
        name: '浙江茶区',
        nameEn: 'Zhejiang',
        subtitle: 'West Lake & Dragon Well',
        description: 'The cultural heartland of Chinese green tea. Longjing (Dragon Well) from the hills of Hangzhou has been imperial tribute tea for over a thousand years — pan-fried perfection.',
        climate: 'Subtropical, spring mist, freshwater lakes',
        character: 'Fresh, vegetal, luminous',
        accent: '#3D7A3D',
        teas: ['longjing', 'anji_white', 'biluochun_zj']
    },
    jiangsu_anhui: {
        id: 'jiangsu_anhui',
        name: '江苏·安徽茶区',
        nameEn: 'Jiangsu & Anhui',
        subtitle: 'Yellow Mountain & Verdant Valleys',
        description: 'Huangshan (Yellow Mountain) gives Mao Feng its name. Keemun black tea from Anhui is the backbone of English Breakfast. Huoshan Huangya — the rarest yellow tea.',
        climate: 'Continental, dramatic seasons, mountain fog',
        character: 'Refined, orchid-scented, imperial',
        accent: '#7B5E3A',
        teas: ['huangshan_maofeng', 'keemun', 'huoshan_yellow', 'biluochun_js']
    }
};

const TEAS = {
    // YUNNAN ─────────────────────────────────────────────────────────────
    puer_raw: {
        id: 'puer_raw', region: 'yunnan',
        name: '生普洱', nameEn: 'Raw Puer (Sheng)',
        category: '黑茶 · Dark Tea', categoryEn: 'Dark Tea',
        type: 'dark',
        vintage: 'Aged 3–30 years',
        treeAge: 'Ancient arbor, 100–800+ years',
        harvest: 'Spring (明前) or Autumn',
        description: 'Living tea. Raw Pu\'er ferments naturally over decades, evolving from bitter and astringent to smooth, camphor-sweet, and profound. Each cake is a time capsule.',
        character: ['Bitter sweetness', 'Camphor', 'Forest floor', 'Evolves with age'],
        medicinal: 'Supports digestion, lowers cholesterol, antioxidant-rich (茶多酚)',
        tcmNature: '性凉→性温 (Raw→Aged: Cold to Warm)',
        brewingMethods: ['gongfu', 'boiling', 'cold_steep'],
        color: '#4A3728'
    },
    puer_ripe: {
        id: 'puer_ripe', region: 'yunnan',
        name: '熟普洱', nameEn: 'Ripe Puer (Shou)',
        category: '黑茶 · Dark Tea', categoryEn: 'Dark Tea',
        type: 'dark',
        vintage: 'Fermented 45–60 days (渥堆)',
        treeAge: 'Plantation or Ancient arbor',
        harvest: 'Autumn harvest preferred',
        description: 'Earth transformed. Through controlled wet-piling, ripe Pu\'er achieves in months what raw Pu\'er takes decades. Dark, smooth, earthy — like drinking an ancient forest.',
        character: ['Earthy richness', 'Dark chocolate', 'Dried dates', 'Silken texture'],
        medicinal: 'Strongest fat-dissolving properties, warms the stomach, regulates blood pressure',
        tcmNature: '性温 (Warm)',
        brewingMethods: ['gongfu', 'boiling'],
        color: '#2D1F0E'
    },
    yunnan_black: {
        id: 'yunnan_black', region: 'yunnan',
        name: '滇红 · 云南红茶', nameEn: 'Dian Hong (Yunnan Black)',
        category: '红茶 · Black Tea', categoryEn: 'Black Tea',
        type: 'black',
        vintage: 'Single-season',
        treeAge: 'Ancient arbor preferred (大叶种)',
        harvest: 'Spring Golden Tips',
        description: 'The golden standard. Yunnan\'s large-leaf cultivar produces black tea with natural honey-malt sweetness and golden tips. Deep amber liquor, no bitterness.',
        character: ['Honey malt', 'Cocoa', 'Golden sweetness', 'Smooth finish'],
        medicinal: 'Warms the stomach, improves circulation, rich in theaflavins',
        tcmNature: '性温 (Warm)',
        brewingMethods: ['gongfu', 'western', 'milk_tea'],
        color: '#8B3A0F'
    },
    yunnan_white: {
        id: 'yunnan_white', region: 'yunnan',
        name: '云南白茶', nameEn: 'Yunnan White',
        category: '白茶 · White Tea', categoryEn: 'White Tea',
        type: 'white',
        vintage: 'Single-season, sun-dried',
        treeAge: 'Ancient arbor large-leaf',
        harvest: 'Early Spring',
        description: 'White tea from Yunnan\'s ancient trees — larger leaves than Fujian, bolder character. Sun-withered and dried. Bridges white and dark tea traditions.',
        character: ['Wildflower', 'Melon', 'Gentle sweetness', 'Long finish'],
        medicinal: 'Anti-inflammatory, liver protective, improves with age',
        tcmNature: '性凉 (Cool)',
        brewingMethods: ['gongfu', 'cold_steep', 'boiling'],
        color: '#C8A96E'
    },
    // FUJIAN ─────────────────────────────────────────────────────────────
    white_silver_needle: {
        id: 'white_silver_needle', region: 'fujian',
        name: '白毫银针', nameEn: 'Silver Needle (Bai Hao Yinzhen)',
        category: '白茶 · White Tea', categoryEn: 'White Tea',
        type: 'white',
        vintage: '"一年茶，三年药，七年宝"',
        treeAge: 'Da Bai cultivar, 20–40 years',
        harvest: 'Pre-Qingming (明前), single bud only',
        description: 'The emperor of white teas. Only the single furled bud, coated in silver down, picked before opening. Naturally withered, never fired. Tastes of morning dew and distant flowers.',
        character: ['Cucumber', 'Fresh grass', 'Honey dew', 'Ethereal sweetness'],
        medicinal: 'Fever reduction (退热祛暑), liver protection, powerful antioxidant',
        tcmNature: '性凉 (Cool)',
        brewingMethods: ['gongfu', 'cold_steep', 'grandpa_style'],
        color: '#E8D5A3'
    },
    white_peony: {
        id: 'white_peony', region: 'fujian',
        name: '白牡丹', nameEn: 'White Peony (Bai Mudan)',
        category: '白茶 · White Tea', categoryEn: 'White Tea',
        type: 'white',
        vintage: 'Best aged 3+ years',
        treeAge: 'Da Bai or Shui Xian cultivar',
        harvest: 'Spring, one bud + two leaves',
        description: 'One bud, two leaves — like a flower. More complex and floral than Silver Needle. The leaves add body and a fuller texture while retaining white tea\'s signature delicacy.',
        character: ['Floral', 'Apricot', 'Almond', 'Gentle earthiness with age'],
        medicinal: 'Balances 阴 (Yin), cools summer heat, protects the liver',
        tcmNature: '性凉 (Cool)',
        brewingMethods: ['gongfu', 'cold_steep', 'boiling'],
        color: '#D4B896'
    },
    wuyi_rock: {
        id: 'wuyi_rock', region: 'fujian',
        name: '武夷岩茶 · 大红袍', nameEn: 'Wuyi Rock Oolong (Da Hong Pao)',
        category: '青茶 · Oolong', categoryEn: 'Oolong',
        type: 'oolong',
        vintage: 'Rock mineral (岩韵) character deepens with age',
        treeAge: 'Cliff-growing, mineral-fed',
        harvest: 'Late Spring (谷雨 after)',
        description: 'The King of Tea. Da Hong Pao from the cliffs of Wuyi Mountain — heavily roasted, mineralic, with a persistent "rock rhyme" (岩韵) that lingers for minutes. The original mother bushes are priceless national treasures.',
        character: ['Roasted stone fruit', 'Mineral rock', 'Orchid', '岩韵 rock rhyme'],
        medicinal: 'Aids digestion, clears oiliness, balances 阴阳',
        tcmNature: '性平 (Neutral)',
        brewingMethods: ['gongfu', 'cha_hai'],
        color: '#5C3317'
    },
    tieguanyin: {
        id: 'tieguanyin', region: 'fujian',
        name: '铁观音', nameEn: 'Tieguanyin (Iron Goddess)',
        category: '青茶 · Oolong', categoryEn: 'Oolong',
        type: 'oolong',
        vintage: 'Traditional roasted vs. modern green styles',
        treeAge: 'Cultivar-specific, Anxi terroir',
        harvest: 'Spring and Autumn, hand-picked',
        description: 'The Iron Goddess of Mercy. Named after Guanyin. Anxi county\'s most famous tea — can be made light and floral (modern) or roasted and complex (traditional 传统). The most widely drunk oolong in the world.',
        character: ['Orchid flower', 'Cream', 'Toasty roast (traditional)', 'Persistent finish'],
        medicinal: 'Cuts grease, aids weight management, beautifies skin',
        tcmNature: '性平 (Neutral)',
        brewingMethods: ['gongfu', 'cha_hai'],
        color: '#7A6040'
    },
    fujian_black: {
        id: 'fujian_black', region: 'fujian',
        name: '正山小种 · 金骏眉', nameEn: 'Lapsang Souchong / Jin Jun Mei',
        category: '红茶 · Black Tea', categoryEn: 'Black Tea',
        type: 'black',
        vintage: 'Zhengshan (正山) denotes true Wuyi origin',
        treeAge: 'Wuyi mountain old cultivar',
        harvest: 'Spring golden buds (金骏眉) or leaves (小种)',
        description: 'The world\'s first black tea. Lapsang Souchong — smoke-dried over pine. Jin Jun Mei — the luxury pinnacle, entirely golden buds, naturally sweet without any smoke. Two souls, one lineage.',
        character: ['Pine smoke (Lapsang)', 'Honey gold sweetness (Jin Jun Mei)', 'Longan', 'Mountain freshness'],
        medicinal: 'Warms the body, aids digestion, rich in theaflavins for immunity',
        tcmNature: '性温 (Warm)',
        brewingMethods: ['gongfu', 'western'],
        color: '#6B2D0F'
    },
    // ZHEJIANG ────────────────────────────────────────────────────────────
    longjing: {
        id: 'longjing', region: 'zhejiang',
        name: '龙井 · 西湖龙井', nameEn: 'Longjing (Dragon Well)',
        category: '绿茶 · Green Tea', categoryEn: 'Green Tea',
        type: 'green',
        vintage: 'Pre-Qingming (明前) is paramount',
        treeAge: '龙坞 / 西湖 terroir-specific',
        harvest: 'Before April 4th (明前), hand-fired',
        description: 'The most celebrated Chinese tea. West Lake Dragon Well — flat, jade-green leaves pan-fired by hand in a wok to create chestnut sweetness and luminous pale-green liquor. Imperial tribute for over 1200 years.',
        character: ['Toasted chestnut', 'Fresh peas', 'Sweet grass', 'Clean vegetal'],
        medicinal: 'Anti-radiation (电脑族首选), antioxidant-rich, cools heat',
        tcmNature: '性寒 (Cold)',
        brewingMethods: ['glass_brewing', 'grandpa_style', 'upper_invest'],
        color: '#5A8A3C'
    },
    anji_white: {
        id: 'anji_white', region: 'zhejiang',
        name: '安吉白茶', nameEn: 'Anji White (Green Tea)',
        category: '绿茶 · Green Tea', categoryEn: 'Green Tea',
        type: 'green',
        vintage: 'Temperature-sensitive albino cultivar',
        treeAge: '白叶一号 cultivar — appears white in spring',
        harvest: 'Strictly pre-Qingming, 10-day window only',
        description: 'A green tea that looks white. The Anji White cultivar produces pale jade leaves in cool spring — they whiten due to lack of chlorophyll. The highest natural L-theanine content of any tea: calm focus in a cup.',
        character: ['Orchid', 'Lily', 'Umami', 'Creamy sweetness', 'Extraordinary L-theanine'],
        medicinal: 'Highest known L-theanine (induces alpha waves), stress reduction, mental clarity',
        tcmNature: '性寒 (Cold)',
        brewingMethods: ['glass_brewing', 'grandpa_style'],
        color: '#8AB87A'
    },
    biluochun_zj: {
        id: 'biluochun_zj', region: 'zhejiang',
        name: '碧螺春 (浙江)', nameEn: 'Biluochun (Zhejiang)',
        category: '绿茶 · Green Tea', categoryEn: 'Green Tea',
        type: 'green',
        vintage: 'Pre-Qingming first harvest',
        treeAge: 'Tightly coiled single-bud',
        harvest: 'Pre-dawn harvest, coiled by hand',
        description: 'Frightened by its fragrance. Biluochun (碧螺春 means Green Snail Spring) — tiny coiled buds of extraordinary fragrance. Legend says workers carried it in their chest to keep it warm, and its scent filled the mountain.',
        character: ['Intense floral', 'Orchid and jasmine', 'Fresh fruit', 'Downy sweetness'],
        medicinal: 'Antioxidant, improves alertness, rich in vitamin C',
        tcmNature: '性寒 (Cold)',
        brewingMethods: ['glass_brewing', 'upper_invest'],
        color: '#6B9E50'
    },
    // JIANGSU & ANHUI ─────────────────────────────────────────────────────
    huangshan_maofeng: {
        id: 'huangshan_maofeng', region: 'jiangsu_anhui',
        name: '黄山毛峰', nameEn: 'Huangshan Maofeng',
        category: '绿茶 · Green Tea', categoryEn: 'Green Tea',
        type: 'green',
        vintage: 'Pre-Qingming from Yellow Mountain',
        treeAge: 'Wild growing in Yellow Mountain cloud forest',
        harvest: 'Spring, one bud two leaves',
        description: 'The soul of Yellow Mountain. Mao Feng (Fur Peak) — named for its downy tips and mountain-peak shape. Grown in clouds above 1000m, each leaf holds the mist of Huangshan.',
        character: ['Orchid', 'Chestnut sweetness', 'Mountain mist freshness', 'Gentle umami'],
        medicinal: 'Antioxidant, improves memory and focus, gentle on the stomach',
        tcmNature: '性微寒 (Slightly Cool)',
        brewingMethods: ['glass_brewing', 'grandpa_style', 'gongfu'],
        color: '#4E7C42'
    },
    keemun: {
        id: 'keemun', region: 'jiangsu_anhui',
        name: '祁门红茶 · 祁红', nameEn: 'Keemun (Qimen Black)',
        category: '红茶 · Black Tea', categoryEn: 'Black Tea',
        type: 'black',
        vintage: 'World-renowned since 1875',
        treeAge: 'Zhu Ye Zhong local cultivar',
        harvest: 'Spring first flush',
        description: 'China\'s most internationally celebrated black tea — the backbone of English Breakfast and Earl Grey. The "Burgundy of tea": wine-like complexity, natural orchid and fruity fragrance (祁门香).',
        character: ['Orchid-rose fragrance (祁门香)', 'Dark fruit', 'Wine complexity', 'Smooth tannin'],
        medicinal: 'Warms the stomach, antioxidant, supports cardiovascular health',
        tcmNature: '性温 (Warm)',
        brewingMethods: ['western', 'gongfu', 'milk_tea'],
        color: '#7A2E18'
    },
    huoshan_yellow: {
        id: 'huoshan_yellow', region: 'jiangsu_anhui',
        name: '霍山黄芽', nameEn: 'Huoshan Yellow Bud',
        category: '黄茶 · Yellow Tea', categoryEn: 'Yellow Tea',
        type: 'yellow',
        vintage: 'Among China\'s rarest teas',
        treeAge: 'Mountain cultivar, Huoshan county',
        harvest: 'Strictly pre-Qingming, 2-week window',
        description: 'The most misunderstood category. Yellow tea is green tea given one extra step: 闷黄 (sealed yellowing) — the leaves are wrapped warm, allowing a gentle transformation. The result: the freshness of green with none of the astringency.',
        character: ['Mellow sweetness', 'Cooked vegetables', 'Subtle nuttiness', 'No astringency'],
        medicinal: 'Healthiest for digestion (best for sensitive stomachs), regulates spleen and stomach (健脾益胃)',
        tcmNature: '性凉 (Cool)',
        brewingMethods: ['glass_brewing', 'grandpa_style'],
        color: '#C9A84C'
    },
    biluochun_js: {
        id: 'biluochun_js', region: 'jiangsu_anhui',
        name: '洞庭碧螺春 (江苏)', nameEn: 'Biluochun Dongtingshan',
        category: '绿茶 · Green Tea', categoryEn: 'Green Tea',
        type: 'green',
        vintage: 'True origin: Suzhou Dongting',
        treeAge: 'Interplanted with fruit trees (peach, plum, apricot)',
        harvest: 'Pre-Qingming, pre-dawn',
        description: 'The true origin of Biluochun — grown interplanted with fruit orchards on Dongting Mountain in Suzhou. The tea absorbs natural fruit fragrance from the soil and air. Imperial tribute since Tang Dynasty.',
        character: ['Natural fruit blossom', 'Honey sweetness', 'Coiled-downy texture', 'Long lingering finish'],
        medicinal: 'Antioxidant, anti-fatigue, heart protective',
        tcmNature: '性寒 (Cold)',
        brewingMethods: ['glass_brewing', 'upper_invest'],
        color: '#5C8A45'
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// II. BREWING METHODS — BY DYNASTY, ERA, COUNTRY
// ─────────────────────────────────────────────────────────────────────────────
const BREWING_METHODS = {
    boiling: {
        id: 'boiling',
        name: '煮茶法',
        nameEn: 'Boiled Tea Method',
        era: '上古至汉魏',
        dynasty: 'Pre-Tang / Ancient (Before 618 CE)',
        country: '中国 China',
        countryFlag: '🇨🇳',
        year: '~2700 BCE – 600 CE',
        philosophy: 'Tea as medicine. Before tea was refined culture, it was survival — boiled with ginger, scallion, orange peel, and dates as a healing decoction. The "羹饮法" (soup-drink method).',
        description: 'The oldest way of preparing tea. Leaves, twigs, or compressed cake are boiled directly in water, often with aromatics. Still practiced in Yunnan border communities and Tibet.',
        steps: [
            { step: '备炭', desc: 'Build a charcoal fire. The heat must be sustained and even. "活火" (living fire) — flickering, responsive.' },
            { step: '备水', desc: 'Spring water preferred. "山水上，江水中，井水下" — mountain spring is best (Lu Yu, 茶经).' },
            { step: '投茶', desc: 'Add compressed or loose tea to cold water. For medicinal preparation, add ginger (姜), scallion (葱), orange peel (桔皮), dates (枣).' },
            { step: '煮沸', desc: 'Bring to full boil. Watch for the "三沸" (three boils): fish-eye bubbles (一沸), edge bubbles (二沸), rolling boil (三沸).' },
            { step: '饮用', desc: 'Ladle directly into bowls. Drink hot. The bitterness is medicine. Breathe into the steam first.' }
        ],
        compatibility: ['puer_raw', 'puer_ripe', 'white_peony', 'yunnan_white'],
        mood: 'Ancient medicine, roots, primal warmth'
    },
    jian_cha: {
        id: 'jian_cha',
        name: '煎茶法',
        nameEn: 'Decocted Tea (Tang Method)',
        era: '唐代',
        dynasty: 'Tang Dynasty (618–907 CE)',
        country: '中国 China',
        countryFlag: '🇨🇳',
        year: '618–907 CE',
        philosophy: '"精行俭德" — Refined conduct and virtuous frugality. Lu Yu\'s manifesto: tea drinking as moral cultivation. The Chá Jīng (茶经) codified everything — water quality, fire temperature, vessel choice. Drinking tea was now an act of philosophy.',
        description: 'The Tang court method. Compressed tea cake is roasted, then ground to powder, then sifted. Boiled water is added in stages with precise salt. The world\'s first documented tea ceremony.',
        steps: [
            { step: '炙茶', desc: 'Roast the compressed tea cake near the fire, turning constantly, until it releases fragrance and the surface has "蛤蟆背" (toad-back) texture.' },
            { step: '碾茶', desc: 'Cool the roasted cake, then grind with a stone grinder (碾). The sound should be crisp and clear, not dull.' },
            { step: '罗茶', desc: 'Sift through silk screen (罗) to achieve a consistent, fine powder.' },
            { step: '煎水', desc: 'Heat spring water to the "二沸" stage (edge bubbling, like rolling pearls). Add a measured pinch of salt (盐) — Tang style.' },
            { step: '投末', desc: 'Add tea powder to the boiling water. Use a bamboo whisk (竹筅) to prevent clumping. Stir in one direction.' },
            { step: '三沸成茶', desc: 'Reach third boil (三沸). Scoop the frothy first ladle (孕育最好的泡) and pour last. Serve in 碗 bowls to a maximum of three guests.' }
        ],
        compatibility: ['longjing', 'huangshan_maofeng', 'anji_white', 'biluochun_zj', 'biluochun_js'],
        mood: 'Scholarly ritual, moral intention, luminous discipline'
    },
    dian_cha: {
        id: 'dian_cha',
        name: '点茶法',
        nameEn: 'Whisked Tea (Song Method)',
        era: '宋代',
        dynasty: 'Song Dynasty (960–1279 CE)',
        country: '中国 China · 日本抹茶の祖',
        countryFlag: '🇨🇳',
        year: '960–1279 CE',
        philosophy: '"致清导和" · "禅茶一味" — Clarity leads to harmony. Tea and Zen are one flavor. Emperor Huizong\'s Daguan Tea Classic declared whisked tea the supreme art. The foam was the canvas. Direct ancestor of Japanese matcha.',
        description: 'The apex of Chinese tea aesthetics. Tea powder whisked into hot water in a black Jian Zhan bowl. The goal: stable, clinging white foam (咬盏). Masters used a tea needle to draw calligraphy or flowers in the foam — 茶百戏 (tea painting).',
        steps: [
            { step: '温盏', desc: 'Pre-heat the 建盏 (Jian Zhan black bowl) with boiling water. Warmth is essential for foam stability. The bowl must be warm to the touch but not scalding.' },
            { step: '调膏', desc: 'Measure 2g of finely ground tea powder into the warm bowl. Add a tiny amount (5ml) of water at ~80°C. Use the whisk to grind into a smooth, clump-free paste — "调膏" (making the paste). This is the foundation.' },
            { step: '注汤', desc: 'Add hot water (80–85°C) in a thin, steady stream from the 汤瓶 (hot water ewer). Pour 7 times in increasing volume — "七汤法" (Seven Waters technique).' },
            { step: '七击拂', desc: 'Whisk in vigorous Z-shapes. Seven phases of increasing intensity. The foam must rise to the rim of the bowl and "cling to the glaze" — 咬盏. This proves the tea, water, and bowl temperature are perfect.' },
            { step: '茶百戏', desc: '(Optional) Use a tea needle (茶针) to draw a hidden note (隐韵) in the foam — a character, a flower, or a brushstroke — before presenting to the guest. It will disappear with the first breath.' }
        ],
        compatibility: ['longjing', 'anji_white', 'huangshan_maofeng', 'biluochun_zj'],
        mood: 'Zen meditation, aesthetic perfection, impermanence'
    },
    matcha: {
        id: 'matcha',
        name: '抹茶道',
        nameEn: 'Japanese Matcha Ceremony',
        era: '室町時代',
        dynasty: 'Muromachi Period (1336–1573 CE)',
        country: '日本 Japan',
        countryFlag: '🇯🇵',
        year: '1336–1600 CE (Sen no Rikyū)',
        philosophy: '"和敬清寂" — Harmony, Respect, Purity, Tranquility. Sen no Rikyū codified wabi-cha (侘び茶) — the beauty of imperfection and simplicity. A tea room is a universe. Each movement is practiced until it disappears.',
        description: 'The direct descendant of Song Dynasty dian cha, transformed by 500 years of Zen refinement. Japanese matcha ceremony (茶道) prescribes every movement, every utensil, every word. Two forms: 薄茶 (thin, frothy) and 濃茶 (thick, paste-like).',
        steps: [
            { step: '清洁 (Kiyome)', desc: 'Wipe every utensil with a silk cloth (帛紗 fukusa) in prescribed folding pattern. The cleaning is the ceremony. Each fold is a bow to the guest.' },
            { step: '点前 (Temae)', desc: 'Arrange utensils in specific geometric positions. 茶碗 faces toward the guest. The ladle rests at exact angle. Nothing is accidental.' },
            { step: '薄茶', desc: 'Sift 1.5–2 tsp matcha. Add 80ml hot water at 75–80°C. Whisk with a 茶筅 (chasen) in a fast W-motion until fine froth rises. Rotate the bowl twice before presenting: the front of the bowl (most beautiful side) faces the guest.' },
            { step: '饮茶 (Itadakimasu)', desc: 'Guest receives the bowl with both hands. Bow. Rotate the bowl 90° away (so you drink from the side, not the front — humility). Three-and-a-half sips. The last sip is audible — appreciation.' },
            { step: '赏碗 (Haiken)', desc: 'Guest admires the bowl — its weight, its texture, its imperfections (wabi). Returns it rotated back to its original position with a bow.' }
        ],
        compatibility: ['longjing', 'anji_white', 'biluochun_zj'],
        mood: 'Absolute presence, sacred imperfection, wabi-sabi'
    },
    gongfu: {
        id: 'gongfu',
        name: '工夫茶法',
        nameEn: 'Gongfu Cha (Skill Tea)',
        era: '明清',
        dynasty: 'Ming–Qing Dynasty (1368–1912 CE)',
        country: '中国 China · 闽粤潮汕',
        countryFlag: '🇨🇳',
        year: '1500 CE – present',
        philosophy: '"工夫" means time, skill, and devoted practice. Gongfu cha emerged from Chaoshan (潮汕) Fujian — small teapots (紫砂壶 Yixing), tiny cups, many short steeps. Every second of steeping is a variable. Total command of the leaf.',
        description: 'The living art of Chinese tea. A small Yixing clay teapot, 5–8 tiny cups, and 5–12 steeps of the same leaves — each steep different in character. Gongfu reveals the full life-arc of a tea: its youth, complexity, and final sweetness.',
        steps: [
            { step: '备器', desc: 'Prepare: 紫砂壶 (Yixing teapot), 公道杯 (fairness pitcher), 品茗杯 (tasting cups), 茶漏 (strainer), 茶盘 (tea tray). Each piece has a name and function.' },
            { step: '温壶烫杯', desc: 'Pour boiling water over ALL vessels. This is not cleaning — it is harmonizing temperature. A cold teapot will "steal heat" from the tea.' },
            { step: '赏茶投茶', desc: 'Show the dry leaf to the guest in a 茶则 (tea scoop). Describe its origin, harvest, and character. Then transfer to the warmed teapot. Amount: 1/3 to 1/2 full for oolongs and pu\'er; less for delicate teas.' },
            { step: '洗茶醒茶', desc: 'First steep (5 seconds): "wash and wake" the leaves (醒茶). Discard this liquid — it awakens the leaf, rinses any dust, and begins to unfurl. The real tea is what follows.' },
            { step: '正式冲泡', desc: 'Pour boiling (or near-boiling) water in a circular motion from the edge — never pour directly onto the leaves. Steep: 20s → 25s → 30s → 40s... each steep a little longer. 5–12 infusions. Watch the leaf unfurl through its life.' },
            { step: '分茶', desc: 'Pour through strainer into the 公道杯 (to equalize concentration), then pour equal amounts to all guest cups simultaneously. The tea that falls last is the sweetest — this is 关公巡城 and 韩信点兵.' }
        ],
        compatibility: ['tieguanyin', 'wuyi_rock', 'puer_raw', 'puer_ripe', 'fujian_black', 'yunnan_black', 'keemun', 'yunnan_white', 'white_peony'],
        mood: 'Mastery, presence, the full arc of the leaf'
    },
    western: {
        id: 'western',
        name: '西式泡法',
        nameEn: 'Western Steeping',
        era: '近现代',
        dynasty: 'Colonial Era – Modern (17th century CE – present)',
        country: '英国 Britain · 全球 Global',
        countryFlag: '🇬🇧',
        year: '1657 CE – present',
        philosophy: 'Tea democratized. The British East India Company\'s obsession with tea — and Robert Fortune\'s botanical espionage in 1848, smuggling plants from China to Darjeeling — created global tea culture. Larger vessels, longer steeps, milk as buffer for tannins.',
        description: 'Teapot, cup, saucer. Simple and universal. After water, tea is the most consumed beverage on Earth — largely because of this form. Best for black teas that reveal themselves in a single long steep.',
        steps: [
            { step: '烧水', desc: 'Boil fresh cold water. Reboiled water is flat — it has lost dissolved oxygen. For black tea: full boiling. For green/white: 80–85°C.' },
            { step: '温壶', desc: 'Warm the teapot with a little boiling water, swirl, discard. Cold china dulls the flavor.' },
            { step: '投茶', desc: '"One teaspoon per person, and one for the pot." For 500ml, use 4–5g loose leaf. Quality matters far more than quantity.' },
            { step: '注水静置', desc: 'Pour water over the leaves. Steep: 3–5 minutes for black tea. Do not agitate. The tannins will over-extract and turn bitter.' },
            { step: '过滤出汤', desc: 'Pour through a strainer into warmed cups. If taking milk, add milk FIRST (the original reason: to protect fine porcelain from thermal shock).' }
        ],
        compatibility: ['keemun', 'yunnan_black', 'fujian_black'],
        mood: 'Comfort, warmth, the pleasure of simplicity'
    },
    glass_brewing: {
        id: 'glass_brewing',
        name: '玻璃杯冲泡',
        nameEn: 'Glass Cup Brewing',
        era: '现代',
        dynasty: 'Modern China (20th–21st century)',
        country: '中国 China',
        countryFlag: '🇨🇳',
        year: '20th century CE – present',
        philosophy: 'The leaf as spectacle. The invention of clear glass in China allowed tea lovers to watch the leaves dance — the "agony of the leaves" (叶的舞蹈). For needle-shaped or high-grade green teas, watching is half the experience.',
        description: 'A tall glass, hot water, and a few leaves. The simplest and most visual method. The leaves unfurl slowly in the clear water, gradually sinking as they hydrate. The eye participates as much as the palate.',
        steps: [
            { step: '备杯预热', desc: 'Rinse a tall, clear glass with hot water. Set aside.' },
            { step: '候汤', desc: 'For green tea: let boiling water cool to 75–85°C. Never use full boiling on green tea — it scalds the leaves and produces bitterness. "嫩茶温水泡" — tender tea, gentle water.' },
            { step: '投茶', desc: 'Three methods: 上投法 (drop leaves into full glass — for very delicate teas), 中投法 (add water halfway, then leaves, then top up), 下投法 (leaves first, then water — most common).' },
            { step: '赏叶', desc: 'Watch the leaves. Observe as they rotate, absorb water, and slowly sink. Dragon Well leaves stand vertical; Biluochun coils unfurl; Silver Needle blooms. This is "观茶" (leaf watching).' },
            { step: '品饮', desc: 'Sip from the glass directly. No strainer needed for high-grade teas — the wet leaves settle. Refill when 1/3 remains for 2–3 steeps.' }
        ],
        compatibility: ['longjing', 'anji_white', 'biluochun_zj', 'biluochun_js', 'huangshan_maofeng', 'huoshan_yellow', 'white_silver_needle'],
        mood: 'Contemplative, visual, the beauty of the leaf itself'
    },
    cold_steep: {
        id: 'cold_steep',
        name: '冷泡法',
        nameEn: 'Cold Brew / Cold Steep',
        era: '当代',
        dynasty: 'Contemporary (21st century)',
        country: '日本 Japan · 台湾 Taiwan · 全球 Global',
        countryFlag: '🌏',
        year: '1980s–present',
        philosophy: 'Patience as method. Cold water cannot extract tannins and catechins the way hot water can — the result is a tea of pure sweetness, amino acids (茶氨酸), and minimal bitterness. Time does what heat cannot.',
        description: 'Tea steeped in cold water for 4–12 hours. The slow, cold extraction reveals a completely different face of the leaf. Best for teas with high amino acid content: Silver Needle, Anji White, high-grade green teas.',
        steps: [
            { step: '备器', desc: 'A clean glass jar or cold-brew bottle. Cold filtered water.' },
            { step: '投茶', desc: 'Use 2–3x the normal amount of tea. The cold extraction is less efficient and needs more leaf. 5–7g per 500ml.' },
            { step: '注冷水', desc: 'Pour cold (or room temperature) water over the leaves. Do not use ice — it melts unevenly and dilutes.' },
            { step: '冷藏静置', desc: 'Seal and refrigerate for 6–12 hours. Green teas: 6 hours. White teas: 8–12 hours. Pu\'er: 12+ hours. Patience.' },
            { step: '过滤饮用', desc: 'Strain through fine mesh. The resulting tea is sweet, low-bitterness, crystalline. Serve over ice or chilled. Can be kept refrigerated for 24 hours.' }
        ],
        compatibility: ['white_silver_needle', 'anji_white', 'longjing', 'yunnan_white', 'white_peony'],
        mood: 'Patience, sweetness, summer clarity'
    },
    grandpa_style: {
        id: 'grandpa_style',
        name: '爷爷泡法',
        nameEn: 'Grandpa Style',
        era: '民间 Folk',
        dynasty: 'Folk tradition, timeless',
        country: '中国 China',
        countryFlag: '🇨🇳',
        year: 'Timeless',
        philosophy: 'The anti-ceremony. Leaves floating free in a glass — no measurements, no rules, no pretension. The way tea was drunk in Chinese government offices, by scholars, by farmers who just needed tea. The most honest method.',
        description: 'Throw leaves in a glass, add hot water, keep topping up all day. The leaves float, sink, and become companions. The concentration varies constantly — strongest in the morning, gentle by afternoon. Most of the world drinks tea this way.',
        steps: [
            { step: '投茶', desc: 'Add a generous pinch of loose leaf tea directly into your glass or mug. No measurement needed. Go by feel.' },
            { step: '注水', desc: 'Pour hot water directly. For green: 80°C. For black: near-boiling.' },
            { step: '等待', desc: 'Wait 1–2 minutes or not at all, depending on how strong you want it.' },
            { step: '饮用', desc: 'Drink while leaves are still floating if you want. The leaves are part of the tea.' },
            { step: '续水', desc: 'Keep topping up water all day. The flavor evolves. By the last cup, it is pure, gentle sweetness.' }
        ],
        compatibility: ['longjing', 'anji_white', 'white_silver_needle', 'huangshan_maofeng', 'huoshan_yellow'],
        mood: 'Effortless, honest, companionable all-day drinking'
    },
    upper_invest: {
        id: 'upper_invest',
        name: '上投法',
        nameEn: 'Upper Infusion Method',
        era: '明代',
        dynasty: 'Ming Dynasty (1368–1644 CE)',
        country: '中国 China',
        countryFlag: '🇨🇳',
        year: '1368–1644 CE',
        philosophy: 'Ming Emperor Zhu Yuanzhang abolished compressed tea and mandated loose leaf (废团改散). This opened space for the delicacy of glass brewing. The upper invest method was designed to protect the most fragile tenderest buds from being damaged by direct hot-water impact.',
        description: 'Fill the glass 80% with hot water first. Then drop the dry leaves gently onto the surface. They descend slowly through the water, each one hydrating on its journey down. The gentlest method for the most precious teas.',
        steps: [
            { step: '注水', desc: 'Fill the glass 80% full with water at exactly 75–80°C. The temperature is critical — too hot and the leaves burn on contact.' },
            { step: '候温', desc: 'Let the water settle for 10 seconds. The convection currents must calm before the leaves enter.' },
            { step: '投茶', desc: 'Gently drop the dry leaves onto the water surface from a low height. Watch them float, hydrate, and slowly descend. Do not stir.' },
            { step: '观舞', desc: '"Watch the dance" — this is the entire purpose of upper invest. Each needle, each coil, each bud descends at its own pace. Some stand vertical. Some spiral. This is called "茶芽直立" (tea buds standing tall) — a sign of quality.' },
            { step: '品饮', desc: 'Sip after 2–3 minutes. Do not strain. Refill when 1/3 remains.' }
        ],
        compatibility: ['white_silver_needle', 'biluochun_zj', 'biluochun_js', 'anji_white'],
        mood: 'Reverence for the leaf, meditation in watching'
    },
    milk_tea: {
        id: 'milk_tea',
        name: '奶茶调饮',
        nameEn: 'Milk Tea',
        era: '近现代',
        dynasty: 'British Colonial → Modern Global',
        country: '英国·印度·台湾·泰国 Global',
        countryFlag: '🌏',
        year: '1700s CE – present',
        philosophy: 'Tea transformed by milk. The British discovered that adding milk to strong black tea buffs its tannins — the chemistry of the two proteins binding changes the flavor entirely. Taiwan\'s bubble tea and Thailand\'s cha yen are its modern descendants.',
        description: 'Strong tea plus milk plus sweetener. The tea must be bold enough to not be overwhelmed — black teas with body and tannic structure are ideal. A global canvas for infinite variation.',
        steps: [
            { step: '泡制浓茶', desc: 'Brew an extra-strong base: 2x normal tea leaf amount, steep for 5–7 minutes. The tea must be strong enough to cut through milk.' },
            { step: '过滤', desc: 'Strain completely. Remove all leaves.' },
            { step: '加奶', desc: 'Add full-fat milk or cream to taste. The traditional ratio: 60% tea, 40% milk. Milk first into the cup if using fine china (thermal protection).' },
            { step: '调甜', desc: 'Optional: sweeten with rock sugar (冰糖) for Chinese style, jaggery for Indian style (masala chai), condensed milk for Thai style (ชาเย็น).' },
            { step: '变奏', desc: 'Variations: 珍珠奶茶 (tapioca pearls, Taiwan), ชาไทย (Thai tea with spices), Masala Chai (cardamom, ginger, cinnamon, India).' }
        ],
        compatibility: ['keemun', 'yunnan_black', 'fujian_black'],
        mood: 'Comfort, richness, global belonging'
    },
    cha_hai: {
        id: 'cha_hai',
        name: '茶海分茶法',
        nameEn: 'Fair Cup Method (Cha Hai)',
        era: '现代',
        dynasty: 'Modern Gongfu variant',
        country: '中国 China · 台湾 Taiwan',
        countryFlag: '🇨🇳',
        year: '20th century CE',
        philosophy: '公平与公道 — Fairness and righteousness. The 公道杯 (fairness cup / Cha Hai) ensures that no guest receives stronger or weaker tea than another. All cups are filled from the same vessel simultaneously. Tea as an act of equality.',
        description: 'A simplified gongfu method for sharing: tea brewed in a covered bowl (盖碗), strained into a 公道杯 (fairness pitcher), then distributed equally to all guests. More accessible than full gongfu, equally respectful.',
        steps: [
            { step: '备盖碗', desc: 'The 盖碗 (gaiwan — lidded bowl) replaces the teapot. More versatile: suitable for any tea type. Pre-heat with boiling water.' },
            { step: '投茶醒茶', desc: 'Add leaves to the warm gaiwan. First pour (5 seconds): wake the tea (醒茶). Pour this into the 公道杯 and discard.' },
            { step: '正式冲泡', desc: 'Pour hot water in a circle. Place lid slightly offset. Steep 20–30 seconds.' },
            { step: '分茶', desc: 'Pour from gaiwan through strainer directly into 公道杯. Now the entire brew is one unified infusion — all guests will taste the same tea.' },
            { step: '均倒', desc: 'Fill each guest\'s cup equally from the 公道杯. The last guest\'s cup is identical to the first\'s. This is the entire point.' }
        ],
        compatibility: ['tieguanyin', 'wuyi_rock', 'puer_ripe', 'puer_raw', 'yunnan_black'],
        mood: 'Hospitality, fairness, the art of sharing'
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// III. TEA APPARATUS — BY DYNASTY & STYLE
// ─────────────────────────────────────────────────────────────────────────────
const APPARATUS_SETS = {
    ancient_pre_tang: {
        id: 'ancient_pre_tang',
        name: '古法茶具',
        nameEn: 'Ancient Method Set',
        forMethods: ['boiling'],
        dynasty: 'Pre-Tang / Han–Wei',
        pieces: [
            { name: '风炉', nameEn: 'Wind Stove', icon: '🪵', desc: 'A three-legged bronze or clay brazier for charcoal fire. Must breathe freely — the flame is controlled by three mouth-shaped vents.' },
            { name: '釜 (鍑)', nameEn: 'Iron Cauldron', icon: '⚫', desc: 'Cast iron pot. Tang standard: "方其耳，以令正也" — square ears, for uprightness. The tea vessel as moral object.' },
            { name: '竹夹', nameEn: 'Bamboo Tongs', icon: '🥢', desc: 'To transfer hot items without metal touching tea. Bamboo does not corrupt the flavor.' },
            { name: '越瓷碗', nameEn: 'Yue Celadon Bowl', icon: '🍵', desc: 'The famous "jade" celadon of Yue kilns, Zhejiang. Lu Yu rated it highest — its jade-green color makes tea liquor appear more vivid.' }
        ]
    },
    tang_jian: {
        id: 'tang_jian',
        name: '唐代煎茶茶具',
        nameEn: 'Tang Dynasty Decoction Set',
        forMethods: ['jian_cha'],
        dynasty: 'Tang Dynasty',
        pieces: [
            { name: '风炉', nameEn: 'Wind Stove', icon: '🪵', desc: 'Cast bronze or clay charcoal stove. "活火" — the flame must be alive and responsive. The 24-character inscription on Lu Yu\'s wind stove embodied Confucian values.' },
            { name: '碾', nameEn: 'Tea Grinder', icon: '🔵', desc: 'Stone or metal rolling grinder. The tea cake is roasted first, then ground. Sound indicates quality: crisp and clear means perfect grinding.' },
            { name: '罗合', nameEn: 'Silk Sieve', icon: '⭕', desc: 'A silk screen sieve (罗) with a box (合) to catch the powder. The mesh ensures uniform powder — uneven powder makes uneven foam.' },
            { name: '汤瓶 (熟盂)', nameEn: 'Hot Water Ewer', icon: '🏺', desc: 'A lipped pot for controlled hot water pouring. Critical: the spout angle determines pour precision.' },
            { name: '茶碗', nameEn: 'Tea Bowl', icon: '🍵', desc: 'Wide, open bowl without a handle. Tang drinkers passed single bowls between no more than three guests. Jade-green Yue ware preferred.' },
            { name: '竹筅', nameEn: 'Bamboo Whisk', icon: '🎋', desc: 'Thin bamboo strips bundled — precursor to the Song dynasty tea whisk. Used to stir and prevent clumping during boiling.' }
        ]
    },
    song_dian: {
        id: 'song_dian',
        name: '宋代点茶茶具',
        nameEn: 'Song Dynasty Whisked Tea Set',
        forMethods: ['dian_cha'],
        dynasty: 'Song Dynasty',
        pieces: [
            { name: '建盏', nameEn: 'Jian Zhan (Black Bowl)', icon: '🌑', desc: 'The soul of Song tea. A black-glazed ceramic bowl from Jian\'ning, Fujian. Its dark surface makes the white foam — and any drawn patterns — maximally visible. The famous "油滴" (oil spot) and "兔毫" (hare\'s fur) glazes are national treasures.' },
            { name: '汤瓶', nameEn: 'Hot Water Ewer', icon: '🏺', desc: 'A narrow-spouted metal or ceramic ewer for precise, thin water streams. Song versions had very long, narrow spouts — the narrower the spout, the more control. Masterworks of precision design.' },
            { name: '茶筅', nameEn: 'Tea Whisk (Chasen)', icon: '🎋', desc: 'A split-bamboo whisk with 80–120 tines. The number of tines, their thickness and curve, determine the quality of foam. Song whisks were thick and splayed — Japanese chasen evolved from this.' },
            { name: '茶则', nameEn: 'Tea Scoop', icon: '🥄', desc: 'A bamboo or wooden scoop for measuring. Song sources: exactly 2 qian (约4g) per bowl. Precision was philosophical — too much or too little disrupted the harmony.' },
            { name: '茶盏托', nameEn: 'Bowl Stand', icon: '🫙', desc: 'A small lacquer or ceramic saucer designed to cradle the wide-mouthed Jian Zhan. Prevents heat loss and elevates the bowl for presentation.' },
            { name: '茶针', nameEn: 'Tea Needle', icon: '📌', desc: 'A fine-pointed instrument for drawing 茶百戏 (tea art) — characters, flowers, mountains — in the foam surface before serving. The "Hidden Note" (隐韵).' }
        ]
    },
    japanese_matcha: {
        id: 'japanese_matcha',
        name: '日本抹茶道具',
        nameEn: 'Japanese Matcha Utensil Set',
        forMethods: ['matcha'],
        dynasty: 'Muromachi–Edo Japan',
        pieces: [
            { name: '抹茶碗 (茶碗)', nameEn: 'Matcha Bowl (Chawan)', icon: '🍵', desc: 'The center of the universe in tea ceremony. A wide, irregular bowl — each is unique, handmade, imperfect. Famous wares: Raku (楽), Hagi (萩), Karatsu (唐津). The bowl is named, valued, and cared for like a living being.' },
            { name: '茶筅 (茶筌)', nameEn: 'Chasen (Bamboo Whisk)', icon: '🎋', desc: '100–120 tines of split bamboo, bound with thread. Japanese chasen are finer and more elaborate than Song dynasty whisks. Each chasen is used for about 40 preparations before retirement. A retired chasen is burned in an annual ceremony (茶筅供養).' },
            { name: '茶杓 (茶勺)', nameEn: 'Chashaku (Tea Scoop)', icon: '🥄', desc: 'A single piece of ivory, bamboo, or wood, shaped by hand. Each chashaku has a "name poem" (銘) composed by its maker — a small poem about a season, a feeling, a memory.' },
            { name: '茶入 / 棗', nameEn: 'Chaire / Natsume (Tea Caddy)', icon: '🫙', desc: '茶入: a small ceramic caddy for thick tea (濃茶). 棗 (natsume): a lacquered wooden container for thin tea (薄茶), named for its jujube-berry shape.' },
            { name: '柄杓', nameEn: 'Hishaku (Ladle)', icon: '🥄', desc: 'A long bamboo ladle for transferring hot water from the iron kettle. The angle and diameter of the bowl vary by season — summer is shallower (less heat), winter is deeper (more heat). The ladle encodes the season.' },
            { name: '帛紗 (袱紗)', nameEn: 'Fukusa (Silk Cloth)', icon: '🟪', desc: 'A square of folded silk used to ritually clean each utensil. Each fold has a name. The process of folding is a meditation. Hosts use purple; guests use red or green.' }
        ]
    },
    ming_qing_gongfu: {
        id: 'ming_qing_gongfu',
        name: '明清工夫茶具',
        nameEn: 'Ming-Qing Gongfu Tea Set',
        forMethods: ['gongfu', 'cha_hai'],
        dynasty: 'Ming–Qing Dynasty',
        pieces: [
            { name: '紫砂壶', nameEn: 'Yixing Zisha Teapot', icon: '🫖', desc: 'The crown jewel of gongfu tea. Made from purple, red, or green Yixing clay — unglazed, porous. Absorbs tea oils over years, developing a "teapot patina" (茶垢) that improves with age. A well-seasoned Yixing teapot is said to brew tea from water alone.' },
            { name: '盖碗', nameEn: 'Gaiwan (Lidded Bowl)', icon: '🍵', desc: 'Three-piece: bowl, lid, saucer — representing 天地人 (Heaven, Earth, Humanity). More versatile than teapots: no flavor absorption, good for comparing teas. The lid angles to strain leaves when pouring.' },
            { name: '公道杯 (茶海)', nameEn: 'Fairness Pitcher (Cha Hai)', icon: '🏺', desc: 'Receives tea from the teapot/gaiwan and equates the concentration before distribution. Its name means "fair and righteous" — no guest receives stronger tea than another. An act of hospitality encoded in ceramic.' },
            { name: '品茗杯', nameEn: 'Tasting Cups (Pinming)', icon: '☕', desc: 'Tiny cups: 30–50ml. Small enough to drink in two sips — forcing attention, preventing casual consumption. Often with "fragrance cups" (闻香杯) for the nose.' },
            { name: '茶漏', nameEn: 'Strainer (Cha Lou)', icon: '⭕', desc: 'A small mesh strainer placed over the fairness pitcher to catch any leaf fragments. Keeps the liquor crystal clear.' },
            { name: '茶盘', nameEn: 'Tea Tray (Cha Pan)', icon: '🟫', desc: 'A wooden or bamboo tray that catches overflow water. The culture of "feeding the tea tray" — pouring water over it — came from the practice of tempering the wood and cleaning vessels in one motion.' },
            { name: '茶则', nameEn: 'Tea Scoop (Cha Ze)', icon: '🥄', desc: 'A bamboo or wood scoop to transfer dry leaf from caddy to teapot without contamination from hands.' },
            { name: '六君子', nameEn: 'Six Gentlemen (Liu Junzi)', icon: '🎋', desc: 'The set of six utensils: 茶筒 (holder), 茶则 (scoop), 茶漏 (funnel), 茶夹 (tongs), 茶针 (needle/pick), 茶刀 (knife for puerh cakes). Each is a "gentleman" — has its function, its role, its dignity.' }
        ]
    },
    modern_glass: {
        id: 'modern_glass',
        name: '现代玻璃茶具',
        nameEn: 'Modern Glass Set',
        forMethods: ['glass_brewing', 'grandpa_style', 'upper_invest', 'cold_steep'],
        dynasty: 'Modern China (20th–21st century)',
        pieces: [
            { name: '玻璃杯', nameEn: 'Glass Cup', icon: '🥃', desc: 'Clear borosilicate glass — heat-resistant, transparent. The entire journey of the leaf is visible. For green teas, the visual experience is part of the flavor.' },
            { name: '茶荷', nameEn: 'Tea Holder (Cha He)', icon: '🫙', desc: 'A small open vessel to display and present dry leaf before brewing. The guest observes, smells, and approves the tea before water is added.' },
            { name: '茶滤', nameEn: 'Fine Mesh Strainer', icon: '⭕', desc: 'Stainless or bamboo mesh filter for glass brewing. Catches fine leaf particles without affecting flavor.' },
            { name: '温度计', nameEn: 'Water Thermometer', icon: '🌡️', desc: 'Modern precision: different teas require different temperatures. A digital thermometer ensures green teas are never scalded. "嫩茶温水泡" (delicate teas need gentler water).' },
            { name: '茶道组', nameEn: 'Tea Tool Set', icon: '🎋', desc: 'A modern simplified version of the six gentlemen — usually 4–5 pieces in a stand.' }
        ]
    },
    western_set: {
        id: 'western_set',
        name: '西式茶具',
        nameEn: 'Western Tea Set',
        forMethods: ['western', 'milk_tea'],
        dynasty: 'British Colonial – Modern',
        pieces: [
            { name: '瓷茶壶', nameEn: 'Porcelain Teapot', icon: '🫖', desc: 'Round-bellied white or decorated porcelain — English bone china, Wedgwood blue, or Meissen. Designed for a single long steep of 3–5 minutes with a built-in strainer basket.' },
            { name: '茶杯碟', nameEn: 'Cup & Saucer', icon: '☕', desc: 'The saucer originated as a cooling vessel — hot tea was poured into the saucer to cool for drinking. The British stopped this practice as "common" by the 1900s.' },
            { name: '茶滤架', nameEn: 'Tea Strainer & Stand', icon: '⭕', desc: 'Placed over the cup while pouring. The stand prevents drips on the tablecloth — a small but important artifact of British domestic order.' },
            { name: '牛奶壶', nameEn: 'Milk Jug', icon: '🏺', desc: 'For serving milk separately. The eternal debate: milk first or tea first? Originally, milk was added first to protect fine china from thermal shock.' },
            { name: '方糖夹', nameEn: 'Sugar Tongs', icon: '🥄', desc: 'Silver or silver-plated tongs for placing sugar cubes. Touching sugar with fingers was considered improper in Victorian society.' }
        ]
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// IV. HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function getTeaByRegion(regionId) {
    return Object.values(TEAS).filter(t => t.region === regionId);
}

function getCompatibleMethods(teaId) {
    const tea = TEAS[teaId];
    if (!tea) return [];
    return tea.brewingMethods.map(id => BREWING_METHODS[id]).filter(Boolean);
}

function getApparatus(methodId) {
    return Object.values(APPARATUS_SETS).filter(s => s.forMethods.includes(methodId));
}

function getTypeColor(type) {
    const colors = {
        green: '#3D7A3D', white: '#C8A96E', yellow: '#C9A84C',
        oolong: '#7A6040', black: '#6B2D0F', dark: '#2D1F0E'
    };
    return colors[type] || '#5A5A5A';
}

function getTypeName(type) {
    const names = {
        green: '绿茶', white: '白茶', yellow: '黄茶',
        oolong: '青茶', black: '红茶', dark: '黑茶'
    };
    return names[type] || type;
}

// ─────────────────────────────────────────────────────────────────────────────
// V. UI RENDERER — PATRON PORTAL
// ─────────────────────────────────────────────────────────────────────────────

function renderPatronJourney(container, products, onOrderReady, mode) {
    const isPortal = !mode || mode === 'portal';
    // State
    let state = { region: null, tea: null, method: null, apparatus: null };
    function _makeApparatus() { return { selections: new Map() }; }

    // ── Local mutable copies of the module-level constants ─────────────────
    // These shadow the outer consts so all inner render functions automatically
    // reflect server-persisted edits (name changes, hidden flags, brewing method
    // overrides, region edits, etc.) after _loadServerOverrides() runs.
    // NOTE: We copy from the outer-scope consts directly (accessible via closure)
    // — NOT from window.TEA_JOURNEY which doesn't exist at call time.
    let _TEAS            = Object.fromEntries(Object.entries(TEAS).map(([k,v]) => [k, {...v}]));
    let _REGIONS         = Object.fromEntries(Object.entries(REGIONS).map(([k,v]) => [k, {...v}]));
    let _BREWING_METHODS = Object.fromEntries(Object.entries(BREWING_METHODS).map(([k,v]) => [k, {...v}]));

    async function _loadServerOverrides() {
        try {
            const r = await fetch('/api/tea_journey/data');
            if (!r.ok) return;
            const sv = await r.json();

            // Merge tea overrides onto local copy
            Object.entries(sv.teas || {}).forEach(([id, ov]) => {
                if (_TEAS[id]) {
                    Object.assign(_TEAS[id], ov);
                } else if (ov._isCustom) {
                    // Derive category fields from type so the badge never shows "undefined"
                    const _typeCategoryMap = {
                        green:  { category: '绿茶 · Green Tea',  categoryEn: 'Green Tea'  },
                        white:  { category: '白茶 · White Tea',  categoryEn: 'White Tea'  },
                        yellow: { category: '黄茶 · Yellow Tea', categoryEn: 'Yellow Tea' },
                        oolong: { category: '青茶 · Oolong',     categoryEn: 'Oolong'     },
                        black:  { category: '红茶 · Black Tea',  categoryEn: 'Black Tea'  },
                        dark:   { category: '黑茶 · Dark Tea',   categoryEn: 'Dark Tea'   },
                    };
                    const _catDefaults = _typeCategoryMap[ov.type] || { category: ov.type || '茶', categoryEn: ov.type || 'Tea' };
                    _TEAS[id] = {
                        // Safe fallback values for all fields the card template renders
                        category:    _catDefaults.category,
                        categoryEn:  _catDefaults.categoryEn,
                        character:   [],
                        medicinal:   '',
                        tcmNature:   '',
                        treeAge:     '',
                        harvest:     '',
                        vintage:     '',
                        ...ov,
                        id,
                        // Re-apply derived category if not explicitly overridden
                        ...(!ov.category ? _catDefaults : {}),
                    };
                }
            });

            // Merge region overrides
            Object.entries(sv.regions || {}).forEach(([id, ov]) => {
                if (_REGIONS[id]) Object.assign(_REGIONS[id], ov);
            });

            // Merge brewing method overrides
            Object.entries(sv.methods || {}).forEach(([id, ov]) => {
                if (_BREWING_METHODS[id]) Object.assign(_BREWING_METHODS[id], ov);
            });
        } catch(e) {
            // Non-fatal — fall back to hardcoded defaults
        }
    }

    // Re-wire helpers to use the local mutable copies
    function getTeaByRegion(regionId) {
        return Object.values(_TEAS).filter(t => t.region === regionId && !t.hidden);
    }
    function getCompatibleMethods(teaId) {
        const tea = _TEAS[teaId];
        if (!tea) return [];
        return (tea.brewingMethods || []).map(id => _BREWING_METHODS[id]).filter(Boolean);
    }

    const css = `
    <style id="tea-journey-styles">
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Noto+Serif+SC:wght@300;400;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap');

    /* ── Design tokens — mirror patron_style.css ── */
    #tea-journey {
        --void:         #090E0B;
        --void-1:       #0D1610;
        --void-2:       #111C15;
        --void-3:       #16231A;
        --glass-0:      rgba(255,255,255,0.025);
        --glass-1:      rgba(255,255,255,0.055);
        --glass-2:      rgba(255,255,255,0.085);
        --glass-3:      rgba(255,255,255,0.12);
        --glass-rim:    rgba(255,255,255,0.08);
        --glass-sage:   rgba(126,200,164,0.22);
        --glass-gold:   rgba(201,163,90,0.22);
        --sage:         #7EC8A4;
        --sage-dim:     rgba(126,200,164,0.16);
        --sage-faint:   rgba(126,200,164,0.07);
        --gold:         #C9A35A;
        --gold-dim:     rgba(201,163,90,0.16);
        --cream:        #F0EAE0;
        --cream-2:      rgba(240,234,224,0.75);
        --cream-3:      rgba(240,234,224,0.42);
        --cream-4:      rgba(240,234,224,0.18);
        --cream-5:      rgba(240,234,224,0.08);
        --cinnabar:     #9B2020;
        --cinnabar-dim: rgba(155,32,32,0.22);
        --r-sm:  8px;
        --r-md:  14px;
        --r-lg:  20px;
        --r-pill:100px;
        --ease:  cubic-bezier(0.16,1,0.3,1);
        --font-display: 'Cormorant Garamond','Noto Serif SC',serif;
        --font-body:    'DM Sans',system-ui,sans-serif;
        --font-cn:      'Noto Serif SC',serif;
        font-family: var(--font-body);
        background: var(--void);
        min-height: 100vh;
        color: var(--cream);
        position: relative;
    }
    #tea-journey * { box-sizing: border-box; }

    /* Subtle ambient glow */
    #tea-journey::before {
        content:''; position:fixed; inset:0; pointer-events:none; z-index:0;
        background:
            radial-gradient(ellipse at 15% 20%, rgba(126,200,164,0.05) 0%, transparent 55%),
            radial-gradient(ellipse at 85% 80%, rgba(201,163,90,0.04) 0%, transparent 55%);
    }

    /* ── HEADER ── */
    .tj-header {
        text-align:center; padding:2rem 1rem 0.75rem;
        position:relative; z-index:1;
    }
    .tj-back-top {
        position:absolute; top:2rem; left:1.2rem;
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:var(--r-pill); width:36px; height:36px;
        display:flex; align-items:center; justify-content:center;
        color:var(--cream-3); cursor:pointer;
        transition:background 0.2s, color 0.2s;
    }
    .tj-back-top:hover { background:var(--glass-2); color:var(--cream); }
    .tj-back-top svg { width:16px; height:16px; stroke:currentColor; fill:none; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
    .tj-header-title {
        font-family:var(--font-cn); font-size:clamp(1.4rem,5vw,2rem);
        font-weight:400; letter-spacing:0.25em; color:var(--cream);
        margin:0;
    }
    .tj-header-sub {
        font-family:var(--font-display); font-size:0.8rem;
        letter-spacing:0.12em; color:var(--cream-3);
        margin:0.3rem 0 0; font-style:italic;
    }

    /* ── STEP NAV DOTS ── */
    .tj-steps-nav {
        display:flex; align-items:center; justify-content:center;
        gap:0; padding:1.25rem 1rem 0.5rem; position:relative; z-index:1;
    }
    .tj-step-dot {
        display:flex; flex-direction:column; align-items:center; gap:6px;
        position:relative; flex:1; max-width:90px;
    }
    .tj-step-dot:not(:first-child)::before {
        content:''; position:absolute; top:16px; right:50%;
        width:100%; height:1px; background:var(--glass-rim);
        transform:translateX(-50%);
    }
    .tj-step-dot.done:not(:first-child)::before  { background:var(--sage-dim); }
    .tj-step-dot.active:not(:first-child)::before { background:var(--sage-dim); }
    .dot {
        width:32px; height:32px; border-radius:50%;
        display:flex; align-items:center; justify-content:center;
        font-family:var(--font-body); font-size:0.75rem; font-weight:500;
        background:var(--glass-1); border:1px solid var(--glass-rim);
        color:var(--cream-3); position:relative; z-index:1;
        transition:all 0.25s var(--ease);
    }
    .tj-step-dot.active .dot {
        background:var(--sage-dim); border-color:var(--glass-sage);
        color:var(--sage); box-shadow:0 0 14px rgba(126,200,164,0.18);
    }
    .tj-step-dot.done .dot {
        background:var(--glass-2); border-color:var(--glass-rim);
        color:var(--sage); font-size:0.85rem;
    }
    .tj-step-dot.clickable { cursor:pointer; }
    .tj-step-dot.clickable:hover .dot { background:var(--glass-2); color:var(--cream); }
    .tj-step-dot .label {
        font-family:var(--font-cn); font-size:0.65rem;
        letter-spacing:0.1em; color:var(--cream-3);
    }
    .tj-step-dot.active .label { color:var(--sage); }
    .tj-step-dot.done .label   { color:var(--cream-3); }

    /* ── SECTION WRAPPER ── */
    .tj-section {
        padding:1.25rem 1.1rem 5rem;
        position:relative; z-index:1; max-width:520px; margin:0 auto;
    }
    .tj-section-title {
        font-family:var(--font-display); font-size:1.05rem;
        font-weight:400; letter-spacing:0.14em; text-transform:uppercase;
        color:var(--sage); text-align:center; margin-bottom:0.35rem;
    }
    .tj-section-sub {
        font-size:0.78rem; color:var(--cream-3); text-align:center;
        margin:0 0 1.4rem; font-style:italic; line-height:1.5;
    }
    .tj-section-sub strong { color:var(--cream-2); font-style:normal; }

    /* ── BOTTOM NAV BAR ── */
    .tj-nav {
        position:fixed; bottom:0; left:0; right:0; z-index:100;
        padding:0.75rem 1.2rem calc(0.75rem + env(safe-area-inset-bottom,0));
        display:flex; justify-content:center; gap:0.6rem;
        background:linear-gradient(to top, var(--void) 70%, transparent);
    }
    .tj-btn {
        display:inline-flex; align-items:center; justify-content:center;
        font-family:var(--font-body); font-size:0.68rem;
        letter-spacing:0.18em; text-transform:uppercase;
        padding:13px 28px; min-height:48px; border-radius:var(--r-pill);
        border:1px solid transparent; cursor:pointer;
        transition:all 0.22s var(--ease); font-weight:400;
    }
    .tj-btn-primary {
        background:var(--sage-dim) !important; color:var(--sage) !important;
        border-color:var(--glass-sage) !important;
    }
    .tj-btn-primary:hover {
        background:rgba(126,200,164,0.24) !important;
        transform:translateY(-1px);
    }
    .tj-btn-secondary {
        background:var(--glass-1) !important; color:var(--cream-2) !important;
        border-color:var(--glass-rim) !important;
    }
    .tj-btn-secondary:hover {
        background:var(--glass-2) !important; transform:translateY(-1px);
    }
    .tj-btn-gold {
        background:var(--gold-dim); color:var(--gold);
        border-color:var(--glass-gold);
    }
    .tj-btn-gold:hover { background:rgba(201,163,90,0.24); transform:translateY(-1px); }

    /* ── MAP WRAP ── */
    .tj-map-wrap {
        width:100%; max-width:480px; margin:0 auto;
        border-radius:var(--r-md); overflow:hidden;
        background:transparent;
        box-shadow:0 2px 32px rgba(0,0,0,0.5);
        border:1px solid var(--glass-rim);
    }
    .tj-map-svg { width:100%; height:auto; display:block; }
    .tj-map-region { cursor:pointer; transition:filter 0.26s var(--ease); }
    .tj-map-region[data-rid="yunnan"]:hover        { filter:url(#glow-yunnan); }
    .tj-map-region[data-rid="fujian"]:hover        { filter:url(#glow-fujian); }
    .tj-map-region[data-rid="zhejiang"]:hover      { filter:url(#glow-zhejiang); }
    .tj-map-region[data-rid="jiangsu_anhui"]:hover { filter:url(#glow-jiangsu_anhui); }
    .tj-map-region[data-rid="yunnan"].tj-map-active        { filter:url(#glow-yunnan); }
    .tj-map-region[data-rid="fujian"].tj-map-active        { filter:url(#glow-fujian); }
    .tj-map-region[data-rid="zhejiang"].tj-map-active      { filter:url(#glow-zhejiang); }
    .tj-map-region[data-rid="jiangsu_anhui"].tj-map-active { filter:url(#glow-jiangsu_anhui); }
    .tj-map-region path { transition:fill-opacity 0.26s, stroke-opacity 0.26s; }
    .tj-map-region:hover path         { fill-opacity:0.42 !important; stroke-opacity:1 !important; }
    .tj-map-region.tj-map-active path { fill-opacity:0.36 !important; stroke-opacity:0.95 !important; }
    .tj-map-lbl-cn {
        font-family:var(--font-cn); font-size:15px; font-weight:700;
        fill:rgba(255,252,245,0); pointer-events:none; transition:fill 0.22s;
    }
    .tj-map-lbl-en {
        font-family:var(--font-display); font-size:10px;
        fill:rgba(255,252,245,0); pointer-events:none;
        letter-spacing:0.07em; transition:fill 0.22s;
    }
    .tj-map-region:hover .tj-map-lbl-cn,
    .tj-map-region.tj-map-active .tj-map-lbl-cn { fill:rgba(255,252,245,0.97); }
    .tj-map-region:hover .tj-map-lbl-en,
    .tj-map-region.tj-map-active .tj-map-lbl-en { fill:rgba(255,252,245,0.75); }
    @media(max-width:640px) {
        .tj-map-lbl-cn { fill:rgba(255,252,245,0.97) !important; }
        .tj-map-lbl-en { fill:rgba(255,252,245,0.75) !important; }
    }

    /* Map legend */
    .tj-map-legend {
        display:flex; flex-wrap:wrap; gap:0.5rem; justify-content:center;
        margin-top:0.85rem;
    }
    .tj-map-legend-item {
        display:flex; align-items:center; gap:6px; cursor:pointer;
        font-family:var(--font-body); font-size:0.7rem;
        letter-spacing:0.06em; color:var(--cream-3);
        padding:4px 10px; border-radius:var(--r-pill);
        background:var(--glass-1); border:1px solid var(--glass-rim);
        transition:background 0.18s, color 0.18s;
    }
    .tj-map-legend-item:hover { background:var(--glass-2); color:var(--cream); }
    .tj-map-legend-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }

    /* Map region modal */
    .tj-map-modal-bd {
        position:fixed; inset:0; background:rgba(0,0,0,0.75);
        z-index:9800; display:flex; align-items:center; justify-content:center;
        backdrop-filter:blur(4px); animation:tj-bd-in 0.22s ease;
        padding:1.5rem;
    }
    .tj-map-modal {
        background:var(--void-2); border-radius:var(--r-lg);
        width:100%; max-width:520px; padding:2rem 1.5rem 2.5rem;
        position:relative; border:1px solid var(--glass-rim);
        color:var(--cream);
        animation:tj-modal-up 0.28s var(--ease);
    }
    .tj-map-modal-close {
        position:absolute; top:1rem; right:1rem;
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:50%; width:32px; height:32px; font-size:0.9rem;
        cursor:pointer; color:var(--cream-3); display:flex;
        align-items:center; justify-content:center;
    }
    .tj-map-modal-close:hover { background:var(--glass-2); color:var(--cream); }
    .tj-map-modal-bar { height:2px; border-radius:2px; margin-bottom:1.1rem; }
    .tj-map-modal-eyebrow { font-family:var(--font-body); font-size:0.65rem; letter-spacing:0.2em; text-transform:uppercase; margin-bottom:0.35rem; }
    .tj-map-modal-region-zh { font-family:var(--font-cn); font-size:1.7rem; font-weight:400; color:var(--cream); margin-bottom:0.25rem; }
    .tj-map-modal-region-en { font-family:var(--font-display); font-size:0.9rem; letter-spacing:0.12em; color:var(--cream-3); margin-bottom:0.5rem; font-style:italic; }
    .tj-map-modal-climate { font-size:0.82rem; color:var(--cream-3); margin-bottom:0.65rem; }
    .tj-map-modal-desc { font-size:0.88rem; line-height:1.7; color:var(--cream-2); margin-bottom:0.5rem; }
    .tj-map-modal-char { font-size:0.8rem; color:var(--cream-3); font-style:italic; margin-bottom:1.3rem; }
    .tj-map-modal-btn {
        width:100%; padding:14px; border-radius:var(--r-pill);
        font-family:var(--font-body); font-size:0.7rem; letter-spacing:0.16em;
        text-transform:uppercase; color:var(--void); border:none; cursor:pointer;
        font-weight:600; transition:filter 0.18s, transform 0.18s;
    }
    .tj-map-modal-btn:hover { filter:brightness(1.1); transform:translateY(-1px); }

    /* Map tooltip — desktop only (mouse hover, not available on touch) */
    .tj-map-tip {
        position:fixed; pointer-events:none; z-index:9900;
        background:var(--void-2); border:1px solid var(--glass-rim);
        border-radius:var(--r-sm); padding:8px 12px;
        font-family:var(--font-body); font-size:0.75rem; color:var(--cream);
        box-shadow:0 4px 20px rgba(0,0,0,0.6);
        opacity:0; transition:opacity 0.18s;
        max-width:180px; line-height:1.4;
    }
    .tj-map-tip.show { opacity:1; }
    @media (max-width:768px) {
        .tj-map-tip { display:none !important; }
    }

    /* ── SIX-BOWL WHEEL ── */
    .tj-bowl-grid {
        display:grid; grid-template-columns:repeat(2,1fr);
        gap:1rem 0.8rem; max-width:380px; margin:0 auto;
        padding:0.5rem 0 1rem;
    }
    .tj-bowl-wrap {
        display:flex; flex-direction:column; align-items:center; gap:0.5rem;
        cursor:pointer; transition:transform 0.22s var(--ease);
        user-select:none; -webkit-tap-highlight-color:transparent;
    }
    .tj-bowl-wrap:hover { transform:translateY(-5px); }
    .tj-bowl-wrap:active { transform:scale(0.96); }
    .tj-bowl-grey { cursor:default; opacity:0.28; filter:grayscale(1) brightness(0.6); }
    .tj-bowl-grey:hover { transform:none; }
    .tj-bowl-circle {
        width:130px; height:130px; border-radius:50%; position:relative;
        overflow:hidden;
        box-shadow:0 6px 24px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.12) inset;
        border:2.5px solid rgba(255,255,255,0.14);
    }
    .tj-bowl-liquid { position:absolute; inset:0; border-radius:50%; transition:filter 0.22s; }
    .tj-bowl-wrap:hover .tj-bowl-liquid { filter:brightness(1.12) saturate(1.2); }
    .tj-bowl-rim { position:absolute; inset:0; border-radius:50%; border:6px solid rgba(255,255,255,0.1); pointer-events:none; }
    .tj-bowl-label {
        display:flex; align-items:center; gap:5px; padding:5px 14px;
        border-radius:var(--r-pill); font-size:0.75rem;
        color:rgba(240,234,224,0.95); min-width:118px; justify-content:center;
        border:1px solid rgba(255,255,255,0.08);
    }
    .tj-bowl-grey .tj-bowl-label { background:var(--glass-1) !important; color:var(--cream-3) !important; }
    .tj-bowl-zh { font-family:var(--font-cn); font-weight:600; font-size:0.85rem; }
    .tj-bowl-en { font-size:0.68rem; letter-spacing:0.05em; opacity:0.82; }
    .tj-bowl-dot { opacity:0.45; }

    /* ── MODAL SHARED ── */
    @keyframes tj-bd-in   { from{opacity:0}   to{opacity:1}   }
    @keyframes tj-modal-up { from{transform:translateY(60px);opacity:0} to{transform:translateY(0);opacity:1} }

    .tj-modal-bd {
        position:fixed; inset:0; background:rgba(0,0,0,0.78);
        z-index:9800; display:flex; align-items:center; justify-content:center;
        backdrop-filter:blur(4px); animation:tj-bd-in 0.2s ease;
        padding:1.5rem;
    }
    .tj-modal {
        background:var(--void-2); border-radius:var(--r-lg);
        width:100%; max-width:520px; max-height:92vh; overflow-y:auto;
        position:relative; border:1px solid var(--glass-rim);
        animation:tj-modal-up 0.28s var(--ease);
    }
    .tj-modal-close {
        position:absolute; top:1rem; right:1rem;
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:50%; width:32px; height:32px; font-size:0.9rem;
        cursor:pointer; color:var(--cream-3); display:flex;
        align-items:center; justify-content:center;
        transition:background 0.18s, color 0.18s; z-index:2;
    }
    .tj-modal-close:hover { background:var(--glass-2); color:var(--cream); }

    /* ── TYPE MODAL (Modal A) ── */
    .tj-type-modal { padding:1.5rem 1.2rem 2rem; }
    .tj-type-modal-badge {
        display:flex; align-items:center; justify-content:center;
        gap:6px; padding:8px 22px; border-radius:var(--r-pill);
        margin:0.2rem auto 1.4rem; max-width:220px;
        font-size:0.95rem; color:rgba(240,234,224,0.95);
    }
    .tj-type-badge-zh { font-family:var(--font-cn); font-weight:600; font-size:1rem; }
    .tj-type-badge-en { font-size:0.82rem; letter-spacing:0.06em; }
    .tj-type-badge-sep { opacity:0.5; }
    .tj-tlist-scroll { display:flex; flex-direction:column; gap:0.6rem; }
    .tj-tlist-card {
        display:flex; gap:0.85rem; align-items:flex-start;
        border:1px solid var(--glass-rim); border-radius:var(--r-md);
        padding:0.75rem; cursor:pointer; background:var(--glass-1);
        transition:background 0.2s, transform 0.2s, box-shadow 0.2s;
    }
    .tj-tlist-card:hover {
        background:var(--glass-2); transform:translateY(-1px);
        box-shadow:0 4px 20px rgba(0,0,0,0.35);
        border-color:var(--glass-sage);
    }
    .tj-tlist-img-wrap { flex-shrink:0; width:76px; height:76px; border-radius:var(--r-sm); overflow:hidden; }
    .tj-tlist-img { width:100%; height:100%; object-fit:cover; }
    .tj-tlist-img-ph {
        width:100%; height:100%; display:flex; align-items:center;
        justify-content:center; border-radius:var(--r-sm);
    }
    .tj-tlist-info { flex:1; min-width:0; }
    .tj-tlist-name {
        font-size:0.95rem; font-weight:500; color:var(--cream);
        margin-bottom:0.4rem; line-height:1.3;
    }
    .tj-tlist-name-en { font-family:var(--font-display); font-size:1rem; }
    .tj-tlist-name-zh { font-family:var(--font-cn); font-size:0.88rem; color:var(--cream-3); }
    .tj-tlist-sep { color:var(--cream-4); }
    .tj-tlist-chars { display:flex; flex-wrap:wrap; gap:4px; }
    .tj-tlist-char {
        padding:2px 9px; background:var(--glass-0); border-radius:var(--r-pill);
        font-size:0.68rem; color:var(--cream-3); border:1px solid var(--glass-rim);
        font-family:var(--font-body);
    }

    /* ── TEA DETAIL MODAL (Modal B) ── */
    .tj-tea-detail-modal { padding:0 0 0.5rem; }
    .tj-tea-modal-title {
        text-align:center; padding:1.4rem 3rem 0.8rem;
        color:var(--cream);
    }
    .tj-tea-modal-en {
        font-family:var(--font-display); font-size:1.2rem;
        letter-spacing:0.1em; font-weight:300;
    }
    .tj-tea-modal-zh {
        font-family:var(--font-cn); font-size:1rem; color:var(--cream-3);
    }
    .tj-tea-modal-sep { color:var(--cream-4); }
    .tj-tea-modal-img-wrap { width:100%; height:210px; overflow:hidden; }
    .tj-tea-modal-img { width:100%; height:100%; object-fit:cover; }
    .tj-tea-modal-img-ph {
        width:100%; height:100%; display:flex; align-items:center; justify-content:center;
    }
    .tj-tea-modal-details { padding:1rem 1.3rem 0.5rem; }
    .tj-tea-modal-chars { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:0.7rem; }
    .tj-tea-modal-desc {
        font-size:0.85rem; color:var(--cream-3); line-height:1.75;
        margin:0 0 0.6rem;
    }
    .tj-tea-modal-meta {
        display:flex; gap:0.8rem; flex-wrap:wrap;
        font-size:0.78rem; color:var(--cream-3);
    }

    /* Brewing section */
    .tj-brew-section {
        padding:0.9rem 1.3rem 0.5rem;
        border-top:1px solid var(--glass-rim);
    }
    .tj-brew-title {
        font-family:var(--font-body); font-size:0.7rem;
        letter-spacing:0.14em; text-transform:uppercase;
        color:var(--cream-3); margin-bottom:0.8rem;
    }
    .tj-brew-list { display:flex; flex-direction:column; }
    .tj-brew-row {
        display:flex; align-items:center; gap:0.75rem;
        padding:0.65rem 0.2rem; cursor:pointer;
        border-bottom:1px solid var(--glass-rim);
        transition:background 0.15s; border-radius:4px;
    }
    .tj-brew-row:last-child { border-bottom:none; }
    .tj-brew-row:hover { background:var(--glass-1); }
    .tj-brew-check {
        width:22px; height:22px; flex-shrink:0;
        border:1.5px solid var(--glass-rim); border-radius:5px;
        display:flex; align-items:center; justify-content:center;
        transition:border-color 0.18s; background:var(--glass-0);
    }
    .tj-brew-dot {
        width:11px; height:11px; border-radius:50%;
        background:var(--sage); opacity:0; transition:opacity 0.18s;
    }
    .tj-brew-dot.on { opacity:1; }
    .tj-brew-check:has(.tj-brew-dot.on) { border-color:var(--sage); }
    .tj-brew-name {
        flex:1; font-size:0.88rem; color:var(--cream-2);
        font-family:var(--font-body);
    }
    .tj-brew-info-btn {
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:var(--r-pill); color:var(--sage);
        font-size:0.65rem; letter-spacing:0.08em; text-transform:uppercase;
        padding:3px 9px; cursor:pointer; font-family:var(--font-body);
        transition:background 0.15s;
    }
    .tj-brew-info-btn:hover { background:var(--glass-2); }
    .tj-brew-qty { display:flex; align-items:center; gap:0.4rem; flex-shrink:0; }
    .tj-brew-minus, .tj-brew-plus {
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:50%; width:24px; height:24px; font-size:1rem;
        color:var(--cream-3); cursor:pointer; display:flex;
        align-items:center; justify-content:center;
        transition:background 0.15s, color 0.15s;
    }
    .tj-brew-minus:hover, .tj-brew-plus:hover { background:var(--glass-2); color:var(--cream); }
    .tj-brew-count {
        min-width:20px; text-align:center; font-size:0.92rem;
        font-weight:500; color:var(--cream); font-family:var(--font-body);
    }

    /* Modal action buttons */
    .tj-tea-modal-actions {
        display:flex; gap:0.7rem; padding:1rem 1.3rem 1.5rem;
    }
    .tj-modal-action-btn {
        flex:1; padding:14px; border-radius:var(--r-pill);
        font-family:var(--font-body); font-size:0.68rem;
        letter-spacing:0.16em; font-weight:400; text-transform:uppercase;
        cursor:pointer; transition:all 0.22s var(--ease); border:1px solid;
    }
    .tj-modal-cart-btn {
        background:var(--glass-1); color:var(--cream-2);
        border-color:var(--glass-rim);
    }
    .tj-modal-cart-btn:hover { background:var(--glass-2); transform:translateY(-1px); }
    .tj-modal-order-btn {
        background:var(--sage-dim); color:var(--sage);
        border-color:var(--glass-sage);
        box-shadow:0 2px 16px rgba(126,200,164,0.12);
    }
    .tj-modal-order-btn:hover {
        background:rgba(126,200,164,0.24); transform:translateY(-1px);
        box-shadow:0 4px 24px rgba(126,200,164,0.2);
    }

    /* ── APPARATUS / STEP 3 ── */
    .tj-apparatus-set { margin-bottom:1rem; }
    .tj-apparatus-set-name { font-family:var(--font-display); font-size:1rem; font-weight:400; color:var(--cream); letter-spacing:0.05em; }
    .tj-apparatus-set-dynasty { font-size:0.72rem; color:var(--cream-3); letter-spacing:0.08em; }
    .tj-piece {
        display:flex; align-items:flex-start; gap:0.85rem;
        padding:0.75rem; border:1px solid var(--glass-rim);
        border-radius:var(--r-md); margin-bottom:0.6rem;
        background:var(--glass-1);
    }
    .tj-piece-icon { font-size:1.8rem; flex-shrink:0; width:52px; text-align:center; }
    .tj-piece-name-zh { font-family:var(--font-cn); font-size:0.92rem; color:var(--cream); font-weight:600; }
    .tj-piece-name-en { font-size:0.7rem; letter-spacing:0.08em; color:var(--cream-3); margin-bottom:3px; }
    .tj-piece-desc { font-size:0.78rem; color:var(--cream-3); line-height:1.5; }
    .tj-era-tab { transition:all 0.2s; }
    .tj-era-tab.active { background:var(--void-3) !important; color:var(--sage) !important; border-color:var(--glass-sage) !important; }
    .tj-vessel-card { background:var(--glass-1) !important; border-color:var(--glass-rim) !important; color:var(--cream) !important; transition:all 0.2s; }
    .tj-vessel-card:hover { background:var(--glass-2) !important; }

    /* ── METHOD CARDS (legacy — kept for POS view) ── */
    .tj-method-list { display:flex; flex-direction:column; gap:0.8rem; }
    .tj-method-card {
        background:var(--glass-1); border:1px solid var(--glass-rim);
        border-radius:var(--r-md); overflow:hidden; cursor:pointer;
        transition:box-shadow 0.25s, border-color 0.25s;
    }
    .tj-method-card:hover { box-shadow:0 4px 24px rgba(0,0,0,0.4); border-color:var(--glass-sage); }
    .tj-method-card.selected { border-color:var(--glass-sage); }
    .tj-method-header { display:flex; flex-direction:column; gap:0; padding:0; }
    .tj-method-body { flex:1; padding:1.1rem 1.2rem; display:flex; flex-direction:column; }
    .tj-method-collapsed-row { display:flex; justify-content:space-between; align-items:flex-start; }
    .tj-method-name-zh { font-family:var(--font-cn); font-size:1.4rem; color:var(--cream); margin:0 0 3px; line-height:1.2; }
    .tj-method-name-en { font-family:var(--font-display); font-size:0.85rem; letter-spacing:0.1em; color:var(--cream-3); text-transform:uppercase; }
    .tj-method-expand-icon { font-size:0.72rem; color:var(--cream-3); transition:transform 0.25s; flex-shrink:0; margin-top:6px; }
    .tj-method-card.expanded .tj-method-expand-icon { transform:rotate(180deg); }
    .tj-method-details { max-height:0; overflow:hidden; transition:max-height 0.35s ease, opacity 0.3s ease; opacity:0; }
    .tj-method-card.expanded .tj-method-details { max-height:500px; opacity:1; }
    .tj-method-divider { border:none; border-top:1px solid var(--glass-rim); margin:0.85rem 0 0.75rem; }
    .tj-method-bullets { padding-left:1.2rem; font-size:0.85rem; color:var(--cream-3); line-height:1.75; }
    .tj-method-action-row { display:flex; justify-content:space-between; align-items:center; margin-top:0.85rem; gap:0.5rem; }
    .tj-method-era { display:flex; align-items:center; gap:0.75rem; background:var(--glass-0); padding:0.5rem 1.2rem; border-top:1px solid var(--glass-rim); }
    .tj-method-era-flag { font-size:1.3rem; flex-shrink:0; }
    .tj-method-era-dynasty { font-size:0.78rem; color:var(--cream-3); }
    .tj-method-era-year { font-size:0.72rem; color:var(--gold); font-style:italic; margin-left:auto; }
    .tj-method-era-steps-btn { background:none; border:none; color:var(--sage); font-size:0.75rem; cursor:pointer; font-family:var(--font-body); letter-spacing:0.05em; }
    .tj-method-select-btn {
        background:var(--sage-dim); color:var(--sage); border:1px solid var(--glass-sage);
        border-radius:var(--r-pill); padding:7px 18px; font-size:0.68rem;
        letter-spacing:0.14em; text-transform:uppercase; cursor:pointer;
        font-family:var(--font-body); transition:background 0.2s;
    }
    .tj-method-select-btn:hover { background:rgba(126,200,164,0.24); }
    .tj-method-steps { max-height:0; overflow:hidden; transition:max-height 0.3s ease; }
    .tj-method-steps.open { max-height:800px; }
    .tj-method-step-row { display:flex; gap:0.8rem; padding:0.65rem 1.2rem; border-top:1px solid var(--glass-rim); }
    .tj-method-step-num { flex-shrink:0; width:26px; height:26px; border-radius:50%; background:var(--void-3); color:var(--sage); display:flex; align-items:center; justify-content:center; font-size:0.7rem; font-weight:700; border:1px solid var(--glass-sage); }
    .tj-method-step-name { font-weight:600; font-size:0.82rem; color:var(--cream); }
    .tj-method-step-desc { font-size:0.76rem; color:var(--cream-3); line-height:1.5; margin-top:2px; }

    /* ── SUMMARY ── */
    .tj-summary { margin-top:1.5rem; background:var(--glass-1); border:1px solid var(--glass-rim); border-radius:var(--r-lg); padding:1.4rem; }
    .tj-summary-title { font-family:var(--font-display); font-size:0.78rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--cream-3); margin-bottom:0.9rem; }
    .tj-summary-row { display:flex; justify-content:space-between; align-items:baseline; padding:0.5rem 0; border-bottom:1px solid var(--glass-rim); gap:1rem; }
    .tj-summary-row:last-child { border-bottom:none; }
    .tj-summary-label { font-family:var(--font-cn); font-size:0.78rem; color:var(--cream-3); flex-shrink:0; }
    .tj-summary-value { font-size:0.85rem; color:var(--cream-2); text-align:right; }
    .tj-summary-value-zh { font-family:var(--font-cn); color:var(--cream); }
    .tj-final-note { margin-top:1rem; font-family:var(--font-display); font-size:0.9rem; font-style:italic; color:var(--cream-3); text-align:center; line-height:1.7; }
    .tj-product-match {
        margin-top:1rem; padding:0.9rem 1rem;
        background:var(--gold-dim); border:1px solid var(--glass-gold);
        border-radius:var(--r-md); font-size:0.85rem; color:var(--cream-2);
    }
    .tj-product-match-title { font-size:0.65rem; text-transform:uppercase; letter-spacing:0.14em; color:var(--gold); margin-bottom:0.35rem; }

    /* ── TEA CARDS (kept for any legacy paths) ── */
    .tj-tea-grid { display:flex; flex-direction:column; gap:0.6rem; }
    .tj-tea-card { background:var(--glass-1); border:1px solid var(--glass-rim); border-radius:var(--r-md); padding:1.1rem; cursor:pointer; transition:box-shadow 0.25s, border-color 0.25s; position:relative; overflow:hidden; }
    .tj-tea-type-bar { position:absolute; top:0; left:0; right:0; height:2px; }
    .tj-tea-card:hover { border-color:var(--glass-sage); box-shadow:0 4px 20px rgba(0,0,0,0.35); }
    .tj-tea-card.selected { border-color:var(--glass-sage); }
    .tj-tea-header { display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; margin-top:0.3rem; }
    .tj-tea-header-left { flex:1; min-width:0; }
    .tj-tea-category { display:inline-block; padding:3px 10px; border-radius:var(--r-pill); font-size:0.68rem; color:var(--void); margin-bottom:0.45rem; font-family:var(--font-body); }
    .tj-tea-name-zh { font-family:var(--font-cn); font-size:1.25rem; font-weight:400; color:var(--cream); margin:0 0 3px; }
    .tj-tea-name-en { font-family:var(--font-display); font-size:0.78rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--cream-3); }
    .tj-tea-header-right { display:flex; flex-direction:column; align-items:flex-end; gap:6px; flex-shrink:0; }
    .tj-tea-expand-icon { font-size:0.72rem; color:var(--cream-3); transition:transform 0.25s; }
    .tj-tea-card.expanded .tj-tea-expand-icon { transform:rotate(180deg); }
    .tj-tea-fermentation { font-size:0.65rem; color:var(--cream-3); background:var(--glass-1); border:1px solid var(--glass-rim); border-radius:var(--r-pill); padding:2px 8px; }
    .tj-tea-details { max-height:0; overflow:hidden; transition:max-height 0.38s ease, opacity 0.3s ease; opacity:0; }
    .tj-tea-card.expanded .tj-tea-details { max-height:600px; opacity:1; }
    .tj-tea-divider { border:none; border-top:1px solid var(--glass-rim); margin:0.85rem 0 0.7rem; }
    .tj-tea-desc { font-size:0.86rem; color:var(--cream-3); line-height:1.75; }
    .tj-tea-chars { display:flex; flex-wrap:wrap; gap:5px; margin-top:0.6rem; }
    .tj-tea-char { padding:3px 9px; background:var(--glass-0); border-radius:var(--r-pill); font-size:0.7rem; color:var(--cream-3); border:1px solid var(--glass-rim); }
    .tj-tea-meta { margin-top:0.8rem; display:flex; flex-direction:column; gap:4px; }
    .tj-tea-meta span { font-size:0.82rem; color:var(--cream-3); }
    .tj-tea-more-toggle { display:flex; align-items:center; gap:6px; margin-top:0.85rem; font-size:0.75rem; color:var(--sage); cursor:pointer; border:none; background:none; padding:0; font-family:var(--font-body); }
    .tj-tea-more-panel { max-height:0; overflow:hidden; transition:max-height 0.3s ease, opacity 0.25s ease; opacity:0; }
    .tj-tea-more-panel.open { max-height:200px; opacity:1; }
    .tj-tea-medicinal { margin-top:0.6rem; padding:0.65rem 0.75rem; background:var(--sage-faint); border-left:2px solid var(--sage); font-size:0.82rem; color:var(--cream-3); border-radius:0 var(--r-sm) var(--r-sm) 0; line-height:1.6; }
    .tj-tea-select-row { display:flex; justify-content:flex-end; margin-top:1rem; }
    .tj-tea-select-btn { background:var(--sage-dim); color:var(--sage); border:1px solid var(--glass-sage); border-radius:var(--r-pill); padding:7px 18px; font-size:0.68rem; letter-spacing:0.12em; text-transform:uppercase; cursor:pointer; font-family:var(--font-body); transition:background 0.2s; }
    .tj-tea-select-btn:hover { background:rgba(126,200,164,0.24); }
    </style>`;

    // Render step indicator
    const steps = [
        { key: 'region',    label: '茶区' },
        { key: 'tea',       label: '茶叶' },
        { key: 'apparatus', label: '茶具' }
    ];

    function getActiveStep() {
        if (!state.region) return 0;
        if (!state.tea)    return 1;
        return 2;
    }

    function renderNav() {
        const active = getActiveStep();
        return `
        <div class="tj-steps-nav">
            ${steps.map((s, i) => {
                // Steps 0-2 (1,2,3) are clickable when done; step 3 (4) never clickable
                const isDone = i < active;
                const isClickable = isDone && i < 3;
                return `
            <div class="tj-step-dot ${i === active ? 'active' : isDone ? 'done' : ''} ${isClickable ? 'clickable' : ''}" data-step="${i}">
                <div class="dot">${isDone ? '✓' : i + 1}</div>
                <div class="label">${s.label}</div>
            </div>`;
            }).join('')}
        </div>`;
    }

    function renderStep0() {
        // ── Pixel-perfect SVG paths — cropped viewport, glass non-tea areas ──
        // Full canvas viewBox is 960×816. We crop to the tea-region cluster with
        // a nested <svg> using viewBox="345 365 520 415" so only that window shows.
        // The china_blank base is rendered as an <image> inside the SVG so it scales
        // correctly and the black PNG background is never visible.

        const CROP = { x: 345, y: 365, w: 520, h: 415 };

        // Soothing, clearly-distinct palette per region
        const REGION_COLORS = {
            yunnan:        '#7A9E7E',   // sage green  — ancient forest
            fujian:        '#C4836A',   // terracotta  — coastal warmth
            zhejiang:      '#5B8FA8',   // muted teal  — West Lake
            jiangsu_anhui: '#C9A84C',   // dusty gold  — Yellow Mountain
        };

        const MAP_PATHS = {
            yunnan: {
                d: 'M418.5,568.5 L414.0,574.5 L413.5,586.5 L404.0,590.0 L407.5,602.5 L410.5,600.5 L414.5,603.5 L413.0,639.5 L395.5,653.5 L390.0,666.5 L393.0,674.0 L390.5,680.5 L401.0,675.5 L414.5,677.5 L412.0,682.0 L415.5,696.0 L426.0,698.5 L427.5,702.5 L421.0,719.5 L435.0,722.0 L440.0,735.5 L447.0,735.5 L457.5,729.5 L461.5,740.5 L469.5,741.5 L470.0,729.5 L466.0,721.0 L469.5,714.0 L478.5,715.0 L486.0,707.5 L495.5,713.5 L502.5,706.5 L505.5,710.0 L508.5,706.5 L514.0,712.0 L519.0,705.5 L529.0,705.5 L539.0,694.5 L544.5,695.5 L551.5,688.5 L555.5,688.5 L556.5,681.5 L553.5,678.0 L541.5,679.0 L534.5,670.5 L525.0,671.0 L523.0,665.0 L526.5,653.0 L519.0,643.5 L525.5,628.0 L521.5,623.0 L510.0,626.0 L507.0,620.0 L508.5,616.5 L505.0,614.0 L511.5,606.5 L516.0,608.5 L518.5,606.0 L534.5,606.0 L537.0,599.0 L534.0,592.5 L530.0,597.0 L523.0,597.5 L519.0,594.0 L518.0,581.5 L511.0,581.5 L510.5,588.5 L504.0,592.5 L504.0,599.5 L494.0,608.5 L495.5,628.5 L488.5,633.5 L486.0,630.5 L477.5,636.0 L471.5,636.0 L467.0,632.0 L464.5,621.5 L453.5,602.0 L439.5,594.0 L439.5,583.0 L426.5,590.5 L424.0,588.5 L421.0,569.0 Z',
                cx: 466, cy: 661,
            },
            fujian: {
                d: 'M822.0,580.5 L811.0,581.5 L805.5,575.5 L800.0,580.5 L794.5,580.5 L787.5,564.5 L782.0,565.0 L782.0,569.0 L770.0,577.0 L763.5,576.5 L760.5,582.0 L761.0,592.5 L752.0,599.5 L753.5,609.0 L746.0,626.0 L743.5,638.0 L745.5,643.0 L741.5,651.5 L734.0,648.0 L716.0,655.5 L712.0,652.0 L719.0,643.0 L718.5,638.0 L709.0,640.0 L706.0,637.0 L698.5,639.5 L692.0,637.5 L687.0,641.0 L686.5,650.0 L679.0,645.5 L673.5,646.0 L670.5,655.0 L660.0,658.5 L656.5,649.0 L651.0,652.5 L648.5,650.5 L654.5,640.5 L655.5,632.0 L651.5,630.5 L651.5,625.0 L646.5,623.0 L639.5,625.0 L632.5,632.0 L628.5,627.0 L624.5,633.5 L618.5,633.0 L615.0,637.5 L610.0,638.0 L609.0,643.0 L602.5,647.0 L597.0,645.0 L589.0,653.0 L581.5,650.5 L577.0,645.0 L571.0,652.5 L557.5,658.5 L553.0,665.0 L536.5,659.0 L529.0,665.5 L524.0,666.0 L526.5,670.5 L534.5,669.0 L541.0,677.5 L554.0,677.0 L557.0,680.0 L556.5,689.0 L551.5,690.0 L545.5,697.5 L552.5,702.5 L570.0,704.5 L571.0,708.0 L567.5,712.0 L569.5,721.5 L585.5,729.5 L600.5,729.5 L607.5,721.0 L611.0,726.5 L617.5,727.5 L619.0,730.5 L625.0,729.5 L624.5,725.5 L635.5,730.0 L631.0,740.5 L638.0,755.0 L644.5,754.5 L647.0,751.0 L639.5,739.5 L651.5,729.5 L693.5,714.5 L695.5,707.5 L698.5,710.5 L701.5,704.5 L705.0,705.0 L704.0,692.5 L714.0,698.5 L727.5,691.5 L729.0,695.0 L736.0,689.5 L742.0,692.0 L744.5,687.0 L749.0,689.0 L760.5,683.5 L765.0,676.5 L763.5,673.5 L770.0,672.0 L777.0,661.0 L787.0,651.5 L783.5,647.5 L797.5,642.0 L796.0,636.5 L801.5,635.0 L805.0,622.0 L807.5,619.5 L811.5,621.5 L812.0,600.0 L808.5,594.5 L818.0,588.5 L818.5,581.5 Z M849.5,618.5 L840.0,629.0 L829.5,662.5 L836.0,679.5 L844.5,684.5 L847.5,692.0 L850.0,691.0 L849.5,680.0 L856.0,664.5 L858.5,621.5 Z M656.5,758.0 L622.5,766.0 L624.0,770.5 L612.0,779.0 L614.0,795.5 L631.5,801.5 L649.0,790.0 L652.0,776.5 L658.5,767.5 Z',
                cx: 677, cy: 666,
            },
            zhejiang: {
                d: 'M817.5,500.5 L811.5,506.0 L795.0,502.0 L790.5,514.0 L792.0,519.0 L784.5,521.0 L783.0,535.0 L773.0,545.0 L783.0,562.5 L789.5,565.0 L795.0,579.5 L799.5,579.5 L804.5,573.5 L811.0,580.0 L818.5,577.0 L823.5,578.5 L829.0,557.0 L838.0,554.5 L834.5,547.5 L840.0,529.0 L834.5,529.0 L845.5,517.5 L840.0,516.0 L834.5,520.5 L824.5,515.5 L818.0,520.5 L808.5,519.0 L809.0,515.0 L817.5,513.5 L823.5,506.5 Z',
                cx: 808, cy: 542,
            },
            jiangsu_anhui: {
                d: 'M772.0,421.0 L768.0,422.0 L766.5,429.5 L758.5,438.0 L752.0,433.0 L747.0,438.5 L739.5,438.5 L733.5,430.5 L727.5,431.5 L726.5,436.0 L731.0,439.0 L723.0,440.5 L731.0,445.0 L732.5,451.5 L725.5,457.5 L715.5,452.0 L716.0,461.0 L712.0,463.0 L711.5,470.5 L705.0,473.5 L717.5,484.5 L724.0,482.5 L725.5,497.0 L720.0,500.5 L718.0,507.0 L730.5,513.5 L727.0,520.5 L735.5,538.5 L745.0,531.5 L749.0,535.5 L747.0,542.0 L753.5,533.5 L762.5,539.0 L771.5,538.5 L774.0,541.0 L783.5,529.5 L782.5,521.0 L790.5,518.0 L788.5,514.0 L792.5,508.5 L792.0,500.5 L813.0,503.0 L821.0,488.0 L807.0,481.5 L802.0,484.5 L803.0,479.5 L811.0,478.5 L815.0,482.0 L833.0,485.5 L830.0,480.0 L820.5,475.0 L819.0,470.0 L808.0,466.0 L808.0,461.0 L795.5,439.0 L789.0,433.5 L772.5,428.0 Z',
                cx: 764, cy: 482,
            },
        };

        const regionGroups = Object.values(_REGIONS).map(r => {
            const mp = MAP_PATHS[r.id];
            if (!mp) return '';
            const color = REGION_COLORS[r.id] || r.accent || '#8B6914';
            const isActive = state.region === r.id;
            // Glassmorphism: frosted fill (white tinted with region colour at low opacity)
            // + thin coloured stroke. Active/hover transitions handled in CSS + SVG filter.
            const glassAlpha = isActive ? '0.28' : '0.14';
            const strokeAlpha = isActive ? '0.9'  : '0.55';
            return `<g class="tj-map-region${isActive ? ' tj-map-active' : ''}" data-rid="${r.id}"
                       role="button" tabindex="0" aria-label="${r.nameEn}">
                <path d="${mp.d}"
                      fill="${color}" fill-opacity="${glassAlpha}"
                      stroke="${color}" stroke-width="1.6" stroke-opacity="${strokeAlpha}"
                      stroke-linejoin="round"/>
                <text class="tj-map-lbl-cn" x="${mp.cx}" y="${mp.cy - 7}" text-anchor="middle">${r.name.replace('茶区','').replace('·','').trim().split(/[\s·]/)[0]}</text>
                <text class="tj-map-lbl-en" x="${mp.cx}" y="${mp.cy + 9}" text-anchor="middle">${r.nameEn.split('&')[0].trim()}</text>
            </g>`;
        }).join('');

        const legendItems = Object.values(_REGIONS).map(r => {
            const col = REGION_COLORS[r.id] || r.accent || '#8B6914';
            return `<div class="tj-map-legend-item" data-legend="${r.id}">
                <div class="tj-map-legend-dot" style="background:${col};box-shadow:0 0 0 2px ${col}44;"></div>
                <span>${r.nameEn.split('&')[0].trim()}</span>
            </div>`;
        }).join('');

        return `
        <div class="tj-section">
            <div class="tj-section-title">选择茶区 · Select Your Origin</div>
            <p style="font-size:1rem;color:var(--cream-2);margin:-0.25rem 0 1.2rem;text-align:center;letter-spacing:0.04em;font-family:var(--font-display);">Click to Explore →</p>
            <div class="tj-map-wrap">
                <svg class="tj-map-svg"
                     viewBox="${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}"
                     xmlns="http://www.w3.org/2000/svg"
                     xmlns:xlink="http://www.w3.org/1999/xlink"
                     aria-label="China tea regions map">
                    <defs>
                        <clipPath id="tj-map-clip">
                            <rect x="${CROP.x}" y="${CROP.y}" width="${CROP.w}" height="${CROP.h}"/>
                        </clipPath>
                        <!-- Per-region glow filters for glassmorphism hover -->
                        <filter id="glow-yunnan"        x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
                            <feFlood flood-color="#7A9E7E" flood-opacity="0.55" result="color"/>
                            <feComposite in="color" in2="blur" operator="in" result="glow"/>
                            <feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                        <filter id="glow-fujian"        x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
                            <feFlood flood-color="#C4836A" flood-opacity="0.55" result="color"/>
                            <feComposite in="color" in2="blur" operator="in" result="glow"/>
                            <feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                        <filter id="glow-zhejiang"      x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
                            <feFlood flood-color="#5B8FA8" flood-opacity="0.55" result="color"/>
                            <feComposite in="color" in2="blur" operator="in" result="glow"/>
                            <feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                        <filter id="glow-jiangsu_anhui" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
                            <feFlood flood-color="#C9A84C" flood-opacity="0.55" result="color"/>
                            <feComposite in="color" in2="blur" operator="in" result="glow"/>
                            <feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                    </defs>
                    <!-- No base map — only highlighted tea regions shown -->
                    ${regionGroups}
                </svg>
            </div>
            <div class="tj-map-legend">${legendItems}</div>
        </div>`;
    }

    // ─────────────────────────────────────────────────────
    // STEP 1 — Six-type tea wheel
    // ─────────────────────────────────────────────────────
    function renderStep1() {
        const teasInRegion = getTeaByRegion(state.region);
        const region       = _REGIONS[state.region];

        // Types present in this region
        const typesAvailable = new Set(teasInRegion.map(t => t.type));

        // Six types in fixed hex-wheel layout order
        // Bowl liquid colours match the six_types_tea_vector photo
        const SIX = [
            { type:'green',  zh:'绿茶', en:'Green Tea',
              liquid:'radial-gradient(circle at 38% 32%, #d4e87a 0%, #8cb830 55%, #5a8010 100%)',
              labelBg:'rgba(42,95,42,0.88)' },
            { type:'black',  zh:'红茶', en:'Black Tea',
              liquid:'radial-gradient(circle at 38% 32%, #c44820 0%, #8b1c08 50%, #500a02 100%)',
              labelBg:'rgba(100,20,8,0.88)' },
            { type:'yellow', zh:'黄茶', en:'Yellow Tea',
              liquid:'radial-gradient(circle at 38% 32%, #f0c040 0%, #c8901a 55%, #8a5c08 100%)',
              labelBg:'rgba(110,68,8,0.88)' },
            { type:'dark',   zh:'黑茶', en:'Dark Tea',
              liquid:'radial-gradient(circle at 38% 32%, #5a3820 0%, #2e1c0c 55%, #180c04 100%)',
              labelBg:'rgba(22,12,4,0.88)' },
            { type:'white',  zh:'白茶', en:'White Tea',
              liquid:'radial-gradient(circle at 38% 32%, #f8e8b0 0%, #d4b870 55%, #a88040 100%)',
              labelBg:'rgba(100,72,22,0.88)' },
            { type:'oolong', zh:'青茶', en:'Oolong',
              liquid:'radial-gradient(circle at 38% 32%, #e8a830 0%, #b87820 55%, #7a4c0a 100%)',
              labelBg:'rgba(80,50,8,0.88)' },
        ];

        const bowls = SIX
            .filter(t => typesAvailable.has(t.type))
            .map(t => `<div class="tj-bowl-wrap" data-bowl-type="${t.type}"
                        role="button" tabindex="0" aria-label="${t.en}">
                <div class="tj-bowl-circle">
                    <div class="tj-bowl-liquid" style="background:${t.liquid}"></div>
                    <div class="tj-bowl-rim"></div>
                </div>
                <div class="tj-bowl-label" style="background:${t.labelBg}">
                    <span class="tj-bowl-zh">${t.zh}</span>
                    <span class="tj-bowl-dot">·</span>
                    <span class="tj-bowl-en">${t.en}</span>
                </div>
            </div>`).join('');

        return `
        <div class="tj-section">
            <div class="tj-section-title">SELECT YOUR TEA · 选择茶叶</div>
            <p class="tj-section-sub">Teas available in <strong>${region.nameEn}</strong> are highlighted · tap to explore</p>
            <div class="tj-bowl-grid">${bowls}</div>
        </div>`;
    }

    // ── Modal A: tea list for a given type ──────────────────
    function openTypeModal(type) {
        const teasInRegion = getTeaByRegion(state.region);
        const teas = teasInRegion.filter(t => t.type === type);
        if (!teas.length) return;

        const color   = getTypeColor(type);
        const zhName  = getTypeName(type);
        const enNames = { green:'Green Tea', white:'White Tea', yellow:'Yellow Tea',
                          oolong:'Oolong', black:'Black Tea', dark:'Dark Tea' };
        const enName  = enNames[type] || type;

        document.getElementById('tj-type-modal-bd')?.remove();
        const bd = document.createElement('div');
        bd.className = 'tj-modal-bd'; bd.id = 'tj-type-modal-bd';

        const cards = teas.map(tea => `
            <div class="tj-tlist-card" data-open-tea="${tea.id}">
                <div class="tj-tlist-img-wrap">
                    ${tea.imageUrl
                        ? `<img src="${tea.imageUrl}" alt="${tea.nameEn}" class="tj-tlist-img">`
                        : `<div class="tj-tlist-img-ph" style="background:linear-gradient(135deg,${color}22,${color}55);">
                               <span style="color:${color};font-size:1.8rem;">茶</span>
                           </div>`}
                </div>
                <div class="tj-tlist-info">
                    <div class="tj-tlist-name">
                        <span class="tj-tlist-name-en">${tea.nameEn.split('(')[0].trim()}</span>
                        <span class="tj-tlist-sep"> · </span>
                        <span class="tj-tlist-name-zh">${tea.name}</span>
                    </div>
                    <div class="tj-tlist-chars">
                        ${(tea.character || []).map(c => `<span class="tj-tlist-char">${c}</span>`).join('')}
                    </div>
                </div>
            </div>`).join('');

        bd.innerHTML = `
            <div class="tj-modal tj-type-modal">
                <button class="tj-modal-close" id="tj-type-mc">✕</button>
                <div class="tj-type-modal-badge" style="background:${color};">
                    <span class="tj-type-badge-zh">${zhName}</span>
                    <span class="tj-type-badge-sep"> · </span>
                    <span class="tj-type-badge-en">${enName}</span>
                </div>
                <div class="tj-tlist-scroll">${cards}</div>
            </div>`;

        document.body.appendChild(bd);
        bd.addEventListener('click', ev => {
            if (ev.target === bd || ev.target.id === 'tj-type-mc') { bd.remove(); return; }
            const card = ev.target.closest('[data-open-tea]');
            if (card) { bd.remove(); openTeaModal(card.dataset.openTea); }
        });
        bd.addEventListener('keydown', ev => { if (ev.key === 'Escape') bd.remove(); });
    }

    // ── Modal B: tea detail + brewing method + confirm ──────
    function openTeaModal(teaId) {
        const tea     = _TEAS[teaId];
        if (!tea) return;
        const methods = getCompatibleMethods(teaId);
        const color   = getTypeColor(tea.type);

        document.getElementById('tj-tea-modal-bd')?.remove();
        const bd = document.createElement('div');
        bd.className = 'tj-modal-bd'; bd.id = 'tj-tea-modal-bd';

        // Method rows with qty counter
        const methodRows = methods.map((m, i) => `
            <div class="tj-brew-row" data-brew-row="${m.id}">
                <div class="tj-brew-check" data-brew-check="${m.id}">
                    <div class="tj-brew-dot${i === 0 ? ' on' : ''}"></div>
                </div>
                <span class="tj-brew-name">${m.nameEn}</span>
                <button class="tj-brew-info-btn" data-brew-info="${m.id}" title="About this method">info</button>
                <div class="tj-brew-qty">
                    <button class="tj-brew-minus" data-brew-minus="${m.id}">−</button>
                    <span class="tj-brew-count" id="brew-qty-${m.id}">${i === 0 ? 1 : 0}</span>
                    <button class="tj-brew-plus" data-brew-plus="${m.id}">+</button>
                </div>
            </div>`).join('');

        bd.innerHTML = `
            <div class="tj-modal tj-tea-detail-modal">
                <button class="tj-modal-close" id="tj-tea-mc">✕</button>
                <div class="tj-tea-modal-title">
                    <span class="tj-tea-modal-en">${tea.nameEn.split('(')[0].trim().toUpperCase()}</span>
                    <span class="tj-tea-modal-sep"> · </span>
                    <span class="tj-tea-modal-zh">${tea.name}</span>
                </div>
                <div class="tj-tea-modal-img-wrap">
                    ${tea.imageUrl
                        ? `<img src="${tea.imageUrl}" alt="${tea.nameEn}" class="tj-tea-modal-img">`
                        : `<div class="tj-tea-modal-img-ph" style="background:linear-gradient(160deg,${color}18,${color}44);">
                               <span style="color:${color};font-size:3rem;font-family:'Noto Serif SC',serif;">茶</span>
                           </div>`}
                </div>
                <div class="tj-tea-modal-details">
                    <div class="tj-tea-modal-chars">
                        ${(tea.character || []).map(c => `<span class="tj-tlist-char">${c}</span>`).join('')}
                    </div>
                    <p class="tj-tea-modal-desc">${tea.description || ''}</p>
                    <div class="tj-tea-modal-meta">
                        ${tea.treeAge  ? `<span>🌳 ${tea.treeAge}</span>`  : ''}
                        ${tea.harvest  ? `<span>✂️ ${tea.harvest}</span>`  : ''}
                        ${tea.vintage  ? `<span>⏳ ${tea.vintage}</span>`  : ''}
                    </div>
                </div>
                <div class="tj-brew-section">
                    <div class="tj-brew-title">Select your Brewing Method</div>
                    <div class="tj-brew-list" id="tj-brew-list">${methodRows}</div>
                </div>
                <div class="tj-tea-modal-actions">
                    <button class="tj-modal-action-btn tj-modal-cart-btn" id="tj-tea-add-cart">ADD TO CART</button>
                    <button class="tj-modal-action-btn tj-modal-order-btn" id="tj-tea-order-now">ORDER NOW</button>
                </div>
            </div>`;

        // Track selected method + qty in the modal
        let selMethod = methods[0]?.id || null;
        const qty = {};
        methods.forEach((m, i) => { qty[m.id] = i === 0 ? 1 : 0; });

        function updateChecks() {
            bd.querySelectorAll('.tj-brew-dot').forEach(d => d.classList.remove('on'));
            if (selMethod) {
                const dot = bd.querySelector(`.tj-brew-dot[data-brew-check="${selMethod}"] .tj-brew-dot`);
                // select via parent
                bd.querySelectorAll('[data-brew-check]').forEach(wrap => {
                    if (wrap.dataset.brewCheck === selMethod) wrap.querySelector('.tj-brew-dot').classList.add('on');
                });
            }
        }

        function confirmAndClose() {
            if (!selMethod) return;
            state.tea    = teaId;
            state.method = selMethod;
            bd.remove();

            // ── Advance to step 3 (vessel selection) ──────────────────────
            render();
        }

        function orderNowAndClose() {
            if (!selMethod) return;
            state.tea    = teaId;
            state.method = selMethod;
            bd.remove();
            render();
            // Trigger add-to-cart on the freshly rendered step 3 nav button
            // then immediately open the cart sheet — no further navigation needed
            setTimeout(() => {
                const addBtn = container.querySelector('#tj-add-to-cart');
                if (addBtn) addBtn.click();
                // Close any remaining journey modals
                ['tj-vessel-modal-bd','tj-map-modal-bd','tj-type-modal-bd','tj-tea-modal-bd']
                    .forEach(id => document.getElementById(id)?.remove());
                // Open cart sheet
                if (typeof openCartModal === 'function') openCartModal();
                else {
                    const fab  = document.getElementById('patron-cart-fab');
                    const cart = document.getElementById('patron-cart-modal');
                    if (fab)  fab.click();
                    else if (cart) {
                        cart.style.display = 'flex';
                        if (typeof renderCartModalContents === 'function') renderCartModalContents();
                    }
                }
            }, 50);
        }

        bd.addEventListener('click', ev => {
            if (ev.target === bd || ev.target.id === 'tj-tea-mc') { bd.remove(); return; }

            // Check/select method
            const checkWrap = ev.target.closest('[data-brew-check]');
            if (checkWrap) { selMethod = checkWrap.dataset.brewCheck; updateChecks(); return; }

            // Row click selects method
            const brewRow = ev.target.closest('[data-brew-row]');
            if (brewRow && !ev.target.closest('[data-brew-minus]') && !ev.target.closest('[data-brew-plus]') && !ev.target.closest('[data-brew-info]')) {
                selMethod = brewRow.dataset.brewRow; updateChecks(); return;
            }

            // + / - qty
            const plusBtn = ev.target.closest('[data-brew-plus]');
            if (plusBtn) {
                const id = plusBtn.dataset.brewPlus;
                qty[id] = (qty[id] || 0) + 1;
                const el = bd.querySelector(`#brew-qty-${id}`);
                if (el) el.textContent = qty[id];
                selMethod = id; updateChecks(); return;
            }
            const minusBtn = ev.target.closest('[data-brew-minus]');
            if (minusBtn) {
                const id = minusBtn.dataset.brewMinus;
                qty[id] = Math.max(0, (qty[id] || 0) - 1);
                const el = bd.querySelector(`#brew-qty-${id}`);
                if (el) el.textContent = qty[id];
                if (qty[id] === 0 && selMethod === id) selMethod = methods.find(m => (qty[m.id]||0) > 0)?.id || methods[0]?.id || null;
                updateChecks(); return;
            }

            // Info button
            const infoBtn = ev.target.closest('[data-brew-info]');
            if (infoBtn) {
                const m = _BREWING_METHODS[infoBtn.dataset.brewInfo];
                if (m) alert(m.nameEn + '\n\n' + (m.philosophy || ''));
                return;
            }

            if (ev.target.id === 'tj-tea-add-cart')   { confirmAndClose(); return; }
            if (ev.target.id === 'tj-tea-order-now')   { orderNowAndClose(); return; }
        });
        bd.addEventListener('keydown', ev => { if (ev.key === 'Escape') bd.remove(); });
        document.body.appendChild(bd);
    }

    // (renderStep2 removed — method selection now lives inside openTeaModal)

    // ── Ceramics cache ──────────────────────────────────────────────────────
    let _ceramicsCache = null;
    function _pieceKey(setId, name) {
        return setId + '__' + name.replace(/[\s\/·]/g,'_').slice(0,20);
    }
    function _hasCeramic(setId, name) { return !!(_ceramicsCache && _ceramicsCache[_pieceKey(setId,name)]); }
    function _ceramicUrl(setId, name) {
        const e = _ceramicsCache && _ceramicsCache[_pieceKey(setId,name)];
        return e ? e.url : null;
    }
    function _ceramicDesc(setId, name) {
        const e = _ceramicsCache && _ceramicsCache[_pieceKey(setId,name)];
        return e ? e.description : null;
    }
    function _ceramicPhotos(setId, name) {
        const e = _ceramicsCache && _ceramicsCache[_pieceKey(setId,name)];
        if (!e) return [];
        if (e.photos && Array.isArray(e.photos)) return e.photos;
        if (e.url) return [{url:e.url, name:e.photoName||name, era:e.era||'', description:e.description||''}];
        return [];
    }
    async function loadCeramics() {
        try { const r = await fetch('/api/tea_journey/ceramics'); if(r.ok) _ceramicsCache = await r.json(); } catch(e) { _ceramicsCache = {}; }
    }

    // ── POS Step 3: Original apparatus + SOP + Edit ──────────────────────
    function renderStep3POS() {
        const apparatusSets = getApparatus(state.method);
        const method = _BREWING_METHODS[state.method];
        const tea    = _TEAS[state.tea];
        const TEMP_MAP = {
            boiling:{temp:'100°C',time:'5–8 min',ratio:'5g / 500ml'},
            jian_cha:{temp:'90–95°C',time:'3 boil stages ~3min',ratio:'4g / 300ml'},
            dian_cha:{temp:'80–85°C',time:'Whisk 45–60 sec',ratio:'2g / 70ml'},
            matcha:{temp:'75–80°C',time:'Whisk 30–45 sec',ratio:'1.5–2g / 80ml'},
            gongfu:{temp:'95–100°C (oolong/puerh) · 85°C (white/green)',time:'20s→60s, 5–12 steeps',ratio:'5–7g / 120ml pot'},
            western:{temp:'100°C (black) · 85°C (green/white)',time:'3–5 min',ratio:'4–5g / 500ml'},
            glass_brewing:{temp:'75–85°C (green/yellow) · 90°C (black)',time:'2–3 min',ratio:'3g / 250ml'},
            cold_steep:{temp:'5–15°C refrigerator',time:'6–12 hours',ratio:'5–7g / 500ml'},
            grandpa_style:{temp:'80–90°C (green) · 95°C (black)',time:'Top up freely',ratio:'3–5g / mug'},
            upper_invest:{temp:'75–78°C exactly',time:'2–3 min',ratio:'3g / 200ml'},
            milk_tea:{temp:'100°C',time:'5–7 min strong base',ratio:'6–8g / 300ml'},
            cha_hai:{temp:'95–100°C (oolong) · 85°C (white)',time:'20–30 sec',ratio:'5–7g / 150ml gaiwan'}
        };
        const sop = TEMP_MAP[state.method] || {temp:'85–100°C',time:'Varies',ratio:'Standard'};
        return `
        <div class="tj-section">
            <div class="tj-section-title">茶具 · Apparatus & SOP</div>
            <div style="background:var(--void-2);color:var(--gold);border-radius:6px;padding:1.2rem 1.5rem;margin-bottom:1.5rem;">
                <div style="font-size:1rem;font-weight:600;margin-bottom:0.8rem;">${method.name} · Staff Preparation Guide</div>
                <div style="display:flex;gap:2rem;flex-wrap:wrap;">
                    <div><div style="font-size:0.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--cream-3);margin-bottom:2px;">Water Temp 水温</div><div style="font-size:0.95rem;font-weight:700;">${sop.temp}</div></div>
                    <div><div style="font-size:0.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--cream-3);margin-bottom:2px;">Time 时间</div><div style="font-size:0.95rem;font-weight:700;">${sop.time}</div></div>
                    <div><div style="font-size:0.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--cream-3);margin-bottom:2px;">Ratio 用量</div><div style="font-size:0.95rem;font-weight:700;">${sop.ratio}</div></div>
                    <div><div style="font-size:0.62rem;text-transform:uppercase;letter-spacing:.1em;color:var(--cream-3);margin-bottom:2px;">Tea 茶叶</div><div style="font-size:0.95rem;">${tea.name}</div></div>
                </div>
            </div>
            <div style="background:var(--void-1);border:1px solid var(--glass-rim);border-radius:4px;padding:1.2rem;margin-bottom:1.5rem;">
                <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:.15em;color:var(--cream-3);margin-bottom:0.8rem;">Ritual Steps · 泡茶步骤</div>
                ${method.steps.map((s,i) => `<div style="display:flex;gap:0.8rem;margin-bottom:0.7rem;padding-bottom:0.7rem;border-bottom:1px solid var(--glass-rim);">
                    <div style="flex-shrink:0;width:26px;height:26px;border-radius:50%;background:#2c2416;color:var(--gold);display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;">${i+1}</div>
                    <div><div style="font-weight:700;font-size:0.82rem;color:var(--cream);">${s.step}</div><div style="font-size:0.78rem;color:var(--cream-3);line-height:1.5;margin-top:2px;">${s.desc}</div></div>
                </div>`).join('')}
            </div>
            ${apparatusSets.map(set => `
            <div class="tj-apparatus-set" style="margin-bottom:1rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;">
                    <div><div class="tj-apparatus-set-name">${set.name}</div><div class="tj-apparatus-set-dynasty">${set.dynasty}</div></div>
                    <button class="tj-btn tj-btn-secondary" data-edit-set="${set.id}" style="padding:4px 12px;font-size:0.72rem;">✏️ Edit</button>
                </div>
                ${set.pieces.map((p,pi) => `
                <div class="tj-piece">
                    ${_ceramicUrl(set.id,p.name) ? `<img src="${_ceramicUrl(set.id,p.name)}" alt="${p.name}" style="width:64px;height:64px;object-fit:cover;border-radius:4px;margin-right:0.8rem;flex-shrink:0;">` : `<div class="tj-piece-icon">${p.icon}</div>`}
                    <div><div class="tj-piece-name-zh">${p.name}</div><div class="tj-piece-name-en">${p.nameEn}</div><div class="tj-piece-desc">${_ceramicDesc(set.id,p.name)||p.desc}</div></div>
                </div>`).join('')}
            </div>`).join('')}
            ${renderSummary()}
        </div>`;
    }

    // ── Portal Step 3: Dynasty tabs + ceramic gallery ────────────────────
    // ── Portal Step 3: Vessel category cards → slideshow (multi-select) ────
    function renderStep3Portal() {
        const apparatusSets = getApparatus(state.method);
        const ERA_TABS = [
            {id:'Tang',label:'唐',sub:'Tang Dynasty'},{id:'Song',label:'宋',sub:'Song Dynasty'},
            {id:'Ming',label:'明',sub:'Ming Dynasty'},{id:'Qing',label:'清',sub:'Qing Dynasty'},
            {id:'Modern',label:'现代',sub:'Modern'},{id:'Japan',label:'日本',sub:'Japan'}
        ];
        function setEra(set) {
            return set.dynasty.includes('Tang')?'Tang':set.dynasty.includes('Song')?'Song':set.dynasty.includes('Ming')?'Ming':set.dynasty.includes('Qing')?'Qing':set.dynasty.includes('Japan')||set.dynasty.includes('Japanese')?'Japan':'Modern';
        }
        const allPieces = [];
        apparatusSets.forEach(set => {
            const era = setEra(set);
            set.pieces.forEach(p => {
                const key = _pieceKey(set.id, p.name);
                const cached = _ceramicsCache && _ceramicsCache[key];
                if (cached && cached.patron_hidden) return;
                allPieces.push({...p, setId:set.id, era, setName:set.name});
            });
        });
        const presentEras = new Set(allPieces.map(p=>p.era));
        const tabs = ERA_TABS.filter(t => presentEras.has(t.id));
        if (!tabs.length) tabs.push({id:'Modern',label:'现代',sub:'Modern'});
        const selMap = (state.apparatus && state.apparatus.selections) || new Map();
        const selectedVesselNames = selMap.size > 0
            ? Array.from(selMap.values()).map(v => v.name || v.vesselName).join(' · ')
            : null;
        return `
        <div class="tj-section">
            <div class="tj-section-title">茶具 · Choose Your Vessel</div>
            <p style="text-align:center;font-size:0.78rem;color:var(--cream-3);margin:-0.5rem 0 0.4rem;font-style:italic;">Tap a vessel to explore — select from each category</p>
            <p style="text-align:center;font-size:0.8rem;margin:0 0 1.2rem;min-height:1.2em;transition:all 0.3s;">
                ${selectedVesselNames
                    ? `<span style="color:var(--sage);">✓ ${selectedVesselNames}</span>`
                    : `<span style="color:var(--cream-3);font-style:italic;opacity:0.6;">No vessels selected yet</span>`}
            </p>
            <div id="tj-era-tabs" style="display:flex;gap:0.4rem;flex-wrap:wrap;justify-content:center;margin-bottom:1.5rem;">
                ${tabs.map((tab,i)=>`<button class="tj-era-tab${i===0?' active':''}" data-era="${tab.id}"
                    style="padding:0.5rem 1.2rem;border:1px solid ${i===0?'var(--glass-sage)':'var(--glass-rim)'};background:${i===0?'var(--void-3)':'var(--glass-1)'};color:${i===0?'var(--sage)':'var(--cream-3)'};border-radius:var(--r-pill);cursor:pointer;font-family:inherit;font-size:0.75rem;transition:all .2s;min-width:60px;letter-spacing:0.06em;">
                    <span style="font-size:1.1rem;display:block;">${tab.label}</span><span style="font-size:0.6rem;letter-spacing:.1em;">${tab.sub}</span>
                </button>`).join('')}
            </div>
            ${tabs.map((tab,i)=>{
                const pieces = allPieces.filter(p=>p.era===tab.id);
                return `<div class="tj-era-panel" data-era-panel="${tab.id}" style="display:${i===0?'block':'none'}">
                    ${pieces.length===0
                        ? `<p style="text-align:center;color:var(--cream-3);font-style:italic;padding:2rem;">No vessels registered for this era yet.</p>`
                        : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:0.8rem;">
                            ${pieces.map(p=>{
                                const photos   = _ceramicPhotos(p.setId, p.name);
                                const thumbUrl = photos.length ? photos[0].url : null;
                                const desc     = _ceramicDesc(p.setId,p.name)||p.desc;
                                const pKey     = _pieceKey(p.setId, p.name);
                                const selected = selMap.has(pKey);
                                const selData  = selected ? selMap.get(pKey) : null;
                                const count    = photos.length;
                                return `<div class="tj-vessel-card" data-open-vessel="${pKey}"
                                    style="background:var(--void-1);border:1px solid ${selected?'var(--sage)':'var(--glass-rim)'};border-radius:8px;overflow:hidden;cursor:pointer;transition:all .2s;position:relative;">
                                    ${selected?`<div style="position:absolute;top:8px;right:8px;z-index:2;background:var(--sage);color:var(--void);border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:700;">✓</div>`:''}
                                    ${count>1?`<div style="position:absolute;top:8px;left:8px;z-index:2;background:rgba(0,0,0,0.6);color:var(--cream);border-radius:var(--r-pill);padding:2px 8px;font-size:0.6rem;">${count} options</div>`:''}
                                    ${thumbUrl?`<img src="${thumbUrl}" alt="${p.name}" style="width:100%;height:130px;object-fit:cover;">`:`<div style="width:100%;height:130px;background:var(--glass-1);display:flex;align-items:center;justify-content:center;font-size:2.5rem;">${p.icon}</div>`}
                                    <div style="padding:0.6rem;">
                                        <div style="font-weight:700;font-size:0.88rem;color:${selected?'var(--sage)':'var(--cream)'};">${p.name}${selected?' ✓':''}</div>
                                        ${selected&&selData&&selData.name&&selData.name!==p.name?`<div style="font-size:0.65rem;color:var(--sage);margin-top:1px;">${selData.name}</div>`:''}
                                        <div style="font-size:0.65rem;color:var(--cream-3);letter-spacing:.05em;margin-bottom:4px;">${p.nameEn}</div>
                                        <div style="font-size:0.72rem;color:var(--cream-3);line-height:1.4;">${desc.slice(0,70)}${desc.length>70?'…':''}</div>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>`}
                </div>`;
            }).join('')}
            <div style="text-align:center;margin:1.8rem 0 0.5rem;">
                <button id="tj-skip-vessel" style="background:none;border:none;color:var(--cream-3);font-size:0.72rem;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;font-family:var(--font-body);padding:0.5rem 1rem;text-decoration:underline;text-underline-offset:3px;opacity:0.75;">
                    Skip — proceed without choosing →
                </button>
            </div>
            ${renderSummary()}
        </div>`;
    }

    // ── Vessel slideshow modal (patron — multi-select) ────────────────────────
    function openVesselModal(pieceKey, allPieces) {
        const p = allPieces.find(x => _pieceKey(x.setId, x.name) === pieceKey);
        if (!p) return;
        const photos = _ceramicPhotos(p.setId, p.name);
        const slides = photos.length ? photos : [{url:null, name:p.name, description:p.desc||'', era:''}];
        const selMap  = (state.apparatus && state.apparatus.selections) || new Map();
        const initSel = selMap.get(pieceKey);
        let cur = initSel ? (initSel.photoIdx||0) : 0;
        function slideHTML(idx) {
            const s = slides[idx];
            const sel = selMap.get(pieceKey);
            const isSel = !!(sel && sel.photoIdx === idx);
            return `<div style="position:relative;">
                ${s.url?`<img src="${s.url}" alt="${s.name||p.name}" style="width:100%;height:240px;object-fit:cover;border-radius:var(--r-lg) var(--r-lg) 0 0;">`:`<div style="width:100%;height:240px;background:var(--glass-1);display:flex;align-items:center;justify-content:center;font-size:4rem;border-radius:var(--r-lg) var(--r-lg) 0 0;">${p.icon}</div>`}
                <button id="vs-close" style="position:absolute;top:0.75rem;right:0.75rem;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.15);border-radius:50%;width:30px;height:30px;font-size:0.85rem;cursor:pointer;color:var(--cream);display:flex;align-items:center;justify-content:center;z-index:3;">✕</button>
                ${slides.length>1?`<button id="vs-prev" ${idx===0?'disabled':''} style="position:absolute;left:10px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.55);border:none;color:white;border-radius:50%;width:36px;height:36px;font-size:1.2rem;cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:${idx===0?'0.3':'1'};">‹</button>
                <button id="vs-next" ${idx===slides.length-1?'disabled':''} style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.55);border:none;color:white;border-radius:50%;width:36px;height:36px;font-size:1.2rem;cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:${idx===slides.length-1?'0.3':'1'};">›</button>
                <div style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);display:flex;gap:5px;">${slides.map((_,i)=>`<div style="width:${i===idx?'18px':'6px'};height:6px;border-radius:3px;background:${i===idx?'var(--sage)':'rgba(255,255,255,0.35)'};transition:all .2s;"></div>`).join('')}</div>`:''}
            </div>
            <div style="padding:1.2rem 1.4rem 1.5rem;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.5rem;">
                    <div>
                        <div style="font-family:var(--font-cn);font-size:1.25rem;color:var(--cream);">${s.name||p.name}</div>
                        <div style="font-family:var(--font-display);font-size:0.76rem;letter-spacing:.1em;color:var(--cream-3);font-style:italic;">${p.nameEn}</div>
                    </div>
                    ${slides.length>1?`<div style="font-size:0.68rem;color:var(--cream-3);padding-top:4px;">${idx+1} / ${slides.length}</div>`:''}
                </div>
                ${s.era?`<div style="font-size:0.62rem;text-transform:uppercase;letter-spacing:.15em;color:var(--sage);margin-bottom:0.6rem;">${s.era} Dynasty</div>`:''}
                <div style="font-size:0.83rem;color:var(--cream-2);line-height:1.75;margin-bottom:1.3rem;">${s.description||p.desc||''}</div>
                <button id="vs-select" data-pidx="${idx}" style="width:100%;padding:13px;background:${isSel?'rgba(126,200,164,0.2)':'var(--sage)'};color:${isSel?'var(--sage)':'var(--void)'};border:${isSel?'1px solid var(--sage)':'none'};border-radius:var(--r-pill);font-family:var(--font-body);font-size:0.72rem;letter-spacing:.16em;text-transform:uppercase;font-weight:600;cursor:pointer;">
                    ${isSel?'✓ Selected — tap to deselect':'Select this vessel'}
                </button>
            </div>`;
        }
        document.getElementById('tj-vessel-modal-bd')?.remove();
        const bd = document.createElement('div');
        bd.id = 'tj-vessel-modal-bd';
        bd.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:9800;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);padding:1.5rem;animation:tj-bd-in .2s ease;';
        function refreshModal() {
            bd.innerHTML = `<div style="background:var(--void-2);border-radius:var(--r-lg);width:100%;max-width:420px;max-height:92vh;overflow-y:auto;position:relative;border:1px solid var(--glass-rim);">${slideHTML(cur)}</div>`;
        }
        refreshModal();
        document.body.appendChild(bd);
        bd.addEventListener('click', e => {
            if (e.target === bd || e.target.id === 'vs-close') { bd.remove(); return; }
            if (e.target.id === 'vs-prev' && cur > 0)               { cur--; refreshModal(); return; }
            if (e.target.id === 'vs-next' && cur < slides.length-1) { cur++; refreshModal(); return; }
            const selBtn = e.target.closest('#vs-select');
            if (selBtn) {
                const idx = parseInt(selBtn.dataset.pidx);
                if (!state.apparatus || !state.apparatus.selections) state.apparatus = { selections: new Map() };
                const already = state.apparatus.selections.get(pieceKey);
                if (already && already.photoIdx === idx) state.apparatus.selections.delete(pieceKey);
                else state.apparatus.selections.set(pieceKey, {photoIdx:idx, name:slides[idx].name||p.name, vesselName:p.name, vesselNameEn:p.nameEn});
                bd.remove(); render();
            }
        });
    }

    // ── POS Edit Overlay (ceramic image management) ──────────────────────
    function openEditSetOverlay(setId) {
        const setDef = APPARATUS_SETS[setId];
        if (!setDef) return;
        const ERA_OPTIONS = ['Tang','Song','Ming','Qing','Modern','Japan'];
        const overlay = document.createElement('div');
        overlay.id = 'tj-edit-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:2rem 1rem;';
        overlay.innerHTML = `<div style="background:var(--glass-1);border-radius:8px;max-width:680px;width:100%;padding:2rem;position:relative;">
            <button id="tj-edit-close" style="position:absolute;top:1rem;right:1rem;background:none;border:none;font-size:1.5rem;cursor:pointer;">×</button>
            <h3 style="margin:0 0 0.2rem;font-family:'Cormorant Garamond',serif;">${setDef.name} · Ceramics Editor</h3>
            <p style="margin:0 0 1.5rem;font-size:0.78rem;color:var(--cream-3);">${setDef.dynasty} · Upload photos of your ceramic collection</p>
            ${setDef.pieces.map((p,pi)=>{
                const key=_pieceKey(setId,p.name);
                const ex=_ceramicsCache&&_ceramicsCache[key];
                const isHidden = !!(ex&&ex.patron_hidden);
                return `<div style="background:var(--void-1);border:1px solid ${isHidden?'rgba(180,60,60,0.35)':'var(--glass-rim)'};border-radius:4px;padding:1rem;margin-bottom:0.8rem;opacity:${isHidden?'0.7':'1'};">
                    <div style="display:flex;gap:1rem;align-items:flex-start;">
                        <div id="thumb-wrap-${pi}" style="flex-shrink:0;">${ex?`<img src="${ex.url}" style="width:72px;height:72px;object-fit:cover;border-radius:4px;">`:`<div style="width:72px;height:72px;border:2px dashed #ede5d0;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;">${p.icon}</div>`}</div>
                        <div style="flex:1;">
                            <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:6px;flex-wrap:wrap;">
                                <span style="font-weight:700;font-size:0.9rem;">${p.name} · <span style="font-weight:400;color:var(--cream-3);font-size:0.82rem;">${p.nameEn}</span></span>
                                <button class="tj-hide-toggle" data-key="${key}" data-pi="${pi}" data-hidden="${isHidden?'1':'0'}"
                                    style="margin-left:auto;padding:3px 10px;font-size:0.68rem;letter-spacing:.08em;text-transform:uppercase;border-radius:var(--r-pill);cursor:pointer;border:1px solid ${isHidden?'rgba(220,80,80,0.5)':'var(--glass-sage)'};background:${isHidden?'rgba(180,40,40,0.25)':'rgba(45,106,79,0.2)'};color:${isHidden?'#f08080':'var(--sage)'};transition:all .18s;white-space:nowrap;">
                                    ${isHidden?'👁 Show on Patron':'🚫 Hide from Patron'}
                                </button>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:0.5rem;">
                                <div><label style="font-size:0.68rem;color:var(--cream-3);text-transform:uppercase;letter-spacing:.1em;display:block;margin-bottom:2px;">Era</label>
                                <select id="era-${pi}" style="width:100%;padding:4px;font-size:0.8rem;">${ERA_OPTIONS.map(e=>`<option value="${e}" ${ex&&ex.era===e?'selected':''}>${e}</option>`).join('')}</select></div>
                                <div><label style="font-size:0.68rem;color:var(--cream-3);text-transform:uppercase;letter-spacing:.1em;display:block;margin-bottom:2px;">Upload Photo</label>
                                <input type="file" id="file-${pi}" accept="image/*" style="font-size:0.75rem;width:100%;"></div>
                            </div>
                            <label style="font-size:0.68rem;color:var(--cream-3);text-transform:uppercase;letter-spacing:.1em;display:block;margin-bottom:2px;">Description (shown on portal)</label>
                            <textarea id="desc-${pi}" rows="2" style="width:100%;box-sizing:border-box;font-family:inherit;font-size:0.8rem;margin-bottom:0.4rem;">${(ex&&ex.description)||p.desc}</textarea>
                            <div style="display:flex;gap:0.5rem;">
                                <button class="tj-btn tj-btn-primary" data-upload="${p.name}" data-pidx="${pi}" data-sid="${setId}" style="padding:4px 14px;font-size:0.75rem;">Save & Upload</button>
                                ${ex?`<button class="cancel" data-del="${key}" style="padding:4px 10px;font-size:0.72rem;">Remove Photo</button>`:''}
                            </div>
                            <div id="st-${pi}" style="font-size:0.72rem;min-height:1rem;margin-top:3px;color:#2d6a4f;"></div>
                        </div>
                    </div>
                </div>`;
            }).join('')}
            <div style="text-align:right;margin-top:1rem;"><button id="tj-edit-done" class="tj-btn tj-btn-primary">Done 完成</button></div>
        </div>`;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', async e => {
            if (e.target.id==='tj-edit-close'||e.target.id==='tj-edit-done') {
                overlay.remove(); await loadCeramics(); render(); return;
            }

            // ── Hide / Show toggle ─────────────────────────────────────────
            const hideBtn = e.target.closest('.tj-hide-toggle');
            if (hideBtn) {
                const key = hideBtn.dataset.key;
                const nowHidden = hideBtn.dataset.hidden === '1';
                const newHidden = !nowHidden;
                // If no ceramic entry yet, create a minimal one so we have a key to PATCH
                if (!_ceramicsCache) _ceramicsCache = {};
                if (!_ceramicsCache[key]) {
                    // Persist a stub entry so the server can store the flag
                    const [sid, pid] = key.split('__');
                    await fetch('/api/tea_journey/ceramics/stub', {
                        method: 'POST',
                        headers: {'Content-Type':'application/json'},
                        body: JSON.stringify({key, set_id: sid, piece_id: pid, patron_hidden: newHidden})
                    });
                } else {
                    await fetch(`/api/tea_journey/ceramics/${encodeURIComponent(key)}`, {
                        method: 'PATCH',
                        headers: {'Content-Type':'application/json'},
                        body: JSON.stringify({patron_hidden: newHidden})
                    });
                }
                if (!_ceramicsCache[key]) _ceramicsCache[key] = {};
                _ceramicsCache[key].patron_hidden = newHidden;
                // Refresh the overlay to reflect new state
                overlay.remove(); openEditSetOverlay(setId);
                return;
            }

            const upBtn = e.target.closest('[data-upload]');
            if (upBtn) {
                const pi=upBtn.dataset.pidx, pname=upBtn.dataset.upload, sid=upBtn.dataset.sid;
                const fi=document.getElementById(`file-${pi}`), era=document.getElementById(`era-${pi}`).value, desc=document.getElementById(`desc-${pi}`).value, st=document.getElementById(`st-${pi}`);
                if (!fi.files[0]) { st.textContent='Select a file first.'; st.style.color='#c0392b'; return; }
                st.textContent='Uploading…'; st.style.color='#7a7065';
                const key=_pieceKey(sid,pname);
                const existingHidden = !!(_ceramicsCache&&_ceramicsCache[key]&&_ceramicsCache[key].patron_hidden);
                const fd=new FormData(); fd.append('image',fi.files[0]); fd.append('set_id',sid);
                fd.append('piece_id',_pieceKey(sid,pname).split('__')[1]); fd.append('era',era); fd.append('description',desc);
                fd.append('patron_hidden', existingHidden ? '1' : '0');
                try {
                    const r=await fetch('/api/tea_journey/ceramics/upload',{method:'POST',body:fd}); const d=await r.json();
                    if(d.success){st.textContent='✅ Saved';st.style.color='#2d6a4f';if(!_ceramicsCache)_ceramicsCache={};_ceramicsCache[d.key]={url:d.url,set_id:sid,era,description:desc,patron_hidden:existingHidden};
                    document.getElementById(`thumb-wrap-${pi}`).innerHTML=`<img src="${d.url}" style="width:72px;height:72px;object-fit:cover;border-radius:4px;">`;}
                    else{st.textContent='Failed';st.style.color='#c0392b';}
                }catch(err){st.textContent='Error: '+err.message;st.style.color='#c0392b';}
                return;
            }
            const delBtn = e.target.closest('[data-del]');
            if (delBtn) {
                if(!confirm('Remove this photo?'))return;
                const key=delBtn.dataset.del;
                await fetch(`/api/tea_journey/ceramics/${encodeURIComponent(key)}`,{method:'DELETE'});
                if(_ceramicsCache)delete _ceramicsCache[key];
                overlay.remove(); openEditSetOverlay(setId);
            }
        });
    }

    function findMatchingProduct() {
        if (!products || !state.tea) return null;
        const tea = _TEAS[state.tea];
        if (!tea) return null;

        // Normalise a string to lowercase words for comparison
        const words = s => s.toLowerCase()
            .replace(/[()·.]/g, ' ')
            .split(/[\s_]+/)
            .filter(w => w.length > 2);

        const teaWords = [
            ...words(tea.nameEn),
            ...words(tea.name),
            ...words(tea.id)
        ];

        // Score each product: count how many tea words appear in the product name
        let best = null, bestScore = 0;
        Object.entries(products).forEach(([id, p]) => {
            const pName = (p.name || '').toLowerCase();
            let score = 0;
            teaWords.forEach(w => { if (pName.includes(w)) score++; });
            // Also check reverse: product name words in tea name
            words(pName).forEach(w => {
                if (teaWords.some(tw => tw.includes(w) || w.includes(tw))) score++;
            });
            if (score > bestScore) { bestScore = score; best = [id, p]; }
        });

        // Require score >= 3 to avoid false positives (e.g. 'white' matching wrong tea)
        return bestScore >= 3 ? best : null;
    }

    function renderSummary() {
        const tea = _TEAS[state.tea];
        const method = _BREWING_METHODS[state.method];
        const region = _REGIONS[state.region];
        const matchedProduct = findMatchingProduct();
        return `
        <div class="tj-summary" style="margin-top:2rem;">
            <div class="tj-summary-title">Your Journey · 您的茶道之旅</div>
            ${state.apparatus && state.apparatus.selections && state.apparatus.selections.size > 0 ? `
            <div class="tj-summary-row">
                <span class="tj-summary-label">茶具 Vessels</span>
                <span class="tj-summary-value" style="color:var(--sage);">✓ ${Array.from(state.apparatus.selections.values()).map(v=>v.name||v.vesselName).join(' · ')}</span>
            </div>` : ''}
            <div class="tj-summary-row">
                <span class="tj-summary-label">茶区 Origin</span>
                <span class="tj-summary-value"><span class="tj-summary-value-zh">${region.name}</span> · ${region.nameEn}</span>
            </div>
            <div class="tj-summary-row">
                <span class="tj-summary-label">茶叶 Tea</span>
                <span class="tj-summary-value"><span class="tj-summary-value-zh">${tea.name}</span> · ${tea.nameEn}</span>
            </div>
            <div class="tj-summary-row">
                <span class="tj-summary-label">茶法 Method</span>
                <span class="tj-summary-value"><span class="tj-summary-value-zh">${method.name}</span> · ${method.nameEn}</span>
            </div>
            <div class="tj-summary-row">
                <span class="tj-summary-label">朝代 Dynasty</span>
                <span class="tj-summary-value">${method.dynasty} ${method.countryFlag}</span>
            </div>
            <div class="tj-summary-row">
                <span class="tj-summary-label">药性 TCM</span>
                <span class="tj-summary-value">${tea.tcmNature}</span>
            </div>
            <div class="tj-final-note">
                "${method.mood}"<br>
                <small>— 隐韵茶社 Hidden Note</small>
            </div>
            ${matchedProduct ? `
            <div class="tj-product-match">
                <div class="tj-product-match-title">Available in our menu</div>
                <strong>${matchedProduct[1].name}</strong> · ฿${parseFloat(matchedProduct[1].price).toFixed(2)}
                ${onOrderReady ? `<button class="tj-btn tj-btn-gold" style="margin-top:0.6rem; width:100%; display:block;" data-order-product="${matchedProduct[0]}">Add to Order</button>` : ''}
            </div>` : ''}
        </div>`;
    }

    function render() {
        const active = getActiveStep();
        let body = '';
        if (active === 0) body = renderStep0();
        else if (active === 1) body = renderStep1();
        else body = isPortal ? renderStep3Portal() : renderStep3POS();

        const canBack = active > 0;
        const canNext = false; // navigation handled via modals; no standalone next btn needed

        container.innerHTML = `
        ${document.getElementById('tea-journey-styles') ? '' : css}
        <div id="tea-journey">
            <div class="tj-header">
                ${active > 0 ? `<button class="tj-back-top" id="tj-back-top" aria-label="Go back">
                    <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
                </button>` : ''}
            </div>
            ${renderNav()}
            ${body}
            <div class="tj-nav">
                <span></span>
                ${active === 2 && isPortal
                    ? `<div style="display:flex;gap:0.5rem;width:100%;max-width:440px;">
                        <button class="tj-btn tj-btn-primary" id="tj-add-to-cart" style="flex:2;background:var(--jade);">🛒 Add to Cart</button>
                        <button class="tj-btn" id="tj-order-now" style="flex:1;background:var(--cinnabar-dim,rgba(155,32,32,0.22));color:#e09090;border:1px solid rgba(155,32,32,0.38);border-radius:var(--r-pill);font-size:0.6rem;letter-spacing:.14em;">Order Now</button>
                      </div>`
                    : active === 2
                        ? `<div style="display:flex;gap:0.5rem;"><button class="tj-btn tj-btn-primary" id="tj-add-to-cart" style="background:var(--jade);">🛒 Add to Cart</button><button class="tj-btn tj-btn-secondary" id="tj-restart">↺ Begin Again</button></div>`
                        : '<span></span>'}
            </div>
        </div>`;

        // Inject styles only once
        if (!document.getElementById('tea-journey-styles')) {
            const styleEl = document.createElement('div');
            styleEl.innerHTML = css;
            document.head.appendChild(styleEl.querySelector('style'));
        }

        bindEvents();
    }

    let _bindAbort = null;
    function bindEvents() {
        const el = container;
        if (_bindAbort) _bindAbort.abort();
        _bindAbort = new AbortController();
        const signal = _bindAbort.signal;

        el.addEventListener('click', e => {
            // Select button inside expanded card
            const selectBtn = e.target.closest('[data-select-region]');
            if (selectBtn) {
                state.region = selectBtn.dataset.selectRegion; state.tea = null; state.method = null; render(); return;
            }

            // ── MAP region click → open detail modal ────────────────────────
            const mapRegion = e.target.closest('.tj-map-region');
            if (mapRegion) {
                const rid = mapRegion.dataset.rid;
                const r = _REGIONS[rid];
                if (!r) return;
                const MAP_COLORS_LOCAL = {
                    yunnan:'#8B6914',fujian:'#4A7C59',zhejiang:'#3D7A3D',
                    hunan:'#7B5030',anhui:'#5A7A3A',sichuan:'#7A5E3A',
                    guangdong:'#B07830',jiangsu_anhui:'#6A5A80',
                };
                const col = MAP_COLORS_LOCAL[rid] || '#8B6914';
                // Remove any existing modal
                document.getElementById('tj-map-modal-bd')?.remove();
                const bd = document.createElement('div');
                bd.className = 'tj-map-modal-bd'; bd.id = 'tj-map-modal-bd';
                bd.innerHTML = `<div class="tj-map-modal">
                    <button class="tj-map-modal-close" id="tj-map-mc">✕</button>
                    <div class="tj-map-modal-bar" style="background:${col};"></div>
                    <div class="tj-map-modal-eyebrow" style="color:${col};">Tea Origin · China 茶区</div>
                    <div class="tj-map-modal-region-zh">${r.name}</div>
                    <div class="tj-map-modal-region-en">${r.subtitle}</div>
                    <div class="tj-map-modal-climate">🌿 ${r.climate}</div>
                    <div class="tj-map-modal-desc">${r.description}</div>
                    <div class="tj-map-modal-char">Character: ${r.character || ''}</div>
                    <button class="tj-map-modal-btn" id="tj-map-select" style="background:${col};">
                        Explore ${r.nameEn} Teas →
                    </button>
                </div>`;
                document.body.appendChild(bd);
                bd.addEventListener('click', ev => {
                    if (ev.target === bd || ev.target.id === 'tj-map-mc') { bd.remove(); return; }
                    if (ev.target.id === 'tj-map-select') {
                        bd.remove();
                        state.region = rid; state.tea = null; state.method = null; render();
                    }
                });
                return;
            }

            // ── Map legend item click → same as clicking the region ──────────
            const legendItem = e.target.closest('[data-legend]');
            if (legendItem) {
                const fakeGroup = el.querySelector(`.tj-map-region[data-rid="${legendItem.dataset.legend}"]`);
                if (fakeGroup) fakeGroup.dispatchEvent(new MouseEvent('click', { bubbles: true }));
                return;
            }

            // Region card header: tap to expand, tap again to collapse (legacy / fallback)
            const regionCard = e.target.closest('[data-region]');
            if (regionCard) {
                const isExpanded = regionCard.classList.contains('expanded');
                // Collapse all others first
                el.querySelectorAll('.tj-region-card.expanded').forEach(c => c.classList.remove('expanded'));
                if (!isExpanded) {
                    regionCard.classList.add('expanded');
                }
                // If already expanded — clicking header collapses it (select btn handles selection)
                return;
            }

            // Bowl type click → open type modal
            const bowlWrap = e.target.closest('[data-bowl-type]');
            if (bowlWrap) { openTypeModal(bowlWrap.dataset.bowlType); return; }

            // Tea select button (legacy fallback)
            const teaSelectBtn = e.target.closest('[data-select-tea]');
            if (teaSelectBtn) {
                state.tea = teaSelectBtn.dataset.selectTea; state.method = null; render(); return;
            }

            // Medicinal "more info" toggle
            const moreToggle = e.target.closest('[data-more-tea]');
            if (moreToggle) {
                e.stopPropagation();
                const panel = document.getElementById('tea-more-' + moreToggle.dataset.moreTea);
                const arrow = moreToggle.querySelector('.tj-more-arrow');
                if (panel) {
                    panel.classList.toggle('open');
                    if (arrow) arrow.textContent = panel.classList.contains('open') ? '▾' : '▸';
                }
                return;
            }

            // Tea card: expand/collapse
            const teaCard = e.target.closest('[data-tea]');
            if (teaCard) {
                const isExpanded = teaCard.classList.contains('expanded');
                el.querySelectorAll('.tj-tea-card.expanded').forEach(c => c.classList.remove('expanded'));
                if (!isExpanded) teaCard.classList.add('expanded');
                return;
            }

            // Method select button
            const methodSelectBtn = e.target.closest('[data-select-method]');
            if (methodSelectBtn) {
                state.method = methodSelectBtn.dataset.selectMethod; render(); return;
            }

            // Method card: expand/collapse (tap header area)
            const methodCard = e.target.closest('[data-method]');
            if (methodCard && !e.target.closest('[data-toggle]') && !e.target.closest('[data-select-method]')) {
                const isExpanded = methodCard.classList.contains('expanded');
                el.querySelectorAll('.tj-method-card.expanded').forEach(c => c.classList.remove('expanded'));
                if (!isExpanded) methodCard.classList.add('expanded');
                return;
            }

            // Steps toggle (button inside era block)
            const toggle = e.target.closest('[data-toggle]');
            if (toggle) {
                e.stopPropagation();
                const id = toggle.dataset.toggle;
                const stepsEl = document.getElementById(`steps-${id}`);
                if (stepsEl) {
                    const isOpen = stepsEl.classList.toggle('open');
                    // Update button text
                    const btnSpan = toggle.querySelector('span') || toggle;
                    if (toggle.classList.contains('tj-method-era-steps-btn')) {
                        toggle.textContent = (isOpen ? '▾ ' : '▸ ') + id.replace(/_/g,' ') + ' steps';
                        const m = methods && methods.find ? null : null; // can't easily access methods here
                        // Just toggle arrow char
                        toggle.textContent = toggle.textContent.replace(/^[▸▾]/, isOpen ? '▾' : '▸');
                    } else if (btnSpan && btnSpan !== toggle) {
                        btnSpan.textContent = stepsEl.classList.contains('open') ? '▾' : '▸';
                    }
                }
                return;
            }

            // Top back button
            if (e.target.closest('#tj-back-top')) {
                if (state.tea) { state.tea = null; state.method = null; }
                else if (state.region) { state.region = null; }
                render();
                return;
            }

            // Step dot jump — only clickable (done) dots, step 4 not allowed
            const stepDot = e.target.closest('.tj-step-dot.clickable');
            if (stepDot) {
                const targetStep = parseInt(stepDot.dataset.step);
                // Jump back by clearing state from the target step onward
                if (targetStep === 0) { state.region = null; state.tea = null; state.method = null; state.apparatus = _makeApparatus(); }
                else if (targetStep === 1) { state.tea = null; state.method = null; state.apparatus = _makeApparatus(); }
                render();
                return;
            }
            if (e.target.id === 'tj-restart') {
                state = { region: null, tea: null, method: null, apparatus: _makeApparatus() };
                render();
            }

            if (e.target.id === 'tj-order-now') {
                const addBtn = container.querySelector('#tj-add-to-cart');
                if (addBtn) addBtn.click();
                ['tj-vessel-modal-bd','tj-map-modal-bd','tj-type-modal-bd','tj-tea-modal-bd']
                    .forEach(id => document.getElementById(id)?.remove());
                if (typeof openCartModal === 'function') openCartModal();
                else {
                    const fab = document.getElementById('patron-cart-fab');
                    const cart = document.getElementById('patron-cart-modal');
                    if (fab) fab.click();
                    else if (cart) { cart.style.display='flex'; if(typeof renderCartModalContents==='function') renderCartModalContents(); }
                }
            }
            if (e.target.id === 'tj-add-to-cart') {
                const matched = findMatchingProduct();
                const tea = _TEAS[state.tea];
                const method = _BREWING_METHODS ? _BREWING_METHODS[state.method] : null;
                const region = _REGIONS ? _REGIONS[state.region] : null;

                // Build display labels
                const teaLabel = tea
                    ? (tea.name + ' · ' + tea.nameEn.split('(')[0].trim())
                    : (state.tea || 'Tea');
                const methodLabel = method ? (method.name + ' · ' + method.nameEn) : '';
                const fullLabel = methodLabel ? (teaLabel + '\n  ↳ ' + methodLabel) : teaLabel;

                // Cart key includes method so same tea + different method = separate cart entries
                const baseId  = matched ? matched[0] : ('tj__' + state.tea);
                const methodSuffix = state.method ? ('__m__' + state.method) : '';
                const productId = baseId + methodSuffix;

                const matchedPrice = matched ? (parseFloat(matched[1].price) || 0) : 0;

                const productData = matched ? {
                    ...matched[1],
                    name:           fullLabel,
                    _teaName:       teaLabel,
                    _methodName:    methodLabel,
                    _journeyLabel:  fullLabel,
                    _journeyState:  state,
                    _baseProductId: matched[0],
                } : {
                    name:           fullLabel,
                    price:          matchedPrice,
                    category:       'Tea (Pot)',
                    _teaName:       teaLabel,
                    _methodName:    methodLabel,
                    _journeyLabel:  fullLabel,
                    _journeyState:  state,
                    _teaId:         state.tea,
                    _noProductMatch: true,
                    _baseProductId: null,
                };

                if (onOrderReady) {
                    onOrderReady(productId, state);
                } else {
                    container.dispatchEvent(new CustomEvent('tj-add-to-cart', {
                        bubbles: true,
                        detail: { productId, productData, journeyState: state }
                    }));
                }
            }

            // Vessel card click → slideshow modal (portal step 3)
            const vesselCard = e.target.closest('[data-open-vessel]');
            if (vesselCard) {
                const _s2 = getApparatus(state.method);
                function _sE(s) { return s.dynasty.includes('Tang')?'Tang':s.dynasty.includes('Song')?'Song':s.dynasty.includes('Ming')?'Ming':s.dynasty.includes('Qing')?'Qing':s.dynasty.includes('Japan')||s.dynasty.includes('Japanese')?'Japan':'Modern'; }
                const _ap = [];
                _s2.forEach(set => { const era=_sE(set); set.pieces.forEach(p => { const key=_pieceKey(set.id,p.name); const c=_ceramicsCache&&_ceramicsCache[key]; if(c&&c.patron_hidden)return; _ap.push({...p,setId:set.id,era,setName:set.name}); }); });
                openVesselModal(vesselCard.dataset.openVessel, _ap);
                return;
            }
            if (e.target.id === 'tj-skip-vessel') {
                if (!state.apparatus) state.apparatus = { selections: new Map() };
                state.apparatus.skipped = true;
                render();
                setTimeout(() => { const nav=container.querySelector('.tj-nav'); if(nav) nav.scrollIntoView({behavior:'smooth',block:'end'}); }, 80);
                return;
            }
            // Era tab switching (portal step 3) — dark theme
            const eraTab = e.target.closest('[data-era]');
            if (eraTab && eraTab.id !== 'tj-era-tabs') {
                const era = eraTab.dataset.era;
                document.querySelectorAll('.tj-era-tab').forEach(b => {
                    const active = b.dataset.era === era;
                    b.style.background  = active ? 'var(--void-3)'     : 'var(--glass-1)';
                    b.style.color       = active ? 'var(--sage)'       : 'var(--cream-3)';
                    b.style.borderColor = active ? 'var(--glass-sage)' : 'var(--glass-rim)';
                });
                document.querySelectorAll('[data-era-panel]').forEach(p => {
                    p.style.display = p.dataset.eraPanel === era ? 'block' : 'none';
                });
                return;
            }

            // Edit apparatus set (POS only)
            const editSetBtn = e.target.closest('[data-edit-set]');
            if (editSetBtn) { openEditSetOverlay(editSetBtn.dataset.editSet); return; }

            // Order product
            const orderBtn = e.target.closest('[data-order-product]');
            if (orderBtn && onOrderReady) {
                onOrderReady(orderBtn.dataset.orderProduct, state);
            }
        }, { signal });

        // ── MAP TOOLTIP — mousemove on the container ──────────────────────
        let _mapTip = null;
        function getMapTip() {
            if (!_mapTip) {
                _mapTip = document.createElement('div');
                _mapTip.className = 'tj-map-tip';
                _mapTip.id = 'tj-map-tip';
                document.body.appendChild(_mapTip);
            }
            return _mapTip;
        }
        function removeMapTip() {
            if (_mapTip) { _mapTip.remove(); _mapTip = null; }
        }
        // Clean up tooltip when journey re-renders or is destroyed
        container.addEventListener('tj-cleanup', removeMapTip, { signal });

        el.addEventListener('mouseover', e => {
            const r = e.target.closest('.tj-map-region');
            if (!r) return;
            const rid = r.dataset.rid;
            const region = _REGIONS[rid]; if (!region) return;
            const tip = getMapTip();
            tip.innerHTML = `<div class="tj-map-tip-name">${region.nameEn}</div>
                <div class="tj-map-tip-cn">${region.name}</div>
                <div class="tj-map-tip-sub">${region.subtitle}</div>
                <div class="tj-map-tip-hint">Click to explore →</div>`;
            tip.style.left = (e.clientX + 14) + 'px';
            tip.style.top  = (e.clientY - 10) + 'px';
            tip.classList.add('show');
        }, { signal });

        el.addEventListener('mousemove', e => {
            if (_mapTip && _mapTip.classList.contains('show')) {
                _mapTip.style.left = (e.clientX + 14) + 'px';
                _mapTip.style.top  = (e.clientY - 10) + 'px';
            }
        }, { signal });

        el.addEventListener('mouseout', e => {
            if (e.target.closest('.tj-map-region') && !e.relatedTarget?.closest('.tj-map-region')) {
                if (_mapTip) _mapTip.classList.remove('show');
            }
        }, { signal });
    }

    Promise.all([_loadServerOverrides(), loadCeramics()]).then(() => render());
}

// ─────────────────────────────────────────────────────────────────────────────
// VI. POS PANEL RENDERER
// ─────────────────────────────────────────────────────────────────────────────

function renderPOSJourney(container, products, onAddToOrder) {
    renderPatronJourney(container, products, (productId, state) => {
        if (onAddToOrder) onAddToOrder(productId, state);
    }, 'pos');
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────────────────────
return {
    REGIONS,
    TEAS,
    BREWING_METHODS,
    APPARATUS_SETS,
    getTeaByRegion,
    getCompatibleMethods,
    getApparatus,
    getTypeColor,
    getTypeName,
    renderPatronJourney,
    renderPOSJourney
};

})();