'use strict';
// Templates are original, local, layered vector compositions. Photos are supplied by the user.
(()=>{
 const dialog=$('templateDialog');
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
 ['Natur & Freizeit','Musikliebe',[shape('music',.5,.25,.40),text('MUSIC IS LIFE',.5,.59,.88),shape('sparkle',.22,.82,.15),shape('sparkle',.78,.82,.15),text('DEIN SOUND',.5,.90,.55,'Georgia')]],
 ["Muttertag","Herz für Mama",[shape("heartOutline",.5,.23,.42),text("MAMA",.5,.55,.88,'Impact'),text("DU BIST MEIN ZUHAUSE",.5,.79,.80,'Georgia','accent')]],
 ["Muttertag","Blumengruß",[shape("daisy",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("BEST MUM",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("LOVE ALWAYS",.5,.92,.79,'Georgia')]],
 ["Muttertag","Mein Lieblingsmensch",[text("MAMA",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("heart",.17,.77,.15),shape('sparkle',.83,.77,.15),text("FÜR IMMER",.5,.92,.78,'Georgia')]],
 ["Vatertag","Papa Abzeichen",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("badge",.50,.25,.37),text("PAPA",.5,.58,.85,'Impact'),text("MEIN HELD",.5,.83,.80,'Georgia','accent')]],
 ["Vatertag","Vater und Kind",[text("DAD & ME",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("star",.17,.77,.15),shape('sparkle',.83,.77,.15),text("GEMEINSAM STARK",.5,.92,.78,'Georgia')]],
 ["Vatertag","Papa Deluxe",[shape("crown",.5,.23,.42),text("PAPA",.5,.55,.88,'Impact'),text("MIT HERZ UND HUMOR",.5,.79,.80,'Georgia','accent')]],
 ["Valentinstag","Herzen im Takt",[shape("doubleHeart",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("LOVE YOU",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("TODAY & ALWAYS",.5,.92,.79,'Georgia')]],
 ["Valentinstag","Mein Herzfoto",[text("YOU & ME",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("heart",.17,.77,.15),shape('sparkle',.83,.77,.15),text("LOVE",.5,.92,.78,'Georgia')]],
 ["Hochzeit & JGA","Brautteam",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("ring",.50,.25,.37),text("TEAM BRAUT",.5,.58,.85,'Impact'),text("DER GROSSE TAG",.5,.83,.80,'Georgia','accent')]],
 ["Hochzeit & JGA","Bräutigam Crew",[shape("bow",.5,.23,.42),text("TEAM BRÄUTIGAM",.5,.55,.88,'Impact'),text("LET'S CELEBRATE",.5,.79,.80,'Georgia','accent')]],
 ["Hochzeit & JGA","Hochzeitserinnerung",[text("UNSER JA",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("doubleHeart",.17,.77,.15),shape('sparkle',.83,.77,.15),text("NAME & NAME",.5,.92,.78,'Georgia')]],
 ["Karneval & Fasching","Konfetti Crew",[shape("sparkle",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("KONFETTI",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("IM HERZEN",.5,.92,.79,'Georgia')]],
 ["Karneval & Fasching","Karnevalskönig",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("crown",.50,.25,.37),text("KARNEVAL",.5,.58,.85,'Impact'),text("PARTY MODE",.5,.83,.80,'Georgia','accent')]],
 ["Weihnachten","Winterwald",[shape("tree",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("WINTER",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("ZAUBER",.5,.92,.79,'Georgia')]],
 ["Weihnachten","Familienweihnacht",[text("FAMILY CHRISTMAS",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("tree",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MIT LIEBE",.5,.92,.78,'Georgia')]],
 ["Weihnachten","Festlicher Stern",[shape("starOutline",.5,.23,.42),text("MERRY",.5,.55,.88,'Impact'),text("CHRISTMAS",.5,.79,.80,'Georgia','accent')]],
 ["Weihnachten","Wichtel-Team",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("gift",.50,.25,.37),text("WICHTEL CREW",.5,.58,.85,'Impact'),text("WINTER 2026",.5,.83,.80,'Georgia','accent')]],
 ["Ostern","Osterfreude",[shape("egg",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("HAPPY EASTER",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("FRÜHLINGSLIEBE",.5,.92,.79,'Georgia')]],
 ["Ostern","Osterfoto",[text("OSTERGRUSS",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("flower",.17,.77,.15),shape('sparkle',.83,.77,.15),text("FÜR DICH",.5,.92,.78,'Georgia')]],
 ["Halloween","Kürbisnacht",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("pumpkin",.50,.25,.37),text("SPOOKY",.5,.58,.85,'Impact'),text("NIGHT CREW",.5,.83,.80,'Georgia','accent')]],
 ["Halloween","Schaurig schön",[shape("skull",.5,.23,.42),text("BOO!",.5,.55,.88,'Impact'),text("HAPPY HALLOWEEN",.5,.79,.80,'Georgia','accent')]],
 ["Silvester","Neues Jahr",[shape("sparkle",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("HELLO 2027",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("NEUE ABENTEUER",.5,.92,.79,'Georgia')]],
 ["Silvester","Mitternachtscrew",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("star",.50,.25,.37),text("MIDNIGHT",.5,.58,.85,'Impact'),text("PARTY CREW",.5,.83,.80,'Georgia','accent')]],
 ["Oktoberfest","Festzelt Runde",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("beer",.50,.25,.37),text("FESTZELT",.5,.58,.85,'Impact'),text("MIT FREUNDEN",.5,.83,.80,'Georgia','accent')]],
 ["Oktoberfest","Wiesn Erinnerung",[text("PARTY",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("heart",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MIT HERZ",.5,.92,.78,'Georgia')]],
 ["Schule & Abschluss","Geschafft",[shape("gradCap",.5,.23,.42),text("GESCHAFFT",.5,.55,.88,'Impact'),text("KLASSE 2026",.5,.79,.80,'Georgia','accent')]],
 ["Schule & Abschluss","Klassenfoto",[text("UNSERE KLASSE",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("book",.17,.77,.15),shape('sparkle',.83,.77,.15),text("GEMEINSAM",.5,.92,.78,'Georgia')]],
 ["Schule & Abschluss","Abschlusscrew",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("badge",.50,.25,.37),text("ABSCHLUSS",.5,.58,.85,'Impact'),text("NEUE KAPITEL",.5,.83,.80,'Georgia','accent')]],
 ["Baby & Familie","Familienzuwachs",[shape("heart",.5,.23,.42),text("KLEINES WUNDER",.5,.55,.88,'Impact'),text("GROSSE LIEBE",.5,.79,.80,'Georgia','accent')]],
 ["Baby & Familie","Unser Nachwuchs",[text("HALLO WELT",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("star",.17,.77,.15),shape('sparkle',.83,.77,.15),text("UNSER BABY",.5,.92,.78,'Georgia')]],
 ["Baby & Familie","Geschwister",[shape("doubleHeart",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("TEAM GESCHWISTER",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("FÜR IMMER",.5,.92,.79,'Georgia')]],
 ["Freundschaft","Beste Freunde",[text("BEST FRIENDS",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("infinity",.17,.77,.15),shape('sparkle',.83,.77,.15),text("ALWAYS TOGETHER",.5,.92,.78,'Georgia')]],
 ["Freundschaft","Freunde fürs Leben",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("heartOutline",.50,.25,.37),text("UNSER TEAM",.5,.58,.85,'Impact'),text("ECHTE FREUNDSCHAFT",.5,.83,.80,'Georgia','accent')]],
 ["Geburtstag","Volljährig",[shape("star",.5,.16,.28),text("18",.5,.52,.53,'Impact'),text("ENDLICH ERWACHSEN",.5,.86,.83,'Georgia','accent')]],
 ["Geburtstag","Runder Geburtstag",[shape("crown",.5,.16,.28),text("50",.5,.52,.53,'Impact'),text("JAHRE ABENTEUER",.5,.86,.83,'Georgia','accent')]],
 ["Geburtstag","Geburtsjahr",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("badge",.50,.25,.37),text("EST. 1996",.5,.58,.85,'Impact'),text("ORIGINAL",.5,.83,.80,'Georgia','accent')]],
 ["Essen & Trinken","Kaffeepause",[shape("coffee",.5,.23,.42),text("COFFEE",.5,.55,.88,'Impact'),text("FIRST",.5,.79,.80,'Georgia','accent')]],
 ["Essen & Trinken","Pizza-Abend",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("pizza",.50,.25,.37),text("PIZZA CLUB",.5,.58,.85,'Impact'),text("GOOD TIMES",.5,.83,.80,'Georgia','accent')]],
 ["Essen & Trinken","Grillrunde",[shape("flame",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("GRILL CREW",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("FEUER & FREUNDE",.5,.92,.79,'Georgia')]],
 ["Essen & Trinken","Gemütlicher Abend",[shape("beer",.5,.23,.42),text("PROST",.5,.55,.88,'Impact'),text("AUF UNS",.5,.79,.80,'Georgia','accent')]],
 ["Hobbys","Gaming Nacht",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("gamepad",.50,.25,.37),text("GAME MODE",.5,.58,.85,'Impact'),text("ON",.5,.83,.80,'Georgia','accent')]],
 ["Hobbys","Fotoabenteuer",[shape("camera",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("STAY CURIOUS",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("CAPTURE LIFE",.5,.92,.79,'Georgia')]],
 ["Hobbys","Leseliebe",[shape("book",.5,.23,.42),text("BOOK CLUB",.5,.55,.88,'Impact'),text("ONE MORE PAGE",.5,.79,.80,'Georgia','accent')]],
 ["Hobbys","Gartenzeit",[shape("flower",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("GARTENZEIT",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("WACHSEN & BLÜHEN",.5,.92,.79,'Georgia')]],
 ["Hobbys","Musik im Kopf",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("headphones",.50,.25,.37),text("MUSIC MODE",.5,.58,.85,'Impact'),text("ON",.5,.83,.80,'Georgia','accent')]],
 ["Verein & Sport","Fitness Club",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("dumbbell",.50,.25,.37),text("STRONGER",.5,.58,.85,'Impact'),text("EVERY DAY",.5,.83,.80,'Georgia','accent')]],
 ["Verein & Sport","Radelcrew",[shape("bike",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("RIDE TOGETHER",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("UNTERWEGS",.5,.92,.79,'Georgia')]],
 ["Verein & Sport","Outdoor Yoga",[shape("sun",.5,.23,.42),text("BREATHE",.5,.55,.88,'Impact'),text("BALANCE & FLOW",.5,.79,.80,'Georgia','accent')]],
 ["Verein & Sport","Fußball Fan",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("ball",.50,.25,.37),text("MATCH DAY",.5,.58,.85,'Impact'),text("UNSER TEAM",.5,.83,.80,'Georgia','accent')]],
 ["Fanartikel","Heimspiel",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("shield",.50,.25,.37),text("HEIMSPIEL",.5,.58,.85,'Impact'),text("UNSER TEAM",.5,.83,.80,'Georgia','accent')]],
 ["Fanartikel","Supporter Foto",[text("SUPPORT CREW",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("star",.17,.77,.15),shape('sparkle',.83,.77,.15),text("TEAM NAME",.5,.92,.78,'Georgia')]],
 ["Fanartikel","Fan Club",[shape("laurel",.5,.23,.42),text("FAN CLUB",.5,.55,.88,'Impact'),text("GEMEINSAM STARK",.5,.79,.80,'Georgia','accent')]],
 ["Auto & Fahrzeuge","Roadtrip",[shape("car",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("ROAD TRIP",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("LET'S GO",.5,.92,.79,'Georgia')]],
 ["Auto & Fahrzeuge","Schrauber",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("bolt",.50,.25,.37),text("GARAGE CREW",.5,.58,.85,'Impact'),text("MIT LEIDENSCHAFT",.5,.83,.80,'Georgia','accent')]],
 ["Auto & Fahrzeuge","Mein Fahrzeug",[text("MY RIDE",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("car",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MY RULES",.5,.92,.78,'Georgia')]],
 ["Tiere & Pflanzen","Katzenclub",[shape("cat",.5,.23,.42),text("CAT CLUB",.5,.55,.88,'Impact'),text("WITH LOVE",.5,.79,.80,'Georgia','accent')]],
 ["Tiere & Pflanzen","Hundeliebe",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("dog",.50,.25,.37),text("DOG PERSON",.5,.58,.85,'Impact'),text("HAPPY PAWS",.5,.83,.80,'Georgia','accent')]],
 ["Tiere & Pflanzen","Meeresliebe",[shape("fish",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("OCEAN",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("LIFE",.5,.92,.79,'Georgia')]],
 ["Tiere & Pflanzen","Botanik",[shape("leaf",.5,.23,.42),text("PLANT PARENT",.5,.55,.88,'Impact'),text("GROW WITH LOVE",.5,.79,.80,'Georgia','accent')]],
 ["Tiere & Pflanzen","Pferdeportrait",[text("HORSE LOVE",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("heart",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MY BEST FRIEND",.5,.92,.78,'Georgia')]],
 ["Länder & Reisen","Weltenbummler",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("globe",.50,.25,.37),text("EXPLORE",.5,.58,.85,'Impact'),text("THE WORLD",.5,.83,.80,'Georgia','accent')]],
 ["Länder & Reisen","Reiseerinnerung",[text("OUR TRIP",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("globe",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MEMORIES",.5,.92,.78,'Georgia')]],
 ["Länder & Reisen","Nächster Halt",[shape("pin",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("NEXT STOP",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("DEIN REISEZIEL",.5,.92,.79,'Georgia')]],
 ["Stadt & Region","Flensburg Küste",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("anchor",.50,.25,.37),text("FLENSBURG",.5,.58,.85,'Impact'),text("KÜSTENLIEBE",.5,.83,.80,'Georgia','accent')]],
 ["Stadt & Region","Heimatliebe",[shape("pin",.5,.23,.42),text("MEINE HEIMAT",.5,.55,.88,'Impact'),text("DEINE STADT",.5,.79,.80,'Georgia','accent')]],
 ["Stadt & Region","Nordlicht",[shape("wave",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("NORDLICHT",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("WIND & MEER",.5,.92,.79,'Georgia')]],
 ["Gesellschaft","Miteinander",[shape("peace",.5,.23,.42),text("MITEINANDER",.5,.55,.88,'Impact'),text("STATT GEGENEINANDER",.5,.79,.80,'Georgia','accent')]],
 ["Gesellschaft","Vielfalt",[shape("rainbow",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("VIELFALT",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("MACHT UNS STARK",.5,.92,.79,'Georgia')]],
 ["Lifestyle","Gute Energie",[shape("sun",.5,.23,.42),text("GOOD ENERGY",.5,.55,.88,'Impact'),text("EVERY DAY",.5,.79,.80,'Georgia','accent')]],
 ["Lifestyle","Minimalistisch",[shape("diamond",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("LESS",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("IS MORE",.5,.92,.79,'Georgia')]],
 ["Lifestyle","Mut zum Träumen",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("rocket",.50,.25,.37),text("DREAM BIG",.5,.58,.85,'Impact'),text("START SMALL",.5,.83,.80,'Georgia','accent')]],
 ["Lustige Sprüche","Pause aktiv",[shape("coffee",.5,.23,.42),text("PAUSE AKTIV",.5,.55,.88,'Impact'),text("BITTE NICHT STÖREN",.5,.79,.80,'Georgia','accent')]],
 ["Lustige Sprüche","Gedanken geladen",[shape("bars",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("GEDANKEN",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("LADEN …",.5,.92,.79,'Georgia')]],
 ["Lustige Sprüche","Gute Laune",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("smile",.50,.25,.37),text("HEUTE",.5,.58,.85,'Impact'),text("GUTE LAUNE",.5,.83,.80,'Georgia','accent')]],
 ["Lustige Sprüche","Modus aus",[shape("gamepad",.5,.23,.42),text("OFFLINE",.5,.55,.88,'Impact'),text("ABER GLÜCKLICH",.5,.79,.80,'Georgia','accent')]],
 ["Symbole","Sternenmoment",[shape("starOutline",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("SHINE",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("YOUR WAY",.5,.92,.79,'Georgia')]],
 ["Symbole","Unendlich",[shape("infinity",.5,.23,.42),text("INFINITY",.5,.55,.88,'Impact'),text("KEEP GOING",.5,.79,.80,'Georgia','accent')]],
 ["Symbole","Küstenkompass",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("anchor",.50,.25,.37),text("STAY GROUNDED",.5,.58,.85,'Impact'),text("KEEP EXPLORING",.5,.83,.80,'Georgia','accent')]],
 ["Typen & Persönlichkeit","Nachtmensch",[shape("moon",.5,.23,.42),text("NIGHT PERSON",.5,.55,.88,'Impact'),text("MOON MODE",.5,.79,.80,'Georgia','accent')]],
 ["Typen & Persönlichkeit","Sonnenmensch",[shape("sun",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("SUNSHINE",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("SOUL",.5,.92,.79,'Georgia')]],
 ["Typen & Persönlichkeit","Abenteuertyp",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("tent",.50,.25,.37),text("CAMP LIFE",.5,.58,.85,'Impact'),text("FREEDOM",.5,.83,.80,'Georgia','accent')]],
 ["Jahreszeiten","Frühlingsblüte",[shape("flower",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("HELLO SPRING",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("BLOOM",.5,.92,.79,'Georgia')]],
 ["Jahreszeiten","Sommerküste",[shape("wave",.5,.23,.42),text("SUMMER",.5,.55,.88,'Impact'),text("SEA & SUN",.5,.79,.80,'Georgia','accent')]],
 ["Jahreszeiten","Herbstwanderung",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("leaf",.50,.25,.37),text("AUTUMN",.5,.58,.85,'Impact'),text("OUTDOORS",.5,.83,.80,'Georgia','accent')]],
 ["Jahreszeiten","Schneeflocken",[shape("snowflake",.50,.27,.39),shape('sparkle',.16,.27,.13),shape('sparkle',.84,.27,.13),text("WINTER",.5,.58,.86,'Georgia'),shape('wave',.5,.73,.60,'accent'),text("FEEL THE MAGIC",.5,.92,.79,'Georgia')]],
 ["Beruf & Firma","Handwerker Crew",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("bolt",.50,.25,.37),text("HANDWERK",.5,.58,.85,'Impact'),text("MIT HERZ",.5,.83,.80,'Georgia','accent')]],
 ["Beruf & Firma","Kreativteam",[shape("sparkle",.5,.23,.42),text("CREATIVE",.5,.55,.88,'Impact'),text("TEAM",.5,.79,.80,'Georgia','accent')]],
 ["Natur & Freizeit","Campfire Club",[shape('laurel',.19,.47,.23,'accent',-20),shape('laurel',.81,.47,.23,'accent',20),shape("tent",.50,.25,.37),text("CAMPFIRE",.5,.58,.85,'Impact'),text("OUTDOOR CLUB",.5,.83,.80,'Georgia','accent')]],
 ["Natur & Freizeit","Bergmomente",[text("MOUNTAIN",.5,.10,.86,'Georgia'),photo(.5,.46,.59,.56,'rounded'),shape("mountain",.17,.77,.15),shape('sparkle',.83,.77,.15),text("MEMORIES",.5,.92,.78,'Georgia')]],
 ["Sternzeichen","Widder",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♈",.5,.43,.49,'Arial','accent'),text("ARIES",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Stier",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♉",.5,.43,.49,'Arial','accent'),text("TAURUS",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Zwillinge",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♊",.5,.43,.49,'Arial','accent'),text("GEMINI",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Krebs",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♋",.5,.43,.49,'Arial','accent'),text("CANCER",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Löwe",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♌",.5,.43,.49,'Arial','accent'),text("LEO",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Jungfrau",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♍",.5,.43,.49,'Arial','accent'),text("VIRGO",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Waage",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♎",.5,.43,.49,'Arial','accent'),text("LIBRA",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Skorpion",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♏",.5,.43,.49,'Arial','accent'),text("SCORPIO",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Schütze",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♐",.5,.43,.49,'Arial','accent'),text("SAGITTARIUS",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Steinbock",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♑",.5,.43,.49,'Arial','accent'),text("CAPRICORN",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Wassermann",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♒",.5,.43,.49,'Arial','accent'),text("AQUARIUS",.5,.81,.76,'Georgia')]],
 ["Sternzeichen","Fische",[shape('starOutline',.16,.21,.14),shape('starOutline',.84,.21,.14),text("♓",.5,.43,.49,'Arial','accent'),text("PISCES",.5,.81,.76,'Georgia')]]
 ];
 const newPrints=[["Tiere & Pflanzen", "Feuertiger"], ["Haustiere", "Bass & Bulldogge"], ["Stadt & Region", "Leuchtfeuer"], ["Auto & Fahrzeuge", "Rallye im Abendrot"], ["Natur & Freizeit", "Mondwolf"], ["Symbole", "Ankerrose"], ["Lifestyle", "Orbit Surfer"], ["Tiere & Pflanzen", "Koi im Kreis"], ["Hobbys", "Neon Beats"]];
 for(const [id,[category,title]] of newPrints.entries())templates.push([category,title,[{...photo(.5,.45,.90,.90,'rect'),print:id}]]);
 const drawings=new Map();
 function artwork(id){
  if(!drawings.has(id))drawings.set(id,decode('print-'+id+'.webp').catch(e=>{drawings.delete(id);throw e}));
  return drawings.get(id)
 }
 let samplePromise;
 async function prepare(t){
  const k=templates.indexOf(t),photos=t[2].filter(v=>v.type==='photo');
  return Promise.all(photos.map(async(o,i)=>{
   let im;
   if(o.print!=null)im=await artwork(o.print);
   else {
    const sheet=await (samplePromise??=decode('design-samples.webp').catch(e=>{samplePromise=null;throw e}));
    const k0=sampleIds[k],id=i?(k0===7?6:1):k0,unit=sheet.naturalWidth/4;
    const c=document.createElement('canvas');c.width=c.height=Math.floor(unit-4);
    c.getContext('2d').drawImage(sheet,(id%4)*unit+2,Math.floor(id/4)*unit+2,unit-4,unit-4,0,0,c.width,c.height);im=c
   }
   const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;c.getContext('2d').drawImage(im,0,0);
   const src=c.toDataURL('image/png');imgCache.set(src,await decode(src));
   return {src,name:tr(t[1])+'.png',aspect:1,pixelWidth:c.width,pixelHeight:c.height,imageFit:'cover'}
  }))
 }
 const cats=['Alle',...new Set(templates.map(t=>t[0]))];
 let selection=null,chosen=null,pending=null;
 const inks=()=>({primary:$('templatePrimary').value,accent:$('templateAccent').value});
 const base=o=>({id:uid(),rotation:0,opacity:1,flip:false,color:inks()[o.ink]||inks().primary,font:'Arial',weight:'bold',...o,...(o.type==='text'?{text:tr(o.text)}:{})});
 const examples=new Image(),sampleIds={0:0,1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,10:4,11:3,12:5,13:0,14:6,15:7,17:15,21:8,24:9,25:12,34:14,36:8,39:6,42:7,46:13,50:14,56:9,58:9,61:8,63:9,82:15,86:11,91:10,93:12,120:12};
 function loadSamples(){if(!examples.src){examples.onload=()=>{if(dialog.open)build()};examples.src='design-samples.webp'}}
 function thumbnail(t){
  const c=document.createElement('canvas');c.width=c.height=220;const g=c.getContext('2d'),a={x:48,y:58,w:124,h:124};g.fillStyle='#353331';g.fillRect(0,0,220,220);
  const shirt=tinted(1,0,'front');if(shirt)g.drawImage(shirt,-34,-10,288,288);else{g.fillStyle='#161616';g.beginPath();g.moveTo(60,22);g.lineTo(22,48);g.lineTo(9,94);g.lineTo(46,111);g.lineTo(48,220);g.lineTo(172,220);g.lineTo(174,111);g.lineTo(211,94);g.lineTo(198,48);g.lineTo(160,22);g.quadraticCurveTo(110,62,60,22);g.fill()}
 
  let photoIndex=0;
  for(const o of t[2]){if(o.type==='photo'){
   if(o.print!=null){const size=o.scale*a.w;artwork(o.print).then(im=>g.drawImage(im,a.x+o.x*a.w-size/2,a.y+o.y*a.h-size/2,size,size)).catch(()=>{});continue}
   const k=sampleIds[templates.indexOf(t)],id=photoIndex++?(k===7?6:1):k;
   g.save();g.translate(a.x+o.x*a.w,a.y+o.y*a.h);const w=o.scale*a.w,h=o.heightScale*a.h;
   imagePath(g,o.imageShape,w,h);g.clip();
   if(examples.naturalWidth&&id!=null){const unit=examples.naturalWidth/4,side=Math.max(w,h);g.drawImage(examples,(id%4)*unit+2,Math.floor(id/4)*unit+2,unit-4,unit-4,-side/2,-side/2,side,side)}
   else {g.fillStyle='#d9b65d';drawShape(g,'camera',w*.75,h*.75)}
   g.restore()
}else {const v=base(o);if(v.color.toLowerCase()==='#202020')v.color='#ffffff';drawObject(g,v,a)}}
  return c
 }
 function valid(){return selection&&selection.state===state&&selection.product===state.product&&selection.view===state.view&&current().some(o=>selection.ids.includes(o.id))}
 function slotDisplay(){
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
  selection={state,product:state.product,view:state.view,ids:ordered.map(l=>l.id),slots};slotDisplay();dialog.close();
  notify('Vorlage eingefügt. Alle Ebenen sind einzeln bearbeitbar.')
  }catch(e){notify('Bild konnte nicht verarbeitet werden.')}finally{loading=false}
 }
 function build(){
  $('templateCards').replaceChildren();for(const t of [...templates.slice(133),...templates.slice(0,133)]){if($('templateCategory').value!=='Alle'&&$('templateCategory').value!==t[0])continue;if($('templateSearch').value.trim()&&!([t[0],t[1],tr(t[0]),tr(t[1])].join(' ').toLowerCase().includes($('templateSearch').value.trim().toLowerCase())))continue;const b=document.createElement('button'),label=document.createElement('strong'),note=document.createElement('span');b.type='button';b.className='template-card';label.textContent=tr(t[1]);const count=t[2].filter(o=>o.type==='photo'&&o.print==null).length;note.textContent=tr(t[0])+(count?' · '+count+' '+tr(count===1?'Foto':'Fotos'):'');b.append(thumbnail(t),label,note);b.onclick=()=>use(t);$('templateCards').append(b)}
 }
 for(const cat of cats){const opt=document.createElement('option');opt.value=cat;opt.textContent=tr(cat);$('templateCategory').append(opt)}
 $('templateCategory').value='Alle';
 $('addTemplate').onclick=()=>{loadSamples();$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';$('templateCategory').value='Alle';$('templateSearch').value='';build();dialog.showModal()};$('templateClose').onclick=()=>dialog.close();
 $('templateCategory').onchange=$('templateSearch').oninput=$('templatePrimary').oninput=$('templateAccent').oninput=build;
 $('templateFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!chosen||chosen.selection!==selection||!valid())return;const s=selection.slots[chosen.index];pending={...s,templateSlot:chosen.index+1};if(s.layer&&current().some(o=>o.id===s.layer)){pending.targetId=s.layer;pending.targetView=state.view}await $('imageInput').onchange({target:{files:[f],value:''}});pending=null};
 window.mjTakeTemplateSlot=()=>{const p=pending;pending=null;return p};
 window.mjTemplatePhotoDone=(index,id)=>{if(valid()&&selection.slots[index-1]){selection.slots[index-1].layer=id;slotDisplay()}};
 window.mjUpdateTemplateSlots=slotDisplay;
 const requested=studioParams.get('vorlage');if(requested){const t=templates.find(v=>slug(v[1])===requested);if(t){$('templatePrimary').value=state.color===1?'#202020':'#ffffff';$('templateAccent').value='#e7b655';use(t,false)}}
})();
