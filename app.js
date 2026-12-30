const {blankConfig, ensureVariants, resolveCard} = RouteCardModel;
const $ = (id) => document.getElementById(id);
let STORAGE_KEY = 'last-turn-route-tool:v1';
const IMPORT_BACKUP_KEY = 'last-turn-route-tool:before-import';
const ATTRIBUTES = ['vo', 'da', 'vi'];
const ATTRIBUTE_LABELS = { vo: 'Vo', da: 'Da', vi: 'Vi' };
const CARD_KIND_LABELS = { active: 'アクティブ', mental: 'メンタル', trouble: 'トラブル', drink: 'その他' };

const EFFECT_TYPES = [
  { value: 'score', label: 'パラメータ+' },
  { value: 'goodScore', label: '好調の%分パラメータ' },
  { value: 'concentration', label: '集中+' },
  { value: 'good', label: '好調+' },
  { value: 'superGood', label: '絶好調ターン増減' },
  { value: 'paramBoost', label: 'パラメ増加%+' },
  { value: 'concGainBoost', label: '集中増加%+' },
  { value: 'concGainAdd', label: '集中増加量追加' },
  { value: 'concScoreBoost', label: '集中強化%+' },
];

const EXTERNAL_EFFECTS = [
  { id: 'negai', label: '願いの力' },
  { id: 'entertainment', label: '至高のエンタメ' },
  { id: 'natsuya', label: '夏夜' },
];
const DEFAULT_EXTERNAL_ORDER = EXTERNAL_EFFECTS.filter((effect) => effect.id !== 'natsuya').map((effect) => effect.id);

const CONC_SCORE_SLOTS = [
  { id: 'initial-conc-score-boost', turns: 1, fresh: false },
  { id: 'initial-conc-score-boost-2', turns: 2, fresh: false },
  { id: 'initial-conc-score-boost-3', turns: 3, fresh: false },
  { id: 'initial-conc-score-boost-3-fresh', turns: 3, fresh: true },
];

const SCENARIO_INPUT_IDS = [
  'good-gain-boost-fresh',
  'conc-gain-boost-fresh',
  ...CONC_SCORE_SLOTS.map(slot => slot.id),
  'previous-score', 'remaining-turns', 'initial-concentration', 'initial-good', 'initial-param-boost',
  'initial-conc-gain-boost', 'conc-gain-boost-turns', 'initial-good-gain-boost', 'good-gain-boost-turns', 'initial-super-good-turns',
  'vo-multiplier', 'da-multiplier', 'vi-multiplier', 'scenario-memo',
];

function uuid() {
  return crypto.randomUUID();
}

function makeEffect(overrides = {}) {
  return {
    id: uuid(), type: 'score', value: 0, count: 1, concRate: 1, goodRate: 1,
    upgradeEnabled: false, upgradeValue: 0, upgradeCount: 1, upgradeConcRate: 1, upgradeGoodRate: 1,
    ...overrides,
  };
}

function makeReservedEffect(overrides = {}) {
  return makeEffect({
    delay: 1, repeat: 1, interval: 1,
    upgradeDelay: 1, upgradeRepeat: 1, upgradeInterval: 1,
    ...overrides,
  });
}

function makeDefaultCards() {
  if (typeof INITIAL_CARD_DEFINITIONS !== 'undefined') return applyScoreCardDefaults({ cards: [...structuredClone(INITIAL_CARD_DEFINITIONS.cards),...['ed','roar','michi','cm'].map(t=>searchSpecialCard('search-character:'+t)),sleepRouteCard()] }).cards;
  const cards = [
    {
      id: uuid(), name: '存在感', kind: 'mental', ljReaction: true, preEffects: [],
      effects: [makeEffect({ type: 'good', value: -1 }), makeEffect({ type: 'concentration', value: 5 })],
    },
    {
      id: uuid(), name: 'シュプ++', kind: 'active', ljReaction: false, preEffects: [],
      effects: [makeEffect({ type: 'score', value: 12 }), makeEffect({ type: 'good', value: 3 })],
    },
    {
      id: uuid(), name: 'シュプ', kind: 'active', ljReaction: false, preEffects: [],
      effects: [makeEffect({ type: 'score', value: 6 }), makeEffect({ type: 'good', value: 3 })],
    },
    {
      id: uuid(), name: '情熱ターン', kind: 'active', ljReaction: true, preEffects: [],
      effects: [makeEffect({ type: 'score', value: 18 }), makeEffect({ type: 'concentration', value: 4 })],
    },
    {
      id: uuid(), name: '道筋', kind: 'mental', ljReaction: true, preEffects: [],
      effects: [makeEffect({ type: 'good', value: -1 }), makeEffect({ type: 'concentration', value: 9 })],
    },
    { id: uuid(), name: '夏夜', kind: 'active', ljReaction: false, preEffects: [], effects: [], reservedEffects: [] },
    {
      id: uuid(), name: 'センブリ', kind: 'drink', ljReaction: false, preEffects: [],
      effects: [makeEffect({ type: 'paramBoost', value: 10 })],
    },
    {
      id: uuid(), name: '破竹の勢い', kind: 'mental', ljReaction: false, preEffects: [],
      effects: [makeEffect({ type: 'concentration', value: 5, upgradeEnabled: true, upgradeValue: 7 })],
      reservedEffects: [makeReservedEffect({
        type: 'score', value: 5, delay: 1, repeat: 3, interval: 1,
        upgradeEnabled: true, upgradeValue: 5, upgradeRepeat: 4,
      })],
    },
    {
      id: uuid(), name: '魅惑のパフォーマンス', kind: 'active', ljReaction: false, preEffects: [], effects: [],
      reservedEffects: [
        makeReservedEffect({ type: 'score', value: 38, delay: 1, upgradeEnabled: true, upgradeValue: 47 }),
        makeReservedEffect({ type: 'score', value: 21, delay: 2, goodRate: 2 }),
      ],
    },
    {
      id: uuid(), name: '成就', kind: 'active', ljReaction: false, preEffects: [],
      effects: [makeEffect({ type: 'good', value: 4, upgradeEnabled: true, upgradeValue: 7 })],
      reservedEffects: [makeReservedEffect({ type: 'score', value: 32, delay: 1, upgradeEnabled: true, upgradeValue: 40 })],
    },
  ];
  const catalog = RouteCardModel.makeCatalog();
  for (const card of cards) {
    if (['破竹の勢い', '魅惑のパフォーマンス', '成就'].includes(card.name)) catalog.push(ensureVariants({ reservedEffects: [], ...card }));
  }
  return catalog;

}

const SPECIAL_CHARACTERS = {
 shuki:'しゅきことね',tsubame:'アンバランス燕',misuzu:'水着美鈴',ed:'ED佑芽',
 gamu:'がむしゃらことね',hiro:'コントラスト広',christmas:'クリ佑芽',sumika:'桜清夏',
 roar:'Roar星南',michi:'みちなる千奈',lj:'LJ清夏',cm:'CM咲季',cmTsubame:'CM燕',starmine:'スターマイン美鈴'
};
function normalizeSpecialCharacter(raw) {
 if(!raw||!Object.hasOwn(SPECIAL_CHARACTERS,raw.type))return null;
 const type=raw.type,enhanced=raw.enhanced===true;
 const maximum={tsubame:3,gamu:2,christmas:2,roar:enhanced?5:4,lj:3,cm:3}[type]??0;
 return {type,enhanced,loop:raw.loop===true,count:clampInt(raw.count,0,['ed','tsubame','cmTsubame'].includes(type)?2:1,0),
  remaining:['roar','christmas'].includes(type)?maximum:clampInt(raw.remaining,0,maximum,type==='lj'&&!enhanced?2:maximum),passiveRemaining:clampInt(raw.passiveRemaining,0,2,2),
  doubled:raw.doubled===true,passive:raw.passive!==false,excluded:clampInt(raw.excluded,0,999,0),
  hpNeeded:clampInt(raw.hpNeeded,1,999,1),legend:raw.legend!==false,
  ...(type==='starmine'?{starMineTurns:clampInt(raw.starMineTurns,0,4,0)}:{}),
  ljTurns:(Array.isArray(raw.ljTurns)?raw.ljTurns:[]).slice(0,3).map(x=>clampInt(x,0,5,0))};
}
function searchSpecialCard(id) {
 const data={
  'search-character:misuzu':['波間に揺れる光','active',[['concentration',-1]],[['score',7,2]],[]],
  'search-character:ed':['狂い咲け！','active',[],[['concentration',1]],[['concentration',3]]],
  'search-character:roar':['獲物はあなた','active',[],[['concentration',4]],[['concentration',6]]],
  'search-character:cm':['軽い足取り','active',[],[['score',6],['good',2]],[['score',9],['good',3]]],
  'search-character:michi':['どきどきはそのまま','active',[['good',-2]],[['concentration',2]],[['concentration',2]]]
 }[id];
 if(!data)return null;
 const [name,kind,pre,body,plus]=data;
 const effect=(a,i)=>({id:id+':'+i,type:a[0],value:a[1],count:1,concRate:a[2]??1,goodRate:1});
 const effects=body.map((a,i)=>effect(a,i));
 const variants={plus:plus.map((a,i)=>({effectId:effects[i].id,field:'value',mode:'set',value:a[1]})),customs:[],enhancements:[]};
 if(id==='search-character:cm'){
  effects.push({...effect(['concentration',2],2),count:0});
  for(let score=0;score<=3;score++)for(let good=0;good<=3;good++)for(let conc=0;conc<=1;conc++){
   if(score+good+conc<1||score+good+conc>3)continue;
   const patches=[],labels=[];
   if(score){const value=[15,21,39][score-1];patches.push({effectId:effects[0].id,field:'value',mode:'set',value});labels.push('パラメータ'+value);}
   if(good){const value=[4,5,7][good-1];patches.push({effectId:effects[1].id,field:'value',mode:'set',value});labels.push('好調'+value);}
   if(conc){patches.push({effectId:effects[2].id,field:'count',mode:'set',value:1});labels.push('集中+2');}
   variants.customs.push({id:'cm-'+score+'-'+good+'-'+conc,name:labels.join('・'),patches});
  }
 }
 return {id,name,kind,preEffects:pre.map((a,i)=>effect(a,'cost'+i)),effects,reservedEffects:[],endTurnEffects:[],variants};
}


function sleepRouteCard(){return {id:'search-result:sleep',name:'眠気',kind:'trouble',preEffects:[],effects:[],reservedEffects:[],endTurnEffects:[],variants:{plus:[],customs:[],enhancements:[]}};}
function calculatorSpecialLegacy(x) {
  return { tsubameActivations:x.type==='tsubame'?x.passiveRemaining:0,
    sumikaPitem:{enabled:x.type==='sumika',count:x.type==='sumika'?x.count:0},
    misuzuEnabled:x.type==='misuzu',misuzuPitemEnhanced:x.type==='misuzu'&&x.enhanced };
}
function defaultScenario() {
  return {
    previousScore: 0,
    showFinalScore: false,
    remainingTurns: 1,
    concentration: 125,
    good: 74,
    paramBoost: 60,
    timedParamBoostRows: [],
    concGainBoost: 50,
    goodGainBoost: 0,
    concGainBoostTurns: 1,
    concGainBoostFresh: false,
    goodGainBoostTurns: 1,
    goodGainBoostFresh: false,
    concScoreBoost: 0,
    concScoreBoostTurns: 1,
    concScoreBoostRows: CONC_SCORE_SLOTS.map(({ turns, fresh }) => ({ percent: 0, turns, fresh })),
    initialSuperGoodTurns: 0,
    multipliers: { vo: 4300, da: 4300, vi: 4300 },
    memo: '',
    negai: { enabled: true, concentration: 1 },
    entertainment: { enabled: false, enhanced: false, score: 4, concRate: 1, national: false },
    natsuya: { enabled: true, remaining: 3, interval: 5, score: 4 },
    lj: { enabled: true, score: 14, concRate: 1.5, national: false },
    ljPitem: { enabled: true, activeRemaining: 1, uses: 1, concGainBoost: 25 },
    tenshin: { enabled: false },
    kyakkou: { enabled: false, upgradeLevel: 0, enhanced: false, national: false, count: 0 },
    sumikaPitem: { enabled: false, count: 0 },
    tsubameActivations: 0,
    misuzuEnabled: false,
    misuzuPitemEnhanced: false,
    concGainAddRows: [],
    carryInCards: [],
  };
}

function makeRoute(name, remainingTurns = 1) {
  return {
    id: uuid(),
    name,
    memo: '',
    turns: Array.from({ length: remainingTurns }, () => ({ attribute: 'vo', cardIds: [], upgraded: [] })),
  };
}

function makeDefaultState() {
  const cards = makeDefaultCards();
  if (typeof INITIAL_TOOL_DEFAULTS !== 'undefined') {
    const initial = structuredClone(INITIAL_TOOL_DEFAULTS);
    Object.assign(initial.scenario, { concScoreBoost: 0, concScoreBoostTurns: 1, concScoreBoostRows: defaultScenario().concScoreBoostRows });
    return { ...readSavedData({ version: 8, cards, ...initial }), cards };
  }
  const route = makeRoute('ルート1', 1);
  route.turns[0].cardIds = ['存在感', '道筋', '情熱ターン', 'シュプ'].map(name => cards.find(c => c.name === name).id);
  route.turns[0].configs = route.turns[0].cardIds.map((id, i) => ({ ...blankConfig(), enhancement: i === 3 ? 'double' : '' }));
  return {
    cards,
    scenario: defaultScenario(),
    scenePresets: [],
    externalOrder: [...DEFAULT_EXTERNAL_ORDER],
    routes: [route],
    selectedCardId: cards[0].id,
    selectedRouteId: route.id,
    selectedResultRouteId: route.id,
    selectedScenePresetId: '',
    activeStep: 1,
    logDetail: false,
  };
}

let state = makeDefaultState();
let isRestoring = false;
let saveTimer = null;
let latestResults = [];
let cardEditorOpen = false;
let cardManagerOpen = false;
let routeEditTarget = null;

