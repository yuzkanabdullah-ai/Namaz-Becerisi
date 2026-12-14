(function () {
  'use strict';

  const I18N = window.NAMAZ_I18N || {};
  const CURRENT_LANG = I18N.lang || 'tr';
  const LOCALE = I18N.locale || CURRENT_LANG;
  const SPEECH_LANG = I18N.speechLang || LOCALE;
  const ASSET_BASE = '../';

  const SUPPORTED_LANGUAGES = [
    { code: 'tr', label: 'Türkçe', file: '../tr.html' },
    { code: 'en', label: 'İngilizce', file: '../eng.html' },
    { code: 'ru', label: 'Rusça', file: 'rus.html' },
    { code: 'ar', label: 'Arapça', file: 'ara.html' },
    { code: 'de', label: 'Almanca', file: 'deu.html' },
    { code: 'fr', label: 'Fransızca', file: 'fra.html' },
    { code: 'es', label: 'İspanyolca', file: 'spa.html' },
    { code: 'pt', label: 'Portekizce', file: 'por.html' },
    { code: 'zh', label: 'Çince', file: 'zho.html' },
    { code: 'ku', label: 'Kürtçe (Kurmancî)', file: 'kur.html' },
    { code: 'hi', label: 'Hintçe', file: 'hin.html' },
    { code: 'ur', label: 'Urduca', file: 'urd.html' },
    { code: 'bn', label: 'Bengalce', file: 'ben.html' },
    { code: 'id', label: 'Endonezce', file: 'ind.html' },
    { code: 'ko', label: 'Korece', file: 'kor.html' }
  ];

  const LOCALIZED_LANG_LABELS = {
    ar: { tr: 'التركية', en: 'الإنجليزية', ru: 'الروسية', ar: 'العربية', de: 'الألمانية', fr: 'الفرنسية', es: 'الإسبانية', pt: 'البرتغالية', zh: 'الصينية', ku: 'الكردية (الكرمانجية)', hi: 'الهندية', ur: 'الأردية', bn: 'البنغالية', id: 'الإندونيسية', ko: 'الكورية' },
    de: { tr: 'Türkisch', en: 'Englisch', ru: 'Russisch', ar: 'Arabisch', de: 'Deutsch', fr: 'Französisch', es: 'Spanisch', pt: 'Portugiesisch', zh: 'Chinesisch', ku: 'Kurdisch (Kurmandschi)', hi: 'Hindi', ur: 'Urdu', bn: 'Bengalisch', id: 'Indonesisch', ko: 'Koreanisch' },
    fr: { tr: 'Turc', en: 'Anglais', ru: 'Russe', ar: 'Arabe', de: 'Allemand', fr: 'Français', es: 'Espagnol', pt: 'Portugais', zh: 'Chinois', ku: 'Kurde (Kurmandji)', hi: 'Hindi', ur: 'Ourdou', bn: 'Bengali', id: 'Indonésien', ko: 'Coréen' },
    es: { tr: 'Turco', en: 'Inglés', ru: 'Ruso', ar: 'Árabe', de: 'Alemán', fr: 'Francés', es: 'Español', pt: 'Portugués', zh: 'Chino', ku: 'Kurdo (Kurmanji)', hi: 'Hindi', ur: 'Urdu', bn: 'Bengalí', id: 'Indonesio', ko: 'Coreano' },
    pt: { tr: 'Turco', en: 'Inglês', ru: 'Russo', ar: 'Árabe', de: 'Alemão', fr: 'Francês', es: 'Espanhol', pt: 'Português', zh: 'Chinês', ku: 'Curdo (Kurmanji)', hi: 'Hindi', ur: 'Urdu', bn: 'Bengali', id: 'Indonésio', ko: 'Coreano' },
    zh: { tr: '土耳其语', en: '英语', ru: '俄语', ar: '阿拉伯语', de: '德语', fr: '法语', es: '西班牙语', pt: '葡萄牙语', zh: '中文', ku: '库尔德语（库尔曼吉语）', hi: '印地语', ur: '乌尔都语', bn: '孟加拉语', id: '印度尼西亚语', ko: '韩语' },
    ku: { tr: 'Tirkî', en: 'Îngilîzî', ru: 'Rûsî', ar: 'Erebî', de: 'Almanî', fr: 'Fransî', es: 'Spanî', pt: 'Portekîzî', zh: 'Çînî', ku: 'Kurdî (Kurmancî)', hi: 'Hindî', ur: 'Urdûyî', bn: 'Bengalî', id: 'Îndonezî', ko: 'Koreyî' },
    hi: { tr: 'तुर्की', en: 'अंग्रेज़ी', ru: 'रूसी', ar: 'अरबी', de: 'जर्मन', fr: 'फ़्रेंच', es: 'स्पेनिश', pt: 'पुर्तगाली', zh: 'चीनी', ku: 'कुर्द (कुर्मंजी)', hi: 'हिन्दी', ur: 'उर्दू', bn: 'बंगाली', id: 'इंडोनेशियाई', ko: 'कोरियाई' },
    ur: { tr: 'ترکی', en: 'انگریزی', ru: 'روسی', ar: 'عربی', de: 'جرمن', fr: 'فرانسیسی', es: 'ہسپانوی', pt: 'پرتگالی', zh: 'چینی', ku: 'کردی (کرمانجی)', hi: 'ہندی', ur: 'اردو', bn: 'بنگالی', id: 'انڈونیشیائی', ko: 'کوریائی' },
    bn: { tr: 'তুর্কি', en: 'ইংরেজি', ru: 'রুশ', ar: 'আরবি', de: 'জার্মান', fr: 'ফরাসি', es: 'স্প্যানিশ', pt: 'পর্তুগিজ', zh: 'চীনা', ku: 'কুর্দি (কুরমানজি)', hi: 'হিন্দি', ur: 'উর্দু', bn: 'বাংলা', id: 'ইন্দোনেশীয়', ko: 'কোরীয়' },
    id: { tr: 'Bahasa Turki', en: 'Bahasa Inggris', ru: 'Bahasa Rusia', ar: 'Bahasa Arab', de: 'Bahasa Jerman', fr: 'Bahasa Prancis', es: 'Bahasa Spanyol', pt: 'Bahasa Portugis', zh: 'Bahasa Mandarin', ku: 'Bahasa Kurdi (Kurmanji)', hi: 'Bahasa Hindi', ur: 'Bahasa Urdu', bn: 'Bahasa Bengali', id: 'Bahasa Indonesia', ko: 'Bahasa Korea' },
    ko: { tr: '튀르키예어', en: '영어', ru: '러시아어', ar: '아랍어', de: '독일어', fr: '프랑스어', es: '스페인어', pt: '포르투갈어', zh: '중국어', ku: '쿠르드어 (쿠르만지어)', hi: '힌디어', ur: '우르두어', bn: '벵골어', id: '인도네시아어', ko: '한국어' }
  };

  function fmt(tpl, vars) {
    let out = String(tpl || '');
    if (!vars) return out;
    Object.keys(vars).forEach(function (k) {
      out = out.split('{' + k + '}').join(String(vars[k] === undefined || vars[k] === null ? '' : vars[k]));
    });
    return out;
  }

  function mergeParts(baseParts, locParts) {
    return baseParts.map(function (base, idx) {
      const loc = (locParts && locParts[idx]) || {};
      return {
        arabic: base.arabic,
        trans: loc.trans || base.arabic,
        meaning: loc.meaning || '',
        audio: base.audio.map(function (a) { return ASSET_BASE + a; }),
        duration: base.duration
      };
    });
  }

  function mergeSingle(base, loc) {
    const l = loc || {};
    return {
      arabic: base.arabic,
      trans: l.trans || base.arabic,
      meaning: l.meaning || '',
      audio: base.audio.map(function (a) { return ASSET_BASE + a; }),
      duration: base.duration
    };
  }

  const T = I18N.texts || {};
  const TEXTS = {
    tekbir: mergeSingle(
      { arabic: 'اَللّٰهُ اَكْبَرُ', audio: ['ses/tekbir_giris.mp3'] },
      T.tekbir
    ),
    subhanekeParts: mergeParts([
      { arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ', audio: ['ses/subhaneke_1.mp3'], duration: 3500 },
      { arabic: 'وَتَبَارَكَ اسْمُكَ', audio: ['ses/subhaneke_2.mp3'], duration: 2000 },
      { arabic: 'وَتَعَالٰى جَدُّكَ', audio: ['ses/subhaneke_3.mp3'], duration: 2000 },
      { arabic: 'وَلَا اِلٰهَ غَيْرُكَ', audio: ['ses/subhaneke_4.mp3'], duration: 2500 }
    ], T.subhanekeParts),
    euzu: mergeSingle(
      { arabic: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', audio: ['ses/euzu.mp3'], duration: 4500 },
      T.euzu
    ),
    besmele: mergeSingle(
      { arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', audio: ['ses/besmele.mp3'], duration: 3500 },
      T.besmele
    ),
    fatihaParts: mergeParts([
      { arabic: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ', audio: ['ses/fatiha_1.mp3'], duration: 3500 },
      { arabic: 'اَلرَّحْمٰنِ الرَّحِيمِ', audio: ['ses/fatiha_2.mp3'], duration: 2500 },
      { arabic: 'مَالِكِ يَوْمِ الدِّينِ', audio: ['ses/fatiha_3.mp3'], duration: 3500 },
      { arabic: 'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِينُ', audio: ['ses/fatiha_4.mp3'], duration: 4500 },
      { arabic: 'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', audio: ['ses/fatiha_5.mp3'], duration: 3500 },
      { arabic: 'صِرَاطَ الَّذِينَ اَنْعَمْتَ عَلَيْهِمْ', audio: ['ses/fatiha_6.mp3'], duration: 4500 },
      { arabic: 'غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', audio: ['ses/fatiha_7.mp3'], duration: 10500 },
      { arabic: 'اٰمِينَ', audio: ['ses/fatiha_8.mp3'], duration: 1800 }
    ], T.fatihaParts),
    kevserParts: mergeParts([
      { arabic: 'اِنَّا اَعْطَيْنَاكَ الْكَوْثَرَ', audio: ['ses/kevser_1.mp3'], duration: 4500 },
      { arabic: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', audio: ['ses/kevser_2.mp3'], duration: 2500 },
      { arabic: 'اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ', audio: ['ses/kevser_3.mp3'], duration: 4500 }
    ], T.kevserParts),
    ihlasParts: mergeParts([
      { arabic: 'قُلْ هُوَ اللّٰهُ اَحَدٌ', audio: ['ses/ihlas_1.mp3'], duration: 2500 },
      { arabic: 'اَللّٰهُ الصَّمَدُ', audio: ['ses/ihlas_2.mp3'], duration: 2500 },
      { arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', audio: ['ses/ihlas_3.mp3'], duration: 3500 },
      { arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ', audio: ['ses/ihlas_4.mp3'], duration: 3500 }
    ], T.ihlasParts),
    ruku: mergeSingle(
      { arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', audio: ['ses/ruku_1.mp3', 'ses/ruku_2.mp3', 'ses/ruku_3.mp3'] },
      T.ruku
    ),
    kavme: mergeSingle(
      { arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ', audio: ['ses/semiallahu.mp3', 'ses/rabbenalekelhamd.mp3'] },
      T.kavme
    ),
    secde: mergeSingle(
      { arabic: 'سُبْحَانَ رَبِّيَ الْاَعْلٰى', audio: ['ses/subhanerabbiyelala_1.mp3', 'ses/subhanerabbiyelala_2.mp3', 'ses/subhanerabbiyelala_3.mp3'] },
      T.secde
    ),
    celse: mergeSingle(
      { arabic: 'اَللّٰهُ اَكْبَرُ', audio: ['ses/tekbir_genel.mp3'] },
      T.celse
    ),
    tahiyyatParts: mergeParts([
      { arabic: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ', audio: ['ses/tahiyyat_1.mp3'], duration: 4500 },
      { arabic: 'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ', audio: ['ses/tahiyyat_2.mp3'], duration: 5500 },
      { arabic: 'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ', audio: ['ses/tahiyyat_3.mp3'], duration: 5500 },
      { arabic: 'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ', audio: ['ses/tahiyyat_4.mp3'], duration: 3500 },
      { arabic: 'وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', audio: ['ses/tahiyyat_5.mp3'], duration: 4500 }
    ], T.tahiyyatParts),
    salliParts: mergeParts([
      { arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ', audio: ['ses/salli_1.mp3'], duration: 6500 },
      { arabic: 'كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ', audio: ['ses/salli_2.mp3'], duration: 5500 },
      { arabic: 'اِنَّكَ حَمِيدٌ مَجِيدٌ', audio: ['ses/salli_3.mp3'], duration: 3500 }
    ], T.salliParts),
    barikParts: mergeParts([
      { arabic: 'اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ', audio: ['ses/barik_1.mp3'], duration: 6500 },
      { arabic: 'كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ', audio: ['ses/barik_2.mp3'], duration: 6500 },
      { arabic: 'اِنَّكَ حَمِيدٌ مَجِيدٌ', audio: ['ses/barik_3.mp3'], duration: 3500 }
    ], T.barikParts),
    selamSag: mergeSingle(
      { arabic: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ', audio: ['ses/salam_1.mp3'], duration: 4500 },
      T.selamSag
    ),
    selamSol: mergeSingle(
      { arabic: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ', audio: ['ses/salam_2.mp3'], duration: 4500 },
      T.selamSol
    )
  };

  const V = I18N.vakitler || {};
  const VAKITLER = {
    sabah: {
      name: V.sabah.name, sub: V.sabah.sub, summary: V.sabah.summary,
      iconSvg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V2"></path><path d="m4.93 10.93 1.41 1.41"></path><path d="M2 18h2"></path><path d="M20 18h2"></path><path d="m19.07 10.93-1.41 1.41"></path><path d="M22 22H2"></path><path d="m8 6 4-4 4 4"></path><path d="M16 18a4 4 0 0 0-8 0"></path></svg>',
      rekats: [{ id: 'farz', label: V.sabah.rekatLabel, count: 2, kind: 'farz', niyet: V.sabah.niyet }]
    },
    ogle: {
      name: V.ogle.name, sub: V.ogle.sub, summary: V.ogle.summary,
      iconSvg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>',
      rekats: [{ id: 'farz', label: V.ogle.rekatLabel, count: 4, kind: 'farz', niyet: V.ogle.niyet }]
    },
    ikindi: {
      name: V.ikindi.name, sub: V.ikindi.sub, summary: V.ikindi.summary,
      iconSvg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="M20 12h2"></path><path d="m19.07 4.93-1.41 1.41"></path><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"></path><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"></path></svg>',
      rekats: [{ id: 'farz', label: V.ikindi.rekatLabel, count: 4, kind: 'farz', niyet: V.ikindi.niyet }]
    },
    aksam: {
      name: V.aksam.name, sub: V.aksam.sub, summary: V.aksam.summary,
      iconSvg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V2"></path><path d="m4.93 10.93 1.41 1.41"></path><path d="M2 18h2"></path><path d="M20 18h2"></path><path d="m19.07 10.93-1.41 1.41"></path><path d="M22 22H2"></path><path d="m16 6-4 4-4-4"></path><path d="M16 18a4 4 0 0 0-8 0"></path></svg>',
      rekats: [{ id: 'farz', label: V.aksam.rekatLabel, count: 3, kind: 'farz', niyet: V.aksam.niyet }]
    },
    yatsi: {
      name: V.yatsi.name, sub: V.yatsi.sub, summary: V.yatsi.summary,
      iconSvg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>',
      rekats: [{ id: 'farz', label: V.yatsi.rekatLabel, count: 4, kind: 'farz', niyet: V.yatsi.niyet }]
    }
  };

  function buildAbdestSteps(genderCode) {
    return (I18N.abdestSteps || []).map(function (item, idx) {
      const num = String(idx + 1).padStart(2, '0');
      return {
        title: item.title,
        farz: !!item.farz,
        badge: item.badge,
        desc: item.desc,
        img: ASSET_BASE + 'abdest/' + genderCode + '_' + num + '.png'
      };
    });
  }

  const ABDEST_STEPS_E = buildAbdestSteps('e');
  const ABDEST_STEPS_K = buildAbdestSteps('k');

  function buildSartlarData(genderCode) {
    const S = I18N.sartlar || { dis: [], ic: [] };
    return {
      dis: (S.dis || []).map(function (item, idx) {
        const num = String(idx + 1).padStart(2, '0');
        return { name: item.name, desc: item.desc, img: ASSET_BASE + 'sartlar/' + genderCode + '_' + num + '.png' };
      }),
      ic: (S.ic || []).map(function (item, idx) {
        const num = String(idx + 7).padStart(2, '0');
        return { name: item.name, desc: item.desc, img: ASSET_BASE + 'sartlar/' + genderCode + '_' + num + '.png' };
      })
    };
  }

  const SARTLAR_DATA_E = buildSartlarData('e');
  const SARTLAR_DATA_K = buildSartlarData('k');

  const POSE_IMAGES = {
    niyet:     { e: ASSET_BASE + 'namaz/01.niyet_e.png',    k: ASSET_BASE + 'namaz/01.niyet_k.png' },
    tekbir:    { e: ASSET_BASE + 'namaz/02.tekbir_e.png',   k: ASSET_BASE + 'namaz/02.tekbir_k.png' },
    kiyam:     { e: ASSET_BASE + 'namaz/03.kiyam_e.png',    k: ASSET_BASE + 'namaz/03.kiyam_k.png' },
    ruku:      { e: ASSET_BASE + 'namaz/04.ruku_e.png',     k: ASSET_BASE + 'namaz/04.ruku_k.png' },
    kavme:     { e: ASSET_BASE + 'namaz/05.kiyam_e.png',    k: ASSET_BASE + 'namaz/05.kiyam_k.png' },
    secde:     { e: ASSET_BASE + 'namaz/06.secde_e.png',    k: ASSET_BASE + 'namaz/06.secde_k.png' },
    celse:     { e: ASSET_BASE + 'namaz/07.secdeara_e.png', k: ASSET_BASE + 'namaz/07.secdeara_k.png' },
    oturus:    { e: ASSET_BASE + 'namaz/08.oturus_e.png',   k: ASSET_BASE + 'namaz/08.oturus_k.png' },
    selam_sag: { e: ASSET_BASE + 'namaz/09.selam1_e.png',   k: ASSET_BASE + 'namaz/09.selam1_k.png' },
    selam_sol: { e: ASSET_BASE + 'namaz/10.selam1_e.png',   k: ASSET_BASE + 'namaz/10.selam1_k.png' }
  };

  const POSE_META = I18N.poseMeta || {};

  function getPoseHtml(pose) {
    const gender = appState.gender === 'k' ? 'k' : 'e';
    const entry = POSE_IMAGES[pose] || POSE_IMAGES.kiyam;
    const src = entry[gender] || entry.e;
    const meta = POSE_META[pose] || POSE_META.kiyam || { title: '' };
    const extraClass = (pose === 'celse' || pose === 'oturus') ? ' pose-img-compact' : '';
    return '<img class="pose-img' + extraClass + '" src="' + src + '" alt="' + escapeHtml(meta.title) + '">';
  }

  function pushSentenceSteps(steps, pose, rekatLabel, bannerPrefix, parts) {
    parts.forEach(function (part, idx) {
      steps.push({
        pose: pose,
        rekatLabel: rekatLabel,
        banner: bannerPrefix + ' (' + (idx + 1) + '/' + parts.length + ')',
        arabic: part.arabic,
        trans: part.trans,
        meaning: part.meaning,
        audio: part.audio,
        duration: part.duration || 4000
      });
    });
  }

  function buildPrayerSteps(vakitKey, rekatObj) {
    const ST = I18N.steps || {};
    const steps = [];
    const total = rekatObj.count;
    const NIYET_AUDIO = [ASSET_BASE + 'ses/niyet.mp3'];
    const TEKBIR_GIRIS = [ASSET_BASE + 'ses/tekbir_giris.mp3'];
    const TEKBIR_TAHIYYAT = [ASSET_BASE + 'ses/tekbir_tahiyyat.mp3'];
    const TEKBIR_GENEL = [ASSET_BASE + 'ses/tekbir_genel.mp3'];

    steps.push({ pose: 'niyet', rekatLabel: ST.prepLabel, banner: ST.niyetBanner, arabic: '', trans: rekatObj.niyet, meaning: ST.niyetMeaning, audio: NIYET_AUDIO, duration: 8100 });
    steps.push({ pose: 'tekbir', rekatLabel: ST.startLabel, banner: ST.iftitahBanner, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: TEXTS.tekbir.meaning, audio: TEKBIR_GIRIS, duration: 5500 });

    for (let r = 1; r <= total; r += 1) {
      const rLabel = fmt(ST.rekatLabelTpl, { r: r });

      if (r === 1) {
        pushSentenceSteps(steps, 'kiyam', rLabel, ST.subhaneke, TEXTS.subhanekeParts);
        steps.push({ pose: 'kiyam', rekatLabel: rLabel, banner: ST.euzu, arabic: TEXTS.euzu.arabic, trans: TEXTS.euzu.trans, meaning: TEXTS.euzu.meaning, audio: TEXTS.euzu.audio, duration: TEXTS.euzu.duration });
        steps.push({ pose: 'kiyam', rekatLabel: rLabel, banner: ST.besmele, arabic: TEXTS.besmele.arabic, trans: TEXTS.besmele.trans, meaning: TEXTS.besmele.meaning, audio: TEXTS.besmele.audio, duration: TEXTS.besmele.duration });
      } else {
        steps.push({ pose: 'kiyam', rekatLabel: rLabel, banner: ST.besmele, arabic: TEXTS.besmele.arabic, trans: TEXTS.besmele.trans, meaning: TEXTS.besmele.meaning, audio: TEXTS.besmele.audio, duration: TEXTS.besmele.duration });
      }

      pushSentenceSteps(steps, 'kiyam', rLabel, ST.fatiha, TEXTS.fatihaParts);

      if (r === 1) {
        pushSentenceSteps(steps, 'kiyam', rLabel, ST.kevser, TEXTS.kevserParts);
      } else if (r === 2) {
        pushSentenceSteps(steps, 'kiyam', rLabel, ST.ihlas, TEXTS.ihlasParts);
      }

      steps.push({ pose: 'ruku', rekatLabel: rLabel, banner: ST.rukuTekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.rukuTekbirMeaning, audio: TEKBIR_GENEL, duration: 4400 });
      steps.push({ pose: 'ruku', rekatLabel: rLabel, banner: ST.ruku, arabic: TEXTS.ruku.arabic, trans: TEXTS.ruku.trans, meaning: TEXTS.ruku.meaning, audio: TEXTS.ruku.audio, duration: 7500 });
      steps.push({ pose: 'kavme', rekatLabel: rLabel, banner: ST.kavme, arabic: TEXTS.kavme.arabic, trans: TEXTS.kavme.trans, meaning: TEXTS.kavme.meaning, audio: TEXTS.kavme.audio, duration: 7000 });
      steps.push({ pose: 'secde', rekatLabel: rLabel, banner: ST.secde1Tekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.secde1TekbirMeaning, audio: TEKBIR_GENEL, duration: 4400 });
      steps.push({ pose: 'secde', rekatLabel: rLabel, banner: ST.secde1, arabic: TEXTS.secde.arabic, trans: TEXTS.secde.trans, meaning: TEXTS.secde.meaning, audio: TEXTS.secde.audio, duration: 7500 });
      steps.push({ pose: 'celse', rekatLabel: rLabel, banner: ST.celseTekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.celseTekbirMeaning, audio: TEKBIR_GENEL, duration: 4400 });
      steps.push({ pose: 'secde', rekatLabel: rLabel, banner: ST.secde2Tekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.secde2TekbirMeaning, audio: TEKBIR_GENEL, duration: 4400 });
      steps.push({ pose: 'secde', rekatLabel: rLabel, banner: ST.secde2, arabic: TEXTS.secde.arabic, trans: TEXTS.secde.trans, meaning: TEXTS.secde.meaning, audio: TEXTS.secde.audio, duration: 7500 });

      if (r === 2 && total > 2) {
        steps.push({ pose: 'oturus', rekatLabel: ST.rekat2End, banner: ST.firstSitTekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.sitTekbirMeaning, audio: TEKBIR_TAHIYYAT, duration: 3800 });
        pushSentenceSteps(steps, 'oturus', ST.rekat2End, ST.firstSitTahiyyat, TEXTS.tahiyyatParts);
      }

      if (r === total) {
        steps.push({ pose: 'oturus', rekatLabel: ST.lastSitLabel, banner: ST.lastSitTekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.sitTekbirMeaning, audio: TEKBIR_TAHIYYAT, duration: 3800 });
        pushSentenceSteps(steps, 'oturus', ST.lastSitLabel, ST.lastSitTahiyyat, TEXTS.tahiyyatParts);
        pushSentenceSteps(steps, 'oturus', ST.lastSitLabel, ST.salli, TEXTS.salliParts);
        pushSentenceSteps(steps, 'oturus', ST.lastSitLabel, ST.barik, TEXTS.barikParts);
        steps.push({ pose: 'selam_sag', rekatLabel: ST.finishLabel, banner: ST.selamSag, arabic: TEXTS.selamSag.arabic, trans: TEXTS.selamSag.trans, meaning: TEXTS.selamSag.meaning, audio: TEXTS.selamSag.audio, duration: TEXTS.selamSag.duration });
        steps.push({ pose: 'selam_sol', rekatLabel: ST.finishLabel, banner: ST.selamSol, arabic: TEXTS.selamSol.arabic, trans: TEXTS.selamSol.trans, meaning: TEXTS.selamSol.meaning, audio: TEXTS.selamSol.audio, duration: TEXTS.selamSol.duration });
      } else if (!(r === 2 && total > 2)) {
        steps.push({ pose: 'kiyam', rekatLabel: fmt(ST.standNextLabelTpl, { r: r + 1 }), banner: fmt(ST.standNextTekbirTpl, { r: r + 1 }), arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: fmt(ST.standNextMeaningTpl, { r: r + 1 }), audio: TEKBIR_GENEL, duration: 4400 });
      } else {
        steps.push({ pose: 'kiyam', rekatLabel: ST.stand3Label, banner: ST.stand3Tekbir, arabic: TEXTS.tekbir.arabic, trans: TEXTS.tekbir.trans, meaning: ST.stand3Meaning, audio: TEKBIR_GENEL, duration: 4400 });
      }
    }
    return steps;
  }

  const appState = {
    currentView: 'homeView',
    prevView: 'homeView',
    selectedVakit: null,
    selectedRekat: null,
    steps: [],
    stepIndex: 0,
    isPlaying: false,
    gender: 'e',
    fontScale: 1,
    speed: 1,
    audioMode: 'voice',
    showTrans: true,
    showMeaning: true,
    showArabic: false,
    darkMode: false,
    completedRekats: [],
    abdestChecked: [],
    sartTab: 'dis',
    sartlarMainTab: 'abdest',
    lastPrayer: null,
    drawerOpen: false
  };

  let autoPlayTimer = null;
  let timerAnimFrame = null;
  let stepStartTime = 0;
  let audioCtx = null;
  let activeAudio = null;
  let sharedAudioPlayer = null;
  let audioQueueToken = 0;
  const STORAGE_KEY = 'namaz_becerisi_state_v1';

  function getSharedAudioPlayer() {
    if (!sharedAudioPlayer) {
      sharedAudioPlayer = new Audio();
      sharedAudioPlayer.preload = 'auto';
    }
    return sharedAudioPlayer;
  }

  function playChime(pose) {
    if (appState.audioMode !== 'chime') return;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') {
        const res = audioCtx.resume();
        if (res && typeof res.catch === 'function') res.catch(function () {});
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const freqMap = { niyet: 440, tekbir: 523.25, kiyam: 493.88, ruku: 392.0, kavme: 440, secde: 349.23, celse: 370.0, oturus: 392.0, selam_sag: 587.33, selam_sol: 659.25 };
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqMap[pose] || 440, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.onended = function () {
        try { osc.disconnect(); gain.disconnect(); } catch (e) {}
      };
      osc.start(now);
      osc.stop(now + 0.45);
    } catch (err) {}
  }

  function stopSpeech() {
    audioQueueToken += 1;
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.ontimeupdate = null;
        activeAudio.pause();
        activeAudio.removeAttribute('src');
        activeAudio.load();
      } catch (err) {}
      activeAudio = null;
    }
    try {
      if ('speechSynthesis' in window && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (err) {}
  }

  function speakStep(step, onComplete) {
    stopSpeech();
    if (appState.audioMode !== 'voice') return false;

    if (step.audio && step.audio.length > 0) {
      const token = audioQueueToken;
      const files = step.audio.slice();
      let fileIdx = 0;

      function playNextFile() {
        if (token !== audioQueueToken || appState.audioMode !== 'voice') return;
        if (fileIdx >= files.length) {
          if (typeof onComplete === 'function') onComplete();
          return;
        }
        const src = encodeURI(files[fileIdx]);
        fileIdx += 1;

        try {
          const audio = getSharedAudioPlayer();
          audio.onended = null;
          audio.onerror = null;
          audio.ontimeupdate = null;
          try { audio.pause(); } catch (e) {}
          activeAudio = audio;
          audio.src = src;
          audio.playbackRate = appState.speed;

          audio.ontimeupdate = function () {
            if (token !== audioQueueToken || !appState.isPlaying) return;
            const timerFill = el('stepTimerFill');
            if (timerFill && audio.duration > 0) {
              const fileProgress = audio.currentTime / audio.duration;
              const overall = ((fileIdx - 1 + fileProgress) / files.length) * 100;
              timerFill.style.width = Math.min(100, overall) + '%';
            }
          };

          audio.onended = function () {
            if (token !== audioQueueToken) return;
            playNextFile();
          };

          audio.onerror = function () {
            if (token !== audioQueueToken) return;
            playNextFile();
          };

          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {
              if (token === audioQueueToken && typeof onComplete === 'function') {
                onComplete();
              }
            });
          }
        } catch (err) {
          playNextFile();
        }
      }

      playNextFile();
      return true;
    }

    try {
      if ('speechSynthesis' in window && window.speechSynthesis) {
        const textToSpeak = step.trans ? (step.banner + '. ' + step.trans) : step.banner;
        const utter = new SpeechSynthesisUtterance(textToSpeak);
        utter.lang = SPEECH_LANG;
        utter.rate = Math.min(1.5, Math.max(0.7, appState.speed));
        window.speechSynthesis.speak(utter);
      }
    } catch (err) {}
    return false;
  }

  function persistState() {
    try {
      const data = {
        gender: appState.gender,
        fontScale: appState.fontScale,
        speed: appState.speed,
        audioMode: appState.audioMode,
        showTrans: appState.showTrans,
        showMeaning: appState.showMeaning,
        showArabic: appState.showArabic,
        darkMode: appState.darkMode,
        completedRekats: appState.completedRekats,
        abdestChecked: appState.abdestChecked,
        lastPrayer: appState.lastPrayer
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {}
  }

  function restoreState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      if (saved.gender === 'e' || saved.gender === 'k') appState.gender = saved.gender;
      if (typeof saved.fontScale === 'number') {
        appState.fontScale = Math.abs(saved.fontScale - 1.15) < 0.01 ? 1.2 : saved.fontScale;
      }
      if (typeof saved.speed === 'number') appState.speed = saved.speed;
      if (typeof saved.audioMode === 'string') appState.audioMode = saved.audioMode;
      if (typeof saved.showTrans === 'boolean') appState.showTrans = saved.showTrans;
      if (typeof saved.showMeaning === 'boolean') appState.showMeaning = saved.showMeaning;
      if (typeof saved.showArabic === 'boolean') appState.showArabic = saved.showArabic;
      if (typeof saved.darkMode === 'boolean') appState.darkMode = saved.darkMode;
      if (Array.isArray(saved.completedRekats)) appState.completedRekats = saved.completedRekats;
      if (Array.isArray(saved.abdestChecked)) appState.abdestChecked = saved.abdestChecked;
      if (saved.lastPrayer && saved.lastPrayer.vakit && saved.lastPrayer.rekatId) {
        appState.lastPrayer = saved.lastPrayer;
      }
    } catch (err) {}
  }

  function applyTheme(isDark) {
    appState.darkMode = !!isDark;
    document.documentElement.classList.toggle('theme-dark', appState.darkMode);
    document.querySelectorAll('#themeRow .pill-btn').forEach(function (btn) {
      const dt = btn.getAttribute('data-theme');
      const isActive = (dt === 'dark') === appState.darkMode;
      btn.classList.toggle('active', isActive);
    });
  }

  function applyGender(gender) {
    appState.gender = gender === 'k' ? 'k' : 'e';
    document.documentElement.classList.toggle('theme-female', appState.gender === 'k');
    document.querySelectorAll('#genderRow .pill-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-gender') === appState.gender);
    });
    if (appState.currentView === 'abdestView' || appState.currentView === 'sartlarView') renderSartlarCombined();
  }

  function el(id) { return document.getElementById(id); }

  function applyFontScale(scale) {
    appState.fontScale = scale;
    document.documentElement.style.setProperty('--font-scale', String(scale));
    document.querySelectorAll('#fontScaleRow .pill-btn').forEach(function (btn) {
      const val = parseFloat(btn.getAttribute('data-scale') || '1');
      btn.classList.toggle('active', Math.abs(val - scale) < 0.01);
    });
    const cycleBtn = el('fontCycleBtn');
    if (cycleBtn) cycleBtn.textContent = scale < 1 ? 'A-' : (scale > 1 ? 'A+' : 'Aa');
  }

  function applyAudioMode(mode) {
    const UI = I18N.ui || {};
    appState.audioMode = mode;
    document.querySelectorAll('#audioModeRow .pill-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-audio') === mode);
    });
    const quickLabel = el('audioQuickLabel');
    const quickBtn = el('audioModeQuickBtn');
    if (quickLabel) quickLabel.textContent = mode === 'voice' ? UI.audioVoice : (mode === 'chime' ? UI.audioChime : UI.audioSilent);
    if (quickBtn) quickBtn.classList.toggle('is-on', mode !== 'silent');
    if (mode !== 'voice') stopSpeech();
  }

  function applySpeed(speed) {
    appState.speed = speed;
    const speedBtn = el('speedBtn');
    if (speedBtn) speedBtn.textContent = speed.toFixed(speed === 0.75 || speed === 1.25 ? 2 : 1) + 'x';
    document.querySelectorAll('#speedSettingRow .pill-btn').forEach(function (btn) {
      const val = parseFloat(btn.getAttribute('data-speed') || '1');
      btn.classList.toggle('active', Math.abs(val - speed) < 0.01);
    });
  }

  function applyLayerToggles() {
    const arabicBtn = el('toggleArabicBtn');
    const transBtn = el('toggleTransBtn');
    const meanBtn = el('toggleMeaningBtn');
    if (arabicBtn) arabicBtn.setAttribute('aria-checked', String(appState.showArabic));
    if (transBtn) transBtn.setAttribute('aria-checked', String(appState.showTrans));
    if (meanBtn) meanBtn.setAttribute('aria-checked', String(appState.showMeaning));

    const arabicLine = el('arabicLine');
    const transLine = el('transLine');
    const meanLine = el('meaningLine');
    if (arabicLine) arabicLine.classList.toggle('hidden', !appState.showArabic);
    if (transLine) transLine.classList.toggle('hidden', !appState.showTrans);
    if (meanLine) meanLine.classList.toggle('hidden', !appState.showMeaning);
  }

  function updateTopbar(eyebrow, title, showBack) {
    const eb = el('topbarEyebrow');
    const tt = el('topbarTitle');
    const bb = el('backBtn');
    const tv = el('topVakitlerBtn');
    const te = el('topEgitimciBtn');
    const ts = el('topSartlarBtn');
    const sb = el('settingsBtn');
    if (eb) eb.textContent = eyebrow;
    if (tt) tt.textContent = title;
    if (bb) bb.classList.toggle('hidden', !showBack);
    if (tv) tv.classList.toggle('is-active', appState.currentView === 'vakitlerView');
    if (te) te.classList.toggle('is-active', appState.currentView === 'egitimciView');
    if (ts) ts.classList.toggle('is-active', appState.currentView === 'sartlarView');
    if (sb) sb.classList.toggle('is-active', appState.currentView === 'settingsView');
  }

  function showView(viewId) {
    const TB = I18N.topbar || {};
    if (appState.currentView !== 'settingsView' && viewId === 'settingsView') {
      appState.prevView = appState.currentView;
    }
    if (appState.currentView === 'prayerView' && viewId !== 'prayerView') {
      pausePlayback();
    }
    appState.currentView = viewId;

    ['homeView', 'rekatView', 'prayerView', 'sartlarView', 'egitimciView', 'vakitlerView', 'namazKayitView', 'settingsView'].forEach(function (id) {
      const node = el(id);
      if (node) node.classList.toggle('hidden', id !== viewId);
    });

    const playerBar = el('playerBar');
    if (playerBar) playerBar.classList.toggle('hidden', viewId !== 'prayerView');

    const main = el('mainContent');
    if (main) main.scrollTop = 0;

    if (viewId === 'homeView') {
      updateTopbar(TB.homeEyebrow, TB.homeTitle, false);
      renderHomeState();
    } else if (viewId === 'rekatView' && appState.selectedVakit) {
      const v = VAKITLER[appState.selectedVakit];
      updateTopbar(fmt(TB.rekatEyebrowTpl, { sub: v.sub, name: v.name }), fmt(TB.rekatTitleTpl, { sub: v.sub, name: v.name }), true);
    } else if (viewId === 'prayerView' && appState.selectedVakit && appState.selectedRekat) {
      const v = VAKITLER[appState.selectedVakit];
      updateTopbar(fmt(TB.prayerEyebrowTpl, { sub: v.sub, name: v.name }), appState.selectedRekat.label, true);
      renderPrayerStep(false);
    } else if (viewId === 'sartlarView') {
      updateTopbar(TB.sartlarEyebrow, TB.sartlarTitle, true);
      renderSartlarCombined();
    } else if (viewId === 'egitimciView') {
      updateTopbar(TB.egitimciEyebrow, TB.egitimciTitle, true);
      const eduIn = el('eduCodeInput');
      if (eduIn && /^\d{10}$/.test(eduIn.value.trim())) {
        queryEducatorReport(true);
      }
    } else if (viewId === 'vakitlerView') {
      updateTopbar(TB.vakitlerEyebrow, TB.vakitlerTitle, true);
      initVakitlerView();
    } else if (viewId === 'namazKayitView') {
      updateTopbar(TB.kayitEyebrow, TB.kayitTitle, true);
      initNamazKayitView();
    } else if (viewId === 'settingsView') {
      updateTopbar(TB.settingsEyebrow, TB.settingsTitle, true);
    }
    persistNavState();
  }

  function renderSartlarCombined() {
    const tab = appState.sartlarMainTab || 'abdest';
    const tabAbdest = el('sartlarMainTabAbdest');
    const tabSartlar = el('sartlarMainTabSartlar');
    const tabBilgiler = el('sartlarMainTabBilgiler');

    const contentAbdest = el('sartlarAbdestContent');
    const contentNamaz = el('sartlarNamazContent');
    const contentBilgiler = el('sartlarBilgilerContent');

    if (tabAbdest) tabAbdest.classList.toggle('active', tab === 'abdest');
    if (tabSartlar) tabSartlar.classList.toggle('active', tab === 'sartlar');
    if (tabBilgiler) tabBilgiler.classList.toggle('active', tab === 'bilgiler');

    if (contentAbdest) contentAbdest.classList.toggle('hidden', tab !== 'abdest');
    if (contentNamaz) contentNamaz.classList.toggle('hidden', tab !== 'sartlar');
    if (contentBilgiler) contentBilgiler.classList.toggle('hidden', tab !== 'bilgiler');

    if (tab === 'abdest') {
      renderAbdest();
    } else if (tab === 'sartlar') {
      renderSartlar();
    }
    persistNavState();
  }

  function renderHomeState() {
    const UI = I18N.ui || {};
    const vakitKeys = Object.keys(VAKITLER);
    const totalRekatSections = vakitKeys.length;
    const doneCount = vakitKeys.filter(function (key) {
      return VAKITLER[key].rekats.every(function (r) {
        return appState.completedRekats.indexOf(key + ':' + r.id) !== -1;
      });
    }).length;
    const pill = el('homeProgressPill');
    if (pill) pill.textContent = fmt(UI.progressPillTpl, { done: doneCount, total: totalRekatSections });

    vakitKeys.forEach(function (key) {
      const v = VAKITLER[key];
      const card = document.querySelector('.vakit-card[data-vakit="' + key + '"]');
      if (!card) return;
      const allDone = v.rekats.every(function (r) {
        return appState.completedRekats.indexOf(key + ':' + r.id) !== -1;
      });
      card.classList.toggle('is-done', allDone);
    });

    const resumeBanner = el('resumeBanner');
    const resumeTitle = el('resumeTitle');
    if (resumeBanner && resumeTitle) {
      if (appState.lastPrayer && VAKITLER[appState.lastPrayer.vakit]) {
        const v = VAKITLER[appState.lastPrayer.vakit];
        const rk = v.rekats.find(function (item) { return item.id === appState.lastPrayer.rekatId; });
        if (rk) {
          resumeTitle.textContent = v.name + ' · ' + rk.label;
          resumeBanner.classList.remove('hidden');
        } else {
          resumeBanner.classList.add('hidden');
        }
      } else {
        resumeBanner.classList.add('hidden');
      }
    }
  }

  function openVakit(vakitKey) {
    const v = VAKITLER[vakitKey];
    if (!v || !v.rekats.length) return;
    startPrayer(vakitKey, v.rekats[0]);
  }

  function startPrayer(vakitKey, rekatObj) {
    appState.selectedVakit = vakitKey;
    appState.selectedRekat = rekatObj;
    appState.steps = buildPrayerSteps(vakitKey, rekatObj);
    appState.stepIndex = 0;
    appState.drawerOpen = false;
    appState.lastPrayer = { vakit: vakitKey, rekatId: rekatObj.id };
    persistState();

    const drawer = el('stepDrawer');
    if (drawer) drawer.classList.add('hidden');
    const drawerBtn = el('stepListToggleBtn');
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'false');

    renderStepDrawer();
    showView('prayerView');
    renderPrayerStep(false);
  }

  function renderStepDrawer() {
    const list = el('stepDrawerList');
    if (!list) return;
    list.innerHTML = '';
    appState.steps.forEach(function (st, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === appState.stepIndex ? 'step-jump-item is-current' : 'step-jump-item';
      btn.innerHTML = '<span>' + (idx + 1) + '. ' + escapeHtml(st.banner) + '</span><span style="color:var(--on-surface-variant);">' + escapeHtml(st.rekatLabel) + '</span>';
      btn.addEventListener('click', function () {
        appState.stepIndex = idx;
        toggleDrawer(false);
        renderPrayerStep(appState.isPlaying);
        if (appState.isPlaying) scheduleNextStep();
      });
      list.appendChild(btn);
    });
  }

  function toggleDrawer(force) {
    appState.drawerOpen = typeof force === 'boolean' ? force : !appState.drawerOpen;
    const drawer = el('stepDrawer');
    const btn = el('stepListToggleBtn');
    if (drawer) drawer.classList.toggle('hidden', !appState.drawerOpen);
    if (btn) btn.setAttribute('aria-expanded', String(appState.drawerOpen));
    if (appState.drawerOpen) renderStepDrawer();
    persistNavState();
  }

  function renderPrayerStep(triggerAudio) {
    const UI = I18N.ui || {};
    const steps = appState.steps;
    if (!steps.length) return;

    const idx = Math.max(0, Math.min(appState.stepIndex, steps.length - 1));
    appState.stepIndex = idx;
    persistNavState();
    const st = steps[idx];
    const isLast = idx === steps.length - 1;

    const vakitObj = VAKITLER[appState.selectedVakit];
    const ctxChip = el('prayerContextChip');
    if (ctxChip && vakitObj && appState.selectedRekat) {
      ctxChip.textContent = vakitObj.name + ' · ' + appState.selectedRekat.label;
    }

    const pct = Math.round(((idx + 1) / steps.length) * 100);
    const fill = el('progressFill');
    const bar = el('progressBar');
    if (fill) fill.style.width = pct + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(pct));

    const poseMeta = POSE_META[st.pose] || POSE_META.kiyam || { title: '', cue: '' };
    const poseWrap = el('poseSvgWrap');
    const poseTag = el('poseRekatTag');
    const poseTitle = el('poseTitle');
    const poseCue = el('poseCue');
    if (poseWrap) poseWrap.innerHTML = getPoseHtml(st.pose);
    if (poseTag) poseTag.textContent = st.rekatLabel;
    if (poseTitle) poseTitle.textContent = poseMeta.title;
    if (poseCue) poseCue.textContent = poseMeta.cue;

    const bannerEl = el('stepBanner');
    const arabicEl = el('arabicLine');
    const transEl = el('transLine');
    const meanEl = el('meaningLine');
    const metaEl = el('stepMeta');

    if (bannerEl) bannerEl.textContent = st.banner;
    if (arabicEl) {
      arabicEl.textContent = st.arabic || '';
      arabicEl.classList.toggle('hidden', !appState.showArabic || !st.arabic);
    }
    if (transEl) {
      transEl.textContent = st.trans || '';
      transEl.classList.toggle('hidden', !appState.showTrans || !st.trans);
    }
    if (meanEl) {
      meanEl.textContent = st.meaning || '';
      meanEl.classList.toggle('hidden', !appState.showMeaning || !st.meaning);
    }
    if (metaEl) metaEl.textContent = fmt(UI.stepMetaTpl, { idx: idx + 1, total: steps.length });

    const prevBtn = el('prevStepBtn');
    const nextBtn = el('nextStepBtn');
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = isLast;

    const completeCard = el('completeCard');
    if (completeCard) completeCard.classList.toggle('hidden', !isLast);

    if (isLast && appState.selectedVakit && appState.selectedRekat) {
      const doneKey = appState.selectedVakit + ':' + appState.selectedRekat.id;
      if (appState.completedRekats.indexOf(doneKey) === -1) {
        appState.completedRekats.push(doneKey);
        persistState();
      }
    }

    if (appState.drawerOpen) renderStepDrawer();

    const timerFill = el('stepTimerFill');
    if (timerFill) timerFill.style.width = '0%';

    if (triggerAudio) {
      playChime(st.pose);
      const hasMp3 = speakStep(st, function () {
        if (appState.isPlaying) advanceFromAudio();
      });
      if (appState.isPlaying && !hasMp3) {
        scheduleTimerForStep(st);
      }
    } else if (appState.isPlaying) {
      scheduleNextStep();
    }
  }

  function clearPlaybackTimers() {
    if (autoPlayTimer) { clearTimeout(autoPlayTimer); autoPlayTimer = null; }
    if (timerAnimFrame) { cancelAnimationFrame(timerAnimFrame); timerAnimFrame = null; }
  }

  function updatePlayButtonVisual() {
    const UI = I18N.ui || {};
    const svg = el('playIconSvg');
    const btn = el('playToggleBtn');
    if (!svg || !btn) return;
    if (appState.isPlaying) {
      btn.setAttribute('aria-label', UI.pauseAria || 'Pause');
      svg.innerHTML = '<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>';
    } else {
      btn.setAttribute('aria-label', UI.playAria || 'Play');
      svg.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
    }
  }

  function advanceFromAudio() {
    clearPlaybackTimers();
    if (!appState.isPlaying) return;
    if (appState.stepIndex >= appState.steps.length - 1) {
      pausePlayback();
      return;
    }
    autoPlayTimer = setTimeout(function () {
      if (!appState.isPlaying) return;
      if (appState.stepIndex < appState.steps.length - 1) {
        appState.stepIndex += 1;
        renderPrayerStep(true);
      } else {
        pausePlayback();
      }
    }, 350);
  }

  function scheduleTimerForStep(currentStep) {
    clearPlaybackTimers();
    if (!appState.isPlaying || !currentStep) return;
    if (appState.stepIndex >= appState.steps.length - 1) {
      pausePlayback();
      return;
    }
    const durationMs = Math.max(1500, Math.round((currentStep.duration || 6000) / appState.speed));
    stepStartTime = performance.now();
    const timerFill = el('stepTimerFill');

    function animateBar(now) {
      if (!appState.isPlaying) return;
      const elapsed = now - stepStartTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      if (timerFill) timerFill.style.width = pct + '%';
      if (elapsed < durationMs) timerAnimFrame = requestAnimationFrame(animateBar);
    }
    timerAnimFrame = requestAnimationFrame(animateBar);

    autoPlayTimer = setTimeout(function () {
      if (!appState.isPlaying) return;
      if (appState.stepIndex < appState.steps.length - 1) {
        appState.stepIndex += 1;
        renderPrayerStep(true);
      } else {
        pausePlayback();
      }
    }, durationMs);
  }

  function scheduleNextStep() {
    clearPlaybackTimers();
    if (!appState.isPlaying) return;
    const currentStep = appState.steps[appState.stepIndex];
    if (!currentStep) {
      pausePlayback();
      return;
    }
    const hasMp3 = appState.audioMode === 'voice' && currentStep.audio && currentStep.audio.length > 0;
    if (!hasMp3) {
      scheduleTimerForStep(currentStep);
    }
  }

  function startPlayback() {
    if (!appState.steps.length) return;
    if (appState.stepIndex >= appState.steps.length - 1) {
      appState.stepIndex = 0;
      renderPrayerStep(false);
    }
    appState.isPlaying = true;
    updatePlayButtonVisual();
    const st = appState.steps[appState.stepIndex];
    playChime(st.pose);
    const hasMp3 = speakStep(st, function () {
      if (appState.isPlaying) advanceFromAudio();
    });
    if (!hasMp3) {
      scheduleTimerForStep(st);
    }
  }

  function pausePlayback() {
    appState.isPlaying = false;
    clearPlaybackTimers();
    stopSpeech();
    const timerFill = el('stepTimerFill');
    if (timerFill) timerFill.style.width = '0%';
    updatePlayButtonVisual();
  }

  window.pausePlayback = pausePlayback;

  function renderAbdest() {
    const UI = I18N.ui || {};
    const list = el('abdestStepsList');
    const headerPill = el('abdestGenderPill');
    if (!list) return;

    const isErkek = appState.gender === 'e';
    if (headerPill) {
      headerPill.className = isErkek ? 'gender-pill pill-e' : 'gender-pill pill-k';
      headerPill.textContent = isErkek ? UI.genderMalePill : UI.genderFemalePill;
    }

    const stepsData = isErkek ? ABDEST_STEPS_E : ABDEST_STEPS_K;
    const sheetClass = isErkek ? 'sheet-e' : 'sheet-k';

    list.className = 'abdest-steps-list ' + sheetClass;
    list.innerHTML = '';

    stepsData.forEach(function (item, idx) {
      const card = document.createElement('div');
      card.className = 'abdest-step-card';
      const badgeClass = item.farz ? 'badge-farz' : 'badge-sunnet';
      card.innerHTML =
        '<div class="abdest-step-img-wrap">' +
          '<img src="' + item.img + '" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="abdest-step-num">' + (idx + 1) + '</div>' +
        '<div class="abdest-step-body">' +
          '<div class="abdest-step-title-row">' +
            '<span class="abdest-step-title">' + escapeHtml(item.title) + '</span>' +
            '<span class="' + badgeClass + '">[' + escapeHtml(item.badge) + ']</span>' +
          '</div>' +
          '<p class="abdest-step-desc">' + escapeHtml(item.desc) + '</p>' +
        '</div>';
      list.appendChild(card);
    });
  }

  function renderSartlar() {
    const UI = I18N.ui || {};
    const S = I18N.sartlar || {};
    const list = el('sartlarList');
    const headerPill = el('sartlarGenderPill');
    if (!list) return;

    const isErkek = appState.gender === 'e';
    if (headerPill) {
      headerPill.className = isErkek ? 'gender-pill pill-e' : 'gender-pill pill-k';
      headerPill.textContent = isErkek ? UI.genderMalePill : UI.genderFemalePill;
    }

    const data = isErkek ? SARTLAR_DATA_E : SARTLAR_DATA_K;
    const sheetClass = isErkek ? 'sheet-e' : 'sheet-k';

    list.className = 'abdest-steps-list ' + sheetClass;
    list.innerHTML = '';

    const sec1 = document.createElement('div');
    sec1.className = 'section-bar-title';
    sec1.textContent = S.disTitle || '';
    list.appendChild(sec1);

    data.dis.forEach(function (item, idx) {
      const card = document.createElement('div');
      card.className = 'abdest-step-card';
      card.innerHTML =
        '<div class="abdest-step-img-wrap">' +
          '<img src="' + item.img + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
        '</div>' +
        '<div class="abdest-step-num">' + (idx + 1) + '</div>' +
        '<div class="abdest-step-body">' +
          '<div class="abdest-step-title-row">' +
            '<span class="abdest-step-title">' + escapeHtml(item.name) + '</span>' +
          '</div>' +
          '<p class="abdest-step-desc">' + escapeHtml(item.desc) + '</p>' +
        '</div>';
      list.appendChild(card);
    });

    const sec2 = document.createElement('div');
    sec2.className = 'section-bar-title';
    sec2.style.marginTop = 'var(--space-md)';
    sec2.textContent = S.icTitle || '';
    list.appendChild(sec2);

    data.ic.forEach(function (item, idx) {
      const card = document.createElement('div');
      card.className = 'abdest-step-card';
      card.innerHTML =
        '<div class="abdest-step-img-wrap">' +
          '<img src="' + item.img + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
        '</div>' +
        '<div class="abdest-step-num">' + (idx + 1) + '</div>' +
        '<div class="abdest-step-body">' +
          '<div class="abdest-step-title-row">' +
            '<span class="abdest-step-title">' + escapeHtml(item.name) + '</span>' +
          '</div>' +
          '<p class="abdest-step-desc">' + escapeHtml(item.desc) + '</p>' +
        '</div>';
      list.appendChild(card);
    });
  }

  function handleBackNavigation() {
    if (appState.currentView === 'settingsView') {
      showView(appState.prevView || 'homeView');
      return true;
    } else if (appState.currentView === 'namazKayitView') {
      if (appState.selectedVakit && appState.selectedRekat) showView('prayerView');
      else showView('homeView');
      return true;
    } else if (appState.currentView === 'prayerView') {
      if (appState.drawerOpen) {
        toggleDrawer(false);
        return true;
      }
      showView('homeView');
      return true;
    } else if (appState.currentView !== 'homeView') {
      showView('homeView');
      return true;
    }
    return false;
  }

  window.onAndroidBackPressed = handleBackNavigation;

  function bindEvents() {
    const UI = I18N.ui || {};
    const backBtn = el('backBtn');
    if (backBtn) backBtn.addEventListener('click', handleBackNavigation);

    const settingsBtn = el('settingsBtn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', function () {
        if (appState.currentView === 'settingsView') showView(appState.prevView || 'homeView');
        else showView('settingsView');
      });
    }

    document.querySelectorAll('.vakit-card[data-vakit]').forEach(function (card) {
      card.addEventListener('click', function () {
        const vk = card.getAttribute('data-vakit');
        if (vk) openVakit(vk);
      });
    });

    const resumeBtn = el('resumeBanner');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', function () {
        if (!appState.lastPrayer) return;
        const v = VAKITLER[appState.lastPrayer.vakit];
        if (!v) return;
        const rk = v.rekats.find(function (item) { return item.id === appState.lastPrayer.rekatId; });
        if (rk) startPrayer(appState.lastPrayer.vakit, rk);
      });
    }

    const topVakitlerBtn = el('topVakitlerBtn');
    if (topVakitlerBtn) topVakitlerBtn.addEventListener('click', function () { showView('vakitlerView'); });

    const topEgitimciBtn = el('topEgitimciBtn');
    if (topEgitimciBtn) topEgitimciBtn.addEventListener('click', function () { showView('egitimciView'); });

    const countrySel = el('vakitCountrySelect');
    const provinceSel = el('vakitProvinceSelect');
    const districtSel = el('vakitDistrictSelect');
    const methodSel = el('vakitMethodSelect');
    const vakitSearchInput = el('vakitSearchInput');
    const vakitSearchOnlineBtn = el('vakitSearchOnlineBtn');
    if (countrySel) {
      countrySel.addEventListener('change', function () {
        onCountryChanged(countrySel.value);
      });
    }
    if (provinceSel) {
      provinceSel.addEventListener('change', function () {
        onProvinceChanged(countrySel.value, provinceSel.value);
      });
    }
    if (districtSel) {
      districtSel.addEventListener('change', function () {
        saveAndRenderVakitler(countrySel.value, provinceSel.value, districtSel.value);
      });
    }
    if (methodSel) {
      methodSel.addEventListener('change', function () {
        onCalcMethodChanged(methodSel.value);
      });
    }
    if (vakitSearchInput) {
      vakitSearchInput.addEventListener('input', function () {
        runOfflineLocationSearch(vakitSearchInput.value);
      });
      vakitSearchInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          runOnlineLocationSearch();
        }
      });
    }
    if (vakitSearchOnlineBtn) {
      vakitSearchOnlineBtn.addEventListener('click', runOnlineLocationSearch);
    }

    const abdestTabE = el('abdestTabE');
    if (abdestTabE) {
      abdestTabE.addEventListener('click', function () {
        appState.abdestTab = 'e';
        renderAbdest();
      });
    }
    const abdestTabK = el('abdestTabK');
    if (abdestTabK) {
      abdestTabK.addEventListener('click', function () {
        appState.abdestTab = 'k';
        renderAbdest();
      });
    }

    const topSartlarBtn = el('topSartlarBtn');
    if (topSartlarBtn) {
      topSartlarBtn.addEventListener('click', function () {
        appState.sartlarMainTab = 'abdest';
        showView('sartlarView');
      });
    }

    const sartlarMainTabAbdest = el('sartlarMainTabAbdest');
    if (sartlarMainTabAbdest) {
      sartlarMainTabAbdest.addEventListener('click', function () {
        appState.sartlarMainTab = 'abdest';
        renderSartlarCombined();
      });
    }

    const sartlarMainTabSartlar = el('sartlarMainTabSartlar');
    if (sartlarMainTabSartlar) {
      sartlarMainTabSartlar.addEventListener('click', function () {
        appState.sartlarMainTab = 'sartlar';
        renderSartlarCombined();
      });
    }

    const sartlarMainTabBilgiler = el('sartlarMainTabBilgiler');
    if (sartlarMainTabBilgiler) {
      sartlarMainTabBilgiler.addEventListener('click', function () {
        appState.sartlarMainTab = 'bilgiler';
        renderSartlarCombined();
      });
    }

    const sartlarTabE = el('sartlarTabE');
    if (sartlarTabE) {
      sartlarTabE.addEventListener('click', function () {
        appState.sartlarTab = 'e';
        renderSartlar();
      });
    }
    const sartlarTabK = el('sartlarTabK');
    if (sartlarTabK) {
      sartlarTabK.addEventListener('click', function () {
        appState.sartlarTab = 'k';
        renderSartlar();
      });
    }

    const resetAbdestBtn = el('resetAbdestBtn');
    if (resetAbdestBtn) {
      resetAbdestBtn.addEventListener('click', function () {
        appState.abdestChecked = [];
        persistState();
        renderAbdest();
      });
    }

    const tabDis = el('tabDis');
    const tabIc = el('tabIc');
    if (tabDis) tabDis.addEventListener('click', function () { appState.sartTab = 'dis'; renderSartlar(); });
    if (tabIc) tabIc.addEventListener('click', function () { appState.sartTab = 'ic'; renderSartlar(); });

    const playToggleBtn = el('playToggleBtn');
    if (playToggleBtn) {
      playToggleBtn.addEventListener('click', function () {
        if (appState.isPlaying) pausePlayback();
        else startPlayback();
      });
    }

    const prevStepBtn = el('prevStepBtn');
    if (prevStepBtn) {
      prevStepBtn.addEventListener('click', function () {
        if (appState.stepIndex > 0) {
          clearPlaybackTimers();
          appState.stepIndex -= 1;
          renderPrayerStep(appState.isPlaying);
        }
      });
    }

    const nextStepBtn = el('nextStepBtn');
    if (nextStepBtn) {
      nextStepBtn.addEventListener('click', function () {
        if (appState.stepIndex < appState.steps.length - 1) {
          clearPlaybackTimers();
          appState.stepIndex += 1;
          renderPrayerStep(appState.isPlaying);
        }
      });
    }

    const speedBtn = el('speedBtn');
    if (speedBtn) {
      const speedOrder = [0.75, 1, 1.25, 1.5];
      speedBtn.addEventListener('click', function () {
        const idx = speedOrder.findIndex(function (s) { return Math.abs(s - appState.speed) < 0.01; });
        const nextSpeed = speedOrder[(idx + 1) % speedOrder.length];
        applySpeed(nextSpeed);
        if (activeAudio) activeAudio.playbackRate = nextSpeed;
        persistState();
        if (appState.isPlaying) scheduleNextStep();
      });
    }

    const fontCycleBtn = el('fontCycleBtn');
    if (fontCycleBtn) {
      const scales = [0.9, 1, 1.2];
      fontCycleBtn.addEventListener('click', function () {
        const idx = scales.findIndex(function (s) { return Math.abs(s - appState.fontScale) < 0.01; });
        const nextScale = scales[(idx + 1) % scales.length];
        applyFontScale(nextScale);
        persistState();
      });
    }

    const stepListToggleBtn = el('stepListToggleBtn');
    if (stepListToggleBtn) stepListToggleBtn.addEventListener('click', function () { toggleDrawer(); });

    const closeDrawerBtn = el('closeDrawerBtn');
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', function () { toggleDrawer(false); });

    const restartPrayerBtn = el('restartPrayerBtn');
    if (restartPrayerBtn) {
      restartPrayerBtn.addEventListener('click', function () {
        clearPlaybackTimers();
        stopSpeech();
        appState.stepIndex = 0;
        renderPrayerStep(false);
      });
    }

    const backToRekatBtn = el('backToRekatBtn');
    if (backToRekatBtn) backToRekatBtn.addEventListener('click', function () { showView('homeView'); });

    const openNamazKayitBtn = el('openNamazKayitBtn');
    if (openNamazKayitBtn) {
      openNamazKayitBtn.addEventListener('click', function () {
        showView('namazKayitView');
      });
    }

    const kayitUserDeleteBtn = el('kayitUserDeleteBtn');
    if (kayitUserDeleteBtn) {
      kayitUserDeleteBtn.addEventListener('click', function () {
        requestDeleteActiveKayitUser();
      });
    }

    const kayitUserDeleteCancelBtn = el('kayitUserDeleteCancelBtn');
    if (kayitUserDeleteCancelBtn) {
      kayitUserDeleteCancelBtn.addEventListener('click', function () {
        hideKayitUserDeleteConfirm();
      });
    }

    const kayitUserDeleteConfirmBtn = el('kayitUserDeleteConfirmBtn');
    if (kayitUserDeleteConfirmBtn) {
      kayitUserDeleteConfirmBtn.addEventListener('click', function () {
        executeDeleteActiveKayitUser();
      });
    }

    const kayitDeleteBtn = el('kayitDeleteBtn');
    if (kayitDeleteBtn) {
      kayitDeleteBtn.addEventListener('click', function () {
        requestDeleteSelectedKayitRecord();
      });
    }

    const kayitDeleteCancelBtn = el('kayitDeleteCancelBtn');
    if (kayitDeleteCancelBtn) {
      kayitDeleteCancelBtn.addEventListener('click', function () {
        hideKayitDeleteConfirm();
      });
    }

    const kayitDeleteConfirmBtn = el('kayitDeleteConfirmBtn');
    if (kayitDeleteConfirmBtn) {
      kayitDeleteConfirmBtn.addEventListener('click', function () {
        executeDeleteSelectedKayitRecord();
      });
    }

    const kayitCodeSelect = el('kayitCodeSelect');
    if (kayitCodeSelect) {
      kayitCodeSelect.addEventListener('change', function () {
        const val = kayitCodeSelect.value.trim();
        const statusEl = el('kayitSaveStatus');
        if (statusEl) statusEl.textContent = '';
        clearKayitRecordFeedback();
        hideKayitUserDeleteConfirm();
        hideKayitDeleteConfirm();
        kayitState.selectedKey = '';
        kayitState.pageIndex = 0;
        if (/^\d{10}$/.test(val)) {
          const selOpt = kayitCodeSelect.options[kayitCodeSelect.selectedIndex];
          kayitState.activeUserCode = val;
          kayitState.activeUserLabel = selOpt ? selOpt.textContent : val;
          updateKayitUserDeleteButtonState();
          loadKayitProfileAndRecords(true);
        } else {
          kayitState.activeUserCode = '';
          kayitState.activeUserLabel = '';
          updateKayitUserDeleteButtonState();
          const card = el('kayitReportCard');
          const errEl = el('kayitSaveError');
          kayitState.report = null;
          if (card) card.classList.add('hidden');
          if (errEl) errEl.textContent = '';
          refreshKayitEligibility();
        }
      });
    }

    const kayitSaveBtn = el('kayitSaveBtn');
    if (kayitSaveBtn) {
      kayitSaveBtn.addEventListener('click', function () {
        submitPrayerRecord();
      });
    }

    const regCreateBtn = el('regCreateBtn');
    if (regCreateBtn) {
      regCreateBtn.addEventListener('click', function () {
        createNewPersonalProfile();
      });
    }

    const regCopyCodeBtn = el('regCopyCodeBtn');
    if (regCopyCodeBtn) {
      regCopyCodeBtn.addEventListener('click', function () {
        const codeEl = el('regGeneratedCode');
        const codeVal = codeEl ? codeEl.textContent.trim() : '';
        if (!codeVal) return;
        const markCopied = function () {
          regCopyCodeBtn.textContent = UI.copiedBtn;
          setTimeout(function () { regCopyCodeBtn.textContent = UI.copyBtn; }, 1800);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(codeVal).then(markCopied).catch(function () {});
        } else {
          try {
            const ta = document.createElement('textarea');
            ta.value = codeVal;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            markCopied();
          } catch (e) {}
        }
      });
    }

    const eduSearchBtn = el('eduSearchBtn');
    if (eduSearchBtn) {
      eduSearchBtn.addEventListener('click', function () {
        queryEducatorReport(false);
      });
    }

    const eduCodeInput = el('eduCodeInput');
    if (eduCodeInput) {
      eduCodeInput.addEventListener('input', function () {
        const digits = eduCodeInput.value.replace(/\D/g, '').slice(0, 10);
        if (eduCodeInput.value !== digits) eduCodeInput.value = digits;
        if (digits.length === 10) queryEducatorReport(true);
      });
    }

    const eduPdfBtn = el('eduPdfBtn');
    if (eduPdfBtn) {
      eduPdfBtn.addEventListener('click', function () {
        exportEducatorPdf();
      });
    }

    renderLanguageSelector();

    document.querySelectorAll('#themeRow .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const dt = btn.getAttribute('data-theme') === 'dark';
        applyTheme(dt);
        persistState();
      });
    });

    document.querySelectorAll('#genderRow .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyGender(btn.getAttribute('data-gender') || 'e');
        persistState();
      });
    });

    document.querySelectorAll('#fontScaleRow .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFontScale(parseFloat(btn.getAttribute('data-scale') || '1'));
        persistState();
      });
    });

    document.querySelectorAll('#audioModeRow .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyAudioMode(btn.getAttribute('data-audio') || 'voice');
        persistState();
      });
    });

    document.querySelectorAll('#speedSettingRow .pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applySpeed(parseFloat(btn.getAttribute('data-speed') || '1'));
        if (activeAudio) activeAudio.playbackRate = appState.speed;
        persistState();
      });
    });

    const toggleArabicBtn = el('toggleArabicBtn');
    if (toggleArabicBtn) {
      toggleArabicBtn.addEventListener('click', function () {
        appState.showArabic = !appState.showArabic;
        applyLayerToggles();
        persistState();
      });
    }

    const toggleTransBtn = el('toggleTransBtn');
    if (toggleTransBtn) {
      toggleTransBtn.addEventListener('click', function () {
        appState.showTrans = !appState.showTrans;
        applyLayerToggles();
        persistState();
      });
    }

    const toggleMeaningBtn = el('toggleMeaningBtn');
    if (toggleMeaningBtn) {
      toggleMeaningBtn.addEventListener('click', function () {
        appState.showMeaning = !appState.showMeaning;
        applyLayerToggles();
        persistState();
      });
    }

    const resetProgressBtn = el('resetProgressBtn');
    if (resetProgressBtn) {
      resetProgressBtn.addEventListener('click', function () {
        const statusEl = el('resetStatus');
        if (resetProgressBtn.dataset.armed !== 'true') {
          resetProgressBtn.dataset.armed = 'true';
          resetProgressBtn.classList.add('is-armed');
          resetProgressBtn.textContent = UI.resetConfirmBtn;
          if (statusEl) statusEl.textContent = '';
          return;
        }
        resetProgressBtn.dataset.armed = 'false';
        resetProgressBtn.classList.remove('is-armed');
        resetProgressBtn.textContent = UI.resetBtn;
        appState.completedRekats = [];
        appState.abdestChecked = [];
        appState.lastPrayer = null;
        persistState();
        renderHomeState();
        if (statusEl) statusEl.textContent = UI.resetDone;
      });
    }
  }

  function renderLanguageSelector() {
    const langRow = el('langRow');
    if (!langRow) return;
    langRow.innerHTML = '';
    const select = document.createElement('select');
    select.id = 'langSelect';
    select.className = 'form-select';
    select.setAttribute('aria-label', I18N.langSelectAria || 'Language');
    const localizedMap = LOCALIZED_LANG_LABELS[CURRENT_LANG] || {};
    SUPPORTED_LANGUAGES.forEach(function (lang) {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = localizedMap[lang.code] || lang.label;
      if (lang.code === CURRENT_LANG) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      switchLanguageByCode(select.value);
    });
    langRow.appendChild(select);
  }

  function resolveLanguageTargetFile(langCode) {
    const entry = SUPPORTED_LANGUAGES.find(function (l) { return l.code === langCode; });
    if (!entry) return null;
    return entry.file;
  }

  const PREFERRED_LANG_KEY = 'namaz_preferred_lang';
  const NAV_STATE_KEY = 'namaz_nav_state';
  let navStateReady = false;

  function savePreferredLanguageLocal(langCode) {
    const code = String(langCode || '').trim().toLowerCase();
    if (!code) return;
    try {
      localStorage.setItem(PREFERRED_LANG_KEY, code);
    } catch (e) {}
  }

  function buildCurrentNavState() {
    const eduCodeVal = el('eduCodeInput') ? el('eduCodeInput').value.trim() : '';
    return {
      view: appState.currentView || 'homeView',
      prevView: appState.prevView || 'homeView',
      vakit: appState.selectedVakit || '',
      rekat: appState.selectedRekat ? appState.selectedRekat.id : '',
      step: appState.stepIndex || 0,
      drawerOpen: appState.drawerOpen ? '1' : '0',
      abdestTab: appState.abdestTab || 'e',
      sartlarTab: appState.sartlarTab || 'e',
      sartTab: appState.sartTab || 'dis',
      sartlarMainTab: appState.sartlarMainTab || 'abdest',
      kayitVakit: el('kayitVakitSelect') ? el('kayitVakitSelect').value : '',
      kayitTime: el('kayitTimeInput') ? el('kayitTimeInput').value : '',
      regFullName: el('regFullNameInput') ? el('regFullNameInput').value : '',
      regBirthDay: el('regBirthDay') ? el('regBirthDay').value : '',
      regBirthMonth: el('regBirthMonth') ? el('regBirthMonth').value : '',
      regBirthYear: el('regBirthYear') ? el('regBirthYear').value : '',
      eduCode: eduCodeVal,
      eduTab: (typeof eduState !== 'undefined' && eduState.activeTab) ? eduState.activeTab : 'all',
      eduPage: (typeof eduState !== 'undefined' && typeof eduState.pageIndex === 'number') ? eduState.pageIndex : 0,
      vakitSearch: el('vakitSearchInput') ? el('vakitSearchInput').value : '',
      ts: Date.now()
    };
  }

  function persistNavState(force) {
    if (!navStateReady && !force) return null;
    const navState = buildCurrentNavState();
    try {
      sessionStorage.setItem(NAV_STATE_KEY, JSON.stringify(navState));
    } catch (e) {}
    return navState;
  }

  function switchLanguageByCode(langCode) {
    const entry = SUPPORTED_LANGUAGES.find(function (l) { return l.code === langCode; });
    if (!entry || entry.code === CURRENT_LANG) return;
    const targetFile = resolveLanguageTargetFile(entry.code);
    if (!targetFile) return;

    savePreferredLanguageLocal(entry.code);
    if (window.NamazAndroid && typeof window.NamazAndroid.setPreferredLanguage === 'function') {
      try {
        window.NamazAndroid.setPreferredLanguage(entry.code);
      } catch (e) {}
    }

    const navState = persistNavState(true);
    const params = new URLSearchParams();
    Object.keys(navState).forEach(function (k) {
      const val = navState[k];
      if (val !== '' && val !== null && val !== undefined) {
        params.set(k, String(val));
      }
    });
    const queryStr = params.toString();
    window.location.href = targetFile + (queryStr ? '?' + queryStr : '');
  }

  function restoreNavState() {
    let sessionNav = null;
    try {
      const raw = sessionStorage.getItem(NAV_STATE_KEY);
      if (raw) sessionNav = JSON.parse(raw);
    } catch (e) {}

    let urlNav = null;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has('view')) {
        urlNav = {
          view: urlParams.get('view'),
          prevView: urlParams.get('prevView') || 'homeView',
          vakit: urlParams.get('vakit') || '',
          rekat: urlParams.get('rekat') || '',
          step: parseInt(urlParams.get('step') || '0', 10),
          drawerOpen: urlParams.get('drawerOpen') || '0',
          abdestTab: urlParams.get('abdestTab') || 'e',
          sartlarTab: urlParams.get('sartlarTab') || 'e',
          sartTab: urlParams.get('sartTab') || 'dis',
          sartlarMainTab: urlParams.get('sartlarMainTab') || 'abdest',
          kayitVakit: urlParams.get('kayitVakit') || '',
          kayitTime: urlParams.get('kayitTime') || '',
          regFullName: urlParams.get('regFullName') || '',
          regBirthDay: urlParams.get('regBirthDay') || '',
          regBirthMonth: urlParams.get('regBirthMonth') || '',
          regBirthYear: urlParams.get('regBirthYear') || '',
          eduCode: urlParams.get('eduCode') || '',
          eduTab: urlParams.get('eduTab') || 'all',
          eduPage: parseInt(urlParams.get('eduPage') || '0', 10),
          vakitSearch: urlParams.get('vakitSearch') || '',
          ts: parseInt(urlParams.get('ts') || '0', 10)
        };
      }
    } catch (e) {}

    let nav = null;
    if (urlNav && (!sessionNav || (urlNav.ts || 0) >= (sessionNav.ts || 0))) {
      nav = urlNav;
    } else {
      nav = sessionNav || urlNav;
    }

    if (urlNav) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + (window.location.hash || ''));
        }
      } catch (e) {}
    }

    if (!nav || !nav.view) return false;

    if (nav.regFullName && el('regFullNameInput')) el('regFullNameInput').value = nav.regFullName;
    if (nav.regBirthDay && el('regBirthDay')) el('regBirthDay').value = nav.regBirthDay;
    if (nav.regBirthMonth && el('regBirthMonth')) el('regBirthMonth').value = nav.regBirthMonth;
    if (nav.regBirthYear && el('regBirthYear')) el('regBirthYear').value = nav.regBirthYear;
    if (nav.eduCode && el('eduCodeInput')) el('eduCodeInput').value = nav.eduCode;
    if (nav.vakitSearch && el('vakitSearchInput')) el('vakitSearchInput').value = nav.vakitSearch;

    if (nav.abdestTab === 'e' || nav.abdestTab === 'k') appState.abdestTab = nav.abdestTab;
    if (nav.sartlarMainTab === 'abdest' || nav.sartlarMainTab === 'sartlar' || nav.sartlarMainTab === 'bilgiler') {
      appState.sartlarMainTab = nav.sartlarMainTab;
    }
    if (nav.sartlarTab === 'e' || nav.sartlarTab === 'k') appState.sartlarTab = nav.sartlarTab;
    if (nav.sartTab === 'dis' || nav.sartTab === 'ic') appState.sartTab = nav.sartTab;

    const rekatId = nav.rekat || nav.rekatId;
    if (nav.vakit && VAKITLER[nav.vakit]) {
      appState.selectedVakit = nav.vakit;
      if (rekatId) {
        const rk = VAKITLER[nav.vakit].rekats.find(function (r) { return r.id === rekatId; });
        if (rk) {
          appState.selectedRekat = rk;
          appState.steps = buildPrayerSteps(nav.vakit, rk);
          appState.stepIndex = (typeof nav.step === 'number' && !isNaN(nav.step) && nav.step >= 0 && nav.step < appState.steps.length)
            ? nav.step
            : 0;
          appState.drawerOpen = false;
          renderStepDrawer();
        }
      }
    }

    if (nav.view === 'prayerView' && appState.selectedVakit && appState.selectedRekat) {
      showView('prayerView');
      renderPrayerStep(false);
      if (nav.drawerOpen === '1') toggleDrawer(true);
      return true;
    } else if (nav.view === 'abdestView') {
      showView('abdestView');
      return true;
    } else if (nav.view === 'sartlarView') {
      showView('sartlarView');
      renderSartlarCombined();
      return true;
    } else if (nav.view === 'egitimciView') {
      showView('egitimciView');
      if (typeof eduState !== 'undefined' && eduState.report) {
        eduState.activeTab = nav.eduTab || 'all';
        eduState.pageIndex = (typeof nav.eduPage === 'number' && !isNaN(nav.eduPage) && nav.eduPage >= 0) ? nav.eduPage : 0;
        renderEducatorReport();
      }
      return true;
    } else if (nav.view === 'vakitlerView') {
      showView('vakitlerView');
      if (nav.vakitSearch) runOfflineLocationSearch(nav.vakitSearch);
      return true;
    } else if (nav.view === 'namazKayitView') {
      showView('namazKayitView');
      if (nav.kayitVakit && el('kayitVakitSelect')) {
        const opt = Array.from(el('kayitVakitSelect').options).find(function (o) { return o.value === nav.kayitVakit && !o.disabled; });
        if (opt) el('kayitVakitSelect').value = nav.kayitVakit;
      }
      if (nav.kayitTime && el('kayitTimeInput')) el('kayitTimeInput').value = nav.kayitTime;
      return true;
    } else if (nav.view === 'settingsView') {
      appState.prevView = (nav.prevView && nav.prevView !== 'settingsView') ? nav.prevView : 'homeView';
      showView('settingsView');
      appState.prevView = (nav.prevView && nav.prevView !== 'settingsView') ? nav.prevView : 'homeView';
      return true;
    } else if (nav.view === 'rekatView' && appState.selectedVakit) {
      showView('rekatView');
      return true;
    } else if (nav.view === 'homeView') {
      showView('homeView');
      return true;
    }
    return false;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTimeH23(date, tzId) {
    let hm = new Intl.DateTimeFormat('en-GB', {
      timeZone: tzId,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(date);
    if (hm.indexOf('24:') === 0) hm = '00:' + hm.slice(3);
    return hm;
  }

  let cachedCatalog = null;

  function getLocationsCatalog() {
    if (cachedCatalog) return cachedCatalog;
    if (window.NamazAndroid && typeof window.NamazAndroid.getLocationsCatalogJson === 'function') {
      try {
        cachedCatalog = JSON.parse(window.NamazAndroid.getLocationsCatalogJson());
      } catch (e) {}
    }
    return cachedCatalog || { countries: [] };
  }

  function populateSelect(selectEl, items, selectedVal) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    items.forEach(function (item) {
      const opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      if (item.value === selectedVal) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  let regionNames = null;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      regionNames = new Intl.DisplayNames([LOCALE], { type: 'region' });
    }
  } catch (e) {}

  function getCountryLabel(code, fallbackEn, fallbackTr) {
    if (regionNames && code && /^[A-Z]{2}$/i.test(code)) {
      try {
        const localized = regionNames.of(code.toUpperCase());
        if (localized) return localized;
      } catch (e) {}
    }
    return fallbackEn || fallbackTr || code || '';
  }

  function getSortedCountries(countries) {
    return countries.slice().sort(function (a, b) {
      if (a.code === 'TR') return -1;
      if (b.code === 'TR') return 1;
      if (a.code === 'CY') return -1;
      if (b.code === 'CY') return 1;
      const la = getCountryLabel(a.code, a.nameEn, a.nameTr);
      const lb = getCountryLabel(b.code, b.nameEn, b.nameTr);
      return la.localeCompare(lb, LOCALE);
    });
  }

  const METHOD_SHORT = I18N.methodShort || {};
  const METHOD_FULL = I18N.methodFull || {};
  const DEFAULT_METHOD_IDS = ['DIYANET', 'MWL', 'ISNA', 'UMM_AL_QURA', 'EGYPTIAN', 'KARACHI', 'SINGAPORE', 'DUBAI', 'KUWAIT', 'QATAR', 'TEHRAN'];

  function initMethodSelector() {
    const methodSel = el('vakitMethodSelect');
    if (!methodSel) return;
    let mode = 'AUTO';
    let methods = DEFAULT_METHOD_IDS.map(function (id) { return { id: id }; });
    if (window.NamazAndroid && typeof window.NamazAndroid.getCalcMethodsJson === 'function') {
      try {
        const data = JSON.parse(window.NamazAndroid.getCalcMethodsJson());
        if (data && data.mode) mode = data.mode;
        if (data && Array.isArray(data.methods) && data.methods.length) methods = data.methods;
      } catch (e) {}
    }
    const items = [{ value: 'AUTO', label: METHOD_FULL.AUTO || 'AUTO' }].concat(
      methods.map(function (m) {
        return { value: m.id, label: METHOD_FULL[m.id] || m.labelEn || m.labelTr || m.id };
      })
    );
    populateSelect(methodSel, items, mode);
  }

  function onCalcMethodChanged(mode) {
    if (!window.NamazAndroid || typeof window.NamazAndroid.setCalcMethodMode !== 'function') return;
    try {
      const res = JSON.parse(window.NamazAndroid.setCalcMethodMode(mode));
      if (res && res.ok) {
        renderVakitTimesResult(res.location, res.times);
      }
    } catch (e) {}
  }

  function initVakitlerView() {
    const catalog = getLocationsCatalog();
    const rawCountries = catalog.countries || [];
    if (!rawCountries.length) return;
    const countries = getSortedCountries(rawCountries);

    let savedLoc = null;
    if (window.NamazAndroid && typeof window.NamazAndroid.getSelectedLocationJson === 'function') {
      try {
        savedLoc = JSON.parse(window.NamazAndroid.getSelectedLocationJson());
      } catch (e) {}
    }

    const cCode = (savedLoc && savedLoc.countryCode) ? savedLoc.countryCode : countries[0].code;
    const countryObj = countries.find(function (c) { return c.code === cCode; }) || countries[0];
    const provinces = countryObj.provinces || [];
    const pName = (savedLoc && savedLoc.province) ? savedLoc.province : (provinces[0] ? provinces[0].name : '');
    const provinceObj = provinces.find(function (p) { return p.name === pName; }) || provinces[0];
    const districts = (provinceObj && provinceObj.districts) ? provinceObj.districts : [];
    const dName = (savedLoc && savedLoc.district) ? savedLoc.district : (districts[0] ? districts[0].name : '');

    populateSelect(
      el('vakitCountrySelect'),
      countries.map(function (c) { return { value: c.code, label: getCountryLabel(c.code, c.nameEn, c.nameTr) }; }),
      countryObj.code
    );
    populateSelect(
      el('vakitProvinceSelect'),
      provinces.map(function (p) { return { value: p.name, label: p.name }; }),
      provinceObj ? provinceObj.name : ''
    );
    populateSelect(
      el('vakitDistrictSelect'),
      districts.map(function (d) { return { value: d.name, label: d.name }; }),
      dName
    );

    initMethodSelector();
    renderPrayerTimesForCurrentLocation();
  }

  function onCountryChanged(countryCode) {
    const catalog = getLocationsCatalog();
    const countryObj = (catalog.countries || []).find(function (c) { return c.code === countryCode; });
    if (!countryObj) return;
    const provinces = countryObj.provinces || [];
    const firstProv = provinces[0];
    const districts = (firstProv && firstProv.districts) ? firstProv.districts : [];
    const firstDist = districts[0];

    populateSelect(
      el('vakitProvinceSelect'),
      provinces.map(function (p) { return { value: p.name, label: p.name }; }),
      firstProv ? firstProv.name : ''
    );
    populateSelect(
      el('vakitDistrictSelect'),
      districts.map(function (d) { return { value: d.name, label: d.name }; }),
      firstDist ? firstDist.name : ''
    );

    saveAndRenderVakitler(countryObj.code, firstProv ? firstProv.name : '', firstDist ? firstDist.name : '');
  }

  function onProvinceChanged(countryCode, provinceName) {
    const catalog = getLocationsCatalog();
    const countryObj = (catalog.countries || []).find(function (c) { return c.code === countryCode; });
    if (!countryObj) return;
    const provinceObj = (countryObj.provinces || []).find(function (p) { return p.name === provinceName; });
    if (!provinceObj) return;
    const districts = provinceObj.districts || [];
    const firstDist = districts[0];

    populateSelect(
      el('vakitDistrictSelect'),
      districts.map(function (d) { return { value: d.name, label: d.name }; }),
      firstDist ? firstDist.name : ''
    );

    saveAndRenderVakitler(countryObj.code, provinceObj.name, firstDist ? firstDist.name : '');
  }

  function saveAndRenderVakitler(countryCode, province, district) {
    if (!window.NamazAndroid || typeof window.NamazAndroid.setSelectedLocation !== 'function') return;
    try {
      const res = JSON.parse(window.NamazAndroid.setSelectedLocation(countryCode, province, district));
      if (res && res.ok) {
        renderVakitTimesResult(res.location, res.times);
      }
    } catch (e) {}
  }

  function runOfflineLocationSearch(queryRaw) {
    const UI = I18N.ui || {};
    const statusEl = el('vakitSearchStatus');
    const resultsEl = el('vakitSearchResults');
    if (!resultsEl) return;
    const q = (queryRaw || '').trim();
    if (q.length < 2) {
      resultsEl.innerHTML = '';
      resultsEl.classList.add('hidden');
      if (statusEl) statusEl.textContent = '';
      return;
    }
    if (!window.NamazAndroid || typeof window.NamazAndroid.searchOfflineLocations !== 'function') return;
    try {
      const res = JSON.parse(window.NamazAndroid.searchOfflineLocations(q));
      const list = (res && res.ok && Array.isArray(res.results)) ? res.results : [];
      renderSearchResultItems(list, false);
      if (statusEl) {
        statusEl.textContent = list.length ? fmt(UI.offlineFoundTpl, { n: list.length }) : UI.offlineNotFound;
      }
    } catch (e) {}
  }

  function runOnlineLocationSearch() {
    const UI = I18N.ui || {};
    const input = el('vakitSearchInput');
    const statusEl = el('vakitSearchStatus');
    const resultsEl = el('vakitSearchResults');
    const q = input ? input.value.trim() : '';
    if (q.length < 2) {
      if (statusEl) statusEl.textContent = UI.searchMinChars;
      return;
    }
    if (!window.NamazAndroid) return;
    const hasAsync = typeof window.NamazAndroid.searchOnlineLocationsAsync === 'function';
    const hasSync = typeof window.NamazAndroid.searchOnlineLocations === 'function';
    if (!hasAsync && !hasSync) return;

    if (statusEl) statusEl.textContent = UI.searchingOnline;
    if (resultsEl) resultsEl.classList.add('hidden');

    function handleOnlineResponse(raw) {
      try {
        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (res && res.ok && Array.isArray(res.results) && res.results.length) {
          renderSearchResultItems(res.results, true);
          if (statusEl) statusEl.textContent = fmt(UI.onlineFoundTpl, { n: res.results.length });
        } else {
          if (statusEl) statusEl.textContent = UI.onlineNotFound;
        }
      } catch (e) {
        if (statusEl) statusEl.textContent = UI.searchError;
      }
    }

    if (hasAsync) {
      window.NamazAndroid.searchOnlineLocationsAsync(q, CURRENT_LANG)
        .then(handleOnlineResponse)
        .catch(function () {
          if (statusEl) statusEl.textContent = UI.searchError;
        });
    } else {
      setTimeout(function () {
        try {
          handleOnlineResponse(window.NamazAndroid.searchOnlineLocations(q, CURRENT_LANG));
        } catch (e) {
          if (statusEl) statusEl.textContent = UI.searchError;
        }
      }, 25);
    }
  }

  function renderSearchResultItems(items, isOnline) {
    const resultsEl = el('vakitSearchResults');
    if (!resultsEl) return;
    resultsEl.innerHTML = '';
    if (!items || !items.length) {
      resultsEl.classList.add('hidden');
      return;
    }
    items.forEach(function (item) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vakit-search-item';
      const title = (item.district || item.province) + ' — ' + (item.province || '');
      const cLabel = getCountryLabel(item.countryCode, item.countryNameEn, item.countryNameTr);
      const sub = isOnline ? (item.displayName || (cLabel + ' (' + item.tz + ')')) : (cLabel + ' · ' + item.tz);
      btn.innerHTML =
        '<span class="vakit-search-item-title">' + escapeHtml(title) + '</span>' +
        '<span class="vakit-search-item-sub">' + escapeHtml(sub) + '</span>';
      btn.addEventListener('click', function () {
        applySearchedLocation(item);
      });
      resultsEl.appendChild(btn);
    });
    resultsEl.classList.remove('hidden');
  }

  function applySearchedLocation(item) {
    const UI = I18N.ui || {};
    const resultsEl = el('vakitSearchResults');
    const statusEl = el('vakitSearchStatus');
    if (resultsEl) resultsEl.classList.add('hidden');

    if (!item.isCustom) {
      const catalog = getLocationsCatalog();
      const countries = getSortedCountries(catalog.countries || []);
      const countryObj = countries.find(function (c) { return c.code === item.countryCode; });
      if (countryObj) {
        const provinces = countryObj.provinces || [];
        const provinceObj = provinces.find(function (p) { return p.name === item.province; }) || provinces[0];
        const districts = (provinceObj && provinceObj.districts) ? provinceObj.districts : [];
        populateSelect(el('vakitCountrySelect'), countries.map(function (c) { return { value: c.code, label: getCountryLabel(c.code, c.nameEn, c.nameTr) }; }), countryObj.code);
        populateSelect(el('vakitProvinceSelect'), provinces.map(function (p) { return { value: p.name, label: p.name }; }), provinceObj ? provinceObj.name : '');
        populateSelect(el('vakitDistrictSelect'), districts.map(function (d) { return { value: d.name, label: d.name }; }), item.district);
      }
      saveAndRenderVakitler(item.countryCode, item.province, item.district);
      if (statusEl) statusEl.textContent = fmt(UI.selectedLocTpl, { prov: item.province, dist: item.district });
    } else if (window.NamazAndroid && typeof window.NamazAndroid.setCustomLocation === 'function') {
      try {
        const res = JSON.parse(window.NamazAndroid.setCustomLocation(
          item.countryCode || 'XX',
          item.countryNameTr || item.countryCode || '',
          item.countryNameEn || item.countryCode || '',
          item.province || '',
          item.district || '',
          Number(item.lat),
          Number(item.lng),
          item.tz || ''
        ));
        if (res && res.ok) {
          renderVakitTimesResult(res.location, res.times);
          if (statusEl) statusEl.textContent = fmt(UI.selectedCustomLocTpl, { prov: res.location.province, dist: res.location.district });
        }
      } catch (e) {}
    }
  }

  function renderPrayerTimesForCurrentLocation() {
    if (!window.NamazAndroid || typeof window.NamazAndroid.getPrayerTimesForDate !== 'function') return;
    try {
      const res = JSON.parse(window.NamazAndroid.getPrayerTimesForDate(''));
      if (res && res.ok) {
        renderVakitTimesResult(res.location, res.times);
      }
    } catch (e) {}
  }

  function renderVakitTimesResult(loc, times) {
    const UI = I18N.ui || {};
    const TR = I18N.timeRows || {};
    if (!loc || !times) return;
    const methodCode = times.calcMethod || loc.calcMethod || 'DIYANET';
    const methodLabel = METHOD_SHORT[methodCode] || methodCode;
    const tzPill = el('vakitTzPill');
    if (tzPill) tzPill.textContent = fmt(UI.tzPillTpl, { tz: times.timeZoneId, method: methodLabel });

    const countryLabel = getCountryLabel(loc.countryCode, loc.countryNameEn, loc.countryNameTr);
    const heading = el('vakitLocationHeading');
    if (heading) heading.textContent = loc.province + ' / ' + loc.district + ' (' + countryLabel + ')';

    let nowHm = '';
    let displayDate = times.dateIso.split('-').reverse().join('.');
    try {
      const now = new Date();
      nowHm = formatTimeH23(now, times.timeZoneId);
      displayDate = new Intl.DateTimeFormat(LOCALE, {
        timeZone: times.timeZoneId,
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }).format(now);
    } catch (e) {}

    const dateSub = el('vakitDateSub');
    if (dateSub) dateSub.textContent = displayDate + (nowHm ? (' · ' + fmt(UI.localTimeTpl, { hm: nowHm })) : '');

    const rows = [
      { key: 'imsak', label: TR.imsak, time: times.imsak },
      { key: 'gunes', label: TR.gunes, time: times.gunes },
      { key: 'ogle', label: TR.ogle, time: times.ogle },
      { key: 'ikindi', label: TR.ikindi, time: times.ikindi },
      { key: 'aksam', label: TR.aksam, time: times.aksam },
      { key: 'yatsi', label: TR.yatsi, time: times.yatsi }
    ];

    let activeKey = '';
    if (nowHm) {
      for (let i = 0; i < rows.length; i += 1) {
        if (nowHm < rows[i].time) {
          activeKey = rows[i].key;
          break;
        }
      }
      if (!activeKey) activeKey = 'imsak';
    }

    const listEl = el('vakitTimesList');
    if (!listEl) return;
    listEl.innerHTML = '';
    rows.forEach(function (row) {
      const isNext = row.key === activeKey;
      const div = document.createElement('div');
      div.className = isNext ? 'vakit-time-row is-active-vakit' : 'vakit-time-row';
      div.innerHTML =
        '<span class="vakit-time-name">' +
          '<span>' + escapeHtml(row.label) + '</span>' +
          (isNext ? '<span class="vakit-time-badge">' + escapeHtml(TR.nextBadge) + '</span>' : '') +
        '</span>' +
        '<span class="vakit-time-val">' + escapeHtml(row.time) + '</span>';
      listEl.appendChild(div);
    });
  }

  const VAKIT_LABELS = I18N.vakitLabels || {};
  const STATUS_LABELS = I18N.statusLabels || {};

  function getScoreBadgeClass(score) {
    if (score >= 100) return 'score-100';
    if (score >= 80) return 'score-80';
    return 'score-50';
  }

  const __namazPendingCallbacks = {};
  let __namazCallbackSeq = 0;

  window.__namazResolveCallback = function (callbackId, jsonPayload) {
    const entry = __namazPendingCallbacks[callbackId];
    if (!entry) return;
    delete __namazPendingCallbacks[callbackId];
    if (entry.timer) clearTimeout(entry.timer);
    try {
      const parsed = typeof jsonPayload === 'string' ? JSON.parse(jsonPayload) : jsonPayload;
      entry.resolve(parsed);
    } catch (e) {
      entry.resolve({ ok: false, error: 'CLOUD_UNAVAILABLE' });
    }
  };

  function callAndroidAsync(asyncMethod, args, fallbackSyncMethod, fallbackArgs) {
    return new Promise(function (resolve) {
      if (window.NamazAndroid && typeof window.NamazAndroid[asyncMethod] === 'function') {
        __namazCallbackSeq += 1;
        const cbId = 'cb_' + Date.now() + '_' + __namazCallbackSeq;
        const timer = setTimeout(function () {
          if (__namazPendingCallbacks[cbId]) {
            delete __namazPendingCallbacks[cbId];
            resolve({ ok: false, error: 'CLOUD_TIMEOUT' });
          }
        }, 25000);
        __namazPendingCallbacks[cbId] = { resolve: resolve, timer: timer };
        try {
          const callArgs = Array.isArray(args) ? args.slice() : [];
          callArgs.push(cbId);
          window.NamazAndroid[asyncMethod].apply(window.NamazAndroid, callArgs);
        } catch (e) {
          clearTimeout(timer);
          delete __namazPendingCallbacks[cbId];
          resolve({ ok: false, error: 'CLOUD_UNAVAILABLE' });
        }
        return;
      }
      if (window.NamazAndroid && fallbackSyncMethod && typeof window.NamazAndroid[fallbackSyncMethod] === 'function') {
        try {
          const res = JSON.parse(window.NamazAndroid[fallbackSyncMethod].apply(window.NamazAndroid, fallbackArgs || args || []));
          resolve(res);
        } catch (e) {
          resolve({ ok: false, error: 'CLOUD_UNAVAILABLE' });
        }
        return;
      }
      resolve({ ok: false, error: 'BRIDGE_UNAVAILABLE' });
    });
  }

  let __eligReqSeq = 0;
  let __kayitReportSeq = 0;
  let __eduReqSeq = 0;
  let __syncBannerTimer = null;

  function updatePendingSyncBadge(pendingCountOverride, syncedProfiles, syncedRecords, online) {
    const UI = I18N.ui || {};
    const badge = el('kayitSyncBadge');
    if (!badge) return;
    let pending = typeof pendingCountOverride === 'number' ? pendingCountOverride : 0;
    if (typeof pendingCountOverride !== 'number' && window.NamazAndroid && typeof window.NamazAndroid.getPendingSyncCount === 'function') {
      try {
        pending = Number(window.NamazAndroid.getPendingSyncCount()) || 0;
      } catch (e) {}
    }
    if (__syncBannerTimer) {
      clearTimeout(__syncBannerTimer);
      __syncBannerTimer = null;
    }
    if (pending > 0) {
      badge.classList.remove('hidden');
      badge.style.background = 'rgba(245, 158, 11, 0.14)';
      badge.style.color = '#b45309';
      badge.textContent = online === false ? fmt(UI.syncOfflineTpl, { n: pending }) : fmt(UI.syncPendingTpl, { n: pending });
    } else if ((syncedProfiles || 0) > 0 || (syncedRecords || 0) > 0) {
      badge.classList.remove('hidden');
      badge.style.background = 'rgba(16, 185, 129, 0.14)';
      badge.style.color = '#047857';
      badge.textContent = UI.syncSuccess;
      __syncBannerTimer = setTimeout(function () {
        if (el('kayitSyncBadge')) el('kayitSyncBadge').classList.add('hidden');
      }, 5000);
    } else {
      badge.classList.add('hidden');
      badge.textContent = '';
    }
  }

  window.__namazOnSyncCompleted = function (payloadStr) {
    try {
      const data = typeof payloadStr === 'string' ? JSON.parse(payloadStr) : payloadStr;
      if (!data) return;
      updatePendingSyncBadge(
        typeof data.remainingPending === 'number' ? data.remainingPending : undefined,
        data.syncedProfiles || 0,
        data.syncedRecords || 0,
        data.online
      );
      if ((data.syncedProfiles || 0) > 0 || (data.syncedRecords || 0) > 0) {
        if (appState.currentView === 'namazKayitView') {
          const codeSel = el('kayitCodeSelect');
          if (codeSel && /^\d{10}$/.test(codeSel.value.trim())) {
            loadKayitProfileAndRecords(true);
          } else {
            refreshKayitEligibility();
          }
        }
        if (appState.currentView === 'egitimciView' && eduState && eduState.report) {
          queryEducatorReport(true);
        }
      }
    } catch (e) {}
  };

  function triggerBackgroundSync() {
    if (!window.NamazAndroid || typeof window.NamazAndroid.syncPendingDataAsync !== 'function') return;
    callAndroidAsync('syncPendingDataAsync', [CURRENT_LANG], null, null).then(function (res) {
      if (res && res.ok) {
        window.__namazOnSyncCompleted(res);
      }
    }).catch(function () {});
  }

  const kayitState = {
    report: null,
    pageIndex: 0,
    pageSize: 10,
    selectedKey: '',
    activeUserCode: '',
    activeUserLabel: ''
  };
  let __kayitEligibilityTimer = null;

  function getKayitRecordKey(rec) {
    if (!rec) return '';
    return (rec.prayerDate || '') + '_' + (rec.vakitKey || '');
  }

  function hideKayitUserDeleteConfirm() {
    const box = el('kayitUserDeleteConfirmBox');
    const txt = el('kayitUserDeleteConfirmText');
    if (box) box.classList.add('hidden');
    if (txt) txt.textContent = '';
  }

  function hideKayitDeleteConfirm() {
    const box = el('kayitDeleteConfirmBox');
    const txt = el('kayitDeleteConfirmText');
    if (box) box.classList.add('hidden');
    if (txt) txt.textContent = '';
  }

  function clearKayitRecordFeedback() {
    const rs = el('kayitRecordStatus');
    const re = el('kayitRecordError');
    if (rs) rs.textContent = '';
    if (re) re.textContent = '';
  }

  function updateKayitUserDeleteButtonState() {
    const btn = el('kayitUserDeleteBtn');
    if (!btn) return;
    const codeSel = el('kayitCodeSelect');
    const val = codeSel ? codeSel.value.trim() : (kayitState.activeUserCode || '');
    btn.disabled = !/^\d{10}$/.test(val);
  }

  function refreshKayitProfilesDropdown() {
    const codeSel = el('kayitCodeSelect');
    const card = el('kayitReportCard');
    if (card) card.classList.add('hidden');
    hideKayitUserDeleteConfirm();
    hideKayitDeleteConfirm();
    clearKayitRecordFeedback();
    kayitState.report = null;
    kayitState.selectedKey = '';
    kayitState.pageIndex = 0;
    kayitState.activeUserCode = '';
    kayitState.activeUserLabel = '';
    if (!codeSel) {
      updateKayitUserDeleteButtonState();
      return;
    }

    codeSel.innerHTML = '';
    const placeholderOpt = document.createElement('option');
    placeholderOpt.value = '';
    placeholderOpt.textContent = I18N.choosePlaceholder || 'Select';
    codeSel.appendChild(placeholderOpt);

    if (window.NamazAndroid && typeof window.NamazAndroid.getProfilesJson === 'function') {
      try {
        const res = JSON.parse(window.NamazAndroid.getProfilesJson());
        if (res && res.ok && Array.isArray(res.profiles)) {
          res.profiles.forEach(function (profile) {
            const code = profile && profile.code ? String(profile.code).trim() : '';
            if (/^\d{10}$/.test(code)) {
              const fullName = (typeof profile.fullName === 'string') ? profile.fullName.trim() : '';
              const opt = document.createElement('option');
              opt.value = code;
              opt.textContent = fullName ? (code + ' - ' + fullName) : code;
              codeSel.appendChild(opt);
            }
          });
        }
      } catch (e) {}
    }

    codeSel.value = '';
    codeSel.selectedIndex = 0;
    updateKayitUserDeleteButtonState();
  }

  function applyKayitEligibilityResult(elig) {
    const UI = I18N.ui || {};
    if (!elig || !elig.ok) return;
    const vakitSel = el('kayitVakitSelect');
    const dInput = el('kayitDateInput');
    const hintEl = el('kayitRuleHint');

    if (dInput && elig.todayIso) {
      dInput.min = elig.todayIso;
      dInput.max = elig.todayIso;
      dInput.value = elig.todayIso;
    }

    const allowed = Array.isArray(elig.allowedVakits) ? elig.allowedVakits : [];
    const logged = Array.isArray(elig.loggedToday) ? elig.loggedToday : [];

    if (vakitSel) {
      const opts = Array.from(vakitSel.options);
      opts.forEach(function (opt) {
        const key = opt.value;
        const baseLabel = VAKIT_LABELS[key] || key;
        const isAllowed = allowed.indexOf(key) !== -1;
        const isLogged = logged.indexOf(key) !== -1;
        opt.disabled = !isAllowed || isLogged;
        if (isLogged) {
          opt.textContent = fmt(UI.optLoggedTpl, { base: baseLabel });
        } else if (key === elig.currentVakit) {
          opt.textContent = fmt(UI.optActiveTpl, { base: baseLabel });
        } else if (key === elig.previousQadaVakit) {
          opt.textContent = fmt(UI.optQadaTpl, { base: baseLabel });
        } else {
          opt.textContent = fmt(UI.optClosedTpl, { base: baseLabel });
        }
      });

      const currentOpt = vakitSel.options[vakitSel.selectedIndex];
      if (!currentOpt || currentOpt.disabled) {
        const preferredOrder = [];
        if (appState.selectedVakit) preferredOrder.push(appState.selectedVakit);
        if (elig.currentVakit) preferredOrder.push(elig.currentVakit);
        if (elig.previousQadaVakit) preferredOrder.push(elig.previousQadaVakit);
        let picked = '';
        for (let i = 0; i < preferredOrder.length; i += 1) {
          const candidate = preferredOrder[i];
          const matchOpt = opts.find(function (o) { return o.value === candidate && !o.disabled; });
          if (matchOpt) {
            picked = candidate;
            break;
          }
        }
        if (!picked) {
          const firstEnabled = opts.find(function (o) { return !o.disabled; });
          if (firstEnabled) picked = firstEnabled.value;
        }
        if (picked) vakitSel.value = picked;
      }
    }

    if (hintEl) {
      if (!allowed.length) {
        hintEl.textContent = UI.eligBeforeFajr;
      } else {
        const parts = [];
        if (elig.currentVakit) {
          parts.push(fmt(UI.eligActivePartTpl, { vakit: VAKIT_LABELS[elig.currentVakit] || elig.currentVakit }));
        }
        if (elig.previousQadaVakit) {
          parts.push(fmt(UI.eligQadaPartTpl, { vakit: VAKIT_LABELS[elig.previousQadaVakit] || elig.previousQadaVakit }));
        }
        let msg = fmt(UI.eligRuleSuffixTpl, { parts: parts.join(' · ') });
        if (logged.length) {
          const loggedLabels = logged.map(function (k) { return VAKIT_LABELS[k] || k; }).join(', ');
          msg += fmt(UI.eligLoggedTodayTpl, { list: loggedLabels });
        }
        hintEl.textContent = msg;
      }
    }
  }

  async function refreshKayitEligibility() {
    const codeSel = el('kayitCodeSelect');
    const code = codeSel ? codeSel.value.trim() : '';
    if (!window.NamazAndroid) return;

    if (typeof window.NamazAndroid.getPrayerEligibilityJson === 'function') {
      try {
        const localElig = JSON.parse(window.NamazAndroid.getPrayerEligibilityJson(code));
        applyKayitEligibilityResult(localElig);
      } catch (e) {}
    }

    if (!/^\d{10}$/.test(code)) return;
    const mySeq = ++__eligReqSeq;
    try {
      const cloudElig = await callAndroidAsync('getPrayerEligibilityAsync', [code], 'getPrayerEligibilityJson', [code]);
      if (mySeq !== __eligReqSeq) return;
      if ((codeSel ? codeSel.value.trim() : '') !== code) return;
      applyKayitEligibilityResult(cloudElig);
    } catch (e) {}
  }

  function ensureKayitEligibilityWatcher() {
    if (__kayitEligibilityTimer) return;
    __kayitEligibilityTimer = setInterval(function () {
      if (appState.currentView === 'namazKayitView') {
        refreshKayitEligibility();
      }
    }, 20000);
  }

  function initNamazKayitView() {
    const UI = I18N.ui || {};
    const statusEl = el('kayitSaveStatus');
    const errEl = el('kayitSaveError');
    const regErr = el('regError');
    const resBox = el('regResultBox');
    const regSyncHint = el('regSyncHint');
    const codeOut = el('regGeneratedCode');
    if (statusEl) statusEl.textContent = '';
    if (errEl) errEl.textContent = '';
    if (regErr) regErr.textContent = '';
    if (resBox) resBox.classList.add('hidden');
    if (regSyncHint) {
      regSyncHint.textContent = '';
      regSyncHint.classList.add('hidden');
    }
    if (codeOut) codeOut.textContent = '';

    refreshKayitProfilesDropdown();
    updatePendingSyncBadge();
    triggerBackgroundSync();
    ensureKayitEligibilityWatcher();

    const vakitSel = el('kayitVakitSelect');
    if (vakitSel && appState.selectedVakit) {
      vakitSel.value = appState.selectedVakit;
    }

    let loc = null;
    if (window.NamazAndroid && typeof window.NamazAndroid.getSelectedLocationJson === 'function') {
      try { loc = JSON.parse(window.NamazAndroid.getSelectedLocationJson()); } catch (e) {}
    }

    const badge = el('kayitLocationBadge');
    if (badge && loc) {
      badge.textContent = fmt(UI.kayitLocBadgeTpl, { prov: loc.province, dist: loc.district, tz: loc.tz });
    }

    const tzId = (loc && loc.tz) ? loc.tz : 'Europe/Istanbul';
    const now = new Date();
    try {
      const isoParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: tzId,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(now);
      const hmParts = formatTimeH23(now, tzId);
      const dInput = el('kayitDateInput');
      const tInput = el('kayitTimeInput');
      if (dInput) {
        dInput.min = isoParts;
        dInput.max = isoParts;
        dInput.value = isoParts;
      }
      if (tInput) tInput.value = hmParts;
    } catch (e) {}

    refreshKayitEligibility();
  }

  async function createNewPersonalProfile() {
    const UI = I18N.ui || {};
    const nameEl = el('regFullNameInput');
    const dEl = el('regBirthDay');
    const mEl = el('regBirthMonth');
    const yEl = el('regBirthYear');
    const errEl = el('regError');
    const resBox = el('regResultBox');
    const regSyncHint = el('regSyncHint');
    const codeOut = el('regGeneratedCode');
    const createBtn = el('regCreateBtn');

    if (errEl) errEl.textContent = '';
    if (resBox) resBox.classList.add('hidden');
    if (regSyncHint) {
      regSyncHint.textContent = '';
      regSyncHint.classList.add('hidden');
    }

    const fullName = nameEl ? nameEl.value.trim() : '';
    const ddRaw = dEl ? dEl.value.trim() : '';
    const mmRaw = mEl ? mEl.value.trim() : '';
    const dd = ddRaw ? ddRaw.padStart(2, '0') : '';
    const mm = mmRaw ? mmRaw.padStart(2, '0') : '';
    const yyyy = yEl ? yEl.value.trim() : '';

    if (fullName.length < 2) {
      if (errEl) errEl.textContent = UI.errInvalidName;
      return;
    }
    if (!/^\d{2}$/.test(dd) || !/^\d{2}$/.test(mm) || !/^\d{4}$/.test(yyyy)) {
      if (errEl) errEl.textContent = UI.errBirthFormat;
      return;
    }

    const birthDate = dd + '-' + mm + '-' + yyyy;
    if (!window.NamazAndroid) {
      if (errEl) errEl.textContent = UI.errBridgeUnavailable;
      return;
    }

    if (createBtn) createBtn.disabled = true;
    try {
      const res = await callAndroidAsync('createProfileAsync', [fullName, birthDate], 'createProfile', [fullName, birthDate]);
      if (!res || !res.ok) {
        if (errEl) {
          if (res && res.error === 'INVALID_BIRTHDATE') errEl.textContent = UI.errInvalidBirth;
          else if (res && res.error === 'INVALID_NAME') errEl.textContent = UI.errInvalidName;
          else errEl.textContent = UI.errProfileCreate;
        }
        return;
      }
      const code = res.profile.code;
      if (codeOut) codeOut.textContent = code;
      if (resBox) resBox.classList.remove('hidden');
      if (regSyncHint) {
        if (res.synced === false) {
          regSyncHint.textContent = UI.regOfflineHint;
          regSyncHint.classList.remove('hidden');
        } else {
          regSyncHint.textContent = '';
          regSyncHint.classList.add('hidden');
        }
      }

      if (nameEl) nameEl.value = '';
      if (dEl) dEl.value = '';
      if (mEl) mEl.value = '';
      if (yEl) yEl.value = '';

      refreshKayitProfilesDropdown();
      updatePendingSyncBadge(res.pendingSyncCount);
      refreshKayitEligibility();
    } catch (e) {
      if (errEl) errEl.textContent = UI.errRegisterGeneric;
    } finally {
      if (createBtn) createBtn.disabled = false;
    }
  }

  async function loadKayitProfileAndRecords(silentNotFound) {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const errEl = el('kayitSaveError');
    const card = el('kayitReportCard');
    const code = codeSel ? codeSel.value.trim() : '';

    if (errEl) errEl.textContent = '';
    if (!/^\d{10}$/.test(code)) {
      if (!silentNotFound && errEl) errEl.textContent = UI.errSelectCode;
      if (card) card.classList.add('hidden');
      refreshKayitEligibility();
      return;
    }

    if (!window.NamazAndroid) return;
    const mySeq = ++__kayitReportSeq;
    try {
      const res = await callAndroidAsync('getStudentReportAsync', [code], 'getStudentReport', [code]);
      if (mySeq !== __kayitReportSeq) return;
      if ((codeSel ? codeSel.value.trim() : '') !== code) return;

      if (!res || !res.ok) {
        if (errEl) {
          if (res && (res.error === 'CLOUD_UNAVAILABLE' || res.error === 'CLOUD_TIMEOUT' || res.error === 'CLOUD_PERMISSION_DENIED')) {
            errEl.textContent = UI.errCloudUnavailable;
          } else if (!silentNotFound) {
            errEl.textContent = UI.errCodeRecordsNotFound;
          }
        }
        if (card) card.classList.add('hidden');
        refreshKayitEligibility();
        return;
      }
      renderKayitReport(res);
      refreshKayitEligibility();
    } catch (e) {}
  }

  async function submitPrayerRecord() {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const vakitSel = el('kayitVakitSelect');
    const dateIn = el('kayitDateInput');
    const timeIn = el('kayitTimeInput');
    const statusEl = el('kayitSaveStatus');
    const errEl = el('kayitSaveError');
    const card = el('kayitReportCard');
    const saveBtn = el('kayitSaveBtn');

    if (statusEl) statusEl.textContent = '';
    if (errEl) errEl.textContent = '';

    const code = codeSel ? codeSel.value.trim() : '';
    const vakitKey = vakitSel ? vakitSel.value : 'sabah';
    const dateIso = dateIn ? dateIn.value : '';
    const timeHm = timeIn ? timeIn.value : '';

    if (!/^\d{10}$/.test(code)) {
      if (errEl) errEl.textContent = UI.errSelectCodeFirst;
      return;
    }
    if (!dateIso || !timeHm) {
      if (errEl) errEl.textContent = UI.errDateTimeRequired;
      return;
    }
    if (!window.NamazAndroid) return;

    if (saveBtn) saveBtn.disabled = true;
    if (statusEl) statusEl.textContent = UI.savingStatus;
    try {
      const res = await callAndroidAsync(
        'logPrayerAsync',
        [code, vakitKey, dateIso, timeHm, CURRENT_LANG],
        'logPrayer',
        [code, vakitKey, dateIso, timeHm]
      );
      if (!res || !res.ok) {
        if (statusEl) statusEl.textContent = '';
        if (errEl) {
          const errCode = res ? res.error : '';
          if (errCode === 'CODE_NOT_FOUND') errEl.textContent = UI.errCodeNotFound;
          else if (errCode === 'DUPLICATE_PRAYER') errEl.textContent = UI.errDuplicatePrayer;
          else if (errCode === 'PAST_DATE_NOT_ALLOWED') errEl.textContent = UI.errPastDate;
          else if (errCode === 'FUTURE_DATE_NOT_ALLOWED') errEl.textContent = UI.errFutureDate;
          else if (errCode === 'FUTURE_TIME_NOT_ALLOWED') errEl.textContent = UI.errFutureTime;
          else if (errCode === 'FUTURE_PRAYER_NOT_ALLOWED') errEl.textContent = UI.errFuturePrayer;
          else if (errCode === 'OLD_QADA_NOT_ALLOWED') errEl.textContent = UI.errOldQada;
          else if (errCode === 'TIME_BEFORE_VAKIT_START') errEl.textContent = UI.errBeforeStart;
          else if (errCode === 'INVALID_DATE' || errCode === 'INVALID_TIME') errEl.textContent = UI.errInvalidDateTime;
          else if (errCode === 'CLOUD_UNAVAILABLE' || errCode === 'CLOUD_TIMEOUT' || errCode === 'CLOUD_PERMISSION_DENIED') errEl.textContent = UI.errCloudConnect;
          else errEl.textContent = UI.errSaveGeneric;
        }
        refreshKayitEligibility();
        return;
      }
      const rec = res.record;
      const vLabel = VAKIT_LABELS[rec.vakitKey] || rec.vakitKey;
      const sLabel = STATUS_LABELS[rec.statusKey] || '';
      const isSynced = res.synced !== false && rec.synced !== false;
      if (statusEl) {
        statusEl.textContent = isSynced
          ? fmt(UI.savedCloudTpl, { vakit: vLabel, status: sLabel, score: rec.score, total: res.totalScore })
          : fmt(UI.savedLocalTpl, { vakit: vLabel, status: sLabel, score: rec.score, total: res.totalScore });
      }
      if (codeSel) {
        codeSel.value = '';
        codeSel.selectedIndex = 0;
      }
      hideKayitUserDeleteConfirm();
      hideKayitDeleteConfirm();
      clearKayitRecordFeedback();
      kayitState.activeUserCode = '';
      kayitState.activeUserLabel = '';
      updateKayitUserDeleteButtonState();
      kayitState.report = null;
      kayitState.selectedKey = '';
      kayitState.pageIndex = 0;
      if (card) card.classList.add('hidden');
      updatePendingSyncBadge(res.pendingSyncCount, 0, 0, isSynced);
      refreshKayitEligibility();
    } catch (e) {
      if (statusEl) statusEl.textContent = '';
      if (errEl) errEl.textContent = UI.errSaveException;
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  function requestDeleteActiveKayitUser() {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const errEl = el('kayitSaveError');
    const statusEl = el('kayitSaveStatus');
    const box = el('kayitUserDeleteConfirmBox');
    const txt = el('kayitUserDeleteConfirmText');
    if (errEl) errEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    hideKayitDeleteConfirm();

    const activeCode = kayitState.activeUserCode || (codeSel ? codeSel.value.trim() : '');
    if (!/^\d{10}$/.test(activeCode)) {
      hideKayitUserDeleteConfirm();
      const hasProfiles = codeSel
        ? Array.from(codeSel.options).some(function (o) { return /^\d{10}$/.test(o.value); })
        : false;
      if (errEl) {
        errEl.textContent = hasProfiles ? UI.errPickUserToDelete : UI.errNoUsersToDelete;
      }
      return;
    }

    const label = kayitState.activeUserLabel || activeCode;
    if (txt) txt.textContent = fmt(UI.confirmDeleteUserTpl, { label: label });
    if (box) box.classList.remove('hidden');
  }

  async function executeDeleteActiveKayitUser() {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const errEl = el('kayitSaveError');
    const statusEl = el('kayitSaveStatus');
    const cancelBtn = el('kayitUserDeleteCancelBtn');
    const confirmBtn = el('kayitUserDeleteConfirmBtn');
    const code = kayitState.activeUserCode;
    const label = kayitState.activeUserLabel || code;

    if (!/^\d{10}$/.test(code)) {
      hideKayitUserDeleteConfirm();
      return;
    }
    if (!window.NamazAndroid) return;

    if (codeSel) codeSel.disabled = true;
    if (cancelBtn) cancelBtn.disabled = true;
    if (confirmBtn) confirmBtn.disabled = true;
    if (errEl) errEl.textContent = '';
    if (statusEl) statusEl.textContent = UI.deletingUserStatus;

    try {
      const res = await callAndroidAsync('deleteUserProfileAsync', [code], 'deleteUserProfile', [code]);
      if (!res || !res.ok) {
        if (statusEl) statusEl.textContent = '';
        if (errEl) errEl.textContent = UI.errDeleteUserFailed;
        return;
      }

      hideKayitUserDeleteConfirm();
      hideKayitDeleteConfirm();
      clearKayitRecordFeedback();
      refreshKayitProfilesDropdown();

      if (statusEl) statusEl.textContent = fmt(UI.deletedUserDoneTpl, { label: label });
      updatePendingSyncBadge(res.pendingSyncCount, 0, 0, true);
      refreshKayitEligibility();
    } catch (e) {
      if (statusEl) statusEl.textContent = '';
      if (errEl) errEl.textContent = UI.errDeleteUserException;
    } finally {
      if (codeSel) codeSel.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      if (confirmBtn) confirmBtn.disabled = false;
      updateKayitUserDeleteButtonState();
    }
  }

  function findSelectedKayitRecord() {
    if (!kayitState.report || !Array.isArray(kayitState.report.records) || !kayitState.selectedKey) {
      return null;
    }
    return kayitState.report.records.find(function (rec) {
      return getKayitRecordKey(rec) === kayitState.selectedKey;
    }) || null;
  }

  function requestDeleteSelectedKayitRecord() {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const errEl = el('kayitRecordError') || el('kayitSaveError');
    const statusEl = el('kayitRecordStatus');
    const box = el('kayitDeleteConfirmBox');
    const txt = el('kayitDeleteConfirmText');
    if (errEl) errEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    hideKayitUserDeleteConfirm();

    const code = codeSel ? codeSel.value.trim() : '';
    if (!/^\d{10}$/.test(code)) {
      hideKayitDeleteConfirm();
      if (errEl) errEl.textContent = UI.errSelectCodeFirst;
      return;
    }
    const rec = findSelectedKayitRecord();
    if (!rec) {
      hideKayitDeleteConfirm();
      if (errEl) errEl.textContent = UI.errPickRecordToDelete;
      return;
    }

    const dFormatted = rec.prayerDate.split('-').reverse().join('.');
    const vLabel = VAKIT_LABELS[rec.vakitKey] || rec.vakitKey;
    if (txt) {
      txt.textContent = fmt(UI.confirmDeleteRecordTpl, { date: dFormatted, vakit: vLabel, time: rec.prayerTime, score: rec.score });
    }
    if (box) box.classList.remove('hidden');
  }

  async function executeDeleteSelectedKayitRecord() {
    const UI = I18N.ui || {};
    const codeSel = el('kayitCodeSelect');
    const errEl = el('kayitRecordError') || el('kayitSaveError');
    const statusEl = el('kayitRecordStatus') || el('kayitSaveStatus');
    const delBtn = el('kayitDeleteBtn');
    const confirmBtn = el('kayitDeleteConfirmBtn');
    const code = codeSel ? codeSel.value.trim() : '';
    const rec = findSelectedKayitRecord();

    if (!/^\d{10}$/.test(code) || !rec) {
      hideKayitDeleteConfirm();
      return;
    }
    if (!window.NamazAndroid) return;

    if (delBtn) delBtn.disabled = true;
    if (confirmBtn) confirmBtn.disabled = true;
    if (errEl) errEl.textContent = '';
    if (statusEl) statusEl.textContent = UI.deletingRecordStatus;

    try {
      const recId = rec.id || (rec.prayerDate + '_' + rec.vakitKey);
      const res = await callAndroidAsync(
        'deletePrayerRecordAsync',
        [code, recId, rec.prayerDate, rec.vakitKey],
        'deletePrayerRecord',
        [code, recId, rec.prayerDate, rec.vakitKey]
      );
      if (!res || !res.ok) {
        if (statusEl) statusEl.textContent = '';
        if (errEl) {
          const errCode = res ? res.error : '';
          errEl.textContent = errCode === 'CLOUD_PERMISSION_DENIED' ? UI.errCloudPermDenied : UI.errDeleteRecordFailed;
        }
        return;
      }

      const deletedKey = getKayitRecordKey(rec);
      if (kayitState.report && Array.isArray(kayitState.report.records)) {
        kayitState.report.records = kayitState.report.records.filter(function (item) {
          return getKayitRecordKey(item) !== deletedKey;
        });
        kayitState.report.totalScore = typeof res.totalScore === 'number'
          ? res.totalScore
          : kayitState.report.records.reduce(function (acc, item) { return acc + (item.score || 0); }, 0);
      }
      kayitState.selectedKey = '';
      hideKayitDeleteConfirm();

      const dFormatted = rec.prayerDate.split('-').reverse().join('.');
      const vLabel = VAKIT_LABELS[rec.vakitKey] || rec.vakitKey;
      const isSynced = res.synced !== false;
      if (statusEl) {
        statusEl.textContent = isSynced
          ? fmt(UI.deletedRecordCloudTpl, { date: dFormatted, vakit: vLabel })
          : fmt(UI.deletedRecordLocalTpl, { date: dFormatted, vakit: vLabel });
      }

      if (kayitState.report) {
        renderKayitReport(kayitState.report);
      }
      updatePendingSyncBadge(res.pendingSyncCount, 0, 0, isSynced);
      refreshKayitEligibility();
    } catch (e) {
      if (statusEl) statusEl.textContent = '';
      if (errEl) errEl.textContent = UI.errDeleteRecordException;
    } finally {
      if (delBtn) delBtn.disabled = false;
      if (confirmBtn) confirmBtn.disabled = false;
    }
  }

  function renderKayitReport(report) {
    const UI = I18N.ui || {};
    const card = el('kayitReportCard');
    const summary = el('kayitProfileSummary');
    const actionBar = el('kayitRecordsActionBar');
    const list = el('kayitRecordsList');
    const pageTabs = el('kayitPageTabs');
    const totalBar = el('kayitTotalScoreBar');
    if (!card || !summary || !list || !totalBar) return;

    kayitState.report = report;
    const recs = Array.isArray(report.records) ? report.records : [];
    if (kayitState.selectedKey && !recs.some(function (r) { return getKayitRecordKey(r) === kayitState.selectedKey; })) {
      kayitState.selectedKey = '';
      hideKayitDeleteConfirm();
    }

    const totalPages = Math.max(1, Math.ceil(recs.length / kayitState.pageSize));
    if (kayitState.pageIndex >= totalPages) kayitState.pageIndex = totalPages - 1;
    if (kayitState.pageIndex < 0) kayitState.pageIndex = 0;

    const p = report.profile;
    summary.innerHTML =
      '<strong style="font-size:var(--body-size);color:var(--on-surface);">' + escapeHtml(p.fullName) + '</strong>' +
      '<span style="font-size:var(--label-size);color:var(--on-surface-variant);">' + escapeHtml(fmt(UI.profileMetaTpl, { birth: p.birthDate, code: p.code })) + '</span>';

    if (actionBar) actionBar.classList.toggle('hidden', recs.length === 0);

    const startIdx = kayitState.pageIndex * kayitState.pageSize;
    const pageItems = recs.slice(startIdx, startIdx + kayitState.pageSize);

    list.innerHTML = '';
    if (!recs.length) {
      list.innerHTML = '<p style="margin:0;font-size:var(--label-size);color:var(--on-surface-variant);">' + escapeHtml(UI.noRecordsYet) + '</p>';
    } else {
      pageItems.forEach(function (rec) {
        const rKey = getKayitRecordKey(rec);
        const isSelected = rKey === kayitState.selectedKey;
        const dFormatted = rec.prayerDate.split('-').reverse().join('.');
        const vLabel = VAKIT_LABELS[rec.vakitKey] || rec.vakitKey;
        const sLabel = STATUS_LABELS[rec.statusKey] || '';
        const pendingTag = rec.synced === false
          ? '<span class="score-badge" style="background:rgba(245,158,11,0.16);color:#b45309;">' + escapeHtml(UI.localPendingBadge) + '</span>'
          : '';
        const row = document.createElement('div');
        row.className = isSelected ? 'record-row is-selectable is-selected' : 'record-row is-selectable';
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        row.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        row.innerHTML =
          '<span class="record-row-left">' +
            '<span class="record-select-dot" aria-hidden="true"></span>' +
            '<span>' + escapeHtml(dFormatted + ' · ' + vLabel + ' · ' + rec.prayerTime) + '</span>' +
          '</span>' +
          '<span class="record-row-right">' +
            '<span style="color:var(--on-surface-variant);font-size:0.72rem;">' + escapeHtml(sLabel) + '</span>' +
            pendingTag +
            '<span class="score-badge ' + getScoreBadgeClass(rec.score) + '">' + escapeHtml(fmt(UI.ptsShortTpl, { score: rec.score })) + '</span>' +
          '</span>';
        const onPick = function () {
          kayitState.selectedKey = (kayitState.selectedKey === rKey) ? '' : rKey;
          hideKayitDeleteConfirm();
          clearKayitRecordFeedback();
          const errEl = el('kayitSaveError');
          if (errEl) errEl.textContent = '';
          renderKayitReport(kayitState.report);
        };
        row.addEventListener('click', onPick);
        row.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            onPick();
          }
        });
        list.appendChild(row);
      });
    }

    if (pageTabs) {
      pageTabs.innerHTML = '';
      if (totalPages > 1) {
        pageTabs.classList.remove('hidden');
        for (let i = 0; i < totalPages; i += 1) {
          const pBtn = document.createElement('button');
          pBtn.type = 'button';
          pBtn.className = i === kayitState.pageIndex ? 'edu-tab-btn active' : 'edu-tab-btn';
          pBtn.textContent = String(i + 1);
          pBtn.setAttribute('aria-label', fmt(UI.pageAriaTpl, { n: i + 1 }));
          pBtn.addEventListener('click', function () {
            kayitState.pageIndex = i;
            renderKayitReport(kayitState.report);
          });
          pageTabs.appendChild(pBtn);
        }
      } else {
        pageTabs.classList.add('hidden');
      }
    }

    totalBar.innerHTML =
      '<span>' + escapeHtml(fmt(UI.totalScoreLeftTpl, { n: recs.length })) + '</span>' +
      '<span>' + escapeHtml(fmt(UI.totalScoreRightTpl, { score: report.totalScore })) + '</span>';
    card.classList.remove('hidden');
  }

  const eduState = {
    report: null,
    activeTab: 'all',
    pageIndex: 0,
    pageSize: 8
  };

  async function queryEducatorReport(silent) {
    const UI = I18N.ui || {};
    const input = el('eduCodeInput');
    const errEl = el('eduError');
    const pdfStatus = el('eduPdfStatus');
    const card = el('eduReportCard');
    const searchBtn = el('eduSearchBtn');
    if (errEl) errEl.textContent = '';
    if (pdfStatus) pdfStatus.textContent = '';

    const code = input ? input.value.trim() : '';
    if (!/^\d{10}$/.test(code)) {
      if (!silent && errEl) errEl.textContent = UI.errEnterFullCode;
      if (card) card.classList.add('hidden');
      eduState.report = null;
      return;
    }

    if (!window.NamazAndroid) {
      if (errEl) errEl.textContent = UI.errBridgeUnavailable;
      return;
    }

    const mySeq = ++__eduReqSeq;
    if (searchBtn) searchBtn.disabled = true;
    try {
      const res = await callAndroidAsync('getStudentReportAsync', [code], 'getStudentReport', [code]);
      if (mySeq !== __eduReqSeq) return;
      if ((input ? input.value.trim() : '') !== code) return;

      if (!res || !res.ok) {
        const errCode = res ? res.error : '';
        if (errCode === 'CLOUD_UNAVAILABLE' || errCode === 'CLOUD_TIMEOUT' || errCode === 'CLOUD_PERMISSION_DENIED') {
          if (errEl) errEl.textContent = UI.errCloudUnavailable;
        } else if (!silent && errEl) {
          errEl.textContent = UI.errUserNotFound;
        }
        if (card) card.classList.add('hidden');
        eduState.report = null;
        return;
      }
      eduState.report = res;
      eduState.activeTab = 'all';
      eduState.pageIndex = 0;
      renderEducatorReport();
    } catch (e) {
      if (errEl) errEl.textContent = UI.errQueryException;
    } finally {
      if (searchBtn) searchBtn.disabled = false;
    }
  }

  function renderEducatorReport() {
    const UI = I18N.ui || {};
    const report = eduState.report;
    const card = el('eduReportCard');
    const summary = el('eduProfileSummary');
    const filterTabs = el('eduFilterTabs');
    const pageTabs = el('eduPageTabs');
    const list = el('eduRecordsList');
    const totalBar = el('eduTotalScoreBar');
    if (!report || !card || !summary || !filterTabs || !pageTabs || !list || !totalBar) return;

    const p = report.profile;
    summary.innerHTML =
      '<strong style="font-size:var(--subhead-size);color:var(--on-surface);">' + escapeHtml(p.fullName) + '</strong>' +
      '<span style="font-size:var(--label-size);color:var(--on-surface-variant);">' + escapeHtml(fmt(UI.profileMetaTpl, { birth: p.birthDate, code: p.code })) + '</span>';

    const allRecords = report.records || [];
    const counts = report.vakitCounts || {};
    const tabsDef = [
      { key: 'all', label: fmt(UI.tabAllTpl, { n: allRecords.length }) },
      { key: 'sabah', label: (VAKIT_LABELS.sabah || 'Sabah') + ' (' + (counts.sabah || 0) + ')' },
      { key: 'ogle', label: (VAKIT_LABELS.ogle || 'Öğle') + ' (' + (counts.ogle || 0) + ')' },
      { key: 'ikindi', label: (VAKIT_LABELS.ikindi || 'İkindi') + ' (' + (counts.ikindi || 0) + ')' },
      { key: 'aksam', label: (VAKIT_LABELS.aksam || 'Akşam') + ' (' + (counts.aksam || 0) + ')' },
      { key: 'yatsi', label: (VAKIT_LABELS.yatsi || 'Yatsı') + ' (' + (counts.yatsi || 0) + ')' }
    ];

    filterTabs.innerHTML = '';
    tabsDef.forEach(function (t) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = t.key === eduState.activeTab ? 'edu-tab-btn active' : 'edu-tab-btn';
      btn.textContent = t.label;
      btn.addEventListener('click', function () {
        eduState.activeTab = t.key;
        eduState.pageIndex = 0;
        renderEducatorReport();
      });
      filterTabs.appendChild(btn);
    });

    const filtered = eduState.activeTab === 'all'
      ? allRecords
      : allRecords.filter(function (r) { return r.vakitKey === eduState.activeTab; });

    const totalPages = Math.max(1, Math.ceil(filtered.length / eduState.pageSize));
    if (eduState.pageIndex >= totalPages) eduState.pageIndex = totalPages - 1;

    pageTabs.innerHTML = '';
    if (totalPages > 1) {
      pageTabs.classList.remove('hidden');
      for (let i = 0; i < totalPages; i += 1) {
        const pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.className = i === eduState.pageIndex ? 'edu-tab-btn active' : 'edu-tab-btn';
        pBtn.textContent = fmt(UI.tabPageTpl, { n: i + 1 });
        pBtn.addEventListener('click', function () {
          eduState.pageIndex = i;
          renderEducatorReport();
        });
        pageTabs.appendChild(pBtn);
      }
    } else {
      pageTabs.classList.add('hidden');
    }

    const startIdx = eduState.pageIndex * eduState.pageSize;
    const pageItems = filtered.slice(startIdx, startIdx + eduState.pageSize);

    list.innerHTML = '';
    if (!pageItems.length) {
      list.innerHTML = '<p style="margin:6px 0;font-size:var(--label-size);color:var(--on-surface-variant);">' + escapeHtml(UI.noRecordsInTab) + '</p>';
    } else {
      pageItems.forEach(function (rec) {
        const dFormatted = rec.prayerDate.split('-').reverse().join('.');
        const vLabel = VAKIT_LABELS[rec.vakitKey] || rec.vakitKey;
        const sLabel = STATUS_LABELS[rec.statusKey] || '';
        const pendingTag = rec.synced === false
          ? '<span class="score-badge" style="background:rgba(245,158,11,0.16);color:#b45309;">' + escapeHtml(UI.localPendingBadge) + '</span>'
          : '';
        const row = document.createElement('div');
        row.className = 'record-row';
        row.innerHTML =
          '<span class="record-row-left">' + escapeHtml(dFormatted + ' · ' + vLabel + ' · ' + rec.prayerTime) + '</span>' +
          '<span class="record-row-right">' +
            '<span style="color:var(--on-surface-variant);font-size:0.72rem;">' + escapeHtml(sLabel) + '</span>' +
            pendingTag +
            '<span class="score-badge ' + getScoreBadgeClass(rec.score) + '">' + escapeHtml(fmt(UI.ptsShortTpl, { score: rec.score })) + '</span>' +
          '</span>';
        list.appendChild(row);
      });
    }

    const tabScore = filtered.reduce(function (acc, item) { return acc + item.score; }, 0);
    if (eduState.activeTab === 'all') {
      totalBar.innerHTML =
        '<span>' + escapeHtml(fmt(UI.totalScoreLeftTpl, { n: allRecords.length })) + '</span>' +
        '<span>' + escapeHtml(fmt(UI.totalScoreRightTpl, { score: report.totalScore })) + '</span>';
    } else {
      totalBar.innerHTML =
        '<span>' + escapeHtml(fmt(UI.tabScoreLeftTpl, { tabScore: tabScore })) + '</span>' +
        '<span>' + escapeHtml(fmt(UI.totalScoreRightTpl, { score: report.totalScore })) + '</span>';
    }
    card.classList.remove('hidden');
  }

  async function exportEducatorPdf() {
    const UI = I18N.ui || {};
    if (!eduState.report || !eduState.report.profile) return;
    const statusEl = el('eduPdfStatus');
    const errEl = el('eduError');
    const pdfBtn = el('eduPdfBtn');
    if (statusEl) statusEl.textContent = '';
    if (errEl) errEl.textContent = '';

    if (!window.NamazAndroid) {
      if (errEl) errEl.textContent = UI.pdfNotReady;
      return;
    }
    if (pdfBtn) pdfBtn.disabled = true;
    if (statusEl) statusEl.textContent = UI.pdfPreparing;
    try {
      const code = eduState.report.profile.code;
      const res = await callAndroidAsync('exportStudentPdfAsync', [code, CURRENT_LANG], 'exportStudentPdf', [code, CURRENT_LANG]);
      if (res && res.ok) {
        if (statusEl) statusEl.textContent = res.message || UI.pdfCreated;
      } else {
        if (statusEl) statusEl.textContent = '';
        if (errEl) {
          const errCode = res ? res.error : '';
          if (errCode === 'CLOUD_UNAVAILABLE' || errCode === 'CLOUD_TIMEOUT' || errCode === 'CLOUD_PERMISSION_DENIED') {
            errEl.textContent = UI.errCloudUnavailable;
          } else if (errCode === 'CODE_NOT_FOUND') {
            errEl.textContent = UI.errCloudUserNotFound;
          } else {
            errEl.textContent = errCode || UI.errPdfCreate;
          }
        }
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = '';
      if (errEl) errEl.textContent = UI.errPdfException;
    } finally {
      if (pdfBtn) pdfBtn.disabled = false;
    }
  }

  function initApp() {
    savePreferredLanguageLocal(CURRENT_LANG);
    restoreState();
    applyTheme(appState.darkMode);
    applyGender(appState.gender);
    applyFontScale(appState.fontScale);
    applyAudioMode(appState.audioMode);
    applySpeed(appState.speed);
    applyLayerToggles();
    bindEvents();
    window.addEventListener('online', triggerBackgroundSync);
    window.addEventListener('focus', function () {
      if (appState.currentView === 'namazKayitView') refreshKayitEligibility();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && appState.currentView === 'namazKayitView') {
        refreshKayitEligibility();
      }
    });
    function cleanupOnUnload() {
      try { persistNavState(true); } catch (e) {}
      try { clearPlaybackTimers(); } catch (e) {}
      try { stopSpeech(); } catch (e) {}
      if (__kayitEligibilityTimer) {
        clearInterval(__kayitEligibilityTimer);
        __kayitEligibilityTimer = null;
      }
      if (__syncBannerTimer) {
        clearTimeout(__syncBannerTimer);
        __syncBannerTimer = null;
      }
    }
    window.addEventListener('unhandledrejection', function (ev) {
      try { ev.preventDefault(); } catch (e) {}
    });
    window.addEventListener('beforeunload', cleanupOnUnload);
    window.addEventListener('pagehide', cleanupOnUnload);
    triggerBackgroundSync();
    if (!restoreNavState()) {
      showView('homeView');
    }
    navStateReady = true;
    persistNavState(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
