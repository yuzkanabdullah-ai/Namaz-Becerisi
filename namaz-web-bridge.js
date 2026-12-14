(function () {
  'use strict';

  if (window.NamazAndroid) return;

  var STORE_KEY = 'namaz_becerisi_web_store_v1';
  var FIREBASE_CONFIG = {
    projectId: 'namazbecerisi-10708',
    appId: '1:876115385998:web:032d64f598be22a61a73df',
    storageBucket: 'namazbecerisi-10708.firebasestorage.app',
    apiKey: 'AIzaSyB8fKEIkaoYSiZqRQqW953K3Udn4GRGxwM',
    authDomain: 'namazbecerisi-10708.firebaseapp.com',
    messagingSenderId: '876115385998',
    measurementId: 'G-JJKRJHCH4D'
  };

  var cloudDbInstance = null;
  function getCloudDb() {
    if (cloudDbInstance) return cloudDbInstance;
    if (typeof window.firebase === 'undefined' || typeof window.firebase.firestore !== 'function') {
      return null;
    }
    try {
      if (!window.firebase.apps || window.firebase.apps.length === 0) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      cloudDbInstance = window.firebase.firestore();
      return cloudDbInstance;
    } catch (e) {
      return null;
    }
  }

  function resolveWebCallback(callbackId, obj) {
    var payload = JSON.stringify(obj);
    setTimeout(function () {
      if (typeof window.__namazResolveCallback === 'function') {
        window.__namazResolveCallback(callbackId, payload);
      }
    }, 0);
  }

  function mapCloudErrorCode(err, fallback) {
    if (!err) return fallback;
    var msg = String(err.message || '');
    if (
      msg === 'CODE_NOT_FOUND' ||
      msg === 'DUPLICATE_PRAYER' ||
      msg === 'CODE_COLLISION' ||
      msg === 'INVALID_NAME' ||
      msg === 'INVALID_BIRTHDATE' ||
      msg === 'INVALID_CODE_FORMAT' ||
      msg === 'INVALID_VAKIT' ||
      msg === 'INVALID_DATE' ||
      msg === 'INVALID_TIME' ||
      msg === 'CLOUD_PERMISSION_DENIED' ||
      msg === 'CLOUD_UNAVAILABLE' ||
      msg === 'CLOUD_TIMEOUT'
    ) {
      return msg;
    }
    var code = String(err.code || '').toLowerCase();
    if (code === 'already-exists' || code.indexOf('already-exists') !== -1) return 'DUPLICATE_PRAYER';
    if (code === 'permission-denied' || code.indexOf('permission-denied') !== -1 || code === 'unauthenticated' || /permission/i.test(msg)) {
      return 'CLOUD_PERMISSION_DENIED';
    }
    if (code === 'unavailable' || code === 'deadline-exceeded' || code.indexOf('unavailable') !== -1 || code.indexOf('deadline-exceeded') !== -1) {
      return 'CLOUD_UNAVAILABLE';
    }
    return fallback;
  }

  function localizedPrayerName(vakitKey, isEn) {
    if (vakitKey === 'sabah') return isEn ? 'Fajr' : 'Sabah';
    if (vakitKey === 'ogle') return isEn ? 'Dhuhr' : 'Öğle';
    if (vakitKey === 'ikindi') return isEn ? 'Asr' : 'İkindi';
    if (vakitKey === 'aksam') return isEn ? 'Maghrib' : 'Akşam';
    if (vakitKey === 'yatsi') return isEn ? 'Isha' : 'Yatsı';
    return vakitKey;
  }

  function localizedStatusLabel(statusKey, isEn) {
    if (statusKey === 'on_time_30') return isEn ? 'On Time (100)' : 'Vaktinde (İlk 30 dk)';
    if (statusKey === 'in_time') return isEn ? 'In Window (80)' : 'Geç (Vakit İçinde)';
    if (statusKey === 'qada') return isEn ? 'Qada (50)' : 'Kaza (Vakit Dışı)';
    return statusKey;
  }

  var CALC_METHODS = [
    { id: 'DIYANET', labelTr: 'Diyanet İşleri Başkanlığı', labelEn: 'Diyanet (Turkey / Europe)', fajrAngle: 18.0, ishaAngle: 17.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 5.0, maghribTemkinMin: 7.0, sunriseTemkinMin: -7.0, asrTemkinMin: 4.0 },
    { id: 'MWL', labelTr: 'Dünya İslam Birliği (MWL)', labelEn: 'Muslim World League (MWL)', fajrAngle: 18.0, ishaAngle: 17.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'ISNA', labelTr: 'ISNA (Kuzey Amerika)', labelEn: 'ISNA (North America)', fajrAngle: 15.0, ishaAngle: 15.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'UMM_AL_QURA', labelTr: "Ümmü'l-Kura (Mekke)", labelEn: 'Umm al-Qura (Makkah)', fajrAngle: 18.5, ishaAngle: 0.0, ishaOffsetMinutes: 90, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'EGYPTIAN', labelTr: 'Mısır Genel Kurumu', labelEn: 'Egyptian General Authority', fajrAngle: 19.5, ishaAngle: 17.5, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'KARACHI', labelTr: 'Karachi İslam Bilimleri', labelEn: 'Univ. of Islamic Sciences, Karachi', fajrAngle: 18.0, ishaAngle: 18.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'SINGAPORE', labelTr: 'Singapur / Malezya (MUIS)', labelEn: 'Singapore / Malaysia (MUIS)', fajrAngle: 20.0, ishaAngle: 18.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'DUBAI', labelTr: 'Dubai / BAE', labelEn: 'Dubai / UAE', fajrAngle: 18.2, ishaAngle: 18.2, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'KUWAIT', labelTr: 'Kuveyt', labelEn: 'Kuwait', fajrAngle: 18.0, ishaAngle: 17.5, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'QATAR', labelTr: 'Katar', labelEn: 'Qatar', fajrAngle: 18.0, ishaAngle: 0.0, ishaOffsetMinutes: 90, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 },
    { id: 'TEHRAN', labelTr: 'Tahran', labelEn: 'Tehran', fajrAngle: 17.7, ishaAngle: 14.0, ishaOffsetMinutes: null, dhuhrTemkinMin: 1.0, maghribTemkinMin: 1.0 }
  ];

  var FALLBACK_CATALOG = {
    countries: [
      {
        code: 'TR',
        nameTr: 'Türkiye',
        nameEn: 'Turkey',
        calcMethod: 'DIYANET',
        provinces: [
          {
            name: 'İstanbul',
            tz: 'Europe/Istanbul',
            lat: 41.0082,
            lng: 28.9784,
            districts: [{ name: 'Fatih', lat: 41.0204, lng: 28.9491 }]
          }
        ]
      }
    ]
  };

  function getCatalog() {
    if (window.__NAMAZ_LOCATIONS_CATALOG__ && Array.isArray(window.__NAMAZ_LOCATIONS_CATALOG__.countries)) {
      return window.__NAMAZ_LOCATIONS_CATALOG__;
    }
    return FALLBACK_CATALOG;
  }

  function methodFromId(raw) {
    if (!raw || !String(raw).trim()) return CALC_METHODS[0];
    var upper = String(raw).trim().toUpperCase();
    for (var i = 0; i < CALC_METHODS.length; i += 1) {
      if (CALC_METHODS[i].id === upper) return CALC_METHODS[i];
    }
    return CALC_METHODS[1];
  }

  function resolveCalcMethodForCountry(countryCode) {
    var cc = String(countryCode || '').trim().toUpperCase();
    if (['TR', 'CY', 'AZ', 'DE', 'AT', 'NL', 'BE', 'CH', 'FR', 'DK', 'SE', 'NO', 'BA', 'XK', 'AL', 'MK', 'BG'].indexOf(cc) !== -1) return 'DIYANET';
    if (['US', 'CA', 'MX'].indexOf(cc) !== -1) return 'ISNA';
    if (['SA', 'YE', 'OM'].indexOf(cc) !== -1) return 'UMM_AL_QURA';
    if (cc === 'AE') return 'DUBAI';
    if (cc === 'KW') return 'KUWAIT';
    if (cc === 'QA') return 'QATAR';
    if (['EG', 'SD', 'LY', 'SY', 'LB', 'JO', 'PS', 'IQ', 'DZ', 'MA', 'TN', 'SO', 'NG', 'KE', 'ZA'].indexOf(cc) !== -1) return 'EGYPTIAN';
    if (['PK', 'IN', 'BD', 'AF'].indexOf(cc) !== -1) return 'KARACHI';
    if (['SG', 'MY', 'ID', 'BN'].indexOf(cc) !== -1) return 'SINGAPORE';
    if (cc === 'IR') return 'TEHRAN';
    return 'MWL';
  }

  function defaultLocation() {
    return {
      countryCode: 'TR',
      countryNameTr: 'Türkiye',
      countryNameEn: 'Turkey',
      province: 'İstanbul',
      district: 'Fatih',
      lat: 41.0204,
      lng: 28.9491,
      tz: 'Europe/Istanbul',
      calcMethod: 'DIYANET',
      isCustom: false
    };
  }

  function normalizeLangCode(langRaw) {
    var candidate = String(langRaw || '').trim().toLowerCase();
    return /^[a-z]{2,5}(-[a-z]{2,4})?$/.test(candidate) ? candidate : 'tr';
  }

  function normalizeRetiredCodes(rawArr, legacyArr) {
    var seen = {};
    var out = [];
    if (Array.isArray(rawArr)) {
      for (var i = 0; i < rawArr.length; i += 1) {
        var c = String(rawArr[i] || '').trim();
        if (/^\d{10}$/.test(c) && !seen[c]) {
          seen[c] = true;
          out.push(c);
        }
      }
    }
    if (Array.isArray(legacyArr)) {
      for (var j = 0; j < legacyArr.length; j += 1) {
        var lc = legacyArr[j] && legacyArr[j].code ? String(legacyArr[j].code).trim() : '';
        if (/^\d{10}$/.test(lc) && !seen[lc]) {
          seen[lc] = true;
          out.push(lc);
        }
      }
    }
    return out;
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var loc = parsed.selectedLocation || defaultLocation();
          if (!loc.calcMethod) loc.calcMethod = resolveCalcMethodForCountry(loc.countryCode);
          var loadedStore = {
            preferredLanguage: normalizeLangCode(parsed.preferredLanguage || 'tr'),
            calcMethodMode: parsed.calcMethodMode ? String(parsed.calcMethodMode).toUpperCase() : 'AUTO',
            selectedLocation: loc,
            profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
            records: Array.isArray(parsed.records) ? parsed.records : [],
            pendingDeletes: Array.isArray(parsed.pendingDeletes) ? parsed.pendingDeletes : [],
            locallyDeletedRecords: Array.isArray(parsed.locallyDeletedRecords) ? parsed.locallyDeletedRecords : [],
            locallyDeletedCodes: normalizeRetiredCodes(parsed.locallyDeletedCodes, parsed.pendingUserDeletes),
            stuckDeletesCleanedV1: parsed.stuckDeletesCleanedV1 === true
          };
          if (!loadedStore.stuckDeletesCleanedV1) {
            if (loadedStore.pendingDeletes.length > 0) {
              for (var sd = 0; sd < loadedStore.pendingDeletes.length; sd += 1) {
                var sItem = loadedStore.pendingDeletes[sd];
                var exists = loadedStore.locallyDeletedRecords.some(function (x) {
                  return x.code === sItem.code && (
                    x.recordId === sItem.recordId ||
                    (sItem.prayerDate && sItem.vakitKey && x.prayerDate === sItem.prayerDate && x.vakitKey === sItem.vakitKey)
                  );
                });
                if (!exists) loadedStore.locallyDeletedRecords.push(sItem);
              }
              loadedStore.pendingDeletes = [];
            }
            loadedStore.stuckDeletesCleanedV1 = true;
            try { localStorage.setItem(STORE_KEY, JSON.stringify(loadedStore)); } catch (e2) {}
          }
          return loadedStore;
        }
      }
    } catch (e) {}
    return {
      preferredLanguage: 'tr',
      calcMethodMode: 'AUTO',
      selectedLocation: defaultLocation(),
      profiles: [],
      records: [],
      pendingDeletes: [],
      locallyDeletedRecords: [],
      locallyDeletedCodes: [],
      stuckDeletesCleanedV1: true
    };
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function getEffectiveCalcMethod(store) {
    if (!store.calcMethodMode || store.calcMethodMode === 'AUTO') {
      return (store.selectedLocation && store.selectedLocation.calcMethod)
        ? store.selectedLocation.calcMethod
        : resolveCalcMethodForCountry(store.selectedLocation && store.selectedLocation.countryCode);
    }
    return methodFromId(store.calcMethodMode).id;
  }

  function dtr(d) { return d * Math.PI / 180.0; }
  function rtd(r) { return r * 180.0 / Math.PI; }
  function dsin(d) { return Math.sin(dtr(d)); }
  function dcos(d) { return Math.cos(dtr(d)); }
  function dtan(d) { return Math.tan(dtr(d)); }
  function darcsin(x) { return rtd(Math.asin(Math.max(-1.0, Math.min(1.0, x)))); }
  function darccos(x) { return rtd(Math.acos(Math.max(-1.0, Math.min(1.0, x)))); }
  function darctan2(y, x) { return rtd(Math.atan2(y, x)); }
  function darccot(x) { return rtd(Math.atan(1.0 / x)); }
  function fixAngle(a) { return a - 360.0 * Math.floor(a / 360.0); }
  function fixHour(h) { return h - 24.0 * Math.floor(h / 24.0); }
  function timeDiff(t1, t2) { return fixHour(t2 - t1); }

  function julianDate(year, month, day) {
    var y = year;
    var m = month;
    if (m <= 2) { y -= 1; m += 12; }
    var a = Math.floor(y / 100.0);
    var b = 2.0 - a + Math.floor(a / 4.0);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
  }

  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * d);
    var q = fixAngle(280.459 + 0.98564736 * d);
    var l = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2.0 * g));
    var e = 23.439 - 0.00000036 * d;
    var ra = darctan2(dcos(e) * dsin(l), dcos(l)) / 15.0;
    var eqT = q / 15.0 - fixHour(ra);
    var decl = darcsin(dsin(e) * dsin(l));
    return { decl: decl, eqT: eqT };
  }

  function midDay(jd) {
    return fixHour(12.0 - sunPosition(jd).eqT);
  }

  function sunAngleTimeSafe(jd, angle, t, lat, ccw) {
    var pos = sunPosition(jd + t);
    var noon = midDay(jd + t);
    var denom = dcos(pos.decl) * dcos(lat);
    var cosT = Math.abs(denom) < 1e-9 ? 2.0 : (-dsin(angle) - dsin(pos.decl) * dsin(lat)) / denom;
    var isValid = cosT >= -1.0 && cosT <= 1.0;
    var clamped = Math.max(-1.0, Math.min(1.0, cosT));
    var diff = darccos(clamped) / 15.0;
    return { time: noon + (ccw ? -diff : diff), valid: isValid };
  }

  function asrTime(jd, t, lat) {
    var pos = sunPosition(jd + t);
    var angle = -darccot(1.0 + dtan(Math.abs(lat - pos.decl)));
    return sunAngleTimeSafe(jd, angle, t, lat, false).time;
  }

  function getTzOffsetMinutes(utcMillis, timeZoneId) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZoneId,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date(utcMillis));
      var map = {};
      for (var i = 0; i < parts.length; i += 1) {
        map[parts[i].type] = parts[i].value;
      }
      var hh = parseInt(map.hour === '24' ? '0' : map.hour, 10);
      var asUtc = Date.UTC(
        parseInt(map.year, 10),
        parseInt(map.month, 10) - 1,
        parseInt(map.day, 10),
        hh,
        parseInt(map.minute, 10),
        parseInt(map.second, 10)
      );
      return Math.round((asUtc - utcMillis) / 60000);
    } catch (e) {
      return 180;
    }
  }

  function zonedTimeToMillis(year, month, day, totalMinutes, timeZoneId) {
    var approxUtc = Date.UTC(year, month - 1, day, 0, 0, 0) + totalMinutes * 60000;
    var offset1 = getTzOffsetMinutes(approxUtc, timeZoneId);
    var guess1 = approxUtc - offset1 * 60000;
    var offset2 = getTzOffsetMinutes(guess1, timeZoneId);
    return approxUtc - offset2 * 60000;
  }

  function toMethodMinutes(hourDecimal, method) {
    if (method && method.id === 'DIYANET') {
      var dMins = Math.floor(hourDecimal * 60.0 + 21.0 / 60.0);
      return ((dMins % 1440) + 1440) % 1440;
    }
    return toRoundedMinutes(hourDecimal);
  }

  function toRoundedMinutes(hourDecimal) {
    var mins = Math.round(hourDecimal * 60.0);
    return ((mins % 1440) + 1440) % 1440;
  }

  function formatMinutes(totalMinutes) {
    var h = Math.floor(totalMinutes / 60) % 24;
    var m = totalMinutes % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function todayIsoInTimeZone(timeZoneId, nowMillis) {
    var ms = typeof nowMillis === 'number' ? nowMillis : Date.now();
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: timeZoneId,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date(ms));
    } catch (e) {
      var d = new Date(ms);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  function shiftDateIso(dateIso, deltaDays) {
    var parts = dateIso.split('-');
    var d = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10) + deltaDays));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function calculateForDate(dateIso, lat, lng, timeZoneId, calcMethodId) {
    var method = methodFromId(calcMethodId);
    var parts = dateIso.split('-');
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);

    var noonUtc = Date.UTC(year, month - 1, day, 12, 0, 0);
    var tzHours = getTzOffsetMinutes(noonUtc, timeZoneId) / 60.0;
    var jd = julianDate(year, month, day) - lng / (15.0 * 24.0);

    var imsakT = 5.0 / 24.0;
    var gunesT = 6.0 / 24.0;
    var ogleT = 12.0 / 24.0;
    var ikindiT = 15.0 / 24.0;
    var aksamT = 18.0 / 24.0;
    var yatsiT = 19.5 / 24.0;

    var imsakValid = true;
    var yatsiValid = true;

    for (var i = 0; i < 2; i += 1) {
      var imsakRes = sunAngleTimeSafe(jd, method.fajrAngle, imsakT, lat, true);
      imsakT = imsakRes.time / 24.0;
      imsakValid = imsakRes.valid;

      gunesT = sunAngleTimeSafe(jd, 0.833, gunesT, lat, true).time / 24.0;
      ogleT = midDay(jd + ogleT) / 24.0;
      ikindiT = asrTime(jd, ikindiT, lat) / 24.0;
      aksamT = sunAngleTimeSafe(jd, 0.833, aksamT, lat, false).time / 24.0;

      if (method.ishaOffsetMinutes === null) {
        var yatsiRes = sunAngleTimeSafe(jd, method.ishaAngle, yatsiT, lat, false);
        yatsiT = yatsiRes.time / 24.0;
        yatsiValid = yatsiRes.valid;
      }
    }

    var tzLngShift = tzHours - lng / 15.0;
    var imsakHour = fixHour(imsakT * 24.0 + tzLngShift);
    var gunesHour = fixHour(gunesT * 24.0 + tzLngShift + (method.sunriseTemkinMin || 0) / 60.0);
    var ogleHour = fixHour(ogleT * 24.0 + tzLngShift + method.dhuhrTemkinMin / 60.0);
    var ikindiHour = fixHour(ikindiT * 24.0 + tzLngShift + (method.asrTemkinMin || 0) / 60.0);
    var aksamHour = fixHour(aksamT * 24.0 + tzLngShift + method.maghribTemkinMin / 60.0);
    var yatsiHour = method.ishaOffsetMinutes !== null
      ? fixHour(aksamHour + method.ishaOffsetMinutes / 60.0)
      : fixHour(yatsiT * 24.0 + tzLngShift);

    var nightHours = fixHour(gunesHour - aksamHour);
    if (!imsakValid || (Math.abs(lat) >= 48.0 && timeDiff(imsakHour, gunesHour) > (method.fajrAngle / 60.0) * nightHours)) {
      imsakHour = fixHour(gunesHour - (method.fajrAngle / 60.0) * nightHours);
    }
    if (method.ishaOffsetMinutes === null && (!yatsiValid || (Math.abs(lat) >= 48.0 && timeDiff(aksamHour, yatsiHour) > (method.ishaAngle / 60.0) * nightHours))) {
      yatsiHour = fixHour(aksamHour + (method.ishaAngle / 60.0) * nightHours);
    }

    var imsakMin = toMethodMinutes(imsakHour, method);
    var gunesMin = toMethodMinutes(gunesHour, method);
    var ogleMin = toMethodMinutes(ogleHour, method);
    var ikindiMin = toMethodMinutes(ikindiHour, method);
    var aksamMin = toMethodMinutes(aksamHour, method);
    var yatsiMin = toMethodMinutes(yatsiHour, method);
    var yatsiOffsetMin = yatsiMin < aksamMin ? yatsiMin + 1440 : yatsiMin;

    return {
      dateIso: dateIso,
      timeZoneId: timeZoneId,
      calcMethod: method.id,
      imsak: formatMinutes(imsakMin),
      gunes: formatMinutes(gunesMin),
      ogle: formatMinutes(ogleMin),
      ikindi: formatMinutes(ikindiMin),
      aksam: formatMinutes(aksamMin),
      yatsi: formatMinutes(yatsiMin),
      imsakMillis: zonedTimeToMillis(year, month, day, imsakMin, timeZoneId),
      gunesMillis: zonedTimeToMillis(year, month, day, gunesMin, timeZoneId),
      ogleMillis: zonedTimeToMillis(year, month, day, ogleMin, timeZoneId),
      ikindiMillis: zonedTimeToMillis(year, month, day, ikindiMin, timeZoneId),
      aksamMillis: zonedTimeToMillis(year, month, day, aksamMin, timeZoneId),
      yatsiMillis: zonedTimeToMillis(year, month, day, yatsiOffsetMin, timeZoneId)
    };
  }

  function evaluateScore(vakitKey, prayerDateIso, prayerTimeHm, lat, lng, timeZoneId, calcMethodId) {
    var dParts = prayerDateIso.split('-');
    var tParts = prayerTimeHm.split(':');
    var year = parseInt(dParts[0], 10);
    var month = parseInt(dParts[1], 10);
    var day = parseInt(dParts[2], 10);
    var hour = parseInt(tParts[0], 10);
    var minute = parseInt(tParts[1], 10);

    var performedMillis = zonedTimeToMillis(year, month, day, hour * 60 + minute, timeZoneId);
    var todayTimes = calculateForDate(prayerDateIso, lat, lng, timeZoneId, calcMethodId);

    var startMillis, endMillis, startLabel, endLabel;
    if (vakitKey === 'sabah') {
      startMillis = todayTimes.imsakMillis;
      endMillis = todayTimes.gunesMillis;
      startLabel = todayTimes.imsak;
      endLabel = todayTimes.gunes;
    } else if (vakitKey === 'ogle') {
      startMillis = todayTimes.ogleMillis;
      endMillis = todayTimes.ikindiMillis;
      startLabel = todayTimes.ogle;
      endLabel = todayTimes.ikindi;
    } else if (vakitKey === 'ikindi') {
      startMillis = todayTimes.ikindiMillis;
      endMillis = todayTimes.aksamMillis;
      startLabel = todayTimes.ikindi;
      endLabel = todayTimes.aksam;
    } else if (vakitKey === 'aksam') {
      startMillis = todayTimes.aksamMillis;
      endMillis = todayTimes.yatsiMillis;
      startLabel = todayTimes.aksam;
      endLabel = todayTimes.yatsi;
    } else if (vakitKey === 'yatsi') {
      if (performedMillis < todayTimes.imsakMillis) {
        var prevIso = shiftDateIso(prayerDateIso, -1);
        var prevTimes = calculateForDate(prevIso, lat, lng, timeZoneId, calcMethodId);
        startMillis = prevTimes.yatsiMillis;
        endMillis = todayTimes.imsakMillis;
        startLabel = prevTimes.yatsi;
        endLabel = todayTimes.imsak;
      } else {
        var nextIso = shiftDateIso(prayerDateIso, 1);
        var nextTimes = calculateForDate(nextIso, lat, lng, timeZoneId, calcMethodId);
        startMillis = todayTimes.yatsiMillis;
        endMillis = nextTimes.imsakMillis;
        startLabel = todayTimes.yatsi;
        endLabel = nextTimes.imsak;
      }
    } else {
      startMillis = todayTimes.ogleMillis;
      endMillis = todayTimes.ikindiMillis;
      startLabel = todayTimes.ogle;
      endLabel = todayTimes.ikindi;
    }

    var thirtyMinLater = startMillis + 30 * 60000;
    if (performedMillis >= startMillis && performedMillis <= thirtyMinLater) {
      return { score: 100, statusKey: 'on_time_30', vakitStartTime: startLabel, vakitEndTime: endLabel };
    }
    if (performedMillis > thirtyMinLater && performedMillis < endMillis) {
      return { score: 80, statusKey: 'in_time', vakitStartTime: startLabel, vakitEndTime: endLabel };
    }
    return { score: 50, statusKey: 'qada', vakitStartTime: startLabel, vakitEndTime: endLabel };
  }

  function getEligibilityForNow(lat, lng, timeZoneId, calcMethodId, nowMillis) {
    var ms = typeof nowMillis === 'number' ? nowMillis : Date.now();
    var todayIso = todayIsoInTimeZone(timeZoneId, ms);
    var times = calculateForDate(todayIso, lat, lng, timeZoneId, calcMethodId);
    var currentVakit = null;
    var previousQadaVakit = null;

    if (ms < times.imsakMillis) {
      currentVakit = null;
      previousQadaVakit = null;
    } else if (ms < times.gunesMillis) {
      currentVakit = 'sabah';
      previousQadaVakit = null;
    } else if (ms < times.ogleMillis) {
      currentVakit = null;
      previousQadaVakit = 'sabah';
    } else if (ms < times.ikindiMillis) {
      currentVakit = 'ogle';
      previousQadaVakit = 'sabah';
    } else if (ms < times.aksamMillis) {
      currentVakit = 'ikindi';
      previousQadaVakit = 'ogle';
    } else if (ms < times.yatsiMillis) {
      currentVakit = 'aksam';
      previousQadaVakit = 'ikindi';
    } else {
      currentVakit = 'yatsi';
      previousQadaVakit = 'aksam';
    }

    var allowed = [];
    if (previousQadaVakit) allowed.push(previousQadaVakit);
    if (currentVakit) allowed.push(currentVakit);

    return {
      todayIso: todayIso,
      currentVakit: currentVakit,
      previousQadaVakit: previousQadaVakit,
      allowedVakits: allowed
    };
  }

  function validateAndEvaluatePrayer(vakitKey, prayerDateIso, prayerTimeHm, lat, lng, timeZoneId, calcMethodId, nowMillis) {
    var ms = typeof nowMillis === 'number' ? nowMillis : Date.now();
    var elig = getEligibilityForNow(lat, lng, timeZoneId, calcMethodId, ms);
    if (prayerDateIso < elig.todayIso) return { ok: false, error: 'PAST_DATE_NOT_ALLOWED' };
    if (prayerDateIso > elig.todayIso) return { ok: false, error: 'FUTURE_DATE_NOT_ALLOWED' };

    var dParts = prayerDateIso.split('-');
    var tParts = prayerTimeHm.split(':');
    var performedMillis = zonedTimeToMillis(
      parseInt(dParts[0], 10),
      parseInt(dParts[1], 10),
      parseInt(dParts[2], 10),
      parseInt(tParts[0], 10) * 60 + parseInt(tParts[1], 10),
      timeZoneId
    );
    if (performedMillis > ms + 60000) {
      return { ok: false, error: 'FUTURE_TIME_NOT_ALLOWED' };
    }

    if (elig.allowedVakits.indexOf(vakitKey) === -1) {
      var order = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'];
      var targetIdx = order.indexOf(vakitKey);
      var pivotIdx = elig.currentVakit
        ? order.indexOf(elig.currentVakit)
        : (elig.previousQadaVakit ? order.indexOf(elig.previousQadaVakit) : -1);
      var errCode = (pivotIdx < 0 || targetIdx > pivotIdx)
        ? 'FUTURE_PRAYER_NOT_ALLOWED'
        : 'OLD_QADA_NOT_ALLOWED';
      return { ok: false, error: errCode };
    }

    var todayTimes = calculateForDate(prayerDateIso, lat, lng, timeZoneId, calcMethodId);
    var vakitStartMillis = vakitKey === 'sabah' ? todayTimes.imsakMillis
      : vakitKey === 'ogle' ? todayTimes.ogleMillis
      : vakitKey === 'ikindi' ? todayTimes.ikindiMillis
      : vakitKey === 'aksam' ? todayTimes.aksamMillis
      : todayTimes.yatsiMillis;

    if (performedMillis < vakitStartMillis) {
      return { ok: false, error: 'TIME_BEFORE_VAKIT_START' };
    }

    return {
      ok: true,
      eval: evaluateScore(vakitKey, prayerDateIso, prayerTimeHm, lat, lng, timeZoneId, calcMethodId)
    };
  }

  function normalizeSearch(s) {
    return String(s || '')
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i')
      .replace(/İ/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');
  }

  function findCountryMeta(countryCode) {
    var cc = String(countryCode || '').trim().toUpperCase();
    var countries = getCatalog().countries || [];
    for (var i = 0; i < countries.length; i += 1) {
      if (countries[i].code && countries[i].code.toUpperCase() === cc) {
        return countries[i];
      }
    }
    return null;
  }

  function findNearestTimeZone(countryCode, lat, lng) {
    var cc = String(countryCode || '').trim().toUpperCase();
    var countries = getCatalog().countries || [];
    var bestTz = '';
    var bestDist = Infinity;
    for (var i = 0; i < countries.length; i += 1) {
      var cObj = countries[i];
      var sameCountry = cc && cObj.code && cObj.code.toUpperCase() === cc;
      if (cc && !sameCountry) continue;
      var provinces = cObj.provinces || [];
      for (var j = 0; j < provinces.length; j += 1) {
        var pObj = provinces[j];
        var d = (pObj.lat - lat) * (pObj.lat - lat) + (pObj.lng - lng) * (pObj.lng - lng);
        if (d < bestDist) {
          bestDist = d;
          bestTz = pObj.tz || '';
        }
      }
      if (sameCountry && bestTz) return bestTz;
    }
    if (bestTz) return bestTz;
    var offsetHours = Math.max(-12, Math.min(14, Math.round(lng / 15.0)));
    if (offsetHours === 0) return 'UTC';
    return offsetHours > 0 ? ('Etc/GMT-' + offsetHours) : ('Etc/GMT+' + Math.abs(offsetHours));
  }

  function isValidBirthDate(dateStr) {
    var m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dateStr);
    if (!m) return false;
    var day = parseInt(m[1], 10);
    var month = parseInt(m[2], 10);
    var year = parseInt(m[3], 10);
    var now = new Date();
    if (year < 1920 || year > now.getFullYear() || month < 1 || month > 12 || day < 1 || day > 31) return false;
    var d = new Date(year, month - 1, day);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return false;
    return d.getTime() <= now.getTime();
  }

  function isValidIsoDate(dateIso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
    if (!m) return false;
    var year = parseInt(m[1], 10);
    var month = parseInt(m[2], 10);
    var day = parseInt(m[3], 10);
    if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
    var d = new Date(Date.UTC(year, month - 1, day));
    return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
  }

  function isValidTimeHm(timeHm) {
    var m = /^(\d{2}):(\d{2})$/.exec(timeHm);
    if (!m) return false;
    var h = parseInt(m[1], 10);
    var min = parseInt(m[2], 10);
    return h >= 0 && h <= 23 && min >= 0 && min <= 59;
  }

  function generateUnique10DigitCode(existingProfiles) {
    var existing = {};
    for (var i = 0; i < existingProfiles.length; i += 1) {
      existing[existingProfiles[i].code] = true;
    }
    var retired = loadStore().locallyDeletedCodes || [];
    for (var u = 0; u < retired.length; u += 1) {
      if (retired[u]) existing[retired[u]] = true;
    }
    function nextDigit(max) {
      if (window.crypto && window.crypto.getRandomValues) {
        var arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return arr[0] % max;
      }
      return Math.floor(Math.random() * max);
    }
    for (var attempt = 0; attempt < 1000; attempt += 1) {
      var code = String(nextDigit(9) + 1);
      for (var k = 0; k < 9; k += 1) {
        code += String(nextDigit(10));
      }
      if (!existing[code]) return code;
    }
    throw new Error('CODE_GEN_FAILED');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function timesSummaryObj(t) {
    return {
      dateIso: t.dateIso,
      timeZoneId: t.timeZoneId,
      calcMethod: t.calcMethod,
      imsak: t.imsak,
      gunes: t.gunes,
      ogle: t.ogle,
      ikindi: t.ikindi,
      aksam: t.aksam,
      yatsi: t.yatsi
    };
  }

  function isBrowserOnline() {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine !== false;
  }

  function withTimeout(promise, ms, onTimeoutVal) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (!done) {
          done = true;
          if (typeof onTimeoutVal === 'function') resolve(onTimeoutVal());
          else resolve(onTimeoutVal);
        }
      }, ms);
      promise.then(function (res) {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve(res);
        }
      }).catch(function (err) {
        if (!done) {
          done = true;
          clearTimeout(timer);
          reject(err);
        }
      });
    });
  }

  function isTransientCloudError(err) {
    if (!err) return false;
    var mapped = mapCloudErrorCode(err, 'CLOUD_ERROR');
    return mapped === 'CLOUD_UNAVAILABLE' || mapped === 'CLOUD_TIMEOUT';
  }

  function getPendingSyncCountInternal(store) {
    var s = store || loadStore();
    var retired = {};
    var codes = Array.isArray(s.locallyDeletedCodes) ? s.locallyDeletedCodes : [];
    for (var c = 0; c < codes.length; c += 1) retired[codes[c]] = true;
    var pCount = 0;
    var rCount = 0;
    for (var i = 0; i < s.profiles.length; i += 1) {
      if (s.profiles[i].synced === false && !retired[s.profiles[i].code]) pCount += 1;
    }
    for (var j = 0; j < s.records.length; j += 1) {
      if (s.records[j].synced === false && !retired[s.records[j].code]) rCount += 1;
    }
    return pCount + rCount;
  }

  function findLocalProfile(codeRaw) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code === code) return store.profiles[i];
    }
    return null;
  }

  function saveLocalProfile(profile) {
    var store = loadStore();
    var found = false;
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code === profile.code) {
        var existingSynced = store.profiles[i].synced !== false;
        store.profiles[i] = {
          code: profile.code,
          fullName: profile.fullName,
          birthDate: profile.birthDate,
          createdAt: profile.createdAt || store.profiles[i].createdAt || Date.now(),
          synced: existingSynced || (profile.synced !== false)
        };
        found = true;
        break;
      }
    }
    if (!found) {
      store.profiles.push({
        code: profile.code,
        fullName: profile.fullName,
        birthDate: profile.birthDate,
        createdAt: profile.createdAt || Date.now(),
        synced: profile.synced !== false
      });
    }
    saveStore(store);
  }

  function markProfileSynced(codeRaw) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    var changed = false;
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code === code && store.profiles[i].synced === false) {
        store.profiles[i].synced = true;
        changed = true;
      }
    }
    if (changed) saveStore(store);
  }

  function remapLocalProfileCode(oldCodeRaw, newCodeRaw) {
    var oldCode = String(oldCodeRaw || '').trim();
    var newCode = String(newCodeRaw || '').trim();
    if (!oldCode || !newCode || oldCode === newCode) return;
    var store = loadStore();
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code === oldCode) {
        store.profiles[i].code = newCode;
      }
    }
    for (var j = 0; j < store.records.length; j += 1) {
      if (store.records[j].code === oldCode) {
        store.records[j].code = newCode;
      }
    }
    saveStore(store);
  }

  function hasLocalPrayerRecord(codeRaw, dateIso, vakitKey) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    return store.records.some(function (r) {
      return r.code === code && r.prayerDate === dateIso && r.vakitKey === vakitKey;
    });
  }

  function clearMatchingPendingDelete(store, code, prayerDate, vakitKey, recordId) {
    if (Array.isArray(store.pendingDeletes)) {
      store.pendingDeletes = store.pendingDeletes.filter(function (d) {
        if (d.code !== code) return true;
        if (prayerDate && vakitKey && d.prayerDate === prayerDate && d.vakitKey === vakitKey) return false;
        if (recordId && d.recordId === recordId) return false;
        return true;
      });
    }
    if (Array.isArray(store.locallyDeletedRecords)) {
      store.locallyDeletedRecords = store.locallyDeletedRecords.filter(function (d) {
        if (d.code !== code) return true;
        if (prayerDate && vakitKey && d.prayerDate === prayerDate && d.vakitKey === vakitKey) return false;
        if (recordId && d.recordId === recordId) return false;
        return true;
      });
    }
  }

  function saveLocalPrayerRecord(rec) {
    var store = loadStore();
    clearMatchingPendingDelete(store, rec.code, rec.prayerDate, rec.vakitKey, rec.id);
    var idx = -1;
    for (var i = 0; i < store.records.length; i += 1) {
      var item = store.records[i];
      if (item.code === rec.code && item.prayerDate === rec.prayerDate && item.vakitKey === rec.vakitKey) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      if (store.records[idx].synced === false && rec.synced !== false) {
        store.records[idx].synced = true;
      }
    } else {
      store.records.push(Object.assign({}, rec, { synced: rec.synced === true }));
    }
    saveStore(store);
  }

  function upsertSyncedPrayerRecord(rec) {
    var store = loadStore();
    clearMatchingPendingDelete(store, rec.code, rec.prayerDate, rec.vakitKey, rec.id);
    var clean = Object.assign({}, rec, { synced: true });
    var replaced = false;
    for (var i = 0; i < store.records.length; i += 1) {
      var item = store.records[i];
      if (item.code === clean.code && item.prayerDate === clean.prayerDate && item.vakitKey === clean.vakitKey) {
        store.records[i] = clean;
        replaced = true;
        break;
      }
    }
    if (!replaced) store.records.push(clean);
    saveStore(store);
  }

  function markRecordSynced(codeRaw, dateIso, vakitKey) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    var changed = false;
    for (var i = 0; i < store.records.length; i += 1) {
      var item = store.records[i];
      if (item.code === code && item.prayerDate === dateIso && item.vakitKey === vakitKey && item.synced === false) {
        item.synced = true;
        changed = true;
      }
    }
    if (changed) saveStore(store);
  }

  function deleteLocalPrayerRecord(codeRaw, recordIdRaw, prayerDateRaw, vakitKeyRaw) {
    var code = String(codeRaw || '').trim();
    var recordId = String(recordIdRaw || '').trim();
    var prayerDate = String(prayerDateRaw || '').trim();
    var vakitKey = String(vakitKeyRaw || '').trim().toLowerCase();
    if (!/^\d{10}$/.test(code)) {
      return { deleted: false, needsCloudDelete: false, remainingTotalScore: 0, recordId: '' };
    }
    var store = loadStore();
    var matched = [];
    var kept = [];
    for (var i = 0; i < store.records.length; i += 1) {
      var rec = store.records[i];
      var isMatch = rec.code === code && (
        (prayerDate && vakitKey && rec.prayerDate === prayerDate && rec.vakitKey === vakitKey) ||
        (recordId && rec.id === recordId)
      );
      if (isMatch) matched.push(rec);
      else kept.push(rec);
    }
    store.records = kept;

    var resolvedDate = prayerDate || (matched[0] ? matched[0].prayerDate : '');
    var resolvedVakit = vakitKey || (matched[0] ? matched[0].vakitKey : '');
    var canonicalId = (resolvedDate && resolvedVakit)
      ? (resolvedDate + '_' + resolvedVakit)
      : (recordId || (matched[0] ? matched[0].id : ''));

    var parentProfile = null;
    for (var p = 0; p < store.profiles.length; p += 1) {
      if (store.profiles[p].code === code) {
        parentProfile = store.profiles[p];
        break;
      }
    }
    var hasOnlyUnsyncedLocal = matched.length > 0 && matched.every(function (r) { return r.synced === false; });
    var needsCloudDelete = !!canonicalId && !hasOnlyUnsyncedLocal && (!parentProfile || parentProfile.synced !== false);
    if (canonicalId) {
      if (!Array.isArray(store.locallyDeletedRecords)) store.locallyDeletedRecords = [];
      var alreadyTomb = store.locallyDeletedRecords.some(function (d) {
        return d.code === code && (
          d.recordId === canonicalId ||
          (resolvedDate && resolvedVakit && d.prayerDate === resolvedDate && d.vakitKey === resolvedVakit)
        );
      });
      if (!alreadyTomb) {
        store.locallyDeletedRecords.push({
          code: code,
          recordId: canonicalId,
          prayerDate: resolvedDate,
          vakitKey: resolvedVakit,
          deletedAt: Date.now()
        });
      }
    }
    saveStore(store);

    var remainingScore = 0;
    for (var k = 0; k < store.records.length; k += 1) {
      if (store.records[k].code === code) remainingScore += (store.records[k].score || 0);
    }
    return {
      deleted: matched.length > 0 || needsCloudDelete,
      needsCloudDelete: needsCloudDelete,
      remainingTotalScore: remainingScore,
      recordId: canonicalId,
      prayerDate: resolvedDate,
      vakitKey: resolvedVakit
    };
  }

  function enqueuePendingDelete(codeRaw, recordIdRaw, prayerDateRaw, vakitKeyRaw) {
    var code = String(codeRaw || '').trim();
    var recordId = String(recordIdRaw || '').trim();
    if (!/^\d{10}$/.test(code) || !recordId) return;
    var parts = recordId.split('_');
    var resolvedDate = String(prayerDateRaw || '').trim() || parts[0] || '';
    var resolvedVakit = String(vakitKeyRaw || '').trim().toLowerCase() || parts[1] || '';
    var store = loadStore();
    if (!Array.isArray(store.pendingDeletes)) store.pendingDeletes = [];
    var already = store.pendingDeletes.some(function (d) {
      return d.code === code && (
        d.recordId === recordId ||
        (resolvedDate && resolvedVakit && d.prayerDate === resolvedDate && d.vakitKey === resolvedVakit)
      );
    });
    if (!already) {
      store.pendingDeletes.push({
        code: code,
        recordId: recordId,
        prayerDate: resolvedDate,
        vakitKey: resolvedVakit,
        deletedAt: Date.now()
      });
      saveStore(store);
    }
  }

  function removePendingDelete(codeRaw, recordIdRaw) {
    var code = String(codeRaw || '').trim();
    var recordId = String(recordIdRaw || '').trim();
    var store = loadStore();
    if (!Array.isArray(store.pendingDeletes)) return;
    var before = store.pendingDeletes.length;
    store.pendingDeletes = store.pendingDeletes.filter(function (d) {
      return !(d.code === code && d.recordId === recordId);
    });
    if (store.pendingDeletes.length !== before) saveStore(store);
  }

  function markPendingDeleteLocalOnly(codeRaw, recordIdRaw) {
    var code = String(codeRaw || '').trim();
    var recordId = String(recordIdRaw || '').trim();
    var store = loadStore();
    if (!Array.isArray(store.pendingDeletes)) store.pendingDeletes = [];
    if (!Array.isArray(store.locallyDeletedRecords)) store.locallyDeletedRecords = [];
    var matched = [];
    var kept = [];
    for (var i = 0; i < store.pendingDeletes.length; i += 1) {
      var d = store.pendingDeletes[i];
      if (d.code === code && d.recordId === recordId) matched.push(d);
      else kept.push(d);
    }
    var removed = kept.length !== store.pendingDeletes.length;
    store.pendingDeletes = kept;

    var itemsToAdd = matched.slice();
    if (itemsToAdd.length === 0 && /^\d{10}$/.test(code) && recordId) {
      var parts = recordId.split('_');
      itemsToAdd.push({
        code: code,
        recordId: recordId,
        prayerDate: parts[0] || '',
        vakitKey: parts[1] || '',
        deletedAt: Date.now()
      });
    }
    var added = false;
    for (var j = 0; j < itemsToAdd.length; j += 1) {
      var item = itemsToAdd[j];
      var exists = store.locallyDeletedRecords.some(function (x) {
        return x.code === item.code && (
          x.recordId === item.recordId ||
          (item.prayerDate && item.vakitKey && x.prayerDate === item.prayerDate && x.vakitKey === item.vakitKey)
        );
      });
      if (!exists) {
        store.locallyDeletedRecords.push(item);
        added = true;
      }
    }
    if (removed || added) saveStore(store);
    return removed;
  }

  function deleteLocalUserProfile(codeRaw) {
    var code = String(codeRaw || '').trim();
    if (!/^\d{10}$/.test(code)) {
      return { deleted: false, needsCloudDelete: false };
    }
    var store = loadStore();
    var keptProfiles = [];
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code !== code) keptProfiles.push(store.profiles[i]);
    }
    var beforeProfiles = store.profiles.length;
    var beforeRecords = store.records.length;
    var beforeDeletes = Array.isArray(store.pendingDeletes) ? store.pendingDeletes.length : 0;
    var beforeLocalDeletes = Array.isArray(store.locallyDeletedRecords) ? store.locallyDeletedRecords.length : 0;

    store.profiles = keptProfiles;
    store.records = store.records.filter(function (r) { return r.code !== code; });
    if (Array.isArray(store.pendingDeletes)) {
      store.pendingDeletes = store.pendingDeletes.filter(function (d) { return d.code !== code; });
    }
    if (Array.isArray(store.locallyDeletedRecords)) {
      store.locallyDeletedRecords = store.locallyDeletedRecords.filter(function (d) { return d.code !== code; });
    }

    var deletedLocally = (keptProfiles.length !== beforeProfiles) || (store.records.length !== beforeRecords);
    var addedRetired = false;
    if (deletedLocally) {
      if (!Array.isArray(store.locallyDeletedCodes)) store.locallyDeletedCodes = [];
      if (store.locallyDeletedCodes.indexOf(code) === -1) {
        store.locallyDeletedCodes.push(code);
        addedRetired = true;
      }
    }

    var changed = deletedLocally ||
      ((Array.isArray(store.pendingDeletes) ? store.pendingDeletes.length : 0) !== beforeDeletes) ||
      ((Array.isArray(store.locallyDeletedRecords) ? store.locallyDeletedRecords.length : 0) !== beforeLocalDeletes) ||
      addedRetired;
    if (changed) saveStore(store);

    return {
      deleted: deletedLocally,
      needsCloudDelete: false
    };
  }

  function getLocalTotalScore(codeRaw) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    var total = 0;
    for (var i = 0; i < store.records.length; i += 1) {
      if (store.records[i].code === code) total += (store.records[i].score || 0);
    }
    return total;
  }

  function mergeCloudReportWithLocalUnsynced(cloudReport) {
    var code = cloudReport.profile.code;
    var store = loadStore();
    var deletedKeyMap = {};
    var deletedIdMap = {};
    var pendingDeletes = (Array.isArray(store.pendingDeletes) ? store.pendingDeletes : [])
      .concat(Array.isArray(store.locallyDeletedRecords) ? store.locallyDeletedRecords : []);
    for (var d = 0; d < pendingDeletes.length; d += 1) {
      var delItem = pendingDeletes[d];
      if (delItem.code !== code) continue;
      if (delItem.prayerDate && delItem.vakitKey) {
        deletedKeyMap[delItem.prayerDate + '_' + delItem.vakitKey] = true;
      }
      if (delItem.recordId) deletedIdMap[delItem.recordId] = true;
    }

    var visibleCloudRecords = [];
    var cloudKeyMap = {};
    for (var i = 0; i < cloudReport.records.length; i += 1) {
      var cr = cloudReport.records[i];
      var crKey = cr.prayerDate + '_' + cr.vakitKey;
      if (deletedKeyMap[crKey] || deletedIdMap[cr.id]) continue;
      visibleCloudRecords.push(cr);
      cloudKeyMap[crKey] = true;
    }
    var changed = false;
    var extras = [];
    for (var j = 0; j < store.records.length; j += 1) {
      var lr = store.records[j];
      if (lr.code !== code) continue;
      var k = lr.prayerDate + '_' + lr.vakitKey;
      if (cloudKeyMap[k]) {
        if (lr.synced === false) {
          lr.synced = true;
          changed = true;
        }
      } else if (lr.synced === false) {
        extras.push(Object.assign({}, lr, { synced: false }));
      }
    }
    if (changed) saveStore(store);

    var merged = visibleCloudRecords.map(function (r) {
      return Object.assign({}, r, { synced: true });
    }).concat(extras);

    merged.sort(function (a, b) {
      if (a.prayerDate !== b.prayerDate) return b.prayerDate.localeCompare(a.prayerDate);
      if (a.prayerTime !== b.prayerTime) return b.prayerTime.localeCompare(a.prayerTime);
      return (b.recordedAt || 0) - (a.recordedAt || 0);
    });

    var totalScore = 0;
    var vakitCounts = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
    var vakitScores = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
    for (var m = 0; m < merged.length; m += 1) {
      var rec = merged[m];
      totalScore += rec.score;
      vakitCounts[rec.vakitKey] = (vakitCounts[rec.vakitKey] || 0) + 1;
      vakitScores[rec.vakitKey] = (vakitScores[rec.vakitKey] || 0) + rec.score;
    }

    return {
      profile: cloudReport.profile,
      records: merged,
      totalScore: totalScore,
      totalCount: merged.length,
      vakitCounts: vakitCounts,
      vakitScores: vakitScores
    };
  }

  function buildReport(codeRaw) {
    var code = String(codeRaw || '').trim();
    var store = loadStore();
    var profile = null;
    for (var i = 0; i < store.profiles.length; i += 1) {
      if (store.profiles[i].code === code) {
        profile = store.profiles[i];
        break;
      }
    }
    if (!profile) return null;

    var userRecords = store.records
      .filter(function (r) { return r.code === code; })
      .map(function (r) { return Object.assign({}, r, { synced: r.synced !== false }); });
    userRecords.sort(function (a, b) {
      if (a.prayerDate !== b.prayerDate) return b.prayerDate.localeCompare(a.prayerDate);
      if (a.prayerTime !== b.prayerTime) return b.prayerTime.localeCompare(a.prayerTime);
      return (b.recordedAt || 0) - (a.recordedAt || 0);
    });

    var totalScore = 0;
    var vakitCounts = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
    var vakitScores = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
    for (var j = 0; j < userRecords.length; j += 1) {
      var rec = userRecords[j];
      totalScore += rec.score;
      vakitCounts[rec.vakitKey] = (vakitCounts[rec.vakitKey] || 0) + 1;
      vakitScores[rec.vakitKey] = (vakitScores[rec.vakitKey] || 0) + rec.score;
    }

    return {
      profile: Object.assign({}, profile, { synced: profile.synced !== false }),
      records: userRecords,
      totalScore: totalScore,
      totalCount: userRecords.length,
      vakitCounts: vakitCounts,
      vakitScores: vakitScores
    };
  }

  function uploadOrRemapProfile(db, profile, triedMap, attempt) {
    if (attempt >= 5) {
      return Promise.reject(new Error('CODE_COLLISION_RETRY_EXHAUSTED'));
    }
    var profileRef = db.collection('profiles').doc(profile.code);
    return db.runTransaction(function (tx) {
      return tx.get(profileRef).then(function (snap) {
        if (snap.exists) {
          var existing = snap.data() || {};
          if (existing.fullName === profile.fullName && existing.birthDate === profile.birthDate) {
            return Object.assign({}, profile, { synced: true });
          }
          throw new Error('CODE_COLLISION');
        }
        tx.set(profileRef, {
          code: profile.code,
          fullName: profile.fullName,
          birthDate: profile.birthDate,
          createdAt: profile.createdAt
        });
        return Object.assign({}, profile, { synced: true });
      });
    }).then(function (syncedProfile) {
      saveLocalProfile(syncedProfile);
      markProfileSynced(syncedProfile.code);
      return syncedProfile;
    }).catch(function (err) {
      if (err && err.message === 'CODE_COLLISION') {
        var store = loadStore();
        var pool = store.profiles.concat(Object.keys(triedMap).map(function (c) { return { code: c }; }));
        var newCode = generateUnique10DigitCode(pool);
        triedMap[newCode] = true;
        remapLocalProfileCode(profile.code, newCode);
        var updated = Object.assign({}, profile, { code: newCode, synced: false });
        return uploadOrRemapProfile(db, updated, triedMap, attempt + 1);
      }
      throw err;
    });
  }

  function parseDocToRecord(doc, fallbackCode) {
    var d = (typeof doc.data === 'function' ? doc.data() : doc) || {};
    if (!d.vakitKey || !d.prayerDate || !d.prayerTime) return null;
    return {
      id: d.id || doc.id || (d.prayerDate + '_' + d.vakitKey),
      code: d.code || fallbackCode,
      vakitKey: d.vakitKey,
      prayerDate: d.prayerDate,
      prayerTime: d.prayerTime,
      score: typeof d.score === 'number' ? d.score : 0,
      statusKey: d.statusKey || 'in_time',
      locationLabel: d.locationLabel || '-',
      vakitStartTime: d.vakitStartTime || '',
      vakitEndTime: d.vakitEndTime || '',
      recordedAt: typeof d.recordedAt === 'number' ? d.recordedAt : 0,
      synced: true
    };
  }

  function uploadRecordTransaction(db, rec, isEn, allowDuplicateMarkSynced) {
    var recordDocId = rec.prayerDate + '_' + rec.vakitKey;
    var profileRef = db.collection('profiles').doc(rec.code);
    var recordRef = profileRef.collection('records').doc(recordDocId);

    return db.runTransaction(function (tx) {
      return tx.get(profileRef).then(function (profileSnap) {
        if (!profileSnap.exists) {
          throw new Error('CODE_NOT_FOUND');
        }
        return tx.get(recordRef).then(function (existingSnap) {
          if (existingSnap.exists) {
            var existingData = existingSnap.data() || {};
            var parsedExisting = parseDocToRecord(existingSnap, rec.code);
            if (allowDuplicateMarkSynced || existingData.recordedAt === rec.recordedAt) {
              return parsedExisting || Object.assign({}, rec, { synced: true });
            }
            if (parsedExisting) upsertSyncedPrayerRecord(parsedExisting);
            throw new Error('DUPLICATE_PRAYER');
          }
          var pData = profileSnap.data() || {};
          var fullName = String(pData.fullName || (findLocalProfile(rec.code) && findLocalProfile(rec.code).fullName) || '').trim().slice(0, 80);
          if (fullName.length < 2) fullName = 'Kullanıcı';
          var birthDate = String(pData.birthDate || (findLocalProfile(rec.code) && findLocalProfile(rec.code).birthDate) || '').trim();
          if (!/^\d{2}-\d{2}-\d{4}$/.test(birthDate)) birthDate = '01-01-2000';

          var payload = {
            id: recordDocId,
            code: rec.code,
            fullName: fullName,
            birthDate: birthDate,
            vakitKey: rec.vakitKey,
            prayerName: localizedPrayerName(rec.vakitKey, isEn),
            prayerDate: rec.prayerDate,
            prayerTime: rec.prayerTime,
            statusKey: rec.statusKey,
            statusLabel: localizedStatusLabel(rec.statusKey, isEn),
            score: rec.score,
            locationLabel: String(rec.locationLabel || '-').trim().slice(0, 120) || '-',
            vakitStartTime: rec.vakitStartTime,
            vakitEndTime: rec.vakitEndTime,
            recordedAt: rec.recordedAt
          };
          tx.set(recordRef, payload);
          return Object.assign({}, rec, { id: recordDocId, synced: true });
        });
      });
    }).then(function (savedRec) {
      upsertSyncedPrayerRecord(savedRec);
      return savedRec;
    }).catch(function (err) {
      var mapped = mapCloudErrorCode(err, 'CLOUD_UNAVAILABLE');
      if (allowDuplicateMarkSynced && mapped === 'DUPLICATE_PRAYER') {
        markRecordSynced(rec.code, rec.prayerDate, rec.vakitKey);
        return Object.assign({}, rec, { synced: true });
      }
      throw err;
    });
  }

  var activeSyncPromise = null;

  function notifySyncCompletedListeners(result) {
    if (typeof window.__namazOnSyncCompleted === 'function') {
      try {
        window.__namazOnSyncCompleted(JSON.stringify(result));
      } catch (e) {}
    }
  }

  function executeCloudDelete(db, code, recordId) {
    return db.collection('profiles').doc(code).collection('records').doc(recordId).delete().then(function () {
      removePendingDelete(code, recordId);
    });
  }

  function runSyncPending(langRaw) {
    if (activeSyncPromise) return activeSyncPromise;
    var isEn = String(langRaw || '').toLowerCase() === 'en';
    var db = getCloudDb();
    if (!isBrowserOnline() || !db) {
      var offlineResult = {
        ok: true,
        syncedProfiles: 0,
        syncedRecords: 0,
        syncedDeletes: 0,
        remainingPending: getPendingSyncCountInternal(),
        online: isBrowserOnline()
      };
      return Promise.resolve(offlineResult);
    }

    activeSyncPromise = (function () {
      var syncedDeletes = 0;
      var clearedStuckDeletes = 0;
      var syncedProfiles = 0;
      var syncedRecords = 0;
      var networkOk = true;
      var currentStore = loadStore();
      var pendingDeletes = Array.isArray(currentStore.pendingDeletes) ? currentStore.pendingDeletes.slice() : [];

      var dChain = Promise.resolve();
      pendingDeletes.forEach(function (delItem) {
        dChain = dChain.then(function () {
          if (!networkOk || !isBrowserOnline()) {
            networkOk = false;
            return;
          }
          return withTimeout(
            executeCloudDelete(db, delItem.code, delItem.recordId),
            6000,
            function () { return { __timeout: true }; }
          ).then(function (res) {
            if (res && res.__timeout) {
              networkOk = false;
            } else {
              syncedDeletes += 1;
            }
          }).catch(function (err) {
            if (isTransientCloudError(err)) {
              networkOk = false;
            } else if (markPendingDeleteLocalOnly(delItem.code, delItem.recordId)) {
              clearedStuckDeletes += 1;
            }
          });
        });
      });

      return dChain.then(function () {
        if (!networkOk || !isBrowserOnline()) return;
        var currentStore = loadStore();
        var unsyncedProfiles = currentStore.profiles.filter(function (p) { return p.synced === false; });
        var pChain = Promise.resolve();
        unsyncedProfiles.forEach(function (profile) {
          pChain = pChain.then(function () {
            if (!networkOk || !isBrowserOnline()) {
              networkOk = false;
              return;
            }
            var triedMap = {};
            triedMap[profile.code] = true;
            return withTimeout(
              uploadOrRemapProfile(db, profile, triedMap, 0),
              6000,
              function () { return { __timeout: true }; }
            ).then(function (res) {
              if (res && res.__timeout) {
                networkOk = false;
              } else {
                syncedProfiles += 1;
              }
            }).catch(function (err) {
              if (isTransientCloudError(err)) networkOk = false;
            });
          });
        });
        return pChain;
      }).then(function () {
        if (!networkOk || !isBrowserOnline()) return;
        var latestStore = loadStore();
        var unsyncedRecords = latestStore.records.filter(function (r) { return r.synced === false; });
        var rChain = Promise.resolve();
        unsyncedRecords.forEach(function (rec) {
          rChain = rChain.then(function () {
            if (!networkOk || !isBrowserOnline()) {
              networkOk = false;
              return;
            }
            var parentProfile = findLocalProfile(rec.code);
            if (parentProfile && parentProfile.synced === false) return;
            return withTimeout(
              uploadRecordTransaction(db, rec, isEn, true),
              6000,
              function () { return { __timeout: true }; }
            ).then(function (res) {
              if (res && res.__timeout) {
                networkOk = false;
              } else {
                syncedRecords += 1;
              }
            }).catch(function (err) {
              if (isTransientCloudError(err)) networkOk = false;
            });
          });
        });
        return rChain;
      }).then(function () {
        var result = {
          ok: true,
          syncedProfiles: syncedProfiles,
          syncedRecords: syncedRecords,
          syncedDeletes: syncedDeletes,
          remainingPending: getPendingSyncCountInternal(),
          online: networkOk && isBrowserOnline()
        };
        if (syncedProfiles > 0 || syncedRecords > 0 || syncedDeletes > 0 || clearedStuckDeletes > 0) {
          notifySyncCompletedListeners(result);
        }
        return result;
      }).finally(function () {
        activeSyncPromise = null;
      });
    })();

    return activeSyncPromise;
  }

  function fetchCloudReportOnce(db, code) {
    var profileRef = db.collection('profiles').doc(code);
    return withTimeout(
      profileRef.get({ source: 'server' }).then(function (profileSnap) {
        if (!profileSnap.exists) {
          var localProfile = findLocalProfile(code);
          if (localProfile && localProfile.synced === false) {
            var localFallback = buildReport(code);
            if (localFallback) return localFallback;
          }
          throw new Error('CODE_NOT_FOUND');
        }
        var pData = profileSnap.data() || {};
        var profile = {
          code: pData.code || code,
          fullName: pData.fullName || '',
          birthDate: pData.birthDate || '',
          createdAt: typeof pData.createdAt === 'number' ? pData.createdAt : 0,
          synced: true
        };
        return profileRef.collection('records').get({ source: 'server' })
          .then(function (recordsSnap) {
            var recs = [];
            recordsSnap.forEach(function (doc) {
              var parsed = parseDocToRecord(doc, code);
              if (parsed) recs.push(parsed);
            });
            recs.sort(function (a, b) {
              if (a.prayerDate !== b.prayerDate) return b.prayerDate.localeCompare(a.prayerDate);
              if (a.prayerTime !== b.prayerTime) return b.prayerTime.localeCompare(a.prayerTime);
              return (b.recordedAt || 0) - (a.recordedAt || 0);
            });
            return mergeCloudReportWithLocalUnsynced({
              profile: profile,
              records: recs
            });
          });
      }),
      6500,
      function () { return { __timeout: true }; }
    ).then(function (res) {
      if (res && res.__timeout) {
        var localRep = buildReport(code);
        if (localRep) return localRep;
        throw new Error('CLOUD_UNAVAILABLE');
      }
      return res;
    }).catch(function (err) {
      if (isTransientCloudError(err)) {
        var localRep = buildReport(code);
        if (localRep) return localRep;
      }
      throw err;
    });
  }

  window.NamazAndroid = {
    __isWebBridge: true,
    getPreferredLanguage: function () {
      return loadStore().preferredLanguage;
    },
    setPreferredLanguage: function (lang) {
      var store = loadStore();
      store.preferredLanguage = normalizeLangCode(lang);
      saveStore(store);
      return store.preferredLanguage;
    },
    getLocationsCatalogJson: function () {
      return JSON.stringify(getCatalog());
    },
    getCalcMethodsJson: function () {
      var store = loadStore();
      return JSON.stringify({
        ok: true,
        mode: store.calcMethodMode || 'AUTO',
        methods: CALC_METHODS.map(function (m) {
          return { id: m.id, labelTr: m.labelTr, labelEn: m.labelEn };
        })
      });
    },
    setCalcMethodMode: function (modeRaw) {
      var store = loadStore();
      var trimmed = String(modeRaw || '').trim().toUpperCase();
      store.calcMethodMode = trimmed === 'AUTO' ? 'AUTO' : methodFromId(trimmed).id;
      saveStore(store);
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var todayIso = todayIsoInTimeZone(loc.tz);
      var times = calculateForDate(todayIso, loc.lat, loc.lng, loc.tz, effective);
      return JSON.stringify({
        ok: true,
        calcMethodMode: store.calcMethodMode,
        effectiveMethod: effective,
        location: loc,
        times: timesSummaryObj(times)
      });
    },
    getSelectedLocationJson: function () {
      return JSON.stringify(loadStore().selectedLocation);
    },
    setSelectedLocation: function (countryCode, provinceName, districtName) {
      var store = loadStore();
      var countries = getCatalog().countries || [];
      for (var i = 0; i < countries.length; i += 1) {
        var cObj = countries[i];
        if (cObj.code && cObj.code.toUpperCase() === String(countryCode || '').toUpperCase()) {
          var countryCalc = cObj.calcMethod || resolveCalcMethodForCountry(cObj.code);
          var provinces = cObj.provinces || [];
          for (var j = 0; j < provinces.length; j += 1) {
            var pObj = provinces[j];
            if (pObj.name === provinceName) {
              var lat = pObj.lat;
              var lng = pObj.lng;
              var tz = pObj.tz;
              var matchedDistrict = districtName || '';
              var districts = pObj.districts || [];
              if (districts.length > 0) {
                var found = null;
                for (var k = 0; k < districts.length; k += 1) {
                  if (districts[k].name === districtName) { found = districts[k]; break; }
                }
                if (!found) found = districts[0];
                matchedDistrict = found.name;
                if (typeof found.lat === 'number') lat = found.lat;
                if (typeof found.lng === 'number') lng = found.lng;
                if (found.tz) tz = found.tz;
              }
              store.selectedLocation = {
                countryCode: cObj.code,
                countryNameTr: cObj.nameTr,
                countryNameEn: cObj.nameEn,
                province: provinceName,
                district: matchedDistrict,
                lat: lat,
                lng: lng,
                tz: tz,
                calcMethod: countryCalc,
                isCustom: false
              };
              saveStore(store);
              var effective = getEffectiveCalcMethod(store);
              var todayIso = todayIsoInTimeZone(tz);
              var times = calculateForDate(todayIso, lat, lng, tz, effective);
              return JSON.stringify({
                ok: true,
                calcMethodMode: store.calcMethodMode,
                effectiveMethod: effective,
                location: store.selectedLocation,
                times: timesSummaryObj(times)
              });
            }
          }
        }
      }
      return JSON.stringify({ ok: false, error: 'LOCATION_NOT_FOUND' });
    },
    setCustomLocation: function (countryCode, countryNameTr, countryNameEn, province, district, lat, lng, tzRaw) {
      var store = loadStore();
      var cc = String(countryCode || 'XX').trim().toUpperCase() || 'XX';
      var resolvedTz = String(tzRaw || '').trim() || findNearestTimeZone(cc, lat, lng);
      var meta = findCountryMeta(cc);
      var countryCalc = (meta && meta.calcMethod) ? meta.calcMethod : resolveCalcMethodForCountry(cc);
      var prov = String(province || '').trim() || String(district || '').trim() || cc;
      var dist = String(district || '').trim() || prov || 'Merkez';
      store.selectedLocation = {
        countryCode: cc,
        countryNameTr: String(countryNameTr || '').trim() || (meta ? meta.nameTr : prov),
        countryNameEn: String(countryNameEn || '').trim() || (meta ? meta.nameEn : prov),
        province: prov,
        district: dist,
        lat: Number(lat),
        lng: Number(lng),
        tz: resolvedTz,
        calcMethod: countryCalc,
        isCustom: true
      };
      saveStore(store);
      var effective = getEffectiveCalcMethod(store);
      var todayIso = todayIsoInTimeZone(resolvedTz);
      var times = calculateForDate(todayIso, Number(lat), Number(lng), resolvedTz, effective);
      return JSON.stringify({
        ok: true,
        calcMethodMode: store.calcMethodMode,
        effectiveMethod: effective,
        location: store.selectedLocation,
        times: timesSummaryObj(times)
      });
    },
    searchOfflineLocations: function (queryRaw) {
      var query = normalizeSearch(queryRaw);
      if (query.length < 2) return JSON.stringify({ ok: true, results: [] });

      var countries = getCatalog().countries || [];
      var exact = [];
      var prefix = [];
      var contains = [];
      var limit = 25;

      for (var i = 0; i < countries.length; i += 1) {
        var cObj = countries[i];
        var cTrNorm = normalizeSearch(cObj.nameTr);
        var cEnNorm = normalizeSearch(cObj.nameEn);
        var provinces = cObj.provinces || [];
        for (var j = 0; j < provinces.length; j += 1) {
          var pObj = provinces[j];
          var pNorm = normalizeSearch(pObj.name);
          var districts = pObj.districts || [];
          for (var k = 0; k < districts.length; k += 1) {
            var dObj = districts[k];
            var dNorm = normalizeSearch(dObj.name);
            var combo = pNorm + ' ' + dNorm + ' ' + cTrNorm + ' ' + cEnNorm;
            if (dNorm.indexOf(query) === -1 && pNorm.indexOf(query) === -1 && combo.indexOf(query) === -1) continue;
            var item = {
              countryCode: cObj.code,
              countryNameTr: cObj.nameTr,
              countryNameEn: cObj.nameEn,
              province: pObj.name,
              district: dObj.name,
              lat: typeof dObj.lat === 'number' ? dObj.lat : pObj.lat,
              lng: typeof dObj.lng === 'number' ? dObj.lng : pObj.lng,
              tz: dObj.tz || pObj.tz,
              isCustom: false
            };
            if (dNorm === query || pNorm === query) exact.push(item);
            else if (dNorm.indexOf(query) === 0 || pNorm.indexOf(query) === 0) prefix.push(item);
            else contains.push(item);
            if (exact.length + prefix.length >= limit * 2) break;
          }
          if (exact.length + prefix.length >= limit * 2) break;
        }
        if (exact.length >= limit) break;
      }

      var combined = exact.concat(prefix, contains).slice(0, limit);
      return JSON.stringify({ ok: true, results: combined });
    },
    searchOnlineLocationsAsync: function (queryRaw, langRaw) {
      var q = String(queryRaw || '').trim();
      var lang = String(langRaw || 'tr').toLowerCase() === 'en' ? 'en' : 'tr';
      if (q.length < 2) return Promise.resolve({ ok: true, results: [] });

      var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&accept-language=' +
        encodeURIComponent(lang) + '&q=' + encodeURIComponent(q);

      return fetch(url, { headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP_' + r.status);
          return r.json();
        })
        .then(function (arr) {
          if (!Array.isArray(arr)) return { ok: true, results: [] };
          var tasks = arr.slice(0, 6).map(function (item) {
            var lat = parseFloat(item.lat);
            var lng = parseFloat(item.lon);
            if (isNaN(lat) || isNaN(lng)) return Promise.resolve(null);
            var addr = item.address || {};
            var cc = String(addr.country_code || '').toUpperCase();
            var meta = findCountryMeta(cc);
            var cNameTr = (meta && meta.nameTr) || addr.country || cc || 'Dünya';
            var cNameEn = (meta && meta.nameEn) || addr.country || cc || 'World';
            var province = addr.state || addr.province || addr.region || addr.city || addr.county || item.name || cNameEn;
            var district = addr.city_district || addr.town || addr.suburb || addr.village || addr.municipality || addr.city || item.name || province;

            var tzUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(4) +
              '&longitude=' + lng.toFixed(4) + '&timezone=auto&forecast_days=1';
            return fetch(tzUrl)
              .then(function (tr) { return tr.ok ? tr.json() : null; })
              .then(function (tzJson) {
                var tz = (tzJson && tzJson.timezone) ? tzJson.timezone : findNearestTimeZone(cc, lat, lng);
                return {
                  countryCode: cc || 'XX',
                  countryNameTr: cNameTr,
                  countryNameEn: cNameEn,
                  province: province,
                  district: district,
                  displayName: item.display_name || (district + ', ' + province),
                  lat: lat,
                  lng: lng,
                  tz: tz,
                  isCustom: true
                };
              })
              .catch(function () {
                return {
                  countryCode: cc || 'XX',
                  countryNameTr: cNameTr,
                  countryNameEn: cNameEn,
                  province: province,
                  district: district,
                  displayName: item.display_name || (district + ', ' + province),
                  lat: lat,
                  lng: lng,
                  tz: findNearestTimeZone(cc, lat, lng),
                  isCustom: true
                };
              });
          });
          return Promise.all(tasks).then(function (items) {
            return {
              ok: true,
              results: items.filter(function (x) { return x !== null; })
            };
          });
        })
        .catch(function () {
          return { ok: false, error: 'ONLINE_SEARCH_FAILED' };
        });
    },
    getPrayerTimesForDate: function (dateIsoRaw) {
      var store = loadStore();
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var dateIso = (!dateIsoRaw || !String(dateIsoRaw).trim())
        ? todayIsoInTimeZone(loc.tz)
        : String(dateIsoRaw).trim();
      var times = calculateForDate(dateIso, loc.lat, loc.lng, loc.tz, effective);
      return JSON.stringify({
        ok: true,
        calcMethodMode: store.calcMethodMode,
        effectiveMethod: effective,
        location: loc,
        times: timesSummaryObj(times)
      });
    },
    createProfile: function (fullNameRaw, birthDateRaw) {
      var fullName = String(fullNameRaw || '').trim().replace(/\s+/g, ' ');
      var birthDate = String(birthDateRaw || '').trim();
      if (fullName.length < 2) {
        return JSON.stringify({ ok: false, error: 'INVALID_NAME' });
      }
      if (!isValidBirthDate(birthDate)) {
        return JSON.stringify({ ok: false, error: 'INVALID_BIRTHDATE' });
      }
      var store = loadStore();
      var profile = {
        code: generateUnique10DigitCode(store.profiles),
        fullName: fullName,
        birthDate: birthDate,
        createdAt: Date.now()
      };
      store.profiles.push(profile);
      saveStore(store);
      return JSON.stringify({ ok: true, profile: profile });
    },
    getProfile: function (codeRaw) {
      var code = String(codeRaw || '').trim();
      var store = loadStore();
      for (var i = 0; i < store.profiles.length; i += 1) {
        if (store.profiles[i].code === code) {
          return JSON.stringify({ ok: true, profile: store.profiles[i] });
        }
      }
      return JSON.stringify({ ok: false, error: 'CODE_NOT_FOUND' });
    },
    getProfilesJson: function () {
      var store = loadStore();
      var list = Array.isArray(store.profiles) ? store.profiles.map(function (p) {
        if (!p) return p;
        var code = String(p.code || '').trim();
        var fullName = (typeof p.fullName === 'string') ? p.fullName.trim() : '';
        return {
          code: code,
          fullName: fullName,
          birthDate: p.birthDate || '',
          createdAt: p.createdAt || 0,
          synced: p.synced !== false,
          displayLabel: fullName ? (code + ' - ' + fullName) : code
        };
      }) : [];
      return JSON.stringify({
        ok: true,
        profiles: list
      });
    },
    getPrayerEligibilityJson: function (codeRaw) {
      var code = String(codeRaw || '').trim();
      var store = loadStore();
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var elig = getEligibilityForNow(loc.lat, loc.lng, loc.tz, effective, Date.now());
      var loggedToday = [];
      if (/^\d{10}$/.test(code)) {
        for (var i = 0; i < store.records.length; i += 1) {
          var r = store.records[i];
          if (r.code === code && r.prayerDate === elig.todayIso && loggedToday.indexOf(r.vakitKey) === -1) {
            loggedToday.push(r.vakitKey);
          }
        }
      }
      return JSON.stringify({
        ok: true,
        todayIso: elig.todayIso,
        currentVakit: elig.currentVakit || '',
        previousQadaVakit: elig.previousQadaVakit || '',
        allowedVakits: elig.allowedVakits,
        loggedToday: loggedToday
      });
    },
    logPrayer: function (codeRaw, vakitKeyRaw, dateIsoRaw, timeHmRaw) {
      var code = String(codeRaw || '').trim();
      var vakitKey = String(vakitKeyRaw || '').trim().toLowerCase();
      var store = loadStore();
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var dateIso = (!dateIsoRaw || !String(dateIsoRaw).trim())
        ? todayIsoInTimeZone(loc.tz)
        : String(dateIsoRaw).trim();
      var timeHm = String(timeHmRaw || '').trim();

      if (!/^\d{10}$/.test(code)) return JSON.stringify({ ok: false, error: 'INVALID_CODE_FORMAT' });
      if (['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'].indexOf(vakitKey) === -1) {
        return JSON.stringify({ ok: false, error: 'INVALID_VAKIT' });
      }
      if (!isValidIsoDate(dateIso)) return JSON.stringify({ ok: false, error: 'INVALID_DATE' });
      if (!isValidTimeHm(timeHm)) return JSON.stringify({ ok: false, error: 'INVALID_TIME' });

      var hasProfile = store.profiles.some(function (p) { return p.code === code; });
      if (!hasProfile) return JSON.stringify({ ok: false, error: 'CODE_NOT_FOUND' });

      var duplicate = store.records.some(function (r) {
        return r.code === code && r.vakitKey === vakitKey && r.prayerDate === dateIso;
      });
      if (duplicate) return JSON.stringify({ ok: false, error: 'DUPLICATE_PRAYER' });

      var validation = validateAndEvaluatePrayer(vakitKey, dateIso, timeHm, loc.lat, loc.lng, loc.tz, effective, Date.now());
      if (!validation.ok) return JSON.stringify({ ok: false, error: validation.error });

      var evalRes = validation.eval;
      var record = {
        id: 'rec_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
        code: code,
        vakitKey: vakitKey,
        prayerDate: dateIso,
        prayerTime: timeHm,
        score: evalRes.score,
        statusKey: evalRes.statusKey,
        locationLabel: loc.province + ' / ' + loc.district,
        vakitStartTime: evalRes.vakitStartTime,
        vakitEndTime: evalRes.vakitEndTime,
        recordedAt: Date.now()
      };
      store.records.push(record);
      saveStore(store);

      var totalScore = store.records
        .filter(function (r) { return r.code === code; })
        .reduce(function (acc, r) { return acc + r.score; }, 0);

      return JSON.stringify({ ok: true, record: record, totalScore: totalScore });
    },
    getStudentReport: function (codeRaw) {
      var report = buildReport(codeRaw);
      if (!report) return JSON.stringify({ ok: false, error: 'CODE_NOT_FOUND' });
      return JSON.stringify({
        ok: true,
        profile: report.profile,
        records: report.records,
        totalScore: report.totalScore,
        totalCount: report.totalCount,
        vakitCounts: report.vakitCounts,
        vakitScores: report.vakitScores
      });
    },
    getPendingSyncCount: function () {
      return getPendingSyncCountInternal();
    },
    syncPendingDataAsync: function (langRaw, callbackId) {
      runSyncPending(langRaw).then(function (res) {
        resolveWebCallback(callbackId, res);
      }).catch(function () {
        resolveWebCallback(callbackId, {
          ok: true,
          syncedProfiles: 0,
          syncedRecords: 0,
          syncedDeletes: 0,
          remainingPending: getPendingSyncCountInternal(),
          online: isBrowserOnline()
        });
      });
    },
    deletePrayerRecord: function (codeRaw, recordIdRaw, prayerDateRaw, vakitKeyRaw) {
      var res = deleteLocalPrayerRecord(codeRaw, recordIdRaw, prayerDateRaw, vakitKeyRaw);
      if (!res.deleted) return JSON.stringify({ ok: false, error: 'RECORD_NOT_FOUND' });
      return JSON.stringify({
        ok: true,
        synced: !res.needsCloudDelete,
        totalScore: res.remainingTotalScore,
        pendingSyncCount: getPendingSyncCountInternal()
      });
    },
    deletePrayerRecordAsync: function (codeRaw, recordIdRaw, prayerDateRaw, vakitKeyRaw, callbackId) {
      var code = String(codeRaw || '').trim();
      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_CODE_FORMAT' });
        return;
      }
      var res = deleteLocalPrayerRecord(code, recordIdRaw, prayerDateRaw, vakitKeyRaw);
      if (!res.deleted) {
        resolveWebCallback(callbackId, { ok: false, error: 'RECORD_NOT_FOUND' });
        return;
      }
      if (!res.needsCloudDelete) {
        resolveWebCallback(callbackId, {
          ok: true,
          synced: true,
          totalScore: res.remainingTotalScore,
          pendingSyncCount: getPendingSyncCountInternal()
        });
        return;
      }
      var db = getCloudDb();
      if (!isBrowserOnline() || !db) {
        enqueuePendingDelete(code, res.recordId, res.prayerDate, res.vakitKey);
        resolveWebCallback(callbackId, {
          ok: true,
          synced: false,
          totalScore: res.remainingTotalScore,
          pendingSyncCount: getPendingSyncCountInternal()
        });
        return;
      }

      var completed = false;
      function finishDel(obj) {
        if (completed) return;
        completed = true;
        resolveWebCallback(callbackId, obj);
      }

      var timer = setTimeout(function () {
        enqueuePendingDelete(code, res.recordId, res.prayerDate, res.vakitKey);
        finishDel({
          ok: true,
          synced: false,
          totalScore: getLocalTotalScore(code),
          pendingSyncCount: getPendingSyncCountInternal()
        });
      }, 6000);

      executeCloudDelete(db, code, res.recordId)
        .then(function () {
          clearTimeout(timer);
          var wasLate = completed;
          finishDel({
            ok: true,
            synced: true,
            totalScore: getLocalTotalScore(code),
            pendingSyncCount: getPendingSyncCountInternal()
          });
          if (wasLate) {
            notifySyncCompletedListeners({
              syncedProfiles: 0,
              syncedRecords: 0,
              syncedDeletes: 1,
              remainingPending: getPendingSyncCountInternal(),
              online: isBrowserOnline()
            });
          }
        })
        .catch(function (err) {
          clearTimeout(timer);
          if (isTransientCloudError(err)) {
            enqueuePendingDelete(code, res.recordId, res.prayerDate, res.vakitKey);
            finishDel({
              ok: true,
              synced: false,
              totalScore: getLocalTotalScore(code),
              pendingSyncCount: getPendingSyncCountInternal()
            });
          } else {
            markPendingDeleteLocalOnly(code, res.recordId);
            finishDel({
              ok: true,
              synced: true,
              localOnly: true,
              totalScore: getLocalTotalScore(code),
              pendingSyncCount: getPendingSyncCountInternal()
            });
          }
        });
    },
    deleteUserProfile: function (codeRaw) {
      var res = deleteLocalUserProfile(codeRaw);
      if (!res.deleted) return JSON.stringify({ ok: false, error: 'CODE_NOT_FOUND' });
      return JSON.stringify({
        ok: true,
        localOnly: true,
        synced: true,
        pendingSyncCount: getPendingSyncCountInternal()
      });
    },
    deleteUserProfileAsync: function (codeRaw, callbackId) {
      var code = String(codeRaw || '').trim();
      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_CODE_FORMAT' });
        return;
      }
      var res = deleteLocalUserProfile(code);
      if (!res.deleted) {
        resolveWebCallback(callbackId, { ok: false, error: 'CODE_NOT_FOUND' });
        return;
      }
      resolveWebCallback(callbackId, {
        ok: true,
        localOnly: true,
        synced: true,
        pendingSyncCount: getPendingSyncCountInternal()
      });
    },
    createProfileAsync: function (fullNameRaw, birthDateRaw, callbackId) {
      var fullName = String(fullNameRaw || '').trim().replace(/\s+/g, ' ').slice(0, 80);
      var birthDate = String(birthDateRaw || '').trim();
      if (fullName.length < 2) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_NAME' });
        return;
      }
      if (!isValidBirthDate(birthDate)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_BIRTHDATE' });
        return;
      }

      var store = loadStore();
      var candidateCode = generateUnique10DigitCode(store.profiles);
      var localProfile = {
        code: candidateCode,
        fullName: fullName,
        birthDate: birthDate,
        createdAt: Date.now(),
        synced: false
      };
      saveLocalProfile(localProfile);

      var db = getCloudDb();
      if (!isBrowserOnline() || !db) {
        resolveWebCallback(callbackId, {
          ok: true,
          profile: localProfile,
          synced: false,
          pendingSyncCount: getPendingSyncCountInternal()
        });
        return;
      }

      var triedMap = {};
      triedMap[candidateCode] = true;
      var completed = false;
      function finishProfile(obj) {
        if (completed) return;
        completed = true;
        resolveWebCallback(callbackId, obj);
      }

      var timer = setTimeout(function () {
        finishProfile({
          ok: true,
          profile: findLocalProfile(localProfile.code) || localProfile,
          synced: false,
          pendingSyncCount: getPendingSyncCountInternal()
        });
      }, 6000);

      uploadOrRemapProfile(db, localProfile, triedMap, 0)
        .then(function (syncedProfile) {
          clearTimeout(timer);
          var wasLate = completed;
          finishProfile({
            ok: true,
            profile: syncedProfile,
            synced: true,
            pendingSyncCount: getPendingSyncCountInternal()
          });
          if (wasLate) {
            notifySyncCompletedListeners({
              syncedProfiles: 1,
              syncedRecords: 0,
              remainingPending: getPendingSyncCountInternal(),
              online: isBrowserOnline()
            });
          }
        })
        .catch(function (err) {
          clearTimeout(timer);
          if (isTransientCloudError(err)) {
            finishProfile({
              ok: true,
              profile: findLocalProfile(localProfile.code) || localProfile,
              synced: false,
              pendingSyncCount: getPendingSyncCountInternal()
            });
          } else {
            finishProfile({ ok: false, error: mapCloudErrorCode(err, 'PROFILE_CREATE_ERROR') });
          }
        });
    },
    getPrayerEligibilityAsync: function (codeRaw, callbackId) {
      var code = String(codeRaw || '').trim();
      var store = loadStore();
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var elig = getEligibilityForNow(loc.lat, loc.lng, loc.tz, effective, Date.now());

      function mergeLogged(cloudLogged) {
        var deletedToday = {};
        var pendingDeletes = (Array.isArray(store.pendingDeletes) ? store.pendingDeletes : [])
          .concat(Array.isArray(store.locallyDeletedRecords) ? store.locallyDeletedRecords : []);
        for (var d = 0; d < pendingDeletes.length; d += 1) {
          if (pendingDeletes[d].code === code && pendingDeletes[d].prayerDate === elig.todayIso && pendingDeletes[d].vakitKey) {
            deletedToday[pendingDeletes[d].vakitKey] = true;
          }
        }
        var arr = [];
        for (var i = 0; i < store.records.length; i += 1) {
          var r = store.records[i];
          if (r.code === code && r.prayerDate === elig.todayIso && !deletedToday[r.vakitKey] && arr.indexOf(r.vakitKey) === -1) {
            arr.push(r.vakitKey);
          }
        }
        if (Array.isArray(cloudLogged)) {
          for (var j = 0; j < cloudLogged.length; j += 1) {
            if (!deletedToday[cloudLogged[j]] && arr.indexOf(cloudLogged[j]) === -1) arr.push(cloudLogged[j]);
          }
        }
        return arr;
      }

      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, {
          ok: true,
          todayIso: elig.todayIso,
          currentVakit: elig.currentVakit || '',
          previousQadaVakit: elig.previousQadaVakit || '',
          allowedVakits: elig.allowedVakits,
          loggedToday: []
        });
        return;
      }

      var db = getCloudDb();
      if (!isBrowserOnline() || !db) {
        resolveWebCallback(callbackId, {
          ok: true,
          todayIso: elig.todayIso,
          currentVakit: elig.currentVakit || '',
          previousQadaVakit: elig.previousQadaVakit || '',
          allowedVakits: elig.allowedVakits,
          loggedToday: mergeLogged(null)
        });
        return;
      }

      withTimeout(
        db.collection('profiles').doc(code).collection('records')
          .where('prayerDate', '==', elig.todayIso)
          .get({ source: 'server' })
          .then(function (snap) {
            var cloudLogged = [];
            snap.forEach(function (doc) {
              var vk = doc.data() && doc.data().vakitKey;
              if (vk && cloudLogged.indexOf(vk) === -1) cloudLogged.push(vk);
            });
            return cloudLogged;
          }),
        4000,
        function () { return null; }
      ).then(function (cloudLogged) {
        resolveWebCallback(callbackId, {
          ok: true,
          todayIso: elig.todayIso,
          currentVakit: elig.currentVakit || '',
          previousQadaVakit: elig.previousQadaVakit || '',
          allowedVakits: elig.allowedVakits,
          loggedToday: mergeLogged(cloudLogged)
        });
      }).catch(function () {
        resolveWebCallback(callbackId, {
          ok: true,
          todayIso: elig.todayIso,
          currentVakit: elig.currentVakit || '',
          previousQadaVakit: elig.previousQadaVakit || '',
          allowedVakits: elig.allowedVakits,
          loggedToday: mergeLogged(null)
        });
      });
    },
    logPrayerAsync: function (codeRaw, vakitKeyRaw, dateIsoRaw, timeHmRaw, langRaw, callbackId) {
      var code = String(codeRaw || '').trim();
      var vakitKey = String(vakitKeyRaw || '').trim().toLowerCase();
      var store = loadStore();
      var loc = store.selectedLocation;
      var effective = getEffectiveCalcMethod(store);
      var dateIso = (!dateIsoRaw || !String(dateIsoRaw).trim())
        ? todayIsoInTimeZone(loc.tz)
        : String(dateIsoRaw).trim();
      var timeHm = String(timeHmRaw || '').trim();
      var isEn = String(langRaw || '').toLowerCase() === 'en';

      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_CODE_FORMAT' });
        return;
      }
      if (['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'].indexOf(vakitKey) === -1) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_VAKIT' });
        return;
      }
      if (!isValidIsoDate(dateIso)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_DATE' });
        return;
      }
      if (!isValidTimeHm(timeHm)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_TIME' });
        return;
      }

      if (hasLocalPrayerRecord(code, dateIso, vakitKey)) {
        resolveWebCallback(callbackId, { ok: false, error: 'DUPLICATE_PRAYER' });
        return;
      }

      var validation = validateAndEvaluatePrayer(vakitKey, dateIso, timeHm, loc.lat, loc.lng, loc.tz, effective, Date.now());
      if (!validation.ok) {
        resolveWebCallback(callbackId, { ok: false, error: validation.error });
        return;
      }

      var db = getCloudDb();
      var localProfile = findLocalProfile(code);
      if (!localProfile && (!isBrowserOnline() || !db)) {
        resolveWebCallback(callbackId, { ok: false, error: 'CODE_NOT_FOUND' });
        return;
      }

      var evalRes = validation.eval;
      var recordDocId = dateIso + '_' + vakitKey;
      var locationLabel = ((loc.province || '') + ' / ' + (loc.district || '')).trim().slice(0, 120) || '-';
      var localRecord = {
        id: recordDocId,
        code: code,
        vakitKey: vakitKey,
        prayerDate: dateIso,
        prayerTime: timeHm,
        score: evalRes.score,
        statusKey: evalRes.statusKey,
        locationLabel: locationLabel,
        vakitStartTime: evalRes.vakitStartTime,
        vakitEndTime: evalRes.vakitEndTime,
        recordedAt: Date.now(),
        synced: false
      };

      if (localProfile) {
        saveLocalPrayerRecord(localRecord);
      }

      if (!isBrowserOnline() || !db) {
        resolveWebCallback(callbackId, {
          ok: true,
          record: localRecord,
          totalScore: getLocalTotalScore(code),
          synced: false,
          pendingSyncCount: getPendingSyncCountInternal()
        });
        return;
      }

      var completed = false;
      function finishLog(obj) {
        if (completed) return;
        completed = true;
        resolveWebCallback(callbackId, obj);
      }

      var timer = setTimeout(function () {
        if (localProfile) {
          finishLog({
            ok: true,
            record: localRecord,
            totalScore: getLocalTotalScore(code),
            synced: false,
            pendingSyncCount: getPendingSyncCountInternal()
          });
        } else {
          finishLog({ ok: false, error: 'CLOUD_UNAVAILABLE' });
        }
      }, 6000);

      var prepareProfilePromise = (localProfile && localProfile.synced === false)
        ? (function () {
            var tried = {};
            tried[localProfile.code] = true;
            return uploadOrRemapProfile(db, localProfile, tried, 0).then(function (sp) {
              return Object.assign({}, localRecord, { code: sp.code });
            });
          })()
        : Promise.resolve(localRecord);

      prepareProfilePromise
        .then(function (targetRec) {
          return uploadRecordTransaction(db, targetRec, isEn, false);
        })
        .then(function (savedRec) {
          clearTimeout(timer);
          var wasLate = completed;
          return db.collection('profiles').doc(savedRec.code).collection('records').get({ source: 'server' })
            .then(function (snap) {
              var cloudTotal = 0;
              snap.forEach(function (d) {
                var s = d.data() && typeof d.data().score === 'number' ? d.data().score : 0;
                cloudTotal += s;
              });
              var total = Math.max(cloudTotal, getLocalTotalScore(savedRec.code));
              finishLog({
                ok: true,
                record: savedRec,
                totalScore: total,
                synced: true,
                pendingSyncCount: getPendingSyncCountInternal()
              });
              if (wasLate) {
                notifySyncCompletedListeners({
                  syncedProfiles: 0,
                  syncedRecords: 1,
                  remainingPending: getPendingSyncCountInternal(),
                  online: isBrowserOnline()
                });
              }
            })
            .catch(function () {
              finishLog({
                ok: true,
                record: savedRec,
                totalScore: getLocalTotalScore(savedRec.code),
                synced: true,
                pendingSyncCount: getPendingSyncCountInternal()
              });
            });
        })
        .catch(function (err) {
          clearTimeout(timer);
          if (localProfile && isTransientCloudError(err)) {
            finishLog({
              ok: true,
              record: localRecord,
              totalScore: getLocalTotalScore(code),
              synced: false,
              pendingSyncCount: getPendingSyncCountInternal()
            });
          } else {
            finishLog({ ok: false, error: mapCloudErrorCode(err, 'LOG_PRAYER_ERROR') });
          }
        });
    },
    getStudentReportAsync: function (codeRaw, callbackId) {
      var code = String(codeRaw || '').trim();
      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_CODE_FORMAT' });
        return;
      }

      var db = getCloudDb();
      if (!isBrowserOnline() || !db) {
        var localRep = buildReport(code);
        if (localRep) {
          resolveWebCallback(callbackId, Object.assign({
            ok: true,
            pendingSyncCount: getPendingSyncCountInternal(),
            online: isBrowserOnline()
          }, localRep));
        } else {
          resolveWebCallback(callbackId, { ok: false, error: 'CLOUD_UNAVAILABLE' });
        }
        return;
      }

      runSyncPending(loadStore().preferredLanguage)
        .then(function () { return fetchCloudReportOnce(db, code); })
        .then(function (report) {
          resolveWebCallback(callbackId, Object.assign({
            ok: true,
            pendingSyncCount: getPendingSyncCountInternal(),
            online: isBrowserOnline()
          }, report));
        })
        .catch(function (err) {
          resolveWebCallback(callbackId, { ok: false, error: mapCloudErrorCode(err, 'CLOUD_UNAVAILABLE') });
        });
    },
    exportStudentPdfAsync: function (codeRaw, langRaw, callbackId) {
      var self = this;
      var code = String(codeRaw || '').trim();
      if (!/^\d{10}$/.test(code)) {
        resolveWebCallback(callbackId, { ok: false, error: 'INVALID_CODE_FORMAT' });
        return;
      }

      var db = getCloudDb();
      if (!isBrowserOnline() || !db) {
        var localRep = buildReport(code);
        if (localRep) {
          resolveWebCallback(callbackId, self._printReportObj(localRep, langRaw));
        } else {
          resolveWebCallback(callbackId, { ok: false, error: 'CLOUD_UNAVAILABLE' });
        }
        return;
      }

      runSyncPending(langRaw)
        .then(function () { return fetchCloudReportOnce(db, code); })
        .then(function (report) {
          resolveWebCallback(callbackId, self._printReportObj(report, langRaw));
        })
        .catch(function (err) {
          resolveWebCallback(callbackId, { ok: false, error: mapCloudErrorCode(err, 'CLOUD_UNAVAILABLE') });
        });
    },
    exportStudentPdf: function (codeRaw, langRaw) {
      var report = buildReport(codeRaw);
      if (!report) return JSON.stringify({ ok: false, error: 'CODE_NOT_FOUND' });
      return JSON.stringify(this._printReportObj(report, langRaw));
    },
    _printReportObj: function (report, langRaw) {
      var isEn = String(langRaw || '').toLowerCase() === 'en';
      var vakitMap = isEn
        ? { sabah: 'Fajr', ogle: 'Dhuhr', ikindi: 'Asr', aksam: 'Maghrib', yatsi: 'Isha' }
        : { sabah: 'Sabah', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };
      var statusMap = isEn
        ? { on_time_30: 'On Time (100)', in_time: 'In Window (80)', qada: 'Qada (50)' }
        : { on_time_30: 'İlk 30 dk (Vaktinde)', in_time: 'Vakit İçinde (30dk+)', qada: 'Vakit Dışı (Kaza)' };

      var rowsHtml = '';
      if (!report.records.length) {
        rowsHtml = '<tr><td colspan="6" style="text-align:center;padding:12px;">' +
          (isEn ? 'No prayer records found.' : 'Henüz namaz kaydı bulunmuyor.') + '</td></tr>';
      } else {
        for (var i = 0; i < report.records.length; i += 1) {
          var r = report.records[i];
          var dFmt = String(r.prayerDate || '').split('-').reverse().join('.');
          rowsHtml += '<tr>' +
            '<td>' + escapeHtml(dFmt) + '</td>' +
            '<td>' + escapeHtml(vakitMap[r.vakitKey] || r.vakitKey) + '</td>' +
            '<td>' + escapeHtml(r.prayerTime) + '</td>' +
            '<td>' + escapeHtml(r.locationLabel || '-') + '</td>' +
            '<td>' + escapeHtml(statusMap[r.statusKey] || r.statusKey) + '</td>' +
            '<td style="font-weight:700;text-align:right;">' + r.score + '</td>' +
            '</tr>';
        }
      }

      var nowStr = new Date().toLocaleString(isEn ? 'en-US' : 'tr-TR');
      var htmlDoc = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' +
        escapeHtml(report.profile.fullName) + ' - PDF</title><style>' +
        '@page{size:A4;margin:14mm;}body{font-family:Arial,sans-serif;color:#1d1d1f;margin:0;}' +
        '.banner{background:#006bd6;color:#fff;padding:14px 18px;border-radius:8px;margin-bottom:14px;}' +
        '.banner h1{margin:0;font-size:18px;}.banner p{margin:4px 0 0;font-size:11px;opacity:.9;}' +
        '.card{background:#f4f7fc;border:1px solid #d2dce9;border-radius:8px;padding:12px 14px;display:flex;justify-content:space-between;margin-bottom:14px;font-size:12px;}' +
        'table{width:100%;border-collapse:collapse;font-size:11.5px;}' +
        'th{background:#1e3a5f;color:#fff;text-align:left;padding:7px 8px;}' +
        'td{padding:6px 8px;border-bottom:1px solid #e1e4ea;}tr:nth-child(even) td{background:#f8fafd;}' +
        '.total{margin-top:12px;background:#e8f1fd;color:#0058b0;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;font-weight:700;font-size:13px;}' +
        '</style></head><body>' +
        '<div class="banner"><h1>' + (isEn ? 'Salah Guide - Prayer Tracking Report' : 'Namaz Becerisi - Namaz Takip Raporu') +
        '</h1><p>' + (isEn ? 'Generated: ' : 'Oluşturulma Tarihi: ') + escapeHtml(nowStr) + '</p></div>' +
        '<div class="card"><div><b>' + (isEn ? 'Full Name: ' : 'Ad Soyad: ') + '</b>' + escapeHtml(report.profile.fullName) +
        '<br><b>' + (isEn ? 'Date of Birth: ' : 'Doğum Tarihi: ') + '</b>' + escapeHtml(report.profile.birthDate) +
        '<br><b>' + (isEn ? '10-Digit Code: ' : '10 Haneli Kod: ') + '</b>' + escapeHtml(report.profile.code) + '</div>' +
        '<div style="text-align:right;"><b>' + (isEn ? 'Recorded Prayers: ' : 'Kayıtlı Namaz: ') + '</b>' + report.records.length +
        '<br><b style="color:#006bd6;font-size:14px;">' + (isEn ? 'Total Score: ' : 'Toplam Puan: ') + report.totalScore + '</b></div></div>' +
        '<table><thead><tr><th>' + (isEn ? 'Date' : 'Tarih') + '</th><th>' + (isEn ? 'Prayer' : 'Namaz') +
        '</th><th>' + (isEn ? 'Time' : 'Saat') + '</th><th>' + (isEn ? 'Location' : 'Konum') +
        '</th><th>' + (isEn ? 'Status' : 'Durum') + '</th><th style="text-align:right;">' + (isEn ? 'Score' : 'Puan') +
        '</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
        '<div class="total"><span>' + (isEn ? 'TOTAL SCORE (' + report.records.length + ' Prayers)' : 'TOPLAM PUAN (' + report.records.length + ' Namaz)') +
        '</span><span>' + report.totalScore + (isEn ? ' Pts' : ' Puan') + '</span></div>' +
        '</body></html>';

      try {
        var iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);
        var win = iframe.contentWindow;
        var doc = win && win.document;
        if (!doc) {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          return { ok: false, error: 'PDF_PRINT_ERROR' };
        }
        doc.open();
        doc.write(htmlDoc);
        doc.close();
        setTimeout(function () {
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.focus();
              iframe.contentWindow.print();
            }
          } catch (err) {}
          setTimeout(function () {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 2000);
        }, 120);
        return {
          ok: true,
          message: isEn ? 'Print / Save as PDF dialog opened.' : 'Yazdırma / PDF olarak kaydetme penceresi açıldı.'
        };
      } catch (e) {
        return { ok: false, error: 'PDF_PRINT_ERROR' };
      }
    }
  };

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('online', function () {
      Promise.resolve(runSyncPending(loadStore().preferredLanguage)).catch(function () {});
    });
    window.addEventListener('offline', function () {
      notifySyncCompletedListeners({
        syncedProfiles: 0,
        syncedRecords: 0,
        remainingPending: getPendingSyncCountInternal(),
        online: false
      });
    });
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && isBrowserOnline()) {
        Promise.resolve(runSyncPending(loadStore().preferredLanguage)).catch(function () {});
      }
    });
  }
})();
