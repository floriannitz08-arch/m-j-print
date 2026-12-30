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
  imgCache.set('ink-'+Math.floor(id/16)+'.webp',im);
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
 const say=(de,en,da)=>studioLang==='en'?en:studioLang==='da'?da:de;
 const label={
  polaroid:['Foto im Polaroid ersetzen','Replace Polaroid photo','Udskift foto i polaroidrammen'],
  lens:['Foto ins Objektiv','Photo in lens','Foto i objektivet'],
  ball:['Foto auf den Ball','Photo on the ball','Foto på bolden'],
  sun:['Foto in die Sonne','Photo in the sun','Foto i solen'],
  moon:['Foto in den Mond','Photo in the moon','Foto i månen'],
  badge:['Wappen einsetzen','Insert crest','Indsæt emblem'],
  globe:['Foto in die Weltkugel','Photo in globe','Foto i globussen'],
  dial:['Zifferblatt ersetzen','Replace clock face','Udskift urskiven'],
  disc:['Foto in die Discokugel','Photo in disco ball','Foto i diskokuglen'],
  speaker:['Foto im Lautsprecher','Photo in speaker','Foto i højttaler'],
  compass:['Kompassmitte ersetzen','Replace compass centre','Udskift kompascentrum'],
  portrait:['Porträt einsetzen','Insert portrait','Indsæt portræt'],
  number:['Nummer ändern','Change number','Skift nummer']
 };
 // Coordinates in the original 320px artwork tiles, independent of garment and zoom.
 const presets={
  7:['polaroid',152,135,214,199,-8.1],9:['disc',165,111,155,155],14:['sun',181,87,153,153],
  17:['badge',160,176,154,154],18:['number',160,144,220,206,0],20:['badge',161,91,88,88],
  29:['sun',207,79,53,53],36:['sun',253,90,20,20],45:['moon',183,60,70,70],54:['dial',162,140,172,172],
  64:['number',160,174,208,186,0],72:['lens',193,180,158,158],78:['sun',159,121,113,113],
  79:['ball',222,125,157,157],80:['moon',194,49,32,32],83:['sun',255,127,49,49],91:['globe',147,147,264,264],
  92:['lens',216,242,48,48],100:['sun',201,109,161,161],108:['compass',161,151,192,192],140:['speaker',101,192,83,83]
 };
 const portraits={0:[175,98,162],1:[165,169,161],2:[155,100,148],3:[163,143,161],4:[151,134,163],5:[163,106,135],10:[158,119,185],11:[172,120,143],19:[168,161,162],23:[164,137,156],27:[151,131,160],32:[165,124,165],37:[168,145,183],59:[167,135,120],75:[159,157,155],81:[159,131,152],86:[154,127,157],87:[155,124,136],90:[146,133,159],105:[149,141,145],109:[155,116,112],114:[156,135,163],132:[167,135,158],133:[159,136,153],136:[165,148,151]};
 for(const [id,[x,y,d]] of Object.entries(portraits))presets[id]=['portrait',x,y,d,d];
 const frameFor=(art,kind,box,points)=>({art,kind,box,...(points?{points}:{})});
 const artIndex=new Map(collection.map(row=>[row[1]+'.png',row[3]]));
 function uploadPart(o,options){
  if(options.newFrame&&!o.photoFrame&&o.src.startsWith('data:image/png;base64,')&&o.src.length<=650000&&o.pixelWidth===320&&o.pixelHeight===320)options.newFrame.base=o.src;
  chosen={target:o.id,view:state.view,options};$('templateFile').click()
 }
 const groups=[
  [[0,1,2,3,4,5,10,11,12,13,133],['Tiername','Pet name','Kæledyrets navn']],
  [[6,7,14,15,16,38,39,40,41,42],['Namen und Datum','Names and date','Navne og dato']],
  [[17,18,19,20,76,77,78,79,80,81,82],['Vereinsname oder Rückennummer','Team name or player number','Klubnavn eller rygnummer']],
  [[23,24,64,65,66],['Geburtstagsname oder Alter','Birthday name or age','Navn eller alder']],
  [[25,26,116,117],['Firmenname','Business name','Firmanavn']],
  [[57,58,59],['Klasse und Abschlussjahr','Class and graduation year','Klasse og afgangsår']],
  [[60,61,62],['Name und Geburtsdatum','Name and birth date','Navn og fødselsdato']],
  [[83,84,85,135],['Fahrzeugmodell oder Kennzeichen','Car model or plate','Bilmodel eller nummerplade']],
  [[91,92,93,94,95,96,134],['Ort oder Koordinaten','Place or coordinates','Sted eller koordinater']],
  [[45,46,47,48,49,50,53,54,32,33,34,35,36,37],['Persönlicher Gruß','Personal greeting','Personlig hilsen']],
  [[8,21,22,63,141],['Eure Namen','Your names','Jeres navne']],
  [Array.from({length:12},(_,i)=>120+i),['Name und Sternzeichen','Name and zodiac sign','Navn og stjernetegn']]
 ];
 function personalLine(o,id){
  const form=$('personalLine'),input=$('lineText');
  const title=say(...(groups.find(([ids])=>ids.includes(id))?.[1]||['Name oder Spruch','Name or slogan','Navn eller slogan']));
  if(form.forId!==o.id){form.forId=o.id;input.value=''}
  form.hidden=false;$('lineLabel').textContent=title;$('lineInsert').textContent=say('Einfügen','Insert','Indsæt');
  form.onsubmit=e=>{
   e.preventDefault();const text=input.value.trim();if(active()!==o||!text||current().length>=100)return;
   addObject({id:uid(),type:'text',text,x:o.x,y:Math.min(.95,o.y+imageHeight(o)*.58),scale:Math.min(o.scale*.82,.065*text.length),rotation:o.rotation});
   input.value=''
  }
 }
 function actions(o,id){
  personalLine(o,id);const buttons=$('templateSlotButtons');
  const button=(title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;buttons.append(b)};
  $('templateSlots').hidden=false;
  if(o.photoFrame){
   $('templateSlotHelp').textContent=say('Passe den Bildausschnitt an oder wähle ein neues Foto.','Adjust the crop or choose another photo.','Tilpas udsnittet eller vælg et nyt foto.');
   button(say('Foto wechseln','Change photo','Skift foto'),()=>uploadPart(o,{newFrame:o.photoFrame}));
   button(say('Originalmotiv wiederherstellen','Restore artwork','Gendan motiv'),async()=>{
    const row=templates.find(t=>t[2][0].print===id),[data]=await prepare(row);
    if(active()!==o)return;
    transact(()=>{for(const key of ['photoFrame','originalSrc','originalName','originalPixelWidth','originalPixelHeight','cropX','cropY','cropZoom'])delete o[key];Object.assign(o,data,{imageShape:'rect'})})
   });
  }else if(id!==12){
   $('templateSlotHelp').textContent=say('Wähle einen Bereich für dein Foto oder markiere ihn selbst.','Choose a photo area or draw your own.','Vælg et fotoområde eller markér det selv.');
  }
  const quick=presets[id];
  if(quick&&!o.photoFrame){
   const [key,x,y,w,h,angle]=quick;
   button(say(...label[key]),()=>key==='number'?openRegion(o,id,quick):uploadPart(o,{newFrame:frameFor(id,angle==null?'oval':'rect',[x,y,w,h,angle||0])}))
  }
  if(id!==12&&!o.photoFrame)button(say('Motiv mit Foto füllen','Fill design with photo','Fyld motiv med foto'),()=>uploadPart(o,{newFrame:frameFor(id,'print',[160,160,320,320,0])}));
  if(!o.photoFrame)button(say('Bereich selbst markieren','Select custom area','Markér eget område'),()=>openRegion(o,id));

 }
 let region;
 const part=$('partDialog'),pad=$('partCanvas');
 function bounds(){
  const {points,kind}=region,x=points.filter((_,i)=>!(i%2)),y=points.filter((_,i)=>i%2);
  const x1=Math.min(...x),x2=Math.max(...x),y1=Math.min(...y),y2=Math.max(...y);
  return [(x1+x2)/2,(y1+y2)/2,x2-x1,y2-y1,0]
 }
 function path(g){
  const [x,y,w,h]=bounds(),{kind,points:p}=region;g.beginPath();
  if(kind==='oval')g.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);
  else if(kind==='rect')g.rect(x-w/2,y-h/2,w,h);
  else {g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
 }
 function repaint(){
  const g=pad.getContext('2d');g.save();g.scale(2,2);g.clearRect(0,0,320,320);g.drawImage(region.im,0,0,320,320);
  path(g);g.fillStyle='#ffcb462b';g.fill();g.strokeStyle='#000';g.lineWidth=2;g.stroke();g.strokeStyle='#ffda80';g.lineWidth=1.5;g.setLineDash([5,3]);g.stroke();g.restore();
  for(const kind of ['rect','oval','free'])$('part'+kind[0].toUpperCase()+kind.slice(1)).setAttribute('aria-pressed',String(region.kind===kind))
 }
 function openRegion(o,id,quick){
  const [,x,y,w,h]=quick||['',160,160,164,164];
  region={o,id,im:loadImage(o.src),kind:'rect',points:[x-w/2,y-h/2,x+w/2,y+h/2]};
  const labels={Title:['Bereich personalisieren','Personalise area','Tilpas område'],Hint:['Ziehe über das Motiv. Mit den Pfeiltasten verschiebst du die Auswahl, mit Umschalt + Pfeil änderst du die Größe.','Drag over the design. Move with arrows, resize with Shift + arrows.','Træk hen over motivet. Flyt med piletaster, tilpas med Skift + pil.'],Rect:['Rechteck','Rectangle','Rektangel'],Oval:['Oval','Oval','Oval'],Free:['Freihand','Freehand','Frihånd'],Photo:['Foto einsetzen','Insert photo','Indsæt foto'],Clear:['Entfernen','Erase','Fjern'],Tint:['Einfärben','Tint','Farvelæg'],Write:['Text einsetzen','Insert text','Indsæt tekst'],Cancel:['Abbrechen','Cancel','Annuller']};
  for(const [key,names] of Object.entries(labels))$('part'+key).textContent=say(...names);
  $('partText').value='';$('partText').placeholder=say('Name / Zahl','Name / number','Navn / tal');$('partText').setAttribute('aria-label',$('partText').placeholder);
  $('partColor').setAttribute('aria-label',say('Farbe','Colour','Farve'));pad.setAttribute('aria-label',$('partHint').textContent);$('partStatus').textContent='';
  part.showModal();repaint()
 }
 for(const kind of ['Rect','Oval','Free'])$('part'+kind).onclick=()=>{const [x,y,w,h]=bounds();region.kind=kind.toLowerCase();region.points=[x-w/2,y-h/2,x+w/2,y+h/2];repaint()};
 const point=e=>{const r=pad.getBoundingClientRect();return [clamp((e.clientX-r.left)*320/r.width,0,320),clamp((e.clientY-r.top)*320/r.height,0,320)]};
 pad.onpointerdown=e=>{if(!e.isPrimary)return;pad.setPointerCapture(e.pointerId);region.drag=e.pointerId;region.points=point(e);repaint()};
 pad.onpointermove=e=>{if(region.drag!==e.pointerId)return;const p=region.points;if(region.kind==='free'){if(p.length<1024)p.push(...point(e));else p.splice(-2,2,...point(e))}else p.splice(2,2,...point(e));repaint()};
 pad.onpointerup=e=>{pad.onpointermove(e);delete region.drag};pad.onpointercancel=()=>{delete region.drag};
 pad.onkeydown=e=>{
  const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[e.key];if(!d)return;e.preventDefault();
  const [x,y,w,h]=bounds();region.points=region.points.map((v,i)=>{const a=i%2;return clamp(v+d[a]*(e.shiftKey?(v-[x,y][a])/Math.max(1,[w,h][a]):1),0,320)});repaint()
 };
 $('partCancel').onclick=()=>part.close();
 async function applyPart(action){
  const r=region,{o,id,kind,points}=r,box=bounds(),[x,y,w,h]=box;
  if(active()!==o||w<3||h<3||(kind==='free'&&points.length<6)){$('partStatus').textContent=say('Markiere einen größeren Bereich.','Select a larger area.','Markér et større område.');return}
  if(action==='Photo'){part.close();uploadPart(o,{newFrame:frameFor(id,kind,box,kind==='free'?points:undefined)});return}
  const text=$('partText').value.trim(),color=$('partColor').value;
  if(action==='Write'&&current().length>=100){$('partStatus').textContent=tr('Zu viele Ebenen.');return}
  if(action==='Write'&&!text){$('partText').focus();return}
  if(r.busy)return;r.busy=true;
  try{
   const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d');g.drawImage(r.im,0,0,320,320);
   path(g);g.clip();
   if(action==='Tint'){g.globalCompositeOperation='source-atop';g.globalAlpha=.72;g.fillStyle=color;g.fillRect(0,0,320,320)}
   else g.clearRect(0,0,320,320);
   const src=c.toDataURL('image/png'),im=await decode(src);
   if(active()!==o||r!==region||!part.open)return;
   imgCache.set(src,im);
   transact(()=>{
    if(!o.originalSrc){o.originalSrc=o.src;o.originalName=o.name;o.originalPixelWidth=o.pixelWidth;o.originalPixelHeight=o.pixelHeight}
    o.src=src;o.pixelWidth=o.pixelHeight=320;
    if(action==='Write'){
     const angle=o.rotation*Math.PI/180,dx=(x/320-.5)*o.scale*(o.flip?-1:1),dy=(y/320-.5)*imageHeight(o);
     const v=base({type:'text',text,color,weight:'bold',font:'Arial',scale:Math.min(w*o.scale/320,h*imageHeight(o)*text.length*.54/320),rotation:o.rotation,x:o.x+dx*Math.cos(angle)-dy*Math.sin(angle),y:o.y+dx*Math.sin(angle)+dy*Math.cos(angle)});
     bounded(v);current().push(v);state.selected=v.id
    }
   });part.close()
  }catch(e){$('partStatus').textContent=tr('Bild konnte nicht verarbeitet werden.')}finally{r.busy=false}
 }
 for(const k of ['Photo','Tint','Clear','Write'])$('part'+k).onclick=()=>applyPart(k);

 function slotDisplay(){
  $('personalLine').hidden=true;const o=active(),id=o?.photoFrame?.art??artIndex.get(o?.name);
  if(o?.type==='image'&&(o.imageShape==='paw'||o.name==='Forest Tracks.png')){
   $('templateSlots').hidden=false;
   $('templateSlotHelp').textContent=tr('Dein Foto füllt die Pfote. Nach dem Übernehmen kannst du den Ausschnitt verschieben und vergrößern.');
   const b=document.createElement('button');b.type='button';
   b.textContent=tr(o.imageShape==='paw'?'Foto in der Pfote wechseln':'Pfote mit eigenem Foto füllen');
   b.onclick=()=>{chosen={pawId:o.id,view:state.view};$('templateFile').click()};
   $('templateSlotButtons').replaceChildren(b);if(id===12)actions(o,id);else personalLine(o,12);return
  }
  const show=valid()&&selection.slots.length>0&&!o?.photoFrame&&id!==7;$('templateSlots').hidden=!show;$('templateSlotButtons').replaceChildren();if(!show){if(o?.type==='image'&&id!=null)actions(o,id);return}
  $('templateSlotHelp').textContent=tr('Du kannst das Motiv bearbeiten oder durch dein eigenes Bild ersetzen.');
  for(const [i,s] of selection.slots.entries()){const b=document.createElement('button');const filled=current().some(o=>o.id===s.layer);b.type='button';b.textContent=filled?tr('Foto ersetzen')+' '+(i+1):tr('Foto hinzufügen')+' '+(i+1);b.onclick=()=>{chosen={selection,index:i};$('templateFile').click()};$('templateSlotButtons').append(b)}
  if(o?.type==='image'&&id!=null)actions(o,id)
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
  if(chosen.target){
   const {target,view,options}=chosen;chosen=null;if(active()?.id!==target||state.view!==view)return;
   pending={targetId:target,targetView:view,...options};
   try{await $('imageInput').onchange({target:{files:[f],value:''}})}finally{pending=null}
   return
  }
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
