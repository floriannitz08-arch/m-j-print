'use strict';
// One illustrated layer plus optional, independently editable customer photo slots.
(()=>{
 const dialog=$('templateDialog');
 const collection=[["Haustiere","Golden Retriever & Roses",1,0,"herzportrait"],["Haustiere","Miami Cat",1,1,"retro-tierportrait"],["Haustiere","Whippet No. 1",1,2,"minimalistisches-tierportrait"],["Haustiere","Peony Kitten",1,3,"blumen-tierportrait"],["Haustiere","Arctic Husky",1,4,"sternchen-portrait"],["Haustiere","Guardian Spaniel",1,5,"fur-immer-im-herzen"],["Paare","Swallow Dance",1,6,"foto-im-doppelherz"],["Paare","Polaroid Sunset",1,7,"polaroid-liebe"],["Familie","Savanna Pride",1,8,"familienportrait"],["Feiern","Disco Martini",1,9,"party-foto"],["Haustiere","Red Bandana",1,10,"mein-bester-freund"],["Haustiere","Magnolia Poodle",1,11,"tierportrait-mit-herzen"],["Haustiere","Forest Tracks",1,12,"pfotenliebe"],["Haustiere","Corgi Twins",2,13,"zwei-fellnasen"],["Paare","Kranichtanz",1,14,"together-forever"],["Paare","Yin Yang Cats",2,15,"zwei-herzen"],["Paare","Rose Vow",0,16,"unser-datum"],["Verein & Sport","Royal Athletic",1,17,"vereinswappen"],["Verein & Sport","Varsity 10",0,18,"team-nummer"],["Verein & Sport","Wolfpack",0,19,"teamgeist"],["Verein & Sport","Gold Cup",0,20,"champion"],["Familie","Serengeti",1,21,"family-crew"],["Familie","Mama Bear",0,22,"mama-mit-herz"],["Geburtstag","Birthday King",0,23,"birthday-legend"],["Geburtstag","Confetti Cake",1,24,"geburtstagskind"],["Beruf & Firma","Falcon Forge",1,25,"deine-marke"],["Beruf & Firma","Garage Society",0,26,"workwear"],["Feiern","Midnight Raccoon",0,27,"party-crew"],["Feiern","Lily & Gold",0,28,"hochzeit"],["Natur & Freizeit","Summit Trail",0,29,"adventure"],["Natur & Freizeit","Daisy Fever",0,30,"flower-power"],["Natur & Freizeit","Wild Strings",0,31,"musikliebe"],["Muttertag","Lioness",0,32,"herz-fur-mama"],["Muttertag","Peony Garden",0,33,"blumengruss"],["Muttertag","Cherry Blossom",1,34,"mein-lieblingsmensch"],["Vatertag","Gentleman’s Garage",0,35,"papa-abzeichen"],["Vatertag","Nachts am See",1,36,"vater-und-kind"],["Vatertag","Silverback",0,37,"papa-deluxe"],["Valentinstag","Rosewood Duo",0,38,"herzen-im-takt"],["Valentinstag","Flamingo Bay",1,39,"mein-herzfoto"],["Hochzeit & JGA","Bridal Bloom",0,40,"brautteam"],["Hochzeit & JGA","Black Tie",0,41,"brautigam-crew"],["Hochzeit & JGA","Royal Carriage",1,42,"hochzeitserinnerung"],["Karneval & Fasching","Venezia",0,43,"konfetti-crew"],["Karneval & Fasching","King of Carnival",0,44,"karnevalskonig"],["Weihnachten","Silent Pines",0,45,"winterwald"],["Weihnachten","Winter Cabin",1,46,"familienweihnacht"],["Weihnachten","Golden Star",0,47,"festlicher-stern"],["Weihnachten","Nordic Gnomes",0,48,"wichtel-team"],["Ostern","Meadow Hare",0,49,"osterfreude"],["Ostern","Easter Garden",1,50,"osterfoto"],["Halloween","Pumpkin Manor",0,51,"kurbisnacht"],["Halloween","Raven Nocturne",0,52,"schaurig-schon"],["Silvester","Skyline Fireworks",0,53,"neues-jahr"],["Silvester","Five to Midnight",0,54,"mitternachtscrew"],["Oktoberfest","Hopfen & Malz",0,55,"festzelt-runde"],["Oktoberfest","Alpenbrezel",1,56,"wiesn-erinnerung"],["Schule & Abschluss","Graduation Day",0,57,"geschafft"],["Schule & Abschluss","Caps in the Air",1,58,"klassenfoto"],["Schule & Abschluss","Professor Owl",0,59,"abschlusscrew"],["Baby & Familie","Special Delivery",0,60,"familienzuwachs"],["Baby & Familie","Moon Bear",1,61,"unser-nachwuchs"],["Baby & Familie","Tiger Twins",0,62,"geschwister"],["Freundschaft","Trail Mates",1,63,"beste-freunde"],["Freundschaft","Blue Butterfly",0,141,"freunde-furs-leben"],["Geburtstag","Edition 18",0,64,"volljahrig"],["Geburtstag","Birthday Rod",0,65,"runder-geburtstag"],["Geburtstag","Vinyl Years",0,66,"geburtsjahr"],["Essen & Trinken","Espresso Fox",0,67,"kaffeepause"],["Essen & Trinken","Pizza Slice",0,68,"pizza-abend"],["Essen & Trinken","Smokehouse",0,69,"grillrunde"],["Essen & Trinken","Vino Rosso",0,70,"gemutlicher-abend"],["Hobbys","Arcade Nights",0,71,"gaming-nacht"],["Hobbys","Alpine Lens",0,72,"fotoabenteuer"],["Hobbys","Book Dragon",0,73,"leseliebe"],["Hobbys","Garden Studio",0,74,"gartenzeit"],["Hobbys","Skull Frequency",0,75,"musik-im-kopf"],["Verein & Sport","Iron Gorilla",0,76,"fitness-club"],["Verein & Sport","Alpine Cycling",0,77,"radelcrew"],["Verein & Sport","Lotus Dawn",0,78,"outdoor-yoga"],["Verein & Sport","Full Volley",0,79,"fussball-fan"],["Fanartikel","Floodlights",0,80,"heimspiel"],["Fanartikel","Eagle United",1,81,"supporter-foto"],["Fanartikel","Nordkurve",0,82,"fan-club"],["Auto & Fahrzeuge","Pacific Camper",0,83,"roadtrip"],["Auto & Fahrzeuge","Piston Works",0,84,"schrauber"],["Auto & Fahrzeuge","Golden Drift",1,85,"mein-fahrzeug"],["Tiere & Pflanzen","King Cat",0,86,"katzenclub"],["Tiere & Pflanzen","Water Collie",0,87,"hundeliebe"],["Tiere & Pflanzen","Blue Giant",0,88,"meeresliebe"],["Tiere & Pflanzen","Tropical Toucan",0,89,"botanik"],["Tiere & Pflanzen","White Mustang",1,90,"pferdeportrait"],["Länder & Reisen","Globe Trotter",0,91,"weltenbummler"],["Länder & Reisen","Vintage Luggage",1,92,"reiseerinnerung"],["Länder & Reisen","Jetset",0,93,"nachster-halt"],["Stadt & Region","Flensburger Hafen",0,94,"flensburg-kuste"],["Stadt & Region","Pine Village",0,95,"heimatliebe"],["Stadt & Region","Aurora Fjord",0,96,"nordlicht"],["Gesellschaft","United Hands",0,97,"miteinander"],["Gesellschaft","Prism Phoenix",0,98,"vielfalt"],["Lifestyle","Solar Pulse",0,99,"gute-energie"],["Lifestyle","Mount Fuji",0,100,"minimalistisch"],["Lifestyle","Balloon Odyssey",0,101,"mut-zum-traumen"],["Lustige Sprüche","Slow Coffee",0,102,"pause-aktiv"],["Lustige Sprüche","Clockwork Mind",0,103,"gedanken-geladen"],["Lustige Sprüche","Sunflower Club",0,104,"gute-laune"],["Lustige Sprüche","Offline Koala",0,105,"modus-aus"],["Symbole","Shooting Star",0,106,"sternenmoment"],["Symbole","Twin Dragons",0,107,"unendlich"],["Symbole","Nordkompass",0,108,"kustenkompass"],["Typen & Persönlichkeit","Night Owl",0,109,"nachtmensch"],["Typen & Persönlichkeit","Solaria",0,110,"sonnenmensch"],["Typen & Persönlichkeit","Basecamp",0,111,"abenteuertyp"],["Jahreszeiten","Cherry Finch",0,112,"fruhlingsblute"],["Jahreszeiten","Pacific Break",0,113,"sommerkuste"],["Jahreszeiten","Autumn Fox",0,114,"herbstwanderung"],["Jahreszeiten","Ice Crystal",0,115,"schneeflocken"],["Beruf & Firma","Woodworker",0,116,"handwerker-crew"],["Beruf & Firma","Spray District",0,117,"kreativteam"],["Natur & Freizeit","Campfire Nights",0,118,"campfire-club"],["Natur & Freizeit","Eagle Ridge",1,119,"bergmomente"],["Sternzeichen","Aries · Widder",0,120,"widder"],["Sternzeichen","Taurus · Stier",0,121,"stier"],["Sternzeichen","Gemini · Zwillinge",0,122,"zwillinge"],["Sternzeichen","Cancer · Krebs",0,123,"krebs"],["Sternzeichen","Leo · Löwe",0,124,"lowe"],["Sternzeichen","Virgo · Jungfrau",0,125,"jungfrau"],["Sternzeichen","Libra · Waage",0,126,"waage"],["Sternzeichen","Scorpio · Skorpion",0,127,"skorpion"],["Sternzeichen","Sagittarius · Schütze",0,128,"schutze"],["Sternzeichen","Capricorn · Steinbock",0,129,"steinbock"],["Sternzeichen","Aquarius · Wassermann",0,130,"wassermann"],["Sternzeichen","Pisces · Fische",0,131,"fische"],["Tiere & Pflanzen","Tiger & Peonies",0,132,"feuertiger"],["Haustiere","Bulldog Sessions",0,133,"bass-bulldogge"],["Stadt & Region","Sturmfeuer",0,134,"leuchtfeuer"],["Auto & Fahrzeuge","Sunset Rally",0,135,"rallye-im-abendrot"],["Natur & Freizeit","Lunar Wolf",0,136,"mondwolf"],["Symbole","Anchor & Rose",0,137,"ankerrose"],["Lifestyle","Cosmic Surf",0,138,"orbit-surfer"],["Tiere & Pflanzen","Koi Circle",0,139,"koi-im-kreis"],["Hobbys","Street Beats",0,140,"neon-beats"]];
 const templates=collection.map(([cat,name,count,print,old])=>[cat,name,[{type:'photo',x:.5,y:.45,scale:.90,heightScale:.90,imageShape:'rect',print}],count,old]);
 const pages=new Map();
 function sheet(page){
  if(!pages.has(page))pages.set(page,decode('ink-'+page+'.webp').catch(e=>{pages.delete(page);throw e}));
  return pages.get(page)
 }
 async function prepare(t){
  const id=t[2][0].print,im=await sheet(Math.floor(id/16)),c=document.createElement('canvas');
  c.width=c.height=320;const g=c.getContext('2d');
  g.drawImage(im,(id%4)*320,Math.floor(id/4)%4*320,320,320,0,0,320,320);
  const primary=$('templatePrimary').value,accent=$('templateAccent').value;
  if(primary!=='#ffffff'||accent!=='#e7b655'){
   const pixels=g.getImageData(0,0,320,320),d=pixels.data;
   const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
   const light=channels(primary),warm=channels(accent);
   for(let i=0;i<d.length;i+=4){
    const r=d[i],green=d[i+1],b=d[i+2];
    let color;
    if(primary!=='#ffffff'&&Math.min(r,green,b)>173&&Math.max(r,green,b)-Math.min(r,green,b)<40)color=light;
    else if(accent!=='#e7b655'&&r>110&&r>green&&green>b*1.25)color=warm;
    if(color)for(let k=0;k<3;k++)d[i+k]=color[k]*r/255
   }
   g.putImageData(pixels,0,0)
  }
  const src=c.toDataURL('image/png');imgCache.set(src,await decode(src));
  return [{src,name:t[1]+'.png',aspect:1,pixelWidth:c.width,pixelHeight:c.height,imageFit:'cover'}]
 }
 const cats=['Alle',...new Set(templates.map(t=>t[0]))];
 let selection=null,chosen=null,pending=null;
 const inks=()=>({primary:$('templatePrimary').value,accent:$('templateAccent').value});
 const base=o=>({id:uid(),rotation:0,opacity:1,flip:false,color:inks()[o.ink]||inks().primary,font:'Arial',weight:'bold',...o,...(o.type==='text'?{text:tr(o.text)}:{})});
 function thumbnail(t){
  const id=t[2][0].print,c=document.createElement('canvas');c.width=c.height=200;
  c.style.backgroundImage='url(rack-'+Math.floor(id/16)+'.webp)';
  c.style.backgroundSize='400% 400%';c.style.backgroundPosition=(id%4/3*100)+'% '+(Math.floor(id/4)%4/3*100)+'%';
  return c
 }
 function valid(){return selection&&selection.state===state&&selection.product===state.product&&selection.view===state.view&&current().some(o=>selection.ids.includes(o.id))}
 function slotDisplay(){
  const o=active();
  if(o?.type==='image'&&(o.imageShape==='paw'||o.name==='Forest Tracks.png')){
   $('templateSlots').hidden=false;
   $('templateSlotHelp').textContent=tr('Dein Foto füllt die Pfote. Nach dem Übernehmen kannst du den Ausschnitt verschieben und vergrößern.');
   const b=document.createElement('button');b.type='button';
   b.textContent=tr(o.imageShape==='paw'?'Foto in der Pfote wechseln':'Pfote mit eigenem Foto füllen');
   b.onclick=()=>{chosen={pawId:o.id,view:state.view};$('templateFile').click()};
   $('templateSlotButtons').replaceChildren(b);return
  }
  const show=valid()&&selection.slots.length>0;$('templateSlots').hidden=!show;$('templateSlotButtons').replaceChildren();if(!show)return;
  $('templateSlotHelp').textContent=tr('Du kannst das Motiv bearbeiten oder durch dein eigenes Bild ersetzen.');
  for(const [i,s] of selection.slots.entries()){const b=document.createElement('button');const filled=current().some(o=>o.id===s.layer);b.type='button';b.textContent=filled?tr('Foto ersetzen')+' '+(i+1):tr('Foto hinzufügen')+' '+(i+1);b.onclick=()=>{chosen={selection,index:i};$('templateFile').click()};$('templateSlotButtons').append(b)}
 }
 const slug=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
 let loading=false;
 async function use(t,autoUpload=true){
  if(loading)return;loading=true;
  const start=state,view=state.view,product=state.product;
  try{
  const pictures=await prepare(t);
  if(start!==state||view!==state.view||product!==state.product||(autoUpload&&!dialog.open))return;

  const layers=t[2].filter(o=>o.type!=='photo').map(o=>{const v=base(o);delete v.ink;migrateObject(v,state.view,state.product);bounded(v);return v}),slots=t[2].filter(o=>o.type==='photo').map(o=>{const v={...o,type:'image'};migrateObject(v,state.view,state.product);const wide=v.scale;v.heightScale=wide*(o.heightScale/o.scale);bounded(v);return v});
  if(current().length+layers.length+slots.length>100){notify('Zu viele Ebenen.');return}
  let li=0,pi=0;
  const ordered=t[2].map(o=>{
   if(o.type!=='photo')return layers[li++];
   const slot=slots[pi],v=base({...slot,...pictures[pi++]});delete v.print;delete v.ink;slot.layer=v.id;return v
  });
  transact(()=>{current().push(...ordered);state.selected=slots[0]?.layer||null;preview=false;resetView()});
  const photoSlots=t[2][0].print===12?[]:t[3]?Array.from({length:t[3]},(_,i)=>({...slots[0],layer:null,x:slots[0].x+(t[3]===2?(i?1:-1)*slots[0].scale*.23:0),y:slots[0].y+slots[0].heightScale*.32,scale:slots[0].scale*.4,heightScale:slots[0].scale*.4,imageShape:'circle'})):slots;
  selection={state,product:state.product,view:state.view,ids:ordered.map(l=>l.id),slots:photoSlots};slotDisplay();dialog.close();
  notify('Vorlage eingefügt. Alle Ebenen sind einzeln bearbeitbar.')
  }catch(e){notify('Bild konnte nicht verarbeitet werden.')}finally{loading=false}
 }
 function build(){
  $('templateCards').replaceChildren();for(const t of [...templates.slice(133),...templates.slice(0,133)]){if($('templateCategory').value!=='Alle'&&$('templateCategory').value!==t[0])continue;if($('templateSearch').value.trim()&&!([t[0],t[1],tr(t[0]),tr(t[1])].join(' ').toLowerCase().includes($('templateSearch').value.trim().toLowerCase())))continue;const b=document.createElement('button'),label=document.createElement('strong'),note=document.createElement('span');b.type='button';b.className='template-card';label.textContent=tr(t[1]);const count=t[3];note.textContent=tr(t[0])+(count?' · '+count+' '+tr(count===1?'Foto':'Fotos'):'');b.append(thumbnail(t),label,note);b.onclick=()=>use(t);$('templateCards').append(b)}
 }
 for(const cat of cats){const opt=document.createElement('option');opt.value=cat;opt.textContent=tr(cat);$('templateCategory').append(opt)}
 $('templateCategory').value='Alle';
 $('addTemplate').onclick=()=>{$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';$('templateCategory').value='Alle';$('templateSearch').value='';build();dialog.showModal()};$('templateClose').onclick=()=>dialog.close();
 $('templateCategory').onchange=$('templateSearch').oninput=$('templatePrimary').oninput=$('templateAccent').oninput=build;
 $('templateFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!chosen)return;
  if(chosen.pawId){
   const {pawId,view}=chosen;chosen=null;
   if(active()?.id!==pawId||view!==state.view)return;
   pending={targetId:pawId,targetView:view,pawPhoto:true};
   try{await $('imageInput').onchange({target:{files:[f],value:''}})}finally{pending=null}
   return
  }
  if(chosen.selection!==selection||!valid())return;const s=selection.slots[chosen.index];pending={...s,templateSlot:chosen.index+1};if(s.layer&&current().some(o=>o.id===s.layer)){pending.targetId=s.layer;pending.targetView=state.view}await $('imageInput').onchange({target:{files:[f],value:''}});pending=null};
 window.mjTakeTemplateSlot=()=>{const p=pending;pending=null;return p};
 window.mjTemplatePhotoDone=(index,id)=>{if(valid()&&selection.slots[index-1]){selection.slots[index-1].layer=id;if(!selection.ids.includes(id))selection.ids.push(id);slotDisplay()}};
 window.mjUpdateTemplateSlots=slotDisplay;
 const requested=studioParams.get('vorlage');if(requested){const t=templates.find(v=>slug(v[1])===requested||v[4]===requested);if(t){$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';use(t,false)}}
})();
