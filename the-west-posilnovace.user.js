// ==UserScript==
// @name         The West – porovnanie posilňovačov
// @namespace    https://github.com/jurajgallusads-stack/the-west-import
// @version      1.4.0
// @description  Porovná všetky posilňovače (jedlo, nápoje, tinktúry, výrobky remesiel…) podľa zvoleného účinku: energia, zdravie, motivácia, XP, šťastie, rýchlosť, schopnosti… Ukáže hodnotu pre tvoju postavu, cenu, zárobok z energie, hodiny a energiu na zber surovín pri hodinových prácach a návratnosť výroby.
// @match        https://*.the-west.cz/game.php*
// @match        https://*.the-west.sk/game.php*
// @match        https://*.the-west.net/game.php*
// @run-at       document-idle
// @noframes
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @updateURL    https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-posilnovace.user.js
// @downloadURL  https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-posilnovace.user.js
// ==/UserScript==

(() => {
  'use strict';

  const ENERGY_PER_HOUR = 12; // 1-hodinová práca stojí 12 energie (ako v remeselnej kalkulačke)
  const TIER_GAIN = 0.25;     // 1 % pracovnej motivácie = 1 práca za plnú odmenu namiesto 75 % (ako „oplatí sa kúpiť“)

  // =====================================================================
  // Model: čistá logika nad údajmi hry (dá sa testovať mimo hry s maketou G)
  // =====================================================================
  function createModel(G) {
    const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const clean = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    const num = s => Number(String(s).replace(',', '.'));

    // Účinky: kľúč → názov, skupina, druh (okamžitý / dočasný)
    const TYPES = {
      energy: { name: 'Energia', group: 'Okamžité', instant: true },
      health: { name: 'Zdravie (HP)', group: 'Okamžité', instant: true },
      work_motivation: { name: 'Pracovná motivácia', group: 'Okamžité', instant: true },
      duel_motivation: { name: 'Motivácia na duely', group: 'Okamžité', instant: true },
      xp: { name: 'Skúsenosti (XP)', group: 'Dočasné bonusy' },
      drop: { name: 'Zber produktov', group: 'Dočasné bonusy' },
      luck: { name: 'Šťastie', group: 'Dočasné bonusy' },
      money: { name: 'Peniaze', group: 'Dočasné bonusy' },
      labor: { name: 'Pracovné body', group: 'Dočasné bonusy' },
      speed: { name: 'Rýchlosť pohybu', group: 'Dočasné bonusy' },
      regen: { name: 'Regenerácia', group: 'Dočasné bonusy' },
      fort_dmg: { name: 'Poškodenie v bitke o pevnosť', group: 'Boj' },
      fort_atk: { name: 'Útok v bitke o pevnosť', group: 'Boj' },
      fort_def: { name: 'Obrana v bitke o pevnosť', group: 'Boj' },
      duel_dmg: { name: 'Poškodenie v dueli', group: 'Boj' }
    };
    const typeInfo = t => TYPES[t] || (t.startsWith('skill:') ? { name: skillLabel(t.slice(6)), group: 'Schopnosti a vlastnosti' } : { name: otherLabels.get(t) || t.replace(/^other:/, ''), group: 'Ostatné' });
    const isInstant = t => !!TYPES[t]?.instant;

    let skillList = null;
    const skillLabels = {};
    function skills() {
      if (skillList) return skillList;
      const out = [];
      const add = (k, n) => { if (!n || typeof n !== 'string') return; skillLabels[k] = n; out.push([k, norm(n).trim()]); };
      try { for (const [k, n] of Object.entries(G.CharacterSkills?.keyNames || {})) add(k, n); } catch { /* bez názvov */ }
      out.sort((a, b) => b[1].length - a[1].length);
      if (out.length) skillList = out;
      return out;
    }
    const skillLabel = k => skillLabels[k] || k;
    const otherLabels = new Map();

    function parseHours(n) {
      let h = 0; let any = false;
      for (const m of n.matchAll(/(\d+(?:[.,]\d+)?)\s*([a-z]+)/g)) {
        const v = num(m[1]); const u = m[2];
        let f = null;
        if (/^min/.test(u)) f = 1 / 60;
        else if (/^(s|sek|sec)/.test(u)) f = 1 / 3600;
        else if (/^(h|hod|hour|stund|godz)/.test(u)) f = 1;
        else if (/^(d|den|dn|day|tag)/.test(u)) f = 24;
        if (f !== null) { h += v * f; any = true; }
      }
      return any ? h : null;
    }

    // Jeden riadok účinku z item.usebonus (napr. „Zvýšenie energie: 20%“, „+5 Charizma“, „Doba: 8 hodín“).
    function parseEntry(raw) {
      const text = clean(raw);
      if (!text) return null;
      const n = norm(text);
      // cooldown (čas do ďalšieho použitia) musí ísť pred trvaním: „Doba obnovy: 1 h“
      if (/(cooldown|obnov|znovu pouz|znova pouz|opatovn|cakaci|abkling|odnowien|nachste nutzung)/.test(n)) return { type: 'cooldown', hours: parseHours(n), text };
      if (/^(doba|trvanie|trvani|duration|dauer|czas)/.test(n)) return { type: 'duration', hours: parseHours(n), text };
      const numM = text.match(/([+-]?\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?/);
      if (/pocet pouzit|pocet pouzi|\buses\b|anzahl|liczba uzyc/.test(n)) return { type: 'uses', value: numM ? num(numM[1]) : null, text };
      const value = numM ? (numM[2] ? (num(numM[1]) + num(numM[2])) / 2 : num(numM[1])) : 0;
      const pct = /%/.test(text);
      // schopnosť alebo vlastnosť: „+20 Obchodovanie“ (bez %)
      const sm = n.match(/^\s*([+-]?\d+(?:[.,]\d+)?)\s+(.+?)\s*$/);
      if (sm && !pct) for (const [k, sn] of skills()) if (sm[2] === sn) return { type: 'skill:' + k, value: num(sm[1]), pct: false, text };
      let type = null;
      if (/regener/.test(n)) type = 'regen';
      else if (/multiplayer|multi-player/.test(n)) type = /obran|defen|vertei/.test(n) ? 'fort_def' : 'fort_atk';
      else if (/(pevnost|fort)/.test(n) && /(poskoz|damage|schaden)/.test(n)) type = 'fort_dmg';
      else if (/(duel|suboj)/.test(n) && /motiv/.test(n)) type = 'duel_motivation';
      else if (/(duel|suboj)/.test(n) && /(poskoz|damage|schaden)/.test(n)) type = 'duel_dmg';
      else if (/motiv/.test(n)) type = 'work_motivation';
      else if (/energi/.test(n)) type = 'energy';
      else if (/(zkusenost|skusenost|experience|erfahrung|\bxp\b)/.test(n)) type = 'xp';
      else if (/(pracovn\w* bod|labou?r ?points|arbeitspunkt|work ?points)/.test(n)) type = 'labor';
      else if (/(nalez|produkt|product|\bdrop)/.test(n)) type = 'drop';
      else if (/(stesti|stast|luck|gluck)/.test(n)) type = 'luck';
      else if (/(penez|peniaz|money|geld|dolar|mzd)/.test(n)) type = 'money';
      else if (/(rychlost|speed|geschwind)/.test(n)) type = 'speed';
      else if (/(zdrav|health|lebens|zivot)/.test(n) && pct) type = 'health';
      if (!type) {
        if (!numM) return { type: 'note', text };
        const label = text.replace(numM[0], '').replace(/^[\s:+\-–%]+|[\s:%]+$/g, '').replace(/\s+/g, ' ').trim();
        type = 'other:' + norm(label);
        if (!otherLabels.has(type)) otherLabels.set(type, label || text);
      }
      return { type, value, pct, text };
    }

    function effectsOf(item) {
      const list = Array.isArray(item?.usebonus) ? item.usebonus : [];
      let hours = null; let uses = null; let cdText = null;
      const eff = []; const notes = [];
      for (const e of list) {
        for (const piece of String(e).split(/<br\s*\/?>|;|\n/i)) {
          const p = parseEntry(piece);
          if (!p) continue;
          if (p.type === 'cooldown') { if (p.hours) cdText = p.hours; else notes.push(p.text); }
          else if (p.type === 'duration') { if (p.hours) hours = Math.max(hours || 0, p.hours); }
          else if (p.type === 'uses') { if (p.value) uses = p.value; }
          else if (p.type === 'note') notes.push(p.text);
          else {
            const old = eff.find(x => x.type === p.type);
            if (!old) eff.push(p); else if (Math.abs(p.value) > Math.abs(old.value)) Object.assign(old, p);
          }
        }
      }
      return { eff, hours, uses, notes, cdText };
    }

    // Cooldown z údajov predmetu: príznak has_cooldown a dĺžka (sekundy) v poli predmetu alebo v texte účinku.
    function staticCooldown(it, fx) {
      const has = it?.has_cooldown === true || it?.has_cooldown === 1 || it?.has_cooldown === '1' ? true
        : it?.has_cooldown === false || it?.has_cooldown === 0 || it?.has_cooldown === '0' ? false : null;
      // Číselné pole berieme iba pri predmetoch, ktoré hra označí has_cooldown (inak môže ísť o všeobecnú hodnotu).
      const sec = has === true ? [it?.use_cooldown, it?.cooldown_time, it?.cooldown].map(Number).find(v => Number.isFinite(v) && v > 0 && v < 400 * 86400) : null;
      const hours = sec ? sec / 3600 : fx?.cdText || null;
      return { has: fx?.cdText ? true : has, hours };
    }

    // ---------- Recepty (z údajov, ktoré má hra načítané) ----------
    let recipes = null;
    function loadRecipes() {
      recipes = new Map();
      let all = {};
      try { all = G.ItemManager.getAll() || {}; } catch { all = {}; }
      const prof = Number(G.Character?.professionId) || 0;
      const rank = r => (Number(r.profession_id) === prof ? 0 : 1e6) + (Number(r.min_level) || 0);
      for (const r of Object.values(all)) {
        if (!r || r.type !== 'recipe' || !r.craftitem || !Array.isArray(r.resources) || !r.resources.length) continue;
        const id = Number(r.craftitem);
        const cur = recipes.get(id);
        if (!cur || rank(r) < rank(cur.src)) {
          // blocktime: recept sa dá vyrobiť iba raz za toto obdobie (sekundy)
          recipes.set(id, { src: r, prof: Number(r.profession_id) || 0, lvl: Number(r.min_level) || 0, block: Number(r.blocktime) > 0 ? Number(r.blocktime) / 3600 : null, res: r.resources.map(x => [Number(x.item), Number(x.count) || 1]) });
        }
      }
      return recipes;
    }
    const recipeOf = id => (recipes || loadRecipes()).get(Number(id)) || null;

    // ---------- Práce, ktoré dávajú surovinu ----------
    const jobCache = new Map();
    function jobsFor(id) {
      if (jobCache.has(id)) return jobCache.get(id);
      let jobs = [];
      try {
        jobs = (G.JobList?.getJobsByItemId?.(id) || []).filter(j => j?.yields?.[id]).map(j => ({
          id: Number(j.id), base: Math.round(Number(j.yields[id].prop) * 600) || 0, level: Number(j.level) || 0, name: j.name || ('práca ' + j.id)
        }));
      } catch { jobs = []; }
      jobCache.set(id, jobs);
      return jobs;
    }

    // Šanca na produkt pri 1-hodinovej práci (%). Uložená nálezka, inak základná šanca a level (ako kalkulačka).
    function rateFor(job, itemId, store, level) {
      const s = store?.rates?.[`${job.id}|${itemId}`];
      if (s) {
        // Práca bola pri meraní zamknutá levelom, teraz už je dostupná: použije sa zmeraná šanca.
        const open = s[1] !== 'L' || (level >= job.level && Number(s[0]) > 0);
        return { rate: open ? Number(s[0]) || 0 : 0, access: open && s[1] === 'L' ? 'V' : s[1], saved: true };
      }
      const access = level >= job.level ? 'V' : 'L';
      return { rate: access === 'L' ? 0 : job.base, access, saved: false };
    }
    function bestJob(itemId, store, level) {
      const jobs = jobsFor(itemId);
      if (!jobs.length) return null;
      let best = null;
      for (const j of jobs) { const r = { job: j, ...rateFor(j, itemId, store, level) }; if (!best || r.rate > best.rate) best = r; }
      if (best.rate > 0) return best;
      const low = [...jobs].sort((a, b) => a.level - b.level)[0];
      return { job: low, ...rateFor(low, itemId, store, level) };
    }
    // Hodiny = počet 1-hodinových prác; pri šanci aspoň 100 % iba isté kusy, pod 100 % priemer.
    // avg = true: priemer (napr. 187 % = 1,87 ks za hodinu) namiesto istých kusov.
    function hoursFor(missing, rate, avg = false) {
      if (!(rate > 0)) return null;
      if (missing <= 0) return 0;
      if (avg) return missing / (rate / 100);
      const sure = Math.floor(rate / 100);
      return sure >= 1 ? Math.ceil(missing / sure) : missing / (rate / 100);
    }

    // Obchodník v meste (úroveň obchodu 1–40), inak sa nedá kúpiť za pevnú cenu.
    function shopPrice(id) {
      let it = null;
      try { it = G.ItemManager.get(id); } catch { it = null; }
      const tl = Number(it?.traderlevel);
      return it && Number(it.price) > 0 && tl >= 1 && tl <= 40 ? Number(it.price) : null;
    }

    // Plán výroby qty kusov: medziprodukty z batoha sa použijú prednostne, suroviny sa zbierajú prácou
    // alebo kupujú u obchodníka, ak sa prácou nedajú nájsť.
    function craftPlan(id, qty, bag, store, level, avg = false) {
      if (!recipeOf(id)) return null;
      const demand = new Map();
      const add = (k, n) => demand.set(k, (demand.get(k) || 0) + n);
      const depth = new Map();
      const visit = (k, d) => {
        if (d > 30 || (depth.get(k) ?? -1) >= d) return;
        depth.set(k, d);
        for (const [c] of recipeOf(k)?.res || []) visit(c, d + 1);
      };
      visit(Number(id), 0);
      for (const [c, q] of recipeOf(id).res) add(c, q * qty);
      const inter = [];
      const order = [...depth.keys()].filter(k => depth.get(k) > 0 && recipeOf(k)).sort((a, b) => depth.get(a) - depth.get(b));
      for (const k of order) {
        const need = demand.get(k) || 0;
        if (!need) continue;
        const have = bag ? Math.max(0, Number(bag(k)) || 0) : 0;
        const craft = need - Math.min(have, need);
        inter.push({ id: k, need, have, craft });
        for (const [c, q] of recipeOf(k).res) add(c, q * craft);
      }
      const raws = [];
      let hours = 0; let buy = 0; let unavailable = 0;
      for (const [k, need] of demand) {
        if (recipeOf(k) || need <= 0) continue;
        const have = bag ? Math.max(0, Number(bag(k)) || 0) : 0;
        const missing = Math.max(0, need - have);
        const job = bestJob(k, store, level);
        let h = null; let cost = null; let price = null;
        if (job && job.rate > 0) { h = hoursFor(missing, job.rate, avg); hours += h; }
        else {
          price = shopPrice(k);
          if (price !== null) { cost = price * missing; buy += cost; }
          else if (missing > 0) unavailable++;
        }
        raws.push({ id: k, need, have, missing, job, hours: h, cost, price });
      }
      return { qty, raws, inter, hours, energy: hours * ENERGY_PER_HOUR, buy, unavailable };
    }

    // ---------- Zárobok z energie a motivácie (rovnako ako skript „oplatí sa kúpiť“) ----------
    const factor = p => (p <= 0 ? 0 : Math.min(1, Math.ceil(p / 25) / 4));
    function simulate(jobs, n) {
      const state = jobs.map(j => ({ j, p: j.p }));
      let total = 0;
      for (let i = 0; i < n; i++) {
        let best = -1; let pay = 0;
        for (let k = 0; k < state.length; k++) { const v = state[k].j.full * factor(state[k].p); if (v > pay) { pay = v; best = k; } }
        if (best < 0) break;
        total += Math.ceil(pay);
        state[best].p -= 1;
      }
      return total;
    }
    const topPay = jobs => Math.ceil(jobs.reduce((m, j) => Math.max(m, j.full), 0));

    // ---------- Katalóg posilňovačov ----------
    const EVRE = /(19|20)\d\d|event|easter|bunny|egg|xmas|christmas|holiday|santa|snow|winter|newyear|new_year|halloween|pumpkin|ghost|valentin|cupid|heart|love|independence|dod_|dead|oktoberfest|octoberfest|okt_|wof|friday|black|bday|birthday|carnival|fair|summer|spring|autumn|harvest|soccer|football|world_?cup|anniversar|thanksgiving|patrick|season/i;
    function catalog() {
      loadRecipes();
      let all = {};
      try { all = G.ItemManager.getAll() || {}; } catch { all = {}; }
      const out = [];
      for (const it of Object.values(all)) {
        if (!it || !it.name || it.type === 'recipe' || !Array.isArray(it.usebonus) || !it.usebonus.length) continue;
        if (Number(it.price) === 123456) continue; // testovacie predmety
        const fx = effectsOf(it);
        if (!fx.eff.length) continue;
        const id = Number(it.item_id);
        const recipe = recipeOf(id);
        const shop = shopPrice(id);
        const src = recipe ? 'craft' : shop !== null ? 'shop' : (EVRE.test(it.short || '') || EVRE.test(it.set || '')) ? 'event' : 'special';
        out.push({ id, it, name: String(it.name).trim(), ...fx, cdStatic: staticCooldown(it, fx), recipe, shop, sell: Number(it.sell_price) || 0, src, level: Number(it.level) || 0, auction: !!it.auctionable });
      }
      return out;
    }

    return { TYPES, typeInfo, isInstant, parseEntry, parseHours, effectsOf, staticCooldown, loadRecipes, recipeOf, jobsFor, rateFor, bestJob, hoursFor, shopPrice, craftPlan, factor, simulate, topPay, catalog, norm, otherLabels, skills };
  }

  if (typeof unsafeWindow === 'undefined') {
    globalThis.TWPBTest = { createModel, ENERGY_PER_HOUR, TIER_GAIN };
    return;
  }

  // =====================================================================
  // Hra
  // =====================================================================
  const game = unsafeWindow;
  const world = location.hostname.split('.')[0];
  const MARK = '__twPosilnovace';
  const M = createModel(game);
  const expose = fn => (typeof exportFunction === 'function' ? exportFunction(fn, game) : fn);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n, d = 0) => Number(n).toLocaleString('sk-SK', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\s/g, ' ');
  const fmtA = n => (Math.abs(n) >= 100 || Number.isInteger(n) ? fmt(n) : fmt(n, Math.abs(n) >= 10 ? 1 : 2));
  const money = n => fmt(Math.round(n)) + ' $';
  const fmtH = h => (h >= 1 ? (Number.isInteger(h) ? fmt(h) : fmt(h, 1)) + ' h' : fmt(Math.round(h * 60)) + ' min');

  const charKey = () => { const c = game.Character; const id = c?.playerId ?? c?.name; return id == null ? null : `${world}:${id}`; };
  const storeKey = () => `jobs:${charKey()}`;
  const loadStore = () => (charKey() ? GM_getValue(storeKey(), null) : null);
  const level = () => Number(game.Character?.level) || 1;
  const maxEnergy = () => Number(game.Character?.maxEnergy) || 100;
  const maxHP = () => Number(game.Character?.maxHealth) || 100;
  // Batoh čítame iba z údajov, ktoré už hra má načítané (žiadna požiadavka), ako remeselná kalkulačka.
  const bagReader = () => { const b = game.Bag; return b?.loaded && typeof b.getItemCount === 'function' ? id => Number(b.getItemCount(id)) || 0 : null; };
  const profName = id => ({ 1: 'Poľný kuchár', 2: 'Mastičkár', 3: 'Kováč', 4: 'Sedlár' })[id] || '—';
  const itemName = id => { try { return game.ItemManager.get(id)?.name || String(id); } catch { return String(id); } };
  const itemImg = id => { try { return game.ItemManager.get(id)?.image || ''; } catch { return ''; } };

  // ---------- Údaje o prácach: zárobok za 15 s a nálezka za 1 h ----------
  const toPercent = m => Math.max(0, Math.min(100, Math.round(Number(m) * 100)));
  function paysFromRaw(rawJobs) {
    const out = [];
    for (const [key, job] of Object.entries(rawJobs || {})) {
      const id = Number(key);
      const ds = Array.isArray(job?.durations) ? job.durations : [];
      const d = ds.find(x => Number(x?.duration) === 15) || ds.find(x => Number(x?.cost) === 1) || ds[0];
      if (!d) continue;
      const pay = (Number(d.money) || 0) + (Number(d.featured_money) || 0);
      const p = toPercent(job.motivation);
      let malus; try { malus = game.JobList?.getJobById?.(id)?.malus; } catch { /* bez malusu */ }
      const pts = Number(job.jobSkillPoints); const ml = Number(malus);
      if (Number.isFinite(pts) && Number.isFinite(ml) && pts < ml + 1) continue;
      if (!(pay > 0) || !M.factor(p)) continue;
      out.push({ id, full: pay / M.factor(p), p });
    }
    return out;
  }
  function paysFromModels() {
    const out = [];
    for (const m of Array.isArray(game.JobsModel?.Jobs) ? game.JobsModel.Jobs : []) {
      const id = Number(m?.id ?? m?.jobObj?.id); const pay = Number(m?.basis?.short?.money); const p = toPercent(m?.jobmotivation);
      if (id && pay > 0 && M.factor(p)) out.push({ id, full: pay / M.factor(p), p });
    }
    return out;
  }
  function ratesFromRaw(rawJobs) {
    const rates = {};
    const JL = game.JobList; const Model = game.west?.job?.Model;
    if (!JL?.getJobById || !Model) return rates;
    for (const [key, live] of Object.entries(rawJobs || {})) {
      const id = Number(key);
      let model;
      try { const job = JL.getJobById(id); if (!job) continue; model = new Model(job); model.mergeJobObject(live); } catch { continue; }
      const d = model?.basis?.long;
      for (const y of d?.yields || []) {
        const rate = Number(y.prop) + Number(y.probBonus || 0);
        if (!Number.isFinite(rate)) continue;
        let access = 'L';
        if (model.isVisible && d.energy) access = level() >= Number(model.jobObj?.level || 0) ? 'V' : 'A';
        rates[`${id}|${Number(y.itemid)}`] = [rate, access];
      }
    }
    return rates;
  }
  // Zber produktov z oblečenia, ktoré máš práve na sebe (kalkulačka hry, vrátane set bonusov), v %.
  function wornDrop() {
    try {
      const W = game.Wear?.wear; const BX = game.west?.item?.BonusExtractor;
      if (!W || !BX) return null;
      const ch = { level: level() }; let drop = 0; const cnt = {};
      const add = x => { if (x && x.key === 'drop') drop += Number(x.value) || 0; };
      for (const sl of Object.keys(W)) {
        const it = W[sl]?.obj; if (!it) continue;
        const bx = new BX(ch, it.item_level || 0);
        for (const e of it.bonus?.item || []) add(bx.getExportValue(e));
        if (it.set) cnt[it.set] = (cnt[it.set] || 0) + 1;
      }
      const bx0 = new BX(ch, 0);
      for (const k in cnt) for (const e of game.west.storage?.ItemSetManager?.get?.(k)?.getMergedStages?.(cnt[k]) || []) add(bx0.getExportValue(e));
      return Math.round(drop * 1000) / 10;
    } catch { return null; }
  }

  // Zárobky (15 s) sa obnovia vždy. Nálezka (1 h) závisí od oblečenia, preto:
  // - „Zmerať nálezku“ ju uloží z toho, čo máš na sebe, a uzamkne (meraj v zberateľskom sete);
  // - pri bežnom otvorení okna Práce sa uzamknutá nálezka prepíše iba oblečením s vyšším zberom produktov
  //   a doplnia sa len práce, ktoré v nej ešte nie sú (napr. nové po leveli).
  function capture(rawJobs, measure = false) {
    if (!charKey() || !rawJobs) return null;
    const pays = paysFromRaw(rawJobs);
    const fresh = ratesFromRaw(rawJobs);
    if (!pays.length && !Object.keys(fresh).length) return null;
    const old = loadStore() || {};
    const drop = wornDrop();
    let rates = { ...(old.rates || {}) };
    let meta = { locked: !!old.locked, ratesTs: old.ratesTs || null, ratesDrop: old.ratesDrop ?? null };
    let result = 'kept';
    const better = old.locked && drop !== null && old.ratesDrop !== null && old.ratesDrop !== undefined && drop > old.ratesDrop + 0.05;
    if (measure || better) {
      for (const [k, v] of Object.entries(fresh)) rates[k] = v;
      meta = { locked: true, ratesTs: Date.now(), ratesDrop: drop };
      result = measure ? 'measured' : 'better';
    } else if (old.locked) {
      for (const [k, v] of Object.entries(fresh)) if (!rates[k]) rates[k] = v;
    } else {
      // ešte nezmeraná: drží sa najvyššia šanca, akú kedy videl (ako remeselná kalkulačka)
      for (const [k, [rate, access]] of Object.entries(fresh)) {
        const prev = rates[k];
        rates[k] = access !== 'L' && prev && prev[0] > rate ? [prev[0], access] : [rate, access];
      }
      meta.ratesTs = Date.now(); meta.ratesDrop = Math.max(drop ?? 0, old.ratesDrop ?? 0); result = 'max';
    }
    if (!Object.keys(fresh).length) rates = old.rates || {};
    GM_setValue(storeKey(), { ...old, ts: Date.now(), level: level(), pays: pays.length ? pays : (old.pays || []), rates, ...meta });
    if (isOpen()) render();
    return result;
  }
  function jobsData() {
    const s = loadStore();
    if (s?.pays?.length) return s;
    const live = paysFromModels();
    return live.length ? { ...(s || {}), pays: live, ts: s?.ts || null } : s;
  }

  // ---------- Cooldown predmetov ----------
  // Poradie: ručne nastavený > zistený pri použití v hre > z údajov predmetu. Ukladá sa v sekundách podľa item_id.
  const serverNow = () => { try { return new game.ServerDate().getTime(); } catch { return Date.now(); } };
  const cdManual = () => GM_getValue('cdmanual', {});
  // v1.3: nový kľúč – staršie zistené hodnoty mohli patriť inému predmetu (pri použití jedného sa menil cooldown viacerých)
  const cdLearned = () => GM_getValue('cdlearn2', {});
  function cooldownOf(r) {
    const man = cdManual()[r.id];
    if (man !== undefined && man !== null) return man > 0 ? { h: man / 3600, src: 'manual' } : { h: 0, none: true, src: 'manual' };
    const learned = cdLearned()[r.id];
    if (learned > 0) return { h: learned / 3600, src: 'learned' };
    const s = r.cdStatic || {};
    if (s.hours) return { h: s.hours, src: 'game' };
    // Predvolený spoločný cooldown pre všetky posilňovače (nastaviteľný v okne, 0 = vypnutý).
    if (st.cdDef > 0) return { h: st.cdDef / 60, src: 'default' };
    if (s.has === true) return { h: null, unknown: true, src: 'game' };
    if (s.has === false) return { h: 0, none: true, src: 'game' };
    return { h: 0, none: true, src: 'assumed' };
  }
  // Zostávajúci cooldown práve teraz (Bag.itemCooldown: koniec v sekundách serverového času).
  function cooldownLeft(id) {
    try { const end = Number(game.Bag?.itemCooldown?.[id]) || 0; const left = end * 1000 - serverNow(); return left > 0 ? left / 3600000 : 0; } catch { return 0; }
  }
  // Zistenie dĺžky: po použití predmetu hra nastaví koniec cooldownu = teraz + celá dĺžka.
  let cdSnap = null; let lastUse = 0; let lastUseId = null;
  const baseId = id => { const n = Number(id); return n >= 1000 ? Math.floor(n / 1000) * 1000 : n; };
  function markUse(id) { lastUse = Date.now(); const n = Number(id); lastUseId = Number.isFinite(n) && n > 0 ? baseId(n) : null; }
  // Cooldown je spoločný: po použití predmetu hra posunie koniec cooldownu všetkým predmetom na teraz + dĺžka
  // použitého predmetu. Dĺžka sa preto uloží iba k predmetu, ktorý si použil (ak ho už v batohu nemáš, z iných kusov).
  function scanCooldowns() {
    const map = game.Bag?.itemCooldown;
    if (!map) return;
    const now = serverNow(); const snap = {}; let best = 0;
    const fresh = cdSnap && lastUseId !== null && Date.now() - lastUse < 20000;
    for (const [id, end] of Object.entries(map)) {
      const e = Number(end) || 0; snap[id] = e;
      if (fresh && e > (cdSnap[id] || 0) + 30) best = Math.max(best, e * 1000 - now);
    }
    cdSnap = snap;
    if (best > 30000) {
      const learned = cdLearned(); learned[lastUseId] = Math.round(best / 60000) * 60; lastUseId = null;
      GM_setValue('cdlearn2', learned); if (isOpen()) render();
    }
  }
  function watchCooldowns() {
    scanCooldowns(); // prvý stav sa iba zapamätá (bežiace cooldowny nemajú celú dĺžku)
    try {
      const IU = game.ItemUse; const orig = IU?.use;
      if (typeof orig === 'function' && !orig[MARK]) {
        const w = expose(function (itemId, ...a) { markUse(itemId); setTimeout(scanCooldowns, 1500); setTimeout(scanCooldowns, 4000); return orig.call(this, itemId, ...a); });
        w[MARK] = true; IU.use = w;
      }
    } catch { /* nič */ }
    try {
      game.EventHandler?.listen?.('item_used', expose((id) => { if (Number(id) > 0) markUse(id); else lastUse = Date.now(); setTimeout(scanCooldowns, 400); }));
      game.EventHandler?.listen?.(['cooldown_changed', 'inventory_changed'], expose(() => { setTimeout(scanCooldowns, 400); }));
    } catch { /* bez udalostí */ }
    setInterval(scanCooldowns, 15000);
  }
  function setCooldownManually(r) {
    const cur = cooldownOf(r);
    const txt = window.prompt(`Cooldown pre „${r.name}“ v minútach (0 = bez cooldownu, prázdne = zrušiť ručné nastavenie).\nTeraz: ${cur.unknown ? 'neznámy' : cur.none ? 'bez cooldownu' : fmtH(cur.h)}`, cur.h ? String(Math.round(cur.h * 60)) : '');
    if (txt === null) return;
    const m = cdManual();
    if (txt.trim() === '') delete m[r.id];
    else { const v = Number(txt.replace(',', '.')); if (!Number.isFinite(v) || v < 0) return; m[r.id] = Math.round(v * 60); }
    GM_setValue('cdmanual', m); render();
  }

  // Keď hra (alebo iný skript) načíta okno Práce, údaje sa uložia. Žiadna vlastná požiadavka.
  function wrapAjax(name) {
    const A = game.Ajax; const original = A?.[name];
    if (typeof original !== 'function' || original[MARK]) return;
    const wrapped = function (win, mode, params, callback, ...rest) {
      if (win === 'itemuse' && params && params.item_id) { try { markUse(params.item_id); setTimeout(scanCooldowns, 1500); setTimeout(scanCooldowns, 4000); } catch { /* nič */ } }
      if (win === 'work' && mode === 'index' && typeof callback === 'function') {
        const inner = callback;
        callback = expose(function (json, ...args) {
          try { if (!refreshing && json && !json.error && json.jobs) capture(json.jobs); } catch (e) { console.warn('[TW posilňovače]', e); }
          return inner.call(this, json, ...args);
        });
      }
      return original.call(this, win, mode, params, callback, ...rest);
    };
    const exposed = expose(wrapped); exposed[MARK] = true; A[name] = exposed;
  }

  let refreshing = false; let cooldown = 0;
  async function refreshJobs(measure = false) {
    if (refreshing || Date.now() < cooldown) return;
    const { Ajax, JobsWindow } = game;
    if (!Ajax?.remoteCallMode || !charKey()) { setMsg('Počkaj, kým sa načíta herný svet.', true); return; }
    refreshing = true; setMsg('Načítavam okno Práce…');
    try {
      const work = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), 15000);
        try {
          const call = Ajax.remoteCallMode('work', 'index', {}, expose(r => { clearTimeout(timer); r && !r.error ? resolve(r) : reject(new Error('no data')); }), JobsWindow);
          call?.fail?.(() => { clearTimeout(timer); reject(new Error('fail')); });
        } catch (e) { clearTimeout(timer); reject(e); }
      });
      const res = capture(work.jobs, measure);
      const d = wornDrop();
      setMsg(measure ? `Nálezka je zmeraná a uzamknutá (zber produktov z oblečenia ${d === null ? '?' : '+' + fmt(d, 1) + ' %'}). Zárobky z prác sú obnovené.`
        : res === 'better' ? 'Máš na sebe lepší zberateľský set: nálezka je prepísaná. Zárobky z prác sú obnovené.'
          : 'Zárobky z prác sú obnovené. Nálezka ostala uložená.');
    } catch (e) {
      console.warn('[TW posilňovače] obnovenie', e);
      setMsg('Obnovenie zlyhalo, ostávajú posledné uložené údaje.', true);
    } finally {
      refreshing = false; cooldown = Date.now() + 5000; render();
    }
  }

  // =====================================================================
  // Výpočet riadkov pre zvolený účinok
  // =====================================================================
  let CAT = null;
  const moneyCache = new Map();
  function energyMoney(pts, data) {
    if (!data?.pays?.length || !(pts > 0)) return null;
    const k = `${data.ts}|${data.pays.length}|${pts}`;
    if (!moneyCache.has(k)) moneyCache.set(k, M.simulate(data.pays, pts));
    return moneyCache.get(k);
  }
  const motivationMoney = (pct, data) => (data?.pays?.length && pct > 0 ? Math.round(pct * M.topPay(data.pays) * TIER_GAIN) : null);

  // „Pre mňa“: okamžité účinky prepočítané na tvoju postavu, dočasné × trvanie (alebo počet použití).
  function forMe(row, e, t) {
    if (t === 'energy') { const v = e.pct ? Math.min(maxEnergy(), Math.round(e.value / 100 * maxEnergy())) : e.value; return { v, unit: 'energie', short: 'energiu' }; }
    if (t === 'health') { const v = e.pct ? Math.min(maxHP(), Math.round(e.value / 100 * maxHP())) : e.value; return { v, unit: 'HP', short: 'HP' }; }
    if (M.isInstant(t)) return { v: e.value, unit: e.pct ? '%' : '', short: e.pct ? '1 %' : 'bod' };
    const u = e.pct ? '%' : 'b.';
    if (row.hours) return { v: e.value * row.hours, unit: u + '·h', short: '1 ' + u + '·h', per: 'trvanie' };
    if (row.uses) return { v: e.value * row.uses, unit: u + ' × použitie', short: '1 ' + u + '×p.', per: 'použitia' };
    return { v: e.value, unit: e.pct ? '%' : '', short: e.pct ? '1 %' : 'bod' };
  }
  // Zárobok, ktorý predmet prinesie na 15 s prácach (energia + pracovná motivácia), bez ohľadu na zvolený účinok.
  function moneyValue(row, data) {
    let total = 0; let any = false;
    const en = row.eff.find(x => x.type === 'energy');
    if (en) { const pts = en.pct ? Math.min(maxEnergy(), Math.round(en.value / 100 * maxEnergy())) : en.value; const m = energyMoney(pts, data); if (m !== null) { total += m; any = true; } }
    const mo = row.eff.find(x => x.type === 'work_motivation');
    if (mo) { const m = motivationMoney(mo.value, data); if (m !== null) { total += m; any = true; } }
    return any ? total : null;
  }

  // Opakované používanie toho istého predmetu: energiu míňaš rýchlosťou burn (energie za hodinu práce).
  // spend = za ako dlho energiu z 1 kusu vyminieš, idle = koľko potom čakáš na koniec cooldownu (nemôžeš pracovať),
  // perHour = energia za hodinu reálneho času, util = podiel času, keď pracuješ.
  function energyCycle(pts, cd, burn) {
    if (!(pts > 0) || !(burn > 0)) return null;
    const spend = pts / burn;
    if (cd.unknown || (!cd.none && !(cd.h > 0))) return { spend, idle: null, cycle: null, perHour: null, util: null };
    const c = cd.none ? 0 : cd.h;
    const cycle = Math.max(c, spend);
    const idle = Math.max(0, c - spend);
    return { spend, idle: idle < 1 / 3600 ? 0 : idle, cycle, perHour: pts / cycle, util: spend / cycle };
  }

  function rowsFor(t, opts) {
    const data = jobsData(); const bag = bagReader(); const L = level();
    const rows = [];
    for (const r of CAT) {
      const e = r.eff.find(x => x.type === t);
      if (!e) continue;
      const owned = bag ? bag(r.id) : null;
      const tags = new Set([r.src]); if (owned > 0) tags.add('inv'); if (r.recipe && r.shop !== null) tags.add('shop');
      if (![...tags].some(x => opts.src[x])) continue;
      if (opts.prof === 'mine' && (!r.recipe || r.recipe.prof !== Number(game.Character?.professionId))) continue;
      if (opts.q && !M.norm(r.name).includes(M.norm(opts.q))) continue;
      const cd = cooldownOf(r);
      const m = forMe(r, e, t);
      // Nonstop: koľko účinku za hodinu, keď ho použiješ vždy, keď to cooldown dovolí (bez cooldownu bez obmedzenia).
      const nonstop = cd.none ? Infinity : cd.h > 0 ? m.v / cd.h : null;
      // Energia: cooldown vadí, iba ak energiu z jedného kusu vyminieš skôr, než skončí. Cyklus = max(cooldown, čas na minutie).
      const cyc = t === 'energy' ? energyCycle(m.v, cd, opts.burn) : null;
      if (opts.nonstop && (t === 'energy' ? !(cyc && cyc.idle === 0) : !cd.none)) continue;
      const plan = r.recipe ? M.craftPlan(r.id, opts.batch, opts.useBag ? bag : null, data, L, opts.avg) : null;
      const per = plan ? { hours: plan.hours / plan.qty, energy: plan.energy / plan.qty, buy: plan.buy / plan.qty } : null;
      const val = moneyValue(r, data);
      rows.push({
        ...r, e, m, owned, tags, plan, per, val, cd, nonstop, cyc, cdLeft: cooldownLeft(r.id),
        moneyNonstop: cyc && cyc.cycle > 0 && val !== null ? val / cyc.cycle : null,
        unitPrice: r.shop !== null && m.v > 0 ? r.shop / m.v : null,
        net: t === 'energy' && per && !plan.unavailable ? m.v - per.energy : null,
        roi: t === 'energy' && per && per.energy > 0 && !plan.unavailable ? m.v / per.energy : null,
        perHour: per && per.hours > 0 && !plan.unavailable ? m.v / per.hours : null,
        moneyPerHour: per && per.hours > 0 && val !== null && !plan.unavailable ? (val - per.buy) / per.hours : null,
        others: r.eff.filter(x => x !== e)
      });
    }
    return rows;
  }

  // =====================================================================
  // Rozhranie
  // =====================================================================
  const SRC = { inv: '🎒 mám', craft: '⚒ remeslo', shop: '🏪 obchod', event: '🎉 event', special: '🏆 ostatné' };
  const SRC_T = { inv: 'Máš v batohu', craft: 'Dá sa vyrobiť remeslom', shop: 'Predáva obchodník v meste (úroveň obchodu 1–40)', event: 'Z eventov (Vianoce, Veľká noc, Oktoberfest, Day of the Dead…)', special: 'Úlohy, súťaže, prémia, staré akcie a ostatné' };
  const TAG = { inv: '🎒', craft: '⚒', shop: '🏪', event: '🎉', special: '🏆' };
  const saved = GM_getValue('state', {});
  const st = {
    attr: saved.attr || 'energy', q: '', batch: saved.batch || 10, useBag: !!saved.useBag, prof: saved.prof || 'all', nonstop: !!saved.nonstop, cdDef: saved.cdDef ?? 9, avg: !!saved.avg, burn: saved.burn || 240,
    src: { inv: true, craft: true, shop: true, event: true, special: true, ...(saved.src || {}) },
    sort: saved.sort || { k: 'me', dir: -1 }, open: new Set()
  };
  const save = () => GM_setValue('state', { attr: st.attr, batch: st.batch, useBag: st.useBag, prof: st.prof, nonstop: st.nonstop, cdDef: st.cdDef, avg: st.avg, burn: st.burn, src: st.src, sort: st.sort });

  const CDN = () => String(game.Game?.cdnURL || 'https://westcz.innogamescdn.com').replace(/\/$/, '');
  function installCss() {
    if (document.getElementById('twpb-css')) return;
    const img = p => `url("${CDN()}/images/tw2gui/${p}")`;
    const s = document.createElement('style'); s.id = 'twpb-css';
    s.textContent = `
#twpb [hidden]{display:none !important}
#twpb{font:12px Arial,Verdana,sans-serif;color:#2b1d0e;line-height:1.3;text-align:left}
#twpb.in-win{height:100%;overflow:auto;box-sizing:border-box;padding:12px 12px 8px;background:#e6d2a4 ${img('window/window2_bg.jpg?6')} 0 0/100% 100% no-repeat}
#twpb.floating{position:fixed;z-index:100000;top:20px;left:50%;transform:translateX(-50%);width:1400px;max-width:98vw;max-height:94vh;overflow:auto;box-sizing:border-box;padding:12px;background:#ecdcb4;border:3px solid #5c3a1a;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
.twpb-win .tw2gui_window_inset{background-size:100% 100% !important;background-repeat:no-repeat !important}
.twpb-win .tw2gui_inner_window_bg2{display:none !important}
#twpb::-webkit-scrollbar{width:11px;height:11px}#twpb::-webkit-scrollbar-track{background:rgba(90,60,20,.15);border-radius:6px}
#twpb::-webkit-scrollbar-thumb{background:#8b6b3f;border-radius:6px;border:2px solid #e8d6aa}
#twpb .pnl{position:relative;margin:0 0 10px;padding:10px 14px;background:#ead9b0 ${img('groupframe/groupframe_bg.jpg?12')};border:1px solid #a8885a;border-radius:5px;box-shadow:inset 0 0 8px rgba(90,60,20,.3),0 0 0 1px rgba(60,35,10,.25)}
#twpb .tb{display:flex;align-items:center;gap:8px 16px;flex-wrap:wrap}
#twpb .tb+.tb{margin-top:8px}
#twpb .tb label{display:inline-flex;align-items:center;gap:6px;font-weight:bold;color:#5b3a12}
#twpb .tb .grow{flex:1}
#twpb .srcf{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 12px}
#twpb .srcf label{font-weight:normal;color:#3b2a14;gap:4px;cursor:pointer}
#twpb input[type=checkbox]{margin:0;accent-color:#7a5226}
#twpb select,#twpb input[type=text],#twpb input[type=number]{height:24px;box-sizing:border-box;padding:0 6px;border:1px solid #8b6b3f;border-radius:3px;background:#f7efd9;color:#3b2a14;font:12px Arial,sans-serif;box-shadow:inset 0 1px 2px rgba(0,0,0,.18)}
#twpb input[type=number]{width:60px;text-align:right}
#twpb select#twpb-attr{min-width:280px;font-weight:bold}
#twpb optgroup{font-weight:bold;color:#5b3a12;background:#ead9ae}#twpb option{font-weight:normal;color:#2b1d0e;background:#f7efd9}
#twpb button.tw2gui_button{border:0;background:none;padding:0;font:inherit;display:inline-block;vertical-align:middle;cursor:pointer}
#twpb button.tw2gui_button .textart_title{white-space:nowrap}
#twpb button.btn:not(.tw2gui_button){background:#7a5226;color:#fff;border:1px solid #4a2f12;border-radius:3px;height:24px;padding:0 10px;cursor:pointer;font:bold 12px Arial,sans-serif}
#twpb .stat{display:flex;flex-wrap:wrap;gap:4px 22px;color:#3b2a14}
#twpb .stat b{color:#5b3a12}
#twpb .msg{margin-top:6px;color:#2b4a1a;font-size:11px}#twpb .msg.err{color:#8b0000;font-weight:bold}#twpb .msg:empty{display:none}
#twpb h3{margin:0 0 8px;padding:0 0 5px;font:bold 15px Georgia,'Times New Roman',serif;color:#3b2a14;border-bottom:1px solid rgba(110,80,40,.35);display:flex;align-items:baseline;gap:8px}
#twpb h3 small{font:normal 11px Arial,sans-serif;color:#6b5a40}
#twpb .best{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
#twpb .best>div{padding:6px 8px;border:1px solid rgba(110,80,40,.35);border-radius:4px;background:rgba(255,248,225,.35)}
#twpb .best .k{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#6b5a40}
#twpb .best .v{display:flex;align-items:center;gap:6px;font-weight:bold;color:#3b2a14;margin-top:2px}
#twpb .best .s{display:block;color:#5b3a12;font-size:11px;margin-top:2px}
#twpb .tw-wrap{overflow-x:auto}
#twpb table.tw{width:100%;border-collapse:collapse;font-size:12px}
#twpb table.tw th{background:${img('table/table_thead.jpg?3')} 50% 100%/100% 100% no-repeat;height:30px;padding:0 6px;font-weight:bold;color:#000;text-align:center;white-space:nowrap;cursor:pointer;user-select:none}
#twpb table.tw th.l,#twpb table.tw td.l{text-align:left}
#twpb table.tw th[data-dir="-1"]::after{content:' ▼';font-size:9px}#twpb table.tw th[data-dir="1"]::after{content:' ▲';font-size:9px}
#twpb table.tw tbody tr.r{background:${img('table/table_row.png')} 50% 100%/100% 100% no-repeat}
#twpb table.tw tbody tr.r:hover td{background:rgba(255,226,150,.28)}
#twpb table.tw td{height:34px;padding:2px 6px;box-sizing:border-box;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;white-space:nowrap}
#twpb td.nm{min-width:220px}
#twpb .nmw{display:flex;align-items:center;gap:6px;cursor:pointer}
#twpb .nmw .tg{font-size:11px;letter-spacing:1px}
#twpb .nmw .arr{color:#5b3a12;width:10px;flex:none}
#twpb .ic{width:30px;height:30px;flex:none;background:#f7efd9;border:1px solid #a8885a;border-radius:4px;box-sizing:border-box;padding:1px}
#twpb .ic.sm{width:22px;height:22px}
#twpb td.more{white-space:normal;text-align:left;font-size:11px;color:#4a3820;min-width:160px;max-width:280px;line-height:13px}
#twpb .warn{color:#8b0000;font-size:10px;font-weight:bold}
#twpb .good{color:#2f6b1f;font-weight:bold}#twpb .bad{color:#8b0000;font-weight:bold}#twpb .mut{color:#8a7a60}
#twpb tr.det>td{background:rgba(255,248,225,.55);text-align:left;white-space:normal;padding:6px 10px 10px 46px}
#twpb tr.det table{border-collapse:collapse;font-size:11px;margin:4px 0}
#twpb tr.det th{background:rgba(110,80,40,.18);padding:2px 8px;text-align:left;cursor:default}
#twpb tr.det td{height:auto;padding:2px 8px;text-align:left;border-bottom:1px solid rgba(110,80,40,.15)}
#twpb tr.det td.n{text-align:right}
#twpb .note{margin:8px 2px 0;color:#6b5a40;font-size:11px;line-height:1.45}
#twpb .empty{padding:14px;text-align:center;color:#6b5a40}
.twpb-launch{float:left;width:50px}
.twpb-launch #twpb-btn img{display:block}
.twpb-launch #twpb-btn:hover img{filter:brightness(1.15) drop-shadow(0 0 3px rgba(255,220,140,.8))}
#twpb-btn.fixed{position:fixed;z-index:99999;right:8px;bottom:180px;background:#5c3a1a;color:#fff;border:2px solid #e2c48c;border-radius:8px;padding:6px 9px;cursor:pointer;font:bold 12px Arial;box-shadow:0 2px 8px rgba(0,0,0,.5)}`;
    document.head.appendChild(s);
  }
  const skinButtons = root => root.querySelectorAll('button.btn:not(.tw2gui_button)').forEach(b => {
    const label = b.textContent; b.classList.add('tw2gui_button');
    b.innerHTML = '<div class="tw2gui_button_right_cap"></div><div class="tw2gui_button_left_cap"></div><div class="tw2gui_button_middle_bg"></div><div class="textart_title"></div>';
    b.querySelector('.textart_title').textContent = label;
  });
  const bindPops = root => root.querySelectorAll('img[data-iid]').forEach(img => {
    if (img._twpb) return; img._twpb = 1;
    let it = null; try { it = game.ItemManager.get(+img.dataset.iid); } catch { /* nič */ }
    if (!it) return;
    try { new game.ItemPopup(it, {}).bindTo(game.$(img)); } catch { img.title = it.name; }
  });

  let gwin = null; let W = null;
  const q = id => document.getElementById('twpb-' + id);
  const isOpen = () => !!document.getElementById('twpb');
  function setMsg(text, err) { const m = q('msg'); if (m) { m.textContent = text; m.classList.toggle('err', !!err); } }
  function closeWin() {
    if (gwin) { const g = gwin; gwin = null; try { (game.wman.getById?.('twpb') || g).destroy(); } catch { /* zatvorené */ } }
    document.getElementById('twpb')?.remove(); W = null;
  }

  function attrOptions() {
    const count = new Map();
    for (const r of CAT) for (const e of r.eff) count.set(e.type, (count.get(e.type) || 0) + 1);
    const groups = new Map();
    for (const [t, n] of count) {
      const info = M.typeInfo(t);
      if (info.group === 'Ostatné' && n < 2) continue; // jednorazové zvláštne texty nemajú s čím porovnať
      if (!groups.has(info.group)) groups.set(info.group, []);
      groups.get(info.group).push([t, info.name, n]);
    }
    const order = ['Okamžité', 'Dočasné bonusy', 'Schopnosti a vlastnosti', 'Boj', 'Ostatné'];
    const known = Object.keys(M.TYPES);
    let h = '';
    for (const g of order) {
      const list = groups.get(g); if (!list) continue;
      list.sort((a, b) => (known.indexOf(a[0]) + 1 || 999) - (known.indexOf(b[0]) + 1 || 999) || a[1].localeCompare(b[1], 'sk'));
      h += `<optgroup label="${esc(g)}">` + list.map(([t, name, n]) => `<option value="${esc(t)}" ${t === st.attr ? 'selected' : ''}>${esc(name)} (${n})</option>`).join('') + '</optgroup>';
    }
    return h;
  }

  function open() {
    closeWin(); installCss();
    CAT = M.catalog(); moneyCache.clear();
    if (!CAT.some(r => r.eff.some(e => e.type === st.attr))) st.attr = CAT.some(r => r.eff.some(e => e.type === 'energy')) ? 'energy' : (CAT[0]?.eff[0]?.type || 'energy');
    const w = document.createElement('div'); w.id = 'twpb'; W = w;
    w.innerHTML = `
<div class="pnl">
  <div class="tb">
    <label>Účinok <select id="twpb-attr">${attrOptions()}</select></label>
    <label>Hľadať <input type="text" id="twpb-q" placeholder="názov posilňovača…"></label>
    <label title="Energia: skryje predmety, pri ktorých energiu vyminieš skôr, než skončí cooldown (musel by si čakať). Ostatné účinky: skryje všetko s cooldownom."><input type="checkbox" id="twpb-nonstop" ${st.nonstop ? 'checked' : ''}> len nonstop (bez čakania na cooldown)</label>
    <label title="Cooldown, ktorý platí pre všetky posilňovače, kým pri predmete nie je zistená (👁), zadaná (✋) alebo z hry (📦) iná dĺžka. 0 = nepoužiť.">Spoločný cooldown <input type="number" id="twpb-cddef" min="0" max="1440" step="1" value="${st.cdDef}"> min</label>
    <label id="twpb-burnw" title="Ako rýchlo míňaš energiu, keď pracuješ bez prestávky. 15 s práce = 1 energia, teda 240 za hodinu; 1 h práce = 12 za hodinu.">Míňam energiu <select id="twpb-burnsel"><option value="240">15 s práce – 240 / h</option><option value="12">1 h práce – 12 / h</option><option value="c">vlastné…</option></select><input type="number" id="twpb-burn" min="1" max="2000" value="${st.burn}" title="energie za hodinu"> / h</label>
    <span class="srcf"><b style="color:#5b3a12">Zobraziť:</b>${Object.entries(SRC).map(([k, n]) => `<label title="${esc(SRC_T[k])}"><input type="checkbox" data-src="${k}" ${st.src[k] ? 'checked' : ''}> ${n}</label>`).join('')}</span>
  </div>
  <div class="tb">
    <label title="Výrobky remesiel: všetky alebo len tie, ktoré vyrába tvoje remeslo">Remeslo <select id="twpb-prof"><option value="all" ${st.prof === 'all' ? 'selected' : ''}>všetky (aj kúpené a eventové)</option><option value="mine" ${st.prof === 'mine' ? 'selected' : ''}>len výrobky môjho remesla</option></select></label>
    <label title="Zber sa počíta pre toľko kusov naraz a delí sa na 1 kus. Pri malej dávke sa isté kusy zaokrúhľujú nahor, preto je 1 ks drahší.">Dávka na výrobu <input type="number" id="twpb-batch" min="1" max="1000" value="${st.batch}"> ks</label>
    <label title="Vypnuté (ako remeselná kalkulačka): pri šanci nad 100 % sa rátajú iba isté kusy, napr. 187 % = 1 ks za hodinu. Zapnuté: priemer, 187 % = 1,87 ks za hodinu."><input type="checkbox" id="twpb-avg" ${st.avg ? 'checked' : ''}> priemer namiesto istých kusov</label>
    <label title="Suroviny a medziprodukty, ktoré už máš v batohu, sa nezbierajú"><input type="checkbox" id="twpb-bag" ${st.useBag ? 'checked' : ''}> odpočítať suroviny z môjho batoha</label>
    <span class="grow"></span>
    <button class="btn" id="twpb-refresh" title="Jedna požiadavka (okno Práce): zárobky za 15 s práce. Uloženú nálezku nezmení (iba ak máš na sebe set s vyšším zberom produktov).">↻ Obnoviť zárobky</button>
    <button class="btn" id="twpb-measure" title="Najprv si obleč zberateľský set (najvyšší zber produktov). Jedna požiadavka: nálezka pri hodinových prácach sa uloží z toho, čo máš na sebe, a ostane, aj keď sa prezlečieš.">📏 Zmerať nálezku</button>
  </div>
  <div class="stat" id="twpb-stat" style="margin-top:8px"></div>
  <div class="msg" id="twpb-msg"></div>
</div>
<div class="pnl" id="twpb-bestp"><h3 id="twpb-bt">Najlepšie</h3><div class="best" id="twpb-best"></div></div>
<div class="pnl"><h3 id="twpb-tt">Porovnanie <small>klikni na stĺpec pre zoradenie, na názov pre suroviny a výpočet</small></h3><div class="tw-wrap" id="twpb-table"></div>
<div class="note" id="twpb-note"></div></div>`;
    const canWin = !!(game.wman?.open && game.west?.gui?.Window);
    if (canWin) {
      const vw = document.documentElement.clientWidth || innerWidth; const vh = document.documentElement.clientHeight || innerHeight;
      gwin = game.wman.open('twpb', 'Porovnanie posilňovačov', 'noreload twpb-win');
      try { gwin.setMiniTitle('Posilňovače'); } catch { /* staršia hra */ }
      gwin.setSize(Math.max(980, Math.min(1490, vw - 16)), Math.max(560, Math.min(940, vh - 70)));
      try { gwin.center(); } catch { /* nič */ }
      w.classList.add('in-win'); gwin.appendToContentPane(w);
      try { gwin.addEventListener(game.TWE ? game.TWE('WINDOW_DESTROY') : 'WINDOW_DESTROY', expose(() => { gwin = null; W = null; })); } catch { /* nič */ }
    } else { w.classList.add('floating'); document.body.appendChild(w); }
    for (const ev of ['keydown', 'keyup', 'keypress']) w.addEventListener(ev, e => e.stopPropagation());
    skinButtons(w);

    q('attr').onchange = e => { st.attr = e.target.value; st.open.clear(); save(); render(); };
    let tq; q('q').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { st.q = e.target.value; render(); }, 200); };
    w.querySelectorAll('[data-src]').forEach(cb => cb.onchange = () => { st.src[cb.dataset.src] = cb.checked; save(); render(); });
    q('prof').onchange = e => { st.prof = e.target.value; save(); render(); };
    q('batch').onchange = e => { st.batch = Math.max(1, Math.min(1000, Math.floor(+e.target.value) || 1)); e.target.value = st.batch; save(); render(); };
    q('bag').onchange = e => { st.useBag = e.target.checked; save(); render(); };
    q('cddef').onchange = e => { st.cdDef = Math.max(0, Math.min(1440, Number(String(e.target.value).replace(',', '.')) || 0)); e.target.value = st.cdDef; save(); render(); };
    q('avg').onchange = e => { st.avg = e.target.checked; save(); render(); };
    q('nonstop').onchange = e => { st.nonstop = e.target.checked; save(); render(); };
    const syncBurn = () => { const s = q('burnsel'); s.value = String(st.burn) === '240' || String(st.burn) === '12' ? String(st.burn) : 'c'; q('burn').hidden = s.value !== 'c'; };
    syncBurn();
    q('burnsel').onchange = e => { if (e.target.value !== 'c') st.burn = +e.target.value; q('burn').value = st.burn; q('burn').hidden = e.target.value !== 'c'; save(); render(); };
    q('burn').onchange = e => { st.burn = Math.max(1, Math.min(2000, +e.target.value || 240)); e.target.value = st.burn; save(); render(); };
    q('refresh').onclick = () => refreshJobs(false);
    q('measure').onclick = () => {
      const d = wornDrop(); const old = loadStore();
      if (old?.locked && d !== null && old.ratesDrop != null && d + 0.05 < old.ratesDrop
        && !window.confirm(`Máš na sebe zber produktov +${fmt(d, 1)} %, uložená nálezka je z oblečenia s +${fmt(old.ratesDrop, 1)} %. Naozaj ju prepísať horšou?`)) return;
      refreshJobs(true);
    };
    q('table').onclick = e => {
      const th = e.target.closest('th[data-k]');
      if (th) { const k = th.dataset.k; st.sort = st.sort.k === k ? { k, dir: -st.sort.dir } : { k, dir: Number(th.dataset.def) || -1 }; save(); render(); return; }
      const cs = e.target.closest('.cdset');
      if (cs) { const r = CAT.find(x => x.id === +cs.dataset.id); if (r) setCooldownManually(r); return; }
      const nm = e.target.closest('.nmw');
      if (nm && !e.target.closest('img')) { const id = +nm.dataset.id; if (st.open.has(id)) st.open.delete(id); else st.open.add(id); render(); }
    };
    render();
  }

  // ---------- Stĺpce tabuľky ----------
  // def: predvolený smer zoradenia (-1 = najväčšie hore, 1 = najmenšie hore). Prázdne hodnoty sú vždy dole.
  function columns(t) {
    const en = t === 'energy'; const instant = M.isInstant(t);
    const showMoney = en || t === 'work_motivation' || t === 'health';
    const dash = '<span class="mut">–</span>';
    const n = (v, f = fmtA) => (v === null || v === undefined || !Number.isFinite(v) ? dash : f(v));
    const unitShort = { energy: 'energiu', health: '100 HP' }[t];
    return [
      { k: 'name', h: 'Posilňovač', l: true, def: 1, val: r => r.name, cell: nameCell },
      { k: 'eff', h: 'Účinok', title: 'Hodnota účinku na predmete', val: r => r.e.value, cell: r => esc(r.e.text) },
      !instant && { k: 'dur', h: 'Trvanie', title: 'Doba trvania alebo počet použití', val: r => r.hours ?? r.uses ?? null, cell: r => (r.hours ? fmtH(r.hours) : r.uses ? fmt(r.uses) + '× použitie' : dash) },
      { k: 'me', h: 'Pre mňa', title: en ? `Energia pre tvoju postavu (max. ${maxEnergy()}), nad maximum sa nedoplní` : t === 'health' ? `Životy pre tvoju postavu (max. ${maxHP()})` : instant ? 'Hodnota účinku' : 'Účinok × trvanie v hodinách (alebo × počet použití), aby sa dali porovnať krátke silné a dlhé slabšie bonusy',
        val: r => r.m.v, cell: r => `<b>${fmtA(r.m.v)}</b> ${esc(r.m.unit)}` },
      { k: 'cd', h: 'Cooldown', def: 1, title: 'Spoločný cooldown: po použití tohto predmetu nejde použiť žiadny posilňovač po tento čas. Klikni na hodnotu a nastav ju ručne. ✋ = nastavené ručne, 👁 = zistené pri tvojom použití v hre, bez značky = z údajov hry.',
        val: r => (r.cd.none ? 0 : r.cd.h), cell: cdCell },
      en && { k: 'spend', h: 'Vyminieš za', def: -1, title: `Za ako dlho minieš energiu z 1 kusu pri ${fmt(st.burn)} energie za hodinu`, val: r => r.cyc?.spend ?? null, cell: r => (r.cyc ? fmtH(r.cyc.spend) : dash) },
      en && { k: 'idle', h: 'Čakanie', def: 1, title: 'Koľko po minutí energie čakáš, kým skončí cooldown a môžeš použiť ďalší kus. Počas čakania nemôžeš pracovať. 0 = cooldown skončí skôr, než energiu minieš, teda akoby ho nemal.',
        val: r => r.cyc?.idle ?? null, cell: r => (!r.cyc || r.cyc.idle === null ? '<span class="mut" title="neznámy cooldown – použi predmet v hre alebo ho zadaj">?</span>' : r.cyc.idle === 0 ? '<span class="good">✓ žiadne</span>' : `<span class="bad">${fmtH(r.cyc.idle)}</span>`) },
      en && { k: 'util', h: 'Pracuješ', title: 'Podiel času, keď pri opakovanom používaní tohto predmetu pracuješ (zvyšok čakáš na cooldown)', val: r => r.cyc?.util ?? null,
        cell: r => (r.cyc?.util == null ? dash : `<span class="${r.cyc.util >= 0.999 ? 'good' : 'bad'}">${fmt(Math.round(r.cyc.util * 100))} %</span>`) },
      en && { k: 'enh', h: 'Energia / h nonstop', title: `Energia za hodinu reálneho času pri opakovanom používaní: energia z kusu / max(cooldown, čas na minutie). Najviac ${fmt(st.burn)} / h (toľko stihneš minúť).`,
        val: r => r.cyc?.perHour ?? null, cell: r => (r.cyc?.perHour == null ? dash : `<b>${fmtA(r.cyc.perHour)}</b> <small class="mut">/ h</small>`) },
      en && { k: 'mnh', h: '$ / h nonstop', title: '„$ z účinku“ / dĺžka cyklu: koľko zarobíš za hodinu, keď ho používaš stále dokola', val: r => r.moneyNonstop, cell: r => n(r.moneyNonstop, money) },
      !en && { k: 'ns', h: 'Nonstop / h', title: '„Pre mňa“ za hodinu, keď predmet použiješ vždy hneď, ako to cooldown dovolí. Bez cooldownu = bez obmedzenia (∞), predmet s cooldownom ťa brzdí.',
        val: r => r.nonstop, cell: r => (r.nonstop === Infinity ? '<span class="good" title="bez cooldownu">∞</span>' : r.nonstop === null ? '<span class="mut">?</span>' : `${fmtA(r.nonstop)} <small class="mut">/ h</small>`) },
      showMoney && { k: 'val', h: '$ z účinku', title: 'Koľko zarobíš na 15 s prácach z energie (simulácia, motivácia klesá o 1 % za prácu) a z pracovnej motivácie (1 % = 1 práca za plnú odmenu namiesto 75 %). Ako skript „oplatí sa kúpiť“.', val: r => r.val, cell: r => n(r.val, money) },
      { k: 'own', h: 'Mám', title: 'Počet kusov v batohu', val: r => r.owned, cell: r => (r.owned === null ? '<span class="mut">?</span>' : r.owned ? `<b>${fmt(r.owned)}</b>` : dash) },
      { k: 'shop', h: 'Obchod', def: 1, title: 'Cena u obchodníka v meste', val: r => r.shop, cell: r => n(r.shop, money) },
      { k: 'unit', h: unitShort ? `$ za ${unitShort === 'energiu' ? '1 energiu' : unitShort}` : '$ za jednotku', def: 1, title: 'Cena v obchode / „Pre mňa“ – čím menej, tým lacnejší účinok', val: r => (r.unitPrice === null ? null : t === 'health' ? r.unitPrice * 100 : r.unitPrice), cell: r => (r.unitPrice === null ? dash : fmtA(t === 'health' ? r.unitPrice * 100 : r.unitPrice) + ' $') },
      { k: 'sell', h: 'Predaj', title: 'Koľko dostaneš u obchodníka, keď ho predáš', val: r => r.sell || null, cell: r => n(r.sell || null, money) },
      { k: 'prof', h: 'Remeslo', def: 1, title: 'Remeslo a úroveň receptu', val: r => (r.recipe ? r.recipe.lvl : null), cell: r => (r.recipe ? `${esc(profName(r.recipe.prof))}<br><small class="mut">${fmt(r.recipe.lvl)}</small>${r.recipe.block ? ` <small class="warn" title="Recept sa dá vyrobiť iba raz za ${fmtH(r.recipe.block)}">⏳ 1× / ${fmtH(r.recipe.block)}</small>` : ''}` : dash) },
      { k: 'hrs', h: 'Zber / ks', def: 1, title: 'Hodiny 1-hodinových prác na suroviny pre 1 kus (isté kusy pri šanci aspoň 100 %, pod 100 % priemer). Počíta sa pre zvolenú dávku a delí počtom kusov.', val: r => (r.per && !r.plan.unavailable ? r.per.hours : null), cell: r => (!r.per ? dash : r.plan.unavailable ? `<span class="bad" title="${r.plan.unavailable} surovín sa nedá nájsť dostupnou prácou ani kúpiť">nedostupné</span>` : fmtH(r.per.hours)) },
      { k: 'gen', h: 'Energia zberu / ks', def: 1, title: `1 h práce = ${ENERGY_PER_HOUR} energie`, val: r => (r.per && !r.plan.unavailable ? r.per.energy : null), cell: r => (r.per && !r.plan.unavailable ? fmtA(r.per.energy) : dash) },
      { k: 'buy', h: 'Nákup / ks', def: 1, title: 'Suroviny, ktoré sa nedajú nájsť prácou, za cenu u obchodníka', val: r => (r.per ? r.per.buy : null), cell: r => (r.per ? (r.per.buy ? money(r.per.buy) : '0 $') : dash) },
      en && { k: 'net', h: 'Čistá energia / ks', title: 'Energia z predmetu − energia na zber surovín', val: r => r.net, cell: r => (r.net === null ? dash : `<span class="${r.net >= 0 ? 'good' : 'bad'}">${r.net >= 0 ? '+' : ''}${fmtA(r.net)}</span>`) },
      en && { k: 'roi', h: 'Návratnosť', title: 'Energia z predmetu / energia na zber. Nad 1× dostaneš viac energie, než minieš na zber.', val: r => r.roi, cell: r => (r.roi === null ? dash : `<span class="${r.roi >= 1 ? 'good' : 'bad'}">${fmt(r.roi, 2)}×</span>`) },
      { k: 'perh', h: 'Za 1 h zberu', title: '„Pre mňa“ na každú hodinu zberu surovín – efektivita výroby', val: r => r.perHour, cell: r => (r.perHour === null ? dash : `${fmtA(r.perHour)} <small class="mut">${esc(r.m.unit)}</small>`) },
      showMoney && { k: 'mph', h: '$ / h zberu', title: '($ z účinku − nákup surovín) / hodiny zberu', val: r => r.moneyPerHour, cell: r => n(r.moneyPerHour, money) },
      { k: 'more', h: 'Ďalšie účinky', l: true, def: -1, val: r => r.others.length, cell: r => esc([...r.others.map(x => x.text), ...(instant && r.hours ? ['Doba: ' + fmtH(r.hours)] : []), ...(instant && r.uses ? ['Použití: ' + r.uses] : []), ...r.notes].join(' · ')) || '<span class="mut">–</span>', cls: 'more' }
    ].filter(Boolean);
  }

  function cdCell(r) {
    const c = r.cd;
    const mark = { manual: ' <small title="nastavené ručne">✋</small>', learned: ' <small title="zistené pri tvojom použití v hre">👁</small>', default: ' <small title="predvolený spoločný cooldown (nastavíš hore)">⚙</small>', game: c.h ? ' <small title="z údajov predmetu v hre">📦</small>' : '' }[c.src] || '';
    const main = c.none ? `<span class="good">${c.src === 'assumed' ? 'bez?' : 'bez'}</span>` : c.unknown ? '<span class="bad" title="Hra hovorí, že má cooldown, ale dĺžku nepozná. Použi ho raz v hre alebo klikni a zadaj ju.">áno, ?</span>' : `<span class="bad">${fmtH(c.h)}</span>`;
    const left = r.cdLeft > 0 ? `<br><small class="mut" title="tvoj kus je práve v cooldowne">znova o ${fmtH(r.cdLeft)}</small>` : '';
    return `<span class="cdset" data-id="${r.id}" style="cursor:pointer" title="Klikni a nastav cooldown ručne">${main}${mark}</span>${left}`;
  }

  function nameCell(r) {
    const img = itemImg(r.id);
    const tags = ['inv', 'craft', 'shop', 'event', 'special'].filter(x => r.tags.has(x)).map(x => `<span title="${esc(SRC_T[x])}">${TAG[x]}</span>`).join('');
    const warn = r.level > level() ? ` <span class="warn" title="Vyžaduje vyšší level">lvl ${r.level}</span>` : '';
    return `<div class="nmw" data-id="${r.id}"><span class="arr">${r.plan ? (st.open.has(r.id) ? '▾' : '▸') : ''}</span>${img ? `<img class="ic" src="${esc(img)}" data-iid="${r.id}" alt="">` : ''}<span>${esc(r.name)}${warn}<br><span class="tg">${tags}</span></span></div>`;
  }

  function detailHtml(r, ncols) {
    const p = r.plan; if (!p) return '';
    const data = jobsData();
    const raws = p.raws.slice().sort((a, b) => (b.hours || 0) - (a.hours || 0));
    const rawRows = raws.map(x => {
      const j = x.job;
      const jobTxt = j ? `${esc(j.job.name)} <span class="mut">(lvl ${j.job.level}${j.saved ? '' : ', základná šanca'})</span>` : '<span class="mut">nedá sa nájsť prácou</span>';
      const chance = j && j.rate > 0 ? `${fmt(j.rate, 0)} %${j.rate >= 100 ? ` <span class="mut">(${st.avg ? fmt(j.rate / 100, 2) + ' ks/h priemer' : Math.floor(j.rate / 100) + ' isté ks/h'})</span>` : ''}` : j ? '<span class="bad">nedostupná</span>' : '–';
      const extra = x.hours !== null ? fmtH(x.hours) : x.cost !== null ? `kúpiť: ${money(x.cost)} <span class="mut">(${money(x.price)}/ks)</span>` : x.missing ? '<span class="bad">nedá sa získať</span>' : '–';
      return `<tr><td>${itemImg(x.id) ? `<img class="ic sm" src="${esc(itemImg(x.id))}" data-iid="${x.id}" alt=""> ` : ''}${esc(itemName(x.id))}</td><td class="n">${fmt(x.need)}</td><td class="n">${fmt(x.have)}</td><td class="n">${fmt(x.missing)}</td><td>${jobTxt}</td><td>${chance}</td><td class="n">${extra}</td></tr>`;
    }).join('');
    const inter = p.inter.length ? `<div style="margin-top:6px"><b>Medziprodukty:</b> ${p.inter.map(x => `${esc(itemName(x.id))} ${fmt(x.craft)}×${x.have ? ` <span class="mut">(${fmt(x.have)} v batohu)</span>` : ''}`).join(', ')}</div>` : '';
    const sum = `<b>Spolu na ${fmt(p.qty)} ks:</b> ${fmtH(p.hours)} zberu = ${fmt(p.energy)} energie${p.buy ? `, nákup ${money(p.buy)}` : ''}${p.unavailable ? `, <span class="bad">${p.unavailable} nedostupných surovín</span>` : ''}.`;
    const all = `<div style="margin-top:6px"><b>Všetky účinky:</b> ${esc([...r.eff.map(x => x.text), r.hours ? 'Doba: ' + fmtH(r.hours) : '', r.uses ? 'Použití: ' + r.uses : '', ...r.notes].filter(Boolean).join(' · '))}</div>`;
    const cdTxt = r.cd.none ? 'bez cooldownu' : r.cd.h ? `spoločný cooldown ${fmtH(r.cd.h)} (blokuje všetky posilňovače) → najviac ${fmt(24 / r.cd.h, r.cd.h > 24 ? 2 : 0)}× za deň` : 'má cooldown neznámej dĺžky';
    const cycTxt = r.cyc ? ` · energiu z 1 kusu vyminieš za ${fmtH(r.cyc.spend)} (${fmt(st.burn)} / h)${r.cyc.idle === 0 ? ' → <span class="good">cooldown nevadí, ďalší kus použiješ hneď</span>' : r.cyc.idle ? ` → <span class="bad">potom ${fmtH(r.cyc.idle)} čakáš</span>, pracuješ ${fmt(Math.round(r.cyc.util * 100))} % času` : ''}` : '';
    const recipe = `<b>Použitie:</b> ${cdTxt}${cycTxt}${r.recipe.block ? ` · <b>výroba:</b> recept iba 1× za ${fmtH(r.recipe.block)}` : ''}<br><b>Recept:</b> ${esc(profName(r.recipe.prof))}, úroveň ${fmt(r.recipe.lvl)}${r.recipe.prof === Number(game.Character?.professionId) ? ' <span class="good">(tvoje remeslo)</span>' : ''} · <span class="mut">nálezka: ${data?.ts ? 'tvoja z ' + new Date(data.ts).toLocaleString('sk-SK') : 'základná šanca a level (obnov údaje o prácach)'}</span>`;
    return `<tr class="det"><td colspan="${ncols}">${recipe}<br>${sum}
<table><thead><tr><th>Surovina</th><th>Potrebné</th><th>V batohu</th><th>Chýba</th><th>Najlepšia práca</th><th>Šanca (1 h)</th><th>Hodiny / nákup</th></tr></thead><tbody>${rawRows}</tbody></table>${inter}${all}</td></tr>`;
  }

  function bestBox(label, r, valueTxt) {
    if (!r) return `<div><span class="k">${esc(label)}</span><span class="v mut">nič v zozname</span></div>`;
    const img = itemImg(r.id);
    return `<div><span class="k">${esc(label)}</span><span class="v">${img ? `<img class="ic sm" src="${esc(img)}" data-iid="${r.id}" alt="">` : ''}${esc(r.name)}</span><span class="s">${valueTxt}</span></div>`;
  }
  const maxBy = (rows, f) => rows.reduce((b, r) => { const v = f(r); return v !== null && v !== undefined && Number.isFinite(v) && (!b || v > b[1]) ? [r, v] : b; }, null)?.[0] || null;
  const minBy = (rows, f) => maxBy(rows, r => { const v = f(r); return v === null || v === undefined ? null : -v; });

  function render() {
    if (!W || !CAT) return;
    const t = st.attr; const info = M.typeInfo(t); const data = jobsData();
    // stav
    const bag = bagReader();
    const oneE = data?.pays?.length ? energyMoney(Math.min(maxEnergy(), 100), data) / Math.min(maxEnergy(), 100) : null;
    q('burnw').hidden = t !== 'energy';
    q('stat').innerHTML = [
      `<span>Max. energia <b>${fmt(maxEnergy())}</b></span>`, `<span>Max. zdravie <b>${fmt(maxHP())}</b></span>`,
      `<span>1 energia na 15 s prácach ≈ <b>${oneE === null ? '?' : money(oneE)}</b></span>`,
      `<span>Zárobky z prác: <b>${data?.ts ? new Date(data.ts).toLocaleString('sk-SK') : data?.pays?.length ? 'z tejto relácie' : 'žiadne – klikni Obnoviť zárobky alebo otvor okno Práce'}</b>${data?.ts && Date.now() - data.ts > 7 * 864e5 ? ' <span class="warn">staršie ako 7 dní</span>' : ''}</span>`,
      (() => { const d = wornDrop();
        const now = d === null ? '' : ` · teraz máš na sebe +${fmt(d, 1)} %`;
        if (data?.locked) return `<span>Nálezka: <b>🔒 zmeraná ${new Date(data.ratesTs).toLocaleString('sk-SK')}${data.ratesDrop != null ? `, zber produktov +${fmt(data.ratesDrop, 1)} %` : ''}</b>${now}${d !== null && data.ratesDrop != null && d > data.ratesDrop + 0.05 ? ' <span class="warn">máš na sebe lepší set – klikni Zmerať</span>' : ''}</span>`;
        if (data?.rates && Object.keys(data.rates).length) return `<span>Nálezka: <b>nezmeraná v zberateľskom sete</b> <span class="warn">obleč zberateľský set a klikni 📏 Zmerať nálezku</span>${now}</span>`;
        return `<span>Nálezka: <b>základná šanca a level</b> <span class="warn">obleč zberateľský set a klikni 📏 Zmerať nálezku</span>${now}</span>`; })(),
      `<span>Batoh: <b>${bag ? 'načítaný' : 'nenačítaný – otvor v hre inventár'}</b></span>`
    ].join('');
    const rows = rowsFor(t, st);
    const cols = columns(t);
    if (!cols.some(c => c.k === st.sort.k)) st.sort = { k: 'me', dir: -1 };
    const sc = cols.find(c => c.k === st.sort.k);
    // Prázdne hodnoty sú vždy dole; ∞ (bez cooldownu) je platná hodnota.
    const missing = v => v === null || v === undefined || Number.isNaN(v);
    rows.sort((a, b) => {
      const va = sc.val(a); const vb = sc.val(b);
      const na = missing(va); const nb = missing(vb);
      if (na || nb) return na === nb ? b.m.v - a.m.v : na ? 1 : -1;
      const d = typeof va === 'string' ? va.localeCompare(vb, 'sk') : va === vb ? 0 : va < vb ? -1 : 1;
      return d * st.sort.dir || b.m.v - a.m.v;
    });
    // najlepšie
    q('bt').innerHTML = `Najlepšie – ${esc(info.name)} <small>${rows.length} posilňovačov podľa filtrov</small>`;
    const u = r => `${fmtA(r.m.v)} ${esc(r.m.unit)}`;
    const crafted = rows.filter(r => r.perHour !== null);
    const en = t === 'energy';
    // Energia: „bez čakania“ = cooldown skončí skôr, než energiu z kusu minieš. Ostatné účinky: bez cooldownu.
    const free = rows.filter(r => (en ? r.cyc && r.cyc.idle === 0 : r.cd.none));
    const cdInfo = r => (en && r.cyc ? (r.cyc.idle === 0 ? ` · vyminieš za ${fmtH(r.cyc.spend)}, cooldown nevadí` : r.cyc.idle ? ` · potom čakáš ${fmtH(r.cyc.idle)}` : ' · cooldown neznámy') : r.cd.none ? '' : r.cd.h ? ` · cooldown ${fmtH(r.cd.h)}` : ' · má cooldown');
    const boxes = [
      ['Najsilnejší', maxBy(rows, r => r.m.v), r => u(r) + cdInfo(r)],
      en && ['Najviac energie za hodinu nonstop', maxBy(rows, r => r.cyc?.perHour), r => `${fmtA(r.cyc.perHour)} energie / h · pracuješ ${fmt(Math.round(r.cyc.util * 100))} % času${r.moneyNonstop !== null ? ` · ${money(r.moneyNonstop)} / h` : ''}`],
      [en ? 'Najsilnejší bez čakania' : 'Najsilnejší bez cooldownu', maxBy(free, r => r.m.v), r => u(r) + cdInfo(r) + (r.shop !== null ? ` · ${money(r.shop)} v obchode` : '')],
      [en ? 'Najefektívnejšia výroba bez čakania' : 'Najefektívnejšia výroba bez cooldownu', maxBy(free.filter(r => r.perHour !== null), r => r.perHour), r => `${fmtA(r.perHour)} ${esc(r.m.unit)} za 1 h zberu · ${fmtH(r.per.hours)} zberu na kus${r.roi != null ? ` · návratnosť ${fmt(r.roi, 2)}×` : ''}${r.recipe?.block ? ` · ⏳ recept 1× / ${fmtH(r.recipe.block)}` : ''}`],
      ['Najlepší, čo máš v batohu', maxBy(rows.filter(r => r.owned > 0), r => r.m.v), r => `${u(r)} · máš ${fmt(r.owned)} ks`],
      ['Najlacnejší účinok v obchode', minBy(rows, r => r.unitPrice), r => `${money(r.shop)} za kus · ${t === 'health' ? fmtA(r.unitPrice * 100) + ' $ za 100 HP' : fmtA(r.unitPrice) + ' $ za ' + (t === 'energy' ? '1 energiu' : esc(r.m.short || 'jednotku'))}`],
      ['Najefektívnejšia výroba (za 1 h zberu)', maxBy(crafted, r => r.perHour), r => `${fmtA(r.perHour)} ${esc(r.m.unit)} za 1 h zberu · ${fmtH(r.per.hours)} zberu na kus${t === 'energy' && r.roi !== null ? ` · návratnosť ${fmt(r.roi, 2)}×` : ''}`]
    ];
    if (t === 'energy' || t === 'work_motivation') boxes.push(['Najviac $ za hodinu zberu', maxBy(rows.filter(r => r.moneyPerHour !== null), r => r.moneyPerHour), r => `${money(r.moneyPerHour)} / h · $ z účinku ${money(r.val)}`]);
    q('best').innerHTML = boxes.filter(Boolean).map(([label, r, f]) => bestBox(label, r, r ? f(r) : '')).join('');
    // tabuľka
    if (!rows.length) { q('table').innerHTML = '<div class="empty">Žiadny posilňovač pre tieto filtre.</div>'; q('note').innerHTML = ''; return; }
    const head = '<tr>' + cols.map(c => `<th data-k="${c.k}" data-def="${c.def || -1}" class="${c.l ? 'l' : ''}" ${st.sort.k === c.k ? `data-dir="${st.sort.dir}"` : ''} title="${esc(c.title || '')}">${esc(c.h)}</th>`).join('') + '</tr>';
    const body = rows.map(r => `<tr class="r">${cols.map(c => `<td class="${[c.l ? 'l' : '', c.k === 'name' ? 'nm' : '', c.cls || ''].join(' ')}">${c.cell(r)}</td>`).join('')}</tr>${st.open.has(r.id) ? detailHtml(r, cols.length) : ''}`).join('');
    q('table').innerHTML = `<table class="tw"><thead>${head}</thead><tbody>${body}</tbody></table>`;
    bindPops(W);
    q('note').innerHTML = [
      '<b>Ako sa počíta:</b> „Pre mňa“ = energia a zdravie v bodoch pre tvoju postavu (percento z maxima, nad maximum sa nedoplní); dočasné bonusy = hodnota × trvanie v hodinách (napr. +20 % na 4 h = 80 %·h), pri rýchlosti × počet použití.',
      `Zber surovín ako remeselná kalkulačka: iba obyčajné 1-hodinové práce (${ENERGY_PER_HOUR} energie za hodinu), isté kusy pri šanci aspoň 100 % (alebo priemer, ak je zapnutý), pod 100 % priemer, strieborné práce sa nerátajú. Nálezka platí pre oblečenie, v ktorom bola zmeraná (📏). Medziprodukty sa vyrobia zo surovín. Suroviny, ktoré sa nedajú nájsť prácou, sa rátajú za cenu u obchodníka.`,
      '<b>Cooldown je spoločný pre všetky posilňovače:</b> po použití jedného čakáš na všetky, takže striedanie rôznych predmetov nepomôže; dĺžku určuje použitý predmet. Kým dĺžku pri predmete nepozná, platí predvolený spoločný cooldown (⚙, hore, predvolene 9 min). Dĺžku si skript zistí sám, keď predmet v hre použiješ (👁), alebo ju zadáš kliknutím na hodnotu (✋). 📦 = z údajov predmetu, „bez?“ = hra pri predmete cooldown neuvádza. Pri energii cooldown vadí, iba ak energiu z kusu minieš skôr, než skončí: „Vyminieš za“ = energia / rýchlosť míňania (15 s práce = 240 / h), „Čakanie“ = cooldown − čas na minutie (počas neho nemôžeš pracovať), „Energia / h nonstop“ = energia / max(cooldown, čas na minutie). Prirodzená regenerácia energie počas čakania sa neráta. Pri ostatných účinkoch „Nonstop / h“ = účinok za hodinu pri používaní hneď po cooldowne. „len nonstop“ skryje všetko, pri čom by si čakal. ⏳ pri remesle = recept sa dá vyrobiť iba raz za uvedený čas.',
      '„$ z účinku“ ako skript „oplatí sa kúpiť“: energia sa minie na 15 s práce, každá zníži motiváciu práce o 1 % a vždy sa vyberie najlepšie platená; pracovná motivácia = % × 0,25 × odmena najlepšej práce. Rátajú sa iba peniaze (bez XP a produktov).',
      'Ceny na trhu sa nesťahujú (pozri skript „oplatí sa kúpiť“ priamo na trhu). Na herný server ide najviac jedna požiadavka, a to iba po kliknutí na Obnoviť údaje o prácach.'
    ].join('<br>');
  }

  // ---------- Ikona v rade posilňovačov ----------
  const ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".55" stop-color="#c29143"/><stop offset="1" stop-color="#6e4b1d"/></linearGradient>
    <linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc3d6"/><stop offset="1" stop-color="#2d6f86"/></linearGradient></defs>
    <rect x="17.5" y="5" width="8" height="5" rx="1" fill="#8a5a2b" stroke="#3b250c" stroke-width=".9"/>
    <path d="M18.5 10 h6 v5 l7 8 v11 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 v-11 l7 -8z" fill="url(#g)" stroke="#3b250c" stroke-width="1.1"/>
    <path d="M12.6 25 h17.8 v9 a2 2 0 0 1 -2 2 h-13.8 a2 2 0 0 1 -2 -2z" fill="url(#l)" opacity=".9"/>
    <path d="M23 18 l-5 9 h4 l-2 7 l6 -10 h-4 l2 -6z" fill="#ffd24a" stroke="#3b250c" stroke-width=".7"/></svg>`);
  function start() {
    installCss();
    const host = document.createElement('div'); host.className = 'twpb-launch'; host.setAttribute('data-hud', '');
    host.innerHTML = `<div id="twpb-btn" class="bag_item_mini" role="button" tabindex="0" title="Porovnanie posilňovačov" style="cursor:pointer"><img src="${ICON}" alt="" width="43" height="43"></div>`;
    const b = host.querySelector('#twpb-btn');
    b.onclick = () => { if (isOpen()) { closeWin(); return; } try { open(); } catch (e) { console.error(e); alert('Porovnanie posilňovačov: ' + e.message); } };
    const mount = () => {
      const row = document.getElementById('buffbars'); if (!row) return false;
      const after = row.querySelector('.twps-launch') || row.querySelector('.twcalc-buff');
      if (after) after.after(host); else row.prepend(host);
      return true;
    };
    if (!mount()) {
      b.classList.add('fixed'); b.textContent = '⚡ Posilňovače'; document.body.appendChild(host);
      const mo = new MutationObserver(() => { if (document.getElementById('buffbars')) { b.classList.remove('fixed'); b.innerHTML = `<img src="${ICON}" alt="" width="43" height="43">`; if (mount()) mo.disconnect(); } });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    // ostatné skripty sa môžu do radu vložiť neskôr: drž ikonu za nimi
    setTimeout(() => { const row = document.getElementById('buffbars'); const after = row?.querySelector('.twps-launch') || row?.querySelector('.twcalc-buff'); if (after && after.nextSibling !== host) after.after(host); }, 4000);
  }

  let tries = 0;
  const wait = setInterval(() => {
    if (game.JobsModel?.initJobs || game.Ajax?.remoteCallMode) ['remoteCallMode', 'remoteCall', 'get'].forEach(wrapAjax);
    if (game.Character?.level && game.ItemManager?.getAll && game.JobList?.getJobsByItemId) { clearInterval(wait); start(); watchCooldowns(); }
    else if (++tries > 120) clearInterval(wait);
  }, 1000);

  GM_registerMenuCommand('Otvoriť porovnanie posilňovačov', () => { if (!isOpen()) open(); });
  GM_registerMenuCommand('Posilňovače: diagnostika', () => {
    const cat = M.catalog(); const cnt = {}; const other = new Map();
    for (const r of cat) for (const e of r.eff) { cnt[e.type] = (cnt[e.type] || 0) + 1; if (e.type.startsWith('other:')) other.set(e.text, (other.get(e.text) || 0) + 1); }
    const data = jobsData();
    const lines = [
      `Verzia: ${GM_info?.script?.version || '?'}`, `Posilňovače: ${cat.length}, recepty: ${M.loadRecipes().size}`,
      `Údaje o prácach: ${data?.pays?.length || 0} prác, nálezka ${Object.keys(data?.rates || {}).length} záznamov${data?.ts ? ', ' + new Date(data.ts).toLocaleString('sk-SK') : ''}`,
      'Účinky: ' + Object.entries(cnt).filter(([k]) => !k.startsWith('other:')).map(([k, n]) => `${M.typeInfo(k).name} ${n}`).join(', '),
      `Cooldown: has_cooldown pri ${cat.filter(r => r.cdStatic?.has === true).length} predmetoch, dĺžka z hry pri ${cat.filter(r => r.cdStatic?.hours).length}, zistené pri použití ${Object.keys(cdLearned()).length}, ručne ${Object.keys(cdManual()).length}`,
      'Polia cooldownu (prvé predmety s has_cooldown): ' + cat.filter(r => r.it.has_cooldown).slice(0, 5).map(r => `${r.name}: ` + Object.entries(r.it).filter(([k]) => /cool|block|time|wait/i.test(k)).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ')).join(' | '),
      'Zistené cooldowny: ' + Object.entries(cdLearned()).slice(0, 10).map(([id, sec]) => `${itemName(+id)} ${Math.round(sec / 60)} min`).join(', '),
      `Nerozpoznané texty (${other.size}): ` + [...other.keys()].slice(0, 25).join(' | ')
    ];
    console.log('[TW posilňovače]', lines.join('\n'), cat);
    alert(lines.join('\n'));
  });
  GM_registerMenuCommand('Posilňovače: vymazať zistené cooldowny', () => { GM_deleteValue('cdlearn2'); if (isOpen()) render(); });
  GM_registerMenuCommand('Posilňovače: vymazať uložené údaje o prácach', () => { if (charKey()) GM_deleteValue(storeKey()); moneyCache.clear(); if (isOpen()) render(); });
})();