function clampInt(value, min, max, fallback) {
  const number = Math.floor(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function number(value, fallback = 0) {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

function fmt(value, digits = 0) {
  const normalized = Math.abs(value) < 0.000001 ? 0 : value;
  return normalized.toLocaleString('ja-JP', { maximumFractionDigits: digits });
}

function signed(value, suffix = '') {
  return `${value >= 0 ? '+' : ''}${fmt(value, 2)}${suffix}`;
}

function option(value, label, selected = false) {
  const node = document.createElement('option');
  node.value = value;
  node.textContent = label;
  node.selected = selected;
  return node;
}

function button(text, className, onClick) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = text;
  if (className) node.className = className;
  node.addEventListener('click', onClick);
  return node;
}

function getRouteCards() {
  const overrides = new Map((state.setCards ?? []).map(card => [card.id, card]));
  return [...state.cards.filter(card => !overrides.has(card.id)), ...overrides.values()];
}

function getLibraryCard(id) {
  return state.cards.find(card => card.id === id) ?? null;
}

function getCard(id) {
  return (state.setCards ?? []).find(card => card.id === id) ?? state.cards.find((card) => card.id === id) ?? null;
}

function getSelectedRoute() {
  return state.routes.find((route) => route.id === state.selectedRouteId) ?? state.routes[0] ?? null;
}

function normalizeEffect(raw = {}) {
  const value = number(raw.value);
  const count = Math.max(0, Math.floor(number(raw.count, 1)));
  const concRate = number(raw.concRate, 1);
  const goodRate = number(raw.goodRate ?? raw.goodMultRate, 1);
  return {
    ...raw,
    id: raw.id || uuid(),
    type: raw.type || 'score',
    value,
    count,
    concRate,
    goodRate,
    upgradeEnabled: Boolean(raw.upgradeEnabled),
    upgradeValue: number(raw.upgradeValue, value),
    upgradeCount: Math.max(1, Math.floor(number(raw.upgradeCount, count))),
    upgradeConcRate: number(raw.upgradeConcRate, concRate),
    upgradeGoodRate: number(raw.upgradeGoodRate, goodRate),
  };
}

function normalizeReservedEffect(raw = {}) {
  const effect = normalizeEffect(raw);
  const delay = clampInt(raw.delay, 1, 99, 1);
  const repeat = clampInt(raw.repeat, 1, 99, 1);
  const interval = clampInt(raw.interval, 1, 99, 1);
  return {
    ...effect,
    delay,
    repeat,
    interval,
    upgradeDelay: clampInt(raw.upgradeDelay, 1, 99, delay),
    upgradeRepeat: clampInt(raw.upgradeRepeat, 1, 99, repeat),
    upgradeInterval: clampInt(raw.upgradeInterval, 1, 99, interval),
  };
}

function normalizeCards(rawCards, addGamu = true) {
  if (!Array.isArray(rawCards) || rawCards.length === 0) return makeDefaultCards();
  const normalized = rawCards.map((raw = {}) => ({
    ...raw,
    id: raw.id || uuid(),
    name: raw.name || '無名カード',
    kind: ['active', 'mental', 'trouble', 'drink'].includes(raw.kind) ? raw.kind : 'active',
    ljReaction: Boolean(raw.ljReaction),
    preEffects: Array.isArray(raw.preEffects) ? raw.preEffects.map(normalizeEffect) : [],
    effects: Array.isArray(raw.effects) ? raw.effects.map(normalizeEffect) : [],
    reservedEffects: Array.isArray(raw.reservedEffects) ? raw.reservedEffects.map(normalizeReservedEffect) : [],
    ...(Array.isArray(raw.endTurnEffects) ? { endTurnEffects: raw.endTurnEffects.map(normalizeEffect) } : {}),
  }));
  for (const card of addGamu ? [...GAMU_ROUTE_CARDS,...['ed','roar','michi','cm'].map(t=>searchSpecialCard('search-character:'+t)),sleepRouteCard()] : []) if (!normalized.some(c => c.id === card.id)) normalized.push(structuredClone(card));
  return normalized;
}

function addReservedCardDefaults(cards) {
  const names = new Set(['破竹の勢い', '魅惑のパフォーマンス', '成就','楽観的','深呼吸']);
  makeDefaultCards().filter((card) => names.has(card.name)).forEach((card) => {
    if (!cards.some((existing) => existing.name === card.name)) cards.push(card);
  });
  return cards;
}

function normalizeCardIds(rawIds, cards) {
  if (!Array.isArray(rawIds)) return [];
  return rawIds.map((entry) => {
    if (cards.some((card) => card.id === entry)) return entry;
    return cards.find((card) => card.name === entry)?.id ?? null;
  }).filter(Boolean);
}

function normalizeExternalOrder(rawOrder) {
  const normalized = Array.isArray(rawOrder)
    ? rawOrder.filter((id) => DEFAULT_EXTERNAL_ORDER.includes(id))
    : [];
  DEFAULT_EXTERNAL_ORDER.forEach((id) => {
    if (!normalized.includes(id)) normalized.push(id);
  });
  return normalized;
}

function normalizeScenePresets(rawPresets) {
  if (!Array.isArray(rawPresets)) return [];
  const usedIds = new Set();
  return rawPresets.map((raw, index) => {
    const fallbackId = uuid();
    const requestedId = raw?.id || fallbackId;
    const id = usedIds.has(requestedId) ? fallbackId : requestedId;
    usedIds.add(id);
    return {
      id,
      name: String(raw?.name || `局面${index + 1}`).trim() || `局面${index + 1}`,
      scenario: normalizeScenario(raw?.scenario),
      externalOrder: normalizeExternalOrder(raw?.externalOrder),
    };
  });
}

function scenarioFromV1(inputs = {}, memo = '') {
  const defaults = defaultScenario();
  const legacyMultiplier = number(inputs['turn-multiplier'], 4300);
  return {
    ...defaults,
    remainingTurns: 1,
    concentration: number(inputs['initial-concentration'], defaults.concentration),
    good: number(inputs['initial-good'], defaults.good),
    paramBoost: number(inputs['initial-param-boost'], defaults.paramBoost),
    concGainBoost: number(inputs['initial-conc-gain-boost'], defaults.concGainBoost),
    goodGainBoost: number(inputs['initial-good-gain-boost'], defaults.goodGainBoost),
    concGainBoostTurns: clampInt(inputs['conc-gain-boost-turns'], 0, 99, 1),
    concGainBoostFresh: Boolean(inputs['conc-gain-boost-fresh']),
    goodGainBoostTurns: clampInt(inputs['good-gain-boost-turns'], 0, 99, 1),
    goodGainBoostFresh: Boolean(inputs['good-gain-boost-fresh']),
    concScoreBoost: number(inputs['initial-conc-score-boost'], defaults.concScoreBoost),
    concScoreBoostTurns: clampInt(inputs['conc-score-boost-turns'], 0, 99, 1),
    initialSuperGoodTurns: clampInt(inputs['initial-super-good-turns'],0,99,0),
    multipliers: { vo: legacyMultiplier, da: legacyMultiplier, vi: legacyMultiplier },
    memo,
    negai: {
      enabled: inputs['negai-enabled'] ?? defaults.negai.enabled,
      concentration: number(inputs['negai-conc'], defaults.negai.concentration),
    },
    entertainment: {
      enabled: inputs['entertainment-enabled'] ?? defaults.entertainment.enabled,
      enhanced: number(inputs['entertainment-score'], 4) >= 5,
      score: 4,
      concRate: 1,
      national: inputs['entertainment-national'] ?? defaults.entertainment.national,
    },
    natsuya: {
      enabled: inputs['natsuya-enabled'] ?? defaults.natsuya.enabled,
      remaining: clampInt(inputs['natsuya-remaining'], 1, 999, defaults.natsuya.remaining),
      interval: 5,
      score: 4,
    },
    lj: {
      enabled: inputs['lj-enabled'] ?? defaults.lj.enabled,
      score: number(inputs['lj-score'], defaults.lj.score),
      concRate: number(inputs['lj-conc-rate'], defaults.lj.concRate),
      national: inputs['lj-national'] ?? defaults.lj.national,
    },
    ljPitem: {
      enabled: inputs['lj-pitem-enabled'] ?? defaults.ljPitem.enabled,
      activeRemaining: clampInt(inputs['lj-pitem-active-remaining'], 1, 999, defaults.ljPitem.activeRemaining),
      uses: clampInt(inputs['lj-pitem-uses'], 0, 999, defaults.ljPitem.uses),
      concGainBoost: number(inputs['lj-pitem-conc-gain-boost'], defaults.ljPitem.concGainBoost),
    },
  };
}

function normalizeTimedParamBoostRows(raw = {}) {
  return (Array.isArray(raw.timedParamBoostRows)?raw.timedParamBoostRows:[]).slice(0,99).map(row=>{const source=['senburi','boost'].includes(row?.source)?row.source:'custom';return {source,percent:source==='senburi'?10:source==='boost'?30:clampInt(row?.percent,0,9999,10),turns:clampInt(row?.turns,1,99,1),fresh:row?.fresh===true};});
}
function entertainmentUpgradeLevel(setting={}) {
  setting??={};
  return clampInt(setting.upgradeLevel??(setting.enhanced===false?0:number(setting.score,4)>=6?2:setting.enhanced||number(setting.score,4)>=5?1:0),0,2,0);
}
function natsuyaUpgradeLevel(setting={}) {
  setting??={};
  return clampInt(setting.upgradeLevel??(number(setting.score,4)>=5?2:1),1,2,1);
}
function entertainmentScore(setting) {return 4+entertainmentUpgradeLevel(setting);}
function natsuyaScore(setting) {return 3+natsuyaUpgradeLevel(setting);}
function normalizeScenario(raw = {}) {
  const defaults = defaultScenario();
  const remainingTurns = clampInt(raw.remainingTurns, 1, 10, 1);
  const rawEntertainment = raw.entertainment ?? {};
  const special=normalizeSpecialCharacter(raw.specialCharacter);
  return {
    ...defaults,
    ...raw,
    specialCharacter:special,
    roarInitialCost:raw.roarInitialCost!==false,
    hiroTriggerRemaining:clampInt(raw.hiroTriggerRemaining,0,9,0)<remainingTurns?clampInt(raw.hiroTriggerRemaining,0,9,0):0,
    remainingTurns,
    previousScore: Math.max(0, Math.floor(number(raw.previousScore, 0))),
    showFinalScore: Boolean(raw.showFinalScore),
    concentration: number(raw.concentration, defaults.concentration),
    good: number(raw.good, defaults.good),
    paramBoost: number(raw.paramBoost, defaults.paramBoost),
    timedParamBoostRows: normalizeTimedParamBoostRows(raw),
    concGainBoost: number(raw.concGainBoost, defaults.concGainBoost),
    goodGainBoost: number(raw.goodGainBoost, defaults.goodGainBoost),
    concGainBoostTurns: clampInt(raw.concGainBoostTurns, 0, 99, defaults.concGainBoostTurns),
    concGainBoostFresh: Boolean(raw.concGainBoostFresh),
    goodGainBoostTurns: clampInt(raw.goodGainBoostTurns, 0, 99, defaults.goodGainBoostTurns),
    goodGainBoostFresh: Boolean(raw.goodGainBoostFresh),
    concScoreBoostRows: normalizeConcScoreRows(raw),
    concScoreBoost: normalizeConcScoreRows(raw)[0].percent,
    concScoreBoostTurns: normalizeConcScoreRows(raw)[0].turns,
    initialSuperGoodTurns: clampInt(raw.initialSuperGoodTurns, 0, 99, 0),
    multipliers: {
      vo: number(raw.multipliers?.vo, defaults.multipliers.vo),
      da: number(raw.multipliers?.da, defaults.multipliers.da),
      vi: number(raw.multipliers?.vi, defaults.multipliers.vi),
    },
    tenshin: { enabled: Boolean(raw.tenshin?.enabled) },
    kyakkou: {
      enabled: Boolean(raw.kyakkou?.enabled),
      upgradeLevel: clampInt(raw.kyakkou?.upgradeLevel, 0, 2, raw.kyakkou?.enhanced ? 1 : 0),
      enhanced: clampInt(raw.kyakkou?.upgradeLevel, 0, 2, raw.kyakkou?.enhanced ? 1 : 0) > 0,
      national: Boolean(raw.kyakkou?.national), count: clampInt(raw.kyakkou?.count, 0, 1, 0),
    },
    negai: { ...defaults.negai, ...(raw.negai ?? {}) },
    entertainment: {
      ...defaults.entertainment,
      ...rawEntertainment,
      upgradeLevel:entertainmentUpgradeLevel(rawEntertainment),
      enhanced:entertainmentUpgradeLevel(rawEntertainment)>0,
      score: entertainmentScore(rawEntertainment),
      concRate: 1,
    },
    natsuya: { ...defaults.natsuya, ...(raw.natsuya ?? {}),upgradeLevel:natsuyaUpgradeLevel(raw.natsuya),score:natsuyaScore(raw.natsuya) },
    lj: { ...defaults.lj, ...(raw.lj ?? {}) },
    ljPitem: { ...defaults.ljPitem, ...(raw.ljPitem ?? {}) },
    sumikaPitem: {
      enabled: raw.sumikaPitem?.enabled === true,
      count: clampInt(raw.sumikaPitem?.count, 0, 1, 0),
    },
    tsubameActivations: clampInt(raw.tsubameActivations, 0, 2, 0),
    misuzuEnabled: Boolean(raw.misuzuEnabled),
    misuzuPitemEnhanced: raw.misuzuPitemEnhanced === true,
    ...(special?calculatorSpecialLegacy(special):{}),
    concGainAddRows: Array.isArray(raw.concGainAddRows)?raw.concGainAddRows.map(row=>({value:clampInt(row?.value,0,999,0),turns:clampInt(row?.turns,1,99,4),fresh:Boolean(row?.fresh)})).filter(row=>row.value>0):[],
    carryInCards: Array.isArray(raw.carryInCards) ? raw.carryInCards.map((item = {}) => ({
      id: item.id || uuid(),
      cardId: String(item.cardId || ''),
      upgraded: Boolean(item.upgraded),
      config: item.config ? structuredClone(item.config) : undefined,
      usedAtRemaining: clampInt(item.usedAtRemaining, 1, 99, remainingTurns + 1),
      ...(item.reservedTurns == null ? {} : {
        reservedTurns: clampInt(item.reservedTurns, 0, 99, 0),
        skipStartTurn: Boolean(item.skipStartTurn),
      }),
    })) : [],
  };
}

function normalizeRoutes(rawRoutes, cards, remainingTurns) {
  if (!Array.isArray(rawRoutes)) return [makeRoute('ルート1', remainingTurns)];
  return rawRoutes.map((raw, routeIndex) => {
    const rawTurns = Array.isArray(raw.turns) ? raw.turns : [];
    const savedTurns = [...(Array.isArray(raw.hiddenTurns) ? raw.hiddenTurns : []), ...rawTurns];
    const turns = savedTurns.map((turn) => {
      const cardIds = normalizeCardIds(turn?.cardIds, cards);
      const rawUpgraded = Array.isArray(turn?.upgraded) ? turn.upgraded : [];
      return {
        attribute: ATTRIBUTES.includes(turn?.attribute) ? turn.attribute : 'vo',
        cardIds,
        upgraded: cardIds.map((_, index) => Boolean(rawUpgraded[index])),
        configs: cardIds.map((_, index) => turn.configs?.[index] ? structuredClone(turn.configs[index]) : null),
      };
    });
    const hiddenTurns = turns.splice(0, Math.max(0, turns.length - remainingTurns));
    while (turns.length < remainingTurns) turns.unshift({ attribute: 'vo', cardIds: [], upgraded: [] });
    return {
      id: raw.id || uuid(),
      name: raw.name || `ルート${routeIndex + 1}`,
      memo: raw.memo ?? '',
      turns,
      ...(hiddenTurns.length ? { hiddenTurns } : {}),
    };
  });
}

function readSavedData(data) {
  if (!data || typeof data !== 'object') throw new Error('JSONの形式が正しくありません。');
  let cards = normalizeCards(data.cards ?? data.cardLibrary);
  if (!Number.isFinite(Number(data.version)) || Number(data.version) < 4) cards = addReservedCardDefaults(cards);
  if (Number(data.version) >= 2 && data.scenario) {
    const scenario = normalizeScenario(data.scenario);
    const setCards = data.setCards?.length ? normalizeCards(data.setCards, false) : [];
    const routes = normalizeRoutes(data.routes, [...cards, ...setCards], scenario.remainingTurns);
    const scenePresets = normalizeScenePresets(data.scenePresets);
    return {
      cards,
      setCards,
      scenario,
      scenePresets,
      routeDefaults: structuredClone(data.routeDefaults ?? {}),
      routes,
      externalOrder: normalizeExternalOrder(data.externalOrder),
      selectedCardId: cards.some((card) => card.id === data.ui?.selectedCardId) ? data.ui.selectedCardId : cards[0]?.id,
      selectedRouteId: routes.some((route) => route.id === data.ui?.selectedRouteId) ? data.ui.selectedRouteId : routes[0]?.id,
      selectedResultRouteId: routes.some((route) => route.id === data.ui?.selectedResultRouteId) ? data.ui.selectedResultRouteId : routes[0]?.id,
      selectedScenePresetId: scenePresets.some((preset) => preset.id === data.ui?.selectedScenePresetId) ? data.ui.selectedScenePresetId : '',
      activeStep: clampInt(data.ui?.activeStep, 1, 3, 1),
      logDetail: Boolean(data.ui?.logDetail),
    };
  }

  const scenario = scenarioFromV1(data.inputs, data.memo);
  const route = makeRoute('ルート1', 1);
  route.memo = data.memo ?? '';
  route.turns[0].cardIds = normalizeCardIds(data.route, cards);
  return {
    cards,
    scenario,
    scenePresets: [],
    routes: [route],
    externalOrder: normalizeExternalOrder(data.externalOrder),
    selectedCardId: cards[0]?.id,
    selectedRouteId: route.id,
    selectedResultRouteId: route.id,
    selectedScenePresetId: '',
    activeStep: 1,
    logDetail: Boolean(data.inputs?.['log-detail']),
  };
}

function legacyInputs() {
  const s = state.scenario;
  return {
    'previous-score': s.previousScore,
    'initial-concentration': s.concentration,
    'initial-good': s.good,
    'initial-param-boost': s.paramBoost,
    'initial-conc-gain-boost': s.concGainBoost,
    'initial-good-gain-boost': s.goodGainBoost,
    'conc-gain-boost-turns': s.concGainBoostTurns,
    'conc-gain-boost-fresh': s.concGainBoostFresh,
    'good-gain-boost-turns': s.goodGainBoostTurns,
    'good-gain-boost-fresh': s.goodGainBoostFresh,
    ...Object.fromEntries(normalizeConcScoreRows(s).flatMap((row, index) => {
      const suffix = index === 0 ? '' : '-' + (index + 1);
      return [['initial-conc-score-boost' + suffix, row.percent], ['conc-score-boost-turns' + suffix, row.turns], ['conc-score-boost-fresh' + suffix, row.fresh]];
    })),
    'turn-multiplier': s.multipliers.vo,
    'initial-super-good-turns': s.initialSuperGoodTurns ?? 0,
    'negai-enabled': s.negai.enabled,
    'negai-conc': s.negai.concentration,
    'entertainment-enabled': s.entertainment.enabled,
    'entertainment-score': entertainmentScore(s.entertainment),
    'entertainment-conc-rate': 1,
    'entertainment-national': s.entertainment.national,
    'natsuya-enabled': s.natsuya.enabled,
    'natsuya-remaining': s.natsuya.remaining,
    'natsuya-interval': 5,
    'natsuya-score': natsuyaScore(s.natsuya),
    'lj-enabled': s.lj.enabled,
    'lj-score': s.lj.score,
    'lj-conc-rate': s.lj.concRate,
    'lj-national': s.lj.national,
    'lj-pitem-enabled': s.ljPitem.enabled,
    'lj-pitem-active-remaining': s.ljPitem.activeRemaining,
    'lj-pitem-uses': s.ljPitem.uses,
    'lj-pitem-conc-gain-boost': s.ljPitem.concGainBoost,
    'log-detail': state.logDetail,
  };
}

function collectSaveData() {
  const selectedRoute = getSelectedRoute();
  return {
    version: 8,
    cardDefaultsRevision: SCORE_CARD_DEFAULTS_REVISION,
    savedAt: new Date().toISOString(),
    cards: structuredClone(state.cards),
    cardLibrary: structuredClone(state.cards),
    setCards: structuredClone(state.setCards ?? []),
    scenario: structuredClone(state.scenario),
    scenePresets: structuredClone(state.scenePresets),
    routes: structuredClone(state.routes),
    externalOrder: [...state.externalOrder],
    ui: {
      selectedCardId: state.selectedCardId,
      selectedRouteId: state.selectedRouteId,
      selectedResultRouteId: state.selectedResultRouteId,
      selectedScenePresetId: state.selectedScenePresetId,
      activeStep: state.activeStep,
      logDetail: state.logDetail,
    },
    // v1系ツールで内容を確認しやすいよう、主要フィールドも残す。
    route: selectedRoute?.turns.flatMap((turn) => turn.cardIds) ?? [],
    memo: state.scenario.memo,
    inputs: legacyInputs(),
  };
}

function collectRouteShareData() {
  const routeId = state.activeStep === 3 ? state.selectedResultRouteId : state.selectedRouteId;
  const route = state.routes.find(item => item.id === routeId) ?? getSelectedRoute();
  if (!route) throw new Error('書き出すルートがありません。');
  const full = collectSaveData();
  const ids = new Set([...route.turns, ...(route.hiddenTurns ?? [])].flatMap(turn => turn.cardIds));
  for (const entry of full.scenario.carryInCards ?? []) ids.add(entry.cardId);
  const cards = structuredClone(getRouteCards().filter(card => ids.has(card.id)));
  return {
    version: full.version, savedAt: full.savedAt, kind: 'route-share', plan: full.plan ?? 'sense',
    cards, scenario: full.scenario, routes: [structuredClone(route)], externalOrder: full.externalOrder,
    ui: { selectedRouteId: route.id, selectedResultRouteId: route.id, selectedCardId: cards[0]?.id, activeStep: 3 },
  };
}

async function exportSelectedRoute() {
  try {
    const data = collectRouteShareData();
    const json = JSON.stringify(data);
    $('save-json').value = json;
    const dialog = $('data-dialog');
    if (!dialog.open) dialog.showModal();
    try {
      await navigator.clipboard.writeText(json);
      setSaveStatus('「' + data.routes[0].name + '」をコピーしました');
    } catch {
      $('save-json').focus(); $('save-json').select();
      setSaveStatus('ルートを書き出しました。選択された内容をコピーできます');
    }
  } catch (error) { setSaveStatus('ルート書き出し失敗: ' + error.message); }
}

function showActionDialog(message, initialValue) {
  if (document.getElementById('action-dialog')) return Promise.resolve(initialValue === undefined ? false : null);
  return new Promise(resolve => {
    const dialog = document.createElement('dialog'); dialog.id = 'action-dialog';
    const title = document.createElement('h2'); title.textContent = '確認';
    const text = document.createElement('p'); text.textContent = message; text.style.whiteSpace = 'pre-line';
    const actions = document.createElement('div'); actions.className = 'button-row'; actions.style.justifyContent = 'flex-end';
    const cancel = button('キャンセル', '', () => dialog.close('cancel'));
    const ok = button('OK', 'primary', () => dialog.close('ok'));
    let input;
    dialog.append(title, text);
    if (initialValue !== undefined) {
      input = document.createElement('input'); input.type = 'text'; input.value = initialValue;
      input.setAttribute('aria-label', message); input.style.width = '100%';
      input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); dialog.close('ok'); } });
      dialog.append(input);
    }
    actions.append(cancel, ok); dialog.append(actions);
    dialog.addEventListener('close', () => {
      const accepted = dialog.returnValue === 'ok';
      const result = input ? (accepted ? input.value : null) : accepted;
      dialog.remove(); resolve(result);
    }, {once:true});
    document.body.append(dialog); dialog.showModal();
    if (input) { input.focus(); input.select(); } else cancel.focus();
  });
}

function setSaveStatus(message) {
  const status = $('save-status');
  clearTimeout(setSaveStatus.timer);
  status.textContent = message;
  status.hidden = /^(作業内容|保存データを復元しました)/.test(message);
  if (!status.hidden && !/失敗/.test(message)) {
    setSaveStatus.timer = setTimeout(() => { status.hidden = true; }, 4000);
  }
}

