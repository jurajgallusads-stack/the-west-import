// ==UserScript==
// @name         The West – porovnanie setov
// @namespace    https://github.com/jurajgallusads-stack/the-west-import
// @version      2.5.0
// @description  Porovná tvoje oblečenie s tým, čo sa dá v tvojom svete práve zohnať (obchody, Union Pacific, truhly, trh), pre zvolený level, vrátane vylepšení ★1–★5 a set bonusov (rýchlosť, XP, zber produktov, šťastie, peniaze, boj o pevnosť, útok v súboji chladnou aj strelnou zbraňou).
// @match        https://*.the-west.cz/game.php*
// @match        https://*.the-west.sk/game.php*
// @match        https://*.the-west.net/game.php*
// @run-at       document-idle
// @noframes
// @grant        none
// @updateURL    https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-porovnanie-setov.user.js
// @downloadURL  https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-porovnanie-setov.user.js
// ==/UserScript==

(function () {
  'use strict';

  const SL = ['head', 'neck', 'body', 'belt', 'pants', 'foot', 'right_arm', 'left_arm', 'animal', 'yield'];
  const SN = { head: 'Hlava', neck: 'Krk', body: 'Telo', belt: 'Opasok', pants: 'Nohavice', foot: 'Topánky', right_arm: 'Zbraň (súboj)', left_arm: 'Zbraň (pevnosť)', animal: 'Zviera', yield: 'Produkt' };
  const ROWS = [
    ['travel', 'Celková rýchlosť pohybu', '%'], ['animal', 'Rýchlosť zvieraťa', '%'], ['speed', 'Rýchlosť z predmetov', '%'], ['ride', 'Jazda na koni (body z predmetov)', ''], ['experience', 'Skúsenosti (XP)', '%'],
    ['drop', 'Zber produktov', '%'], ['luck', 'Šťastie', '%'], ['dollar', 'Peniaze', '%'], ['regen', 'Regenerácia', '%'], ['job', 'Pracovné body (všetky práce)', ''],
    ['build_lp', 'Stavba mesta – pracovné body', ''], ['hp', 'Životy (HP)', ''], ['fort_dmg', 'Boj – dmg na zásah (zbraň do pevnosti)', ''],
    ['fort_atk', 'Boj – hodnota útoku (útočník)', ''], ['fort_defv', 'Boj – hodnota obrany (obranca)', ''], ['fort_res', 'Boj – odpor obrancu', ''],
    ['fort_all', 'Boj – celkovo (dmg aj výdrž, útok aj obrana)', ''],
    ['fort_att', 'Boj – útok: dmg na výstrel', ''], ['fort_def', 'Boj – obrana: dmg × (1 + odpor/100)', ''],
    ['duel_atk', 'Súboj – útočná hodnota (Mierenie + Vystupovanie)', ''], ['duel_hit', 'Súboj – šanca na zásah', '%'],
    ['duel_melee', 'Súboj – útok chladnou zbraňou: dmg za súboj', ''], ['duel_fire', 'Súboj – útok strelnou zbraňou: dmg za súboj', '']
  ];
  const SORTS = [['total', '⭐ Celkovo pre mňa (všetky bonusy + boj)'], ['cat', 'Kategórie (podľa eventu)'], ['experience', 'Najviac XP'], ['travel', 'Najrýchlejší pohyb po mape (zviera × predmety)'], ['speed', 'Najviac rýchlosti z predmetov'], ['animal', 'Najrýchlejšie zviera'], ['drop', 'Najviac zberu produktov'], ['luck', 'Najviac šťastia'], ['dollar', 'Najviac peňazí'], ['job', 'Najviac pracovných bodov'], ['luckjob', 'Šťastie + pracovné body (min. hranica)'], ['fort_all', 'Boj o pevnosť – celkovo (dmg + výdrž)'], ['fort_att', 'Boj o pevnosť – útok (najväčší dmg)'], ['fort_def', 'Boj o pevnosť – obrana (odpor + dmg)'], ['duel_melee', 'Súboj – útok chladnou zbraňou (najväčší dmg)'], ['duel_fire', 'Súboj – útok strelnou zbraňou (najväčší dmg)'], ['build_lp', 'Stavba mesta (pracovné body)'], ['az', 'Abecedne']];
  const EVENTS = [
    [/dod|dead/i, 'Day of the Dead'], [/oktoberfest/i, 'Oktoberfest'], [/easter/i, 'Veľká noc'], [/independence/i, 'Deň nezávislosti'],
    [/valentine/i, 'Valentín'], [/holiday|christmas|xmas|dedmoroz|santa/i, 'Vianoce'], [/birthday|b_day|bday/i, 'Narodeniny'],
    [/western_friday|black_friday|sale/i, 'Výpredaje'], [/soccer|football/i, 'Futbal'], [/ifbc|fortbattle|fort/i, 'Bitky o pevnosť'],
    [/okt_setwof|wof/i, 'Koleso šťastia'], [/carnival|fair/i, 'Jarmok / karneval'], [/halloween/i, 'Halloween']
  ];

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // obrázok predmetu (s úrovňou vylepšenia) + herná bublina s bonusmi po prejdení myšou
  const icon = (base, lvl, cls) => {
    if (!base) return `<span class="ic ${cls || ''} empty"></span>`;
    const it = ItemManager.get(base * 1000 + (lvl || 0)) || ItemManager.get(base * 1000);
    if (!it || !it.image) return `<span class="ic ${cls || ''} empty"></span>`;
    return `<img class="ic ${cls || ''}" src="${esc(it.image)}" data-iid="${it.item_id}" alt="">`;
  };
  const dollHtml = side => `<div class="doll${side === 'B' ? ' dollB' : ''}" id="twps-${side}d">` + SL.map(sl => `<div class="cell" style="grid-area:${sl}" id="twps-${side}c-${sl}" data-slot="${sl}"></div>`).join('') + '</div>';
  const renderDoll = (side, sel) => {
    for (const sl of SL) {
      const c = document.getElementById('twps-' + side + 'c-' + sl); if (!c) continue;
      const p = sel[sl]; const it = p && (ItemManager.get(p.base * 1000 + (p.lvl || 0)) || ItemManager.get(p.base * 1000));
      c.innerHTML = it ? `<img src="${esc(it.wear_image || it.image)}" data-iid="${it.item_id}" alt="">${p.lvl ? `<span class="bd">▲${p.lvl}</span>` : ''}` : `<span class="emp">${SN[sl]}</span>`;
    }
    bindPops(document.getElementById('twps-' + side + 'd'));
  };
  const bindPops = root => {
    if (!root) return;
    root.querySelectorAll('img[data-iid]').forEach(img => {
      if (img._twps) return; img._twps = 1;
      const it = ItemManager.get(+img.dataset.iid); if (!it) return;
      try { new ItemPopup(it, {}).bindTo($(img)); } catch (e) { img.title = it.name; }
    });
  };
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  // ---------- výpočet (používa vlastnú kalkulačku hry) ----------
  const NOUNIT = { fort_all: 1, fort_res: 1, job: 1, ride: 1, flexibility: 1, build_lp: 1, fort_att: 1, fort_def: 1, hp: 1, fort_dmg: 1, fort_atk: 1, fort_defv: 1, duel_atk: 1, duel_melee: 1, duel_fire: 1 };
  // Odvodené merania (hodnota pre prázdne oblečenie nie je 0, preto sa pri jednotlivých kusoch odpočíta)
  const ABS = { fort_all: 1, hp: 1, fort_dmg: 1, fort_atk: 1, fort_defv: 1, fort_res: 1, fort_att: 1, fort_def: 1, build_lp: 1, duel_atk: 1, duel_hit: 1, duel_melee: 1, duel_fire: 1 };
  const fmtV = (k, v) => (ABS[k] ? '' : v > 0 ? '+' : '') + v + (NOUNIT[k] ? '' : ' %');
  const DERIVED = { total: 1, fort_all: 1, travel: 1, luckjob: 1, fort_att: 1, fort_def: 1, build_lp: 1, duel_melee: 1, duel_fire: 1 };
  // duelT/duelD/duelR = referenčný súper v súboji: taktika, uhýbanie, odpor (Húževnatosť proti chladnej, Reflex proti strelnej zbrani)
  const PARAM = { minJob: 300, dRef: 100, duelT: 200, duelD: 200, duelR: 200 };
  // Celkové hodnotenie: každá oblasť sa porovná s tým, čo máš práve na sebe (o koľko % lepšia alebo horšia),
  // a oblasti sa spoja podľa dôležitosti 0–10. Predvolená dôležitosť je podľa triedy postavy.
  const AREAS = { work: ['💼', 'Práca', 'XP, zber produktov, šťastie, peniaze a pracovné body'], fort: ['🏰', 'Pevnosť', 'Dmg, presnosť, životy, uhýbanie a odpor, v útoku aj obrane'],
    build: ['🔨', 'Stavba', 'Pracovné body pri stavbe mesta'], move: ['🐎', 'Pohyb', 'Celková rýchlosť pohybu po mape'], duel: ['⚔️', 'Súboj', 'Dmg za súboj lepšou z dvoch zbraní'] };
  const CLASSW = { worker: { work: 10, fort: 5, build: 2, move: 1, duel: 0 }, soldier: { work: 5, fort: 10, build: 0, move: 1, duel: 0 }, duelist: { work: 4, fort: 3, build: 0, move: 1, duel: 10 }, adventurer: { work: 10, fort: 3, build: 0, move: 3, duel: 0 } };
  const WEIGHT = {}; // naplní sa pri otvorení okna, keď už hra pozná triedu postavy
  const hasPremium = b => { try { return !!Premium.hasBonus(b); } catch (e) { return false; } };
  const STONE = 80; // bez zbrane do pevnosti strieľa každý kameňom (50–110)
  let _ref = {};
  const worn = () => { const o = {}; for (const sl of SL) { try { const w = Wear.wear[sl]; if (w && w.obj) o[sl] = { base: Math.floor(w.obj.item_id / 1000), lvl: w.obj.item_id % 1000 }; } catch (e) { } } return o; };
  const refAreas = L => _ref[L] || (_ref[L] = compute(worn(), L, false, true).areas);
  const areaChange = (a, b) => Object.fromEntries(Object.keys(AREAS).map(k => [k, Math.round((b[k] / a[k] - 1) * 1000) / 10]));
  // vážený geometrický priemer pomerov, výsledok v % (0 = rovnako dobré ako porovnávané oblečenie)
  function overall(a, b) {
    let sum = 0, n = 0;
    for (const k in AREAS) { const w = WEIGHT[k]; if (!(w > 0)) continue; sum += w * Math.log(Math.min(20, Math.max(.05, b[k] / a[k]))); n += w; }
    return n ? (Math.exp(sum / n) - 1) * 100 : 0;
  }
  const areasOf = (o, d) => ({
    work: Math.pow(['experience', 'drop', 'luck', 'dollar'].reduce((m, k) => m * Math.max(.1, 1 + o[k] / 100), 1) * Math.max(.1, 1 + o.job / 500), 1 / 5),
    fort: Math.max(.1, d.fort_all), build: Math.max(1, d.build_lp), move: Math.max(1, 100 + o.travel), duel: Math.max(1, d.duel_melee, d.duel_fire)
  });
  let _baseRide = null;
  function baseRide() {
    if (_baseRide === null) { try { _baseRide = (CharacterSkills.skills.ride.points || 0) + (CharacterSkills.attributes.flexibility.points || 0); } catch (e) { _baseRide = 0; } }
    return _baseRide;
  }
  // schopnosti postavy bez oblečenia: vlastné body + body vlastnosti (každý bod vlastnosti pridá +1 jej 5 schopnostiam)
  const ATTR = { leadership: 'charisma', aim: 'dexterity', pitfall: 'dexterity', repair: 'dexterity', dodge: 'flexibility', hide: 'flexibility', health: 'strength', build: 'strength',
    appearance: 'charisma', punch: 'strength', shot: 'dexterity' };
  let _baseSk = null;
  function baseSkills() {
    if (_baseSk) return _baseSk;
    _baseSk = {};
    for (const k in ATTR) { try { _baseSk[k] = (CharacterSkills.skills[k].points || 0) + (CharacterSkills.attributes[ATTR[k]].points || 0); } catch (e) { _baseSk[k] = 0; } }
    return _baseSk;
  }
  // Súčty z predmetov (vrátane vlastností) → merania. Vzorce boja: InnoGames KB „Fort battle formulas“,
  // stavba mesta: 3× Stavať + Opravy + Vodcovstvo (+ pracovné body pre všetky práce), robotník +5 %.
  const FORTC = ['leadership', 'aim', 'dodge', 'hide', 'pitfall', 'health', 'dmgw', 'fo', 'fd', 'fds', 'fr'];
  // Súboj (wiki The West „Duels“): 8 kôl, v každom náhodné číslo 1…útok proti 1…obrana súpera.
  // Útok = Mierenie + 5; ak má útočník viac Vystupovania než súper Taktiky, dostane bonus na Mierenie
  // (hráči namerali až +100 %; tu rastie plynule do +100 % pri náskoku 50 bodov). Obrana súpera = Uhýbanie + 5.
  // Dmg = priemer zbrane (+ bonus poškodenia) × násobok podľa (Sila úderu alebo Streľba − odpor súpera), 25 % až 175 %.
  const DUELC = ['aim', 'appearance', 'punch', 'shot', 'wm', 'wf', 'dmgb'];
  const TOTC = ['experience', 'drop', 'luck', 'dollar', 'job', 'animal', 'ride', 'speed'], TOTX = [...new Set([...FORTC, 'build', 'repair', ...DUELC])];
  const DMGTAB = [[-100, 25], [-55, 30], [-40, 35], [-30, 40], [-20, 55], [-10, 70], [-5, 85], [-3, 90], [0, 100], [3, 110], [5, 115], [10, 130], [20, 145], [30, 160], [40, 165], [55, 170], [100, 175]];
  const dmgMult = d => {
    if (d <= DMGTAB[0][0]) return DMGTAB[0][1] / 100;
    for (let i = 1; i < DMGTAB.length; i++) if (d <= DMGTAB[i][0]) { const [a, pa] = DMGTAB[i - 1], [b, pb] = DMGTAB[i]; return (pa + (pb - pa) * (d - a) / (b - a)) / 100; }
    return DMGTAB[DMGTAB.length - 1][1] / 100;
  };
  // pri hodnotení samostatného kusu bez zbrane sa počíta s referenčnou zbraňou (priemerný dmg 3 × level)
  const refWeapon = L => 3 * L;
  function duel(x, L, ref) {
    const b = baseSkills();
    const S = k => Math.max(0, (b[k] || 0) + (x[k] || 0));
    const app = S('appearance');
    const bonus = 1 + Math.min(1, Math.max(0, (app - PARAM.duelT) / 50));
    const A = S('aim') * bonus + 5, D = PARAM.duelD + 5;
    const hit = A >= D ? 1 - D / (2 * A) : A / (2 * D);
    const w = (avg, sk) => { const a = avg || (ref ? refWeapon(L) : 0); return a ? 8 * hit * (a + (x.dmgb || 0)) * dmgMult(S(sk) - PARAM.duelR) : 0; };
    return { duel_atk: A, duel_hit: hit * 100, duel_melee: w(x.wm, 'punch'), duel_fire: w(x.wf, 'shot') };
  }
  function derive(x, L, ref) {
    const b = baseSkills(), lp = (Character.lifePointPerHealthSkill || 10), lpb = (Character.lifePointPerHealthSkillBonus || 0);
    // Bonus triedy v boji o pevnosť (s prémiou charakteru dvojnásobný): robotník +20 % Mierenie a Uhýbanie, vojak +25 % Vodcovstvo.
    const twice = hasPremium('character') ? 2 : 1, cls = Character.charClass;
    const boost = cls === 'worker' ? { aim: 1 + .2 * twice, dodge: 1 + .2 * twice } : cls === 'soldier' ? { leadership: 1 + .25 * twice } : {};
    const raw = k => Math.max(0, (b[k] || 0) + (x[k] || 0)), S = k => raw(k) * (boost[k] || 1);
    const Ld = S('leadership'), hp = 100 + (L - 1) * lp + S('health') * (lp + lpb);
    const beg = Math.max(0, 15 * (1 - L / 250));
    const dmg = ((x.dmgw || 0) + (x.fds || 0)) * (1 + Ld / hp);
    const atk = h => Math.pow(Ld, 0.5) + Math.pow(S('aim'), 0.5) + Math.pow(h, 0.6) + (x.fo || 0) + beg + 10;
    const dfv = h => Math.pow(Ld, 0.5) + Math.pow(S('dodge'), 0.5) + Math.pow(h, 0.6) + (x.fd || 0) + beg + 10;
    const res = h => 300 * h / hp + (x.fr || 0);
    const R = PARAM.dRef;
    const aA = atk(S('hide')), aD = atk(S('pitfall')), dD = dfv(S('pitfall'));
    // útok: priemerný dmg na výstrel proti obrancovi s hodnotou obrany R
    const fort_att = dmg * aA / (aA + R);
    // obrana (obranca, Nastražiť pasce): dmg na výstrel × (1 + odpor / 100) – čo najväčší odpor aj dmg naraz
    const fort_def = dmg * aD / (aD + R) * (1 + res(S('pitfall')) / 100);
    const build_lp = (3 * raw('build') + raw('repair') + raw('leadership') + (x.job || 0)) * (cls === 'worker' ? 1 + .05 * twice : 1);
    // výdrž: koľko výstrelov súpera s útokom 100 vydržíš (životy, odpor, úhyb)
    const last = h => hp * (1 + res(h) / 100) * (R + dfv(h)) / R;
    const fort_all = Math.pow(fort_att * last(S('hide')) * dmg * aD / (aD + R) * last(S('pitfall')), 1 / 4);
    const luckjob = (x.luck || 0) * 100 - Math.max(0, PARAM.minJob - (x.job || 0));
    return Object.assign({ hp, fort_dmg: dmg, fort_atk: aA, fort_defv: dD, fort_res: res(S('pitfall')), fort_all, fort_att, fort_def, build_lp, luckjob }, duel(x, L, ref));
  }
  function compute(sel, L, ref, noTotal) {
    const ch = { level: L };
    const t = { animal: 0, speed: 0, experience: 0, drop: 0, luck: 0, dollar: 0, regen: 0, job: 0, ride: 0, flexibility: 0,
      leadership: 0, aim: 0, dodge: 0, hide: 0, pitfall: 0, health: 0, build: 0, repair: 0, strength: 0, dexterity: 0, charisma: 0,
      appearance: 0, punch: 0, shot: 0, wm: 0, wf: 0,
      damage: 0, wdmg: STONE, fort_offense: 0, fort_defense: 0, fort_offense_sector: 0, fort_defense_sector: 0, fort_damage_sector: 0, fort_resistance: 0 };
    const add = (x, e) => {
      if (!x || !(x.key in t) || x.key === 'animal' || x.key === 'wdmg' || x.key === 'wm' || x.key === 'wf') return;
      if (x.key === 'job' && e && e.type === 'job' && e.job !== 'all') return;
      t[x.key] += Number(x.value) || 0;
    };
    const cnt = {};
    for (const s of SL) {
      const p = sel[s]; if (!p || !p.base) continue;
      const it = ItemManager.get(p.base * 1000 + (p.lvl || 0)) || ItemManager.get(p.base * 1000); if (!it) continue;
      const bx = new west.item.BonusExtractor(ch, it.item_level || 0);
      // Bonus poškodenia platí iba pre zbraň, na ktorej je. Hra ho (aj s vylepšením) zaráta v getDamage.
      const arm = /_arm$/.test(s);
      for (const e of ((it.bonus && it.bonus.item) || [])) { const v = bx.getExportValue(e); if (!(arm && v && v.key === 'damage')) add(v, e); }
      const dm = arm && it.damage ? (it.getDamage ? it.getDamage(ch) : { min: +it.damage.damage_min || 0, max: +it.damage.damage_max || 0 }) : null;
      if (it.speed) t.animal = Math.max(t.animal, 1 / it.speed - 1);
      if (s === 'left_arm' && dm) t.wdmg = (dm.min + dm.max) / 2;
      // zbraň do súboja: strelná (sub_type „shot“) alebo chladná (ostatné)
      if (s === 'right_arm' && dm) t[it.sub_type === 'shot' ? 'wf' : 'wm'] = (dm.min + dm.max) / 2;
      if (it.set) cnt[it.set] = (cnt[it.set] || 0) + 1;
    }
    const sets = [];
    const bx0 = new west.item.BonusExtractor(ch, 0);
    for (const k in cnt) {
      const s = west.storage.ItemSetManager.get(k); if (!s) continue;
      if (cnt[k] >= 2) sets.push(s.name.trim() + ' ' + cnt[k] + '/' + s.items.length);
      for (const e of (s.getMergedStages(cnt[k]) || [])) add(bx0.getExportValue(e), e);
    }
    const o = {};
    for (const k of ['animal', 'speed', 'experience', 'drop', 'luck', 'dollar', 'regen']) o[k] = Math.round(t[k] * 1000) / 10;
    o.job = Math.round(t.job);
    o.ride = Math.round(t.ride + t.flexibility);
    // Pohyb po mape (wiki The West): (100 % + zviera + 1 % za bod jazdy) × (100 % + rýchlosť z predmetov)
    o.travel = Math.round(((1 + t.animal + (baseRide() + t.ride + t.flexibility) / 100) * (1 + t.speed) - 1) * 1000) / 10;
    // súčty z predmetov pre boj a stavbu (vlastnosť pridá bod každej svojej schopnosti)
    const x = { leadership: t.leadership + t.charisma, aim: t.aim + t.dexterity, pitfall: t.pitfall + t.dexterity, repair: t.repair + t.dexterity,
      dodge: t.dodge + t.flexibility, hide: t.hide + t.flexibility, health: t.health + t.strength, build: t.build + t.strength,
      dmgw: t.wdmg + t.damage, fo: t.fort_offense + t.fort_offense_sector, fd: t.fort_defense + t.fort_defense_sector, fds: t.fort_damage_sector, fr: t.fort_resistance,
      job: t.job, luck: t.luck,
      appearance: t.appearance + t.charisma, punch: t.punch + t.strength, shot: t.shot + t.dexterity, wm: t.wm, wf: t.wf, dmgb: t.damage };
    o.x = x;
    const d = derive(x, L, ref);
    for (const k of ['hp', 'fort_dmg', 'fort_atk', 'fort_defv', 'fort_all', 'fort_att', 'build_lp']) o[k] = Math.round(d[k]);
    o.fort_def = Math.round(d.fort_def);
    o.fort_res = Math.round(d.fort_res * 10) / 10;
    o.luckjob = Math.round(d.luckjob * 10) / 10;
    o.duel_atk = Math.round(d.duel_atk); o.duel_hit = Math.round(d.duel_hit * 10) / 10;
    o.duel_melee = Math.round(d.duel_melee); o.duel_fire = Math.round(d.duel_fire);
    o.sets = sets;
    o.areas = areasOf(o, d);
    if (!noTotal) o.total = Math.round(overall(refAreas(L), o.areas) * 10) / 10;
    return o;
  }

  const _empty = {};
  const clearValCaches = () => { _ref = {}; for (const o of [single, setCache, _empty]) for (const k in o) delete o[k]; };
  const emptyVal = L => _empty[L + '|' + PARAM.minJob] || (_empty[L + '|' + PARAM.minJob] = compute({}, L, true));
  // hodnota jedného predmetu (na zoradenie zoznamov)
  const single = {};
  function itemValue(base, key, L) {
    const ck = base + '|' + L; let v = single[ck];
    if (!v) { const sel = {}; const it = ItemManager.get(base * 1000); sel[it.type] = { base, lvl: 0 }; v = single[ck] = compute(sel, L, true); }
    return DERIVED[key] ? Math.round(((v[key] || 0) - (emptyVal(L)[key] || 0)) * 10) / 10 : (v[key] || 0);
  }

  // hodnota celého setu (všetky kusy, ktoré sa zmestia do slotov), na zoradenie setov
  const setCache = {};
  function setValue(setKey, key, L) {
    const ck = setKey + '|' + L; let v = setCache[ck];
    if (!v) {
      const si = CAT.setInfo[setKey]; const sel = {};
      for (const id of (si ? si.items : [])) { const it = ItemManager.get(id * 1000) || ItemManager.get(id); if (it && SL.includes(it.type) && !sel[it.type]) sel[it.type] = { base: it.item_base_id || Math.floor(it.item_id / 1000), lvl: 0 }; }
      v = setCache[ck] = compute(sel, L, true);
    }
    return DERIVED[key] ? Math.round(((v[key] || 0) - (emptyVal(L)[key] || 0)) * 10) / 10 : (v[key] || 0);
  }
  const SORTNAME = { total: 'celkovo pre mňa', fort_all: 'boj – celkovo', experience: 'XP', travel: 'celková rýchlosť pohybu', ride: 'jazda na koni', speed: 'rýchlosť z predmetov', animal: 'rýchlosť zvieraťa', drop: 'zber produktov', luck: 'šťastie', dollar: 'peniaze', job: 'pracovné body', luckjob: 'šťastie pri min. pracovných bodoch', fort_att: 'boj – útok', fort_def: 'boj – obrana', duel_melee: 'súboj – útok chladnou zbraňou', duel_fire: 'súboj – útok strelnou zbraňou', build_lp: 'stavba mesta' };
  // ---------- odkiaľ sa predmet dá teraz získať ----------
  // 🎒 mám (inventár, na sebe alebo v truhle v inventári) · 🏪 obchod v meste · 🛒 Union Pacific a cestujúci obchodník
  // 🎁 truhla alebo pytel, ktoré sa práve predávajú (Vianoce a pod.) · 🎀 vianočné darčeky z prác · ⚖️ trh (práve v ponuke) · ⛏ nález z prác · 🚫 teraz sa nedá zohnať.
  // Ponuku obchodu a trhu posiela hra pre konkrétny svet, takže zoznam platí vždy pre svet, v ktorom hráš.
  const KINDS = {
    inv: ['🎒', 'mám', 'Veci, ktoré máš v inventári, na sebe alebo v truhle v inventári'],
    shop: ['🏪', 'obchod v meste', 'Bežne na kúpu u obchodníkov v mestách (úroveň obchodu 1–40)'],
    up: ['🛒', 'Union Pacific', 'Priamo na kúpu v Union Pacific obchode alebo u cestujúceho obchodníka'],
    chest: ['🎁', 'truhly a pytle', 'Z truhlíc a vianočných pytlov, ktoré sa teraz predávajú v Union Pacific obchode'],
    gift: ['🎀', 'darčeky', 'Z truhlíc, ktoré môžu padnúť z vianočných darčekov nájdených pri práci (Honba za dárky, do 7. 1. 2027)'],
    market: ['⚖️', 'trh', 'Práve v ponuke na trhu v tomto svete, aj v truhliciach, ktoré tam niekto predáva'],
    drop: ['⛏', 'nálezy z prác', 'Vzácne predmety, ktoré sa dajú nájsť pri práci'],
    none: ['🚫', 'nedostupné', 'Staré eventy, súťaže, úlohy a všetko, čo sa teraz v tomto svete nedá kúpiť ani nájsť']
  };
  const baseOf = it => it.item_base_id || Math.floor(it.item_id / 1000);
  const baseOfId = id => Math.floor((id >= 100000 ? id : id * 1000) / 1000);

  // Vianočný darček ukáže v hre iba 9 vecí a „jeden z dalších 52“. Truhly v ňom a ich šance v % sú z oznámenia
  // Honba za dárky 2026 na fóre The West. Pri ďalšej akcii stačí pridať nový riadok.
  const GIFTS = [{
    base: 55049, from: Date.UTC(2026, 11, 16, 11), until: Date.UTC(2027, 0, 7, 11),
    chests: {
      51325: 1.5, 51326: 1.5, 51327: 1.5, 51328: 1.5, 51329: 1.5, 51815: 1.2, 51814: 1.2, 51813: 1.2, 51812: 1.2, 51811: 1.2,
      52270: 1, 52269: 1, 52268: 1, 52267: 1, 52266: 1, 52749: .7, 52748: .7, 52747: .7, 52746: .7, 52745: .7,
      53122: .7, 53121: .7, 53120: .7, 53119: .7, 53118: .7
    }
  }];

  // Čo je v truhle. Hra obsah buď vypíše s percentami, alebo iba povie „všetky predmety zo sady …“;
  // vtedy sa set nájde podľa eventu, roka a mena v názve truhly. Čo sa určiť nedá, sa nezaráta.
  function chestResolver(all) {
    const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/[\u00a0\s]+/g, ' ').trim();
    const low = s => plain(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const lines = i => [].concat(i.usebonus || []).map(plain);
    const list = Object.values(all).filter(i => i && i.name && i.item_id === baseOf(i) * 1000).sort((a, b) => baseOf(a) - baseOf(b));
    const isChest = i => i.type === 'yield' && i.usetype === 'use' && !i.set && lines(i).length > 0;
    const isGear = i => SL.includes(i.type) && !isChest(i);
    const byBase = new Map(list.map(i => [baseOf(i), i])), byName = new Map();
    for (const i of list) { const k = low(i.name); if (!byName.has(k)) byName.set(k, []); byName.get(k).push(i); }
    // Hra píše udalosti rôzne (octoberfest, indep_, christmas…), preto sa najprv zjednotia.
    const eventOf = s => {
      s = String(s || '').replace(/octoberfest/, 'oktoberfest').replace(/indep[a-z]*/, 'independence').replace(/christmas|xmas/, 'holiday')
        .replace(/^holiday_(20\d\d)_(?=easter|independence|oktoberfest|dod)/, '$1_');
      const m = /(easter|independence|oktoberfest|dod|holiday|valentine|western_friday|b_?day)/.exec(s), y = /20\d\d/.exec(s);
      return m && y ? m[1] + y[0] : '';
    };
    // Postavy eventu: oblečenie, zviera a zbrane idú v hre za sebou. Nová postava začína pokrývkou hlavy,
    // druhým kusom toho istého druhu, inou udalosťou alebo za truhlou predošlej postavy.
    const chars = []; let cur = null;
    for (const i of list) {
      if (isChest(i)) { cur = null; continue; }
      if (!i.set || !SL.includes(i.type)) continue;
      const ev = eventOf(i.set), slot = i.type + (i.type === 'right_arm' ? i.sub_type : '');
      if (!cur || (ev && cur.ev && cur.ev !== ev) || i.type === 'head' || cur.slots.has(slot) || baseOf(i) - cur.last > 6) { cur = { ev, items: [], slots: new Set(), last: 0 }; chars.push(cur); }
      cur.ev = cur.ev || ev; cur.items.push(i); cur.slots.add(slot); cur.last = baseOf(i);
    }
    // Kus oblečenia, ktorý má v hre číslo mimo poradia, patrí k postave, ktorá má zvyšok jeho setu.
    const bySet = new Map(); for (const i of list) if (i.set && SL.includes(i.type)) { if (!bySet.has(i.set)) bySet.set(i.set, []); bySet.get(i.set).push(i); }
    for (const c of chars) for (const key of new Set(c.items.map(i => i.set))) {
      const whole = bySet.get(key); if (c.items.filter(i => i.set === key).length < 4 || whole.length > 6) continue;
      for (const i of whole) if (!c.items.includes(i) && !c.slots.has(i.type)) { c.items.push(i); c.slots.add(i.type); }
    }
    const GENERIC = /^(truhl|sad|oble|zbra|zbro|vsech|predme|poloz|obsah|jeden|jedn|event|herni|udalost|kone|konsk|sedlo|sedla|sedlem|taska|balic|krab|tato|dostan|damsk|pansk|vanoc|oktob|velik|mrtvy)/;
    const words = s => new Set(low(s).split(/[^a-z]+/).filter(w => w.length >= 4 && !GENERIC.test(w)).map(w => w.replace(/(uv|ov[aeyoui][a-z]{0,2}|in[aeyoi]?)$/, '').slice(0, 5)));
    for (const c of chars) { c.words = new Map(); for (const i of c.items) for (const w of words(i.name)) c.words.set(w, (c.words.get(w) || 0) + 1); }
    // Ktoré časti výbavy truhla obsahuje („sada oblečení a zbraní“ = bez zvieraťa); null = všetko.
    const CLOTHES = ['head', 'neck', 'body', 'belt', 'pants', 'foot'];
    const partsOf = d => { const c = /oblecen/.test(d) || / sady (?!zbran).* a (sad[yu] )?zbran/.test(d), z = /zbran/.test(d), a = /zvir|kun|kone|sedl|lapac|panev|krys/.test(d); return c || z || a ? { c, z, a } : null; };
    const inPart = (i, p) => !p || (CLOTHES.includes(i.type) ? p.c : /_arm$/.test(i.type) ? p.z : p.a);
    const memo = new Map(), percent = it => lines(it).map(l => /^(\d+(?:[.,]\d+)?) ?% ?(.*)$/.exec(l)).filter(Boolean);
    // V ktorej udalosti leží truhla bez vlastného označenia, napr. Zombie truhla v Truhle Dňa mŕtvych 2025.
    const inside = new Map();
    for (const i of list) if (isChest(i)) { const e = eventOf(i.short); if (e) for (const m of percent(i)) if (!inside.has(low(m[2]))) inside.set(low(m[2]), e); }
    // → Map(predmet → šanca v %), najviac 4 truhly do hĺbky
    function open(b, depth) {
      if (memo.has(b)) return memo.get(b);
      const out = new Map(); memo.set(b, out);
      const it = byBase.get(b); if (!it || !isChest(it) || depth > 4) return out;
      const ev = eventOf(it.short) || inside.get(low(it.name)) || '';
      const put = (x, p) => { const k = typeof x === 'number' ? x : baseOf(x); out.set(k, Math.min(100, (out.get(k) || 0) + p)); };
      const gift = GIFTS.find(g => g.base === b);
      if (gift) { for (const k in gift.chests) open(+k, depth + 1).forEach((q, x) => put(x, gift.chests[k] * q / 100)); return out; }
      // Vianočný pytel: jeden kus z truhlíc toho istého roka (v hre ležia hneď vedľa neho) alebo z plateného valentínskeho setu.
      const bag = /^holiday_(20\d\d)_bag$/.exec(it.short || '');
      if (bag) {
        const p = Math.min(1, ...percent(it).map(m => parseFloat(m[1].replace(',', '.')))), found = new Set();
        for (let k = b - 5; k <= b + 5; k++) if (k !== b && !GIFTS.some(g => g.base === k)) open(k, depth + 1).forEach((q, x) => found.add(x));
        list.forEach(i => { if (i.set === 'valentine_' + bag[1] + '_set_1') found.add(baseOf(i)); });
        found.forEach(x => put(x, p)); return out;
      }
      const listed = percent(it);
      if (listed.length) {
        for (const [, p, name] of listed) {
          const found = (byName.get(low(name)) || []).filter(x => x !== it && (isGear(x) || isChest(x)));
          if (!found.length) continue;
          const x = found.sort((m, n) => Math.abs(baseOf(m) - b) - Math.abs(baseOf(n) - b))[0], chance = parseFloat(p.replace(',', '.'));
          if (isChest(x)) open(baseOf(x), depth + 1).forEach((q, k) => put(k, chance * q / 100)); else put(x, chance);
        }
        // Truhla přátel ze salónu: hra vypíše iba prvých deväť kusov, ostatné majú rovnakú šancu a poznať ich podľa mena.
        if (it.short === 'item_54712') for (const i of list) if (SL.includes(i.type) && /^(waupeeho|mariin[a-z]*|johnov[a-z]*|johnuv|henryho) drah|^(kun|sedlo) pro fanouska the west/.test(low(i.name)) && !out.has(baseOf(i))) put(i, 2.7);
        return out;
      }
      const direct = list.filter(i => i.set && SL.includes(i.type) && i.set === 'set_' + String(it.short).replace(/_set$/, ''));
      if (direct.length) { direct.forEach(i => put(i, 100)); return out; }
      const mine = eventOf(it.short), inEvent = e => e ? chars.filter(c => c.ev === e) : [];
      if (/holiday_chest/.test(it.short)) { inEvent(ev).forEach(c => c.items.forEach(i => put(i, 100))); return out; }
      const text = low(it.name + ' ' + it.description), want = [...words(text)];
      // Slovo, ktoré má v názve viac postáv (napr. Thunder), postavu neurčuje.
      const has = (c, w) => (c.words.get(w) || 0) >= c.items.length * .6;
      const named = pool => pool.filter(c => want.some(w => has(c, w) && pool.filter(o => has(o, w)).length === 1));
      const any = c => Math.max(0, ...want.map(w => c.words.get(w) || 0));
      // Najprv udalosť truhly, bez nej postavy s blízkym číslom a až potom udalosť truhly, v ktorej leží.
      const near = chars.filter(c => Math.abs(c.last - b) <= 60), pools = inEvent(mine).length ? [inEvent(mine)] : [near, inEvent(ev)];
      let hit = [];
      for (const pool of pools) if (!hit.length) hit = named(pool);
      for (const pool of pools) {
        if (hit.length) break;
        const gap = c => (b > c.last ? b - c.last : 1e6), best = [...pool].sort((x, y) => any(y) - any(x) || gap(x) - gap(y))[0];
        if (best && (any(best) || (pool !== near && gap(best) <= 3))) hit = [best];
      }
      const desc = low(it.description), parts = hit.length > 1 || !desc.includes(',') ? partsOf(desc) : null;
      hit.forEach(c => c.items.filter(i => inPart(i, parts)).forEach(i => put(i, 100)));
      return out;
    }
    return b => open(b, 0);
  }

  const Avail = (() => {
    const KEY = 'twps_avail:' + location.host, SHOP_TTL = 3 * 36e5, MARKET_TTL = 36e5, MIN_CHANCE = 2;
    const TOWN_SHOP = { head: 'tailor', body: 'tailor', pants: 'tailor', foot: 'tailor', neck: 'general', belt: 'general', animal: 'general', yield: 'general', right_arm: 'gunsmith', left_arm: 'gunsmith' };
    let data = lsGet(KEY, {}), map = new Map(), resolve = null, busy = false, failed = false;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const call = (mode, ...args) => new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('hra neodpovedala')), 15000);
      (mode ? Ajax.remoteCallMode : Ajax.remoteCall).call(Ajax, ...args, r => { clearTimeout(t); if (!r || r.error) rej(new Error('hra vrátila chybu')); else res(r); });
    });

    // Union Pacific obchod: jedna požiadavka, rovnaká ako po kliknutí na SHOP.
    async function loadShop() {
      const r = await call(true, 'shop_trader', 'index', {}), seen = new Map();
      const walk = (v, depth) => {
        if (!v || typeof v !== 'object' || depth > 6) return;
        if (v.item_id !== undefined) { if (!seen.has(v.item_id)) seen.set(v.item_id, [baseOfId(v.item_id), v.price_nuggets || 0, v.price_dollar || 0, v.price_veteran || 0, v.tab === 'trader' ? 1 : 0, v.limited_time || 0]); return; }
        for (const k in v) walk(v[k], depth + 1);
      };
      walk(r.inventory, 0);
      if (!seen.size) throw new Error('prázdna ponuka obchodu');
      data.shop = [...seen.values()]; data.shopTs = Date.now(); lsSet(KEY, data);
    }
    // Trh: jedna požiadavka na druh výbavy, rovnaká ako rozbalenie druhu v Trh → Koupit. Vráti všetko, čo je v ponuke.
    async function loadMarket() {
      const ids = new Set();
      for (const type of SL) {
        const r = await call(false, 'building_market', 'search_accordion', { pattern: '', type, direction: 'SELL' });
        for (const id of (Array.isArray(r.items) ? r.items : Object.values(r.items || {}))) ids.add(baseOfId(+id));
        await wait(500);
      }
      data.market = [...ids]; data.marketTs = Date.now(); lsSet(KEY, data);
    }

    const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const add = (b, kind, text, chance) => { if (!map.has(b)) map.set(b, []); const l = map.get(b); if (!l.some(s => s.kind === kind && s.text === text)) l.push({ kind, text, chance }); };
    const nameOf = b => ((ItemManager.get(b * 1000) || {}).name || '').trim();
    function rebuild() {
      map = new Map();
      if (!resolve) resolve = chestResolver(ItemManager.getAll());
      // Náhodné truhly so stovkami vecí sa nerátajú: kus musí mať aspoň 2 % šancu.
      // Vianočné pytle a darčeky sú výnimka, tam sa vie presne, čo obsahujú.
      const exact = b => GIFTS.some(g => g.base === b) || /^holiday_20\d\d_bag$/.test((ItemManager.get(b * 1000) || {}).short || '');
      const openTo = (b, kind, text) => { const min = exact(b) ? 0 : MIN_CHANCE; resolve(b).forEach((p, x) => { if (p >= min) add(x, kind, text, p); }); };
      const now = Date.now() / 1000;
      for (const g of GIFTS) if (now * 1000 >= g.from && now * 1000 < g.until) openTo(g.base, 'gift', nameOf(g.base) || 'vianočný darček');
      for (const [b, nuggets, dollar, veteran, trader, until] of (data.shop || [])) {
        if (until && until < now) continue;
        const price = [nuggets ? money(nuggets) + ' nuggetov' : '', dollar ? '$' + money(dollar) : '', veteran ? money(veteran) + ' veteránskych bodov' : ''].filter(Boolean).join(' / ');
        add(b, 'up', (trader ? 'cestujúci obchodník' : 'Union Pacific') + (price ? ', ' + price : ''), 100);
        openTo(b, 'chest', nameOf(b) + (price ? ', ' + price : ''));
      }
      for (const b of (data.market || [])) { add(b, 'market', 'trh', 100); openTo(b, 'market', 'trh: ' + nameOf(b)); }
      try { for (const i of (Bag.getItemsByType('yield') || [])) if (i && i.obj) { const b = baseOfId(i.obj.item_id); openTo(b, 'inv', 'v inventári: ' + nameOf(b)); } } catch (e) { }
      loadTowns();
    }
    // Ak skript „Kde kúpiť do zbierky“ pozná sortiment takmer všetkých obchodov sveta, platí ten; inak úroveň obchodu 1–40.
    let towns = {};
    function loadTowns() {
      towns = {};
      const db = lsGet('twzo:' + location.host, {}), n = ((db.towns && db.towns.list) || []).length; if (!n || !db.shops) return;
      for (const type of ['tailor', 'general', 'gunsmith']) {
        const keys = Object.keys(db.shops).filter(k => k.endsWith(':' + type));
        if (keys.length >= n * .9) towns[type] = new Set(keys.flatMap(k => db.shops[k][3] || []));
      }
    }
    const inTown = (it, b) => it.traderlevel >= 1 && it.traderlevel <= 40 && !/achiev/i.test(it.short || '') && (!towns[TOWN_SHOP[it.type]] || towns[TOWN_SHOP[it.type]].has(b));
    const cache = new Map();
    function sources(b) {
      if (cache.has(b)) return cache.get(b);
      const it = ItemManager.get(b * 1000) || {}, out = [...(map.get(b) || [])];
      if (inTown(it, b)) out.push({ kind: 'shop', text: 'obchod v meste', chance: 100 });
      if (!out.some(s => s.kind !== 'inv') && it.dropable) out.push({ kind: 'drop', text: 'nález pri práci', chance: 0 });
      if (!out.some(s => s.kind !== 'inv')) out.push({ kind: 'none', text: 'teraz sa nedá zohnať', chance: 0 });
      cache.set(b, out); return out;
    }
    const refresh = () => { cache.clear(); rebuild(); };

    // Pri otvorení okna: obchod najviac raz za 3 hodiny, trh raz za hodinu (spolu najviac 11 požiadaviek, iba na čítanie).
    async function update(force, changed) {
      if (busy) return;
      const shop = force || !data.shop || Date.now() - (data.shopTs || 0) > SHOP_TTL, market = force || !data.market || Date.now() - (data.marketTs || 0) > MARKET_TTL;
      if (!shop && !market) return;
      busy = true; failed = false; changed();
      try { if (shop) await loadShop(); } catch (e) { failed = true; }
      if (shop) { refresh(); changed(); }
      try { if (market) await loadMarket(); } catch (e) { failed = true; }
      busy = false; refresh(); changed();
    }
    const status = () => {
      const at = ts => new Date(ts).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
      if (busy) return '⏳ Zisťujem, čo sa dá v tomto svete zohnať…';
      const part = (n, ts) => n + ': ' + (ts ? at(ts) : 'nenačítané');
      return (failed ? '⚠ Niečo sa nepodarilo načítať. ' : '') + part('Obchod', data.shopTs) + ' · ' + part('Trh', data.marketTs);
    };
    const ready = () => !busy && !!data.shop && !!data.market;
    return { sources, refresh, update, status, ready };
  })();

  let OWNED = {};
  function loadOwned() {
    OWNED = {};
    const put = id => { const b = Math.floor(id / 1000), l = id % 1000; if (!(b in OWNED) || l > OWNED[b]) OWNED[b] = l; };
    for (const sl of SL) {
      try { for (const i of (Bag.getItemsByType(sl) || [])) if (i && i.obj) put(i.obj.item_id); } catch (e) { }
      try { const w = Wear.wear[sl]; if (w && w.obj) put(w.obj.item_id); } catch (e) { }
    }
  }
  const SRC = { inv: true, shop: true, up: true, chest: true, gift: true, market: true, drop: false, none: false };
  const allowed = base => (SRC.inv && base in OWNED) || Avail.sources(base).some(s => SRC[s.kind]);
  // Celý set sa ponúkne, iba ak sa dá zohnať každý jeho kus.
  const setOk = si => si.items.length > 0 && si.items.every(id => { const b = baseOfId(id), it = ItemManager.get(b * 1000); return !it || !SL.includes(it.type) || allowed(b); });
  const tagOf = base => (base in OWNED ? KINDS.inv[0] : '') + [...new Set(Avail.sources(base).map(s => KINDS[s.kind][0]))].filter(x => !(base in OWNED) || (x !== KINDS.inv[0] && x !== KINDS.none[0])).join('');
  // Úroveň, s ktorou sa kus hodnotí: tvoj skutočný ★, inak zvolené vylepšenie kandidátov.
  const lvlOwn = (b, cand) => { const it = ItemManager.get(b * 1000), c = it && it.upgradeable ? cand || 0 : 0; return b in OWNED ? Math.max(OWNED[b], c) : c; };
  const gone = b => !SRC.none && !allowed(b) && Avail.sources(b).every(s => s.kind === 'none');
  // Odkiaľ: krátky text pre rebríček (najlepší zdroj) a všetky zdroje do bubliny.
  const ORDER = ['inv', 'shop', 'up', 'market', 'chest', 'gift', 'drop', 'none'];
  const srcList = base => [...(base in OWNED ? [{ kind: 'inv', text: 'máš', chance: 100 }] : []), ...Avail.sources(base).filter(s => s.kind !== 'none' || !(base in OWNED))]
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.chance - a.chance);
  const srcText = s => KINDS[s.kind][0] + ' ' + s.text + (s.chance > 0 && s.chance < 99.5 ? ' (' + (s.chance < 2 ? s.chance.toFixed(1).replace('.', ',') : Math.round(s.chance)) + ' %)' : '');
  const srcHtml = bases => {
    const best = [...new Set(bases.map(b => srcText(srcList(b).filter(s => SRC[s.kind])[0] || srcList(b)[0])))];
    const tip = bases.map(b => ((ItemManager.get(b * 1000) || {}).name || '').trim() + ': ' + srcList(b).map(srcText).join('; ')).join('\n');
    return `<small class="from" title="${esc(tip)}">${esc(best.slice(0, 3).join(' · '))}${best.length > 3 ? ' · +' + (best.length - 3) : ''}</small>`;
  };
  function setOptions(sort, L, filt) {
    let h = '<option value="">Načítať celý set…</option>';
    const sets = Object.values(CAT.setInfo).filter(s => !filt || setOk(s));
    if (SORTNAME[sort]) {
      const unit = NOUNIT[sort] ? '' : ' %';
      const sc = sets.map(s => [s, setValue(s.key, sort, L)]);
      const pos = sc.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]);
      h += `<optgroup label="Najlepšie sety – ${SORTNAME[sort]}">` + pos.map(([s, v]) => `<option value="${esc(s.key)}">[+${v}${unit}] ${esc(s.name)} (${s.items.length} ks)</option>`).join('') + '</optgroup>';
      const zero = sc.filter(p => p[1] <= 0).map(p => p[0]).sort((a, b) => a.name.localeCompare(b.name));
      h += `<optgroup label="Bez bonusu – ${SORTNAME[sort]}">` + zero.map(s => `<option value="${esc(s.key)}">${esc(s.name)} (${s.items.length} ks)</option>`).join('') + '</optgroup>';
    } else {
      for (const g of CAT.groups) h += `<optgroup label="${esc(g)}">` + sets.filter(s => s.group === g).sort((a, b) => a.name.localeCompare(b.name)).map(s => `<option value="${esc(s.key)}">${esc(s.name)} (${s.items.length} ks)</option>`).join('') + '</optgroup>';
    }
    return h;
  }

  // ---------- katalóg predmetov ----------
  let CAT = null;
  function buildCatalog() {
    const all = ItemManager.getAll();
    const setInfo = {};
    const setsAll = west.storage.ItemSetManager.getAll ? west.storage.ItemSetManager.getAll() : {};
    for (const idx in setsAll) {
      const s = setsAll[idx]; if (!s || !s.key) continue;
      const k = s.key; const y = (k.match(/20\d\d/) || [])[0] || '';
      let ev = 'Ostatné'; for (const [re, n] of EVENTS) if (re.test(k)) { ev = n; break; }
      setInfo[k] = { key: k, name: (s.name || k).trim(), items: s.items || [], year: y, ev, group: (y ? y + ' · ' : '') + ev };
    }
    const bySlot = {}; SL.forEach(s => bySlot[s] = []);
    for (const id in all) {
      const it = all[id];
      if (!it || !it.name || !bySlot[it.type]) continue;
      if ([123456, 666666, 999999].includes(+it.price) || (it.speed && it.speed < 0.1)) continue; // testovacie predmety (napr. Raketová želva)
      if (it.item_id !== (it.item_base_id || Math.floor(it.item_id / 1000)) * 1000) continue;
      const si = it.set && setInfo[it.set];
      bySlot[it.type].push({ base: it.item_base_id || Math.floor(it.item_id / 1000), name: it.name.trim(), lvl: it.level || 0, set: it.set || null, group: si ? si.group : 'Bez setu', year: si ? si.year : '', up: !!it.upgradeable, cls: it.characterClass || null, sex: it.characterSex || null });
    }
    const groups = [...new Set(Object.values(setInfo).map(s => s.group))].sort((a, b) => {
      const ya = a.slice(0, 4), yb = b.slice(0, 4); const na = /^\d{4}/.test(a), nb = /^\d{4}/.test(b);
      if (na && nb && ya !== yb) return yb.localeCompare(ya); if (na !== nb) return na ? -1 : 1; return a.localeCompare(b);
    });
    CAT = { bySlot, setInfo, groups };
  }

  // ---------- UI ----------
  let wardrobe = null;
  async function loadWardrobe() {
    const out = { '(práve oblečené)': {} };
    for (const s of SL) { const w = Wear.wear[s]; if (w && w.obj) out['(práve oblečené)'][s] = { base: w.obj.item_base_id || Math.floor(w.obj.item_id / 1000), lvl: w.obj.item_level || 0 }; }
    try {
      const eq = await new Promise(r => Ajax.remoteCallMode('inventory', 'show_equip', {}, r));
      for (const set of ((eq && eq.data) || [])) {
        const o = {};
        for (const s of SL) { const id = set[s]; if (id) { const it = ItemManager.get(id); o[s] = { base: it ? (it.item_base_id || Math.floor(id / 1000)) : Math.floor(id / 1000), lvl: it ? (it.item_level || 0) : id % 1000 }; } }
        out['Šatník: ' + set.name] = o;
      }
    } catch (e) { }
    wardrobe = out;
  }

  // Vzhľad ako remeselná kalkulačka: okno hry, skupinové rámy, herné tlačidlá a tabuľky z obrázkov hry.
  const CDN = () => String((window.Game && Game.cdnURL) || 'https://westcz.innogamescdn.com').replace(/\/$/, '');
  const CSS = () => { const img = p => `url("${CDN()}/images/tw2gui/${p}")`; return `
#twps [hidden]{display:none !important}
#twps{font:12px Arial,Verdana,sans-serif;color:#2b1d0e;line-height:1.3;text-align:left}
#twps.in-win{height:100%;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;padding:12px 12px 8px}
#twps.floating{position:fixed;z-index:100000;top:20px;left:50%;transform:translateX(-50%);width:1480px;max-width:98vw;max-height:94vh;overflow:auto;box-sizing:border-box;padding:12px;background:#ecdcb4 ${img('groupframe/groupframe_bg.jpg?12')};border:3px solid #5c3a1a;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
.twps-win .tw2gui_window_inset{background-size:100% 100% !important;background-repeat:no-repeat !important;background-position:0 0 !important}
/* Jedno súvislé pozadie: pravý tieň okna hry (bg2) robí pri širokom okne v strede pruh, preto sa skryje a obsah má jeden roztiahnutý pergamen. */
.twps-win .tw2gui_inner_window_bg2{display:none !important}
#twps.in-win{background:#e6d2a4 ${img('window/window2_bg.jpg?6')} 0 0/100% 100% no-repeat}
#twps::-webkit-scrollbar{width:11px}#twps::-webkit-scrollbar-track{background:rgba(90,60,20,.15);border-radius:6px}
#twps::-webkit-scrollbar-thumb{background:#8b6b3f;border-radius:6px;border:2px solid #e8d6aa}
#twps .gf{margin:0 0 10px;height:auto !important;position:relative}
#twps .gf .tw2gui_groupframe_content_pane{position:relative;height:auto !important;padding:12px 14px 12px}
#twps .chead{display:flex;flex-direction:column}
#twps table.list small.parts{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:10px;line-height:12px}
#twps .pnl.top{padding:8px 14px}
#twps .tb{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}
#twps .tb label{display:inline-flex;align-items:center;gap:6px;font-weight:bold;color:#5b3a12}
#twps .tb .grow{flex:1}
#twps .srcf{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 12px;color:#3b2a14}
#twps .srcf label{font-weight:normal;color:#3b2a14;gap:4px;cursor:pointer}
#twps .srcf input{margin:0;accent-color:#7a5226}
#twps .srcf .avail{display:inline-flex;align-items:center;gap:8px;color:#5b4a35}
#twps small.from{display:block;color:#2f5d1f;margin-top:2px}
#twps .tb .hint{font-weight:normal;color:#6b5a40;font-size:11px}
#twps .cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:start}
#twps .pnl{position:relative;margin:0 0 10px;padding:12px 14px;background:#ead9b0 ${img('groupframe/groupframe_bg.jpg?12')};border:1px solid #a8885a;border-radius:5px;box-shadow:inset 0 0 8px rgba(90,60,20,.3),0 1px 0 rgba(255,255,255,.4),0 0 0 1px rgba(60,35,10,.25)}
#twps .cols .pnl{margin:0}
#twps .cols{margin-bottom:10px}
#twps.stack .cols{grid-template-columns:minmax(0,1fr)}
#twps.stack .cols .pnl+.pnl{margin-top:0}
#twps h3,#twps h4{margin:0 0 8px;padding:0 0 5px;font:bold 15px Georgia,'Times New Roman',serif;color:#3b2a14;border-bottom:1px solid rgba(110,80,40,.35);display:flex;align-items:baseline;gap:8px}
#twps h3 small,#twps h4 small{font:normal 11px Arial,sans-serif;color:#6b5a40}
#twps .tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 8px;align-items:center;margin-bottom:8px}
#twps .tools .full{grid-column:1/-1}
#twps .tools .pair{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}
#twps .tools .btns{display:flex;gap:4px;align-items:center;justify-content:flex-end}
#twps .tools select,#twps .tools input[type=text]{width:100%}
#twps .optbtn{grid-column:1/-1;display:flex;justify-content:center;margin:2px 0}
#twps select,#twps input[type=text],#twps input[type=number]{height:24px;box-sizing:border-box;padding:0 6px;border:1px solid #8b6b3f;border-radius:3px;background:#f7efd9;color:#3b2a14;font:12px Arial,sans-serif;box-shadow:inset 0 1px 2px rgba(0,0,0,.18);min-width:0;vertical-align:middle}
#twps input[type=number]{width:58px;text-align:right}
#twps input[type=number].wgt{width:44px}
#twps .lc [hidden]{display:none}
#twps .verdict{font-size:13px;line-height:1.5;margin:0 0 10px;padding:8px 10px;background:rgba(255,244,205,.6);border:1px solid #a8885a;border-radius:4px}
#twps .verdict .ar{display:flex;flex-wrap:wrap;gap:2px 16px;margin-top:2px}
#twps table.list tr.cur td{background:rgba(255,206,90,.35)}
#twps select:focus,#twps input:focus{outline:none;border-color:#5b3a12;box-shadow:0 0 0 2px rgba(210,155,76,.45)}
#twps select:disabled{opacity:.45}
#twps optgroup{font-style:normal;font-weight:bold;color:#5b3a12;background:#ead9ae}
#twps option{font-weight:normal;color:#2b1d0e;background:#f7efd9}
#twps button.tw2gui_button{border:0;background:none;padding:0;font:inherit;display:inline-block;vertical-align:middle;cursor:pointer}
#twps button.tw2gui_button:disabled{opacity:.55;filter:grayscale(.5);cursor:default}
#twps button.tw2gui_button .textart_title{white-space:nowrap}
#twps button.btn:not(.tw2gui_button){background:#7a5226;color:#fff;border:1px solid #4a2f12;border-radius:3px;height:24px;padding:0 10px;cursor:pointer;font:bold 12px Arial,sans-serif}
#twps .optlog{font-size:11px;line-height:1.45;color:#2b4a1a;margin:10px 0 0;padding:6px 8px;background:rgba(120,160,80,.13);border:1px solid rgba(80,120,50,.35);border-radius:3px}
#twps .optlog:empty{display:none}
#twps .colin{display:flex;flex-wrap:nowrap;gap:12px;align-items:flex-start}
#twps .slots{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
#twps .row{display:grid;grid-template-columns:78px minmax(0,1fr) 54px;gap:6px;align-items:center;padding:1px 3px;border-radius:3px;margin:0}
#twps .row>span:first-child{color:#5b3a12;font-weight:bold;font-size:11px;line-height:12px}
#twps .row select{width:100%}
#twps .row.hl{background:rgba(255,206,90,.4)}
#twps .doll{flex:0 0 auto;display:grid;grid-template-columns:62px 74px 62px;grid-template-rows:58px 104px 62px 58px;gap:5px;grid-template-areas:"neck head ." "right_arm body left_arm" "animal pants belt" "yield pants foot";padding:7px;border-radius:5px;background:linear-gradient(#4a3420,#33230f);border:1px solid #2a1a08;box-shadow:inset 0 0 10px rgba(0,0,0,.7),0 1px 0 rgba(255,255,255,.35)}
#twps .cell{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:4px;background:radial-gradient(#e6d6b0,#b99d6b);border:2px solid #6e5129;box-shadow:inset 0 0 6px rgba(70,45,15,.55)}
#twps .cell img{max-width:100%;max-height:100%;object-fit:contain}
#twps .cell .emp{color:#6e5634;font-size:10px;text-align:center;padding:2px;line-height:11px}
#twps .cell .bd{position:absolute;top:2px;left:2px;background:#2b1d0e;color:#ffd24a;font:bold 10px Arial;padding:1px 4px;border-radius:3px;pointer-events:none}
#twps .dollB .cell{cursor:pointer}
#twps .dollB .cell:hover{border-color:#ffd24a}
#twps table.tw{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}
#twps table.tw th{background:${img('table/table_thead.jpg?3')} 50% 100%/100% 100% no-repeat;height:28px;padding:0 10px;font-weight:bold;color:#000;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#twps table.tw tbody tr{background:${img('table/table_row.png')} 50% 100%/100% 100% no-repeat}
#twps table.tw tbody tr:hover td{background:rgba(255,226,150,.28)}
#twps table.tw td{height:30px;padding:2px 10px;box-sizing:border-box;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums}
#twps table.tw th.l,#twps table.tw td.l{text-align:left}
#twps table.res td:first-child{font-weight:bold;color:#3b2a14}
#twps table.res tr.main td{font-size:13px;background:rgba(210,155,76,.16)}
#twps .plus{color:#2f6b1f;font-weight:bold}#twps .minus{color:#8b0000;font-weight:bold}#twps .zero{color:#8a7a60}
#twps .sets{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 2px 0;color:#4a3820}
#twps .sets b{color:#5b3a12}
#twps .note{margin:8px 2px 0;color:#6b5a40;font-size:11px;line-height:1.4}
#twps .lc{display:flex;gap:6px 14px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
#twps .lc label{display:inline-flex;align-items:center;gap:6px;font-weight:bold;color:#5b3a12}
#twps .lc .hint{flex-basis:100%;font-size:11px;color:#6b5a40}
#twps table.list td.l small{color:#6b5a40}
#twps .ic{width:34px;height:34px;display:inline-block;vertical-align:middle;background:#f7efd9;border:1px solid #a8885a;border-radius:4px;box-sizing:border-box;padding:1px}
#twps .ic.sm{width:28px;height:28px}
#twps .ic.empty{opacity:.35}
#twps .icrow{display:flex;gap:3px;flex-wrap:wrap;margin:2px 0}
#twps .nm{display:flex;align-items:center;gap:8px}
#twps .more{display:flex;justify-content:center;margin-top:8px}
#twps .muted{color:#6b5a40}
.twps-launch{float:left;width:50px}
.twps-launch #twps-btn img{display:block}
.twps-launch #twps-btn:hover img{filter:brightness(1.15) drop-shadow(0 0 3px rgba(255,220,140,.8))}
#twps-btn.fixed{position:fixed;z-index:99999;right:8px;bottom:130px;background:#5c3a1a;color:#fff;border:2px solid #e2c48c;border-radius:8px;padding:6px 9px;cursor:pointer;font:bold 12px Arial;box-shadow:0 2px 8px rgba(0,0,0,.5)}`; };
  const installCss = () => { if (!document.getElementById('twps-css')) { const st = document.createElement('style'); st.id = 'twps-css'; st.textContent = CSS(); document.head.appendChild(st); } };
  const groupframe = inner => `<div class="tw2gui_groupframe gf"><div class="tw2gui_groupframe_background bg0"></div><div class="tw2gui_groupframe_background bg1"></div><div class="tw2gui_groupframe_background bg2"></div><div class="tw2gui_groupframe_background bg3"></div><div class="tw2gui_groupframe_background bg4"></div><div class="tw2gui_groupframe_frame tw2gui_bg_tl"></div><div class="tw2gui_groupframe_frame tw2gui_bg_tr"></div><div class="tw2gui_groupframe_frame tw2gui_bg_bl"></div><div class="tw2gui_groupframe_frame tw2gui_bg_br"></div><div class="tw2gui_groupframe_content_pane">${inner}</div></div>`;
  const panel = inner => `<div class="pnl">${inner}</div>`;
  // Tlačidlá v grafike hry (ako v remeselnej kalkulačke); logika ostáva na pôvodnom <button>.
  const skinButtons = root => {
    if (!root) return;
    root.querySelectorAll('button.btn:not(.tw2gui_button)').forEach(b => {
      const label = b.textContent;
      b.classList.add('tw2gui_button');
      b.innerHTML = '<div class="tw2gui_button_right_cap"></div><div class="tw2gui_button_left_cap"></div><div class="tw2gui_button_middle_bg"></div><div class="textart_title"></div>';
      b.querySelector('.textart_title').textContent = label;
    });
  };

  function lvlSelect(id, val, enabled) {
    let h = `<select id="${id}" ${enabled ? '' : 'disabled'} title="Úroveň vylepšenia">`;
    for (let i = 0; i <= 5; i++) h += `<option value="${i}" ${i === val ? 'selected' : ''}>${i === 0 ? '–' : '★' + i}</option>`;
    return h + '</select>';
  }

  function itemOptions(slot, sort, filter, selBase, L, filt) {
    let list = CAT.bySlot[slot];
    if (filt) list = list.filter(i => i.base === selBase || allowed(i.base));
    const f = norm(filter || '');
    if (f) list = list.filter(i => norm(i.name).includes(f) || (i.set && norm(CAT.setInfo[i.set] ? CAT.setInfo[i.set].name : '').includes(f)));
    let h = '<option value="">– nič –</option>';
    const label = (i, extra) => {
      const warn = (i.cls && i.cls !== Character.charClass ? ' ⚠trieda' : '') + (i.sex && i.sex !== Character.charSex ? ' ⚠pohlavie' : '');
      return `<option value="${i.base}" ${i.base === selBase ? 'selected' : ''}>${tagOf(i.base)} ${esc(i.name)}${extra || ''}${i.lvl > L ? ' (lvl ' + i.lvl + ')' : ''}${warn}</option>`;
    };
    if (sort === 'cat' || sort === 'az') {
      if (sort === 'az') { list.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(i => h += label(i)); }
      else {
        const by = {}; list.forEach(i => (by[i.group] = by[i.group] || []).push(i));
        for (const g of CAT.groups.concat(['Bez setu'])) if (by[g]) {
          h += `<optgroup label="${esc(g)}">`;
          by[g].sort((a, b) => (a.set || '').localeCompare(b.set || '') || a.name.localeCompare(b.name)).forEach(i => h += label(i, i.set && CAT.setInfo[i.set] ? ' — ' + CAT.setInfo[i.set].name : ''));
          h += '</optgroup>'; delete by[g];
        }
      }
    } else {
      const unit = NOUNIT[sort] ? '' : ' %';
      const scored = list.map(i => [i, itemValue(i.base, sort, L)]);
      const pos = scored.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name));
      const zero = scored.filter(p => p[1] <= 0).sort((a, b) => a[0].name.localeCompare(b[0].name));
      h += `<optgroup label="Najlepšie – ${SORTNAME[sort]} (samotný kus)">`;
      pos.forEach(([i, v]) => h += label(i, '  [+' + v + unit + ']'));
      h += `</optgroup><optgroup label="Bez bonusu ${SORTNAME[sort]} (môže pridať set bonus)">`;
      zero.forEach(([i]) => h += label(i, i.set && CAT.setInfo[i.set] ? ' — ' + CAT.setInfo[i.set].name : ''));
      h += '</optgroup>';
    }
    return h;
  }

  let gwin = null;
  const isOpen = () => !!document.getElementById('twps');
  function closeWin() {
    if (gwin) { const g = gwin; gwin = null; try { (wman.getById && wman.getById('twps') || g).destroy(); } catch (e) { } }
    const old = document.getElementById('twps'); if (old) old.remove();
  }
  // Rám a titulok okna skladá hra z dvoch polovíc; v strede sa ich konce stretnú a vznikne zárez.
  // Na stred hornej, dolnej a bočných líšt a titulku sa položí kúsok hladnej líšty z toho istého obrázka.
  function patchSeams() {
    const win = document.querySelector('.twps-win'); if (!win) return;
    win.querySelectorAll('.twps-seam').forEach(e => e.remove());
    const part = (sel) => win.querySelector(':scope > .tw2gui_window_border.' + sel);
    const tl = part('tw2gui_bg_tl'), tr = part('tw2gui_bg_tr'), bl = part('tw2gui_bg_bl'), br = part('tw2gui_bg_br');
    const add = (after, css) => { if (!after) return; const d = document.createElement('div'); d.className = 'twps-seam';
      d.style.cssText = 'position:absolute;pointer-events:none;background-repeat:no-repeat;z-index:3;' + css; after.after(d); };
    const last = [...win.querySelectorAll(':scope > .tw2gui_window_border')].pop();
    const img = el => el ? getComputedStyle(el).backgroundImage : 'none';
    add(last, `top:0;left:calc(50% - 70px);width:140px;height:32px;background-image:${img(tl)};background-position:-150px 0`);
    add(last, `bottom:0;left:calc(50% - 70px);width:140px;height:32px;background-image:${img(bl)};background-position:-150px 100%`);
    // Boky: rám je pri vnútornom okraji priehľadný, preto sa pod neho dá aj kúsok pozadia okna na rovnakom mieste.
    const inset = win.querySelector('.tw2gui_window_inset'); const wr = win.getBoundingClientRect(), ir = inset ? inset.getBoundingClientRect() : null;
    const ibg = inset ? getComputedStyle(inset).backgroundImage : 'none';
    for (const side of ['left', 'right']) {
      const pw = 32, ph = 140, px = side === 'left' ? 0 : wr.width - pw, py = Math.round(wr.height / 2 - ph / 2);
      const under = ir ? `, ${ibg}` : '';
      const pos = side === 'left' ? '0 -60px' : '100% -60px';
      const upos = ir ? `, ${Math.round(ir.left - wr.left - px)}px ${Math.round(ir.top - wr.top - py)}px` : '';
      const usize = ir ? `auto, ${Math.round(ir.width)}px ${Math.round(ir.height)}px` : 'auto';
      add(last, `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px;background-image:${img(side === 'left' ? tl : tr)}${under};background-position:${pos}${upos};background-size:${usize}`);
    }
    const tit = win.querySelector('.tw2gui_inner_window_title'), tleft = tit && tit.querySelector('.tw2gui_inner_window_title_left'), tright = tit && tit.querySelector('.tw2gui_inner_window_title_right');
    if (tleft && tright) { const cs = getComputedStyle(tleft); const d = document.createElement('div'); d.className = 'twps-seam';
      d.style.cssText = `position:absolute;pointer-events:none;bottom:${cs.bottom};height:${cs.height};left:calc(50% - 70px);width:140px;background-image:${cs.backgroundImage};background-position:-300px 100%;background-repeat:no-repeat`;
      tright.after(d); }
  }
  function open() {
    if (!CAT) buildCatalog();
    closeWin();
    installCss();
    const saved = lsGet('twps_state', {});
    loadOwned(); Avail.refresh(); if (saved.src2) Object.assign(SRC, saved.src2); if (saved.minJob != null) { PARAM.minJob = +saved.minJob || 0; clearValCaches(); }
    Object.assign(WEIGHT, { work: 10, fort: 5, build: 1, move: 1, duel: 1 }, CLASSW[Character.charClass]);
    for (const k in AREAS) if (saved.weight && saved.weight[k] != null) WEIGHT[k] = Math.max(0, +saved.weight[k] || 0);
    clearValCaches();
    for (const k of ['duelT', 'duelD', 'duelR']) if (saved[k] != null) { PARAM[k] = Math.max(0, +saved[k] || 0); clearValCaches(); }
    const st = { L: Character.level, A: saved.A || '(práve oblečené)', selA: {}, selB: saved.selB || {}, sort: saved.sort || 'total', filter: '', mode: saved.mode || 'mine', slotF: 'all', candLvl: 0, limit: 40 };

    const w = document.createElement('div'); w.id = 'twps';
    const wn = Object.keys(wardrobe);
    const slotRows = side => SL.map(s => side === 'A'
      ? `<div class="row" id="twps-Ar-${s}"><span>${SN[s]}</span><select id="twps-An-${s}"></select><span id="twps-Al-${s}"></span></div>`
      : `<div class="row" id="twps-Br-${s}"><span>${SN[s]}</span><select id="twps-B-${s}"></select><span id="twps-Bl-${s}"></span></div>`).join('');
    w.innerHTML = `<div class="pnl top">` + `<div class="tb">
    <label>Level <input type="number" id="twps-L" min="1" max="250" value="${st.L}"></label>
    <label>Zoradiť podľa <select id="twps-sort">${SORTS.map(([k, n]) => `<option value="${k}" ${k === st.sort ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label id="twps-minjobw" title="Šťastie sa maximalizuje len zo zostáv, ktoré majú aspoň toľko pracovných bodov (všetky práce) z oblečenia" ${st.sort === 'luckjob' ? '' : 'hidden'}>min. pracovných bodov <input type="number" id="twps-minjob" min="0" step="10" value="${PARAM.minJob}"></label>
    <label id="twps-duelw" title="Súper, proti ktorému sa ráta útok v súboji. Odpor = Húževnatosť (proti chladnej zbrani) alebo Reflex (proti strelnej) + asi tretina druhého z nich." ${/^duel_/.test(st.sort) ? '' : 'hidden'}>súper: taktika <input type="number" id="twps-duelT" min="0" step="10" value="${PARAM.duelT}"> uhýbanie <input type="number" id="twps-duelD" min="0" step="10" value="${PARAM.duelD}"> odpor <input type="number" id="twps-duelR" min="0" step="10" value="${PARAM.duelR}"></label>
    <span class="srcf" id="twps-weights" title="Ako veľmi ti na čom záleží (0 = vôbec, 10 = najviac). Platí pre verdikt a pre zoradenie „Celkovo pre mňa“."><b>Čo je pre mňa dôležité (0–10):</b>${Object.entries(AREAS).map(([k, [icn, n, tip]]) => `<label title="${tip}">${icn} ${n} <input type="number" class="wgt" data-w="${k}" min="0" max="10" value="${WEIGHT[k]}"></label>`).join('')}</span>
    <span class="srcf" id="twps-srcs"><b>Ponuka berie predmety:</b>${Object.entries(KINDS).map(([k, [icn, n, tip]]) => `<label title="${tip}"><input type="checkbox" data-src="${k}" ${SRC[k] ? 'checked' : ''}> ${icn} ${n}</label>`).join('')}
      <span class="avail"><span id="twps-avail"></span> <button class="btn" id="twps-reload" title="Znova načíta ponuku Union Pacific obchodu a trhu (11 požiadaviek, iba na čítanie)">↻ Obnoviť ponuku</button></span></span>
    <button class="x" id="twps-x" hidden></button></div></div>` + `
<div class="cols">
  ${panel(`<div class="chead"><h3>A <small>moje oblečenie (dá sa upraviť)</small></h3>
    <div class="tools">
      <div class="pair full"><select id="twps-A" title="Východiskové oblečenie">${wn.map(n => `<option ${n === st.A ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><div class="btns"><button class="btn" id="twps-Areset" title="Vrátiť A na vybrané oblečenie zo šatníka">↺ Obnoviť</button></div></div>
      <select id="twps-Aset" class="full" title="Prepíše sloty v A kusmi zvoleného setu (aj keď ho nemáš)">${setOptions(st.sort, st.L, true)}</select>
      <div class="optbtn"><button class="btn" id="twps-Aopt" title="Poskladá najlepšiu zostavu LEN z vecí, ktoré máš v inventári alebo na sebe (s ich vylepšením), pre zvolený bonus">⚡ Najlepšia kombinácia z môjho inventára</button></div>
    </div>
    </div>
    <div class="colin">${dollHtml('A')}<div class="slots">${slotRows('A')}</div></div>
    <div id="twps-Aoptlog" class="optlog"></div>`)}
  ${panel(`<div class="chead"><h3>B <small>na výber (čo sa dá teraz zohnať)</small></h3>
    <div class="tools">
      <select id="twps-mode" class="full"><option value="mine" ${st.mode === 'mine' ? 'selected' : ''}>Rebríček: moje veci proti A (čo je lepšie nasadiť)</option><option value="sets" ${st.mode === 'sets' ? 'selected' : ''}>Rebríček: celé sety</option><option value="items" ${st.mode === 'items' ? 'selected' : ''}>Rebríček: jednotlivé kusy a páry (kôň + sedlo, zbrane)</option><option value="mix" ${st.mode === 'mix' ? 'selected' : ''}>Rebríček: najlepšie výmeny (kusy aj celé sety)</option></select>
      <select id="twps-set" class="full">${setOptions(st.sort, st.L, true)}</select>
      <input type="text" id="twps-f" placeholder="Hľadať predmet alebo set…">
      <select id="twps-all" title="Nastaví vylepšenie všetkým kusom v B"><option value="">★ Vylepšenie všetkého v B…</option>${[0, 1, 2, 3, 4, 5].map(i => `<option value="${i}">${i === 0 ? 'bez vylepšenia' : '★' + i}</option>`).join('')}</select>
      <div class="btns full" style="justify-content:space-between"><span class="btns"><button class="btn" id="twps-copy" title="Skopíruje oblečenie A do B">A → B</button><button class="btn" id="twps-clear">Vyprázdniť B</button></span><button class="btn" id="twps-opt" title="Od súčasného B opakovane spraví najlepšiu výmenu (kus alebo celý set), kým sa zvolený bonus zlepšuje">⚡ Nájdi najlepšiu kombináciu</button></div>
    </div>
    </div>
    <div class="colin">${dollHtml('B')}<div class="slots">${slotRows('B')}</div></div>
    <div id="twps-optlog" class="optlog"></div>`)}
</div>
${panel(`<h4>Porovnanie A a B</h4>
<div class="verdict" id="twps-verdict"></div>
<table class="tw res" id="twps-res"></table>
<div class="sets"><div id="twps-sA"></div><div id="twps-sB"></div></div>
<div class="note">Počíta sa kalkulačkou hry (bonusy na level, vylepšenia ★1–★5, sety podľa počtu kusov). Celková rýchlosť pohybu = (100 % + zviera + 1 % za bod jazdy) × (100 % + rýchlosť z predmetov), bez prémie a dočasných bonusov. Boj o pevnosť podľa vzorcov InnoGames: útok = Vodcovstvo<sup>0,5</sup> + Mierenie<sup>0,5</sup> + Skrývanie<sup>0,6</sup> (obranca Nastražiť pasce) + bonusy, dmg = (zbraň do pevnosti + bonus poškodenia) × (1 + Vodcovstvo / životy), odpor = 300 × Skrývanie (pasce) / životy + bonus. „Útok“ = priemerný dmg na výstrel proti súperovi s obranou 100, „obrana“ = dmg na výstrel obrancu × (1 + odpor / 100), teda čo najväčší odpor aj dmg naraz. Stavba mesta = 3 × Stavať + Opravy + Vodcovstvo + pracovné body (robotník +5 %). Súboj (wiki The West): útok = Mierenie × bonus + 5, kde bonus rastie do ×2, keď máš o 0–50 bodov viac Vystupovania než súper Taktiky; šanca na zásah = náhodné číslo do útoku proti náhodnému číslu do (Uhýbanie súpera + 5); dmg za súboj = 8 kôl × šanca na zásah × (priemer zbrane do súboja + bonus poškodenia) × 25–175 % podľa rozdielu Sila úderu (chladná zbraň) alebo Streľba (strelná zbraň) − odpor súpera. Súpera (taktika, uhýbanie, odpor) nastavíš hore pri zoradení podľa súboja. Presné vzorce súboja InnoGames nezverejnil, preto je to odhad na porovnanie oblečení. Kus bez zbrane sa v rebríčku hodnotí s referenčnou zbraňou (priemer 3 × level). Počíta sa so schopnosťami tvojej postavy bez oblečenia. 🎒 = máš ho, 🏪 = obchod v meste, 🎉 = event, 🏆 = špeciálne (úlohy, súťaže, staré akcie). ⚠ = predmet je pre inú triedu alebo pohlavie. (lvl X) = vyšší level, než je zadaný.</div>`)}
<div id="twps-list" style="display:none">${panel(`<h4 id="twps-lt">Rebríček</h4>
  <div class="lc">
    <label>Slot <select id="twps-ls"><option value="all">všetky</option>${SL.map(s => `<option value="${s}">${SN[s]}</option>`).join('')}</select></label>
    <label id="twps-lvw">Kandidáti <select id="twps-lv">${[0, 1, 2, 3, 4, 5].map(i => `<option value="${i}">${i === 0 ? 'bez vylepšenia' : '★' + i}</option>`).join('')}</select></label>
    <span class="hint" id="twps-lh">Len to, čo B zlepší. „Zmena v B“ = o koľko sa B zlepší, keď kus alebo celý set vložíš na jeho miesto (vrátane rozbitia alebo doplnenia setov).</span></div>
  <div id="twps-lb"></div>`)}</div>`;
    // Okno hry (rám, titulok, presúvanie, zatvorenie robí hra); bez neho obyčajný plávajúci panel.
    const canWin = !!(window.wman && wman.open && window.west && west.gui && west.gui.Window);
    if (canWin) {
      const vw = document.documentElement.clientWidth || innerWidth, vh = document.documentElement.clientHeight || innerHeight;
      gwin = wman.open('twps', 'Porovnanie setov', 'noreload twps-win');
      try { gwin.setMiniTitle('Porovnanie setov'); } catch (e) { }
      // Rám okna hry skladá hra zo 4 obrázkov po 748 × 473 px; širšie alebo vyššie okno má v strede rámu medzeru (pruh).
      gwin.setSize(Math.max(980, Math.min(1490, vw - 16)), Math.max(560, Math.min(940, vh - 70)));
      try { gwin.center(); } catch (e) { }
      w.classList.add('in-win');
      gwin.appendToContentPane(w);
      try { gwin.addEventListener(window.TWE ? TWE('WINDOW_DESTROY') : 'WINDOW_DESTROY', () => { gwin = null; }); } catch (e) { }
      try { patchSeams(); } catch (e) { }
    } else { w.classList.add('floating'); document.body.appendChild(w); }
    // Písanie do polí nesmie spúšťať klávesové skratky hry.
    for (const ev of ['keydown', 'keyup', 'keypress']) w.addEventListener(ev, e => e.stopPropagation());
    skinButtons(w);
    const $ = id => document.getElementById('twps-' + id);
    // Ak je okno úzke na dva panely (postava + názvy vedľa seba), A a B sú pod sebou.
    const layout = () => w.classList.toggle('stack', w.clientWidth < 1060);
    layout(); addEventListener('resize', () => { if (document.getElementById('twps')) layout(); });
    // Hlavičky A a B rovnako vysoké, aby panely s postavou a sloty stáli vedľa seba na rovnakej výške.
    const equalize = () => requestAnimationFrame(() => {
      const hs = [...w.querySelectorAll('.chead')]; hs.forEach(h => h.style.minHeight = '');
      if (w.classList.contains('stack')) return;
      const m = Math.max(...hs.map(h => h.offsetHeight)); hs.forEach(h => h.style.minHeight = m + 'px');
    });

    const save = () => lsSet('twps_state', { A: st.A, selB: st.selB, sort: st.sort, mode: st.mode, src2: SRC, weight: WEIGHT, minJob: PARAM.minJob, duelT: PARAM.duelT, duelD: PARAM.duelD, duelR: PARAM.duelR });

    const paintSlotA = s => {
      const p = st.selA[s]; const it = p && ItemManager.get(p.base * 1000);
      $('Al-' + s).innerHTML = lvlSelect('twps-Alv-' + s, p ? p.lvl : 0, !!(it && it.upgradeable));
      $('Alv-' + s).onchange = e => { if (st.selA[s]) st.selA[s].lvl = +e.target.value; calc(); };
    };
    const paintA = () => {
      for (const s of SL) {
        const p = st.selA[s];
        $('An-' + s).innerHTML = itemOptions(s, 'cat', '', p ? p.base : null, st.L, true);
        $('An-' + s).onchange = e => { const b = +e.target.value; if (b) st.selA[s] = { base: b, lvl: lvlOwn(b) }; else delete st.selA[s]; paintSlotA(s); calc(); };
        paintSlotA(s);
      }
    };
    const renderA = () => { st.selA = JSON.parse(JSON.stringify(wardrobe[st.A] || {})); paintA(); };
    // zoznam do výberu v B: pri zoradení podľa bonusu sa ráta, o koľko kus zlepší SÚČASNÉ B
    const optionsB = slot => {
      const key = st.sort, p = st.selB[slot], selBase = p ? p.base : null;
      if (!SORTNAME[key]) return itemOptions(slot, key, st.filter, selBase, st.L, true);
      const L = st.L, unit = NOUNIT[key] ? '' : ' %', f = norm(st.filter);
      const base = compute(st.selB, L)[key] || 0;
      const lab = (i, extra) => {
        const warn = (i.cls && i.cls !== Character.charClass ? ' ⚠trieda' : '') + (i.sex && i.sex !== Character.charSex ? ' ⚠pohlavie' : '') + (i.lvl > L ? ' (lvl ' + i.lvl + ')' : '');
        return `<option value="${i.base}" ${i.base === selBase ? 'selected' : ''}>${tagOf(i.base)} ${esc(i.name)}${extra}${warn}</option>`;
      };
      const up = [], worse = [], rest = [];
      for (const i of CAT.bySlot[slot]) {
        if (f && i.base !== selBase && !(norm(i.name).includes(f) || (i.set && CAT.setInfo[i.set] && norm(CAT.setInfo[i.set].name).includes(f)))) continue;
        if (i.base === selBase) { up.push([i, 0, true]); continue; }
        if (!allowed(i.base)) continue;
        const own = itemValue(i.base, key, L), sv = i.set ? setValue(i.set, key, L) : 0;
        if (own <= 0 && sv <= 0) { rest.push(i); continue; }
        const sel = Object.assign({}, st.selB); sel[slot] = { base: i.base, lvl: lvlOwn(i.base, st.candLvl) };
        const d = Math.round(((compute(sel, L)[key] || 0) - base) * 10) / 10;
        if (d > 0) up.push([i, d]); else worse.push([i, d, own > 0 ? own : sv]);
      }
      up.sort((a, b) => (b[2] ? 1e9 : b[1]) - (a[2] ? 1e9 : a[1]));
      let h = '<option value="">– nič –</option>';
      h += `<optgroup label="Zlepší B – ${SORTNAME[key]}">` + up.map(([i, d, cur]) => lab(i, cur ? '  (teraz)' : `  [+${d}${unit}]`)).join('') + '</optgroup>';
      h += `<optgroup label="Má bonus, ale B nezlepší – ${SORTNAME[key]}">` + worse.sort((a, b) => b[1] - a[1] || b[2] - a[2]).map(([i, d, own]) => lab(i, `  [${d > 0 ? '+' : ''}${d}${unit}]  (sám/set +${own}${unit})`)).join('') + '</optgroup>';
      h += `<optgroup label="Bez bonusu – ${SORTNAME[key]}">` + rest.sort((a, b) => a.name.localeCompare(b.name)).map(i => lab(i, '')).join('') + '</optgroup>';
      return h;
    };
    // ---------- optimalizácia: opakovane najlepšia výmena (kus alebo celý set), kým sa bonus zlepšuje ----------
    let optRunning = false;
    const optimize = async (side = 'B') => {
      if (optRunning) return;
      const key = st.sort, log = $(side === 'A' ? 'Aoptlog' : 'optlog'), btn = $(side === 'A' ? 'Aopt' : 'opt'), S = side === 'A' ? st.selA : st.selB;
      if (!SORTNAME[key]) { log.innerHTML = '<b style="color:#b00">Hore v „Zoradiť podľa“ najprv vyber bonus (napr. Najrýchlejší pohyb po mape, Najviac XP).</b>'; return; }
      optRunning = true; btn.disabled = true;
      if (side === 'B') dropGone();
      const L = st.L, unit = NOUNIT[key] ? '' : ' %';
      // A: len veci z inventára a z toho, čo má postava na sebe (s ich skutočným vylepšením)
      let own = null;
      if (side === 'A') {
        own = {};
        const put = id => { const b = Math.floor(id / 1000), l = id % 1000; if (!(b in own) || l > own[b]) own[b] = l; };
        for (const sl of SL) {
          try { for (const i of (Bag.getItemsByType(sl) || [])) if (i && i.obj) put(i.obj.item_id); } catch (e) {}
          try { const w = Wear.wear[sl]; if (w && w.obj) put(w.obj.item_id); } catch (e) {}
        }
        if (!Object.keys(own).length) { log.innerHTML = '<b style="color:#b00">Inventár sa nenačítal – otvor raz v hre inventár a skús znova.</b>'; optRunning = false; btn.disabled = false; return; }
        for (const sl of SL) { const p = S[sl]; if (p && p.base in own) p.lvl = own[p.base]; }
      }
      const okIt = it => it && (own ? (it.item_base_id || Math.floor(it.item_id / 1000)) in own : allowed(it.item_base_id || Math.floor(it.item_id / 1000))) && !(it.level > L) && !(it.characterClass && it.characterClass !== Character.charClass) && !(it.characterSex && it.characterSex !== Character.charSex);
      const lvlOf = b => { if (own) return own[b] || 0; const it = ItemManager.get(b * 1000); const cl = it && it.upgradeable ? st.candLvl : 0; return b in OWNED ? Math.max(OWNED[b], cl) : cl; };
      const nameOf = b => ((ItemManager.get(b * 1000) || {}).name || '').trim();
      // ---- 1) Presné hľadanie: všetky kusy aj všetky sety naraz (delenie 10 slotov medzi sety a samostatné kusy) ----
      // Bonus setu závisí len od počtu kusov, nie od toho, ktoré to sú; preto sa dá zostava rozložiť na „skupiny slotov“:
      // samostatný kus v jednom slote alebo k kusov jedného setu v k slotoch. Najlepšie rozdelenie 10 slotov nájde
      // dynamické programovanie cez všetky podmnožiny slotov (3^10 krokov), teda naozaj najlepšiu kombináciu.
      log.innerHTML = 'Počítam všetky kusy a sety…'; await new Promise(r => setTimeout(r, 0));
      // Zložky, ktoré sa medzi predmetmi sčítavajú; nelineárne merania (rýchlosť pohybu, boj, šťastie s hranicou)
      // sa počítajú z nich a hľadanie ide opakovane podľa sklonu (váh) v práve nájdenej zostave.
      const NL = {
        travel: { v: o => [o.animal, o.ride, o.speed], f: v => (100 + v[0] + baseRide() + v[1]) * (100 + v[2]) / 100 - 100 },
        luckjob: { v: o => [o.x.luck * 100, o.x.job], f: v => v[0] - Math.max(0, PARAM.minJob - v[1]) },
        total: { v: o => TOTC.map(k => o[k] || 0).concat(TOTX.map(k => o.x[k] || 0)), f: v => {
          const o = {}, x = {}; TOTC.forEach((k, i) => o[k] = v[i]); TOTX.forEach((k, i) => x[k] = v[TOTC.length + i]); x.job = o.job; x.luck = o.luck / 100;
          o.travel = (100 + o.animal + baseRide() + o.ride) * (100 + o.speed) / 100 - 100;
          return overall(refAreas(L), areasOf(o, derive(x, L)));
        } },
        fort_all: { v: o => FORTC.map(k => o.x[k] || 0), f: v => derive(Object.fromEntries(FORTC.map((k, i) => [k, v[i]])), L).fort_all },
        fort_att: { v: o => FORTC.map(k => o.x[k] || 0), f: v => derive(Object.fromEntries(FORTC.map((k, i) => [k, v[i]])), L).fort_att },
        fort_def: { v: o => FORTC.map(k => o.x[k] || 0), f: v => derive(Object.fromEntries(FORTC.map((k, i) => [k, v[i]])), L).fort_def },
        duel_melee: { v: o => DUELC.map(k => o.x[k] || 0), f: v => duel(Object.fromEntries(DUELC.map((k, i) => [k, v[i]])), L).duel_melee },
        duel_fire: { v: o => DUELC.map(k => o.x[k] || 0), f: v => duel(Object.fromEntries(DUELC.map((k, i) => [k, v[i]])), L).duel_fire }
      }[key];
      const vecOf = NL ? NL.v : (o => [o[key] || 0]);
      const e0 = vecOf(compute({}, L));
      const rel = o => vecOf(o).map((x, i) => x - e0[i]);
      const vcache = {};
      const ownVec = (sl, b, lv) => { const ck = sl + '|' + b + '|' + lv; return vcache[ck] || (vcache[ck] = rel(compute({ [sl]: { base: b, lvl: lv } }, L))); };
      const nz = v => v.some(x => Math.abs(x) > 1e-9);
      const NS = SL.length, idx = {}; SL.forEach((sl, i) => idx[sl] = i);
      const singlesBy = SL.map(() => []);
      for (const sl of SL) for (const i of CAT.bySlot[sl]) {
        if (!okIt(ItemManager.get(i.base * 1000))) continue;
        const v = ownVec(sl, i.base, lvlOf(i.base)); if (nz(v)) singlesBy[idx[sl]].push({ b: i.base, v });
      }
      const sets = []; let nSet = 0;
      for (const si of Object.values(CAT.setInfo)) {
        const opts = {};
        for (const id of si.items) { const it = ItemManager.get(id * 1000) || ItemManager.get(id); if (!okIt(it) || !SL.includes(it.type)) continue; const b = it.item_base_id || Math.floor(it.item_id / 1000); (opts[it.type] = opts[it.type] || []).includes(b) || opts[it.type].push(b); }
        const slots = Object.keys(opts); if (slots.length < 2) continue;
        const full = {}; for (const sl of slots) full[sl] = { base: opts[sl][0], lvl: 0 };
        if (!nz(rel(compute(full, L))) && !slots.some(sl => opts[sl].some(b => nz(ownVec(sl, b, lvlOf(b)))))) continue;
        // bonus setu za k kusov = hodnota k kusov − ich vlastné bonusy
        const SB = [null, null];
        for (let k = 2; k <= slots.length; k++) {
          const sel = {}; let sum = e0.map(() => 0);
          for (const sl of slots.slice(0, k)) { sel[sl] = { base: opts[sl][0], lvl: 0 }; sum = sum.map((x, i) => x + ownVec(sl, opts[sl][0], 0)[i]); }
          SB[k] = rel(compute(sel, L)).map((x, i) => x - sum[i]);
        }
        sets.push({ name: si.name, slots, opts, SB });
        if (++nSet % 40 === 0) { log.innerHTML = 'Počítam sety… ' + nSet; await new Promise(r => setTimeout(r, 0)); }
      }
      const solve = w => {
        const sc = v => v.reduce((a, x, i) => a + w[i] * x, 0);
        const best = new Array(1 << NS).fill(null);
        for (let s = 0; s < NS; s++) { let bb = null; for (const c of singlesBy[s]) { const g = sc(c.v); if (g > 0 && (!bb || g > bb.g)) bb = { g, pick: { [SL[s]]: c.b }, label: null }; } best[1 << s] = bb; }
        for (const set of sets) {
          const bo = set.slots.map(sl => { let bb = null; for (const b of set.opts[sl]) { const v = ownVec(sl, b, lvlOf(b)); if (!bb || sc(v) > bb.g) bb = { b, v, g: sc(v) }; } return bb; });
          const n = set.slots.length;
          for (let m = 1; m < (1 << n); m++) {
            let k = 0, g = 0, mask = 0; const pick = {};
            for (let j = 0; j < n; j++) if (m & (1 << j)) { k++; g += bo[j].g; mask |= 1 << idx[set.slots[j]]; pick[set.slots[j]] = bo[j].b; }
            if (k < 2) continue;
            g += sc(set.SB[k]);
            if (g > 0 && (!best[mask] || g > best[mask].g)) best[mask] = { g, pick, label: set.name + ' (' + k + ' ks)' };
          }
        }
        const full = (1 << NS) - 1, dp = new Float64Array(1 << NS), ch = new Int32Array(1 << NS), use = new Uint8Array(1 << NS);
        for (let M = 1; M <= full; M++) {
          const low = M & -M; let bv = dp[M ^ low], bs = low, bu = 0; // slot môže ostať bez bonusu
          for (let sub = M; sub; sub = (sub - 1) & M) { if (!(sub & low) || !best[sub]) continue; const v = dp[M ^ sub] + best[sub].g; if (v > bv) { bv = v; bs = sub; bu = 1; } }
          dp[M] = bv; ch[M] = bs; use[M] = bu;
        }
        const sel = {}, parts = [];
        for (let M = full; M;) { const sub = ch[M]; if (use[M]) { for (const sl in best[sub].pick) sel[sl] = { base: best[sub].pick[sl], lvl: lvlOf(best[sub].pick[sl]) }; parts.push(best[sub]); } M ^= sub; }
        return { sel, parts };
      };
      const start = compute(S, L)[key] || 0;
      let bestSol = null;
      const tryW = w => { const r = solve(w); r.val = compute(r.sel, L)[key] || 0; if (!bestSol || r.val > bestSol.val) bestSol = r; return r; };
      if (NL) {
        const D = e0.length;
        const grad = v => { const f0 = NL.f(v); return v.map((x, i) => { const h = Math.max(1, Math.abs(x) * 0.01); const u = v.slice(); u[i] += h; return (NL.f(u) - f0) / h; }); };
        const absV = sel => vecOf(compute(sel, L));
        const starts = [e0.map(() => 1), grad(e0), grad(absV(S))];
        for (let i = 0; i < Math.min(D, 11); i++) starts.push(e0.map((_, j) => j === i ? 1 : 0));
        if (key === 'luckjob') for (const l of [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2, 5]) starts.push([1, l]);
        let n = 0;
        for (const w0 of starts) {
          let w = w0;
          for (let it = 0; it < 8; it++) {
            const r = tryW(w); const nw = grad(absV(r.sel));
            if (nw.every((x, i) => Math.abs(x - w[i]) < 1e-9)) break; w = nw;
          }
          if (++n % 4 === 0) { log.innerHTML = 'Hľadám najlepšiu kombináciu… ' + Math.round(100 * n / starts.length) + ' %'; await new Promise(r => setTimeout(r, 0)); }
        }
      } else tryW([1]);
      // ---- 2) Doladenie: výmeny jedného kusu alebo celého setu (zachytí zaokrúhlenia a nelineárne prípady) ----
      const cur = bestSol.val >= start ? Object.assign({}, bestSol.sel) : Object.assign({}, S);
      for (const sl of SL) if (!cur[sl] && S[sl]) { const t = Object.assign({}, cur, { [sl]: S[sl] }); if ((compute(t, L)[key] || 0) >= (compute(cur, L)[key] || 0)) cur[sl] = S[sl]; }
      const singles = []; SL.forEach((sl, s) => singlesBy[s].forEach(c => singles.push([sl, c.b])));
      const setCombos = [];
      for (const set of sets) { let combos = [{}]; for (const sl of set.slots) { const nx = []; for (const c of combos) for (const b of set.opts[sl]) nx.push(Object.assign({}, c, { [sl]: b })); combos = nx.slice(0, 16); } for (const c of combos) setCombos.push(c); }
      for (let n = 0; n < 20; n++) {
        const base = compute(cur, L)[key] || 0; let best = null;
        for (const [sl, b] of singles) { if (cur[sl] && cur[sl].base === b) continue; const t = Object.assign({}, cur, { [sl]: { base: b, lvl: lvlOf(b) } }); const d = (compute(t, L)[key] || 0) - base; if (d > 0.05 && (!best || d > best.d)) best = { d, t }; }
        for (const c of setCombos) { const t = Object.assign({}, cur); for (const sl in c) t[sl] = { base: c[sl], lvl: lvlOf(c[sl]) }; const d = (compute(t, L)[key] || 0) - base; if (d > 0.05 && (!best || d > best.d)) best = { d, t }; }
        if (!best) break; Object.assign(cur, best.t);
      }
      for (const sl of SL) delete S[sl];
      Object.assign(S, cur);
      const end = compute(S, L)[key] || 0;
      if (side === 'A') paintA(); else renderB();
      calc(); save();
      // popis výslednej zostavy: sety podľa počtu kusov a samostatné kusy
      const cnt = {}; for (const sl of SL) { const p = S[sl]; const it = p && ItemManager.get(p.base * 1000); if (it && it.set) cnt[it.set] = (cnt[it.set] || 0) + 1; }
      const desc = [];
      for (const k in cnt) if (cnt[k] >= 2) { const s = west.storage.ItemSetManager.get(k); desc.push('<b>' + esc(((s && s.name) || k).trim()) + '</b> ' + cnt[k] + ' ks'); }
      for (const sl of SL) { const p = S[sl]; const it = p && ItemManager.get(p.base * 1000); if (it && !(it.set && cnt[it.set] >= 2)) desc.push(SN[sl] + ': ' + esc(nameOf(p.base))); }
      log.innerHTML = end > start + 0.05
        ? `<b>Hotovo – ${SORTNAME[key]}: z ${fmtV(key, start)} na ${fmtV(key, end)}.</b> Najlepšia zostava: ` + desc.join(', ') + '. <i>Prepočítané všetky kusy aj všetky sety naraz (aj čiastočné sety a ich kombinácie). Vynecháva kusy pre iný level, triedu či pohlavie.</i>' + (own ? ' <i>Len veci z inventára a z toho, čo máš na sebe, s ich vylepšením.</i>' : '')
        : `<b>${side} je už najlepšia možná zostava pre ${SORTNAME[key]} (${fmtV(key, end)}).</b>`;
      optRunning = false; btn.disabled = false;
    };
    const fillB = () => { for (const s of SL) $('B-' + s).innerHTML = optionsB(s); };
    let bt; const scheduleB = () => { clearTimeout(bt); bt = setTimeout(fillB, 80); };
    const renderB = () => {
      for (const s of SL) {
        const p = st.selB[s];
        $('B-' + s).innerHTML = optionsB(s);
        const it = p && ItemManager.get(p.base * 1000);
        $('Bl-' + s).innerHTML = lvlSelect('twps-Blv-' + s, p ? p.lvl : 0, !!(it && it.upgradeable));
        $('B-' + s).onchange = e => { const b = +e.target.value; if (b) st.selB[s] = { base: b, lvl: lvlOwn(b) }; else delete st.selB[s]; renderSlotB(s); calc(); save(); };
        $('Blv-' + s).onchange = e => { if (st.selB[s]) st.selB[s].lvl = +e.target.value; calc(); save(); };
      }
    };
    const renderSlotB = s => {
      const p = st.selB[s]; const it = p && ItemManager.get(p.base * 1000);
      $('Bl-' + s).innerHTML = lvlSelect('twps-Blv-' + s, p ? p.lvl : 0, !!(it && it.upgradeable));
      $('Blv-' + s).onchange = e => { if (st.selB[s]) st.selB[s].lvl = +e.target.value; calc(); save(); };
    };
    const pct = v => `<span class="${v > 0 ? 'plus' : v < 0 ? 'minus' : 'zero'}">${v > 0 ? '+' : ''}${String(v).replace('.', ',')} %</span>`;
    const areaHtml = ch => Object.entries(AREAS).map(([k, [icn, n, tip]]) => `<span title="${tip}"${WEIGHT[k] > 0 ? '' : ' style="opacity:.55"'}>${icn} ${n} ${pct(ch[k])}</span>`).join(' ');
    // Z B zmiznú kusy, ktoré sa medzitým nedajú zohnať (napr. uložené zo starších verzií).
    const dropGone = () => {
      if (!Avail.ready()) return;
      const out = SL.filter(sl => st.selB[sl] && gone(st.selB[sl].base)); if (!out.length) return;
      $('optlog').innerHTML = 'Z B som vyhodil veci, ktoré sa teraz nedajú zohnať: ' + out.map(sl => esc(((ItemManager.get(st.selB[sl].base * 1000) || {}).name || '').trim())).join(', ') + '.';
      for (const sl of out) delete st.selB[sl];
      renderB(); calc(); save();
    };
    const calc = () => {
      const a = compute(st.selA, st.L), b = compute(st.selB, st.L);
      let h = `<colgroup><col style="width:34%"><col style="width:22%"><col style="width:22%"><col style="width:22%"></colgroup><thead><tr><th class="l">Bonus (level ${st.L})</th><th>A – moje</th><th>B – na výber</th><th>Rozdiel B − A</th></tr></thead><tbody>`;
      for (const [k, n, u] of ROWS) {
        const d = Math.round((b[k] - a[k]) * 10) / 10;
        const f = v => v ? (ABS[k] ? v + (u ? ' ' + u : '') : k === 'job' ? v : '+' + v + (u ? ' ' + u : '')) : '–';
        h += `<tr${k === 'travel' ? ' class="main"' : ''}><td class="l">${n}</td><td>${f(a[k])}</td><td>${f(b[k])}</td><td class="${d > 0 ? 'plus' : d < 0 ? 'minus' : 'zero'}">${d > 0 ? '+' : ''}${d}${u ? ' ' + u : ''}</td></tr>`;
      }
      $('res').innerHTML = h + '</tbody>';
      const t = Math.round(overall(a.areas, b.areas) * 10) / 10, ch = areaChange(a.areas, b.areas);
      $('verdict').innerHTML = !Object.keys(st.selB).length ? '<b>Verdikt:</b> do B vlož kus, set alebo celé oblečenie a tu uvidíš, či je pre teba lepšie než A.'
        : `<b>Verdikt: ${Math.abs(t) < .05 ? 'A a B sú pre teba rovnako dobré' : t > 0 ? `B je pre teba lepšie o <span class="plus">${String(t).replace('.', ',')} %</span>` : `A je pre teba lepšie, B je slabšie o <span class="minus">${String(-t).replace('.', ',')} %</span>`}.</b><div class="ar">${areaHtml(ch)}</div>`;
      $('sA').innerHTML = '<b>Sety A:</b> ' + (a.sets.join(', ') || '–');
      $('sB').innerHTML = '<b>Sety B:</b> ' + (b.sets.join(', ') || '–');
      renderDoll('A', st.selA); renderDoll('B', st.selB);
      scheduleList(); scheduleB(); equalize();
    };

    // Moje veci proti A: každý kus (aj malý set), ktorý mám, sa vloží do A so svojím vylepšením a porovná sa celé oblečenie.
    const renderMine = body => {
      const L = st.L, a = compute(st.selA, L), f = norm(st.filter), rows = [], slots = st.slotF === 'all' ? SL : [st.slotF];
      const usable = it => it && !(it.level > L) && !(it.characterClass && it.characterClass !== Character.charClass) && !(it.characterSex && it.characterSex !== Character.charSex);
      const name = b => ((ItemManager.get(b * 1000) || {}).name || '').trim();
      const tryOn = combo => { const sel = Object.assign({}, st.selA); for (const sl in combo) sel[sl] = { base: combo[sl], lvl: lvlOwn(combo[sl]) }; const c = compute(sel, L); return { combo, t: Math.round(overall(a.areas, c.areas) * 10) / 10, ch: areaChange(a.areas, c.areas) }; };
      for (const sl of slots) for (const i of CAT.bySlot[sl]) {
        if (!(i.base in OWNED) || !usable(ItemManager.get(i.base * 1000)) || (f && !norm(i.name).includes(f))) continue;
        if (st.selA[sl] && st.selA[sl].base === i.base) { if (st.slotF !== 'all') rows.push({ combo: { [sl]: i.base }, t: 0, ch: areaChange(a.areas, a.areas), cur: true }); continue; }
        rows.push(tryOn({ [sl]: i.base }));
      }
      for (const si of Object.values(CAT.setInfo)) {
        const opts = {}; for (const id of si.items) { const b = baseOfId(id), it = ItemManager.get(b * 1000); if (it && b in OWNED && SL.includes(it.type) && usable(it)) (opts[it.type] = opts[it.type] || []).push(b); }
        const ks = Object.keys(opts); if (ks.length < 2 || !ks.some(k => slots.includes(k)) || (f && !norm(si.name).includes(f))) continue;
        let combos = [{}]; for (const k of ks) combos = combos.flatMap(c => opts[k].map(b => Object.assign({}, c, { [k]: b }))).slice(0, 16);
        const best = combos.filter(c => ks.some(k => !st.selA[k] || st.selA[k].base !== c[k])).map(tryOn).sort((x, y) => y.t - x.t)[0];
        if (best) rows.push(Object.assign(best, { set: si.name }));
      }
      rows.sort((x, y) => y.t - x.t || (y.cur ? 1 : 0) - (x.cur ? 1 : 0));
      const show = rows.slice(0, st.limit), better = rows.filter(x => x.t > 0).length;
      $('lt').textContent = 'Moje veci proti A – čo je lepšie nasadiť' + (st.slotF === 'all' ? '' : ' – ' + SN[st.slotF]);
      let h = `<p style="margin:0 0 8px">${!rows.length ? 'V inventári sa nič nenašlo. Otvor raz v hre inventár a potom toto okno znova.' : better ? `Lepšie než to, čo je v A: <b>${better}</b>. ` : '<b>Nič z tvojich vecí nie je celkovo lepšie než to, čo je v A.</b> '}Hodnotí sa celé oblečenie po výmene, aj s rozbitím alebo doplnením setu.</p>`;
      if (rows.length) h += `<table class="tw list"><colgroup><col style="width:38px"><col style="width:110px"><col><col style="width:96px"><col style="width:270px"><col style="width:96px"></colgroup><thead><tr><th>#</th><th>Slot</th><th class="l">Predmet / set</th><th>Celkovo</th><th>Po oblastiach</th><th></th></tr></thead><tbody>` + show.map((x, n) => {
        const ks = Object.keys(x.combo);
        return `<tr${x.cur ? ' class="cur"' : ''}><td>${n + 1}</td><td>${x.set ? `<b>Set</b> (${ks.length} ks)` : SN[ks[0]]}</td><td class="l"><div class="nm"><div class="icrow">${ks.map(k => icon(x.combo[k], lvlOwn(x.combo[k]), ks.length > 1 ? 'sm' : '')).join('')}</div><div>${x.set ? '<b>' + esc(x.set) + '</b>' : esc(name(x.combo[ks[0]])) + (lvlOwn(x.combo[ks[0]]) ? ' ★' + lvlOwn(x.combo[ks[0]]) : '')}${x.cur ? ' <b>(teraz v A)</b>' : ''}</div></div></td>` +
          `<td>${pct(x.t)}</td><td><small>${areaHtml(x.ch)}</small></td><td>${x.cur ? '' : `<button class="btn put" data-mine="1" data-combo="${esc(JSON.stringify(x.combo))}">➜ do B</button>`}</td></tr>`;
      }).join('') + '</tbody></table>';
      if (rows.length > st.limit) h += `<div class="more"><button class="btn" id="twps-more">Zobraziť ďalších 40 (spolu ${rows.length})</button></div>`;
      body.innerHTML = h; skinButtons(body); bindPops(body);
      const more = $('more'); if (more) more.onclick = () => { st.limit += 40; renderList(); };
    };

    let lt; const scheduleList = () => { clearTimeout(lt); lt = setTimeout(renderList, 60); };
    const renderList = () => {
      const box = $('list'); box.style.display = 'block';
      const key = st.sort, body = $('lb');
      $('lvw').hidden = $('lh').hidden = st.mode === 'mine';
      if (st.mode === 'mine') return renderMine(body);
      const what = st.mode === 'sets' ? 'celých setov' : st.mode === 'items' ? 'kusov a párov' : 'kusov aj setov';
      if (!SORTNAME[key]) { $('lt').textContent = 'Rebríček ' + what; body.innerHTML = '<i class="muted">Hore v „Zoradiť podľa“ vyber bonus (napr. Najviac zberu produktov, Najrýchlejší pohyb po mape, Najviac XP), podľa ktorého sa má rebríček zostaviť.</i>'; return; }
      $('lt').textContent = 'Rebríček ' + what + ' – ' + SORTNAME[key];
      const L = st.L, unit = NOUNIT[key] ? '' : ' %', f = norm(st.filter);
      const base = compute(st.selB, L)[key] || 0;
      const delta = sel => Math.round(((compute(sel, L)[key] || 0) - base) * 10) / 10;
      const lvlFor = b => lvlOwn(b, st.candLvl);
      const cands = [];
      // jednotlivé kusy
      if (st.mode !== 'sets') for (const slot of (st.slotF === 'all' ? SL : [st.slotF])) for (const i of CAT.bySlot[slot]) {
        if (f && !(norm(i.name).includes(f) || (i.set && CAT.setInfo[i.set] && norm(CAT.setInfo[i.set].name).includes(f)))) continue;
        if (!allowed(i.base)) continue;
        const own = itemValue(i.base, key, L); const sv = i.set ? setValue(i.set, key, L) : 0;
        if (own <= 0 && sv <= 0) continue;
        const cur = st.selB[slot]; if (cur && cur.base === i.base) continue;
        const sel = Object.assign({}, st.selB); sel[slot] = { base: i.base, lvl: lvlFor(i.base) };
        const d = delta(sel);
        if (d > 0) cands.push({ kind: 'item', i, slot, own, d });
      }
      // celé sety (všetky kusy setu naraz, pri viacerých zbraniach do jedného slotu sa vyberie najlepšia)
      for (const si of Object.values(CAT.setInfo)) {
        if (!setOk(si)) continue;
        const opts = {};
        for (const id of si.items) { const it = ItemManager.get(id * 1000) || ItemManager.get(id); if (!it || !SL.includes(it.type) || !allowed(it.item_base_id || Math.floor(it.item_id / 1000))) continue; (opts[it.type] = opts[it.type] || []).push(it.item_base_id || Math.floor(it.item_id / 1000)); }
        const slots = Object.keys(opts); if (slots.length < 2) continue;
        if (st.mode === 'items' && slots.length > 3) continue; // v režime kusov len páry a malé sety (kôň + sedlo, zbrane)
        if (st.slotF !== 'all' && !opts[st.slotF]) continue;
        if (f && !(norm(si.name).includes(f) || slots.some(sl => opts[sl].some(b => norm((ItemManager.get(b * 1000) || {}).name || '').includes(f))))) continue;
        if (setValue(si.key, key, L) <= 0 && !slots.some(sl => opts[sl].some(b => itemValue(b, key, L) > 0))) continue;
        let combos = [{}];
        for (const sl of slots) { const nx = []; for (const c of combos) for (const b of opts[sl]) nx.push(Object.assign({}, c, { [sl]: b })); combos = nx.slice(0, 16); }
        let best = null;
        for (const c of combos) {
          if (slots.every(sl => st.selB[sl] && st.selB[sl].base === c[sl])) continue;
          const sel = Object.assign({}, st.selB); for (const sl of slots) sel[sl] = { base: c[sl], lvl: lvlFor(c[sl]) };
          const d = delta(sel); if (!best || d > best.d) best = { c, d };
        }
        if (best && best.d > 0) cands.push({ kind: 'set', si, combo: best.c, own: setValue(si.key, key, L), d: best.d });
      }
      cands.sort((a, b) => b.d - a.d || b.own - a.own);
      const show = cands.slice(0, st.limit);
      // pri celkovom hodnotení je užitočnejšie vidieť oblasti než jedno číslo samotného kusu
      const bAreas = compute(st.selB, L).areas;
      const own = c => { if (key !== 'total') return c.own > 0 ? '+' + c.own + unit : '–'; const sel = Object.assign({}, st.selB), m = c.combo || { [c.slot]: c.i.base }; for (const sl in m) sel[sl] = { base: +m[sl], lvl: lvlFor(+m[sl]) }; return '<small>' + areaHtml(areaChange(bAreas, compute(sel, L).areas)) + '</small>'; };
      let h = `<table class="tw list"><colgroup><col style="width:38px"><col style="width:110px"><col><col style="width:${key === 'total' ? 200 : 120}px"><col style="width:110px"><col style="width:96px"></colgroup><thead><tr><th>#</th><th>Slot</th><th class="l">Predmet / set</th><th title="Bonus samotného kusu alebo celého setu">${key === 'total' ? 'Po oblastiach' : 'Sám / set'}</th><th>Zmena v B</th><th></th></tr></thead><tbody>`;
      show.forEach((c, n) => {
        if (c.kind === 'set') {
          const parts = Object.entries(c.combo).map(([sl, b]) => SN[sl] + ': ' + esc(((ItemManager.get(b * 1000) || {}).name || '').trim())).join(', ');
          h += `<tr><td class="n">${n + 1}</td><td class="n"><b>Set</b> (${Object.keys(c.combo).length} ks)</td><td class="l"><div class="icrow">${Object.entries(c.combo).map(([sl, b]) => icon(b, lvlFor(b), 'sm')).join('')}</div><b>${esc(c.si.name)}</b><small class="parts">${parts}</small>${srcHtml(Object.values(c.combo).map(Number))}</td>` +
            `<td class="n">${own(c)}</td><td class="n plus">+${c.d}${unit}</td>` +
            `<td class="n"><button class="btn put" data-combo="${esc(JSON.stringify(c.combo))}">➜ do B</button></td></tr>`;
          return;
        }
        const si = c.i.set && CAT.setInfo[c.i.set];
        const warn = (c.i.cls && c.i.cls !== Character.charClass ? ' ⚠trieda' : '') + (c.i.sex && c.i.sex !== Character.charSex ? ' ⚠pohlavie' : '') + (c.i.lvl > L ? ' (lvl ' + c.i.lvl + ')' : '');
        h += `<tr><td class="n">${n + 1}</td><td class="n">${SN[c.slot]}</td><td class="l"><div class="nm">${icon(c.i.base, lvlFor(c.i.base))}<div>${esc(c.i.name)}${warn}${si ? '<br><small style="color:#7a6a50">' + esc(si.name) + '</small>' : ''}${srcHtml([c.i.base])}</div></div></td>` +
          `<td class="n">${own(c)}</td><td class="n plus">+${c.d}${unit}</td>` +
          `<td class="n"><button class="btn put" data-slot="${c.slot}" data-base="${c.i.base}">➜ do B</button></td></tr>`;
      });
      h += '</tbody></table>';
      if (!cands.length) h = '<i>Nič by B v tomto bonuse nezlepšilo.</i>';
      else if (cands.length > st.limit) h += `<div class="more"><button class="btn" id="twps-more">Zobraziť ďalších 40 (spolu ${cands.length})</button></div>`;
      body.innerHTML = h;
      skinButtons(body);
      bindPops(body);
      const more = $('more'); if (more) more.onclick = () => { st.limit += 40; renderList(); };
    };

    $('A').onchange = e => { st.A = e.target.value; renderA(); calc(); save(); };
    $('sort').onchange = e => { st.sort = e.target.value; $('minjobw').hidden = st.sort !== 'luckjob'; $('duelw').hidden = !/^duel_/.test(st.sort); st.limit = 40; $('set').innerHTML = setOptions(st.sort, st.L, true); $('Aset').innerHTML = setOptions(st.sort, st.L, true); renderB(); renderList(); save(); };
    let ft; $('f').oninput = e => { clearTimeout(ft); ft = setTimeout(() => { st.filter = e.target.value; st.limit = 40; renderB(); renderList(); }, 250); };
    $('set').onchange = e => {
      const si = CAT.setInfo[e.target.value]; if (!si) return;
      for (const id of si.items) { const it = ItemManager.get(id * 1000) || ItemManager.get(id); if (!it || !SL.includes(it.type) || !allowed(it.item_base_id || Math.floor(it.item_id / 1000))) continue;
        if (!st.selB[it.type] || !si.items.includes(st.selB[it.type].base) || st.selB[it.type]._fromSet !== si.key) { const b = it.item_base_id || Math.floor(it.item_id / 1000); st.selB[it.type] = { base: b, lvl: lvlOwn(b), _fromSet: si.key }; } }
      e.target.value = ''; renderB(); calc(); save();
    };
    $('copy').onclick = () => { st.selB = JSON.parse(JSON.stringify(st.selA)); renderB(); calc(); save(); };
    $('clear').onclick = () => { st.selB = {}; renderB(); calc(); save(); };
    $('all').onchange = e => { if (e.target.value === '') return; const v = +e.target.value;
      for (const s in st.selB) { const it = ItemManager.get(st.selB[s].base * 1000); if (it && it.upgradeable) st.selB[s].lvl = v; }
      e.target.value = ''; renderB(); calc(); save(); };
    $('L').onchange = e => { st.L = Math.max(1, +e.target.value || Character.level); $('set').innerHTML = setOptions(st.sort, st.L, true); $('Aset').innerHTML = setOptions(st.sort, st.L, true); paintA(); renderB(); calc(); };
    $('x').onclick = () => closeWin();
    $('Areset').onclick = () => { renderA(); calc(); };
    $('opt').onclick = () => { optimize('B'); };
    $('minjob').onchange = e => { PARAM.minJob = Math.max(0, +e.target.value || 0); clearValCaches(); $('set').innerHTML = setOptions(st.sort, st.L, true); $('Aset').innerHTML = setOptions(st.sort, st.L, true); renderB(); calc(); save(); };
    for (const k of ['duelT', 'duelD', 'duelR']) $(k).onchange = e => { PARAM[k] = Math.max(0, +e.target.value || 0); clearValCaches(); $('set').innerHTML = setOptions(st.sort, st.L, true); $('Aset').innerHTML = setOptions(st.sort, st.L, true); renderB(); renderList(); calc(); save(); };
    const refreshB = () => { st.limit = 40; $('set').innerHTML = setOptions(st.sort, st.L, true); renderB(); renderList(); };
    w.querySelectorAll('#twps-weights input').forEach(i => i.onchange = () => { WEIGHT[i.dataset.w] = Math.min(10, Math.max(0, +i.value || 0)); i.value = WEIGHT[i.dataset.w]; clearValCaches(); $('Aset').innerHTML = setOptions(st.sort, st.L, true); refreshB(); calc(); save(); });
    w.querySelectorAll('#twps-srcs input').forEach(cb => cb.onchange = () => { SRC[cb.dataset.src] = cb.checked; $('Aset').innerHTML = setOptions(st.sort, st.L, true); paintA(); refreshB(); save(); });
    // Ponuka sveta sa načíta na pozadí; keď príde, zoznamy v B a rebríček sa prepočítajú.
    const onAvail = () => { if (document.getElementById('twps') !== w) return; $('avail').textContent = Avail.status(); $('reload').disabled = Avail.status().startsWith('⏳'); if (!$('reload').disabled) { $('Aset').innerHTML = setOptions(st.sort, st.L, true); paintA(); dropGone(); refreshB(); } };
    $('reload').onclick = () => Avail.update(true, onAvail);
    $('avail').textContent = Avail.status();
    $('Aopt').onclick = () => { optimize('A'); };
    $('Aset').onchange = e => {
      const si = CAT.setInfo[e.target.value]; if (!si) return;
      const done = {};
      for (const id of si.items) { const it = ItemManager.get(id * 1000) || ItemManager.get(id); if (!it || !SL.includes(it.type) || done[it.type]) continue;
        const b = it.item_base_id || Math.floor(it.item_id / 1000); if (!allowed(b)) continue; done[it.type] = 1; st.selA[it.type] = { base: b, lvl: lvlOwn(b) }; }
      e.target.value = ''; paintA(); calc();
    };
    $('Bd').onclick = e => {
      const c = e.target.closest && e.target.closest('.cell'); if (!c) return;
      const sl = c.dataset.slot; const row = $('Br-' + sl); const sel = $('B-' + sl);
      w.querySelectorAll('.row.hl').forEach(r => r.classList.remove('hl')); row.classList.add('hl');
      sel.focus(); try { sel.showPicker(); } catch (er) { }
    };
    $('mode').onchange = e => { st.mode = e.target.value; st.limit = 40; renderList(); save(); };
    $('ls').onchange = e => { st.slotF = e.target.value; st.limit = 40; renderList(); };
    $('lv').onchange = e => { st.candLvl = +e.target.value; renderList(); fillB(); };
    $('lb').onclick = e => {
      const b = e.target.closest && e.target.closest('.put'); if (!b) return;
      if (b.dataset.mine) st.selB = JSON.parse(JSON.stringify(st.selA));
      const put = (slot, base) => { st.selB[slot] = { base, lvl: lvlOwn(base, b.dataset.mine ? 0 : st.candLvl) }; };
      if (b.dataset.combo) { const c = JSON.parse(b.dataset.combo); for (const sl in c) put(sl, +c[sl]); } else put(b.dataset.slot, +b.dataset.base);
      renderB(); calc(); save();
    };

    renderA(); renderB(); calc(); dropGone();
    Avail.update(false, onAvail);
  }

  // Ikona v rade posilňovačov (vedľa remeselnej kalkulačky, triedy a prémia), rovnaký rámik ako v hre.
  const ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".55" stop-color="#c29143"/><stop offset="1" stop-color="#6e4b1d"/></linearGradient></defs>
    <rect x="20" y="8" width="3" height="25" rx="1" fill="url(#g)" stroke="#3b250c" stroke-width=".8"/>
    <rect x="8" y="11" width="27" height="3" rx="1.4" fill="url(#g)" stroke="#3b250c" stroke-width=".8"/>
    <circle cx="21.5" cy="8.5" r="2.6" fill="url(#g)" stroke="#3b250c" stroke-width=".8"/>
    <path d="M10 14 L5.5 24 M10 14 L14.5 24 M33 14 L28.5 24 M33 14 L37.5 24" stroke="#3b250c" stroke-width=".9" fill="none"/>
    <path d="M4.5 24 h11 a5.5 3.6 0 0 1 -11 0z M27.5 24 h11 a5.5 3.6 0 0 1 -11 0z" fill="url(#g)" stroke="#3b250c" stroke-width=".9"/>
    <rect x="14" y="32.5" width="15" height="3.5" rx="1.5" fill="url(#g)" stroke="#3b250c" stroke-width=".9"/>
    <text x="10" y="21.6" font-family="Georgia,serif" font-weight="bold" font-size="6" text-anchor="middle" fill="#3b250c">A</text>
    <text x="33" y="21.6" font-family="Georgia,serif" font-weight="bold" font-size="6" text-anchor="middle" fill="#3b250c">B</text></svg>`);
  async function start() {
    installCss();
    const host = document.createElement('div'); host.className = 'twps-launch'; host.setAttribute('data-hud', '');
    host.innerHTML = `<div id="twps-btn" class="bag_item_mini" role="button" tabindex="0" title="Porovnanie setov" style="cursor:pointer"><img src="${ICON}" alt="" width="43" height="43"></div>`;
    const b = host.querySelector('#twps-btn');
    let busy = false;
    b.onclick = async () => {
      if (busy) return;
      if (isOpen()) { closeWin(); return; }
      busy = true; b.style.opacity = '.5';
      try { await loadWardrobe(); open(); } catch (e) { alert('Porovnanie setov: ' + e.message); }
      busy = false; b.style.opacity = '';
    };
    const mount = () => { const row = document.getElementById('buffbars'); if (!row) return false; const calc = row.querySelector('.twcalc-buff'); if (calc) calc.after(host); else row.prepend(host); return true; };
    if (!mount()) {
      b.classList.add('fixed'); b.innerHTML = '⚖ Sety'; document.body.appendChild(host);
      const mo = new MutationObserver(() => { if (document.getElementById('buffbars')) { b.classList.remove('fixed'); b.innerHTML = `<img src="${ICON}" alt="" width="43" height="43">`; if (mount()) mo.disconnect(); } });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  const wait = setInterval(() => {
    if (window.Character && Character.level && window.ItemManager && ItemManager.getAll && window.west && west.item && west.item.BonusExtractor && west.storage && west.storage.ItemSetManager && window.Wear && Wear.wear) {
      clearInterval(wait); start();
    }
  }, 1000);
})();
