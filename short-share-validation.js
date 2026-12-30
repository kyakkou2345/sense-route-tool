// Shared validation for browser and Worker. Never execute imported data as code.
(function(root) {
  const MAX_BYTES = 65536;
  const fail = () => { throw new Error('共有データの形式または上限が不正です。'); };
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const arr = (x,n) => Array.isArray(x) && x.length <= n;
  const str = (x,n=256) => typeof x === 'string' && x.length <= n;
  const int = (x,a,b) => Number.isInteger(x) && x >= a && x <= b;
  const allowed = new Set(['score','goodScore','concentration','good','superGood','paramBoost','concGainBoost','concGainAdd','concScoreBoost','goodGainBoost']);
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
  // Bound the work of the resolved card, not just individual patch values.
  const MAX_WORK = 20000;
  function cardWork(card, cfg, turns, carryIn=false) {
    const custom=card.variants.customs.find(v=>v.id===cfg.custom);
    const enhancement=card.variants.enhancements.find(v=>v.id===cfg.enhancement);
    const groups=['preEffects','effects','reservedEffects','endTurnEffects'];
    const resolved=Object.fromEntries(groups.map(k=>[k,(card[k]??[]).map(e=>({...e}))]));
    const changes=[...(cfg.base==='plus'?card.variants.plus:[]),...(custom?.patches??[]),...(enhancement?.patches??[])];
    for(const p of changes) {
      const e=[...resolved.preEffects,...resolved.effects,...resolved.reservedEffects].find(e=>e.id===p.effectId);
      if(e)e[p.field]=p.mode==='add'?Number(e[p.field]??0)+p.value:p.value;
    }
    if(custom?.snapshot) {
      for(const k of groups) if(custom.snapshot[k]!=null) {
        resolved[k]=custom.snapshot[k].map(e=>{
          const copy={...e};
          if(k!=='endTurnEffects'&&cfg.base==='plus'&&e.upgradeEnabled)
            for(const field of ['count','repeat','interval','delay']) {
              const value=e['upgrade'+field[0].toUpperCase()+field.slice(1)];
              if(value!==undefined)copy[field]=value;
            }
          return copy;
        });
      }
    }
    if(cfg.override)for(const k of ['preEffects','effects','reservedEffects'])resolved[k]=cfg.override[k]??[];
    let work=1;
    for(const k of groups)for(const e of resolved[k]) {
      for(const field of ['count','repeat','interval','delay','duration'])
        if(e[field]!=null&&!int(e[field],0,99))fail();
      if(e.count===0)continue;
      const count=Math.max(1,e.count??1);
      if(k==='reservedEffects')work+=99+count*Math.min(turns,Math.max(1,e.repeat??1));
      else if(k==='endTurnEffects')work+=count*turns;
      else work+=count;
    }
    return work*(carryIn?2:1);
  }
  function validate(x) {
    if(new TextEncoder().encode(JSON.stringify(x)).length>MAX_BYTES) throw new Error('共有データが64KBを超えています。');
    walk(x);
    if(!obj(x)||x.v!==1||!str(x.n,200)||!obj(x.d)) fail();
    const d=x.d;
    if(!obj(d.scenario)||!int(d.scenario.remainingTurns,1,10)||!int(d.cardDefaultsRevision,0,999)||!arr(d.routes,30)||d.routes.length===0||!arr(d.cards,100)||!arr(d.externalOrder,10)) fail();
    if(Object.keys(d).some(k=>!['scenario','routes','cards','externalOrder','cardDefaultsRevision'].includes(k))) fail();
    if(d.scenario.sumikaPitem!=null){const p=d.scenario.sumikaPitem;if(!obj(p)||typeof p.enabled!=='boolean'||!int(p.count,0,1))fail();}
    if(d.scenario.misuzuEnabled!=null&&typeof d.scenario.misuzuEnabled!=='boolean')fail();
    if(d.scenario.misuzuPitemEnhanced!=null&&typeof d.scenario.misuzuPitemEnhanced!=='boolean')fail();
    if(d.scenario.timedParamBoostRows!=null){if(!arr(d.scenario.timedParamBoostRows,99))fail();for(const row of d.scenario.timedParamBoostRows){if(!obj(row)||!int(row.percent,0,9999)||!int(row.turns,1,99)||typeof row.fresh!=='boolean')fail();if(row.source!=null&&(!['custom','senburi','boost'].includes(row.source)||(row.source==='senburi'&&row.percent!==10)||(row.source==='boost'&&row.percent!==30)))fail();}}
    if(d.scenario.concGainAddRows!=null){if(!arr(d.scenario.concGainAddRows,99))fail();for(const row of d.scenario.concGainAddRows){if(!obj(row)||!int(row.value,0,999)||!int(row.turns,1,99)||typeof row.fresh!=='boolean')fail();}}
    const cards=new Map();
    for(const c of d.cards) {
      if(!obj(c)||!str(c.id)||!c.id||cards.has(c.id)||!str(c.name)||!['active','mental','trouble','drink'].includes(c.kind)||!obj(c.variants)) fail();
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
    const used=new Set(), routeIds=new Set();
    let work=0;
    const charge=n=>{work+=n;if(work>MAX_WORK)throw new Error('共有ルートの計算量が上限を超えています。');};
    for(const route of d.routes) {
      if(!obj(route)||!str(route.id)||!route.id||routeIds.has(route.id)||!str(route.name,200)||!arr(route.turns,10)||route.turns.length!==d.scenario.remainingTurns||!arr(route.hiddenTurns??[],10)) fail();
      routeIds.add(route.id);
      for(const t of [...route.turns,...(route.hiddenTurns??[])]) {
        if(!obj(t)||!['vo','da','vi'].includes(t.attribute)||!arr(t.cardIds,50)||!arr(t.configs,50)||t.configs.length!==t.cardIds.length) fail();
        for(let i=0;i<t.cardIds.length;i++){
          const id=t.cardIds[i]; if(!cards.has(id)) fail();
          used.add(id); config(t.configs[i],cards.get(id));
          charge(cardWork(cards.get(id),t.configs[i],d.scenario.remainingTurns));
        }
      }
    }
    if(!arr(d.scenario.carryInCards??[],50)) fail();
    for(const c of d.scenario.carryInCards??[]) {
      if(!obj(c)||!cards.has(c.cardId)) fail();
      used.add(c.cardId); config(c.config,cards.get(c.cardId));
      charge(cardWork(cards.get(c.cardId),c.config,d.scenario.remainingTurns,true)*d.routes.length);
    }
    if(used.size!==cards.size) fail();
    return x;
  }
  root.ShortShareValidation={validate,MAX_BYTES};
})(globalThis);