function saveNow(message = '作業内容を自動保存済み') {
  if (isRestoring) return;
  clearTimeout(saveTimer);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectSaveData()));
    setSaveStatus(`${message} ${new Date().toLocaleTimeString('ja-JP')}`);
  } catch (error) {
    setSaveStatus(`保存失敗: ${error.message}`);
  }
}

function queueSave() {
  if (isRestoring) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveNow('作業内容を自動保存済み'), 180);
}

function restoreState(data) {
  isRestoring = true;
  try {
    state = migrateSavedData(data);
    applyScenarioToInputs();
    $('log-detail').checked = state.logDetail;
    renderAll();
  } finally {
    isRestoring = false;
  }
}

function restoreMissingTemplateCards(data) {
  const savedCards = data.cards ?? data.cardLibrary;
  if (!Array.isArray(savedCards)) return data;
  const retiredId = "aa57d72c-2328-49a3-b192-9ada60671e59";
  const cards = savedCards.filter(card => card.id !== retiredId);
  const present = new Set(cards.map(card => card.id));
  for (const card of makeDefaultCards()) {
    if (!present.has(card.id)) { cards.push(card); present.add(card.id); }
  }
  const cleanScenario = scenario => !scenario ? scenario : {
    ...scenario,
    ...(Array.isArray(scenario.carryInCards) ? {
      carryInCards: scenario.carryInCards.filter(entry => entry.cardId !== retiredId),
    } : {}),
  };
  const routes = data.routes?.map(route => ({ ...route, turns: route.turns?.map(turn => {
    if (!turn.cardIds?.includes(retiredId)) return turn;
    const keep = turn.cardIds.map((id, index) => ({ id, index })).filter(entry => entry.id !== retiredId);
    return { ...turn, cardIds: keep.map(entry => entry.id),
      configs: keep.map(entry => turn.configs?.[entry.index] ?? null),
      upgraded: keep.map(entry => Boolean(turn.upgraded?.[entry.index])),
    };
  }) }));
  const routeDefaults = Object.fromEntries(Object.entries(data.routeDefaults ?? {}).filter(([id]) => id !== retiredId));
  return { ...data, cards, cardLibrary: cards, routes, routeDefaults,
    scenario: cleanScenario(data.scenario),
    scenePresets: data.scenePresets?.map(preset => ({ ...preset, scenario: cleanScenario(preset.scenario) })),
  };
}

function loadSavedData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;
  try {
    restoreState(restoreMissingTemplateCards(JSON.parse(raw)));
    setSaveStatus('保存データを復元しました');
    return true;
  } catch (error) {
    console.warn(error);
    setSaveStatus(`復元失敗: ${error.message}`);
    return false;
  }
}

function renderConcGainAddRows() {
  const list=$('conc-gain-add-list');if(!list)return;list.replaceChildren();
  state.scenario.concGainAddRows??=[];
  state.scenario.concGainAddRows.forEach((row,i)=>{
    const line=document.createElement('div');line.className='buff-input-row conc-gain-add-row';
    const label=document.createElement('span');label.textContent='集中増加量追加';
    const value=document.createElement('input');value.type='number';value.min='0';value.max='999';value.step='1';value.value=row.value;value.setAttribute('aria-label','集中増加量追加');
    const amount=document.createElement('label');amount.className='buff-percent';amount.append(value);
    const turns=document.createElement('input');turns.type='number';turns.min='1';turns.max='99';turns.step='1';turns.value=row.turns;turns.setAttribute('aria-label','集中増加量追加の残りターン');
    const duration=document.createElement('label');duration.className='buff-duration';const unit=document.createElement('span');unit.textContent='ターン';duration.append(turns,unit);
    const fresh=document.createElement('input');fresh.type='checkbox';fresh.checked=row.fresh;const fl=document.createElement('label');fl.className='buff-fresh';fl.append(fresh,'同ターン付与');
    const change=()=>{row.value=clampInt(value.value,0,999,0);row.turns=clampInt(turns.value,1,99,4);row.fresh=fresh.checked;recalculateAndSave();};
    value.onchange=turns.onchange=fresh.onchange=change;
    const remove=button('×','small icon danger',()=>{state.scenario.concGainAddRows.splice(i,1);renderConcGainAddRows();recalculateAndSave();});remove.setAttribute('aria-label','集中増加量追加を削除');
    const controls=document.createElement('div');controls.className='conc-gain-add-actions';controls.append(fl,remove);
    line.append(label,amount,duration,controls);list.append(line);
  });
}
function syncCalculatorDrinkDisplay() {
  const s=state.scenario, count=s.carryInCards.filter(entry=>entry.cardId==='route-drink:macchiato').length;
  const btn=$('macchiato-enabled'), remove=$('macchiato-remove'), label=$('macchiato-count');
  if(btn){btn.dataset.count=String(count);btn.title='マキアート ×'+count;btn.setAttribute('aria-label','マキアートを追加（現在 '+count+' 本）');}
  if(remove)remove.hidden=!count;
  if(label){label.hidden=true;label.textContent='×'+count;}
  const rows=normalizeTimedParamBoostRows(s);
  for(const [id,key] of [['add-timed-param-senburi','senburi'],['add-timed-param-extract','boost']]){const b=$(id);if(b)b.dataset.count=String(rows.filter(row=>row.source===key).length);}
  const total=$('current-param-multiplier');
  if(total){
    const permanent=Number(s.paramBoost||0)+(s.specialCharacter?.type==='cmTsubame'?s.specialCharacter.count*10:0);
    const value=permanent+rows.reduce((sum,row)=>sum+row.percent,0);
    total.textContent=(value>=0?'+':'')+value+'%';
  }
}
function renderTimedParamBoostRows() {
  const list=$('timed-param-boost-list');if(!list)return;list.replaceChildren();
  normalizeTimedParamBoostRows(state.scenario).forEach((row,i)=>{
    const line=document.createElement('div');line.className='search-timed-param-row';
    const amount=document.createElement('label');amount.className='buff-percent';
    const percent=document.createElement('input');percent.type='number';percent.min='0';percent.max='9999';percent.step='1';percent.value=row.percent;percent.setAttribute('aria-label','時限パラメータ増加%');amount.append(percent,'%');
    if(row.source!=='custom'){percent.disabled=true;amount.replaceChildren(document.createTextNode(row.source==='senburi'?'センブリ +10%':'ブエキ +30%'));}
    const duration=document.createElement('label');duration.className='buff-duration';
    const turns=document.createElement('input');turns.type='number';turns.min='1';turns.max='99';turns.step='1';turns.value=row.turns;turns.setAttribute('aria-label','時限パラメータ増加の残りターン');duration.append(turns,'ターン');
    const fresh=document.createElement('input');fresh.type='checkbox';fresh.checked=row.fresh;
    const check=document.createElement('label');check.className='check';check.append(fresh,'同ターン付与');
    const change=()=>{const rows=normalizeTimedParamBoostRows(state.scenario);rows[i]={source:row.source,percent:row.source==='custom'?clampInt(percent.value,0,9999,10):row.percent,turns:clampInt(turns.value,1,99,1),fresh:fresh.checked};state.scenario.timedParamBoostRows=rows;recalculateAndSave();};
    percent.onchange=turns.onchange=fresh.onchange=change;
    const remove=button('×','small icon danger',()=>{const rows=normalizeTimedParamBoostRows(state.scenario);rows.splice(i,1);state.scenario.timedParamBoostRows=rows;renderTimedParamBoostRows();recalculateAndSave();});remove.setAttribute('aria-label','時限パラメータ増加を削除');
    line.append(amount,duration,check,remove);list.append(line);
  });
  for(const [id,source,percent,turns] of [['add-timed-param-senburi','senburi',10,5],['add-timed-param-extract','boost',30,3],['add-timed-param-boost','custom',10,3]]){
    const control=$(id);if(!control)continue;
    control.onclick=()=>{const rows=normalizeTimedParamBoostRows(state.scenario);if(rows.length>=99)return;rows.push({source,percent,turns,fresh:false});state.scenario.timedParamBoostRows=rows;renderTimedParamBoostRows();recalculateAndSave();};
  }
  const add=$('macchiato-enabled'),remove=$('macchiato-remove');
  const changeMacchiato=delta=>{setMacchiatoCount(state.scenario.carryInCards.filter(entry=>entry.cardId==='route-drink:macchiato').length+delta);renderCarryInCards();recalculateAndSave();};
  if(add)add.onclick=()=>changeMacchiato(1);
  if(remove)remove.onclick=()=>changeMacchiato(-1);
  syncCalculatorDrinkDisplay();
}
function applyScenarioToInputs() {
  renderTimedParamBoostRows();
  const s = state.scenario;
  const values = {
    'remaining-turns': s.remainingTurns,
    'previous-score': s.previousScore,
    'initial-concentration': s.concentration,
    'initial-good': s.good,
    'initial-param-boost': s.paramBoost,
    'initial-conc-gain-boost': s.concGainBoost,
    'initial-good-gain-boost': s.goodGainBoost,
    'conc-gain-boost-turns': s.concGainBoostTurns,
    'conc-gain-boost-fresh': s.concGainBoostFresh,
    'good-gain-boost-turns': s.goodGainBoostTurns,
    'good-gain-boost-fresh': s.goodGainBoostFresh,
    ...concScoreInputValues(s),
    'initial-super-good-turns': s.initialSuperGoodTurns ?? 0,
    'vo-multiplier': s.multipliers.vo,
    'da-multiplier': s.multipliers.da,
    'vi-multiplier': s.multipliers.vi,
    'scenario-memo': s.memo,
    'negai-enabled': s.negai.enabled,
    'negai-conc': s.negai.concentration,
    'entertainment-enabled': s.entertainment.enabled,
    'entertainment-score': entertainmentScore(s.entertainment),
    'entertainment-conc-rate': 1,
    'entertainment-national': s.entertainment.national,
    'natsuya-enabled': s.natsuya.enabled,
    'natsuya-remaining': s.natsuya.remaining,
    'natsuya-interval': 5,
    'natsuya-score': natsuyaScore(s.natsuya),
    'lj-enabled': s.lj.enabled,
    'lj-score': s.lj.score,
    'lj-conc-rate': s.lj.concRate,
    'lj-national': s.lj.national,
    'lj-pitem-enabled': s.ljPitem.enabled,
    'lj-pitem-active-remaining': s.ljPitem.activeRemaining,
    'lj-pitem-uses': s.ljPitem.uses,
    'lj-pitem-conc-gain-boost': s.ljPitem.concGainBoost,
  };
  Object.entries(values).forEach(([id, value]) => {
    const input = $(id);
    if (!input) return;
    if (input.type === 'checkbox') input.checked = Boolean(value);
    else input.value = value ?? '';
  });
}

function readScenarioFromInputs() {
  const previousTurnCount = state.scenario.remainingTurns;
  const remainingTurns = clampInt($('remaining-turns').value, 1, 10, previousTurnCount);
  state.scenario = normalizeScenario({
    ...state.scenario,
    remainingTurns,
    previousScore: number($('previous-score').value),
    concentration: number($('initial-concentration').value),
    good: number($('initial-good').value),
    paramBoost: number($('initial-param-boost').value),
    concGainBoost: number($('initial-conc-gain-boost').value),
    goodGainBoost: number($('initial-good-gain-boost').value),
    concGainBoostTurns: clampInt($('conc-gain-boost-turns').value, 0, 99, 0),
    concGainBoostFresh: $('conc-gain-boost-fresh').checked,
    goodGainBoostTurns: clampInt($('good-gain-boost-turns').value, 0, 99, 0),
    goodGainBoostFresh: $('good-gain-boost-fresh').checked,
    concScoreBoostRows: readConcScoreInputs(),
    initialSuperGoodTurns: clampInt($('initial-super-good-turns').value,0,99,0),
    multipliers: {
      vo: number($('vo-multiplier').value),
      da: number($('da-multiplier').value),
      vi: number($('vi-multiplier').value),
    },
    memo: $('scenario-memo').value,
  });
  if (remainingTurns !== previousTurnCount) {
    state.routes.forEach((route) => resizeRouteTurns(route, previousTurnCount, remainingTurns));
  }
}

function resizeRouteTurns(route, oldCount, newCount) {
  if (newCount > oldCount) {
    const addedCount = newCount - oldCount;
    const restored = route.hiddenTurns?.splice(-addedCount) ?? [];
    const empty = Array.from({ length: addedCount - restored.length }, () => ({ attribute: 'vo', cardIds: [], upgraded: [] }));
    route.turns.unshift(...empty, ...restored);
    if (!route.hiddenTurns?.length) delete route.hiddenTurns;
  } else if (newCount < oldCount) {
    const removed = route.turns.splice(0, oldCount - newCount);
    route.hiddenTurns = [...(route.hiddenTurns ?? []), ...removed];
  }
}

function getSelectedScenePreset() {
  return state.scenePresets.find((preset) => preset.id === state.selectedScenePresetId) ?? null;
}

function renderScenePresets() {
  const select = $('scene-preset-select');
  select.textContent = '';
  select.append(option('', state.scenePresets.length ? 'プリセットを選択' : '保存済みなし', !state.selectedScenePresetId));
  state.scenePresets.forEach((preset) => {
    select.append(option(preset.id, preset.name, preset.id === state.selectedScenePresetId));
  });
  const selected = Boolean(getSelectedScenePreset());
  $('load-scene-preset').disabled = !selected;
  $('overwrite-scene-preset').disabled = !selected;
  $('delete-scene-preset').disabled = !selected;
}

function scenePresetSnapshot(name, id = uuid()) {
  readScenarioFromInputs();
  return {
    id,
    name,
    scenario: structuredClone(state.scenario),
    externalOrder: [...state.externalOrder],
  };
}

async function saveNewScenePreset() {
  const suggested = `局面${state.scenePresets.length + 1}`;
  const name = (await showActionDialog('プリセット名', suggested))?.trim();
  if (!name) return;
  const sameName = state.scenePresets.find((preset) => preset.name === name);
  if (sameName) {
    if (!await showActionDialog(`「${name}」を上書きしますか？`)) return;
    const index = state.scenePresets.indexOf(sameName);
    state.scenePresets[index] = scenePresetSnapshot(name, sameName.id);
    state.selectedScenePresetId = sameName.id;
  } else {
    const preset = scenePresetSnapshot(name);
    state.scenePresets.push(preset);
    state.selectedScenePresetId = preset.id;
  }
  renderScenePresets();
  saveNow('プリセットを保存しました');
}

function overwriteScenePreset() {
  const preset = getSelectedScenePreset();
  if (!preset) return;
  const index = state.scenePresets.indexOf(preset);
  state.scenePresets[index] = scenePresetSnapshot(preset.name, preset.id);
  renderScenePresets();
  saveNow('プリセットを上書きしました');
}

async function loadScenePreset() {
  const preset = getSelectedScenePreset();
  if (!preset) return;
  const oldTurnCount = state.scenario.remainingTurns;
  const nextScenario = normalizeScenario(structuredClone(preset.scenario));
  if (oldTurnCount !== nextScenario.remainingTurns) {
    const message = `残りターンを${oldTurnCount}から${nextScenario.remainingTurns}へ変更します。ルートのターン数も調整しますか？`;
    if (!await showActionDialog(message)) return;
    state.routes.forEach((route) => resizeRouteTurns(route, oldTurnCount, nextScenario.remainingTurns));
  }
  state.scenario = nextScenario;
  state.externalOrder = normalizeExternalOrder(preset.externalOrder);
  applyScenarioToInputs();
  renderExternalOrder();
  renderCarryInCards();
  recalculate();
  renderRoutes();
  saveNow('プリセットを読み込みました');
}

async function deleteScenePreset() {
  const preset = getSelectedScenePreset();
  if (!preset || !await showActionDialog(`「${preset.name}」を削除しますか？`)) return;
  state.scenePresets = state.scenePresets.filter((item) => item.id !== preset.id);
  state.selectedScenePresetId = '';
  renderScenePresets();
  saveNow('プリセットを削除しました');
}

function showStep(index) {
  state.activeStep = clampInt(index, 1, 3, 1);
  const visibleStep = cardManagerOpen ? 0 : state.activeStep;
  document.querySelectorAll('[data-screen]').forEach((screen) => {
    screen.classList.toggle('active', Number(screen.dataset.screen) === visibleStep);
  });
  document.querySelectorAll('[data-step]').forEach((step) => {
    const active = !cardManagerOpen && Number(step.dataset.step) === state.activeStep;
    step.classList.toggle('active', active);
    step.setAttribute('aria-current', active ? 'step' : 'false');
  });
  $('open-card-manager').setAttribute('aria-expanded', String(cardManagerOpen));
  if (!cardManagerOpen && state.activeStep === 2) renderRoutes();
  if (!cardManagerOpen && state.activeStep === 3) renderResults();
  queueSave();
}

function openCardManager() {
  cardManagerOpen = true;
  showStep(state.activeStep);
  $('back-to-main').focus();
}

function closeCardManager() {
  cardManagerOpen = false;
  showStep(state.activeStep);
  $('open-card-manager').focus();
}

function getLibraryCards() {
  return state.cards.filter(card => card.id !== 'route-drink:macchiato' && card.id !== 'aa57d72c-2328-49a3-b192-9ada60671e59');
}

function renderCardLibrary() {
  if (!getLibraryCards().some(card => card.id === state.selectedCardId)) state.selectedCardId = getLibraryCards()[0]?.id ?? null;
  const list = $('card-library');
  list.textContent = '';
  renderSelectedCardBar();
  const query = $('card-search').value.trim().toLocaleLowerCase('ja-JP');
  const kind = $('card-kind-filter').value;
  const cards = getLibraryCards()
    .filter((card) => card.name.toLocaleLowerCase('ja-JP').includes(query))
    .filter((card) => kind === 'all' || card.kind === kind);
  if ($('card-sort').value === 'name') {
    cards.sort((a, b) => a.name.localeCompare(b.name, 'ja', { numeric: true }));
  }
  if (cards.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = '該当するカードがありません';
    list.append(empty);
    return;
  }
  cards.forEach((card) => {
    const item = button('', `library-item${card.id === state.selectedCardId ? ' active' : ''}`, () => {
      state.selectedCardId = card.id;
      renderCardLibrary();
      queueSave();
    });
    const name = document.createElement('span');
    name.className = 'library-name';
    name.textContent = card.name;
    const kindLabel = document.createElement('span');
    kindLabel.className = `kind-badge kind-${card.kind}`;
    kindLabel.textContent = CARD_KIND_LABELS[card.kind] ?? card.kind;
    item.title = card.name;
    item.append(name, kindLabel);
    list.append(item);
  });
}

function renderSelectedCardBar() {
  const bar = $('selected-card-bar');
  bar.textContent = '';
  const card = getLibraryCard(state.selectedCardId);
  if (!card) {
    bar.className = 'selected-card-bar empty muted';
    bar.textContent = 'カードを選択してください';
    return;
  }
  bar.className = 'selected-card-bar';
  const title = document.createElement('div');
  title.className = 'selected-card-title';
  title.textContent = card.name;
  const actions = document.createElement('div');
  actions.className = 'button-row';
  actions.append(
    button('編集', 'primary', () => showCardSubview('editor')),
    button('複製', '', () => duplicateCard(card)),
    button('削除', 'danger', () => deleteCard(card)),
  );
  bar.append(title, actions);
}

