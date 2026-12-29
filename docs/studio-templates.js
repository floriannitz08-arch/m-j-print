'use strict';
// Templates are original, local, layered vector compositions. Photos are supplied by the user.
(()=>{
 const dialog=$('templateDialog'),cats=['Alle','Haustiere','Paare','Verein & Sport','Familie','Geburtstag','Beruf & Firma','Feiern','Natur & Freizeit'];
 const text=(v,x,y,scale,font='Impact',ink='primary')=>({type:'text',text:v,x,y,scale,font,weight:'bold',ink});
 const shape=(v,x,y,scale,ink='accent',rotation=0)=>({type:'shape',shape:v,x,y,scale,ink,rotation});
 const photo=(x,y,w,h=w,imageShape='circle')=>({type:'photo',x,y,scale:w,heightScale:h,imageShape});
 const templates=[
 ['Haustiere','Herzportrait',[shape('heartOutline',.5,.48,.88),photo(.5,.47,.68,.68,'heart'),shape('heart',.15,.22,.11),shape('heart',.85,.22,.11),text('LOVE',.5,.90,.45,'Georgia')]],
 ['Haustiere','Retro Tierportrait',[shape('sun',.50,.43,.90),photo(.5,.48,.64,.65,'circle'),text('GOOD VIBES',.5,.94,.76,'Impact')]],
 ['Haustiere','Minimalistisches Tierportrait',[shape('ring',.5,.45,.82),photo(.5,.45,.69,.69),shape('paw',.5,.90,.18)]],
 ['Haustiere','Blumen-Tierportrait',[photo(.5,.49,.64,.66,'oval'),shape('flower',.19,.25,.19),shape('flower',.81,.25,.19),shape('leaf',.24,.83,.18),shape('leaf',.76,.83,.18),shape('heart',.5,.96,.10)]],
 ['Haustiere','Sternchen-Portrait',[text('SUPERSTAR',.5,.10,.80),photo(.5,.51,.60,.60,'star'),shape('star',.16,.45,.16),shape('star',.84,.45,.16),shape('sparkle',.5,.92,.16)]],
 ['Haustiere','Für immer im Herzen',[text('FOREVER',.5,.12,.76,'Georgia'),photo(.5,.48,.63,.63,'heart'),shape('heartOutline',.5,.86,.25)]],
 ['Paare','Foto im Doppelherz',[shape('doubleHeart',.5,.16,.29),photo(.5,.53,.73,.60,'heart'),text('LOVE',.5,.91,.50,'Georgia')]],
 ['Paare','Polaroid Liebe',[shape('frame',.5,.45,.78),photo(.5,.45,.65,.52,'rounded'),shape('heart',.5,.86,.18)]],
 ['Familie','Familienportrait',[photo(.5,.42,.76,.53,'rounded'),shape('heart',.50,.78,.15),text('FAMILY',.5,.93,.58,'Georgia')]],
 ['Feiern','Party Foto',[shape('burst',.5,.45,.93),photo(.5,.45,.65,.65),text('GOOD TIMES',.5,.92,.86)]],
 ['Haustiere','Mein bester Freund',[text('MEIN BESTER FREUND',.5,.12,.87),shape('paw',.2,.26,.16),shape('paw',.8,.26,.16),photo(.5,.46,.54,.54),text('DEIN TIERNAME',.5,.82,.67,'Georgia'),shape('heart',.5,.96,.115)]],
 ['Haustiere','Tierportrait mit Herzen',[text('FOREVER IN MY HEART',.5,.07,.85,'Georgia'),shape('heart',.17,.29,.15),shape('heart',.83,.29,.15),photo(.5,.47,.60,.60,'heart'),shape('sparkle',.20,.69,.14),shape('sparkle',.80,.69,.14),text('DEIN TIERNAME',.5,.88,.68)]],
 ['Haustiere','Pfotenliebe',[shape('paw',.5,.13,.23),text('PFOTENLIEBE',.5,.32,.78),photo(.5,.64,.50,.40,'rounded'),text('DEIN TIERNAME',.5,.95,.58,'Georgia')]],
 ['Haustiere','Zwei Fellnasen',[text('BEST FRIENDS',.5,.14,.82),photo(.26,.46,.39),photo(.74,.46,.39),shape('heart',.5,.73,.14),text('NAME & NAME',.5,.88,.77,'Georgia')]],
 ['Paare','Together forever',[text('TOGETHER',.5,.14,.81,'Georgia'),photo(.5,.47,.58,.52,'heart'),shape('doubleHeart',.5,.76,.22),text('NAME & NAME',.5,.90,.70,'Georgia')]],
 ['Paare','Zwei Herzen',[text('YOU & ME',.5,.15,.65),photo(.25,.49,.42,.42,'heart'),photo(.75,.49,.42,.42,'heart'),shape('infinity',.5,.75,.30),text('SEIT 2026',.5,.93,.49,'Georgia')]],
 ['Paare','Unser Datum',[shape('heartOutline',.5,.22,.33),text('NAME & NAME',.5,.49,.86,'Georgia'),text('UNSER DATUM',.5,.70,.65),shape('sparkle',.21,.86,.12),shape('sparkle',.79,.86,.12)]],
 ['Verein & Sport','Vereinswappen',[shape('shield',.5,.46,.70,'accent'),shape('shield',.5,.46,.54,'primary'),text('VEREIN',.5,.12,.76),photo(.5,.43,.27,.25,'circle'),text('EST. 2026',.5,.91,.52)]],
 ['Verein & Sport','Team Nummer',[text('UNSER TEAM',.5,.13,.87),shape('star',.18,.32,.15),shape('star',.82,.32,.15),text('10',.5,.52,.52,'Impact','accent'),text('DEIN NAME',.5,.86,.72)]],
 ['Verein & Sport','Teamgeist',[shape('laurel',.22,.28,.22),shape('laurel',.78,.28,.22, 'accent',180),shape('ball',.5,.28,.32),text('TEAMGEIST',.5,.59,.79),text('UNSER VEREIN',.5,.84,.83,'Georgia')]],
 ['Verein & Sport','Champion',[shape('crown',.5,.22,.41),text('CHAMPION',.5,.55,.88),text('DEIN TEAM',.5,.80,.62),shape('star',.5,.96,.095)]],
 ['Familie','Family crew',[text('FAMILY CREW',.5,.15,.87),photo(.5,.50,.76,.45,'rounded'),shape('heart',.5,.79,.15),text('UNSERE FAMILIE',.5,.93,.78,'Georgia')]],
 ['Familie','Mama mit Herz',[shape('heartOutline',.5,.26,.52),text('MAMA',.5,.30,.39,'Georgia'),text('MIT GANZEM HERZEN',.5,.66,.9),shape('flower',.5,.88,.22)]],
 ['Geburtstag','Birthday legend',[text('BIRTHDAY',.5,.12,.83),shape('star',.2,.36,.15),shape('star',.8,.36,.15),text('30',.5,.48,.56,'Impact','accent'),text('LEGEND',.5,.81,.76),shape('sparkle',.5,.97,.10)]],
 ['Geburtstag','Geburtstagskind',[text('HAPPY BIRTHDAY',.5,.13,.87),photo(.5,.47,.53),shape('gift',.18,.68,.18),shape('gift',.82,.68,.18),text('DEIN NAME',.5,.89,.73,'Georgia')]],
 ['Beruf & Firma','Deine Marke',[photo(.5,.36,.50,.38,'rounded'),text('DEINE MARKE',.5,.70,.82),text('DEIN SLOGAN',.5,.86,.69,'Georgia','accent')]],
 ['Beruf & Firma','Workwear',[shape('shield',.5,.28,.38),shape('star',.5,.27,.19,'primary'),text('DEIN BETRIEB',.5,.59,.84),text('DEIN NAME',.5,.80,.63,'Georgia')]],
 ['Feiern','Party crew',[shape('sparkle',.20,.18,.18),shape('sparkle',.80,.18,.18),text('PARTY CREW',.5,.40,.91),text('UNSER EVENT',.5,.70,.74,'Georgia'),shape('star',.5,.90,.16)]],
 ['Feiern','Hochzeit',[shape('doubleHeart',.5,.18,.46),text('NAME & NAME',.5,.53,.85,'Georgia'),text('UNSER TAG',.5,.78,.65),shape('heart',.5,.96,.10)]],
 ['Natur & Freizeit','Adventure',[shape('mountain',.5,.29,.80),shape('sun',.75,.12,.20),text('ADVENTURE',.5,.65,.87),text('OUTDOOR CLUB',.5,.83,.80,'Georgia')]],
 ['Natur & Freizeit','Flower power',[shape('flower',.5,.22,.40),shape('leaf',.18,.61,.24,'accent',-20),shape('leaf',.82,.61,.24,'accent',20),text('FLOWER',.5,.58,.64,'Georgia'),text('POWER',.5,.79,.61,'Georgia')]],
 ['Natur & Freizeit','Musikliebe',[shape('music',.5,.25,.40),text('MUSIC IS LIFE',.5,.59,.88),shape('sparkle',.22,.82,.15),shape('sparkle',.78,.82,.15),text('DEIN SOUND',.5,.90,.55,'Georgia')]]
 ];
 let selection=null,chosen=null,pending=null;
 const inks=()=>({primary:$('templatePrimary').value,accent:$('templateAccent').value});
 const base=o=>({id:uid(),rotation:0,opacity:1,flip:false,color:inks()[o.ink]||inks().primary,font:'Arial',weight:'bold',...o,...(o.type==='text'?{text:tr(o.text)}:{})});
 function thumbnail(t){
  const c=document.createElement('canvas');c.width=c.height=220;const g=c.getContext('2d'),a={x:22,y:22,w:176,h:176};g.fillStyle=state.color===1?'#ededeb':'#262525';g.fillRect(0,0,220,220);
  for(const o of t[2]){if(o.type==='photo'){g.save();g.translate(a.x+o.x*a.w,a.y+o.y*a.h);g.fillStyle='#777b80';imagePath(g,o.imageShape,o.scale*a.w,o.heightScale*a.h);g.fill();g.clip();g.fillStyle='#aab1b6';g.beginPath();g.arc(0,-o.heightScale*a.h*.13,o.scale*a.w*.14,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(0,o.heightScale*a.h*.30,o.scale*a.w*.27,o.heightScale*a.h*.23,0,0,Math.PI*2);g.fill();g.restore()}else drawObject(g,base(o),a)}
  return c
 }
 function valid(){return selection&&selection.state===state&&selection.product===state.product&&selection.view===state.view&&current().some(o=>selection.ids.includes(o.id))}
 function slotDisplay(){
  const show=valid()&&selection.slots.length>0;$('templateSlots').hidden=!show;$('templateSlotButtons').replaceChildren();if(!show)return;
  $('templateSlotHelp').textContent=tr('Füge deine Fotos zur Vorlage hinzu. Du kannst jedes Foto anschließend frei bearbeiten.');
  for(const [i,s] of selection.slots.entries()){const b=document.createElement('button');const filled=current().some(o=>o.id===s.layer);b.type='button';b.textContent=filled?tr('Foto ersetzen')+' '+(i+1):tr('Foto hinzufügen')+' '+(i+1);b.onclick=()=>{chosen={selection,index:i};$('templateFile').click()};$('templateSlotButtons').append(b)}
 }
 const slug=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
 function use(t,autoUpload=true){
  const layers=t[2].filter(o=>o.type!=='photo').map(o=>{const v=base(o);delete v.ink;migrateObject(v,state.view,state.product);bounded(v);return v}),slots=t[2].filter(o=>o.type==='photo').map(o=>{const v={...o,type:'image'};migrateObject(v,state.view,state.product);const wide=v.scale;v.heightScale=wide*(o.heightScale/o.scale);bounded(v);return v});
  if(current().length+layers.length+slots.length>100){notify('Zu viele Ebenen.');return}
  transact(()=>{current().push(...layers);state.selected=null;preview=false;resetView()});selection={state,product:state.product,view:state.view,ids:layers.map(l=>l.id),slots};slotDisplay();dialog.close();if(slots.length){chosen={selection,index:0};if(autoUpload)$('templateFile').click();else {$('templatePromptName').textContent=tr(t[1]);$('templateUploadPrompt').showModal()}}notify(slots.length?'Vorlage eingefügt. Füge jetzt deine Fotos hinzu.':'Vorlage eingefügt. Alle Ebenen sind einzeln bearbeitbar.')
 }
 function build(){
  $('templateCards').replaceChildren();for(const t of templates){if($('templateCategory').value!=='Alle'&&$('templateCategory').value!==t[0])continue;const b=document.createElement('button'),label=document.createElement('strong'),note=document.createElement('span');b.type='button';b.className='template-card';label.textContent=tr(t[1]);const count=t[2].filter(o=>o.type==='photo').length;note.textContent=tr(t[0])+(count?' · '+count+' '+tr(count===1?'Foto':'Fotos'):'');b.append(thumbnail(t),label,note);b.onclick=()=>use(t);$('templateCards').append(b)}
 }
 for(const cat of cats){const opt=document.createElement('option');opt.value=cat;opt.textContent=tr(cat);$('templateCategory').append(opt)}
 $('templateCategory').value='Alle';
 $('addTemplate').onclick=()=>{$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';$('templateCategory').value='Alle';build();dialog.showModal()};$('templateClose').onclick=()=>dialog.close();
 $('templateCategory').onchange=$('templatePrimary').oninput=$('templateAccent').oninput=build;
 $('templateFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!chosen||chosen.selection!==selection||!valid())return;const s=selection.slots[chosen.index];pending={...s,templateSlot:chosen.index+1};if(s.layer&&current().some(o=>o.id===s.layer)){pending.targetId=s.layer;pending.targetView=state.view}await $('imageInput').onchange({target:{files:[f],value:''}});pending=null};
 window.mjTakeTemplateSlot=()=>{const p=pending;pending=null;return p};
 window.mjTemplatePhotoDone=(index,id)=>{if(valid()&&selection.slots[index-1]){selection.slots[index-1].layer=id;slotDisplay()}};
 window.mjUpdateTemplateSlots=slotDisplay;
 $('templatePromptUpload').onclick=()=>{$('templateUploadPrompt').close();if(valid()){chosen={selection,index:0};$('templateFile').click()}};
 $('templatePromptSkip').onclick=()=>$('templateUploadPrompt').close();
 const requested=studioParams.get('vorlage');if(requested){const t=templates.find(v=>slug(v[1])===requested);if(t){$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';use(t,false)}}
})();
