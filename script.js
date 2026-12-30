(function () {
  'use strict';

  var DENS = { pg: 1.036, vg: 1.261 };
  var GOCCE_ML = 20;
  var CHIAVE_RIC = 'calcolosvapo.ricette';
  var CHIAVE_TEMA = 'calcolosvapo.tema';
  var VOLUMI = [10, 20, 30, 50, 60, 100, 120];
  var CAMPI = ['vol', 'pgNum', 'aromaMl', 'aromaBase', 'nicTarget', 'boostMg', 'boostMl', 'boostBase'];

  var el = function (id) { return document.getElementById(id); };
  var val = function (id) { var n = parseFloat(el(id).value); return isNaN(n) ? 0 : n; };
  var f2 = function (n) { return (Math.round(n * 100) / 100).toFixed(2); };
  var f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };

  var ultimaNic = 'mg';
  var arrotonda = false;
  var gocce = false;
  var ricette = [];
  var ultimoRiepilogo = '';

  var COLORI = { vg: '#4f97e0', pg: '#46c39c', ar: '#e8a33f', ni: '#d9613c' };

  function leggiTema() {
    var t = null;
    try { t = localStorage.getItem(CHIAVE_TEMA); } catch (e) { }
    if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) t = 'chiaro';
    document.documentElement.setAttribute('data-tema', t === 'chiaro' ? 'chiaro' : 'scuro');
  }
  el('tema').addEventListener('click', function () {
    var nuovo = document.documentElement.getAttribute('data-tema') === 'chiaro' ? 'scuro' : 'chiaro';
    document.documentElement.setAttribute('data-tema', nuovo);
    try { localStorage.setItem(CHIAVE_TEMA, nuovo); } catch (e) { }
  });

  VOLUMI.forEach(function (v) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = v + ' ml';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { el('vol').value = v; calcola(); });
    el('volRapide').appendChild(b);
  });

  function hexRgb(h) {
    return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  }
  function miscela(voci) {
    var r = 0, g = 0, b = 0, t = 0;
    voci.forEach(function (v) {
      var c = hexRgb(v.colore);
      r += c[0] * v.ml; g += c[1] * v.ml; b += c[2] * v.ml; t += v.ml;
    });
    if (t <= 0) return '#9fb3bd';
    return 'rgb(' + Math.round(r / t) + ',' + Math.round(g / t) + ',' + Math.round(b / t) + ')';
  }

  function disegnaStrati(voci, V) {
    var g = el('strati');
    if (!g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    var alto = 136, basso = 312, H = basso - alto, y = basso;
    var ns = 'http://www.w3.org/2000/svg';
    voci.forEach(function (v) {
      var h = V > 0 ? Math.max(0, v.ml) / V * H : 0;
      if (h < 0.6) return;
      y -= h;
      var r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', '244');
      r.setAttribute('y', y.toFixed(1));
      r.setAttribute('width', '134');
      r.setAttribute('height', (h + 1).toFixed(1));
      r.setAttribute('fill', v.colore);
      r.setAttribute('opacity', '0.9');
      g.appendChild(r);
      var lume = document.createElementNS(ns, 'rect');
      lume.setAttribute('x', '244');
      lume.setAttribute('y', y.toFixed(1));
      lume.setAttribute('width', '134');
      lume.setAttribute('height', '2');
      lume.setAttribute('fill', '#ffffff');
      lume.setAttribute('opacity', '0.25');
      g.appendChild(lume);
    });
  }

  function calcola() {
    var V = val('vol');
    var pg = Math.min(100, Math.max(0, val('pgNum')));
    var vg = 100 - pg;
    el('pgRange').value = pg;
    var preset = ['50', '60', '70', '40', '30', '20'];
    el('ratioSel').value = preset.indexOf(String(pg)) >= 0 ? String(pg) : 'custom';
    el('ratioOut').textContent = 'PG ' + f1(pg) + '% · VG ' + f1(vg) + '%';

    var aroma = val('aromaMl');
    var aromaPG = parseFloat(el('aromaBase').value);
    if (document.activeElement !== el('aromaPerc')) {
      el('aromaPerc').value = V > 0 ? (Math.round(aroma / V * 1000) / 10) : 0;
    }

    var bMg = val('boostMg'), bMl = val('boostMl');
    var bPG = parseFloat(el('boostBase').value);
    var nBoost, nic;
    if (ultimaNic === 'mg') {
      nic = val('nicTarget');
      nBoost = (bMg * bMl) > 0 ? V * nic / (bMg * bMl) : 0;
      if (document.activeElement !== el('nBoost')) el('nBoost').value = Math.round(nBoost * 100) / 100;
    } else {
      nBoost = val('nBoost');
      nic = V > 0 ? nBoost * bMl * bMg / V : 0;
      if (document.activeElement !== el('nicTarget')) el('nicTarget').value = Math.round(nic * 100) / 100;
    }
    var nVol = nBoost * bMl;

    var pgAgg = V * pg / 100 - aroma * aromaPG - nVol * bPG;
    var vgAgg = V * vg / 100 - aroma * (1 - aromaPG) - nVol * (1 - bPG);
    if (arrotonda) {
      pgAgg = Math.round(pgAgg * 2) / 2;
      vgAgg = V - aroma - nVol - pgAgg;
    }
    var pgReale = V > 0 ? (aroma * aromaPG + nVol * bPG + Math.max(0, pgAgg)) / V * 100 : 0;

    var voci = [
      { id: 'VG', ml: Math.max(0, vgAgg), colore: COLORI.vg, dens: DENS.vg },
      { id: 'PG', ml: Math.max(0, pgAgg), colore: COLORI.pg, dens: DENS.pg },
      { id: 'Nicotina', ml: nVol, colore: COLORI.ni, dens: bPG * DENS.pg + (1 - bPG) * DENS.vg },
      { id: 'Aroma', ml: aroma, colore: COLORI.ar, dens: aromaPG * DENS.pg + (1 - aromaPG) * DENS.vg }
    ];

    function scrivi(idMl, idSec, ml, dens) {
      el(idMl).textContent = f2(ml) + ' ml';
      el(idSec).textContent = f2(ml * dens) + ' g' + (gocce ? ' · ' + Math.round(ml * GOCCE_ML) + ' gocce' : '');
    }
    scrivi('oPG', 'gPG', Math.max(0, pgAgg), DENS.pg);
    scrivi('oVG', 'gVG', Math.max(0, vgAgg), DENS.vg);
    scrivi('oAR', 'gAR', aroma, voci[3].dens);
    scrivi('oNI', 'gNI', nVol, voci[2].dens);

    var totale = aroma + nVol + Math.max(0, pgAgg) + Math.max(0, vgAgg);
    el('tot').textContent = 'Totale in boccetta ' + f2(totale) + ' ml · nicotina ' + f2(nic) +
      ' mg/ml · ' + f2(nBoost) + ' booster da ' + f2(bMl) + ' ml';

    var msg = [];
    var pgMin = V > 0 ? (aroma * aromaPG + nVol * bPG) / V * 100 : 0;
    var pgMax = V > 0 ? 100 - (aroma * (1 - aromaPG) + nVol * (1 - bPG)) / V * 100 : 100;
    if (V <= 0) {
      msg.push('Imposta la quantità di liquido finale da preparare.');
    } else if (aroma + nVol > V + 0.001) {
      msg.push('Aroma e base nicotinata da soli superano il volume finale: riduci uno dei due o aumenta il liquido da preparare.');
    } else if (pgAgg < -0.01 || vgAgg < -0.01) {
      msg.push('Rapporto non raggiungibile con questi ingredienti: puoi restare fra PG ' +
        Math.ceil(pgMin) + '% e PG ' + Math.floor(pgMax) + '%.');
    }
    if (arrotonda && msg.length === 0) {
      msg.push('Valori arrotondati: il rapporto reale che ottieni è PG ' + f1(pgReale) + '% / VG ' + f1(100 - pgReale) + '%.');
    }
    el('avviso').hidden = msg.length === 0;
    el('avviso').textContent = msg.join(' ');

    disegnaStrati(voci, V);
    var mix = miscela(voci);
    var tL = el('tankLiq'); if (tL) tL.setAttribute('fill', mix);
    var sL = el('squonkLiq'); if (sL) sL.setAttribute('fill', mix);
    el('scrNic').textContent = f1(nic) + ' mg';
    el('scrPgVg').textContent = Math.round(pg) + '/' + Math.round(vg);
    var eV = el('etiVol'); if (eV) eV.textContent = V % 1 === 0 ? V : f1(V);

    el('legenda').innerHTML = voci.slice().reverse().map(function (v) {
      return '<li><i style="background:' + v.colore + '"></i>' + v.id + ' <b>' + f2(v.ml) + ' ml</b></li>';
    }).join('');

    Array.prototype.forEach.call(el('volRapide').children, function (b, i) {
      b.setAttribute('aria-pressed', VOLUMI[i] === V ? 'true' : 'false');
    });

    ultimoRiepilogo =
      'Calcolo Svapo — ' + f2(V) + ' ml, PG/VG ' + Math.round(pg) + '/' + Math.round(vg) +
      ', nicotina ' + f2(nic) + ' mg/ml\n' +
      'Aroma: ' + f2(aroma) + ' ml\n' +
      'Base nicotinata: ' + f2(nVol) + ' ml (' + f2(nBoost) + ' booster da ' + f2(bMl) + ' ml a ' + f2(bMg) + ' mg/ml)\n' +
      'PG da aggiungere: ' + f2(Math.max(0, pgAgg)) + ' ml\n' +
      'VG da aggiungere: ' + f2(Math.max(0, vgAgg)) + ' ml\n' +
      'Totale: ' + f2(totale) + ' ml';
  }

  function brindisi(testo) {
    var b = el('brindisi');
    b.textContent = testo;
    b.classList.add('visibile');
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove('visibile'); }, 1900);
  }

  el('ratioSel').addEventListener('change', function () {
    if (this.value !== 'custom') el('pgNum').value = this.value;
    calcola();
  });
  el('pgRange').addEventListener('input', function () { el('pgNum').value = this.value; calcola(); });
  el('aromaPerc').addEventListener('input', function () {
    var p = parseFloat(this.value); if (isNaN(p)) p = 0;
    el('aromaMl').value = Math.round(val('vol') * p / 100 * 100) / 100;
    calcola();
  });
  el('nicTarget').addEventListener('input', function () { ultimaNic = 'mg'; calcola(); });
  el('nBoost').addEventListener('input', function () { ultimaNic = 'nb'; calcola(); });
  ['vol', 'pgNum', 'aromaMl', 'aromaBase', 'boostMg', 'boostMl', 'boostBase'].forEach(function (id) {
    el(id).addEventListener('input', calcola);
    el(id).addEventListener('change', calcola);
  });

  el('bArrotonda').addEventListener('click', function () {
    arrotonda = !arrotonda;
    this.setAttribute('aria-pressed', arrotonda ? 'true' : 'false');
    if (arrotonda) {
      el('vol').value = Math.round(val('vol'));
      el('aromaMl').value = Math.round(val('aromaMl') * 2) / 2;
      el('nBoost').value = Math.round(val('nBoost') * 2) / 2;
      ultimaNic = 'nb';
    }
    calcola();
  });
  el('bGocce').addEventListener('click', function () {
    gocce = !gocce;
    this.setAttribute('aria-pressed', gocce ? 'true' : 'false');
    calcola();
  });
  el('bCopia').addEventListener('click', function () {
    var testo = ultimoRiepilogo;
    function ripiego() {
      var t = document.createElement('textarea');
      t.value = testo; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); brindisi('Riepilogo copiato'); }
      catch (e) { brindisi('Copia non riuscita, selezionalo a mano'); }
      document.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(testo).then(function () { brindisi('Riepilogo copiato'); }, ripiego);
    } else ripiego();
  });
  el('bReset').addEventListener('click', function () {
    var d = { vol: 60, pgNum: 50, aromaMl: 10, aromaBase: '1', nicTarget: 3, boostMg: 20, boostMl: 10, boostBase: '0.5' };
    Object.keys(d).forEach(function (k) { el(k).value = d[k]; });
    ultimaNic = 'mg';
    arrotonda = false; el('bArrotonda').setAttribute('aria-pressed', 'false');
    calcola();
    brindisi('Valori riportati a quelli di partenza');
  });

  function caricaRicette() {
    try {
      var raw = localStorage.getItem(CHIAVE_RIC);
      ricette = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(ricette)) ricette = [];
    } catch (e) { ricette = []; }
  }
  function salvaRicette() {
    try { localStorage.setItem(CHIAVE_RIC, JSON.stringify(ricette)); }
    catch (e) { brindisi('Memoria del browser non disponibile'); }
  }
  function mostraRicette() {
    var lista = el('ricette');
    lista.innerHTML = '';
    if (!ricette.length) {
      lista.innerHTML = '<li class="vuoto">Salva qui le miscele che rifai spesso: restano sul telefono anche dopo aver chiuso l\'app.</li>';
      return;
    }
    ricette.forEach(function (r, i) {
      var li = document.createElement('li');
      var info = document.createElement('div');
      info.className = 'r-nome';
      info.innerHTML = '<b></b><span>' + r.v[0] + ' ml · PG/VG ' + r.v[1] + '/' + (100 - r.v[1]) +
        ' · ' + r.v[4] + ' mg/ml</span>';
      info.querySelector('b').textContent = r.n;
      var carica = document.createElement('button');
      carica.type = 'button'; carica.textContent = 'Carica';
      carica.addEventListener('click', function () {
        CAMPI.forEach(function (id, k) { el(id).value = r.v[k]; });
        ultimaNic = 'mg';
        calcola();
        brindisi('Ricetta caricata');
      });
      var togli = document.createElement('button');
      togli.type = 'button'; togli.textContent = 'Elimina';
      togli.setAttribute('aria-label', 'Elimina la ricetta ' + r.n);
      togli.addEventListener('click', function () {
        ricette.splice(i, 1); salvaRicette(); mostraRicette();
      });
      li.appendChild(info); li.appendChild(carica); li.appendChild(togli);
      lista.appendChild(li);
    });
  }
  el('bSalva').addEventListener('click', function () {
    var nome = el('recName').value.trim();
    if (!nome) {
      el('recErr').hidden = false;
      el('recErr').textContent = 'Dai un nome alla ricetta prima di salvarla.';
      el('recName').focus();
      return;
    }
    el('recErr').hidden = true;
    ricette.unshift({ n: nome, v: CAMPI.map(function (id) { return el(id).value; }) });
    if (ricette.length > 30) ricette.pop();
    el('recName').value = '';
    salvaRicette(); mostraRicette();
    brindisi('Ricetta salvata');
  });
  el('recName').addEventListener('input', function () { el('recErr').hidden = true; });

  leggiTema();
  caricaRicette();
  mostraRicette();
  calcola();
})();