function showCardSubview(view) {
  cardEditorOpen = view === 'editor' && Boolean(getLibraryCard(state.selectedCardId));
  $('card-library-view').classList.toggle('active', !cardEditorOpen);
  $('card-editor-view').classList.toggle('active', cardEditorOpen);
  if (cardEditorOpen) renderCardEditor();
  else renderCardLibrary();
}

function renderCardEditor() {
  if (routeEditTarget) { renderRouteCardDialog(); return; }
  const editor = $('card-editor');
  editor.textContent = '';
  const card = getLibraryCard(state.selectedCardId);
  if (!card) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'カードを選択してください';
    editor.append(empty);
    return;
  }
  $('editing-card-name').textContent = card.name;

  const content = document.createElement('div');
  content.className = 'stack card-editor-content';
  const bar = document.createElement('div');
  bar.className = 'card-definition-bar';
  const title = document.createElement('strong');
  title.textContent = 'カード';
  const actions = document.createElement('div');
  actions.className = 'button-row';
  actions.append(
    button('複製', 'small', () => duplicateCard(card)),
    button('削除', 'small danger', () => deleteCard(card)),
  );
  const nameInput = document.createElement('input');
  nameInput.setAttribute('aria-label', 'カード名');
  nameInput.title = 'カード名';
  nameInput.value = card.name;
  nameInput.addEventListener('input', () => {
    card.name = nameInput.value;
    $('editing-card-name').textContent = card.name;
    renderCardLibrary();
    renderCarryInCards();
    renderRoutes();
    recalculate();
    queueSave();
  });
  const kindSelect = document.createElement('select');
  kindSelect.setAttribute('aria-label', 'カード種別');
  kindSelect.title = 'カード種別';
  [['active', 'アクティブ'], ['mental', 'メンタル'], ['trouble', 'トラブル'], ['drink', 'その他']]
    .forEach(([value, label]) => kindSelect.append(option(value, label, card.kind === value)));
  kindSelect.addEventListener('change', () => {
    card.kind = kindSelect.value;
    renderCardLibrary();
    recalculateAndSave();
  });
  bar.append(title, nameInput, kindSelect, actions);

  content.append(bar);
  content.append(RouteCardEditor.renderDefinition(card, EFFECT_TYPES, () => renderCardsAndRoutes(), renderEffectGroup));
  editor.append(content);
}

function duplicateCard(card) {
  const copy = structuredClone(card);
  copy.id = uuid();
  copy.name = `${card.name} コピー`;
  // Effect IDs are scoped to each card; retain them for modifier references.
  state.cards.push(copy);
  state.selectedCardId = copy.id;
  renderCardsAndRoutes();
}

async function deleteCard(card) {
  if (!await showActionDialog(`「${card.name}」をカード倉庫から削除しますか？\nルート内の同カードも外れます。`)) return;
  state.cards = state.cards.filter((item) => item.id !== card.id);
  state.routes.forEach((route) => [...route.turns, ...(route.hiddenTurns ?? [])].forEach((turn) => {
    const kept = turn.cardIds.map((id, index) => ({ id, upgraded: Boolean(turn.upgraded[index]), config: turn.configs?.[index] }))
      .filter((entry) => entry.id !== card.id);
    turn.cardIds = kept.map((entry) => entry.id);
    turn.upgraded = kept.map((entry) => entry.upgraded);
    turn.configs = kept.map((entry) => entry.config);
  }));
  state.scenario.carryInCards = state.scenario.carryInCards.filter((item) => item.cardId !== card.id);
  state.selectedCardId = state.cards[0]?.id ?? null;
  cardEditorOpen = false;
  renderCardsAndRoutes();
  showCardSubview('library');
}

function effectTableHead() {
  const head = document.createElement('div');
  head.className = 'effect-table-head';
  ['効果', 'パラメータ', '回数', '集中倍率', '好調倍率', '操作'].forEach((text) => {
    const cell = document.createElement('span');
    cell.textContent = text;
    head.append(cell);
  });
  return head;
}

function renderEffectGroup(card, key, titleText, collapsible) {
  const group = document.createElement(collapsible ? 'details' : 'section');
  group.className = 'effect-group stack';
  if (collapsible) group.open = card[key].length > 0;
  const header = document.createElement(collapsible ? 'summary' : 'div');
  if (!collapsible) header.className = 'row between';
  const title = document.createElement(collapsible ? 'span' : 'h3');
  title.textContent = titleText;
  const addButton = button('＋追加', 'small', (event) => {
    event.preventDefault();
    event.stopPropagation();
    card[key].push(key === 'reservedEffects' ? makeReservedEffect() : makeEffect());
    renderCardEditor();
    recalculateAndSave();
  });
  header.append(title, addButton);
  group.append(header);
  if (card[key].length > 0) {
    group.append(effectTableHead());
    card[key].forEach((effect, index) => group.append(renderEffectRow(card, key, effect, index)));
  }
  return group;
}

function renderEffectRow(card, key, effect, index) {
  const reserved = key === 'reservedEffects';
  const scoreLike = effect.type === 'score' || effect.type === 'goodScore';
  const row = document.createElement('div');
  row.className = `effect-row effect-${effect.type}`;

  const typeSelect = document.createElement('select');
  typeSelect.setAttribute('aria-label', '効果');
  typeSelect.title = '効果';
  const known = EFFECT_TYPES.some((item) => item.value === effect.type);
  if (!known) typeSelect.append(option(effect.type, `未対応: ${effect.type}`, true));
  EFFECT_TYPES.forEach((item) => typeSelect.append(option(item.value, item.label, item.value === effect.type)));
  typeSelect.addEventListener('change', () => {
    effect.type = typeSelect.value;
    renderCardEditor();
    recalculateAndSave();
  });
  const valueInput = document.createElement('input');
  const valueLabel = effect.type === 'goodScore' ? '好調割合%' : (scoreLike ? 'パラメータ' : '効果量');
  valueInput.setAttribute('aria-label', valueLabel);
  valueInput.title = valueLabel;
  valueInput.type = 'number';
  valueInput.step = '1';
  valueInput.value = effect.value;
  valueInput.addEventListener('input', () => {
    effect.value = number(valueInput.value);
    recalculateAndSave();
  });
  let countCell;
  let concRateCell;
  let goodRateCell;
  if (scoreLike) {
    const countInput = document.createElement('input');
    countInput.setAttribute('aria-label', '回数');
    countInput.title = '回数';
    countInput.type = 'number';
    countInput.min = '0';
    countInput.step = '1';
    countInput.value = effect.count;
    countInput.addEventListener('input', () => {
      effect.count = clampInt(countInput.value, 0, 999, 0);
      recalculateAndSave();
    });
    countCell = countInput;

    const rateInput = document.createElement('input');
    rateInput.setAttribute('aria-label', '集中倍率');
    rateInput.title = '集中倍率';
    rateInput.type = 'number';
    rateInput.step = '1';
    rateInput.value = effect.concRate;
    rateInput.addEventListener('input', () => {
      effect.concRate = number(rateInput.value);
      recalculateAndSave();
    });
    concRateCell = rateInput;

    const goodRateInput = document.createElement('input');
    goodRateInput.setAttribute('aria-label', '好調倍率');
    goodRateInput.title = '好調倍率';
    goodRateInput.type = 'number';
    goodRateInput.step = '1';
    goodRateInput.value = effect.goodRate;
    goodRateInput.addEventListener('input', () => {
      effect.goodRate = number(goodRateInput.value, 1);
      recalculateAndSave();
    });
    goodRateCell = goodRateInput;
  } else {
    countCell = document.createElement('span');
    countCell.className = 'not-applicable';
    countCell.textContent = '—';
    concRateCell = countCell.cloneNode(true);
    goodRateCell = countCell.cloneNode(true);
  }

  const actions = document.createElement('div');
  actions.className = 'button-row effect-actions';
  const up = button('↑', 'small icon', () => moveArrayItem(card[key], index, index - 1, () => renderCardEditor()));
  up.disabled = index === 0;
  const down = button('↓', 'small icon', () => moveArrayItem(card[key], index, index + 1, () => renderCardEditor()));
  down.disabled = index === card[key].length - 1;
  actions.append(up, down, button('×', 'small icon danger', () => {
    card[key].splice(index, 1);
    renderCardEditor();
    recalculateAndSave();
  }));
  row.append(typeSelect, valueInput, countCell, concRateCell, goodRateCell, actions);

  if (reserved || effect.upgradeEnabled || effect.type === 'concScoreBoost') {
    const options = document.createElement('div');
    options.className = 'effect-options';
    const addNumberField = (labelText, property, minimum = null, integer = false) => {
      const label = document.createElement('label');
      label.textContent = labelText;
      const input = document.createElement('input');
      input.type = 'number';
      if (minimum !== null) input.min = String(minimum);
      input.step = '1';
      input.value = effect[property];
      input.addEventListener('input', () => {
        effect[property] = integer
          ? clampInt(input.value, minimum ?? 1, 999, minimum ?? 1)
          : number(input.value);
        recalculateAndSave();
      });
      label.append(input);
      options.append(label);
    };
    if (effect.type === 'concScoreBoost') {
      effect.duration ??= 3;
      addNumberField('表示上の持続ターン', 'duration', 1, true);
      const thresholdLabel = document.createElement('label');
      thresholdLabel.textContent = '好調の上限条件（空欄で条件なし）';
      const threshold = document.createElement('input'); threshold.type = 'number'; threshold.min = '0';
      threshold.value = effect.goodThreshold ?? '';
      threshold.addEventListener('input', () => { effect.goodThreshold = threshold.value === '' ? null : Math.max(0, number(threshold.value)); recalculateAndSave(); });
      thresholdLabel.append(threshold); options.append(thresholdLabel);
    }
    if (reserved) {
      addNumberField('何ターン後', 'delay', 1, true);
      addNumberField('発動回数', 'repeat', 1, true);
      addNumberField('間隔', 'interval', 1, true);
    }
    if (effect.upgradeEnabled) {
      const upgradeValueLabel = effect.type === 'goodScore'
        ? '強化時 好調%'
        : (effect.type === 'score' ? '強化時 パラメータ' : '強化時 効果量');
      addNumberField(upgradeValueLabel, 'upgradeValue');
      if (scoreLike) {
        addNumberField('強化時 回数', 'upgradeCount', 1, true);
        addNumberField('強化時 集中倍率', 'upgradeConcRate');
        addNumberField('強化時 好調倍率', 'upgradeGoodRate');
      }
      if (reserved) {
        addNumberField('強化時 何T後', 'upgradeDelay', 1, true);
        addNumberField('強化時 発動回数', 'upgradeRepeat', 1, true);
        addNumberField('強化時 間隔', 'upgradeInterval', 1, true);
      }
    }
    row.append(options);
  }
  return row;
}

function moveArrayItem(array, from, to, rerender) {
  if (to < 0 || to >= array.length) return;
  [array[from], array[to]] = [array[to], array[from]];
  rerender();
  recalculateAndSave();
}

function renderCardsAndRoutes() {
  renderCardLibrary();
  renderCardEditor();
  renderCarryInCards();
  renderRoutes();
  recalculateAndSave();
}

function cardHasUpgrade(card) {
  if (!card) return false;
  return (card.variants?.plus?.length ?? 0) > 0;
}

function isHachikuCard(card) {
  return card?.id === 'd3e1e7b9-88ac-4462-bc6f-fc41697e09ce' || card?.name === '破竹の勢い';
}

