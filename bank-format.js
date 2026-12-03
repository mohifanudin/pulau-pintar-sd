(() => {
  'use strict';

  const text = value => String(value ?? '').replace(/\r/g, '').trim();
  const lines = value => text(value).split('\n').map(line => line.trim()).filter(Boolean);
  const distinct = values => [...new Set(values)];
  const letterIndex = letter => letter.charCodeAt(0) - 65;

  function optionBlock(rows) {
    const start = rows.findIndex(line => /^A\.\s+/.test(line));
    if (start < 0) return null;
    const options = [];
    for (const row of rows.slice(start)) {
      const m = /^([A-Z])\.\s+(.+)$/.exec(row);
      if (!m || letterIndex(m[1]) !== options.length) return null;
      options.push(m[2]);
    }
    if (options.length < 2 || distinct(options).length !== options.length) return null;
    return {prompt: rows.slice(0, start).join('\n'), options};
  }

  function numbered(rows) {
    const start = rows.findIndex(line => /^1\.\s+/.test(line));
    if (start < 0) return null;
    const labels = [];
    for (const row of rows.slice(start)) {
      const m = /^(\d+)\.\s+(.+)$/.exec(row);
      if (!m || Number(m[1]) !== labels.length + 1) return null;
      labels.push(m[2]);
    }
    return {prompt: rows.slice(0, start).join('\n'), labels};
  }

  // Every numbered part must have precisely one key. Invalid mappings stay reviewable.
  function keyedParts(key, expression, size) {
    const values = Array(size).fill(null);
    for (const item of key.split(/,\s*/)) {
      const m = expression.exec(item.trim());
      if (!m) return null;
      const index = Number(m[1]) - 1;
      if (index < 0 || index >= size || values[index] !== null) return null;
      values[index] = m[2];
    }
    return values.includes(null) ? null : values;
  }

  function choices(rows, key, multi) {
    const block = optionBlock(rows);
    if (!block) return null;
    let correct;
    if (multi) {
      if (!/^[A-Z](?:\s*,\s*[A-Z])+$/.test(key)) return null;
      correct = key.split(/\s*,\s*/).map(letterIndex);
    } else {
      const match = /^([A-Z])(?:\s+[—–-]\s+(.+))?$/.exec(key);
      if (!match) return null;
      correct = [letterIndex(match[1])];
      if (match[2] && block.options[correct[0]] !== match[2]) return null;
    }
    if (distinct(correct).length !== correct.length || correct.some(i => i >= block.options.length)) return null;
    return {...block, correct};
  }

  function twoTier(rows, key) {
    const first = rows.findIndex(v => /^Tingkat 1 \(jawaban\):$/i.test(v));
    const second = rows.findIndex(v => /^Tingkat 2 \(alasan\):$/i.test(v));
    const m = /^Tingkat 1:\s*([A-Z]);\s*Tingkat 2:\s*([A-Z])$/i.exec(key);
    if (!m || first < 0 || second <= first) return null;
    const answer = choices(rows.slice(first + 1, second), m[1].toUpperCase(), false);
    const reason = choices(rows.slice(second + 1), m[2].toUpperCase(), false);
    if (!answer || !reason) return null;
    return {prompt: rows.slice(0, first).join('\n'), fields: [
      {label: 'Tingkat 1 · Jawaban', options: answer.options, correct: answer.correct[0]},
      {label: 'Tingkat 2 · Alasan', options: reason.options, correct: reason.correct[0]}
    ]};
  }

  function matching(rows, key) {
    const block = optionBlock(rows);
    if (!block) return null;
    const cases = rows.filter(row => /^Kasus \d+:/.test(row));
    if (!cases.length || cases.some((row, i) => !row.startsWith('Kasus ' + (i + 1) + ':'))) return null;
    const keys = keyedParts(key, /^(\d+)\s*[–—-]\s*([A-Z])$/, cases.length);
    if (!keys || keys.some(k => letterIndex(k) >= block.options.length)) return null;
    return {prompt: block.prompt, fields: keys.map((k, i) => ({
      label: 'Kasus ' + (i + 1), options: block.options.slice(), correct: letterIndex(k)
    }))};
  }

  function statements(rows, key, classification) {
    const block = numbered(rows);
    if (!block) return null;
    const size = block.labels.length;
    let values;
    if (classification) {
      const m = /^Tepat:\s*(\d+(?:\s*,\s*\d+)*);\s*Tidak tepat:\s*(\d+(?:\s*,\s*\d+)*)$/i.exec(key);
      if (!m) return null;
      const mapped = [1, 2].flatMap(i => m[i].split(/\s*,\s*/).map(n => n + ':' + (i === 1 ? 'B' : 'S')));
      values = keyedParts(mapped.join(','), /^(\d+):([BS])$/, size);
    } else {
      values = keyedParts(key, /^(\d+)\s*:\s*([BS])$/, size);
    }
    if (!values) return null;
    return {prompt: block.prompt, fields: block.labels.map((label, i) => ({
      label: (i + 1) + '. ' + label,
      options: classification ? ['Tepat', 'Tidak tepat'] : ['Benar', 'Salah'],
      correct: values[i] === 'B' ? 0 : 1
    }))};
  }

  function shortFields(source, key, label) {
    const accept = (suffix, variants) => [{label: label + suffix, accepted: distinct([key, ...variants])}];
    let m;
    if (/^Urutkan dari (?:kecil ke besar|besar ke kecil)/i.test(source) && /^\d+(?:,\s*\d+)+$/.test(key)) {
      const sequence = key.split(/,\s*/);
      const options = distinct((source.match(/\d+/g) || []));
      if (sequence.length !== (source.match(/\d+/g) || []).length || sequence.some(n => !options.includes(n))) return null;
      return sequence.map((value, i) => ({label: label + ' · Urutan ke-' + (i + 1), options: options.slice(), correct: options.indexOf(value)}));
    }
    if ((m = /^(\d{2})\.(\d{2})$/.exec(key)) && /pukul|jam|waktu/i.test(source)) {
      return accept(' · Jam dan menit (HH.MM)', [m[1] + ':' + m[2], Number(m[1]) + ':' + m[2], Number(m[1]) + '.' + m[2]]);
    }
    if ((m = /^Rp\s*(\d+)$/.exec(key))) {
      const grouped = m[1].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return accept(' · Rupiah', [m[1], grouped, 'Rp' + grouped, 'Rp ' + grouped, 'Rp ' + m[1]]);
    }
    if ((m = /^(-?\d+)\s*(°C|%|cm³|cm\/hari|cm|m²|km|mm|g\/cm³|jiwa\/km²|m\/s|mol\/L|mol|V|N|elektron|menit|halaman|pages|tepukan|juta rupiah)?$/u.exec(key))) {
      const [, n, unit] = m;
      const forms = [n, n.replace('-', '−')];
      if (unit) {
        const unitForms = distinct([unit, unit.replace('³', '^3').replace('²', '^2'), unit.replace('³', '3').replace('²', '2')]);
        for (const u of unitForms) forms.push(n + ' ' + u, n + u);
      }
      return accept(unit ? ' · Jawab dalam ' + unit : ' · Tulis angka', forms);
    }
    if ((m = /^(\d+)\/(\d+)$/.exec(key))) {
      let a = Number(m[1]), b = Number(m[2]);
      if (!b) return null;
      while (b) [a, b] = [b, a % b];
      const numerator = Number(m[1]) / a, denominator = Number(m[2]) / a;
      return accept(' · Pecahan paling sederhana (a/b)', [numerator + '/' + denominator, numerator + ' / ' + denominator]);
    }
    if ((m = /^(\d+)\s*:\s*(\d+)$/.exec(key))) {
      return accept(' · Rasio dalam bentuk paling sederhana (a:b)', [m[1] + ':' + m[2], m[1] + ' : ' + m[2]]);
    }
    if ((m = /^\{(\d+)(?:,\s*(\d+))?\}$/.exec(key))) {
      const roots = m[2] ? [[m[1], m[2]], [m[2], m[1]]] : [[m[1]]];
      return accept(' · Himpunan akar, pisahkan dengan koma', roots.flatMap(pair => [',', ', '].flatMap(s => [pair.join(s), '{' + pair.join(s) + '}'])));
    }
    if ((m = /^\((-?\d+),\s*(-?\d+)\)$/.exec(key))) {
      return accept(' · Pasangan terurut (x, y)', [m[1] + ',' + m[2], m[1] + ', ' + m[2], '(' + m[1] + ',' + m[2] + ')']);
    }
    if (/^Aturan: lulus jika/i.test(source) && /^(Tidak lulus|Lulus)$/i.test(key)) {
      return [{label, options: ['Lulus', 'Tidak lulus'], correct: key.toLowerCase() === 'lulus' ? 0 : 1}];
    }
    if (/^Benda [AB]$/.test(key) && /benda [AB]|dua benda/i.test(source)) {
      return [{label, options: ['Benda A', 'Benda B'], correct: key.endsWith('A') ? 0 : 1}];
    }
    if (/siapa (yang meminjam|meminjam lebih banyak|yang dirujuk oleh kata ia)\?|who (borrowed more|is she)\?/i.test(source) && /^[\p{Lu}][\p{Ll}]+$/u.test(key) && source.includes(key)) {
      return accept(' · Tulis nama saja', []);
    }
    if (/Kata mana menerangkan|Which word (asks|shows)/i.test(source) && /^[\p{L}]+$/u.test(key) && source.toLowerCase().includes(key.toLowerCase())) {
      return accept(' · Salin satu kata dari soal', [key.toLowerCase()]);
    }
    if (source.startsWith('Pilih kalimat') && source.includes("'" + key + "'")) {
      return accept(' · Salin kalimat pilihanmu', [key + '.', "'" + key + "'", '"' + key + '"']);
    }
    if (key === 'Rabu' && /Hari Selasa tidak buka\. Kapan boleh datang setelah Selasa\?/i.test(source)) {
      return accept(' · Tulis nama hari', ['Rabu', 'hari Rabu']);
    }
    return null;
  }

  function shortAnswer(rows, key) {
    const blank = numbered(rows), answers = numbered(lines(key));
    if (!blank || !answers || blank.labels.some(value => !/^_+$/.test(value)) || blank.labels.length !== answers.labels.length) return null;
    const fields = [];
    for (const [i, value] of answers.labels.entries()) {
      const prefix = 'Kasus ' + (i + 1) + ':';
      const row = rows.find(item => item.startsWith(prefix));
      if (!row) return null;
      const parsed = shortFields(row.slice(prefix.length).trim(), value, 'Kasus ' + (i + 1));
      // A sibling open response still deserves review of equivalent wording.
      if (!parsed) return null;
      fields.push(...parsed);
    }
    return {prompt: blank.prompt, fields};
  }

  const rubrics = {
    'isian singkat': 'Periksa jawaban setiap kasus. Terima padanan yang menyampaikan makna yang sama serta bentuk angka dan satuan yang setara.',
    'analisis dan koreksi kesalahan': 'Untuk setiap kasus, periksa apakah jawaban memperbaiki kesalahan dan menerangkan alasan atau langkah yang tepat.',
    'perbandingan dua kasus': 'Untuk setiap kasus, periksa apakah jawaban yang tepat disebutkan dan dijelaskan perbedaannya dari alternatif pada soal.',
    'uraian beralasan': 'Untuk setiap kasus, periksa kesesuaian jawaban dan dasar pemikirannya. Terima alasan, bukti, atau langkah hitung setara yang dapat dipertanggungjawabkan.'
  };

  globalThis.bankQuestion = function bankQuestion(record = {}) {
    const type = text(record.type).toLowerCase(), prompt = text(record.prompt);
    const model = text(record.key), explanation = text(record.explanation), rows = lines(prompt);
    let parsed;
    switch (type) {
      case 'pilihan ganda tunggal': parsed = choices(rows, model, false); break;
      case 'pilihan ganda kompleks': parsed = choices(rows, model, true); break;
      case 'pilihan ganda dua tingkat (jawaban dan alasan)': parsed = twoTier(rows, model); break;
      case 'menjodohkan': parsed = matching(rows, model); break;
      case 'benar/salah majemuk': parsed = statements(rows, model, false); break;
      case 'klasifikasi ketepatan klaim': parsed = statements(rows, model, true); break;
      case 'isian singkat': parsed = shortAnswer(rows, model); break;
    }
    if (parsed) return {...parsed, model, explanation};
    const rubric = rubrics[type] || 'Bandingkan setiap bagian jawaban dengan kunci dan pembahasan. Terima jawaban setara yang dapat dijelaskan.';
    return {prompt, manual: true, model, explanation: [explanation, 'Panduan penilaian: ' + rubric].filter(Boolean).join('\n\n')};
  };
})();
