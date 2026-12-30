'use strict';
const startStyles=[["Haustiere","Golden Retriever & Roses",1,0,"herzportrait"],["Haustiere","Miami Cat",1,1,"retro-tierportrait"],["Haustiere","Whippet No. 1",1,2,"minimalistisches-tierportrait"],["Haustiere","Peony Kitten",1,3,"blumen-tierportrait"],["Haustiere","Arctic Husky",1,4,"sternchen-portrait"],["Haustiere","Guardian Spaniel",1,5,"fur-immer-im-herzen"],["Paare","Swallow Dance",1,6,"foto-im-doppelherz"],["Paare","Polaroid Sunset",1,7,"polaroid-liebe"],["Familie","Savanna Pride",1,8,"familienportrait"],["Feiern","Disco Martini",1,9,"party-foto"],["Haustiere","Red Bandana",1,10,"mein-bester-freund"],["Haustiere","Magnolia Poodle",1,11,"tierportrait-mit-herzen"],["Haustiere","Forest Tracks",1,12,"pfotenliebe"],["Haustiere","Corgi Twins",2,13,"zwei-fellnasen"],["Paare","Kranichtanz",1,14,"together-forever"],["Paare","Yin Yang Cats",2,15,"zwei-herzen"],["Paare","Rose Vow",0,16,"unser-datum"],["Verein & Sport","Royal Athletic",1,17,"vereinswappen"],["Verein & Sport","Varsity 10",0,18,"team-nummer"],["Verein & Sport","Wolfpack",0,19,"teamgeist"],["Verein & Sport","Gold Cup",0,20,"champion"],["Familie","Serengeti",1,21,"family-crew"],["Familie","Mama Bear",0,22,"mama-mit-herz"],["Geburtstag","Birthday King",0,23,"birthday-legend"],["Geburtstag","Confetti Cake",1,24,"geburtstagskind"],["Beruf & Firma","Falcon Forge",1,25,"deine-marke"],["Beruf & Firma","Garage Society",0,26,"workwear"],["Feiern","Midnight Raccoon",0,27,"party-crew"],["Feiern","Lily & Gold",0,28,"hochzeit"],["Natur & Freizeit","Summit Trail",0,29,"adventure"],["Natur & Freizeit","Daisy Fever",0,30,"flower-power"],["Natur & Freizeit","Wild Strings",0,31,"musikliebe"],["Muttertag","Lioness",0,32,"herz-fur-mama"],["Muttertag","Peony Garden",0,33,"blumengruss"],["Muttertag","Cherry Blossom",1,34,"mein-lieblingsmensch"],["Vatertag","Gentleman’s Garage",0,35,"papa-abzeichen"],["Vatertag","Nachts am See",1,36,"vater-und-kind"],["Vatertag","Silverback",0,37,"papa-deluxe"],["Valentinstag","Rosewood Duo",0,38,"herzen-im-takt"],["Valentinstag","Flamingo Bay",1,39,"mein-herzfoto"],["Hochzeit & JGA","Bridal Bloom",0,40,"brautteam"],["Hochzeit & JGA","Black Tie",0,41,"brautigam-crew"],["Hochzeit & JGA","Royal Carriage",1,42,"hochzeitserinnerung"],["Karneval & Fasching","Venezia",0,43,"konfetti-crew"],["Karneval & Fasching","King of Carnival",0,44,"karnevalskonig"],["Weihnachten","Silent Pines",0,45,"winterwald"],["Weihnachten","Winter Cabin",1,46,"familienweihnacht"],["Weihnachten","Golden Star",0,47,"festlicher-stern"],["Weihnachten","Nordic Gnomes",0,48,"wichtel-team"],["Ostern","Meadow Hare",0,49,"osterfreude"],["Ostern","Easter Garden",1,50,"osterfoto"],["Halloween","Pumpkin Manor",0,51,"kurbisnacht"],["Halloween","Raven Nocturne",0,52,"schaurig-schon"],["Silvester","Skyline Fireworks",0,53,"neues-jahr"],["Silvester","Five to Midnight",0,54,"mitternachtscrew"],["Oktoberfest","Hopfen & Malz",0,55,"festzelt-runde"],["Oktoberfest","Alpenbrezel",1,56,"wiesn-erinnerung"],["Schule & Abschluss","Graduation Day",0,57,"geschafft"],["Schule & Abschluss","Caps in the Air",1,58,"klassenfoto"],["Schule & Abschluss","Professor Owl",0,59,"abschlusscrew"],["Baby & Familie","Special Delivery",0,60,"familienzuwachs"],["Baby & Familie","Moon Bear",1,61,"unser-nachwuchs"],["Baby & Familie","Tiger Twins",0,62,"geschwister"],["Freundschaft","Trail Mates",1,63,"beste-freunde"],["Freundschaft","Blue Butterfly",0,141,"freunde-furs-leben"],["Geburtstag","Edition 18",0,64,"volljahrig"],["Geburtstag","Birthday Rod",0,65,"runder-geburtstag"],["Geburtstag","Vinyl Years",0,66,"geburtsjahr"],["Essen & Trinken","Espresso Fox",0,67,"kaffeepause"],["Essen & Trinken","Pizza Slice",0,68,"pizza-abend"],["Essen & Trinken","Smokehouse",0,69,"grillrunde"],["Essen & Trinken","Vino Rosso",0,70,"gemutlicher-abend"],["Hobbys","Arcade Nights",0,71,"gaming-nacht"],["Hobbys","Alpine Lens",0,72,"fotoabenteuer"],["Hobbys","Book Dragon",0,73,"leseliebe"],["Hobbys","Garden Studio",0,74,"gartenzeit"],["Hobbys","Skull Frequency",0,75,"musik-im-kopf"],["Verein & Sport","Iron Gorilla",0,76,"fitness-club"],["Verein & Sport","Alpine Cycling",0,77,"radelcrew"],["Verein & Sport","Lotus Dawn",0,78,"outdoor-yoga"],["Verein & Sport","Full Volley",0,79,"fussball-fan"],["Fanartikel","Floodlights",0,80,"heimspiel"],["Fanartikel","Eagle United",1,81,"supporter-foto"],["Fanartikel","Nordkurve",0,82,"fan-club"],["Auto & Fahrzeuge","Pacific Camper",0,83,"roadtrip"],["Auto & Fahrzeuge","Piston Works",0,84,"schrauber"],["Auto & Fahrzeuge","Golden Drift",1,85,"mein-fahrzeug"],["Tiere & Pflanzen","King Cat",0,86,"katzenclub"],["Tiere & Pflanzen","Water Collie",0,87,"hundeliebe"],["Tiere & Pflanzen","Blue Giant",0,88,"meeresliebe"],["Tiere & Pflanzen","Tropical Toucan",0,89,"botanik"],["Tiere & Pflanzen","White Mustang",1,90,"pferdeportrait"],["Länder & Reisen","Globe Trotter",0,91,"weltenbummler"],["Länder & Reisen","Vintage Luggage",1,92,"reiseerinnerung"],["Länder & Reisen","Jetset",0,93,"nachster-halt"],["Stadt & Region","Flensburger Hafen",0,94,"flensburg-kuste"],["Stadt & Region","Pine Village",0,95,"heimatliebe"],["Stadt & Region","Aurora Fjord",0,96,"nordlicht"],["Gesellschaft","United Hands",0,97,"miteinander"],["Gesellschaft","Prism Phoenix",0,98,"vielfalt"],["Lifestyle","Solar Pulse",0,99,"gute-energie"],["Lifestyle","Mount Fuji",0,100,"minimalistisch"],["Lifestyle","Balloon Odyssey",0,101,"mut-zum-traumen"],["Lustige Sprüche","Slow Coffee",0,102,"pause-aktiv"],["Lustige Sprüche","Clockwork Mind",0,103,"gedanken-geladen"],["Lustige Sprüche","Sunflower Club",0,104,"gute-laune"],["Lustige Sprüche","Offline Koala",0,105,"modus-aus"],["Symbole","Shooting Star",0,106,"sternenmoment"],["Symbole","Twin Dragons",0,107,"unendlich"],["Symbole","Nordkompass",0,108,"kustenkompass"],["Typen & Persönlichkeit","Night Owl",0,109,"nachtmensch"],["Typen & Persönlichkeit","Solaria",0,110,"sonnenmensch"],["Typen & Persönlichkeit","Basecamp",0,111,"abenteuertyp"],["Jahreszeiten","Cherry Finch",0,112,"fruhlingsblute"],["Jahreszeiten","Pacific Break",0,113,"sommerkuste"],["Jahreszeiten","Autumn Fox",0,114,"herbstwanderung"],["Jahreszeiten","Ice Crystal",0,115,"schneeflocken"],["Beruf & Firma","Woodworker",0,116,"handwerker-crew"],["Beruf & Firma","Spray District",0,117,"kreativteam"],["Natur & Freizeit","Campfire Nights",0,118,"campfire-club"],["Natur & Freizeit","Eagle Ridge",1,119,"bergmomente"],["Sternzeichen","Aries · Widder",0,120,"widder"],["Sternzeichen","Taurus · Stier",0,121,"stier"],["Sternzeichen","Gemini · Zwillinge",0,122,"zwillinge"],["Sternzeichen","Cancer · Krebs",0,123,"krebs"],["Sternzeichen","Leo · Löwe",0,124,"lowe"],["Sternzeichen","Virgo · Jungfrau",0,125,"jungfrau"],["Sternzeichen","Libra · Waage",0,126,"waage"],["Sternzeichen","Scorpio · Skorpion",0,127,"skorpion"],["Sternzeichen","Sagittarius · Schütze",0,128,"schutze"],["Sternzeichen","Capricorn · Steinbock",0,129,"steinbock"],["Sternzeichen","Aquarius · Wassermann",0,130,"wassermann"],["Sternzeichen","Pisces · Fische",0,131,"fische"],["Tiere & Pflanzen","Tiger & Peonies",0,132,"feuertiger"],["Haustiere","Bulldog Sessions",0,133,"bass-bulldogge"],["Stadt & Region","Sturmfeuer",0,134,"leuchtfeuer"],["Auto & Fahrzeuge","Sunset Rally",0,135,"rallye-im-abendrot"],["Natur & Freizeit","Lunar Wolf",0,136,"mondwolf"],["Symbole","Anchor & Rose",0,137,"ankerrose"],["Lifestyle","Cosmic Surf",0,138,"orbit-surfer"],["Tiere & Pflanzen","Koi Circle",0,139,"koi-im-kreis"],["Hobbys","Street Beats",0,140,"neon-beats"]];
const startCats=['Alle',...new Set(startStyles.map(v=>v[0]))];
const standardNames=['Tanktop','T-Shirt','Longsleeve','Pullover','Hoodie','Poloshirt'],guide=[1795,1795,2495,3995,4795,3295];
let available=productKeys.map((key,i)=>({key,id:i,active:true,priceCents:guide[i],names:{[studioLang]:tr(standardNames[i])}}));
try{const e=document.getElementById('mj-catalog');if(e){const data=JSON.parse(e.textContent);if(Array.isArray(data)&&data.length===6)available=data.map((p,i)=>({...p,key:productKeys[i]}))}}catch{}
const productSelect=document.getElementById('styleProduct'),search=document.getElementById('styleSearch');
const startMoney=n=>(n/100).toLocaleString(studioLocale,{style:'currency',currency:'EUR'}),startPrice=p=>tr('ab')+' '+startMoney(p.priceCents);
for(const p of available.filter(v=>v.active)){const opt=document.createElement('option');opt.value=p.key;opt.textContent=(p.names[studioLang]||p.names.de)+' · '+startPrice(p);productSelect.append(opt)}
productSelect.value=available[initialProduct]?.active?productKeys[initialProduct]:available.find(p=>p.active).key;
const startUrl=()=> 'studio.html?lang='+studioLang+'&produkt='+encodeURIComponent(productSelect.value);
const startSlug=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');
document.getElementById('selfStart').href=startUrl();
document.getElementById('studioAccountLink').href='konto.html?lang='+studioLang;
const filters=document.getElementById('styleFilters'),grid=document.getElementById('styleCards');let category=startCats.includes(studioParams.get('thema'))?studioParams.get('thema'):'Alle';
const el=id=>document.getElementById(id);
const local=(de,en,da)=>studioLang==='en'?en:studioLang==='da'?da:de;
const mobile=matchMedia('(max-width:800px)');
function syncPanel(){el('panel').open=!mobile.matches}
syncPanel();mobile.addEventListener?.('change',syncPanel);
el('home').textContent=local('Startseite','Home','Forside');
el('filterTitle').textContent=local('Filter & Suche','Filters & search','Filtre og søgning');
el('withPhoto').textContent=local('Mit eigenem Foto','With your photo','Med eget foto');
el('topic').textContent=local('Themen','Topics','Temaer');
el('nothing').textContent=local('Keine passenden Designs gefunden.','No matching designs.','Ingen matchende designs.');
el('reset').textContent=local('Filter zurücksetzen','Reset filters','Nulstil filtre');
el('sortLabel').textContent=local('Sortierung','Sort by','Sortering');
el('order').children[0].textContent=local('Empfohlen','Recommended','Anbefalet');
el('order').children[1].textContent=local('Neueste zuerst','Newest first','Nyeste først');
const listUrl=cat=>startUrl().replace('studio.html','studio-start.html')+(cat==='Alle'?'':'&thema='+encodeURIComponent(cat));
search.value=studioParams.get('q')||'';
function startRender(){
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.cat===category));
 grid.replaceChildren();
 const prod=available.find(p=>p.key===productSelect.value);
 const product=prod.names[studioLang]||prod.names.de;
 document.getElementById('selfStart').href=startUrl();
 el('all').href=listUrl('Alle');
 el('current').textContent=category==='Alle'?'':'/ '+tr(category);
 const title=category==='Alle'?local('Alle Designs','All designs','Alle designs'):tr(category);
 el('stylesTitle').textContent=title;
 document.title=title+' | M&J Print';
 el('previewNote').textContent=['t-shirt','hoodie','poloshirt'].includes(prod.key)?'':local('Vorschau auf schwarzem T-Shirt. Im Designer siehst du dein gewähltes Textil.','Preview on a black T-shirt. Your selected garment appears in the designer.','Eksempel på sort T-shirt. Se dit valgte tekstil i designeren.');
 el('stylePrice').textContent=startPrice(prod);
 el('related').replaceChildren();
 for(const cat of ['Alle','Haustiere','Paare','Familie','Verein & Sport','Geburtstag','Natur & Freizeit','Lustige Sprüche','Hobbys'].filter(v=>v!==category)){
  const link=document.createElement('a');link.href=listUrl(cat);link.textContent=tr(cat);el('related').append(link)
 }
 const q=search.value.trim().toLowerCase(),mode=el('photo').value,order=el('order').value;
 const keywords={0:'hund dog hunde rosen',1:'katze katzen cat',2:'hund windhund',3:'katze katzen blumen',4:'hund mond',5:'hund engel',10:'hund labrador',11:'hund pudel',13:'hunde',15:'katze katzen',87:'katze katzen krone',88:'hund hunde wasser',91:'pferd pferde',134:'hund bulldogge',135:'meer ostsee küste leuchtturm'};
 const indices=[...startStyles.keys()].filter(i=>{
  const [cat,name,count]=startStyles[i];
  return (category==='Alle'||cat===category)&&(!mode||Boolean(count)===(mode==='yes'))&&(!q||[cat,name,tr(cat),tr(name),startStyles[i][4],keywords[i]||''].join(' ').toLowerCase().includes(q))
 });
 indices.sort((a,b)=>{
  if(order==='new')return b-a;
  if(order==='az'||order==='za')return (order==='az'?1:-1)*tr(startStyles[a][1]).localeCompare(tr(startStyles[b][1]),studioLocale);
  return Number(b>=133)-Number(a>=133)
 });
 el('total').textContent=indices.length+(indices.length===1?' Design':' Designs');
 el('empty').hidden=indices.length!==0;
 for(const i of indices){
  const [,name,count]=startStyles[i];
  const a=document.createElement('a'),picture=document.createElement('div'),label=document.createElement('strong'),meta=document.createElement('span');
  a.className='style-card';a.href=startUrl()+'&vorlage='+encodeURIComponent(startSlug(name));
  picture.className='style-preview';picture.setAttribute('aria-hidden','true');picture.dataset.action=local('Jetzt gestalten','Customise','Tilpas');
  const id=startStyles[i][3];
  const rackPrefix=['hoodie','poloshirt'].includes(prod.key)?prod.key+'-':'';
  picture.style.backgroundImage='url(rack-'+rackPrefix+Math.floor(id/16)+'.webp)';
  picture.style.backgroundSize='400% 400%';
  picture.style.backgroundPosition=((id%4)/3*100)+'% '+(Math.floor(id/4)%4/3*100)+'%';
  label.textContent=tr(name);meta.className='meta';
  meta.textContent=product+(count?' · '+count+' '+tr(count===1?'Foto':'Fotos'):'');
  const price=document.createElement('div'),dots=document.createElement('span');
  price.className='price';price.textContent=startPrice(prod);dots.className='dots';
  const colors=['Schwarz','Weiß','Rot','Grün','Blau'].map(tr).join(', ');
  dots.setAttribute('role','img');dots.setAttribute('aria-label',colors);dots.title=colors;
  for(const color of ['#080808','#fff','#d8323d','#269359','#2870d4']){
   const dot=document.createElement('i');dot.style.background=color;dots.append(dot)
  }
  price.append(dots);a.append(picture,label,meta,price);grid.append(a)
 }
}
function selectCategory(cat){
 category=cat;search.value='';if(mobile.matches)el('panel').open=false;
 startRender();history.replaceState(null,'',listUrl(category));
}
for(const cat of startCats){
 const b=document.createElement('button');b.type='button';b.dataset.cat=cat;b.textContent=tr(cat);
 b.onclick=()=>selectCategory(cat);filters.append(b)
}
el('reset').onclick=()=>{el('photo').value='';selectCategory('Alle')};
productSelect.onchange=()=>{startRender();history.replaceState(null,'',listUrl(category))};
search.oninput=el('order').onchange=el('photo').onchange=startRender;
startRender();