const TSUBAME_OPTION = 'character:unbalanced-tsubame';
const SUMIKA_OPTION = 'character:sakura-sumika';
const MISUZU_OPTION = 'character:misuzu';
function renderCalculatorSpecial(list){
  const scenario=state.scenario,x=scenario.specialCharacter;
  const row=document.createElement('div');row.className='row';
  const label=document.createElement('label');label.textContent='特殊Pアイドル選択';
  const select=document.createElement('select');select.setAttribute('aria-label','特殊Pアイドル選択');select.append(option('','なし',!x));
  for(const [key,name] of Object.entries(SPECIAL_CHARACTERS))select.append(option(key,name,x?.type===key));
  select.onchange=()=>{
    const scenario=state.scenario;
    scenario.specialCharacter=normalizeSpecialCharacter({type:select.value});
    scenario.roarInitialCost=true;
    scenario.hiroTriggerRemaining=0;
    if(scenario.specialCharacter)Object.assign(scenario,calculatorSpecialLegacy(scenario.specialCharacter));
    else Object.assign(scenario,{tsubameActivations:0,misuzuEnabled:false,sumikaPitem:{enabled:false,count:0}});
    renderCarryInCards();recalculateAndSave(true);
  };
  label.append(select);row.append(label);list.append(row);
  if(!x)return;
  const controls=document.createElement('div');controls.className='row calculator-special-controls';controls.style.flexWrap='wrap';
  const changed=()=>{const scenario=state.scenario;scenario.specialCharacter=normalizeSpecialCharacter(x);Object.assign(scenario,calculatorSpecialLegacy(scenario.specialCharacter));renderCarryInCards();recalculateAndSave();};
  const check=(text,key)=>{const label=document.createElement('label');label.className='check';const input=document.createElement('input');input.type='checkbox';input.checked=x[key];input.onchange=()=>{x[key]=input.checked;changed();};label.append(input,text);controls.append(label);};
  const field=(text,key,min,max,suffix='',interval=0)=>{const label=document.createElement('label');label.textContent=text;const input=document.createElement('input');input.type='number';input.style.width='4.5em';input.min=min;input.max=max;input.value=interval?interval-x[key]:x[key];input.onchange=()=>{const val=clampInt(input.value,min,max,min);x[key]=interval?interval-val:val;changed();};label.append(input,suffix);controls.append(label);};
  if(x.type==='shuki')check('固有にしゅきハートを適用','doubled');
  if(['misuzu','hiro','roar','cm'].includes(x.type))check('Pアイテム+','enhanced');
  if(['ed','tsubame','lj','sumika'].includes(x.type)){const interval=['ed','tsubame'].includes(x.type)?3:2;field('次の発動まで','count',1,interval,'回',interval);}
  if(['tsubame','lj','cm'].includes(x.type))field('残り発動回数','remaining',0,3,'回');
  if(x.type==='tsubame')field('固有残り発動回数','passiveRemaining',0,2,'回');
  if(x.type==='ed')field('除外枚数','excluded',0,999);
  if(x.type==='christmas'||x.type==='lj')check('固有','passive');
  if(x.type==='lj'){check('レジェカ','legend');for(let i=0;i<3;i++){const label=document.createElement('label');label.textContent='集中増加25% 残り';const input=document.createElement('input');input.type='number';input.style.width='4.5em';input.min=0;input.max=5;input.value=x.ljTurns[i]??0;input.onchange=()=>{x.ljTurns[i]=clampInt(input.value,0,5,0);changed();};label.append(input,'ターン');controls.append(label);}}
  if(x.type==='roar'){const label=document.createElement('label');label.className='check';const input=document.createElement('input');input.type='checkbox';input.checked=scenario.roarInitialCost!==false;input.onchange=()=>{state.scenario.roarInitialCost=input.checked;recalculateAndSave();};label.append(input,'開始時コスト2倍');controls.append(label);}
  if(x.type==='starmine')field('再行動まであと','starMineTurns',0,4,'ターン');
  if(x.type==='cmTsubame'){field('固有使用回数','count',0,2,'回');controls.append('※その他の効果は未実装');}
  if(x.type==='hiro'){
    const label=document.createElement('label');label.textContent='Pアイテム発動';
    const input=document.createElement('select');input.append(option('0','発動なし',!scenario.hiroTriggerRemaining));
    for(let t=scenario.remainingTurns-1;t>0;t--)input.append(option(String(t),'残り'+t+'ターン',scenario.hiroTriggerRemaining===t));
    input.onchange=()=>{state.scenario.hiroTriggerRemaining=Number(input.value);recalculateAndSave();};
    label.append(input);controls.append(label);
  }
  if(controls.childNodes.length)list.append(controls);
}
function renderCarryInCards() {
  const list = $('carry-in-list');
  list.textContent = '';
  renderCalculatorSpecial(list);
  const special=state.scenario.specialCharacter;
  const available = state.cards.filter((card) => card.id !== 'route-drink:macchiato' && (card.reservedEffects.length > 0 || card.endTurnEffects?.length > 0));
  const appendOptions = (select, selected) => {
    if (!special&&(!state.scenario.tsubameActivations || selected === TSUBAME_OPTION))
      select.append(option(TSUBAME_OPTION, 'アンバランス燕固有', selected === TSUBAME_OPTION));
    if(!special&&(!state.scenario.misuzuEnabled||selected===MISUZU_OPTION))select.append(option(MISUZU_OPTION,'ねえ、言っちゃうよ。美鈴固有',selected===MISUZU_OPTION));
    if (!special&&(!state.scenario.sumikaPitem.enabled || selected === SUMIKA_OPTION))
      select.append(option(SUMIKA_OPTION, '桜清夏固有（Pっち）', selected === SUMIKA_OPTION));
    available.forEach(card => select.append(option(card.id, card.name, card.id === selected)));
  };
  if(!special&&state.scenario.misuzuEnabled){const row=document.createElement('div');row.className='carry-in-item';const select=document.createElement('select');appendOptions(select,MISUZU_OPTION);select.onchange=()=>{if(select.value===MISUZU_OPTION)return;state.scenario.misuzuEnabled=false;if(select.value===TSUBAME_OPTION)state.scenario.tsubameActivations=2;else if(select.value===SUMIKA_OPTION)state.scenario.sumikaPitem={enabled:true,count:0};else state.scenario.carryInCards.push({id:uuid(),cardId:select.value,config:blankConfig(),usedAtRemaining:Math.min(99,state.scenario.remainingTurns+1)});renderCarryInCards();recalculateAndSave();};const actions=document.createElement('div');actions.className='carry-in-actions';actions.append(button('×','small icon danger',()=>{state.scenario.misuzuEnabled=false;renderCarryInCards();recalculateAndSave();}));const enhancement=document.createElement('label');enhancement.className='carry-turn check';const toggle=document.createElement('input');toggle.type='checkbox';toggle.checked=state.scenario.misuzuPitemEnhanced===true;toggle.onchange=()=>{state.scenario.misuzuPitemEnhanced=toggle.checked;recalculateAndSave();};enhancement.append(toggle,'Pアイテム強化');row.append(select,actions,enhancement);list.append(row);}
  if (!special&&state.scenario.sumikaPitem.enabled) {
    const row = document.createElement('div'); row.className = 'carry-in-item';
    const select = document.createElement('select'); appendOptions(select, SUMIKA_OPTION);
    select.addEventListener('change', () => {
      if (select.value === SUMIKA_OPTION) return;
      state.scenario.sumikaPitem = {enabled:false, count:0};
      if (select.value === TSUBAME_OPTION) state.scenario.tsubameActivations = 2;
      else if (select.value === MISUZU_OPTION) state.scenario.misuzuEnabled = true;
      else state.scenario.carryInCards.push({id:uuid(), cardId:select.value, upgraded:false, config:blankConfig(), usedAtRemaining:Math.min(99,state.scenario.remainingTurns+1)});
      renderCarryInCards(); recalculateAndSave();
    });
    const actions = document.createElement('div'); actions.className = 'carry-in-actions';
    actions.append(button('×', 'small icon danger', () => {
      state.scenario.sumikaPitem = {enabled:false, count:0};
      renderCarryInCards(); recalculateAndSave();
    }));
    const label = document.createElement('label'); label.className = 'carry-turn'; label.textContent = '発動まで';
    const count = document.createElement('select'); count.setAttribute('aria-label', 'Pっち発動まで');
    count.append(option('0', 'あと2回', state.scenario.sumikaPitem.count === 0), option('1', 'あと1回', state.scenario.sumikaPitem.count === 1));
    count.addEventListener('change', () => { state.scenario.sumikaPitem.count = Number(count.value); recalculateAndSave(); });
    label.append(count); row.append(select, actions, label); list.append(row);
  }
  if (!special&&state.scenario.tsubameActivations) {
    const row = document.createElement('div');
    row.className = 'carry-in-item';
    const select = document.createElement('select');
    appendOptions(select, TSUBAME_OPTION);
    select.addEventListener('change', () => {
      if (select.value === TSUBAME_OPTION) return;
      state.scenario.tsubameActivations = 0;
      if (select.value === SUMIKA_OPTION) {state.scenario.sumikaPitem={enabled:true,count:0};renderCarryInCards();recalculateAndSave();return;}
      if(select.value===MISUZU_OPTION){state.scenario.misuzuEnabled=true;renderCarryInCards();recalculateAndSave();return;}
      state.scenario.carryInCards.push({id:uuid(), cardId:select.value, upgraded:false, config:blankConfig(), usedAtRemaining:Math.min(99,state.scenario.remainingTurns+1)});
      renderCarryInCards(); recalculateAndSave();
    });
    const actions = document.createElement('div');
    actions.className = 'carry-in-actions';
    actions.append(button('×', 'small icon danger', () => {
      state.scenario.tsubameActivations = 0;
      renderCarryInCards(); recalculateAndSave();
    }));
    const label = document.createElement('label');
    label.className = 'carry-turn';
    const used = document.createElement('input');
    used.type = 'number'; used.min = '1'; used.max = '2'; used.step = '1';
    used.value = state.scenario.tsubameActivations;
    used.setAttribute('aria-label', '発動回数');
    used.addEventListener('input', () => {
      state.scenario.tsubameActivations = clampInt(used.value,1,2,2);
      recalculateAndSave();
    });
    used.addEventListener('change', () => {used.value = state.scenario.tsubameActivations;});
    label.append('あと', used, '回発動');
    row.append(select, actions, label);
    list.append(row);
  }
  if (!state.scenario.sumikaPitem.enabled && !state.scenario.misuzuEnabled && !state.scenario.tsubameActivations && !state.scenario.carryInCards.some(entry => entry.cardId !== 'route-drink:macchiato')) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = '設定なし';
    list.append(empty);
    return;
  }
  state.scenario.carryInCards.forEach((entry, index) => {
    if (entry.cardId === 'route-drink:macchiato') return;
    const row = document.createElement('div');
    row.className = 'carry-in-item';
    const select = document.createElement('select');
    let current = getCard(entry.cardId);
    if (!current && available.length > 0) {
      entry.cardId = available[0].id;
      current = available[0];
    }
    if (current && !available.some((card) => card.id === current.id)) {
      select.append(option(current.id, `${current.name}（予約効果なし）`, true));
    }
    appendOptions(select, entry.cardId);
    const currentEntry = () => state.scenario.carryInCards.find(item => item.id === entry.id);
    select.addEventListener('change', () => {
      const entry = currentEntry();
      if (!entry) return;
      if (select.value === SUMIKA_OPTION) {
        state.scenario.carryInCards = state.scenario.carryInCards.filter(item=>item.id!==entry.id);
        state.scenario.sumikaPitem={enabled:true,count:0};
        renderCarryInCards(); recalculateAndSave(); return;
      }
      if(select.value===MISUZU_OPTION){state.scenario.carryInCards=state.scenario.carryInCards.filter(item=>item.id!==entry.id);state.scenario.misuzuEnabled=true;renderCarryInCards();recalculateAndSave();return;}
      if (select.value === TSUBAME_OPTION) {
        state.scenario.carryInCards = state.scenario.carryInCards.filter(item => item.id !== entry.id);
        state.scenario.tsubameActivations = 2;
        renderCarryInCards(); recalculateAndSave(); return;
      }
      entry.cardId = select.value;
      entry.config = blankConfig();
      delete entry.reservedTurns;
      delete entry.skipStartTurn;
      renderCarryInCards();
      recalculateAndSave();
    });

    const upgradeLabel = button('設定', 'small', () => {
      const entry = currentEntry();
      if (entry) openRouteCardDialog({ entry });
    });
    const usedLabel = document.createElement('label');
    usedLabel.className = 'carry-turn';
    const isPerformance = current?.name === '魅惑のパフォーマンス';
    const useActivationCount = isHachikuCard(current) || isPerformance;
    const maxActivations = isPerformance ? 2 : useActivationCount ? 4 : 99;
    const isAchievement = current?.name === '成就';
    usedLabel.textContent = useActivationCount ? 'あと' : '使用時 残り';
    const used = document.createElement('input');
    used.type = 'number';
    used.min = '1';
    used.max = String(maxActivations);
    used.step = '1';
    const skipLabel = document.createElement('label');
    const skip = document.createElement('input');
    used.value = entry.usedAtRemaining;
    if (useActivationCount) {
      const start = state.scenario.remainingTurns;
      const card = resolveCard(current, entry.config ?? { base: entry.upgraded ? 'plus' : 'base' });
      const effect = card?.reservedEffects[0];
      const first = entry.usedAtRemaining - (effect?.delay ?? 1);
      const last = first - ((effect?.repeat ?? 1) - 1) * (effect?.interval ?? 1);
      const firstInRoute = Math.min(first, start);
      const lastInRoute = Math.max(last, 1);
      used.value = entry.reservedTurns ?? (firstInRoute >= lastInRoute ? start - lastInRoute + 1 : 0);
      skip.type = 'checkbox';
      skip.checked = entry.skipStartTurn ?? (first < start);
      if (isPerformance && entry.reservedTurns == null) {
        const inRoute = card.reservedEffects.map(effect => entry.usedAtRemaining - effect.delay)
          .filter(turn => turn >= 1 && turn <= start);
        used.value = inRoute.length ? Math.min(2, inRoute.length + Number(skip.checked)) : 0;
      }
      skipLabel.className = 'check';
      skipLabel.append(skip, '開始時ターンを含めない（リプレイ用）');
      skip.addEventListener('change', () => {
        const entry = currentEntry();
        if (!entry) return;
        entry.reservedTurns = clampInt(used.value, 1, maxActivations, 1);
        entry.skipStartTurn = skip.checked;
        recalculateAndSave();
      });
    }
    used.addEventListener('input', () => {
      const entry = currentEntry();
      if (!entry) return;
      if (useActivationCount) {
        entry.reservedTurns = clampInt(used.value, 1, maxActivations, 1);
        entry.skipStartTurn = skip.checked;
      } else {
        entry.usedAtRemaining = clampInt(used.value, 1, 99, state.scenario.remainingTurns + 1);
      }
      recalculateAndSave();
    });
    usedLabel.append(used);
    if (useActivationCount) {
      used.value = clampInt(used.value, 1, maxActivations, 1);
      used.addEventListener('change', () => {
        used.value = clampInt(used.value, 1, maxActivations, 1);
      });
      used.setAttribute('aria-label', '発動回数');
      usedLabel.append('回発動');
    }
    const remove = button('×', 'small icon danger', () => {
      state.scenario.carryInCards.splice(index, 1);
      renderCarryInCards();
      recalculateAndSave();
    });
    const actions = document.createElement('div');
    actions.className = 'carry-in-actions';
    actions.append(upgradeLabel, remove);
    row.append(select, actions);
    if (!isAchievement) row.append(usedLabel);
    if (useActivationCount || isAchievement) {
      const plusLabel = document.createElement('label');
      const plus = document.createElement('input');
      plus.type = 'checkbox';
      plus.setAttribute('aria-label', current.name + 'を＋にする');
      plus.checked = entry.config ? entry.config.base === 'plus' : entry.upgraded;
      plusLabel.className = 'check';
      plusLabel.append(plus, '+');
      plus.addEventListener('change', () => {
        const entry = currentEntry();
        if (!entry) return;
        entry.config = { ...blankConfig(), ...entry.config, base: plus.checked ? 'plus' : 'base' };
        entry.upgraded = plus.checked;
        recalculateAndSave();
      });
      const controls = document.createElement('div');
      controls.className = 'row';
      controls.style.gridColumn = '1 / -1';
      if (useActivationCount) controls.append(skipLabel);
      controls.append(plusLabel);
      row.append(controls);
    }
    list.append(row);
  });
}

function addCarryInCard() {
  if(!state.scenario.specialCharacter&&state.scenario.tsubameActivations&&!state.scenario.misuzuEnabled){state.scenario.misuzuEnabled=true;renderCarryInCards();recalculateAndSave();return;}
  if (!state.scenario.specialCharacter&&!state.scenario.tsubameActivations) {
    state.scenario.tsubameActivations = 2;
    renderCarryInCards(); recalculateAndSave(); return;
  }
  const card = state.cards.find((item) => item.id !== 'route-drink:macchiato' && (item.reservedEffects.length > 0 || item.endTurnEffects?.length > 0));
  if (!card) {
    if (!state.scenario.specialCharacter&&!state.scenario.sumikaPitem.enabled) {state.scenario.sumikaPitem={enabled:true,count:0};renderCarryInCards();recalculateAndSave();return;}
    setSaveStatus('予約効果を持つカードがありません');
    return;
  }
  state.scenario.carryInCards.push({
    id: uuid(),
    cardId: card.id,
    upgraded: false,
    config: blankConfig(),
    usedAtRemaining: Math.min(99, state.scenario.remainingTurns + 1),
  });
  renderCarryInCards();
  recalculateAndSave();
}

function setMacchiatoCount(count) {
  const id = 'route-drink:macchiato';
  const rows=state.scenario.carryInCards;
  let actual=rows.filter(entry=>entry.cardId===id).length;
  count=clampInt(count,0,Math.max(0,50-(rows.length-actual)),0);
  if(count>0&&!getCard(id))state.cards.push(RouteCardModel.makeCatalog().find(card=>card.id===id));
  while(actual<count){rows.push({id:uuid(),cardId:id,config:{base:'base',custom:'',enhancement:''},upgraded:false,usedAtRemaining:Math.min(99,state.scenario.remainingTurns+1)});actual++;}
  while(actual>count){const index=rows.findLastIndex(entry=>entry.cardId===id);rows.splice(index,1);actual--;}
  return actual;
}

function renderExternalOrder() {
  const list = $('external-order');
  list.textContent = '';
  [...state.externalOrder, 'natsuya'].forEach((id, index) => {
    const effect = EXTERNAL_EFFECTS.find((item) => item.id === id);
    const setting = state.scenario[id];
    const row = document.createElement('div');
    row.className = 'effect-order-item';
    const numberNode = document.createElement('span');
    numberNode.className = 'muted';
    numberNode.textContent = index + 1;
    const enabledLabel = document.createElement('label');
    enabledLabel.className = 'check';
    const enabled = document.createElement('input');
    enabled.type = 'checkbox';
    enabled.checked = Boolean(setting?.enabled);
    enabled.addEventListener('change', () => {
      state.scenario[id].enabled = enabled.checked;
      recalculateAndSave();
    });
    enabledLabel.append(enabled, effect?.label ?? id);

    const settings = document.createElement('div');
    settings.className = 'effect-settings';
    if(id==='entertainment'||id==='natsuya'){
      const summer=id==='natsuya',minimum=summer?1:0;
      const upgrades=document.createElement('div');upgrades.className='review-external-upgrades';
      const readLevel=()=>summer?natsuyaUpgradeLevel(state.scenario[id]):entertainmentUpgradeLevel(state.scenario[id]);
      const checks=(summer?[2]:[1,2]).map(level=>{
        const label=document.createElement('label');label.className='check';
        const input=document.createElement('input');input.type='checkbox';
        input.checked=readLevel()===level;
        input.setAttribute('aria-label',effect.label+'の強化 '+'+'.repeat(level));
        label.append(input,'+'.repeat(level));upgrades.append(label);
        input.addEventListener('change',()=>{
          const next=input.checked?level:minimum,s=state.scenario[id];s.upgradeLevel=next;
          s.score=summer?natsuyaScore(s):entertainmentScore(s);
          if(!summer)s.enhanced=next>0;
          for(const [value,check] of checks)check.checked=value===next;
          recalculateAndSave();
        });
        return [level,input];
      });
      settings.append(upgrades);
    }
    if (id === 'entertainment') {
      const nationalLabel = document.createElement('label');
      const national = document.createElement('input');
      national.type = 'checkbox';
      national.checked = Boolean(setting.national);
      national.addEventListener('change', () => {
        state.scenario[id].national = national.checked;
        recalculateAndSave();
      });
      nationalLabel.append(national, '国民エンタメ');

      settings.append(nationalLabel);
    }
    if (id === 'natsuya') {
      const remainingLabel = document.createElement('label');
      remainingLabel.textContent = '残り';
      const remaining = document.createElement('input');
      remaining.type = 'number';
      remaining.min = '1';
      remaining.step = '1';
      remaining.value = setting.remaining;
      remaining.addEventListener('input', () => {
        state.scenario[id].remaining = clampInt(remaining.value, 1, 999, 1);
        recalculateAndSave();
      });
      remainingLabel.append(remaining);
      settings.append(remainingLabel);
    }
    const up = button('↑', 'small icon', () => moveArrayItem(state.externalOrder, index, index - 1, renderExternalOrder));
    up.disabled = index === 0;
    const down = button('↓', 'small icon', () => moveArrayItem(state.externalOrder, index, index + 1, renderExternalOrder));
    down.disabled = index === state.externalOrder.length - 1;
    if (id === 'natsuya') row.append(enabledLabel, settings);
    else row.append(numberNode, enabledLabel, settings, up, down);
    list.append(row);
  });
  const tenshinLabel = document.createElement('label'); tenshinLabel.className = 'check';
  const tenshinInput = document.createElement('input'); tenshinInput.type = 'checkbox';
  tenshinInput.checked = state.scenario.tenshin.enabled;
  tenshinInput.addEventListener('change', () => { state.scenario.tenshin.enabled = tenshinInput.checked; recalculateAndSave(); });
  tenshinLabel.append(tenshinInput, '天真爛漫');
  const endTurnRow = document.createElement('div'); endTurnRow.className = 'row';
  endTurnRow.append(tenshinLabel); list.append(endTurnRow);
  renderKyakkouSettings(list);
  syncCalculatorDrinkDisplay();
}

function renderRoutes() {
  $('route-name').disabled = !state.routes.length;
  $('duplicate-route').disabled = !state.routes.length;
  if (!getSelectedRoute()) state.selectedRouteId = state.routes[0]?.id;
  const library = $('route-library');
  library.textContent = '';
  state.routes.forEach((route) => {
    const item = document.createElement('div');
    item.className = `route-name-item${route.id === state.selectedRouteId ? ' active' : ''}`;
    item.dataset.routeId = route.id;
    item.tabIndex = 0;
    const name = document.createElement('span');
    name.textContent = route.name;
    const total = displayedTotal(latestResults.find((result) => result.routeId === route.id));
    const score = document.createElement('span');
    score.className = 'score';
    score.textContent = fmt(total);
    const select = () => {
      state.selectedRouteId = route.id;
      renderRoutes();
      queueSave();
    };
    item.addEventListener('click', select);
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') select();
    });
    item.append(name, score);
    library.append(item);
  });

  const route = getSelectedRoute();
  if (!route) {
    $('route-name').value = ''; $('turn-grid').textContent = '';
    $('route-total-preview').textContent = 'ルートがありません'; $('delete-route').disabled = true; return;
  }
  $('route-name').value = route.name;
  $('turn-grid').style.setProperty('--turn-count', route.turns.length);
  $('turn-grid').style.setProperty('--turn-capacity', route.turns.length <= 4 ? 4 : 5);
  $('turn-grid').classList.toggle('single-turn', route.turns.length === 1);
  renderTurnGrid(route);
  const total = displayedTotal(latestResults.find((result) => result.routeId === route.id));
  $('route-total-preview').textContent = `現在の合計 ${fmt(total)}`;
  $('delete-route').disabled = state.routes.length <= 1;
}

function renderTurnGrid(route) {
  const grid = $('turn-grid');
  grid.textContent = '';
  route.turns.forEach((turn, turnIndex) => {
    turn.upgraded = turn.cardIds.map((_, index) => Boolean(turn.upgraded?.[index]));
    turn.configs ??= [];
    const remaining = route.turns.length - turnIndex;
    const column = document.createElement('section');
    column.className = 'turn-column';
    const head = document.createElement('div');
    head.className = 'turn-head';
    head.dataset.attribute = turn.attribute;
    const row = document.createElement('div');
    row.className = 'row between';
    const title = document.createElement('strong');
    title.textContent = `残り${remaining}ターン`;
    const attr = document.createElement('select');
    attr.style.width = '80px';
    attr.className = 'attribute-select';
    attr.dataset.attribute = turn.attribute;
    ATTRIBUTES.forEach(id => {
      const item = option(id, ATTRIBUTE_LABELS[id], turn.attribute === id);
      item.dataset.attribute = id; attr.append(item);
    });
    attr.addEventListener('change', () => {
      for (const targetRoute of state.routes) {
        const target = targetRoute.turns[targetRoute.turns.length - remaining];
        if (target) target.attribute = attr.value;
      }
      recalculateAndSave(true);
    });
    row.append(title, attr);
    const multiplier = document.createElement('div');
    multiplier.className = 'muted';
    multiplier.textContent = `倍率 ${fmt(state.scenario.multipliers[turn.attribute])}%`;
    head.append(row, multiplier);

    const addRow = document.createElement('div');
    addRow.className = 'turn-add';
    const cardSelect = document.createElement('select');
    if (getLibraryCards().length === 0) cardSelect.append(option('', 'カード倉庫が空です', true));
    const additionOrder = ['存在感', 'シュプ', '精神統一', 'アドリブ', 'スリリング', 'スポットライト', 'ブエキ', 'センブリ', 'ビタミンドリンク', '仕切り（アイドル宣言）'];
    const priority = card => {
      const name = ['仕切り', 'アイドル宣言'].includes(card.name) ? '仕切り（アイドル宣言）' : card.name;
      const index = additionOrder.indexOf(name);
      return index < 0 ? additionOrder.length : index;
    };
    [...getLibraryCards()].sort((a, b) => priority(a) - priority(b))
      .forEach((card) => cardSelect.append(option(card.id, card.name)));
    const add = button('＋追加する', 'small primary', () => {
      if (!cardSelect.value) return;
      turn.cardIds.push(cardSelect.value);
      turn.upgraded.push(false);
      turn.configs.push({ ...blankConfig(), ...(state.routeDefaults?.[cardSelect.value] ?? {}), enhancement: '' });
      renderRoutes();
      recalculateAndSave();
    });
    add.disabled = state.cards.length === 0;
    addRow.append(cardSelect, add);

    const cards = document.createElement('div');
    cards.className = 'turn-cards';
    if (turn.cardIds.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'カードなし';
      cards.append(empty);
    }
    turn.cardIds.forEach((cardId, index) => {
      const card = getCard(cardId);
      const step = document.createElement('div');
      step.className = 'card-step';
      const numberNode = document.createElement('span');
      numberNode.className = 'muted';
      numberNode.textContent = index + 1;
      const name = document.createElement('span');
      name.className = card ? 'card-step-name' : 'card-step-name error';
      name.textContent = resolveCard(card, turn.configs[index] ?? blankConfig())?.name ?? '削除済みカード';
      const upgradeCell = button('設定', 'small', () => openRouteCardDialog({ turn, index }));
      const remove = button('×', 'small icon danger', () => {
        turn.cardIds.splice(index, 1);
        turn.upgraded.splice(index, 1);
        turn.configs.splice(index, 1);
        renderRoutes();
        recalculateAndSave();
      });
      step.append(numberNode, name, upgradeCell, remove);
      cards.append(step);
    });
    column.append(head, addRow, cards);
    grid.append(column);
  });
}

