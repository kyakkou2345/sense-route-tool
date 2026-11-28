// セット = 局面 + ルート + 参照しているカード定義。未保存変更を確認してから切り替え、元に戻す、共有URL対応。
// app.js は変更せず、既存の局面プリセット欄をこのUIに差し替える。保存先は別キー(route-tool:sets:v1)。
(() => {
  const KEY = 'route-tool:sets:v1', MIGRATED = 'route-tool:sets:migrated';
  const oldBar = document.querySelector('.scene-preset-bar');
  if (!oldBar || typeof state === 'undefined') return;

  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const canon = (v) => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x);

  // ---- 保存 ----
  let store = (() => {
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && Array.isArray(d.sets)) return d; } catch {}
    return { sets: [], selectedId: '' };
  })();
  const baseline = {};
  const persist = (next = store) => { try { localStorage.setItem(KEY, JSON.stringify(next)); return true; } catch { toast('保存に失敗しました(ブラウザの容量不足の可能性)'); return false; } };
  const current = () => store.sets.find((s) => s.id === store.selectedId) ?? null;

  function referencedCardIds(scenario, routes) {
    const ids = new Set();
    for (const route of routes ?? []) for (const turn of [...(route.turns ?? []), ...(route.hiddenTurns ?? [])]) {
      for (const id of turn.cardIds ?? []) ids.add(id);
    }
    for (const entry of scenario?.carryInCards ?? []) ids.add(entry.cardId);
    return ids;
  }

  function snapshot() {
    readScenarioFromInputs();
    // Save every referenced definition, including customized stock cards and
    // user-created cards. This makes a set reproducible independently of the
    // currently shared card library and future changes to default definitions.
    const ids = referencedCardIds(state.scenario, state.routes);
    const cards = getRouteCards().filter((card) => ids.has(card.id));
    return structuredClone({ cardDefaultsRevision: SCORE_CARD_DEFAULTS_REVISION, scenario: state.scenario, externalOrder: state.externalOrder, routes: state.routes, cards });
  }

  const normalizeConfig = (value, upgraded) => value
    ? { ...blankConfig(), ...value }
    : { ...blankConfig(), base: upgraded ? 'plus' : 'base' };

  // Compare saved content after the same default/legacy normalization used on load.
  // UI IDs and the ordering of the shared card library are not edits to a set.
  function migrateSetCardDefaults(data) {
    const copy = applyApprovedCardDefaults(structuredClone(data), false);
    return applyScoreCardDefaults(copy, data.cardDefaultsRevision);
  }

  function signature(data) {
    const d = migrateSetCardDefaults(data);
    const scenario = normalizeScenario(d.scenario);
    const routes = Array.isArray(d.routes) ? d.routes : structuredClone(state.routes);
    const ids = referencedCardIds(scenario, routes);
    const definitions = new Map(normalizeCards(makeDefaultCards()).map(card => [card.id, card]));
    for (const card of getRouteCards()) if (!definitions.has(card.id)) definitions.set(card.id, structuredClone(card));
    for (const card of (d.cards?.length ? normalizeCards(d.cards) : [])) definitions.set(card.id, card);
    const cards = [...definitions.values()].filter(card => ids.has(card.id));
    cards.forEach(ensureVariants);
    cards.sort((a, b) => a.id.localeCompare(b.id));
    scenario.carryInCards = scenario.carryInCards.map(({ id, upgraded, config: value, ...entry }) => ({
      ...entry, config: normalizeConfig(value, upgraded),
    }));
    const normalizeTurn = ({ upgraded, configs, ...turn }) => ({
      ...turn, configs: turn.cardIds.map((_, i) => normalizeConfig(configs?.[i], upgraded?.[i])),
    });
    const normalizedRoutes = normalizeRoutes(routes, cards, scenario.remainingTurns).map(({ id, hiddenTurns, ...route }) => ({
      ...route,
      turns: route.turns.map(normalizeTurn),
      ...(hiddenTurns?.length ? { hiddenTurns: hiddenTurns.map(normalizeTurn) } : {}),
    }));
    return canon({ scenario, externalOrder: normalizeExternalOrder(d.externalOrder), routes: normalizedRoutes, cards });
  }
  function hasChanges(s = current()) {
    return !s || signature(snapshot()) !== (baseline[s.id] ?? signature(s.data));
  }

  function applyData(d, message) {
    d = migrateSetCardDefaults(d);
    const oldTurns = state.scenario.remainingTurns;
    // Set definitions are private to the working set; never mutate the shared library.
    const ids = referencedCardIds(d.scenario, d.routes);
    const definitions = new Map(normalizeCards(makeDefaultCards()).filter(card => ids.has(card.id)).map(card => [card.id, card]));
    for (const card of (d.cards?.length ? normalizeCards(structuredClone(d.cards)) : [])) definitions.set(card.id, card);
    if (!Array.isArray(d.routes)) {
      // A scenario-only preset keeps the working routes and their private cards.
      for (const card of state.setCards ?? []) definitions.set(card.id, card);
    }
    state.setCards = [...definitions.values()];
    state.scenario = normalizeScenario(structuredClone(d.scenario));
    state.scenario.carryInCards.forEach(entry => { entry.config = normalizeConfig(entry.config, entry.upgraded); });
    state.externalOrder = normalizeExternalOrder(d.externalOrder);
    if (Array.isArray(d.routes)) {
      state.routes = normalizeRoutes(structuredClone(d.routes), getRouteCards(), state.scenario.remainingTurns);
      state.routes.forEach(route => [...route.turns, ...(route.hiddenTurns ?? [])].forEach(turn => {
        turn.configs = turn.cardIds.map((_, i) => normalizeConfig(turn.configs?.[i], turn.upgraded?.[i]));
      }));
      state.selectedRouteId = state.selectedResultRouteId = state.routes[0]?.id ?? null;
    } else if (oldTurns !== state.scenario.remainingTurns) {
      state.routes.forEach((r) => resizeRouteTurns(r, oldTurns, state.scenario.remainingTurns));
    }
    applyScenarioToInputs();
    renderAll();
    saveNow(message);
  }

  // ---- UI ----
  const style = el('style');
  style.textContent = `.set-bar{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;position:relative}
.set-bar select{flex:0 1 28%;min-width:140px;max-width:100%}.set-dirty{font-size:12px;padding:2px 8px;border-radius:10px;background:#fde9c8;color:#6b4300;white-space:nowrap}
.set-menu{position:absolute;right:10px;top:100%;z-index:30;display:grid;gap:2px;padding:6px;min-width:190px;background:#fff;color:#1c2630;border:1px solid #b8c4cf;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18)}
.set-menu button{text-align:left;border:0;background:transparent;color:inherit}.set-menu button:hover{background:#eef3f7}.set-menu .danger{color:#b3261e}
.set-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:100;display:flex;gap:12px;align-items:center;max-width:92vw;padding:10px 14px;border-radius:8px;background:#26323d;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.3)}
.set-toast button{background:transparent;color:#9fd0ff;border:0;font-weight:700}
#set-dialog{max-width:min(520px,92vw)}#set-dialog textarea,#set-dialog input{width:100%;box-sizing:border-box}#set-dialog textarea{min-height:110px}#set-dialog .button-row{justify-content:flex-end;margin-top:12px}`;
  document.head.append(style);

  const bar = el('section', undefined, 'panel set-bar');
  const select = el('select'); select.setAttribute('aria-label', 'セット');
  const dirty = el('span', 'セットに未保存の変更あり', 'set-dirty'); dirty.hidden = true;
  const saveBtn = el('button', 'このセットを保存', 'primary'); saveBtn.type = 'button';
  const moreBtn = el('button', '⋯'); moreBtn.type = 'button'; moreBtn.setAttribute('aria-label', 'その他の操作'); moreBtn.setAttribute('aria-haspopup', 'menu');
  const menu = el('div', undefined, 'set-menu'); menu.hidden = true; menu.setAttribute('role', 'menu');
  const strong = el('strong', 'セット'); strong.title = '局面とルートをまとめて保存します';
  bar.append(strong, select, dirty, saveBtn, moreBtn, menu);
  oldBar.style.display = 'none';
  oldBar.after(bar);

  const items = [
    ['新規保存', () => openDialog('new')],
    ['名前を変更', () => current() && openDialog('rename')],
    ['共有URLをコピー', shareShortRoute],
    ['共有URLから追加', () => openDialog('import')],
    ['削除', deleteCurrent, 'danger'],
  ];
  const menuButtons = items.map(([label, fn, cls]) => { const b = el('button', label, cls); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.onclick = () => { menu.hidden = true; fn(); }; menu.append(b); return b; });
  moreBtn.onclick = (e) => {
    e.stopPropagation(); menu.hidden = !menu.hidden;
    if (!menu.hidden) {
      menu.style.right = 'auto';
      menu.style.left = Math.max(0, Math.min(moreBtn.offsetLeft + moreBtn.offsetWidth - menu.offsetWidth, bar.clientWidth - menu.offsetWidth)) + 'px';
      menu.style.top = moreBtn.offsetTop + moreBtn.offsetHeight + 4 + 'px';
    }
  };
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.hidden = true; });

  function renderBar() {
    select.textContent = '';
    select.append(option('', store.sets.length ? 'セットを選択' : '保存済みなし', !store.selectedId));
    for (const s of store.sets) select.append(option(s.id, s.name, s.id === store.selectedId));
    menuButtons[1].disabled = menuButtons[4].disabled = !current();
    saveBtn.textContent = current() ? 'このセットを保存' : '新規保存';
    updateDirty();
  }
  function updateDirty() {
    const s = current();
    if (!s || !bar.offsetParent) { dirty.hidden = true; return; }
    dirty.hidden = !hasChanges(s);
  }
  // Refresh after edits finish, using the existing saved-content comparison.
  let dirtyRefreshPending = false;
  const baseQueueSaveForDirty = queueSave;
  queueSave = function () {
    const result = baseQueueSaveForDirty.apply(this, arguments);
    if (!dirtyRefreshPending) {
      dirtyRefreshPending = true;
      queueMicrotask(() => { dirtyRefreshPending = false; updateDirty(); });
    }
    return result;
  };
  setInterval(() => { if (!document.hidden) updateDirty(); }, 1000);

  let toastTimer = null;
  function toast(message, undo) {
    document.querySelector('.set-toast')?.remove();
    clearTimeout(toastTimer);
    const t = el('div', undefined, 'set-toast'); t.setAttribute('role', 'status');
    t.append(el('span', message));
    if (undo) { const b = el('button', '元に戻す'); b.type = 'button'; b.onclick = () => { t.remove(); undo(); }; t.append(b); }
    document.body.append(t);
    toastTimer = setTimeout(() => t.remove(), 9000);
  }

  // ---- 操作 ----
  // A single in-app dialog avoids suppressed native confirmations.
  const leaveDialog = el('dialog'); leaveDialog.id = 'set-leave-dialog';
  leaveDialog.setAttribute('aria-labelledby', 'set-leave-title');
  const leaveTitle = el('h2', '未保存の変更があります'); leaveTitle.id = 'set-leave-title';
  const leaveNote = el('p');
  const leaveError = el('p'); leaveError.setAttribute('role', 'alert');
  const leaveRow = el('div', undefined, 'button-row');
  const stay = el('button', 'キャンセル'), discard = el('button', '保存せずに切り替え'), saveLeave = el('button', '保存して切り替え', 'primary');
  for (const button of [stay, discard, saveLeave]) button.type = 'button';
  leaveRow.append(stay, discard, saveLeave);
  leaveDialog.append(leaveTitle, leaveNote, leaveError, leaveRow); document.body.append(leaveDialog);
  let pendingLeave = false;
  async function confirmLeaveCurrent() {
    const s = current();
    if (s && !hasChanges(s)) return true;
    if (pendingLeave) return false;
    pendingLeave = true;
    leaveNote.textContent = s
      ? `セット「${s.name}」の変更を保存しますか？`
      : '保存する場合はセット名を入力してください。';
    const name = el('input'); name.setAttribute('aria-label', '保存するセット名'); name.value = `セット${store.sets.length + 1}`; name.hidden = !!s;
    leaveNote.after(name); leaveError.textContent = '';
    return new Promise(resolve => {
      let accepted = false;
      stay.onclick = () => leaveDialog.close();
      discard.onclick = () => { accepted = true; leaveDialog.close(); };
      saveLeave.onclick = () => {
        if (!s && !name.value.trim()) { leaveError.textContent = 'セット名を入力してください'; return; }
        let saved;
        if (s) saved = writeSet(s);
        else {
          const before = structuredClone(store);
          const added = addSet(name.value.trim(), snapshot()); added.sig = signature(added.data);
          saved = persist();
          if (!saved) store = before;
        }
        if (!saved) {
          leaveError.textContent = '保存に失敗しました。切り替えを中止しています。'; return;
        }
        accepted = true; leaveDialog.close();
      };
      leaveDialog.addEventListener('close', () => {
        name.remove(); pendingLeave = false; resolve(accepted);
      }, { once: true });
      leaveDialog.showModal(); stay.focus();
    });
  }

  async function loadSet(id) {
    if (id === store.selectedId) return;
    if (!await confirmLeaveCurrent()) { renderBar(); return; }
    const s = store.sets.find((x) => x.id === id);
    const previousId = store.selectedId;
    const before = snapshot();
    store.selectedId = id;
    if (!persist()) { store.selectedId = previousId; renderBar(); return; }
    if (!s) { renderBar(); return; }
    applyData(s.data, `セット「${s.name}」を読み込みました`);
    baseline[s.id] = signature(snapshot());
    renderBar();
    toast(`「${s.name}」を読み込みました`, () => {
      applyData(before, '元に戻しました');
      store.selectedId = previousId; persist(); renderBar();
    });
  }
  function writeSet(s) {
    const next = structuredClone(store);
    const target = next.sets.find(entry => entry.id === s.id);
    target.data = snapshot(); target.sig = signature(target.data); target.updatedAt = Date.now();
    if (!persist(next)) return false;
    store = next; baseline[s.id] = target.sig;
    return true;
  }
  function saveCurrent() {
    const s = current();
    if (!s) { openDialog('new'); return; }
    if (!writeSet(s)) return;
    renderBar(); toast(`「${s.name}」に保存しました`);
  }
  function addSet(name, data) {
    const s = { id: uuid(), name, data, sig: null, updatedAt: Date.now() };
    store.sets.push(s); store.selectedId = s.id; return s;
  }
  function deleteCurrent() {
    const s = current(); if (!s) return;
    const index = store.sets.indexOf(s);
    store.sets.splice(index, 1); store.selectedId = ''; persist(); renderBar();
    toast(`「${s.name}」を削除しました`, () => { store.sets.splice(index, 0, s); store.selectedId = s.id; persist(); renderBar(); });
  }
  select.onchange = () => loadSet(select.value);
  saveBtn.onclick = saveCurrent;

  // ---- 共有URL ----
  const toB64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromB64 = (str) => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
  async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  async function encode(obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === 'undefined') return '0' + toB64(raw);
    return '1' + toB64(await pipe(raw, new CompressionStream('deflate-raw')));
  }
  async function decode(code) {
    const bytes = fromB64(code.slice(1));
    const raw = code[0] === '1' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  async function shareCurrent() {
    const name = current()?.name ?? '共有セット';
    const url = `${location.origin}${location.pathname}#s=${await encode({ v: 1, n: name, d: snapshot() })}`;
    try { await navigator.clipboard.writeText(url); toast(url.length > 6000 ? '共有URLをコピーしました(長いので、一部のアプリでは途中で切れる可能性があります)' : '共有URLをコピーしました'); }
    catch { openDialog('share', url); }
  }
  // Separate API: no network calls during normal calculation or saving.
  function shortApi() {
    const configured = globalThis.SHORT_SHARE_API;
    if (typeof configured === 'string' && configured.startsWith('https://')) return configured.replace(/\/$/, '');
    if (location.hostname.endsWith('.workers.dev')) return location.origin;
    throw new Error('短縮共有APIが未設定です。');
  }
  function shortSnapshot() {
    readScenarioFromInputs();
    const full = collectRouteShareData();
    const route = full.routes[0], scenario = full.scenario;
    for (const t of [...route.turns, ...(route.hiddenTurns ?? [])]) t.configs = t.cardIds.map((_,i)=>normalizeConfig(t.configs?.[i],t.upgraded?.[i]));
    for (const e of scenario.carryInCards ?? []) e.config = normalizeConfig(e.config,e.upgraded);
    const cards=full.cards; cards.forEach(ensureVariants);
    return ShortShareValidation.validate(JSON.parse(JSON.stringify({v:1,n:route.name,d:{cardDefaultsRevision:SCORE_CARD_DEFAULTS_REVISION,scenario,routes:[route],cards,externalOrder:full.externalOrder}})));
  }
  let sharingShort=false;
  async function shareShortRoute() {
    if(sharingShort)return;
    sharingShort=true;
    try {
      const data=shortSnapshot(), api=shortApi();
      if(!window.confirm('現在の局面・ルート・使用カード定義（メモを含む）を外部サービスに保存します。リンクを知っている人は閲覧できます。共有しますか？'))return;
      const res=await fetch(api+'/api/share',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',signal:AbortSignal.timeout(20000)});
      const result=await res.json();
      if(!res.ok||!/^[A-Za-z0-9_-]{12}$/.test(result.id??''))throw new Error(result.error??'共有に失敗しました。');
      const url=location.origin+location.pathname+'#r='+result.id;
      try{await navigator.clipboard.writeText(url);toast('短縮共有URLをコピーしました');}catch{openDialog('share',url);}
    } catch(e){toast('短縮共有: '+e.message);}
    finally{sharingShort=false;}
  }
  async function loadShortRoute(id) {
    if(!/^[A-Za-z0-9_-]{12}$/.test(id))throw new Error('共有IDが不正です。');
    const res=await fetch(shortApi()+'/api/share/'+id,{credentials:'omit',signal:AbortSignal.timeout(20000)});
    const data=await res.json();
    if(!res.ok)throw new Error(data.error??'読み込み失敗');
    return ShortShareValidation.validate(data);
  }
  async function openShortRoute(obj, direct = false) {
    if(!direct && !await confirmLeaveCurrent())return false;
    const before=snapshot(), previousId=store.selectedId;
    store.selectedId='';
    if(!persist()){store.selectedId=previousId;return false;}
    try{
      applyData(obj.d,'共有ルートを読み込みました');
      renderBar();
      toast('共有ルートを読み込みました',()=>{applyData(before,'元に戻しました');store.selectedId=previousId;persist();renderBar();});
      return true;
    }catch(e){store.selectedId=previousId;persist();applyData(before,'元に戻しました');renderBar();throw e;}
  }
  async function parseShared(text) {
    const code = (text.includes('#s=') ? text.split('#s=')[1] : text).trim();
    if (!code) throw new Error('URLが空です');
    const obj = await decode(code);
    if (obj?.v !== 1 || typeof obj.n !== 'string' || !obj.d?.scenario) throw new Error('共有データの形式が違います');
    if ((obj.d.routes?.length ?? 0) > 30 || (obj.d.cards?.length ?? 0) > 200) throw new Error('共有データが大きすぎます');
    return obj;
  }
  async function importShared(obj) {
    if (!await confirmLeaveCurrent()) return false;
    const before = snapshot();
    const previousId = store.selectedId;
    const name = store.sets.some((s) => s.name === obj.n) ? `${obj.n} (共有)` : obj.n;
    const previousStore = structuredClone(store);
    const s = addSet(name, obj.d);
    if (!persist()) { store = previousStore; return false; }
    applyData(s.data, `共有セット「${name}」を追加しました`);
    baseline[s.id] = signature(snapshot()); renderBar();
    toast(`共有セット「${name}」を追加して開きました`, () => {
      applyData(before, '元に戻しました');
      store.sets = store.sets.filter((entry) => entry.id !== s.id);
      store.selectedId = previousId; persist(); renderBar();
    });
    return true;
  }

  // ---- ダイアログ ----
  const dlg = el('dialog'); dlg.id = 'set-dialog';
  const title = el('h2'), input = el('input'), area = el('textarea'), note = el('p'), err = el('p');
  err.style.color = '#b3261e'; input.setAttribute('aria-label', 'セット名');
  const okBtn = el('button', 'OK', 'primary'), cancelBtn = el('button', 'キャンセル');
  okBtn.type = cancelBtn.type = 'button';
  const row = el('div', undefined, 'button-row'); row.append(cancelBtn, okBtn);
  dlg.append(title, input, area, note, err, row); document.body.append(dlg);
  cancelBtn.onclick = () => dlg.close();
  let onOk = null;
  okBtn.onclick = async () => { err.textContent = ''; try { if (await onOk()) dlg.close(); } catch (e) { err.textContent = e.message; } };
  input.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); okBtn.click(); } };

  function openDialog(mode, extra) {
    input.hidden = area.hidden = note.hidden = true; err.textContent = ''; okBtn.hidden = false; okBtn.textContent = 'OK';
    if (mode === 'new' || mode === 'rename') {
      title.textContent = mode === 'new' ? '新規保存' : '名前を変更';
      input.hidden = false; input.value = mode === 'new' ? `セット${store.sets.length + 1}` : current().name;
      onOk = () => {
        const name = input.value.trim(); if (!name) throw new Error('名前を入力してください');
        const before = structuredClone(store);
        if (mode === 'new') { const s = addSet(name, snapshot()); s.sig = signature(s.data); }
        else current().name = name;
        if (!persist()) { store = before; throw new Error('保存に失敗しました。もう一度お試しください。'); }
        if (mode === 'new') toast(`「${name}」を保存しました`);
        renderBar(); return true;
      };
    } else if (mode === 'import') {
      title.textContent = '共有URLから追加'; area.hidden = false; area.readOnly = false; area.value = ''; area.placeholder = '共有URLを貼り付け';
      okBtn.textContent = '追加して開く';
      onOk = async () => {
        const value = area.value.trim();
        const short = /#r=([A-Za-z0-9_-]{12})$/.exec(value);
        return short ? openShortRoute(await loadShortRoute(short[1])) : importShared(await parseShared(value));
      };
    } else if (mode === 'share') {
      title.textContent = '共有URL'; area.hidden = false; area.readOnly = true; area.value = extra; okBtn.hidden = true; cancelBtn.textContent = '閉じる';
      note.hidden = false; note.textContent = '自動コピーできませんでした。選択してコピーしてください。';
    } else if (mode === 'incoming-route') {
      title.textContent = '共有ルート「'+extra.n+'」';
      note.hidden=false; note.textContent='現在の作業内容と切り替えます。保存済みセットやカード倉庫は上書きしません。';
      okBtn.textContent='読み込む'; onOk=()=>openShortRoute(extra);
    } else if (mode === 'incoming') {
      title.textContent = `共有セット「${extra.n}」`;
      okBtn.textContent = '追加して開く'; onOk = () => importShared(extra);
    }
    if (mode !== 'share') cancelBtn.textContent = 'キャンセル';
    dlg.showModal();
    if (!input.hidden) { input.focus(); input.select(); } else if (!area.hidden) area.focus();
    if (mode === 'share') area.select();
  }

  // ---- バックアップ(全データJSON)にセットを含める ----
  let exporting = false;
  $('export-json')?.addEventListener('click', () => { exporting = true; setTimeout(() => { exporting = false; }, 0); }, true);
  const baseCollect = collectSaveData;
  collectSaveData = function () {
    const data = baseCollect.apply(this, arguments);
    if (exporting) data.sets = structuredClone(store);
    return data;
  };
  const baseRestore = restoreState;
  restoreState = function (data) {
    const result = baseRestore.apply(this, arguments);
    const incoming = data?.sets?.sets;
    if (Array.isArray(incoming)) {
      const known = new Set(store.sets.map((s) => s.id));
      const fresh = incoming.filter((s) => s?.id && s.name && s.data?.scenario && !known.has(s.id));
      store.sets.push(...fresh);
      if (fresh.length) { persist(); renderBar(); toast(`バックアップからセット${fresh.length}件を追加しました`); }
    }
    return result;
  };

  // ---- 起動時 ----
  if (!localStorage.getItem(MIGRATED)) {
    if (store.sets.length === 0 && state.scenePresets?.length) {
      for (const p of state.scenePresets) store.sets.push({ id: uuid(), name: p.name, sig: null, updatedAt: Date.now(), data: { scenario: structuredClone(p.scenario), externalOrder: [...p.externalOrder], routes: null, cards: [] } });
      persist();
    }
    try { localStorage.setItem(MIGRATED, '1'); } catch {}
  }
  let corrected = false;
  for (const set of store.sets) {
    if (set.data && Number(set.data.cardDefaultsRevision ?? 0) < SCORE_CARD_DEFAULTS_REVISION) {
      set.data = migrateSetCardDefaults(set.data);
      corrected = true;
    }
  }
  if (corrected) persist();
  renderBar();
  if (location.hash.startsWith('#r=')) {
    loadShortRoute(location.hash.slice(3)).then(obj=>openShortRoute(obj,true)).catch(e=>toast('短縮共有URL: '+e.message));
  } else if (location.hash.startsWith('#s=')) {
    const hash = location.hash;
    history.replaceState(null, '', location.pathname + location.search);
    parseShared(hash).then((obj) => openDialog('incoming', obj)).catch((e) => toast('共有URLを読み込めませんでした: ' + e.message));
  }
})();
