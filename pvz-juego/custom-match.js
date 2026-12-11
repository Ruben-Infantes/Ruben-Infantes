(()=>{
  const $=id=>document.getElementById(id);
  const choices=()=>Object.keys(ZD).filter(k=>k!=='boss'&&k!=='backup'&&!['cart','sled','catap'].includes(k));
  const defaults={scenario:'day',diff:'0',waves:'5',zombies:['basic','cone','buck','dance']};
  let settings=Object.assign({},defaults);
  let selectedZombies=new Set(defaults.zombies);
  let returnToMenuOnCancel=false;
  try{
    const saved=JSON.parse(localStorage.getItem('pvz-custom-match-v1')||'null');
    if(saved&&typeof saved==='object'){
      if(['day','night','pool','roof'].includes(saved.scenario))settings.scenario=saved.scenario;
      if(['0','1','2'].includes(String(saved.diff)))settings.diff=String(saved.diff);
      if(['3','5','8'].includes(String(saved.waves)))settings.waves=String(saved.waves);
      if(Array.isArray(saved.zombies))selectedZombies=new Set(saved.zombies.filter(k=>choices().includes(k)));
    }
  }catch(e){}
  const css=document.createElement('style');
  css.textContent='.lv-card.custom-match{border-color:#65a86d;background:linear-gradient(135deg,#17281d,#161b22)}.lv-card.custom-match:hover{border-color:#9be39c;box-shadow:0 4px 16px rgba(76,175,80,.25)}'
    +'#custom-match-overlay{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.78)}#custom-match-overlay.show{display:flex}'
    +'.cm-panel{position:relative;width:min(760px,96vw);max-height:92vh;overflow:auto;border:2px solid #528b56;border-radius:16px;padding:20px;background:linear-gradient(145deg,#18251d,#10151b);color:#e6edf3;box-shadow:0 16px 50px #000b}'
    +'.cm-panel h2{margin:0 36px 6px 0;color:#8ee887}.cm-panel p{margin:6px 0 14px;color:#aeb8c2;font-size:13px;line-height:1.45}.cm-close{position:absolute;right:12px;top:10px;border:0;background:none;color:#c9d1d9;font-size:24px;cursor:pointer}'
    +'.cm-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.cm-field{display:flex;flex-direction:column;gap:5px;color:#c9d1d9;font-size:12px;font-weight:700}.cm-field select{width:100%;padding:9px;border:1px solid #3c4a42;border-radius:8px;background:#151b21;color:#fff;font:inherit}'
    +'.cm-zombies{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin:8px 0}.cm-zombie{display:flex;align-items:center;gap:7px;padding:7px 9px;border:1px solid #303a42;border-radius:8px;background:#141a20;color:#dce5ea;font-size:12px;cursor:pointer}.cm-zombie input{accent-color:#65c466}.cm-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}.cm-actions button{padding:10px 15px;border:1px solid #507b4c;border-radius:9px;background:#28432b;color:#efffee;font-weight:800;cursor:pointer}.cm-actions .cm-secondary{background:#202831;border-color:#39434c}.cm-error{min-height:18px;color:#ff9e80!important;font-weight:700}'
    +'@media(max-width:560px){.cm-fields{grid-template-columns:1fr}.cm-panel{padding:16px}.cm-actions{flex-direction:column}.cm-actions button{width:100%}}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend','<div id="custom-match-overlay" role="dialog" aria-modal="true" aria-labelledby="cm-title"><div class="cm-panel"><button type="button" class="cm-close" id="cm-close" aria-label="Cerrar">✕</button><h2 id="cm-title">🛠️ Partida personalizada</h2><p>Arma una partida a tu gusto. La duración define la cantidad de oleadas; la dificultad se aplica solo a esta partida y no cambia tu ajuste de campaña.</p><div class="cm-fields"><label class="cm-field">🗺️ Escenario<select id="cm-scenario"><option value="day">Día · jardín</option><option value="night">Noche · sin sol del cielo</option><option value="pool">Piscina · dos carriles de agua</option><option value="roof">Tejado · necesita macetas</option></select></label><label class="cm-field">🎚️ Dificultad<select id="cm-diff"><option value="0">😀 Normal</option><option value="1">🔥 Difícil</option><option value="2">💀 Pesadilla</option></select></label><label class="cm-field">⏱️ Duración<select id="cm-waves"><option value="3">Breve · 3 oleadas</option><option value="5">Media · 5 oleadas</option><option value="8">Larga · 8 oleadas</option></select></label></div><b>🧟 Tipos de zombies</b><div id="cm-zombies" class="cm-zombies"></div><p id="cm-error" class="cm-error" aria-live="polite"></p><div class="cm-actions"><button type="button" id="cm-cancel" class="cm-secondary">Cancelar</button><button type="button" id="cm-start">Elegir semillas ▶</button></div></div></div>');
  const panel=$('custom-match-overlay');
  const save=()=>{try{localStorage.setItem('pvz-custom-match-v1',JSON.stringify({scenario:settings.scenario,diff:settings.diff,waves:settings.waves,zombies:Array.from(selectedZombies)}));}catch(e){}};
  const renderZombieChoices=()=>{
    const pool=$('cm-scenario').value==='pool';
    const available=choices().filter(k=>pool||!ZD[k].aq);
    if(!available.some(k=>selectedZombies.has(k)))['basic','cone'].forEach(k=>{if(available.includes(k))selectedZombies.add(k);});
    $('cm-zombies').innerHTML=available.map(k=>'<label class="cm-zombie"><input type="checkbox" value="'+k+'" '+(selectedZombies.has(k)?'checked':'')+'><span>'+ico(ZD[k])+' '+ZD[k].n+'</span></label>').join('');
  };
  const open=(fromResult)=>{
    returnToMenuOnCancel=!!fromResult;
    if(returnToMenuOnCancel)hideModal();
    $('cm-scenario').value=settings.scenario;$('cm-diff').value=settings.diff;$('cm-waves').value=settings.waves;
    renderZombieChoices();$('cm-error').textContent='';panel.classList.add('show');
  };
  const close=()=>panel.classList.remove('show');
  const cancel=()=>{close();if(returnToMenuOnCancel){returnToMenuOnCancel=false;goMenu();}};
  const begin=()=>{
    settings={scenario:$('cm-scenario').value,diff:$('cm-diff').value,waves:$('cm-waves').value};
    selectedZombies=new Set(Array.from($('cm-zombies').querySelectorAll('input:checked')).map(b=>b.value));
    const valid=Array.from(selectedZombies).filter(k=>choices().includes(k)&&(!ZD[k].aq||settings.scenario==='pool'));
    if(!valid.length){$('cm-error').textContent='Selecciona al menos un tipo de zombie disponible para este escenario.';return;}
    const layouts={
      day:{name:'Jardín personalizado · Día',msg:'☀️ Partida personalizada de día. Planta girasoles y prepara tus defensas.',rows:[0,1,2,3,4,5],cols:12,slots:10,startSun:225,sky:400,delay:360,spm:1.3,theme:{a:'#5fa83c',b:'#55993a',tint:null}},
      night:{name:'Jardín personalizado · Noche',msg:'🌙 Noche personalizada. No cae sol del cielo: administra tus recursos.',rows:[0,1,2,3,4,5],cols:12,slots:10,startSun:350,sky:0,delay:360,spm:1.35,theme:{a:'#3a7a52',b:'#316e49',tint:'rgba(10,15,70,.4)'}},
      pool:{name:'Jardín personalizado · Piscina',msg:'🏊 La piscina tiene dos carriles de agua. Lleva Nenúfares para plantar allí.',rows:[0,1,2,3,4,5],water:[2,3],cols:12,slots:10,lend:['lily'],startSun:300,sky:380,delay:360,spm:1.3,theme:{a:'#4c9b63',b:'#377d5c',tint:null}},
      roof:{name:'Jardín personalizado · Tejado',msg:'🏠 En el tejado necesitas Macetas. Te prestamos Macetas y Lanzamaíz.',rows:[0,1,2,3,4,5],roof:true,cols:12,slots:10,lend:['pot','kernel'],startSun:350,sky:380,delay:360,spm:1.35,theme:{a:'#81513a',b:'#754831',tint:'rgba(20,15,65,.28)'}}
    };
    const layout=layouts[settings.scenario],count=Number(settings.waves),types=valid.slice();
    const waves=Array.from({length:count},(_,i)=>({cnt:5+i*2,ts:types.slice(),ivl:Math.max(105,250-i*18)}));
    customMatchLevel=Object.assign({},layout,{customMatch:true,waves:waves,desc:'Partida creada por ti · '+count+' oleadas · '+valid.map(k=>ZD[k].n).join(', '),sub:'🛠️ Personalizada · '+count+' oleadas',reward:[]});
    customMatchDiff=Number(settings.diff);save();close();
    const l=customMatchLevel,av=availPlants(l),pk=[];
    if(l.water&&av.has('lily'))pk.push('lily');
    if(l.roof)['pot','kernel'].forEach(p=>{if(av.has(p))pk.push(p);});
    (prog.sel||[]).forEach(p=>{if(pk.length<l.slots&&PD[p]&&av.has(p)&&plantOk(p,l)&&!pk.includes(p))pk.push(p);});
    PTYPS.forEach(p=>{if(pk.length<l.slots&&av.has(p)&&plantOk(p,l)&&!pk.includes(p))pk.push(p);});
    seedTarget='custom';selPicks=pk;$('seed-msg').textContent='';renderSeeds();$('seed-overlay').classList.add('show');
  };
  window.openCustomMatch=open;window.beginCustomMatch=open;
  $('cm-close').onclick=cancel;$('cm-cancel').onclick=cancel;$('cm-start').onclick=begin;
  panel.addEventListener('click',e=>{if(e.target===panel)cancel();});
  $('cm-scenario').addEventListener('change',()=>{settings.scenario=$('cm-scenario').value;renderZombieChoices();});
  panel.addEventListener('change',e=>{if(e.target.matches('#cm-zombies input'))selectedZombies.has(e.target.value)?selectedZombies.delete(e.target.value):selectedZombies.add(e.target.value);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('show'))cancel();});
  const _startLevel=startLevel;
  startLevel=function(i){
    if(i==='custom'){
      if(customMatchPrevDF===null)customMatchPrevDF=DF;
      DF=DIFFS[customMatchDiff]||DIFFS[0];
      _startLevel(i);customMatchActive=true;lvl=-5;
      setTrack(customMatchLevel.water?'pool':customMatchLevel.roof?'roof':customMatchLevel.sky?'day':'night');
      updateDiffUI();return;
    }
    if(customMatchPrevDF!==null){DF=customMatchPrevDF;customMatchPrevDF=null;customMatchActive=false;}
    _startLevel(i);
  };
  const _goMenu=goMenu;
  goMenu=function(){if(customMatchPrevDF!==null){DF=customMatchPrevDF;customMatchPrevDF=null;customMatchActive=false;} _goMenu();updateDiffUI();};
  const _win=win;
  win=function(){
    if(!customMatchActive||!L.customMatch){_win();return;}
    g.over=true;silence();sfx('win');
    showModal('🏆 ¡Partida personalizada superada!',L.name+' · '+L.waves.length+' oleadas completadas.',{reward:'Llegaste al final con '+g.sun+' soles y '+g.mowersUsed+' cortacéspedes usados. Puedes repetir o cambiar la configuración.',btns:[{t:'🔄 Repetir partida',fn:()=>startLevel('custom')},{t:'🛠️ Nueva configuración',fn:()=>open(true),alt:true},{t:'🏠 Menú',fn:goMenu,alt:true}]});
  };
  const _lose=lose;
  lose=function(row){
    if(!customMatchActive||!L.customMatch){_lose(row);return;}
    g.over=true;silence();sfx('lose');
    const lane=L.rows.indexOf(row)+1;
    showModal('💀 ¡El jardín cayó!','Un zombie llegó por el carril '+lane+'. Alcanzaste la oleada '+g.wave+' de '+L.waves.length+'.',{reward:'Escenario: '+L.name+' · Soles restantes: '+g.sun+'. Ajusta las semillas o prueba una dificultad distinta.',btns:[{t:'🔄 Repetir partida',fn:()=>startLevel('custom')},{t:'🛠️ Nueva configuración',fn:()=>open(true),alt:true},{t:'🏠 Menú',fn:goMenu,alt:true}]});
  };
})();