function moveRouteCard(turn, from, to) {
  if (to < 0 || to >= turn.cardIds.length) return;
  [turn.cardIds[from], turn.cardIds[to]] = [turn.cardIds[to], turn.cardIds[from]];
  [turn.upgraded[from], turn.upgraded[to]] = [turn.upgraded[to], turn.upgraded[from]];
  [turn.configs[from], turn.configs[to]] = [turn.configs[to], turn.configs[from]];
  renderRoutes();
  recalculateAndSave();
}

function addRoute() {
  const route = makeRoute(`ルート${state.routes.length + 1}`, state.scenario.remainingTurns);
  const source = getSelectedRoute();
  route.turns.forEach((turn, index) => {
    const remaining = route.turns.length - index;
    turn.attribute = source?.turns[source.turns.length - remaining]?.attribute ?? turn.attribute;
  });
  state.routes.push(route);
  state.selectedRouteId = route.id;
  state.selectedResultRouteId = route.id;
  recalculateAndSave(true);
}

function duplicateRoute() {
  const source = getSelectedRoute();
  if (!source) return;
  const route = structuredClone(source);
  route.id = uuid();
  route.name = `${source.name} コピー`;
  state.routes.push(route);
  state.selectedRouteId = route.id;
  state.selectedResultRouteId = route.id;
  recalculateAndSave(true);
}

function deleteRoute() {
  const route = getSelectedRoute();
  if (!route || state.routes.length <= 1) return;
  state.routes = state.routes.filter((item) => item.id !== route.id);
  state.selectedRouteId = state.routes[0]?.id;
  if (state.selectedResultRouteId === route.id) state.selectedResultRouteId = state.routes[0]?.id;
  recalculateAndSave(true);
}

function initialTimedParamBoosts(s) {
  const buffs=normalizeTimedParamBoostRows(s).filter(row=>row.percent>0).map(row=>({value:row.percent/100,remaining:row.turns,fresh:row.fresh}));
  shareConcScoreBuffPeriods(buffs);
  return buffs;
}
function addTimedParamBoost(calc,value,duration) {
  calc.timedParamBoosts.push({value,remaining:duration,fresh:true});
  shareConcScoreBuffPeriods(calc.timedParamBoosts);
}
function endTimedParamBoostTurn(calc) {
  calc.timedParamBoosts=calc.timedParamBoosts.filter(buff=>{
    if(!buff.fresh||buff.ageThisTurn)buff.remaining--;
    delete buff.ageThisTurn;
    buff.fresh=false;
    return buff.remaining>0;
  });
}
function buildCalcState() {
  const s = state.scenario;
  const timedConcGainBoost = s.concGainBoostTurns > 0 ? s.concGainBoost / 100 : 0;
  const concScoreBuffs = [];
  for (const row of normalizeConcScoreRows(s)) {
    if (row.percent <= 0 || row.turns <= 0) continue;
    const sameTurn = row.fresh && concScoreBuffs.find(buff => buff.fresh && buff.remaining === row.turns);
    if (sameTurn) sameTurn.value += row.percent / 100;
    else concScoreBuffs.push({ value: row.percent / 100, remaining: row.turns, fresh: row.fresh });
  }
  shareConcScoreBuffPeriods(concScoreBuffs);
  return {
    concentration: s.concentration,
    good: s.good,
    paramBoost: (s.paramBoost+(s.specialCharacter?.type==='cmTsubame'?s.specialCharacter.count*10:0)) / 100,
    goodGainBoost: s.goodGainBoostTurns > 0 ? s.goodGainBoost / 100 : 0,
    goodGainBoostRemaining: Math.max(0, Math.floor(s.goodGainBoostTurns)),
    goodGainBoostFresh: Boolean(s.goodGainBoostFresh),
    concGainBoost: timedConcGainBoost,
    timedConcGainBoost,
    concGainBoostRemaining: Math.max(0, Math.floor(s.concGainBoostTurns)),
    concGainBoostFresh: Boolean(s.concGainBoostFresh),
    concScoreBoost: concScoreBuffs.reduce((sum, buff) => sum + buff.value, 0),
    concScoreBuffs,
    concGainAddBuffs: initialGainAdd(s.concGainAddRows),
    turnMultiplier: 1,
    superGood: false,
    superGoodTurns: s.initialSuperGoodTurns ?? 0,
    superGoodFresh: false,
    timedParamBoosts: initialTimedParamBoosts(s),
    score: 0,
    natsuyaRemaining: Math.max(1, Math.floor(s.natsuya.remaining)),
    kyakkouCount: s.kyakkou.count,
    sumikaPitemCount: s.sumikaPitem?.count ?? 0,
    tsubameRemaining: clampInt(s.tsubameActivations,0,2,0),
  };
}

function getGoodMultiplier(calc, goodRate = 1) {
  if (calc.good <= 0) return 1;
  // Compute the coefficient before calculateScore converts it to float32.
  if (!calc.superGood && !calc.superGoodTurns) return 1 + 0.5 * goodRate;
  return 1 + (0.5 + calc.good * 0.1) * goodRate;
}

function calculateScore(calc, base, options = {}) {
  const concRate = options.concRate ?? 1;
  // Common float32 model verified against the accepted vovi route and observed route-share hits.
  // Keep basic concentration and its additional multiplier contribution separate.
  const buffs = Array.isArray(calc.concScoreBuffs)
    ? calc.concScoreBuffs
    : [{ value: calc.concScoreBoost ?? 0, remaining: 0 }];
  const groups = new Map();

  for (const buff of buffs) {
    const key = buff.remaining;
    groups.set(key, (groups.get(key) ?? 0) + buff.value);
  }

  let factor = Math.fround(1);

  for (const value of groups.values()) {
    factor = Math.fround(factor + Math.fround(value));
  }
  const basic = Math.fround(Math.fround(calc.concentration)*factor);
  const extra = Math.fround(Math.fround(Math.fround(calc.concentration)*Math.fround(concRate-1))*factor);
  const step1 = Math.ceil(base)+Math.ceil(basic)+Math.ceil(extra);
  const goodMultiplier = Math.fround(getGoodMultiplier(calc, options.goodRate ?? 1));
  const goodAdjusted = step1 * goodMultiplier;
  const stanceAdjusted = options.stanceMultiplier === undefined
    ? goodAdjusted : Math.fround(goodAdjusted * options.stanceMultiplier);
  // Start with the permanent multiplier, then add each active bonus in order.
  let paramMultiplier = 1 + calc.paramBoost;
  for (const buff of calc.timedParamBoosts) paramMultiplier += buff.value;
  const step2 = Math.ceil(stanceAdjusted * paramMultiplier);
  const result = Math.ceil(Math.fround(step2 * Math.fround(calc.turnMultiplier)));
  return { base, concRate, step1, step2, result };
}

function addScore(calc, events, base, options = {}) {
  const count = Math.max(1, Math.floor(options.count ?? 1));
  let total = 0;
  for (let index = 0; index < count; index += 1) {
    const detail = calculateScore(calc, base, options);
    calc.score += detail.result;
    total += detail.result;
    const source = options.source ?? 'パラメータ';
    events.push(`${source} → +${fmt(detail.result)}`);
  }
  return total;
}

function addConcentration(calc, events, rawValue, source) {
  const extra=rawValue>0?(calc.concGainAddBuffs??[]).reduce((sum,b)=>sum+b.value,0):0;
  const boosted = ceilScore((rawValue+extra) * (1 + calc.concGainBoost));
  const before = calc.concentration;
  calc.concentration += boosted;
  if (calc.concentration !== before) events.push(`${source} 集中 ${fmt(before, 2)} → ${fmt(calc.concentration, 2)}`);
}

function resolveEffect(effect, upgraded = false) {
  if (!upgraded || !effect.upgradeEnabled) return effect;
  return {
    ...effect,
    value: effect.upgradeValue,
    count: effect.upgradeCount,
    concRate: effect.upgradeConcRate,
    goodRate: effect.upgradeGoodRate,
    delay: effect.upgradeDelay ?? effect.delay,
    repeat: effect.upgradeRepeat ?? effect.repeat,
    interval: effect.upgradeInterval ?? effect.interval,
  };
}

function currentParamBoost(calc) {
  return calc.timedParamBoosts.reduce((total, buff) => total + buff.value, calc.paramBoost);
}

function addGood(calc, events, value, source, direct) {
  const before = calc.good;
  const gained = value > 0 ? ceilScore(value * (1 + (calc.goodGainBoost ?? 0))) : value;
  if (calc.good === 0 && gained > 0) calc.goodFresh = true;
  calc.good = Math.max(0, calc.good + gained);
  if (calc.good !== before) events.push(`${source} 好調 ${fmt(before, 2)} → ${fmt(calc.good, 2)}`);
  if (direct && gained >= 7 && calc.tsubameRemaining > 0) {
    calc.tsubameRemaining--;
    addGood(calc, events, 6, 'アンバランス燕固有', true);
  }
}

function applyCardBody(calc, card, events, upgraded = false, goodBefore = calc.good, concBefore = calc.concentration, superGoodBefore = calc.superGoodTurns) {
  for (const effect of card.effects) {
    const threshold = effect.superGoodMinBefore ?? (card.id === 'route-card:かましちゃえ♪' && effect.type === 'goodScore' ? 5 : null);
    if (threshold != null && superGoodBefore < threshold) { events?.push(card.name + '：使用前の絶好調' + threshold + '未満につき加点なし'); continue; }
    if (card.id === 'route-card:楽観的' && effect.type === 'concentration' && goodBefore <= 0) continue;
    if (card.id === 'route-card:深呼吸' && effect.type === 'good' && concBefore < 3) continue;
    applyEffect(calc, card, effect, events, upgraded, '', true);
  }
}

function applyEffect(calc, card, rawEffect, events, upgraded = false, sourceSuffix = '', direct = false) {
  const effect = resolveEffect(rawEffect, upgraded);
  if (effect.count === 0) return;
  const value = number(effect.value);
  const source = `${card.name}${sourceSuffix}`;
  switch (effect.type) {
    case 'score':
      addScore(calc, events, value, {
        source, count: effect.count, concRate: number(effect.concRate, 1), goodRate: number(effect.goodRate, 1),
      });
      break;
    case 'goodScore':
      addScore(calc, events, calc.good * value / 100, {
        source: `${source}（好調${fmt(value, 2)}%）`,
        count: effect.count,
        concRate: number(effect.concRate, 1),
        goodRate: number(effect.goodRate, 1),
      });
      break;
    case 'concentration':
      if (value < 0 && !card.legacySnapshot) {
        const before = calc.concentration;
        calc.concentration = Math.max(0, calc.concentration + value);
        if (calc.concentration !== before) events.push(`${source} 集中 ${fmt(before, 2)} → ${fmt(calc.concentration, 2)}`);
      } else { const before=calc.concentration; addConcentration(calc, events, value, source); if(direct&&calc.specialLj&&calc.concentration-before>=7)addScore(calc,events,12,{source:'もうためらわない',concRate:1.5}); }
      break;
    case 'good':
      addGood(calc, events, value, source, direct);
      break;
    case 'superGood': {
      const before = calc.superGoodTurns;
      calc.superGoodTurns = Math.max(0, before + value);
      if (!before && calc.superGoodTurns) calc.superGoodFresh = true;
      if (before !== calc.superGoodTurns) events.push(source + ' 絶好調 ' + before + ' → ' + calc.superGoodTurns);
      break;
    }
    case 'paramBoost':
      if (effect.duration > 0) addTimedParamBoost(calc,value / 100,effect.duration);
      else calc.paramBoost += value / 100;
      events.push(`${source} パラメータ上昇量増加 ${signed(value, '%')} → ${fmt(currentParamBoost(calc) * 100, 2)}%`);
      break;
    case 'concGainAdd':
      gainAdd(calc,value,clampInt(effect.duration,1,99,4));
      events.push(`${source} 集中増加量追加 ${signed(value,'')}（${effect.duration??4}ターン）`);break;
    case 'concGainBoost':
      calc.concGainBoost += value / 100;
      events.push(`${source} 集中増加量増加 ${signed(value, '%')} → ${fmt(calc.concGainBoost * 100, 2)}%`);
      break;
    case 'concScoreBoost':
      if (effect.goodThreshold != null && calc.good > number(effect.goodThreshold)) {
        events.push(`${source} 好調${effect.goodThreshold}以下の条件を満たさないため集中強化なし`);
        break;
      }
      addConcScoreBuff(calc, value / 100, clampInt(effect.duration, 1, 99, 3));
      if (value !== 0) events.push(`${source} 集中強化 ${signed(value, '%')}（${effect.duration ?? 3}ターン）`);
      break;
    default:
      events.push(`未対応の効果: ${effect.type}`);
  }
}

function applyNatsuya(calc, events) {
  const setting = state.scenario.natsuya;
  if (!setting.enabled) return;
  calc.natsuyaRemaining -= 1;
  if (calc.natsuyaRemaining > 0) events.push(`夏夜発動まで残り${calc.natsuyaRemaining}回`);
  if (calc.natsuyaRemaining <= 0) {
    addScore(calc, events, natsuyaScore(setting), { source: '夏夜', concRate: 1 });
    calc.natsuyaRemaining = 5;

  }
}

function applyExternalEffect(id, calc, card, events) {
  const s = state.scenario;
  const isSkill = ['active', 'mental', 'trouble'].includes(card.kind);
  if (id === 'negai' && card.kind === 'active' && s.negai.enabled) {
    addConcentration(calc, events, 1, '願いの力');
  } else if (id === 'entertainment' && card.kind === 'active' && s.entertainment.enabled) {
    addScore(calc, events, entertainmentScore(s.entertainment), {
      source: '至高のエンタメ',
      count: s.entertainment.national ? 2 : 1,
      concRate: 1,
    });
  } else if (id === 'natsuya' && isSkill) {
    applyNatsuya(calc, events);
  }
}

function scheduleReservedEffects(queue, card, usedAtRemaining, upgraded, routeStartRemaining) {
  card.reservedEffects.forEach((rawEffect) => {
    const effect = resolveEffect(rawEffect, upgraded);
    if (effect.count === 0) return;
    const delay = clampInt(effect.delay, 1, 99, 1);
    const repeat = clampInt(effect.repeat, 1, 99, 1);
    const interval = clampInt(effect.interval, 1, 99, 1);
    for (let index = 0; index < repeat; index += 1) {
      const targetRemaining = usedAtRemaining - delay - index * interval;
      if (targetRemaining < 1 || targetRemaining > routeStartRemaining) continue;
      if (!queue.has(targetRemaining)) queue.set(targetRemaining, []);
      queue.get(targetRemaining).push({ card, effect: structuredClone(effect) });
    }
  });
}

