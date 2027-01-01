'use strict';

/* Original, locally stored party games. The group judges spoken answers;
   no microphone, speech recognition, network service or account is used. */
window.KopfPartyModes = (() => {
  const TYPES = ['wordtrap', 'draw', 'blitz'];
  const SAVE_KEY = 'kopfparty.party.session.v1';
  const text = (de, tr, en) => typeof T === 'function' ? T(de, tr, en) : de;
  const html = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const tr = (values, language) => KopfLocale.text(language,...values);
  const categories = {
    food: ['Essen & Trinken','Yiyecek & İçecek','Food & Drink'],
    animals: ['Tiere','Hayvanlar','Animals'],
    jobs: ['Berufe','Meslekler','Jobs'],
    world: ['Stadt, Land, Welt','Şehirler & Dünya','Around the World'],
    music: ['Musik','Müzik','Music'],
    football: ['Sport','Spor','Sport'],
    everyday: ['Alltag','Günlük Yaşam','Everyday Life'],
    fairy: ['Märchen & Figuren','Masallar & Karakterler','Tales & Characters'],
    cultures: ['Kulturen der Welt','Dünya kültürleri','World cultures'],
    fan_anime: ['Anime-Figuren','Anime Karakterleri','Anime Characters']
  };
  // Category | German word + 3 forbidden words | Turkish | English.
  const bank = `food|Pizza;Teig;Käse;Ofen|Pizza;Hamur;Peynir;Fırın|Pizza;Dough;Cheese;Oven
food|Sushi;Reis;Fisch;Japan|Suşi;Pirinç;Balık;Japonya|Sushi;Rice;Fish;Japan
food|Spaghetti;Nudeln;Italien;Soße|Spagetti;Makarna;İtalya;Sos|Spaghetti;Pasta;Italy;Sauce
food|Döner;Brot;Fleisch;Spieß|Döner;Ekmek;Et;Şiş|Doner kebab;Bread;Meat;Spit
food|Falafel;Kichererbsen;Bällchen;Frittieren|Falafel;Nohut;Top;Kızartmak|Falafel;Chickpeas;Balls;Fry
food|Baklava;Süß;Pistazie;Teig|Baklava;Tatlı;Fıstık;Hamur|Baklava;Sweet;Pistachio;Pastry
food|Popcorn;Mais;Kino;Knallen|Patlamış mısır;Sinema;Tuz;Tencere|Popcorn;Corn;Cinema;Pop
food|Eiscreme;Kalt;Kugel;Waffel|Dondurma;Soğuk;Külah;Yaz|Ice cream;Cold;Scoop;Cone
food|Pfannkuchen;Pfanne;Teig;Ei|Krep;Tava;Hamur;Yumurta|Pancake;Pan;Batter;Egg
food|Schokolade;Kakao;Süß;Tafel|Çikolata;Kakao;Tatlı;Tablet|Chocolate;Cocoa;Sweet;Bar
food|Wassermelone;Sommer;Grün;Kerne|Karpuz;Yaz;Yeşil;Çekirdek|Watermelon;Summer;Green;Seeds
food|Kaffee;Bohnen;Koffein;Tasse|Kahve;Çekirdek;Kafein;Fincan|Coffee;Beans;Caffeine;Cup
food|Tee;Heiß;Blätter;Tasse|Çay;Sıcak;Yaprak;Bardak|Tea;Hot;Leaves;Cup
food|Ayran;Joghurt;Salz;Getränk|Ayran;Yoğurt;Tuz;İçecek|Ayran;Yogurt;Salt;Drink
food|Croissant;Frankreich;Butter;Frühstück|Kruvasan;Fransa;Tereyağı;Kahvaltı|Croissant;France;Butter;Breakfast
food|Suppe;Löffel;Flüssig;Topf|Çorba;Kaşık;Sıvı;Tencere|Soup;Spoon;Liquid;Pot
food|Honig;Biene;Süß;Glas|Bal;Arı;Tatlı;Kavanoz|Honey;Bee;Sweet;Jar
food|Käse;Milch;Scheibe;Löcher|Peynir;Süt;Dilim;Delik|Cheese;Milk;Slice;Holes
food|Brezel;Salz;Gebäck;Knoten|Pretzel;Tuz;Hamur işi;Düğüm|Pretzel;Salt;Bakery;Knot
food|Ramen;Japan;Nudeln;Brühe|Ramen;Japonya;Erişte;Et suyu|Ramen;Japan;Noodles;Broth
animals|Elefant;Rüssel;Groß;Ohren|Fil;Hortum;Büyük;Kulak|Elephant;Trunk;Big;Ears
animals|Giraffe;Hals;Hoch;Flecken|Zürafa;Boyun;Uzun;Benek|Giraffe;Neck;Tall;Spots
animals|Pinguin;Eis;Vogel;Watscheln|Penguen;Buz;Kuş;Yürümek|Penguin;Ice;Bird;Waddle
animals|Känguru;Australien;Beutel;Springen|Kanguru;Avustralya;Kese;Zıplamak|Kangaroo;Australia;Pouch;Jump
animals|Katze;Miau;Schnurren;Schnurrhaare|Kedi;Miyav;Mırlamak;Bıyık|Cat;Meow;Purr;Whiskers
animals|Hund;Bellen;Leine;Pfote|Köpek;Havlamak;Tasma;Pati|Dog;Bark;Leash;Paw
animals|Delfin;Meer;Springen;Flosse|Yunus;Deniz;Zıplamak;Yüzgeç|Dolphin;Sea;Jump;Fin
animals|Fledermaus;Nacht;Fliegen;Höhle|Yarasa;Gece;Uçmak;Mağara|Bat;Night;Fly;Cave
animals|Biene;Honig;Stachel;Blume|Arı;Bal;İğne;Çiçek|Bee;Honey;Sting;Flower
animals|Schildkröte;Panzer;Langsam;Reptil|Kaplumbağa;Kabuk;Yavaş;Sürüngen|Turtle;Shell;Slow;Reptile
animals|Oktopus;Arme;Acht;Meer|Ahtapot;Kol;Sekiz;Deniz|Octopus;Arms;Eight;Sea
animals|Flamingo;Rosa;Bein;Vogel|Flamingo;Pembe;Bacak;Kuş|Flamingo;Pink;Leg;Bird
animals|Panda;Bambus;Schwarz;Weiß|Panda;Bambu;Siyah;Beyaz|Panda;Bamboo;Black;White
animals|Igel;Stacheln;Klein;Garten|Kirpi;Diken;Küçük;Bahçe|Hedgehog;Spines;Small;Garden
animals|Schmetterling;Flügel;Raupe;Bunt|Kelebek;Kanat;Tırtıl;Renkli|Butterfly;Wings;Caterpillar;Colourful
jobs|Feuerwehr;Feuer;Löschen;Schlauch|İtfaiye;Ateş;Söndürmek;Hortum|Firefighter;Fire;Extinguish;Hose
jobs|Lehrerin;Schule;Unterricht;Klasse|Öğretmen;Okul;Ders;Sınıf|Teacher;School;Lesson;Class
jobs|Ärztin;Krankenhaus;Untersuchen;Medizin|Doktor;Hastane;Muayene;Tıp|Doctor;Hospital;Examine;Medicine
jobs|Friseur;Haare;Schere;Schneiden|Kuaför;Saç;Makas;Kesmek|Hairdresser;Hair;Scissors;Cut
jobs|Bäcker;Brot;Ofen;Teig|Fırıncı;Ekmek;Fırın;Hamur|Baker;Bread;Oven;Dough
jobs|Pilot;Flugzeug;Fliegen;Cockpit|Pilot;Uçak;Uçmak;Kokpit|Pilot;Plane;Fly;Cockpit
jobs|Astronaut;Weltraum;Rakete;Mond|Astronot;Uzay;Roket;Ay|Astronaut;Space;Rocket;Moon
jobs|Fotografin;Kamera;Bild;Blitz|Fotoğrafçı;Kamera;Resim;Flaş|Photographer;Camera;Picture;Flash
jobs|Detektiv;Fall;Spuren;Ermitteln|Dedektif;Olay;İpucu;Araştırmak|Detective;Case;Clues;Investigate
jobs|Architekt;Gebäude;Plan;Entwerfen|Mimar;Bina;Plan;Tasarlamak|Architect;Building;Plan;Design
world|Eiffelturm;Paris;Frankreich;Turm|Eyfel Kulesi;Paris;Fransa;Demir|Eiffel Tower;Paris;France;Tower
world|Pyramide;Ägypten;Dreieck;Pharao|Piramit;Mısır;Üçgen;Firavun|Pyramid;Egypt;Triangle;Pharaoh
world|Istanbul;Bosporus;Türkei;Stadt|İstanbul;Boğaz;Türkiye;Şehir|Istanbul;Bosphorus;Turkey;City
world|Berlin;Deutschland;Hauptstadt;Brandenburger Tor|Berlin;Almanya;Başkent;Brandenburg Kapısı|Berlin;Germany;Capital;Brandenburg Gate
world|Tokio;Japan;Hauptstadt;Stadt|Tokyo;Japonya;Başkent;Şehir|Tokyo;Japan;Capital;City
world|Wüste;Sand;Trocken;Kamel|Çöl;Kum;Kurak;Deve|Desert;Sand;Dry;Camel
world|Vulkan;Lava;Berg;Ausbruch|Yanardağ;Lav;Dağ;Patlama|Volcano;Lava;Mountain;Eruption
world|Insel;Wasser;Meer;Land|Ada;Su;Deniz;Kara|Island;Water;Sea;Land
world|Wasserfall;Fluss;Fallen;Wasser|Şelale;Nehir;Düşmek;Su|Waterfall;River;Fall;Water
world|Nordlicht;Himmel;Grün;Norden|Kuzey ışıkları;Gökyüzü;Yeşil;Kutup|Northern lights;Sky;Green;North
music|Klavier;Tasten;Schwarz;Weiß|Piyano;Tuş;Siyah;Beyaz|Piano;Keys;Black;White
music|Gitarre;Saiten;Zupfen;Instrument|Gitar;Tel;Çalmak;Enstrüman|Guitar;Strings;Strum;Instrument
music|Schlagzeug;Stöcke;Rhythmus;Trommel|Bateri;Baget;Ritim;Davul|Drums;Sticks;Rhythm;Beat
music|Geige;Bogen;Saiten;Orchester|Keman;Yay;Tel;Orkestra|Violin;Bow;Strings;Orchestra
music|Mikrofon;Singen;Stimme;Laut|Mikrofon;Şarkı;Ses;Yüksek|Microphone;Sing;Voice;Loud
music|Karaoke;Singen;Text;Musik|Karaoke;Şarkı;Söz;Müzik|Karaoke;Sing;Lyrics;Music
music|Konzert;Bühne;Musik;Publikum|Konser;Sahne;Müzik;Seyirci|Concert;Stage;Music;Audience
music|Kopfhörer;Ohren;Musik;Hören|Kulaklık;Kulak;Müzik;Dinlemek|Headphones;Ears;Music;Listen
music|Dirigent;Orchester;Stab;Leiten|Orkestra şefi;Müzisyen;Baton;Yönetmek|Conductor;Orchestra;Baton;Lead
music|Beatbox;Mund;Rhythmus;Geräusch|Beatbox;Ağız;Ritim;Ses|Beatbox;Mouth;Rhythm;Sound
football|Fußball;Tor;Ball;Kicken|Futbol;Gol;Top;Tekme|Football;Goal;Ball;Kick
football|Basketball;Korb;Ball;Werfen|Basketbol;Pota;Top;Atmak|Basketball;Hoop;Ball;Throw
football|Tennis;Schläger;Netz;Ball|Tenis;Raket;File;Top|Tennis;Racket;Net;Ball
football|Schwimmen;Wasser;Becken;Badeanzug|Yüzme;Su;Havuz;Mayo|Swimming;Water;Pool;Swimsuit
football|Skifahren;Schnee;Berg;Stöcke|Kayak;Kar;Dağ;Baton|Skiing;Snow;Mountain;Poles
football|Schach;König;Brett;Figuren|Satranç;Şah;Tahta;Taş|Chess;King;Board;Pieces
football|Yoga;Matte;Dehnen;Atmen|Yoga;Mat;Esnemek;Nefes|Yoga;Mat;Stretch;Breathe
football|Fahrrad;Pedale;Räder;Lenker|Bisiklet;Pedal;Tekerlek;Gidon|Bicycle;Pedals;Wheels;Handlebars
football|Elfmeter;Torwart;Fußball;Strafstoß|Penaltı;Kaleci;Futbol;Şut|Penalty kick;Goalkeeper;Football;Spot
football|Schiedsrichter;Pfeife;Regeln;Karte|Hakem;Düdük;Kural;Kart|Referee;Whistle;Rules;Card
everyday|Regenschirm;Nass;Regen;Aufspannen|Şemsiye;Islak;Yağmur;Açmak|Umbrella;Wet;Rain;Open
everyday|Zahnbürste;Zähne;Putzen;Pasta|Diş fırçası;Temizlemek;Macun;Ağız|Toothbrush;Teeth;Brush;Toothpaste
everyday|Wecker;Morgen;Klingeln;Aufwachen|Çalar saat;Sabah;Zil;Uyanmak|Alarm clock;Morning;Ring;Wake
everyday|Kühlschrank;Kalt;Essen;Küche|Buzdolabı;Soğuk;Yiyecek;Mutfak|Fridge;Cold;Food;Kitchen
everyday|Staubsauger;Staub;Boden;Sauber|Elektrikli süpürge;Toz;Zemin;Temizlik|Vacuum cleaner;Dust;Floor;Clean
everyday|Waschmaschine;Kleidung;Waschen;Trommel|Çamaşır makinesi;Kıyafet;Yıkamak;Tambur|Washing machine;Clothes;Wash;Drum
everyday|Rucksack;Rücken;Tragen;Tasche|Sırt çantası;Taşımak;Okul;Askı|Backpack;Back;Carry;Bag
everyday|Schlüssel;Tür;Schloss;Öffnen|Anahtar;Kapı;Kilit;Açmak|Key;Door;Lock;Open
everyday|Brille;Augen;Sehen;Gläser|Gözlük;Göz;Görmek;Cam|Glasses;Eyes;See;Lenses
everyday|Kerze;Wachs;Flamme;Licht|Mum;Balmumu;Alev;Işık|Candle;Wax;Flame;Light
everyday|Fahrstuhl;Stockwerk;Hoch;Knopf|Asansör;Kat;Yukarı;Düğme|Lift;Floor;Up;Button
everyday|Bibliothek;Bücher;Ausleihen;Lesen|Kütüphane;Kitap;Ödünç;Okumak|Library;Books;Borrow;Read
everyday|Reisepass;Grenze;Reisen;Ausweis|Pasaport;Sınır;Seyahat;Kimlik|Passport;Border;Travel;Identity
everyday|Koffer;Urlaub;Packen;Reise|Bavul;Tatil;Toplamak;Seyahat|Suitcase;Holiday;Pack;Travel
everyday|Seifenblase;Pusten;Rund;Platzen|Sabun köpüğü;Üflemek;Yuvarlak;Patlamak|Soap bubble;Blow;Round;Pop
everyday|Geschenk;Verpacken;Geburtstag;Überraschung|Hediye;Paket;Doğum günü;Sürpriz|Gift;Wrap;Birthday;Surprise
everyday|Spiegel;Reflexion;Gesicht;Glas|Ayna;Yansıma;Yüz;Cam|Mirror;Reflection;Face;Glass
everyday|Kompass;Norden;Richtung;Nadel|Pusula;Kuzey;Yön;İğne|Compass;North;Direction;Needle
everyday|Brief;Umschlag;Post;Schreiben|Mektup;Zarf;Posta;Yazmak|Letter;Envelope;Post;Write
everyday|Fernbedienung;Fernseher;Knopf;Umschalten|Uzaktan kumanda;Televizyon;Düğme;Kanal|Remote control;Television;Button;Channel
fairy|Rotkäppchen;Wolf;Großmutter;Wald|Kırmızı Başlıklı Kız;Kurt;Büyükanne;Orman|Little Red Riding Hood;Wolf;Grandmother;Forest
fairy|Aschenputtel;Schuh;Prinz;Mitternacht|Külkedisi;Ayakkabı;Prens;Gece yarısı|Cinderella;Slipper;Prince;Midnight
fairy|Rapunzel;Haare;Turm;Lang|Rapunzel;Saç;Kule;Uzun|Rapunzel;Hair;Tower;Long
fairy|Schneewittchen;Apfel;Zwerge;Spiegel|Pamuk Prenses;Elma;Cüce;Ayna|Snow White;Apple;Dwarfs;Mirror
fairy|Pinocchio;Nase;Holz;Lügen|Pinokyo;Burun;Tahta;Yalan|Pinocchio;Nose;Wood;Lie
fairy|Elsa;Eis;Schnee;Anna|Elsa;Buz;Kar;Anna|Elsa;Ice;Snow;Anna
fairy|Simba;Löwe;König;Mufasa|Simba;Aslan;Kral;Mufasa|Simba;Lion;King;Mufasa
fairy|Stitch;Blau;Lilo;Außerirdisch|Stitch;Mavi;Lilo;Uzaylı|Stitch;Blue;Lilo;Alien
fairy|Nemo;Fisch;Clownfisch;Meer|Nemo;Balık;Palyaço balığı;Deniz|Nemo;Fish;Clownfish;Sea
fairy|Woody;Cowboy;Spielzeug;Buzz|Woody;Kovboy;Oyuncak;Buzz|Woody;Cowboy;Toy;Buzz
fan_anime|Naruto;Ninja;Hokage;Konoha|Naruto;Ninja;Hokage;Konoha|Naruto;Ninja;Hokage;Konoha
fan_anime|Ruffy;Pirat;Strohhut;One Piece|Luffy;Korsan;Hasır şapka;One Piece|Luffy;Pirate;Straw hat;One Piece
fan_anime|Son Goku;Dragon Ball;Saiyajin;Kamehameha|Son Goku;Dragon Ball;Saiyan;Kamehameha|Goku;Dragon Ball;Saiyan;Kamehameha
fan_anime|Pikachu;Pokémon;Gelb;Blitz|Pikachu;Pokémon;Sarı;Şimşek|Pikachu;Pokémon;Yellow;Lightning
fan_anime|Sailor Moon;Mond;Usagi;Matrosenanzug|Sailor Moon;Ay;Usagi;Denizci kıyafeti|Sailor Moon;Moon;Usagi;Sailor suit
fan_anime|Totoro;Wald;Ghibli;Nachbar|Totoro;Orman;Ghibli;Komşu|Totoro;Forest;Ghibli;Neighbour
fan_anime|Tanjiro;Demon Slayer;Nezuko;Schwert|Tanjiro;Demon Slayer;Nezuko;Kılıç|Tanjiro;Demon Slayer;Nezuko;Sword
fan_anime|Sasuke;Naruto;Uchiha;Sharingan|Sasuke;Naruto;Uchiha;Sharingan|Sasuke;Naruto;Uchiha;Sharingan
fan_anime|Zoro;One Piece;Schwerter;Grün|Zoro;One Piece;Kılıç;Yeşil|Zoro;One Piece;Swords;Green
fan_anime|Doraemon;Roboter;Katze;Blau|Doraemon;Robot;Kedi;Mavi|Doraemon;Robot;Cat;Blue
cultures|Dabke;Tanz;Reihe;Stampfen|Debke;Dans;Sıra;Ayak vurmak|Dabke;Dance;Line;Stamping
cultures|Origami;Papier;Falten;Kranich|Origami;Kâğıt;Katlamak;Turna|Origami;Paper;Folding;Crane
cultures|Byrek;Teig;Füllung;Backen|Börek;Yufka;İç harç;Fırın|Byrek;Pastry;Filling;Bake
cultures|Steelpan;Trinidad;Metall;Schlägel|Çelik davul;Trinidad;Metal;Tokmak|Steelpan;Trinidad;Metal;Mallet
cultures|Yutnori;Stäbe;Spielbrett;Korea|Yutnori;Çubuk;Oyun tahtası;Kore|Yutnori;Sticks;Board;Korea
cultures|Reggae;Jamaika;Musik;Bob Marley|Reggae;Jamaika;Müzik;Bob Marley|Reggae;Jamaica;Music;Bob Marley
cultures|Couscous;Grieß;Dämpfen;Maghreb|Kuskus;İrmik;Buhar;Mağrip|Couscous;Semolina;Steam;Maghreb
cultures|Bento;Japan;Box;Mittagessen|Bento;Japonya;Kutu;Öğle yemeği|Bento;Japan;Box;Lunch
cultures|Duduk;Armenien;Holz;Blasen|Duduk;Ermenistan;Ahşap;Üflemek|Duduk;Armenia;Wood;Blow
cultures|Piñata;Süßigkeiten;Schlagen;Fest|Pinyata;Şekerleme;Vurmak;Parti|Piñata;Sweets;Hit;Party
cultures|Hāngi;Erde;Steine;Garen|Hāngi;Toprak;Taşlar;Pişirmek|Hāngi;Earth;Stones;Cooking
cultures|Oud;Saiten;Laute;Zupfen|Ud;Tel;Mızrap;Çalgı|Oud;Strings;Lute;Pluck
cultures|Balafon;Holz;Klangstäbe;Schlägel|Balafon;Ahşap;Çubuklar;Tokmak|Balafon;Wood;Keys;Mallets
cultures|Furoshiki;Tuch;Einwickeln;Japan|Furoshiki;Kumaş;Sarmak;Japonya|Furoshiki;Cloth;Wrapping;Japan
cultures|K-Pop;Korea;Musik;Choreografie|K-Pop;Kore;Müzik;Koreografi|K-pop;Korea;Music;Choreography
cultures|Lavash;Brot;Dünn;Ofen|Lavaş;Ekmek;İnce;Fırın|Lavash;Bread;Thin;Oven`;

  const rows = bank.trim().split('\n').map(line => line.split('|'));
  function getCards(language = 'de') {
    if(window.KopfEdition) return Object.entries(window.KopfEdition.traps(language)).flatMap(([id,cards]) =>
      cards.map(([word,a,b,c,key]) => ({word,forbidden:[a,b,c],key,id:'trap_'+id,title:tr(categories[id],language)})));
    return rows.map((row, i) => {
      const words = tr(row.slice(1), language).split(';');
      return {word: words[0], forbidden: words.slice(1), id: 'trap_' + row[0], title: tr(categories[row[0]], language), key: 'trap_' + i};
    });
  }

  let state = null, timer = null, deadline = 0, canvas = null, context = null, observer = null;
  let drawing = null, lastAction = 0, lastSecond = -1;
  const q = selector => document.querySelector(selector);
  const clock = () => performance.now();
  const clamp = (n, low, high, fallback) => Number.isFinite(Number(n)) ? Math.min(high, Math.max(low, Number(n))) : fallback;
  const label = type => type === 'wordtrap' ? text('Wörterfallen','Yasak Kelimeler','Word Traps') : type === 'draw' ? text('Zeichnen & Raten','Çiz ve Tahmin Et','Draw & Guess') : text('Blitzkette','Hızlı Zincir','Quick Chain');
  const normal = value => String(value).normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
  const btn = (action, title, cls = 'btn', extra = '') => `<button type="button" class="${cls}" data-kpm="${action}" ${extra}>${title}</button>`;
  const avatar = index => typeof av === 'function' ? av(index) : `<span class="avatar">${index + 1}</span>`;
  const actor = () => state.turn % state.names.length;
  const maxTurns = () => state.settings.rounds * state.names.length * (state.type === 'blitz' ? 3 : 1);
  const roundNumber = () => Math.floor(state.turn / (state.names.length * (state.type === 'blitz' ? 3 : 1))) + 1;
  const scoreText = n => `${n} ${text(n === 1 ? 'Punkt' : 'Punkte','puan',n === 1 ? 'point' : 'points')}`;
  function shuffle(items) {const result = items.slice();for (let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
  function safeCards(cards, type) {
    const seen = new Set();
    return (Array.isArray(cards) ? cards : []).filter(card => card && typeof card.word === 'string').map(card => ({
      word: card.word.trim().slice(0,100), id: String(card.id || 'own').slice(0,80), title: String(card.title || text('Eigene Begriffe','Kendi kelimelerim','Custom words')).slice(0,100),
      forbidden: Array.isArray(card.forbidden) ? card.forbidden.filter(w => typeof w === 'string' && w.trim()).slice(0,5).map(w=>w.trim().slice(0,80)) : []
    })).filter(card => {const key=normal(card.word);if(!key||seen.has(key)||(type==='wordtrap'&&card.forbidden.length<3))return false;seen.add(key);return true;}).slice(0,15000);
  }
  function sanitizeSettings(settings = {}) {
    return {seconds: Number(settings.seconds) === 0 ? 0 : Math.round(clamp(settings.seconds,15,300,60)), rounds: Math.round(clamp(settings.rounds,1,5,1)), blitzSeconds: Math.round(clamp(settings.blitzSeconds,5,15,5)), teamMode: Boolean(settings.teamMode)};
  }
  function save() {
    if(!state||window.KopfEdition?.isPreviewSession())return;
    try {if(state.phase==='final')localStorage.removeItem(SAVE_KEY);else localStorage.setItem(SAVE_KEY,JSON.stringify(state));} catch {}
    window.KopfSession?.checkpoint?.();
  }
  function snapshot() {
    if(!state||state.phase==='final')return null;
    const copy=JSON.parse(JSON.stringify(state));
    if(copy.phase==='playing'&&deadline)copy.remaining=Math.max(0,deadline-clock());
    return copy;
  }
  function cleanupCanvas() {
    if(observer)observer.disconnect();observer=null;canvas=null;context=null;drawing=null;
  }
  function haltClock() {
    if(state?.phase==='playing'&&deadline)state.remaining=Math.max(0,deadline-clock());
    clearInterval(timer);timer=null;deadline=0;
  }
  function stop(clearSaved = false) {
    haltClock();cleanupCanvas();state=null;
    if(clearSaved&&!window.KopfEdition?.isPreviewSession())try{localStorage.removeItem(SAVE_KEY);}catch{}
  }
  function start(type, names, cards, settings = {}) {
    if(!TYPES.includes(type))return false;
    const cleanNames=(Array.isArray(names)?names:[]).slice(0,12).map((name,i)=>String(name||'').trim().slice(0,30)||text('Spieler ','Oyuncu ','Player ')+(i+1));
    const cleanCards=safeCards(cards,type);
    if(cleanNames.length<2||!cleanCards.length){if(typeof toast==='function')toast(text('Mindestens zwei Personen und passende Begriffe auswählen.','En az iki oyuncu ve uygun kelimeler seçin.','Choose at least two players and suitable words.'));return false;}
    stop();
    if(typeof close==='function')close();
    if(typeof stopClock==='function')stopClock();
    state={version:1,type,names:cleanNames,cards:cleanCards,settings:sanitizeSettings(settings),scores:cleanNames.map(()=>0),turn:0,phase:'instructions',remaining:0,bag:shuffle(cleanCards.map((_,i)=>i)),current:null,answers:[],history:[],turnScore:0,used:[],topic:null,chainWords:[],draw:{strokes:[],color:'#47236d',width:.008,eraser:false},notice:'',started:false};
    save();render();return true;
  }
  function rules(type) {
    if(type==='wordtrap')return [
      text('Eine Person erklärt. Die anderen raten. Das Wort und seine Bestandteile dürfen nicht genannt werden.','Bir kişi anlatır, diğerleri tahmin eder. Kelimeyi veya bir parçasını söylemek yasaktır.','One person gives clues; everyone else guesses. Do not say the word or any part of it.'),
      text('Auch die drei roten Schlüsselwörter sind verboten. Die Gruppe kontrolliert die Regeln.','Kırmızı gösterilen üç kelime de yasaktır. Kuralları grup kontrol eder.','The three red clue words are also forbidden. The group judges the answers and rule breaks.'),
      text('Richtig: +1. Verbotenes Wort: −1. Passen: 0. Das Handy bleibt bei der erklärenden Person.','Doğru: +1. Yasak kelime: −1. Pas: 0. Telefon anlatan kişide kalır.','Correct: +1. Forbidden word: −1. Pass: 0. The clue giver holds the phone.'),
      text('Der Punkt zählt für die erklärende Person oder ihr eingetragenes Team. Namen können auch Teamnamen sein.','Puan anlatan oyuncuya veya yazılan takımına gider. İsim yerine takım adı da kullanabilirsiniz.','Points go to the clue giver or their named team. You can use team names instead of player names.')
    ];
    if(type==='draw')return [
      text('Nur die zeichnende Person schaut sich das geheime Wort an. Alle anderen schauen kurz weg.','Gizli kelimeye yalnızca çizen kişi bakar. Diğerleri kısa süreliğine başka tarafa bakar.','Only the drawer looks at the secret word. Everyone else looks away briefly.'),
      text('Danach wird das Wort verdeckt. Zeichnet auf dem Display, ohne Buchstaben oder Zahlen. Die anderen raten.','Ardından kelime gizlenir. Harf veya rakam kullanmadan ekrana çizin. Diğerleri tahmin eder.','Then the word is hidden. Draw on the screen without letters or numbers. Everyone else guesses.'),
      text('Jeder erratene Begriff zählt +1 für die zeichnende Person oder ihr Team. Tippt auf „Richtig“ und schaut euch das nächste Wort verdeckt an.','Bilinen her kelime çizen kişiye veya takımına +1 puan kazandırır. “Doğru”ya dokunun ve sonraki kelimeye gizlice bakın.','Each guessed word earns +1 for the drawer or their team. Tap Correct, then privately check the next word.'),
      text('Die Gruppe bewertet die Antwort. Es gibt keine automatische Bilderkennung.','Cevabı grup değerlendirir. Otomatik çizim tanıma yoktur.','The group judges the answer; the app does not automatically recognise drawings.')
    ];
    return [
      text('Das Spiel zeigt ein Thema. Nennt reihum einen neuen passenden Begriff, bevor die Zeit abläuft.','Oyun bir konu gösterir. Süre dolmadan sırayla yeni ve uygun bir kelime söyleyin.','The game shows a topic. Take turns naming a new matching word before the time runs out.'),
      text('Die Gruppe bestätigt mit „Gilt!“. Ein gültiger Begriff gibt +1. Passen oder Zeitablauf gibt 0 Punkte.','Grup “Geçerli!” ile onaylar. Geçerli kelime +1, pas veya süre sonu 0 puandır.','The group taps Counts! to accept the answer. A valid word earns +1; passing or timeout earns 0.'),
      text('Keine Wiederholungen innerhalb eines Themas. Ihr könnt Antworten zur Erinnerung eintippen; die Gruppe prüft die Bedeutung.','Aynı konuda kelimeler tekrarlanmaz. Hatırlamak için cevapları yazabilirsiniz; uygunluğu grup kontrol eder.','Do not repeat words within one topic. You may type answers as a reminder; the group checks whether they fit.'),
      text('Jede Person ist dreimal pro Runde dran. Vor jedem Zug gibt es eine kurze Übergabe.','Her turda herkesin üç sırası vardır. Her sıradan önce telefonu devretmek için ara verilir.','Each person gets three turns per round. There is a handover before every turn.')
    ];
  }
  function help(type) {
    if(!TYPES.includes(type))return;
    if(state?.phase==='playing')pause();
    dialog(label(type),`<ol class="kpm-rules">${rules(type).map(rule=>`<li>${rule}</li>`).join('')}</ol>`,btn('help-close',text('Verstanden','Anladım','Got it'),'btn full'));
  }
  function head(trailing = '') {
    return `<div class="kpm-head"><span class="kpm-label">${label(state.type)}</span>${trailing||btn('quit','×','kpm-icon',`aria-label="${text('Spiel verlassen','Oyundan çık','Leave game')}"`)}</div>`;
  }
  function owner() {return `<div class="kpm-owner">${avatar(actor())}<strong>${html(state.names[actor()])}</strong></div>`;}
  function roundLine() {return text('Runde ','Tur ','Round ')+roundNumber()+' / '+state.settings.rounds;}
  function panel(content,extra = '') {show(`<main class="stage kpm-stage"><section class="panel kpm-panel ${extra}">${content}</section></main>`,'party-'+state.phase,false);}
  function render() {
    if(!state)return;
    cleanupCanvas();
    if(state.phase==='instructions') {
      panel(`${head()}<div class="kpm-art" aria-hidden="true">${state.type==='wordtrap'?'🤫':state.type==='draw'?'🎨':'⚡'}</div><h1>${label(state.type)}</h1><ol class="kpm-rules">${rules(state.type).map(rule=>`<li>${rule}</li>`).join('')}</ol><p class="kpm-note">${state.type==='blitz'?state.settings.blitzSeconds+text(' Sekunden pro Zug',' saniye / sıra',' seconds per turn'):state.settings.seconds?state.settings.seconds+text(' Sekunden pro Person / Team',' saniye / oyuncu veya takım',' seconds per player / team'):text('Ohne Zeitlimit','Süresiz','No timer')} · ${state.names.length} ${text('Personen / Teams','oyuncu / takım','players / teams')}</p>${btn('ready',text('Los geht’s','Başlayalım','Let’s play'),'btn full')}`);
    } else if(state.phase==='ready') {
      const privateText=state.type==='draw'?text('Alle anderen schauen kurz weg. Nur du siehst gleich das Wort.','Diğerleri kısa süreliğine başka tarafa baksın. Kelimeyi yalnızca sen göreceksin.','Everyone else looks away briefly. Only you will see the word.'):state.type==='wordtrap'?text('Nimm das Handy so, dass die anderen das Wort nicht lesen können.','Telefonu diğerleri kelimeyi okuyamayacak şekilde tut.','Hold the phone so the others cannot read the word.'):text('Das Thema erscheint beim Start. Sobald du bereit bist, läuft deine Zeit.','Konu başlayınca görünür. Hazır olduğunda süren başlar.','The topic appears when you start. Your timer begins when you are ready.');
      panel(`${head()}<div class="eyebrow">${roundLine()} · ${text('Zug','Sıra','Turn')} ${state.turn+1} / ${maxTurns()}</div>${owner()}<h1>${text('Du bist dran!','Sıra sende!','Your turn!')}</h1><p>${privateText}</p>${btn(state.type==='draw'?'reveal':'begin',state.type==='draw'?text('Wort nur für mich aufdecken','Kelimeyi sadece bana göster','Reveal word for me'):text('Ich bin bereit','Hazırım','I’m ready'),'btn full')}<p class="kpm-note">${scoreText(state.scores[actor()])} · ${state.type==='blitz'?state.settings.blitzSeconds+text(' Sekunden',' saniye',' seconds'):text('Handy bei dir behalten','Telefon sende kalsın','Keep the phone with you')}</p>${btn('stand',text('Punktestand','Puan durumu','Scoreboard'),'textbtn')}`);
    } else if(state.phase==='reveal'||state.phase==='reveal-cover') {
      const card=state.cards[state.current];
      panel(`${head()}${owner()}<h1>${text('Geheimes Zeichenwort','Gizli çizim kelimesi','Secret drawing word')}</h1><p>${text('Nur die zeichnende Person darf hinschauen.','Yalnızca çizen kişi bakmalı.','Only the drawer should look.')}</p>${state.phase==='reveal'?`<div class="kpm-secret"><small>${html(card.title)}</small><strong>${html(card.word)}</strong></div>${btn('draw-start',text('Wort verdecken & zeichnen','Kelimeyi gizle ve çiz','Hide word & draw'),'btn full')}`:`<div class="kpm-covered" aria-hidden="true">?</div>${btn('reveal',text('Wort für mich aufdecken','Kelimeyi bana göster','Reveal word for me'),'btn full')}`}`);
    } else if(state.phase==='playing')renderPlay();
    else if(state.phase==='paused') {
      panel(`${head()}${owner()}<h1>${text('Pause','Duraklatıldı','Paused')}</h1><p>${state.remaining?Math.ceil(state.remaining/1000)+text(' Sekunden übrig',' saniye kaldı',' seconds left'):text('Ohne Zeitlimit','Süresiz','No timer')} · ${scoreText(state.turnScore)}</p><div class="stack">${btn('resume',text('Weiterspielen','Devam et','Resume'),'btn full')}${btn('finish',text('Zug beenden','Sırayı bitir','End turn'),'btn secondary full')}${btn('quit',text('Spiel verlassen','Oyundan çık','Leave game'),'textbtn')}</div>`);
    } else if(state.phase==='review')renderReview();
    else if(state.phase==='final')renderFinal();
  }
  function resetTurn() {
    state.answers=[];state.turnScore=0;state.used=[];state.current=null;state.notice='';state.started=false;
    state.remaining=(state.type==='blitz'?state.settings.blitzSeconds:state.settings.seconds)*1000;
    state.draw.strokes=[];state.draw.eraser=false;
    if(state.type==='blitz'&&state.turn%(state.names.length*3)===0) {
      const topics=[...new Map(state.cards.map(card=>[card.id,card.title])).values()];
      const candidates=topics.filter(topic=>topic!==state.topic);state.topic=shuffle(candidates.length?candidates:topics)[0];state.chainWords=[];
    }
    state.phase='ready';save();render();
  }
  function nextCard() {
    if(state.used.length>=state.cards.length)return false;
    if(!state.bag.length)state.bag=shuffle(state.cards.map((_,i)=>i));
    let position=state.bag.findIndex(index=>!state.used.includes(index));
    if(position<0) {state.bag.push(...shuffle(state.cards.map((_,i)=>i).filter(index=>!state.used.includes(index))));position=state.bag.findIndex(index=>!state.used.includes(index));}
    state.current=state.bag.splice(position,1)[0];return true;
  }
  function begin() {
    if(!state||!['ready','paused','reveal','reveal-cover'].includes(state.phase))return;
    if(state.type!=='blitz'&&state.current===null&&!nextCard())return finish(text('Alle Begriffe gespielt','Tüm kelimeler oynandı','All words played'));
    if(typeof unlockAudio==='function')unlockAudio();
    state.phase='playing';state.started=true;state.notice='';save();render();runClock();
  }
  function reveal() {
    if(!state||state.type!=='draw'||!['ready','reveal-cover','playing'].includes(state.phase))return;
    haltClock();
    if(state.current===null&&!nextCard())return finish(text('Alle Begriffe gespielt','Tüm kelimeler oynandı','All words played'));
    state.phase='reveal';save();render();
  }
  function runClock() {
    clearInterval(timer);lastSecond=-1;
    const timed=state.type==='blitz'||state.settings.seconds>0;
    deadline=timed?clock()+state.remaining:0;
    timer=setInterval(tick,80);tick();
  }
  function tick() {
    if(!state||state.phase!=='playing')return;
    if(deadline) {
      state.remaining=Math.max(0,deadline-clock());const seconds=Math.ceil(state.remaining/1000);
      if(seconds!==lastSecond) {
        lastSecond=seconds;const el=q('#kpm-clock');if(el){el.textContent=seconds+' s';el.classList.toggle('urgent',seconds<=3);}
      }
      const progress=q('#kpm-progress');if(progress)progress.style.transform=`scaleX(${state.remaining/((state.type==='blitz'?state.settings.blitzSeconds:state.settings.seconds)*1000)})`;
      if(state.remaining<=0)finish(text('Zeit um!','Süre doldu!','Time’s up!'));
    }
  }
  function pause() {
    if(!state)return;
    if(state.phase==='reveal') {state.phase='reveal-cover';save();render();return;}
    if(state.phase!=='playing')return;
    haltClock();state.phase='paused';save();render();
  }
  function gameTop() {
    const remaining=state.type==='blitz'||state.settings.seconds?Math.ceil(state.remaining/1000)+' s':'∞';
    return `<header class="kpm-gamebar"><div class="kpm-player">${avatar(actor())}<b>${html(state.names[actor()])}</b></div><strong id="kpm-clock" class="kpm-clock">${remaining}</strong>${btn('pause','Ⅱ','kpm-icon',`aria-label="${text('Pause','Duraklat','Pause')}"`)}</header><div class="kpm-timebar" ${state.type!=='blitz'&&!state.settings.seconds?'hidden':''}><i id="kpm-progress"></i></div>`;
  }
  function renderPlay() {
    let content='';
    if(state.type==='wordtrap') {
      const card=state.cards[state.current];
      content=`<div class="kpm-trap-card"><span class="kpm-topic">${html(card.title)}</span><h1>${html(card.word)}</h1><div class="kpm-forbidden-label">${text('Diese Wörter sind verboten','Bu kelimeler yasak','Do not say these words')}</div><ul class="kpm-forbidden">${card.forbidden.map(word=>`<li>${html(word)}</li>`).join('')}</ul></div><div class="kpm-actions three">${btn('pass',text('Passen','Pas','Pass'),'btn secondary')}${btn('fault',text('Verboten −1','Yasak −1','Forbidden −1'),'btn red')}${btn('hit',text('Richtig +1','Doğru +1','Correct +1'),'btn green')}</div><div class="kpm-playfoot"><span>${scoreText(state.turnScore)}</span>${btn('undo',text('Letzte Wertung zurück','Son puanı geri al','Undo last score'),'kpm-link',state.answers.length?'':'disabled')}${btn('finish',text('Zug beenden','Sırayı bitir','End turn'),'kpm-link')}</div>`;
    } else if(state.type==='draw') {
      content=`<div class="kpm-draw-caption"><span>${text('Die anderen raten deine Zeichnung','Diğerleri çizimini tahmin etsin','Let the others guess your drawing')}</span>${btn('peek',text('Wort ansehen','Kelimeye bak','See word'),'kpm-link')}</div><div class="kpm-board" id="kpm-board"><canvas id="kpm-canvas" aria-label="${text('Zeichenfläche. Mit Finger oder Maus zeichnen.','Çizim alanı. Parmağınla veya fareyle çiz.','Drawing canvas. Draw with your finger or mouse.')}" tabindex="0"></canvas></div><div class="kpm-brushes" role="group" aria-label="${text('Zeichenwerkzeuge','Çizim araçları','Drawing tools')}">${['#47236d','#e64c5d','#1b7a59','#2475d0','#f0b52d','#1d1c24'].map(color=>`<button class="kpm-color" data-kpm="color" data-color="${color}" style="--paint:${color}" aria-label="${text('Stiftfarbe ','Kalem rengi ','Pen colour ')}${color}" aria-pressed="${state.draw.color===color&&!state.draw.eraser}"></button>`).join('')}${btn('eraser',text('Radierer','Silgi','Eraser'),'kpm-tool',`aria-pressed="${state.draw.eraser}"`)}${btn('undo-stroke','↶','kpm-tool',`aria-label="${text('Letzten Strich zurücknehmen','Son çizgiyi geri al','Undo last stroke')}"`)}${btn('clear',text('Leeren','Temizle','Clear'),'kpm-tool')}</div><div class="kpm-actions">${btn('pass',text('Passen','Pas','Pass'),'btn secondary')}${btn('hit',text('Erraten +1','Bilindi +1','Guessed +1'),'btn green')}</div><div class="kpm-playfoot"><span>${scoreText(state.turnScore)}</span>${btn('finish',text('Zug beenden','Sırayı bitir','End turn'),'kpm-link')}</div>`;
    } else {
      content=`<div class="kpm-blitz-card"><span class="kpm-topic">${text('Nenne etwas aus diesem Thema','Bu konudan bir şey söyle','Name something from this topic')}</span><h1>${html(state.topic)}</h1><p>${text('Etwas Neues, das noch niemand genannt hat.','Daha önce söylenmemiş yeni bir şey.','Something new that nobody has named yet.')}</p><label class="kpm-answer-label" for="kpm-answer">${text('Antwort merken (optional)','Cevabı kaydet (isteğe bağlı)','Remember answer (optional)')}</label><input id="kpm-answer" maxlength="65" autocomplete="off" placeholder="${text('Euer gesprochenes Wort','Söylediğiniz kelime','Your spoken word')}"><p id="kpm-answer-error" class="kpm-error" role="status"></p></div><div class="kpm-actions">${btn('pass',text('Passen','Pas','Pass'),'btn secondary')}${btn('hit',text('Gilt! +1','Geçerli! +1','Counts! +1'),'btn green')}</div><p class="kpm-note light">${text('Die Gruppe entscheidet. Keine automatische Spracherkennung.','Grup karar verir. Otomatik konuşma tanıma yoktur.','The group decides. No automatic speech recognition.')}</p>${state.chainWords.length?`<details class="kpm-chain"><summary>${text('Schon genannt','Söylenen kelimeler','Already named')} (${state.chainWords.length})</summary><p>${state.chainWords.map(html).join(' · ')}</p></details>`:''}`;
    }
    show(`<main class="kpm-game kpm-${state.type}">${gameTop()}<div class="kpm-game-content">${content}</div><p class="kpm-feedback" id="kpm-feedback" role="status">${html(state.notice)}</p></main>`,'party-playing',true);
    if(state.type==='draw')initCanvas();
  }
  function answer(value) {
    if(!state||state.phase!=='playing'||clock()-lastAction<230)return;
    if(deadline&&clock()>=deadline)return finish(text('Zeit um!','Süre doldu!','Time’s up!'));
    if(state.type==='blitz') {
      const entry=q('#kpm-answer')?.value.trim().slice(0,65)||'';
      if(value>0&&entry&&state.chainWords.some(word=>normal(word)===normal(entry))) {
        q('#kpm-answer-error').textContent=text('Dieses Wort wurde schon genannt. Nennt ein anderes.','Bu kelime söylendi. Başka bir kelime bulun.','That word has already been named. Try another.');return;
      }
      if(value>0&&entry)state.chainWords.push(entry);
      state.turnScore=value>0?1:0;state.answers.push({word:entry||text('Mündliche Antwort','Sözlü cevap','Spoken answer'),value:state.turnScore});
      finish(value>0?text('Gültiger Begriff!','Geçerli kelime!','That counts!'):text('Gepasst','Pas geçildi','Passed'));return;
    }
    lastAction=clock();haltClock();
    const card=state.cards[state.current];state.answers.push({index:state.current,word:card.word,value});state.used.push(state.current);state.turnScore+=value;
    state.notice=value>0?text('Treffer! +1','Doğru! +1','Correct! +1'):value<0?text('Verbotenes Wort: −1','Yasak kelime: −1','Forbidden word: −1'):text('Weiter','Sonraki','Next');
    if(typeof tone==='function')tone(value>0?[660,880]:[300],70);
    state.current=null;
    if(!nextCard())return finish(text('Alle Begriffe gespielt','Tüm kelimeler oynandı','All words played'));
    if(state.type==='draw') {state.draw.strokes=[];state.phase='reveal-cover';save();render();}
    else {save();render();runClock();}
  }
  function undoAnswer() {
    if(!state||state.type!=='wordtrap'||state.phase!=='playing'||!state.answers.length)return;
    haltClock();const last=state.answers.pop();state.turnScore-=last.value;state.used.pop();
    if(state.current!==null)state.bag.unshift(state.current);state.current=last.index;state.notice=text('Wertung zurückgenommen','Puan geri alındı','Score undone');save();render();runClock();
  }
  function finish(reason = '') {
    if(!state||!['playing','paused','reveal','reveal-cover'].includes(state.phase))return;
    const wasPlaying=state.phase==='playing';haltClock();cleanupCanvas();if(wasPlaying&&state.type!=='blitz'&&state.current!==null&&!state.answers.some(a=>a.index===state.current)){const card=state.cards[state.current];state.answers.push({index:state.current,word:card.word,value:0,unfinished:true});}state.phase='review';state.notice=reason||text('Zug beendet','Sıra bitti','Turn complete');save();render();
  }
  function rankings() {
    const ordered=state.scores.map((value,index)=>({value,index})).sort((a,b)=>b.value-a.value);
    return `<div class="kpm-rankings">${ordered.map(({value,index},i)=>`<div class="kpm-rank ${value===ordered[0].value?'winner':''}"><span>${ordered.findIndex(item=>item.value===value)+1}.</span>${avatar(index)}<b>${html(state.names[index])}</b><strong>${value}</strong></div>`).join('')}</div>`;
  }
  function renderReview() {
    panel(`${head()}<div class="eyebrow">${roundLine()}</div>${owner()}<h1>${html(state.notice)}</h1><div class="kpm-score">${scoreText(state.turnScore)}</div>${btn('next',state.turn+1>=maxTurns()?text('Endstand ansehen','Sonuçları gör','See final scores'):text('Nächste Person / nächstes Team','Sonraki oyuncu / takım','Next player / team'),'btn full')}${state.answers.length?`<details class="kpm-review"><summary>${text('Wertungen prüfen','Puanları kontrol et','Review scores')}</summary><p class="kpm-note">${state.type==='wordtrap'?text('Antippen ändert die Wertung: 0 → +1 → −1.','Dokunarak puanı değiştir: 0 → +1 → −1.','Tap to change the score: 0 → +1 → −1.'):text('Antippen wechselt zwischen 0 und +1.','Dokunarak 0 ile +1 arasında değiştir.','Tap to switch between 0 and +1.')}</p>${state.answers.map((answer,i)=>`<button data-kpm="review" data-index="${i}" class="kpm-review-item"><span>${html(answer.word)}</span><strong>${answer.value>0?'+':''}${answer.value}</strong></button>`).join('')}</details>`:''}`);
  }
  function next() {
    if(!state||state.phase!=='review')return;
    state.scores[actor()]+=state.turnScore;state.history.push({name:state.names[actor()],round:roundNumber(),score:state.turnScore,answers:state.answers.slice()});state.turn++;
    if(state.turn>=maxTurns()) {state.phase='final';save();render();} else resetTurn();
  }
  function renderFinal() {
    const top=Math.max(...state.scores),winners=state.names.filter((_,i)=>state.scores[i]===top);
    const heading=winners.length===1?html(winners[0])+text(' gewinnt!',' kazandı!',' wins!'):text('Gleichstand!','Berabere!','It’s a tie!');
    panel(`${head()}<div class="kpm-art" aria-hidden="true">🏆</div><h1>${heading}</h1>${rankings()}${btn('again',text('Revanche','Tekrar oyna','Play again'),'btn full')}${btn('home',text('Andere Spiele entdecken','Başka oyunlar keşfet','Explore other games'),'textbtn')}`);
  }
  function initCanvas() {
    canvas=q('#kpm-canvas');if(!canvas)return;
    context=canvas.getContext('2d');if(!context)return;
    const resize=()=>{
      if(!canvas||!context)return;
      const box=canvas.getBoundingClientRect(),ratio=Math.min(3,window.devicePixelRatio||1);
      canvas.width=Math.max(1,Math.round(box.width*ratio));canvas.height=Math.max(1,Math.round(box.height*ratio));context.setTransform(ratio,0,0,ratio,0,0);redrawCanvas();
    };
    if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(canvas);}else window.requestAnimationFrame(resize);
    resize();
    canvas.addEventListener('pointerdown',event=>{
      if(state?.phase!=='playing'||event.button>0||drawing)return;
      event.preventDefault();canvas.setPointerCapture?.(event.pointerId);
      const point=canvasPoint(event);drawing={id:event.pointerId,color:state.draw.eraser?'#ffffff':state.draw.color,width:state.draw.eraser?.045:state.draw.width,points:[point]};
      if(state.draw.strokes.length>=160)state.draw.strokes.shift();while(state.draw.strokes.reduce((sum,s)=>sum+s.points.length,0)>30000)state.draw.strokes.shift();state.draw.strokes.push(drawing);redrawCanvas();
    });
    canvas.addEventListener('pointermove',event=>{
      if(!drawing||drawing.id!==event.pointerId||state?.phase!=='playing')return;
      event.preventDefault();const p=canvasPoint(event),last=drawing.points[drawing.points.length-1];if(Math.abs(p[0]-last[0])+Math.abs(p[1]-last[1])<.001)return;
      if(drawing.points.length>=1500)drawing.points=drawing.points.filter((_,i)=>i%2===0);
      drawing.points.push(p);redrawCanvas();
    });
    const end=event=>{if(drawing?.id===event.pointerId){drawing=null;save();}};
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  }
  function canvasPoint(event) {const box=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)),Math.max(0,Math.min(1,(event.clientY-box.top)/box.height))];}
  function redrawCanvas() {
    if(!canvas||!context||!state)return;const box=canvas.getBoundingClientRect();context.fillStyle='#fff';context.fillRect(0,0,box.width,box.height);
    for(const stroke of state.draw.strokes){if(!stroke.points.length)continue;context.strokeStyle=stroke.color;context.fillStyle=stroke.color;context.lineWidth=Math.max(2,stroke.width*box.width);context.lineCap='round';context.lineJoin='round';context.beginPath();stroke.points.forEach((point,i)=>{const x=point[0]*box.width,y=point[1]*box.height;if(i)context.lineTo(x,y);else context.moveTo(x,y);});context.stroke();if(stroke.points.length===1){context.beginPath();context.arc(stroke.points[0][0]*box.width,stroke.points[0][1]*box.height,context.lineWidth/2,0,Math.PI*2);context.fill();}}
  }
  function quit() {
    if(!state)return;
    pause();
    dialog(text('Spiel verlassen?','Oyundan çıkılsın mı?','Leave this game?'),`<p>${text('Wenn ihr dieses Spiel beendet, wird der gespeicherte Spielstand dieser Partie gelöscht.','Bu oyunu bitirirseniz bu oyunun kayıtlı durumu silinir.','Ending this game clears its saved progress.')}</p>`,`<div class="stack">${btn('quit-cancel',text('Im Spiel bleiben','Oyunda kal','Keep playing'),'btn full')}${btn('home',text('Zur Spielauswahl','Oyun seçimine dön','Choose another game'),'btn secondary full')}</div>`);
  }
  function restore(saved) {
    try {
      if(!saved||saved.version!==1||!TYPES.includes(saved.type)||!Array.isArray(saved.names)||saved.names.length<2||saved.names.length>12)return false;
      const cards=safeCards(saved.cards,saved.type);if(!cards.length||cards.length!==saved.cards.length)return false;
      const phases=['instructions','ready','playing','reveal','reveal-cover','paused','review','final'];if(!phases.includes(saved.phase))return false;
      if(!Array.isArray(saved.scores)||saved.scores.length!==saved.names.length||saved.scores.some(n=>!Number.isFinite(n)))return false;
      if(!Number.isInteger(saved.turn)||saved.turn<0||saved.turn>saved.names.length*15)return false;
      if(saved.current!==null&&(!Number.isInteger(saved.current)||saved.current<0||saved.current>=cards.length))return false;
      stop();state=JSON.parse(JSON.stringify(saved));state.cards=cards;state.names=state.names.map((n,i)=>String(n).slice(0,30)||text('Spieler ','Oyuncu ','Player ')+(i+1));state.settings=sanitizeSettings(state.settings);
      state.remaining=clamp(state.remaining,0,300000,60000);state.bag=(Array.isArray(state.bag)?state.bag:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<cards.length);state.used=(Array.isArray(state.used)?state.used:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<cards.length);
      state.answers=(Array.isArray(state.answers)?state.answers:[]).filter(a=>a&&typeof a.word==='string'&&[-1,0,1].includes(a.value)).slice(0,15000);state.history=Array.isArray(state.history)?state.history:[];state.turnScore=state.answers.reduce((sum,a)=>sum+a.value,0);
      state.chainWords=(Array.isArray(state.chainWords)?state.chainWords:[]).filter(w=>typeof w==='string').slice(0,180);state.topic=String(state.topic||'');state.notice=String(state.notice||'');
      state.draw=state.draw||{strokes:[],color:'#47236d',width:.008,eraser:false};state.draw.color=/^#[0-9a-f]{6}$/i.test(state.draw.color)?state.draw.color:'#47236d';state.draw.width=.008;
      state.draw.strokes=(Array.isArray(state.draw.strokes)?state.draw.strokes:[]).filter(s=>s&&/^#[0-9a-f]{6}$/i.test(s.color)&&Number.isFinite(s.width)&&Array.isArray(s.points)).slice(0,160).map(s=>({color:s.color,width:clamp(s.width,.002,.1,.008),points:s.points.filter(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)).slice(0,1500)}));
      if(state.phase==='playing')state.phase='paused';if(state.phase==='reveal')state.phase='reveal-cover';
      if(typeof close==='function')close();save();render();return true;
    }catch{stop();return false;}
  }
  function getSaved() {if(window.KopfEdition?.isPreviewSession())return null;try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'null');}catch{return null;}}
  function resumeSaved() {return restore(getSaved());}
  document.addEventListener('click',event=>{
    const target=event.target.closest('button[data-kpm]');if(!target||target.disabled)return;event.preventDefault();const action=target.dataset.kpm;
    if(action==='help-close'){close();return;}if(!state)return;
    if(action==='ready')resetTurn();else if(action==='begin')begin();else if(action==='reveal')reveal();else if(action==='draw-start'||action==='resume')begin();else if(action==='pause')pause();
    else if(action==='hit')answer(1);else if(action==='pass')answer(0);else if(action==='fault')answer(-1);else if(action==='undo')undoAnswer();else if(action==='finish')finish();else if(action==='next')next();
    else if(action==='stand')dialog(text('Punktestand','Puan durumu','Scoreboard'),rankings(),btn('help-close',text('Zurück','Geri','Back'),'btn full'));
    else if(action==='quit')quit();else if(action==='quit-cancel')close();
    else if(action==='home'){stop(true);window.KopfSession?.clear?.();close();home();}
    else if(action==='again'){const {type,names,cards,settings}=state;start(type,names,cards,settings);}
    else if(action==='peek'){haltClock();state.phase='reveal-cover';save();render();}
    else if(action==='color'&&/^#[0-9a-f]{6}$/i.test(target.dataset.color)){state.draw.color=target.dataset.color;state.draw.eraser=false;q('.kpm-brushes')?.querySelectorAll('[aria-pressed]').forEach(button=>button.setAttribute('aria-pressed',String(button===target)));save();}
    else if(action==='eraser'){state.draw.eraser=!state.draw.eraser;q('.kpm-brushes')?.querySelectorAll('[aria-pressed]').forEach(button=>button.setAttribute('aria-pressed',String(state.draw.eraser?button===target:button.dataset.color===state.draw.color)));save();}
    else if(action==='undo-stroke'){state.draw.strokes.pop();redrawCanvas();save();}
    else if(action==='clear') {haltClock();state.phase='paused';q('#modal')?.addEventListener('close',()=>{if(state?.phase==='paused')render();},{once:true});dialog(text('Zeichnung leeren?','Çizim temizlensin mi?','Clear drawing?'),`<p>${text('Die aktuelle Zeichnung wird entfernt. Der Begriff und die Punkte bleiben erhalten.','Mevcut çizim silinir. Kelime ve puanlar korunur.','This removes the current drawing. The word and your points stay the same.')}</p>`,`<div class="stack">${btn('clear-cancel',text('Behalten','Koru','Keep drawing'),'btn full')}${btn('clear-confirm',text('Zeichnung leeren','Çizimi temizle','Clear drawing'),'btn secondary full')}</div>`);save();}
    else if(action==='clear-cancel'||action==='clear-confirm') {if(action==='clear-confirm')state.draw.strokes=[];close();begin();}
    else if(action==='review'&&state.phase==='review') {const answer=state.answers[Number(target.dataset.index)];if(answer){const before=answer.value;answer.value=state.type==='wordtrap'?(before===0?1:before===1?-1:0):(before===0?1:0);state.turnScore+=answer.value-before;save();renderReview();}}
  });
  document.addEventListener('keydown',event=>{
    if(!state||event.repeat||q('#modal')?.open)return;
    const editing=/INPUT|TEXTAREA|SELECT/.test(event.target.tagName);
    if(state.phase==='playing'&&event.key==='Escape'){event.preventDefault();pause();}
    else if(state.phase==='playing'&&state.type==='blitz'&&event.key==='Enter'&&event.target.id==='kpm-answer'){event.preventDefault();answer(1);}
    else if(state.phase==='playing'&&!editing&&event.key===' '){event.preventDefault();pause();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>{pause();save();});
  return {start,help,stop,getCards,snapshot,restore,getSaved,resumeSaved,types:TYPES.slice(),get cardCount(){return getCards('de').length}};
})();
