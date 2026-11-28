// Shared validation for browser and Worker. Never execute imported data as code.
(function(root) {
  const MAX_BYTES = 65536;
  const fail = () => { throw new Error('共有データの形式または上限が不正です。'); };
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const arr = (x,n) => Array.isArray(x) && x.length <= n;
  const str = (x,n=256) => typeof x === 'string' && x.length <= n;
  const int = (x,a,b) => Number.isInteger(x) && x >= a && x <= b;
  const allowed = new Set(['score','goodScore','concentration','good','superGood','paramBoost','concGainBoost','concScoreBoost','goodGainBoost']);
  const fields = new Set(['value','count','concRate','goodRate','delay','repeat','interval','duration','goodThreshold']);
  function walk(x, depth=0, key='') {
    if (depth>16) fail();
    if (x===null || typeof x==='boolean') return;
    if (typeof x==='number') {
      if (!Number.isFinite(x) || Math.abs(x)>1e9) fail();
      if (/^(count|repeat|interval|delay|duration|upgradeCount|upgradeRepeat|upgradeInterval|upgradeDelay)$/.test(key) && !int(x,0,99)) fail();
      return;
    }
    if (typeof x==='string') { if (x.length>4096) fail(); return; }
    if (Array.isArray(x)) { if(x.length>200) fail(); for(const v of x) walk(v,depth+1); return; }
    if (!obj(x)) fail();
    for (const [k,v] of Object.entries(x)) {
      if (['__proto__','constructor','prototype'].includes(k) || k.length>256) fail();
      walk(v,depth+1,k);
    }
  }
  function effects(x) {
    if (!arr(x,32)) fail();
    for (const e of x) {
      if (!obj(e)||!str(e.id)||!allowed.has(e.type)||typeof e.value!=='number') fail();
      for (const k of ['count','repeat','interval','delay','duration','upgradeCount','upgradeRepeat','upgradeInterval','upgradeDelay']) {
        if(e[k]!=null && !int(e[k],0,99)) fail();
      }
    }
  }
  function effectGroups(x) {
    if (!obj(x)) fail();
    effects(x.preEffects); effects(x.effects); effects(x.reservedEffects??[]);
    if(x.endTurnEffects!=null) effects(x.endTurnEffects);
  }
  function patches(x) {
    if (!arr(x,64)) fail();
    for(const p of x) {
      if(!obj(p)||!str(p.effectId)||!fields.has(p.field)||!['set','add'].includes(p.mode)||typeof p.value!=='number') fail();
      if(['count','repeat','delay','interval','duration'].includes(p.field)&&!int(p.value,-99,99)) fail();
    }
  }
  function config(x,card) {
    if(!obj(x)||!['base','plus'].includes(x.base)||!str(x.custom??'')||!str(x.enhancement??'')) fail();
    if(x.custom && !card.variants.customs.some(v=>v.id===x.custom)) fail();
    if(x.enhancement && !card.variants.enhancements.some(v=>v.id===x.enhancement)) fail();
    if(x.override!=null) effectGroups(x.override);
  }
  function validate(x) {
    if(new TextEncoder().encode(JSON.stringify(x)).length>MAX_BYTES) throw new Error('共有データが64KBを超えています。');
    walk(x);
    if(!obj(x)||x.v!==1||!str(x.n,200)||!obj(x.d)) fail();
    const d=x.d;
    if(!obj(d.scenario)||!int(d.scenario.remainingTurns,1,10)||!int(d.cardDefaultsRevision,0,999)||!arr(d.routes,1)||d.routes.length!==1||!arr(d.cards,100)||!arr(d.externalOrder,10)) fail();
    if(Object.keys(d).some(k=>!['scenario','routes','cards','externalOrder','cardDefaultsRevision'].includes(k))) fail();
    const cards=new Map();
    for(const c of d.cards) {
      if(!obj(c)||!str(c.id)||!c.id||cards.has(c.id)||!str(c.name)||!['active','mental','drink'].includes(c.kind)||!obj(c.variants)) fail();
      effectGroups(c); patches(c.variants.plus);
      for(const group of [c.variants.customs,c.variants.enhancements]) {
        if(!arr(group,50)) fail();
        for(const v of group) {
          if(!obj(v)||!str(v.id)||!str(v.name)) fail();
          patches(v.patches??[]);
          if(v.snapshot!=null) effectGroups(v.snapshot);
        }
      }
      cards.set(c.id,c);
    }
    const route=d.routes[0], used=new Set();
    if(!obj(route)||!str(route.id)||!str(route.name,200)||!arr(route.turns,10)||route.turns.length!==d.scenario.remainingTurns||!arr(route.hiddenTurns??[],10)) fail();
    for(const t of [...route.turns,...(route.hiddenTurns??[])]) {
      if(!obj(t)||!['vo','da','vi'].includes(t.attribute)||!arr(t.cardIds,50)||!arr(t.configs,50)||t.configs.length!==t.cardIds.length) fail();
      for(let i=0;i<t.cardIds.length;i++){
        const id=t.cardIds[i]; if(!cards.has(id)) fail();
        used.add(id); config(t.configs[i],cards.get(id));
      }
    }
    if(!arr(d.scenario.carryInCards??[],50)) fail();
    for(const c of d.scenario.carryInCards??[]) {
      if(!obj(c)||!cards.has(c.cardId)) fail();
      used.add(c.cardId); config(c.config,cards.get(c.cardId));
    }
    if(used.size!==cards.size) fail();
    return x;
  }
  root.ShortShareValidation={validate,MAX_BYTES};
})(globalThis);