function simulateRoute(route) {
  const calc = buildCalcState();
  const special=normalizeSpecialCharacter(state.scenario.specialCharacter);
  let specialCount=special?.count??0,specialRemaining=special?.remaining??0,excluded=special?.excluded??0;
  let roarExiled=false,roarCost=special?.type==='roar'&&route.turns.length<=(special.enhanced?5:4)&&state.scenario.roarInitialCost!==false;
  const ljBuffs=[];
  if(special)calc.tsubameRemaining=special.type==='tsubame'?special.passiveRemaining:0;
  if(special?.type==='sumika')calc.sumikaPitemCount=special.count;
  if(special?.type==='lj'){
    calc.specialLj=special.passive;
    if(special.legend)calc.concGainBoost+=.1;
    for(const turns of special.ljTurns)if(turns>0){ljBuffs.push({remaining:turns,fresh:false});calc.concGainBoost+=.25;}
  }
  const warnings = [];
  const turns = [];
  const reservedQueue = new Map();
  state.scenario.carryInCards.forEach((entry) => {
    const definition = getCard(entry.cardId);
    const card = resolveCard(definition, entry.config ?? { base: entry.upgraded ? 'plus' : 'base' });
    if (!card) {
      warnings.push('開始前使用カードに削除済みのカードがあります。');
      return;
    }
    if (card.reservedEffects.length === 0 && !card.endTurnEffects?.length) {
      warnings.push(`${card.name}: 予約効果が定義されていません。`);
      return;
    }
    if (definition.name === '魅惑のパフォーマンス' && entry.reservedTurns != null) {
      const skip = entry.skipStartTurn ? 1 : 0;
      card.reservedEffects = card.reservedEffects.filter(effect => effect.delay > skip && effect.delay <= clampInt(entry.reservedTurns, 1, 2, 1));
      scheduleReservedEffects(reservedQueue, card, route.turns.length + 1, false, route.turns.length);
      return;
    }
    if (isHachikuCard(definition) && entry.reservedTurns != null) {
      const skip = entry.skipStartTurn ? 1 : 0;
      const repeat = Math.min(clampInt(entry.reservedTurns, 1, 4, 1), route.turns.length) - skip;
      if (repeat > 0) {
        card.reservedEffects = card.reservedEffects.map(effect => ({ ...effect, delay: 1, interval: 1, repeat }));
        scheduleReservedEffects(reservedQueue, card, route.turns.length + 1 - skip, false, route.turns.length);
      }
      return;
    }
    scheduleReservedEffects(
      reservedQueue,
      card,
      definition.name === '成就' ? route.turns.length + 1
        : clampInt(entry.usedAtRemaining, 1, 99, state.scenario.remainingTurns + 1),
      false,
      route.turns.length,
    );
  });
  route.turns.forEach((turn, turnIndex) => {
    calc.goodFresh = false;
    const remaining = route.turns.length - turnIndex;
    calc.turnMultiplier = state.scenario.multipliers[turn.attribute] / 100;
    const turnStartScore = calc.score;
    const startEvents = [];
    const beforeReservedScore = calc.score;
    if(turnIndex>0&&special){
      if(special.type==='starmine'&&special.starMineTurns>0){
        if(turnIndex===special.starMineTurns-1)addGood(calc,startEvents,7,'朝が満たすまで',false);
        if(turnIndex===special.starMineTurns)startEvents.push('朝が満たすまで：スキルカード使用数追加+1');
      }
      if(special.type==='hiro'&&remaining===state.scenario.hiroTriggerRemaining)addConcentration(calc,startEvents,special.enhanced?7:5,'まだ見ぬ世界へ');
      roarCost=false;
      if(special.type==='roar'&&remaining<=(special.enhanced?5:4)&&specialRemaining>0&&roarExiled){
        specialRemaining--;roarExiled=false;roarCost=true;
      }
      if(special.type==='christmas'){
        if(remaining<=2&&specialRemaining>0){specialRemaining--;addScore(calc,startEvents,calc.good*.7,{source:'クリ佑芽Pアイテム'});}
        if(special.passive)addGood(calc,startEvents,2,'おすそわけですっ！',false);
      }
    }
    (reservedQueue.get(remaining) ?? []).forEach((entry) => {
      applyEffect(calc, entry.card, entry.effect, startEvents);
    });
    reservedQueue.delete(remaining);
    const startScore = calc.score - beforeReservedScore;
    const startState = {
      concScoreBoost: calc.concScoreBoost,
      concScoreBuffs: structuredClone(calc.concScoreBuffs),
      cumulativeScore: calc.score,
      concentration: calc.concentration,
      good: calc.good,
      kyakkouCount: calc.kyakkouCount,
      sumikaPitemCount: calc.sumikaPitemCount,
      superGoodTurns:calc.superGoodTurns,
    };
    const cards = [];
    turn.cardIds.forEach((cardId, cardIndex) => {
      const baseCard=getCard(cardId);
      const config=turn.configs?.[cardIndex] ?? {base:turn.upgraded?.[cardIndex]?'plus':'base'};
      const card = resolveCard(baseCard,config);
      if (!card) {
        warnings.push(`残り${remaining}ターン ${cardIndex + 1}枚目が削除済みです。`);
        return;
      }
      const upgraded = false;
      if (card.unconfigured) warnings.push(`${card.name}: 追加強化が未設定です。`);
      const beforeScore = calc.score;
      const goodBefore = calc.good;
      const concBefore = calc.concentration;
      const superGoodBefore = calc.superGoodTurns;
      const events = [];
      let paid=false;
      card.preEffects.forEach((rawEffect)=>{const effect=roarCost&&rawEffect.value<0&&['good','concentration','superGood'].includes(rawEffect.type)?{...rawEffect,value:rawEffect.value*2}:rawEffect;const before={good:calc.good,concentration:calc.concentration,superGoodTurns:calc.superGoodTurns};applyEffect(calc,{...card,name:'使用時効果'},effect,events,upgraded,'',true);if(effect.count!==0&&effect.value<0&&(calc.good<before.good||calc.concentration<before.concentration||calc.superGoodTurns<before.superGoodTurns))paid=true;});
      const itemReady=(special?special.type==='misuzu':state.scenario.misuzuEnabled)&&paid&&calc.concentration>=13;
      const name=baseCard.name;
      const michiReady=special?.type==='michi'&&paid&&calc.good>=3;
      const concentrationCard=card.effects.some(e=>e.type==='concentration'&&e.value>0&&e.count!==0)&&!(name==='楽観的'&&goodBefore<=0);
      state.externalOrder.filter((id) => id !== 'natsuya').forEach((id) => applyExternalEffect(id, calc, card, events));
      if(!special||special.type==='sumika')applySumikaPitem(calc, card, events,special?.type==='sumika');
      if(special){
        const advance=(interval,limited,fn)=>{if(limited&&specialRemaining<=0)return;if(++specialCount>=interval){specialCount=0;if(limited)specialRemaining--;fn();}};
        if(special.type==='tsubame'&&card.kind==='mental'&&calc.concentration>=13)advance(3,true,()=>addConcentration(calc,events,6,'乖離する美学'));
        if(special.type==='ed'&&concentrationCard)advance(3,false,()=>addConcentration(calc,events,Math.ceil(excluded/2),'ED佑芽Pアイテム'));
        if(special.type==='lj'&&card.kind==='active')advance(2,true,()=>{ljBuffs.push({remaining:5,fresh:true});shareConcScoreBuffPeriods(ljBuffs);calc.concGainBoost+=.25;events.push('LJ清夏Pアイテム：集中増加量+25%（5ターン）');});
        if(special.type==='shuki'&&card.kind==='mental'){addConcentration(calc,events,2,'自己肯定感爆上げ↑↑');if(special.doubled)addConcentration(calc,events,2,'自己肯定感爆上げ↑↑');}
      }
      applyExternalEffect('natsuya', calc, card, events);
      applyCardBody(calc, card, events, upgraded, goodBefore, concBefore, superGoodBefore);
      if(name==='狂い咲け！'&&excluded>=4)addScore(calc,events,5,{source:name});
      if(name==='獲物はあなた'){if(remaining<=5)addScore(calc,events,5,{source:name});if(remaining===1)addScore(calc,events,10,{source:name});roarExiled=true;}
      if(name==='どきどきはそのまま'&&calc.concentration>=10){const plus=config.base==='plus';addScore(calc,events,plus?67:40,{source:name,concRate:plus?5.5:5});}
      if(michiReady){addConcentration(calc,events,2,'みちなる千奈Pアイテム');addGood(calc,events,-1,'みちなる千奈Pアイテム',false);}
      if(special?.type==='cm'&&name==='軽い足取り'&&specialRemaining>0){specialRemaining--;addGood(calc,events,special.enhanced?2:1,'CM咲季Pアイテム',false);}
      if(itemReady){addConcentration(calc,events,(special?special.enhanced:state.scenario.misuzuPitemEnhanced)?3:2,'夏の足音');addConcScoreBuff(calc,.05,1);events.push('夏の足音 集中強化 +5%（1ターン）');}
      scheduleReservedEffects(reservedQueue, card, remaining, upgraded, route.turns.length);
      applyKyakkou(calc, card, events, goodBefore);
      if(['スリリング','エキサイト','獲物はあなた','始まりの合図','はじまりの合図','眠気'].includes(name))excluded++;
      cards.push({
        index: cardIndex + 1,
        name: `${card.name}${upgraded ? '（強化）' : ''}`,
        upgraded,
        deltaScore: calc.score - beforeScore,
        cumulativeScore: calc.score,
        concentration: calc.concentration,
        good: calc.good,
        superGoodTurns:calc.superGoodTurns,
        paramBoost: currentParamBoost(calc),
        concGainBoost: calc.concGainBoost,
        concScoreBoost: calc.concScoreBoost,
        concScoreBuffs: structuredClone(calc.concScoreBuffs),
        kyakkouCount: calc.kyakkouCount,
        sumikaPitemCount: calc.sumikaPitemCount,
        events,
      });
    });
    const endEvents = [];
    for (const entry of state.scenario.carryInCards) {
      if (remaining > entry.usedAtRemaining) continue;
      const usedCard = resolveCard(getCard(entry.cardId), entry.config ?? {base:'base'});
      for (const effect of usedCard?.endTurnEffects ?? []) {
        applyEffect(calc, usedCard, effect, endEvents, false);
      }
    }
    if (state.scenario.tenshin.enabled && calc.concentration >= 3) {
      addConcentration(calc, endEvents, 2, '天真爛漫');
    }
    for(const b of ljBuffs){if(!b.fresh||b.ageThisTurn)b.remaining--;delete b.ageThisTurn;b.fresh=false;if(b.remaining===0)calc.concGainBoost-=.25;}
    for(let i=ljBuffs.length-1;i>=0;i--)if(ljBuffs[i].remaining<=0)ljBuffs.splice(i,1);
    endConcScoreBuffTurn(calc);ageGainAdd(calc);
    if (!calc.superGoodFresh) calc.superGoodTurns = Math.max(0, calc.superGoodTurns - 1);
    calc.superGoodFresh = false;
    endTimedParamBoostTurn(calc);
    const goodBeforeEnd = calc.good;
    if (!calc.goodFresh) calc.good = Math.max(0, calc.good - 1);
    endInitialGainBoostTurn(calc);
    if (startState.concScoreBuffs.some(buff => buff.value !== 0)) startEvents.unshift(`開始時の集中強化: ${concScoreBuffText(startState.concScoreBuffs)}`);
    turns.push({
      index: turnIndex + 1,
      remaining,
      attribute: turn.attribute,
      multiplier: state.scenario.multipliers[turn.attribute],
      score: calc.score - turnStartScore,
      cumulativeScore: calc.score,
      startScore,
      startEvents,
      startState,
      cards,
      endEvents,
      endState: {
        kyakkouCount: calc.kyakkouCount,
        sumikaPitemCount: calc.sumikaPitemCount,
        concentration: calc.concentration,
        good: calc.good,
        superGoodTurns:calc.superGoodTurns,
        goodBeforeEnd,
        goodGainBoost: calc.goodGainBoost,
        goodGainBoostRemaining: calc.goodGainBoostRemaining,
        concGainBoostRemaining: calc.concGainBoostRemaining,
        paramBoost: currentParamBoost(calc),
        concGainBoost: calc.concGainBoost,
        concScoreBoost: calc.concScoreBoost,
        concScoreBuffs: structuredClone(calc.concScoreBuffs),
      },
    });
  });
  return {
    routeId: route.id,
    name: route.name,
    totalScore: calc.score,
    finalState: {
      kyakkouCount: calc.kyakkouCount,
      sumikaPitemCount: calc.sumikaPitemCount,
      concentration: calc.concentration,
      good: calc.good,
      superGoodTurns:calc.superGoodTurns,
      paramBoost: currentParamBoost(calc),
      concGainBoost: calc.concGainBoost,
      concScoreBoost: calc.concScoreBoost,
    },
    turns,
    warnings,
  };
}

function recalculateAndSave(renderRouteToo = false) {
  recalculate(renderRouteToo);
  queueSave();
}

function recalculate(renderRouteToo = false) {
  syncCalculatorDrinkDisplay();
  latestResults = state.routes.map(simulateRoute);
  renderResults();
  if (renderRouteToo) renderRoutes();
  else updateRouteScores();
}

function updateRouteScores() {
  document.querySelectorAll('.route-name-item').forEach((item) => {
    const result = latestResults.find((entry) => entry.routeId === item.dataset.routeId);
    const score = item.querySelector('.score');
    if (score) score.textContent = fmt(displayedTotal(result));
  });
  const selected = getSelectedRoute();
  if (selected) {
    const result = latestResults.find((entry) => entry.routeId === selected.id);
    $('route-total-preview').textContent = `現在の合計 ${fmt(displayedTotal(result))}`;
  }
}

function displayedCumulativeScore(score) {
  return score + (state.scenario.showFinalScore ? state.scenario.previousScore : 0);
}

function displayedTotal(result) {
  return displayedCumulativeScore(result?.totalScore ?? 0);
}

function renderResults() {
  $('show-final-score').checked = state.scenario.showFinalScore;
  renderRanking();
  renderResultDetail();
}

function renderRanking() {
  const container = $('ranking');
  container.textContent = '';
  if (latestResults.length === 0) {
    container.textContent = 'ルートがありません';
    return;
  }
  const sorted = [...latestResults].sort((a, b) => b.totalScore - a.totalScore);
  const highlightBest = sorted.length > 1;
  const bestTurns = Array.from({ length: state.scenario.remainingTurns }, (_, turnIndex) => (
    Math.max(...sorted.map((result) => result.turns[turnIndex]?.score ?? 0))
  ));
  const bestTotal = Math.max(...sorted.map((result) => result.totalScore));
  const table = document.createElement('table');
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['順位', 'ルート名', '合計', '1位との差', ...Array.from({ length: state.scenario.remainingTurns }, (_, index) => `${state.scenario.remainingTurns - index}T`)]
    .forEach((text) => {
      const th = document.createElement('th');
      th.textContent = text;
      headRow.append(th);
    });
  head.append(headRow);
  const body = document.createElement('tbody');
  sorted.forEach((result, index) => {
    const row = document.createElement('tr');
    row.className = `selectable${result.routeId === state.selectedResultRouteId ? ' selected' : ''}${index === 0 ? ' rank-1' : ''}`;
    row.addEventListener('click', () => {
      state.selectedResultRouteId = result.routeId;
      renderResults();
      queueSave();
    });
    const total = displayedTotal(result);
    const difference = total - displayedTotal(sorted[0]);
    const values = [index + 1, result.name, fmt(total), fmt(difference), ...result.turns.map((turn) => fmt(turn.score))];
    values.forEach((value, cellIndex) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      const turnIndex = cellIndex - 4;
      if (highlightBest && turnIndex >= 0 && turnIndex < result.turns.length && result.turns[turnIndex].score === bestTurns[turnIndex]) {
        cell.classList.add('best-score');
      }
      if (highlightBest && cellIndex === 2 && result.totalScore === bestTotal) {
        cell.classList.add('best-score');
      }
      row.append(cell);
    });
    body.append(row);
  });
  table.append(head, body);
  container.append(table);
}

function metric(label, value) {
  const box = document.createElement('div');
  box.className = 'metric';
  const labelNode = document.createElement('div');
  labelNode.className = 'muted';
  labelNode.textContent = label;
  const valueNode = document.createElement('div');
  valueNode.className = 'metric-value';
  valueNode.textContent = value;
  box.append(labelNode, valueNode);
  return box;
}

function renderResultDetail() {
  let result = latestResults.find((item) => item.routeId === state.selectedResultRouteId);
  if (!result) {
    result = latestResults[0];
    state.selectedResultRouteId = result?.routeId ?? null;
  }
  const summary = $('result-summary');
  const detail = $('result-detail');
  summary.textContent = '';
  detail.textContent = '';
  if (!result) return;
  $('result-title').textContent = `${result.name} の詳細`;
  summary.append(
    metric(state.scenario.showFinalScore ? '最終スコア' : '合計スコア', fmt(displayedTotal(result))),
    metric('最終集中', fmt(result.finalState.concentration, 2)),
    metric('最終好調', fmt(result.finalState.good, 2)),
    metric('パラメータ上昇量', `${fmt(result.finalState.paramBoost * 100, 2)}%`),
  );
  result.warnings.forEach((warning) => {
    const node = document.createElement('p');
    node.className = 'note error';
    node.textContent = warning;
    detail.append(node);
  });
  result.turns.forEach((turn) => detail.append(renderTurnResult(turn)));
}

function renderTurnResult(turn) {
  const box = document.createElement('details');
  box.className = 'turn-result';
  box.open = true;
  const summary = document.createElement('summary');
  summary.dataset.attribute = turn.attribute;
  summary.textContent = `残り${turn.remaining}ターン・${ATTRIBUTE_LABELS[turn.attribute]} ${fmt(turn.multiplier)}%　${fmt(turn.score)}（累計 ${fmt(displayedCumulativeScore(turn.cumulativeScore))}）`;
  const body = document.createElement('div');
  body.className = 'turn-result-body';
  if (turn.cards.length === 0 && turn.startEvents.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'カードなし';
    body.append(empty);
  } else {
    const table = document.createElement('table');
    const head = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['#', 'カード', '使用スコア', '累計', '集中', '好調'].forEach((text) => {
      const th = document.createElement('th');
      th.textContent = text;
      headRow.append(th);
    });
    head.append(headRow);
    const tbody = document.createElement('tbody');
    if (turn.startScore !== 0 || turn.startEvents.some(event => !event.startsWith('開始時の集中強化:'))) {
      const startRow = document.createElement('tr');
      ['—', 'ターン開始時予約', fmt(turn.startScore), fmt(displayedCumulativeScore(turn.startState.cumulativeScore)), fmt(turn.startState.concentration, 2), fmt(turn.startState.good, 2)]
        .forEach((value) => {
          const td = document.createElement('td');
          td.textContent = value;
          startRow.append(td);
        });
      tbody.append(startRow);
      if (state.logDetail) {
        const logRow = document.createElement('tr');
        const logCell = document.createElement('td');
        logCell.colSpan = 6;
        const list = document.createElement('ul');
        list.className = 'events';
        turn.startEvents.forEach((event) => {
          const item = document.createElement('li');
          item.textContent = event;
          list.append(item);
        });
        logCell.append(list);
        logRow.append(logCell);
        tbody.append(logRow);
      }
    }
    turn.cards.forEach((card) => {
      const row = document.createElement('tr');
      [card.index, card.name, fmt(card.deltaScore), fmt(displayedCumulativeScore(card.cumulativeScore)), fmt(card.concentration, 2), fmt(card.good, 2)]
        .forEach((value) => {
          const td = document.createElement('td');
          td.textContent = value;
          row.append(td);
        });
      tbody.append(row);
      if (state.logDetail) {
        const logRow = document.createElement('tr');
        const logCell = document.createElement('td');
        logCell.colSpan = 6;
        const list = document.createElement('ul');
        list.className = 'events';
        (card.events.length ? card.events : ['効果なし']).forEach((event) => {
          const item = document.createElement('li');
          item.textContent = event;
          list.append(item);
        });
        logCell.append(list);
        logRow.append(logCell);
        tbody.append(logRow);
      }
    });
    table.append(head, tbody);
    body.append(table);
  }
  const end = document.createElement('p');
  end.className = 'muted';
  end.style.marginTop = '6px';
  const endParts = [...(turn.endEvents ?? [])];
  endParts.push(`好調 ${fmt(turn.endState.goodBeforeEnd, 2)} → ${fmt(turn.endState.good, 2)}`);
  if (turn.endState.concGainBoost) endParts.push(`集中増加量 ${fmt(turn.endState.concGainBoost * 100, 2)}%（残り${turn.endState.concGainBoostRemaining}ターン）`);
  if (turn.endState.goodGainBoost) endParts.push(`好調増加量 ${fmt(turn.endState.goodGainBoost * 100, 2)}%（残り${turn.endState.goodGainBoostRemaining}ターン）`);
  if (turn.remaining > 1 && turn.endState.concScoreBuffs.some(buff => buff.value !== 0)) endParts.push(`次ターンの集中強化：${concScoreBuffText(turn.endState.concScoreBuffs)}`);
  endParts.push(`パラメータ上昇量 ${fmt(turn.endState.paramBoost * 100, 2)}%`);
  end.textContent = endParts.join(' / ');
  body.append(end);
  box.append(summary, body);
  return box;
}

function renderAll() {
  renderCardLibrary();
  renderCardEditor();
  renderExternalOrder();
  renderCarryInCards();
  renderConcGainAddRows();
  renderScenePresets();
  recalculate();
  renderRoutes();
  showCardSubview(cardEditorOpen ? 'editor' : 'library');
  showStep(state.activeStep);
}

function bindEvents() {
  $('add-conc-gain-add').addEventListener('click',()=>{state.scenario.concGainAddRows.push({value:1,turns:4,fresh:false});renderConcGainAddRows();recalculateAndSave();});
  let selectOnClick = null;
  const selectableInput = target => target instanceof HTMLInputElement
    && (target.type === 'number' || target.id === 'route-name') && !target.disabled && !target.readOnly;
  document.addEventListener('pointerdown', ({ target }) => {
    selectOnClick = selectableInput(target) && document.activeElement !== target ? target : null;
  }, true);
  document.addEventListener('focusin', ({ target }) => {
    if (selectableInput(target)) target.select();
  }, true);
  document.addEventListener('click', ({ target }) => {
    const input = selectOnClick;
    selectOnClick = null;
    // Restore selection after the first click/tap places its caret.
    if (target === input && selectableInput(input) && document.activeElement === input) input.select();
  }, true);

  $('show-final-score').addEventListener('change', () => {
    state.scenario.showFinalScore = $('show-final-score').checked;
    renderResults();
    updateRouteScores();
    queueSave();
  });
  document.querySelectorAll('[data-step]').forEach((step) => {
    step.addEventListener('click', () => { cardManagerOpen = false; showStep(Number(step.dataset.step)); });
  });
  $('open-card-manager').addEventListener('click', openCardManager);
  $('back-to-main').addEventListener('click', closeCardManager);
  $('save-now').addEventListener('click', () => saveNow());
  $('card-search').addEventListener('input', renderCardLibrary);
  $('card-kind-filter').addEventListener('change', renderCardLibrary);
  $('card-sort').addEventListener('change', renderCardLibrary);
  $('back-card-library').addEventListener('click', () => showCardSubview('library'));
  $('add-card').addEventListener('click', () => {
    const card = {
      id: uuid(), name: '新規カード', kind: 'active', ljReaction: false,
      preEffects: [], effects: [makeEffect()], reservedEffects: [],
    };
    state.cards.push(card);
    state.selectedCardId = card.id;
    renderCardsAndRoutes();
    showCardSubview('editor');
  });

  SCENARIO_INPUT_IDS.forEach((id) => {
    const input = $(id);
    const update = () => {
      readScenarioFromInputs();
      if (id === 'remaining-turns') {renderRoutes();if(state.scenario.specialCharacter?.type==='hiro')renderCarryInCards();}
      recalculate();
      queueSave();
    };
    input.addEventListener('input', update);
    input.addEventListener('change', () => {
      if (id === 'initial-super-good-turns') input.value = clampInt(input.value,0,99,0);
      update();
    });
    if (id === 'initial-super-good-turns') input.addEventListener('blur', () => { input.value = clampInt(input.value,0,99,0); });
  });

  $('scene-preset-select').addEventListener('change', () => {
    state.selectedScenePresetId = $('scene-preset-select').value;
    renderScenePresets();
    queueSave();
  });
  $('load-scene-preset').addEventListener('click', loadScenePreset);
  $('save-scene-preset').addEventListener('click', saveNewScenePreset);
  $('overwrite-scene-preset').addEventListener('click', overwriteScenePreset);
  $('delete-scene-preset').addEventListener('click', deleteScenePreset);
  $('add-carry-in').addEventListener('click', addCarryInCard);

  $('add-route').addEventListener('click', addRoute);
  $('duplicate-route').addEventListener('click', duplicateRoute);
  $('delete-route').addEventListener('click', deleteRoute);
  $('route-name').addEventListener('input', () => {
    const route = getSelectedRoute();
    if (!route) return;
    route.name = $('route-name').value;
    recalculate();
    renderRoutes();
    queueSave();
  });

  $('log-detail').addEventListener('change', () => {
    state.logDetail = $('log-detail').checked;
    renderResultDetail();
    queueSave();
  });

  const dialog = $('data-dialog');
  $('open-data').addEventListener('click', () => dialog.showModal());
  $('close-data').addEventListener('click', () => dialog.close());
  ['export-route', 'share-edit-route', 'share-result-route'].forEach(id => $(id).addEventListener('click', exportSelectedRoute));
  $('export-json').addEventListener('click', async () => {
    const json = JSON.stringify(collectSaveData(), null, 2);
    $('save-json').value = json;
    try {
      await navigator.clipboard.writeText(json);
      setSaveStatus('JSONを書き出してコピーしました');
    } catch {
      setSaveStatus('JSONを書き出しました');
    }
  });
  $('export-cards').addEventListener('click', async () => {
    $('save-json').value = JSON.stringify({ version: 8, plan: collectSaveData().plan, kind: 'card-definitions', cards: state.cards }, null, 2);
    try { await navigator.clipboard.writeText($('save-json').value); } catch {}
    setSaveStatus('カード定義を書き出しました');
  });
  $('import-cards').addEventListener('click', () => {
    try {
      const data = JSON.parse($('save-json').value);
      if (!Array.isArray(data.cards)) throw new Error('カード定義がありません');
      const imported = migrateSavedData({ ...data, scenario: defaultScenario(), routes: [] }).cards;
      for (const card of imported) {
        const previous = state.cards.find(c => c.id === card.id || c.name === card.name);
        if (!previous) { state.cards.push(card); continue; }
        preserveMissingConfigurations(previous, card);
        card.id = previous.id;
        state.cards[state.cards.indexOf(previous)] = card;
      }
      renderAll(); saveNow('カード定義を読み込みました'); dialog.close();
    } catch (error) { setSaveStatus('読込失敗: ' + error.message); }
  });
  $('import-json').addEventListener('click', () => {
    try {
      const current = localStorage.getItem(STORAGE_KEY);
      if (current) localStorage.setItem(IMPORT_BACKUP_KEY, current);
      restoreState(JSON.parse($('save-json').value));
      saveNow('JSONを読み込みました');
      dialog.close();
    } catch (error) {
      setSaveStatus(`JSON読込失敗: ${error.message}`);
    }
  });
  $('reset-storage').addEventListener('click', async () => {
    if (!await showActionDialog('保存データを初期値に戻しますか？')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = makeDefaultState();
    applyScenarioToInputs();
    $('log-detail').checked = false;
    renderAll();
    saveNow('初期値に戻しました');
    dialog.close();
  });
}

function slotConfig(turn, index) {
  turn.configs ??= [];
  return turn.configs[index] ??= blankConfig();
}

function migrateSavedDataWithLegacy(data) {
  const result = readSavedData(data);
  if (!result.cards.some(card => card.name === '精神統一')) result.cards.push(RouteCardModel.makeCatalog().find(card => card.name === '精神統一'));
  if (Number(data.version) >= 5) {
    result.cards.forEach(ensureVariants);
    return result;
  }
  const oldCards = result.cards;
  const migrated = RouteCardModel.migrateLegacy(oldCards, oldCards.map(c => c.id));
  const byId = new Map(oldCards.map((card, index) => [card.id, migrated.route[index]]));
  result.cards = migrated.cards;
  const convert = (id, upgraded) => {
    const entry = byId.get(id);
    return entry ? { ...entry, base: upgraded ? 'plus' : 'base' } : { cardId: id, ...blankConfig() };
  };
  result.routes.forEach(route => route.turns.forEach(turn => {
    const entries = turn.cardIds.map((id, index) => convert(id, turn.upgraded[index]));
    turn.cardIds = entries.map(entry => entry.cardId);
    turn.configs = entries;
  }));
  const convertScenario = scenario => {
    for (const entry of scenario.carryInCards) {
      entry.config = convert(entry.cardId, entry.upgraded);
      entry.cardId = entry.config.cardId;
    }
  };
  convertScenario(result.scenario);
  result.scenePresets.forEach(preset => convertScenario(preset.scenario));
  result.selectedCardId = byId.get(result.selectedCardId)?.cardId ?? result.cards[0]?.id;
  return result;
}

function openRouteCardDialog(target) {
  routeEditTarget = target;
  renderRouteCardDialog();
  $('route-card-dialog').showModal();
}

function renderRouteCardDialog() {
  if (!routeEditTarget) return;
  const { entry, turn, index } = routeEditTarget;
  const cardId = entry ? entry.cardId : turn.cardIds[index];
  const card = getCard(cardId);
  const config = entry ? (entry.config ??= blankConfig()) : slotConfig(turn, index);
  $('route-card-title').textContent = `${card?.name ?? 'カード'} の設定`;
  const container = $('route-card-content');
  container.textContent = '';
  if (!card) return;
  container.append(RouteCardEditor.renderConfiguration(card, config, () => {
    renderRouteCardDialog(); renderRoutes(); renderCarryInCards(); recalculateAndSave();
  }, renderEffectGroup, EFFECT_TYPES));
}

function preserveMissingConfigurations(previous, imported) {
  const keep = config => {
    if (!config || config.override) return;
    if ((config.custom && !imported.variants.customs.some(v => v.id === config.custom)) ||
        (config.enhancement && !imported.variants.enhancements.some(v => v.id === config.enhancement))) {
      const resolved = resolveCard(previous, config);
      config.override = { preEffects: resolved.preEffects, effects: resolved.effects, reservedEffects: resolved.reservedEffects, kind: resolved.kind, ljReaction: resolved.ljReaction };
      config.custom = ''; config.enhancement = '';
    }
  };
  state.routes.forEach(route => route.turns.forEach(turn => turn.cardIds.forEach((id, index) => {
    if (id === previous.id) keep(slotConfig(turn, index));
  })));
  [state.scenario, ...state.scenePresets.map(p => p.scenario)].forEach(scenario => scenario.carryInCards.forEach(entry => {
    if (entry.cardId === previous.id) keep(entry.config);
  }));
}

$('close-route-card').addEventListener('click', () => $('route-card-dialog').close());
$('route-card-dialog').addEventListener('close', () => {
  routeEditTarget = null;
  renderRoutes(); recalculateAndSave();
});

bindEvents();
if (!loadSavedData()) {
  applyScenarioToInputs();
  renderAll();
}

showStep(1);

// Merge equal-duration grants within the current turn; keep prior-turn grants separate.
function shareConcScoreBuffPeriods(buffs) {
  const agingDurations = new Set(buffs.filter(buff => !buff.fresh).map(buff => buff.remaining));
  for (const buff of buffs) {
    if (buff.fresh && agingDurations.has(buff.remaining)) buff.ageThisTurn = true;
  }
}
function gainAdd(calc,value,duration,fresh=true){const buffs=calc.concGainAddBuffs;const same=buffs.find(b=>b.fresh===fresh&&b.remaining===duration);if(same)same.value+=value;else buffs.push({value,remaining:duration,fresh});shareConcScoreBuffPeriods(buffs);}
function initialGainAdd(rows){const calc={concGainAddBuffs:[]};for(const row of rows??[])if(row.value>0)gainAdd(calc,row.value,row.turns,row.fresh);return calc.concGainAddBuffs;}
function ageGainAdd(calc){for(const b of calc.concGainAddBuffs){if(!b.fresh||b.ageThisTurn)b.remaining--;delete b.ageThisTurn;b.fresh=false;}calc.concGainAddBuffs=calc.concGainAddBuffs.filter(b=>b.remaining>0);}
function addConcScoreBuff(calc, value, duration) {
  const sameTurn = calc.concScoreBuffs.find(buff => buff.fresh && buff.remaining === duration);
  if (sameTurn) sameTurn.value += value;
  else calc.concScoreBuffs.push({ value, remaining: duration, fresh: true });
  shareConcScoreBuffPeriods(calc.concScoreBuffs);
  calc.concScoreBoost = calc.concScoreBuffs.reduce((sum, buff) => sum + buff.value, 0);
}
function endConcScoreBuffTurn(calc) {
  for (const buff of calc.concScoreBuffs) {
    if (!buff.fresh || buff.ageThisTurn) buff.remaining -= 1;
    delete buff.ageThisTurn;
    buff.fresh = false;
  }
  calc.concScoreBuffs = calc.concScoreBuffs.filter(buff => buff.remaining > 0);
  calc.concScoreBoost = calc.concScoreBuffs.reduce((sum, buff) => sum + buff.value, 0);
}
function concScoreBuffText(buffs = []) {
  const totals = new Map();
  for (const buff of buffs) totals.set(buff.remaining, (totals.get(buff.remaining) ?? 0) + buff.value);
  const active = [...totals].filter(([, value]) => value !== 0).sort(([a], [b]) => a - b);
  return active.length ? active.map(([remaining, value]) => fmt(value * 100, 2) + '%（残り' + remaining + 'ターン）').join(' / ') : 'なし';
}

function renderKyakkouSettings(list) {
  const setting = state.scenario.kyakkou;
  const section = document.createElement('section');
  section.id = 'kyakkou-settings'; section.className = 'stack';

  const controls = document.createElement('div'); controls.className = 'fields';
  for (const [key, text] of [['enabled', '脚光を有効'], ['national', '国民脚光']]) {
    const label = document.createElement('label'); label.className = 'check';
    const input = document.createElement('input'); input.type = 'checkbox'; input.checked = setting[key];
    input.addEventListener('change', () => { state.scenario.kyakkou[key] = input.checked; recalculateAndSave(); });
    label.append(input, text); controls.append(label);
  }
  const upgradeLabel = document.createElement('label'); upgradeLabel.textContent = '脚光の強化';
  const upgrade = document.createElement('select'); upgrade.setAttribute('aria-label', '脚光の強化');
  const level = setting.upgradeLevel ?? (setting.enhanced ? 1 : 0);
  ['未強化', '＋', '＋＋'].forEach((name, index) => upgrade.append(option(String(index), name, level === index)));
  upgrade.addEventListener('change', () => { state.scenario.kyakkou.upgradeLevel = Number(upgrade.value); state.scenario.kyakkou.enhanced = state.scenario.kyakkou.upgradeLevel > 0; recalculateAndSave(); });
  upgradeLabel.append(upgrade); controls.append(upgradeLabel);
  const label = document.createElement('label'); label.textContent = '脚光発動まで';
  const count = document.createElement('select'); count.setAttribute('aria-label', label.textContent);
  count.append(option('0', 'あと2回', setting.count === 0), option('1', 'あと1回', setting.count === 1));
  count.addEventListener('change', () => { state.scenario.kyakkou.count = Number(count.value); recalculateAndSave(); });
  label.append(count); controls.append(label);
  section.append(controls); list.append(section);
}

// Pっち: count skill-card uses, not drinks or turns. Concentration threshold intentionally omitted.
function applySumikaPitem(calc, card, events, selected=false) {
  const setting = state.scenario.sumikaPitem;
  if ((!setting?.enabled&&!selected) || !['active', 'mental', 'trouble'].includes(card.kind)) return;
  calc.sumikaPitemCount += 1;
  if (calc.sumikaPitemCount < 2) return;
  calc.sumikaPitemCount = 0;
  addGood(calc, events, 3, 'Pっち', false);
  const before = calc.concentration;
  calc.concentration = Math.max(0, before - 1);
  if (before !== calc.concentration) events?.push('Pっち 集中 ' + fmt(before, 2) + ' → ' + fmt(calc.concentration, 2));
}

function applyKyakkou(calc, card, events, goodBefore) {
  const setting = state.scenario.kyakkou;
  if (!setting.enabled || !['active', 'mental', 'trouble'].includes(card.kind)) return;
  if (goodBefore > 20 && calc.good > 20) return;
  calc.kyakkouCount += 1;

  if (calc.kyakkouCount < 2) return;
  calc.kyakkouCount = 0;
  if (calc.good > 20) return;
  const level = setting.upgradeLevel ?? (setting.enhanced ? 1 : 0);
  const hits = setting.national ? 2 : 1;
  for (let i = 0; i < hits; i++) {
    addScore(calc, events, [5, 6, 7][level], {
      source: '脚光' + (hits === 2 ? i + 1 : ''),
      concRate: level > 0 ? 4 : 3,
    });
    const before = calc.good;
    calc.good = Math.max(0, calc.good - 3);
    if (calc.good !== before) events.push('好調 ' + fmt(before) + ' → ' + fmt(calc.good));
  }
}

function normalizeConcScoreRows(raw = {}) {
  const rows = Array.isArray(raw.concScoreBoostRows) ? raw.concScoreBoostRows : [
    { percent: raw.concScoreBoost ?? 0, turns: raw.concScoreBoostTurns ?? raw.remainingTurns ?? 1 },
  ];
  return Array.from({ length: Math.max(4, rows.length) }, (_, index) => ({
    percent: Math.max(0, number(rows[index]?.percent)),
    turns: clampInt(rows[index]?.turns, 0, 99, 1),
    fresh: Boolean(rows[index]?.fresh),
  }));
}

function concScoreInputValues(scenario) {
  const rows = normalizeConcScoreRows(scenario);
  return Object.fromEntries(CONC_SCORE_SLOTS.map(slot => [slot.id,
    rows.filter(row => row.turns === slot.turns && row.fresh === slot.fresh)
      .reduce((sum, row) => sum + row.percent, 0),
  ]));
}

function readConcScoreInputs() {
  let rows = normalizeConcScoreRows(state.scenario);
  for (const slot of CONC_SCORE_SLOTS) {
    const matches = row => row.turns === slot.turns && row.fresh === slot.fresh;
    const total = rows.filter(matches).reduce((sum, row) => sum + row.percent, 0);
    const percent = Math.max(0, number($(slot.id).value));
    // Keep original rows/order until that total is edited. This preserves legacy
    // durations/fresh flags and the existing floating-point aggregation order.
    if (percent === total) continue;
    let replaced = false;
    const value = { percent, turns: slot.turns, fresh: slot.fresh };
    rows = rows.flatMap(row => {
      if (!matches(row)) return [row];
      if (replaced) return [];
      replaced = true; return [value];
    });
    if (!replaced) rows.push(value);
  }
  return rows;
}

function migrateSavedData(data) {
  const loaded = migrateSavedDataWithLegacy(data);
  const convert = (cardId, config) => {
    if (!config) return;
    const card = loaded.cards.find(card => card.id === cardId);
    if (!card?.variants?.customs.some(custom => custom.id === config.custom && custom.snapshot)) return;
    const resolved = resolveCard(card, config);
    config.override = {
      preEffects: resolved.preEffects, effects: resolved.effects, reservedEffects: resolved.reservedEffects,
      kind: resolved.kind, ljReaction: resolved.ljReaction,
    };
    config.custom = ''; config.enhancement = '';
  };
  loaded.routes.forEach(route => [...route.turns, ...(route.hiddenTurns ?? [])].forEach(turn => turn.cardIds.forEach((id, index) => convert(id, turn.configs?.[index]))));
  [loaded.scenario, ...loaded.scenePresets.map(preset => preset.scenario)].forEach(scenario => {
    scenario.carryInCards.forEach(entry => convert(entry.cardId, entry.config));
  });
  loaded.cards.forEach(card => {
    if (card.variants) card.variants.customs = card.variants.customs.filter(custom => !custom.snapshot);
  });
  if (Number(data.version ?? 1) < 8) {
    const additions = RouteCardModel.makeCatalog().filter(card => ['始まりの合図', 'スリリング', 'アドリブ'].includes(card.name));
    for (const card of additions) {
      if (!loaded.cards.some(existing => existing.id === card.id || existing.name === card.name || (card.name === '始まりの合図' && existing.name === 'はじまりの合図'))) loaded.cards.push(card);
    }
  }
  if (!loaded.cards.some(card => card.id === 'route-drink:macchiato' || card.name === '厳選初星マキアート')) {
    loaded.cards.push(RouteCardModel.makeCatalog().find(card => card.id === 'route-drink:macchiato'));
  }
  if (Number(data.cardDefaultsRevision ?? 0) < 1) applyApprovedCardDefaults(loaded);
  return applyScoreCardDefaults(loaded, data.cardDefaultsRevision);
}

function ceilScore(value) {
  const nearest = Math.round(value);
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(value)) * 8;
  return Math.abs(value - nearest) <= tolerance ? nearest : Math.ceil(value);
}



function endInitialGainBoostTurn(calc) {
  if (!calc.goodGainBoostFresh && calc.goodGainBoostRemaining > 0 && --calc.goodGainBoostRemaining === 0) calc.goodGainBoost = 0;
  if (!calc.concGainBoostFresh && calc.concGainBoostRemaining > 0) {
    calc.concGainBoostRemaining -= 1;
    if (calc.concGainBoostRemaining === 0) {
      calc.concGainBoost -= calc.timedConcGainBoost;
      calc.timedConcGainBoost = 0;
    }
  }
  calc.goodGainBoostFresh = false;
  calc.concGainBoostFresh = false;
}
