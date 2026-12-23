'use strict';

window.KopfCasting = (() => {
  const pitchTime = 20000;
  const missions = [
    ['🎂','Bringt die Geburtstagstorte heil durch den Drachenhort. Der Drache schläft direkt vor dem Ausgang.','Doğum günü pastasını ejderhanın ininden sağlam çıkarın. Ejderha çıkışın önünde uyuyor.','Get the birthday cake through the dragon’s lair in one piece. The dragon is asleep across the exit.'],
    ['🌙','Hängt den Mond wieder über die Stadt. Heute hat er sich im Riesenrad verfangen.','Ayı şehrin üstüne geri asın. Bu gece dönme dolaba takılmış.','Hang the moon back over town. Tonight it got caught in the Ferris wheel.'],
    ['🎻','Das Orchester spielt unter Wasser. Sorgt dafür, dass der letzte Ton über der Oberfläche ankommt.','Orkestra su altında çalıyor. Son notayı suyun üstüne ulaştırın.','The orchestra plays underwater. Help its final note reach the surface.'],
    ['📚','In der Bücherei sind die letzten Seiten aus ihren Büchern gehüpft. Bringt jedes Ende zur richtigen Geschichte.','Kütüphanedeki kitapların son sayfaları kaçmış. Her sonu kendi hikâyesine götürün.','The last pages have hopped out of their books. Return each ending to its own story.'],
    ['🏮','Entzündet die Laternen beim Windfest, obwohl jeder Windstoß sie wieder auspustet.','Rüzgâr şenliğinde fenerleri yakın. Her esintide alevler sönüyor.','Light the lanterns for the wind festival while every gust keeps blowing them out.'],
    ['🦕','Der kleine Dino will beim Verstecken gewinnen. Leider ragt sein Schwanz immer aus dem Versteck.','Küçük dinozor saklambaçta kazanmak istiyor ama kuyruğu hep dışarıda kalıyor.','Help a little dinosaur win hide-and-seek. Its tail sticks out of every hiding place.'],
    ['🎈','Befreit den Rathausschlüssel aus einem schwebenden Ballon. Der Ballon ist ein Geburtstagsgeschenk und muss heil bleiben.','Belediyenin anahtarı havadaki balonda kaldı. Balon bir doğum günü hediyesi, patlamaması lazım.','Recover the town hall key from a floating balloon. It’s a birthday present, so keep the balloon intact.'],
    ['🍜','Liefert eine dampfende Nudelsuppe zum Gipfel. Auf der Treppe tanzen die Stufen durcheinander.','Dumanı üstünde erişte çorbasını zirveye götürün. Merdivenin basamakları durmadan yer değiştiriyor.','Deliver steaming noodle soup to the summit. The steps keep dancing out of order.'],
    ['🎨','Das neue Wandbild ist vor dem Regen fertig geworden. Rettet die noch nassen Farben vor dem ersten Schauer.','Duvar resmi yeni bitti. İlk sağanak gelmeden ıslak boyaları koruyun.','The mural is finished, but its paint is still wet. Protect it before the first shower.'],
    ['🐋','Eine Wolke in Walform vermisst ihren Schwarm. Zeigt ihr den Weg über die Berge.','Balina biçimindeki bir bulut sürüsünü kaybetmiş. Ona dağları aşan yolu gösterin.','A whale-shaped cloud lost its pod. Show it the way over the mountains.'],
    ['🎟️','Beim Freiluftkino sind alle Eintrittskarten davongeweht. Findet die richtigen Plätze für die wartenden Gäste.','Açık hava sinemasında rüzgâr biletleri uçurdu. Bekleyen konukların yerlerini bulmasını sağlayın.','Every ticket blew away at the outdoor cinema. Help the waiting guests find their seats.'],
    ['☔','Ein Regenschirm hat Höhenangst. Begleitet ihn vom obersten Ast zurück zu seinem Kind.','Bir şemsiye yüksekten korkuyor. Onu ağacın en üst dalından aşağı indirip çocuğa götürün.','An umbrella is afraid of heights. Help it down from the tallest branch and back to its child.'],
    ['🚆','Im Nachtzug ist der Schlafwagen hellwach. Findet ein Schlaflied, das nur der Waggon hören kann.','Gece treninin yataklı vagonu uyuyamıyor. Sadece vagonun duyacağı bir ninni bulun.','The night train’s sleeper carriage is wide awake. Find a lullaby only the carriage can hear.'],
    ['🛶','Die Dorfregatta startet gleich. Euer Boot ist ein Sieb. Bringt es mit trockener Mannschaft ins Ziel.','Köyün tekne yarışı başlıyor. Sizin tekneniz bir süzgeç. Ekibi ıslatmadan bitişe ulaştırın.','The village boat race is starting. Your boat is a colander. Reach the finish with a dry crew.'],
    ['🕯️','Ein Geburtstagsgeist kann keine Kerzen auspusten. Organisiert trotzdem seinen großen Wunschmoment.','Doğum günü olan bir hayalet mumları üfleyemiyor. Yine de dilek tutacağı o güzel anı hazırlayın.','A birthday ghost can’t blow out candles. Give it a proper birthday wish all the same.'],
    ['🎭','Beim Schattentheater sind die Schatten vor Aufregung davongerannt. Holt sie bis zum Vorhang zurück.','Gölge oyununda gölgeler heyecandan kaçmış. Perde açılmadan onları geri getirin.','The shadows ran away with stage fright. Bring them back before the curtain rises.'],
    ['🍋','Die Limonadenquelle sprudelt plötzlich rückwärts. Füllt die Becher, bevor das Picknick beginnt.','Limonata pınarı birden tersine akmaya başladı. Piknik başlamadan bardakları doldurun.','The lemonade fountain started flowing backwards. Fill the cups before the picnic begins.'],
    ['🛷','Für das Schlittenrennen an der Küste fehlt der Schnee. Baut eine Bahn, die am Strand funktioniert.','Sahildeki kızak yarışına kar yağmadı. Kumda çalışan bir pist kurun.','There’s no snow for the seaside sled race. Build a track that works on the beach.'],
    ['🔔','Die Turmglocke hat Schluckauf. Sorgt dafür, dass sie um zwölf genau zwölfmal läutet.','Çan kulesini hıçkırık tuttu. Saat on ikide çanın tam on iki kez çalmasını sağlayın.','The clock tower has hiccups. Make its bell ring exactly twelve times at noon.'],
    ['🧳','Im Bahnhof stehen zwölf gleiche Koffer. Findet den Koffer der Zauberin, ohne einen einzigen zu öffnen.','İstasyonda tıpatıp aynı on iki bavul var. Hiçbirini açmadan büyücünün bavulunu bulun.','Twelve identical cases stand at the station. Find the magician’s case without opening any of them.'],
    ['🐧','Der Pinguinchor möchte im Sommer proben. Macht den heißen Marktplatz zur Bühne.','Penguen korosu yazın prova yapmak istiyor. Sıcak pazar meydanını onlara sahne yapın.','The penguin choir wants to rehearse in summer. Turn the hot market square into its stage.'],
    ['🧶','Omas Wollknäuel hat sich durch den ganzen Park gerollt. Wickelt es auf, bevor der Strickkurs anfängt.','Ninenin yumağı bütün parkı dolaşıp açılmış. Örgü dersi başlamadan ipi yeniden sarın.','Grandma’s yarn rolled right across the park. Wind it up before knitting class.'],
    ['🖼️','Die Figuren im Museum sind aus ihren Gemälden gestiegen. Bringt sie vor der Öffnung zurück in ihre Rahmen.','Müzedeki figürler tablolardan çıkmış. Müze açılmadan hepsini çerçevelerine döndürün.','The museum’s painted characters stepped out for a stretch. Get them back into their frames before opening.'],
    ['📮','Eine Postkarte trägt nur die Adresse „bei dem Baum, der lacht“. Findet den richtigen Briefkasten.','Kartpostalda yalnızca “gülen ağacın yanında” yazıyor. Doğru posta kutusunu bulun.','A postcard is addressed only to “the tree that laughs”. Find the right letterbox.'],
    ['🛸','Die fliegende Untertasse will im Hof landen. Auf ihrem Landeplatz steht das Familienfrühstück.','Uçan daire avluya inmek istiyor ama tam orada aile kahvaltısı var. İkisine de yer açın.','A flying saucer needs to land in the courtyard. A family breakfast is spread across its landing spot. Make room for both.'],
    ['🍃','Die Herbstblätter wollen ein Gruppenfoto. Haltet alle in der Luft, bis die Kamera klickt.','Sonbahar yaprakları toplu fotoğraf istiyor. Fotoğraf çekilene kadar hepsini havada tutun.','The autumn leaves want a group photo. Keep every leaf in the air until the shutter clicks.'],
    ['🎡','Das Riesenrad dreht sich nur noch bei Applaus. Bringt die letzte Gondel sanft bis zum Ausstieg.','Dönme dolap artık yalnızca alkış duyunca dönüyor. Son kabini yavaşça çıkışa getirin.','The Ferris wheel only turns when it hears applause. Guide the last cabin gently to the exit.'],
    ['🥁','Eine Trommel hat ihren Takt verloren. Findet ihn zwischen den Geräuschen des Wochenmarkts.','Bir davul ritmini kaybetti. Onu pazar yerinin sesleri arasında bulun.','A drum lost its rhythm. Find it among the sounds of the farmers’ market.'],
    ['🦋','Im Gewächshaus hat jeder Schmetterling eine andere Lieblingsblume. Richtet das fliegende Abendessen an.','Seradaki her kelebeğin sevdiği çiçek farklı. Onlara havada bir akşam sofrası hazırlayın.','Every butterfly in the greenhouse loves a different flower. Serve them a flying dinner.'],
    ['🦉','Die Nachteule möchte den Sonnenaufgang sehen, schläft aber bei Tageslicht sofort ein. Bringt ihr den Morgen.','Gece baykuşu güneşin doğuşunu görmek istiyor ama aydınlıkta hemen uyuyor. Sabahı ona getirin.','A night owl wants to see sunrise but falls asleep in daylight. Bring the morning to the owl.'],
    ['🍪','Ein Keks in der Bäckerei erzählt Witze so lustig, dass niemand mehr backen kann. Rettet den Backtag.','Fırındaki bir kurabiye herkesi o kadar güldürüyor ki kimse çalışamıyor. Ekmekleri zamanında yetiştirin.','A biscuit in the bakery tells jokes so funny that nobody can bake. Get the bread ready on time.'],
    ['🛎️','In einem winzigen Hotel schlafen Riesen und Mäuse. Weckt nur die Gäste, die den Frühzug nehmen.','Ufacık otelde devler ve fareler uyuyor. Yalnızca sabah trenine binecek konukları uyandırın.','Giants and mice share a tiny hotel. Wake only the guests catching the early train.'],
    ['🎠','Die Karussellpferde machen einen freien Nachmittag. Findet einen Ersatz, auf dem alle Kinder reiten können.','Atlıkarıncanın atları öğleden sonra izne çıktı. Bütün çocukların binebileceği bir çözüm bulun.','The carousel horses have the afternoon off. Find something every child can ride.'],
    ['🧩','Ein Puzzleteil möchte das Bild auf seiner Rückseite sehen. Zeigt es ihm, ohne das Puzzle zu zerlegen.','Bir yapboz parçası arkasındaki resmi görmek istiyor. Yapbozu bozmadan ona resmi gösterin.','A puzzle piece wants to see the picture on its back. Show it without taking the puzzle apart.'],
    ['🍧','Beim Eisfest braucht ihr eine Kugel, die auf dem Weg über die warme Brücke nicht schmilzt.','Dondurma şenliğinde sıcak köprüden erimeden geçecek bir top dondurma gerekiyor.','The ice cream festival needs one scoop to survive the warm bridge without melting.'],
    ['🌈','Eine Farbe fehlt im Regenbogen. Findet heraus, wo sie heute Urlaub macht, und holt sie bis zum Schauer zurück.','Gökkuşağından bir renk eksik. Nerede tatile çıktığını bulup yağmurdan önce onu geri getirin.','One colour is missing from the rainbow. Find its holiday spot and bring it back before the shower.']
  ];

  const talents = {
    blob: [['Passt durch jeden Spalt.','Her aralıktan geçer.','Fits through any gap.'],['Klebt an allem Gestreiften.','Çizgili eşyalara yapışır.','Sticks to anything striped.']],
    fluffhorn: [['Das Horn macht Dinge federleicht.','Boynuzu nesneleri tüy gibi hafifletir.','Its horn makes objects weightless.'],['Muss beim Zaubern laut singen.','Büyü yaparken yüksek sesle şarkı söyler.','Has to sing loudly to use magic.']],
    jazzbat: [['Findet sich im Dunkeln mit Tönen zurecht.','Seslerle karanlıkta yolunu bulur.','Navigates in darkness using sound.'],['Fliegt bei Applaus eine Ehrenrunde.','Alkış duyunca bir selam turu atar.','Flies a lap whenever anyone claps.']],
    sprout: [['Lässt blitzschnell Ranken wachsen.','Sarmaşıkları bir anda büyütür.','Grows vines in an instant.'],['Die Ranken folgen immer dem hellsten Licht.','Sarmaşıkları hep en parlak ışığa yönelir.','The vines always follow the brightest light.']],
    cyclops: [['Erkennt winzige Details aus großer Entfernung.','Ufacık ayrıntıları uzaktan seçer.','Spots tiny details from far away.'],['Übersieht alles direkt vor den Füßen.','Ayağının dibindekini gözden kaçırır.','Misses whatever is right under its feet.']],
    cloudyeti: [['Formt stabile Stufen aus Wolken.','Bulutlardan sağlam basamaklar yapar.','Builds sturdy steps out of clouds.'],['Die Stufen kitzeln nackte Füße.','Basamaklar çıplak ayakları gıdıklar.','The steps tickle bare feet.']],
    brummfels: [['Steht auch bei Sturm bombenfest.','Fırtınada bile yerinden oynamaz.','Stands firm in any storm.'],['Braucht für jede Drehung einen Countdown.','Her dönüş için geri sayım ister.','Needs a countdown before every turn.']],
    schmollmolch: [['Verwandelt Pfützen in Rutschbahnen.','Su birikintilerini kaydırağa çevirir.','Turns puddles into slides.'],['Rutscht selbst immer als Erstes los.','Kaydıraktan hep önce kendi kayar.','Always takes the first slide itself.']],
    grummelwolke: [['Lässt es punktgenau regnen.','Tam istediği noktaya yağmur yağdırır.','Makes rain fall on one exact spot.'],['Kichert es, schneit es stattdessen.','Kıkırdayınca yağmur yerine kar yağar.','When it giggles, it snows instead.']],
    muffelmotte: [['Trägt lautlos kleine Lasten durch die Luft.','Küçük yükleri sessizce uçurarak taşır.','Carries small loads silently through the air.'],['Fliegt bei Lampen gerne Umwege.','Lamba görünce yolunu uzatır.','Takes detours to visit lamps.']],
    stachelstunk: [['Trägt auf den Stacheln viele Dinge zugleich.','Dikenlerinde birçok eşyayı aynı anda taşır.','Carries lots of things on its spines.'],['Beim Niesen fliegt alles herunter.','Hapşırınca her şey savrulur.','Sneezing sends everything flying.']],
    miesmuschel: [['Schließt zerbrechliche Dinge sicher ein.','Kırılacak şeyleri kabuğunda güvenle saklar.','Protects fragile things inside its shell.'],['Öffnet sich nur bei einem guten Witz.','Ancak güzel bir fıkra duyunca açılır.','Only opens after hearing a good joke.']]
  };

  const monsterIds = Object.keys(talents);
  const phases = ['brief','role-cover','role','pitch','paused','voter-cover','ballot','jury-done','duo-check','result','final'];
  let state = null;
  let timer = null;
  let deadline = 0;
  let voteChoice = null;

  function nameOf(i) {
    const raw = state.names[i];
    const sameName = state.names.some((name, j) => i !== j && keyOf(name) === keyOf(raw));
    return esc(raw) + (sameName ? ' · ' + (i + 1) : '');
  }
  const current = () => state.plan[state.cursor];
  const duo = () => state.names.length === 2;
  const pitchPlayer = () => current().pair[state.speaker];
  const jurors = () => state.names.map((_, i) => i).filter(i => !current().pair.includes(i));
  const stageName = () => T('Monster-Casting','Canavar Seçmeleri','Monster Casting');
  const roundText = () => T('Runde', 'Tur', 'Round','Ronda','Manche') + ' ' + current().round + '/' + state.rounds;
  const active = () => state && (page === 'casting' || page === 'casting-final');
  const currentRemaining = () => deadline ? Math.max(0, deadline - performance.now()) : state.remaining;
  const playerBadge = i => '<span class="cast-player">' + av(i) + '<strong>' + nameOf(i) + '</strong></span>';
  function monster(id) { return window.KopfCharacters.monsterInfo(id); }
  function portrait(id, small = false) {
    return '<span class="cast-portrait' + (small ? ' small' : '') + '">' + monster(id).html + '</span>';
  }
  function missionCard() {
    const [icon, de, tr, en] = missions[current().mission];
    return '<div class="cast-mission"><span aria-hidden="true">' + icon + '</span><p>' + T(de, tr, en) + '</p></div>';
  }
  function btn(action, label, secondary = false, extra = '') {
    return '<button type="button" class="btn full' + (secondary ? ' secondary' : '') + '" data-cast="' + action + '" ' + extra + '>' + label + '</button>';
  }
  function drawPlan(names, rounds) {
    let deck = shuffled(missions.map((_, i) => i));
    const seated = shuffled(names.map((_, i) => i));
    const plan = [];
    function add(pair, round) {
      if (!deck.length) {
        deck = shuffled(missions.map((_, i) => i));
        if (deck[deck.length-1] === plan[plan.length-1]?.mission) {
          [deck[0],deck[deck.length-1]] = [deck[deck.length-1],deck[0]];
        }
      }
      plan.push({pair, round, mission:deck.pop()});
    }
    const n = seated.length;
    for (let r = 0; r < rounds; r++) {
      if (n === 2) {
        add(r % 2 ? [seated[1],seated[0]] : seated.slice(), r + 1);
      } else if (n % 2) {
        // A directed cycle gives each person one opening and one closing pitch.
        const step = 1 + r % ((n - 1) / 2);
        for (let i = 0; i < n; i++) add([seated[(i+r)%n], seated[(i+r+step)%n]], r + 1);
      } else {
        // Circle pairing rotates opponents while giving everyone one pitch per round.
        for (let i = 0; i < n / 2; i++) {
          const pair = [seated[i], seated[n - 1 - i]];
          add((r+i)%2 ? pair.reverse() : pair, r + 1);
        }
        seated.splice(1, 0, seated.pop());
      }
    }
    return plan;
  }
  function costumes(pair) {
    const roles = pair.map(i => {
      const p = window.KopfCharacters.get(i);
      return p.kind === 'monster' && monsterIds.includes(p.monster) ? p.monster : null;
    });
    const spare = shuffled(monsterIds.filter(id => !roles.includes(id)));
    return roles.map(id => id || spare.pop());
  }
  function resetMission() {
    state.roles = costumes(current().pair);
    state.speaker = 0;
    state.remaining = pitchTime;
    state.voter = 0;
    state.votes = [0,0];
    state.criteria = [false,false,false];
    state.phase = 'brief';
    voteChoice = null;
  }
  function stopTimer() {
    clearInterval(timer);
    timer = null;
    deadline = 0;
  }
  function stop() {
    stopTimer();
    voteChoice = null;
    state = null;
  }
  function start(rawNames, settings = {}) {
    if (!Array.isArray(rawNames) || rawNames.length < 2 || rawNames.length > 12) return false;
    const names = rawNames.map((name,i) => String(name || '').trim().slice(0,30) || playerName(i));
    const rounds = Number.isInteger(settings.rounds) ? Math.min(5,Math.max(1,settings.rounds)) : 1;
    stop();
    close(); stopClock(); sleep(); unlockAudio();
    game = null;
    state = {version:1,names,rounds,plan:drawPlan(names,rounds),cursor:0,scores:names.map(()=>0),shared:0};
    resetMission();
    render();
    return true;
  }
  function rules(isDuo) {
    if (isDuo) return [
      T('Nehmt je eine Monsterrolle. Lest abwechselnd eure Stärke und eure Macke.', 'Her oyuncu bir canavar rolü alır. Sırayla gücünüzü ve tuhaf huyunuzu okuyun.', 'Take a monster role each. Take turns reading your power and quirk.'),
      T('Die erste Person beginnt den Rettungsplan. Die zweite führt ihn zu Ende. Jede hat 20 Sekunden.', 'İlk oyuncu planı başlatır, diğeri tamamlar. İkinizin de 20 saniyesi var.', 'The first player starts a plan. The second finishes it. You each have 20 seconds.'),
      T('Bewertet gemeinsam, ob ihr die Mission gelöst, beide Stärken eingesetzt und beide Macken berücksichtigt habt. Jedes Häkchen gibt euch einen gemeinsamen Punkt.', 'Görevi tamamladınız mı? İki gücü de kullandınız mı? İki tuhaf huyu da hesaba kattınız mı? Her işaret için birlikte bir puan kazanırsınız.', 'Rate your plan together. Did it solve the mission, use both powers and deal with both quirks? Each tick earns a shared point.')
    ];
    return [
      T('Zwei Monster bewerben sich für dieselbe Mission. Beide haben je 20 Sekunden, um mit ihrer Stärke und trotz ihrer Macke einen Plan vorzuschlagen.', 'İki canavar aynı göreve aday. Her biri gücünü kullanıp tuhaf huyuna bir çözüm bulan planını 20 saniyede anlatır.', 'Two monsters audition for the same mission. Each has 20 seconds to pitch a plan that uses its power and works around its quirk.'),
      T('Alle übrigen hören als Jury zu und stimmen danach einzeln und geheim für einen Plan ab. Am Ende seht ihr nur die Gesamtstimmen.', 'Diğer herkes jüri olur. İki planı dinleyip telefondan sırayla gizli oy verir. Sonuçta yalnızca oy toplamları görünür.', 'Everyone else is on the jury. Listen to both plans, then privately vote for one. Only the totals are shown.'),
      T('Für einen Sieg gibt es zwei Punkte, bei Gleichstand je einen. Alle kommen pro Runde gleich oft auf die Bühne.', 'Kazanan iki puan alır. Beraberlikte adaylar birer puan alır. Herkes her turda eşit sayıda sahneye çıkar.', 'A win earns two points, a tie earns one each. Everyone gets the same number of pitches per round.')
    ];
  }
  function help() {
    const items = rules((state ? state.names.length : cfg.players) === 2);
    dialog(stageName(), '<ol class="cast-rules">' + items.map(t=>'<li>'+t+'</li>').join('') + '</ol>',
      button('close',T('Alles klar','Anladım','Got it'),'btn full'));
  }

  function panel(title, body, options = {}) {
    const label = T('Partie verlassen','Oyundan çık','Leave game');
    const header = '<header class="cast-bar"><span>' + stageName() + ' · ' + roundText() + '</span>' +
      '<button data-cast="ask-leave" class="round close" aria-label="'+label+'">'+ic('x')+'</button></header>';
    show('<main class="stage cast-stage" data-cast-phase="' + state.phase + '"><section class="panel cast-panel">' + header +
      '<h1 tabindex="-1">'+title+'</h1>'+body+'</section></main>', options.final ? 'casting-final' : 'casting');
    app.querySelector('h1')?.focus({preventScroll:true});
  }
  function brief() {
    const pair = current().pair;
    const title = T('Eure Mission','Göreviniz','Your mission');
    const who = pair.map(playerBadge).join('<span class="cast-join" aria-hidden="true">'+(duo()?'＋':'·')+'</span>');
    const hint = duo() ?
      T('Erfindet zusammen einen Plan. Eine Person beginnt, die andere führt ihn zu Ende. Ihr habt je 20 Sekunden.', 'Birlikte bir plan kurun. Biri başlatır, diğeri tamamlar. İkinizin de 20 saniyesi var.', 'Build one plan together. One of you starts it, the other finishes. You each have 20 seconds.') :
      T('Diese beiden stellen je 20 Sekunden lang ihren Plan vor. Alle anderen sind die Jury.', 'Bu iki oyuncu planlarını anlatır. Her birinin 20 saniyesi var. Diğer herkes jüri olur.', 'These two have 20 seconds each to pitch a plan. Everyone else is on the jury.');
    panel(title, missionCard()+'<div class="cast-duo">'+who+'</div><p>'+hint+'</p>'+
      btn('deal',T('Rollen verteilen','Rolleri dağıt','Deal roles'))+
      '<button class="textbtn" data-cast="help">'+T('Spielregeln','Nasıl oynanır?','Game rules')+'</button>');
  }
  function roleCover() {
    const i = pitchPlayer();
    const label = T('Gib das Handy weiter','Telefonu ver','Pass the phone');
    panel(label, '<div class="cast-passto">'+playerBadge(i)+'</div><p>'+
      T('Nur du schaust auf die Rollenkarte. Öffne sie, wenn du das Handy hast.', 'Rol kartına yalnızca sen bak. Telefonu aldığında kartını aç.', 'Only you look at this role card. Open it when you have the phone.')+'</p>'+
      btn('open-role',T('Meine Rolle aufdecken','Rolümü göster','Reveal my role')));
  }
  function traitList(role) {
    const [power,quirk] = talents[role];
    return '<dl class="cast-traits"><div><dt>'+T('Stärke','Güç','Power')+'</dt><dd>'+T(...power)+'</dd></div><div><dt>'+
      T('Macke','Tuhaf huy','Quirk')+'</dt><dd>'+T(...quirk)+'</dd></div></dl>';
  }
  function actorText(i,id) {
    return '<div class="cast-actor">'+portrait(id,true)+'<span><small>'+nameOf(i)+'</small><strong>'+esc(monster(id).name)+'</strong></span></div>';
  }
  function role() {
    const id = state.roles[state.speaker];
    const cue = duo() ? (state.speaker ? T('Führe den Plan mit deinem Monster zu Ende.', 'Canavarınla planı tamamla.', 'Use your monster to finish the plan.') :
      T('Mach den Anfang für euren gemeinsamen Plan.', 'Ortak planınızın ilk bölümünü anlat.', 'Set up the first part of your shared plan.')) :
      T('Erfinde einen Plan für diese Mission und erzähle ihn der Jury.', 'Bu görev için bir plan bulup jüriye anlat.', 'Come up with a plan for the mission and pitch it to the jury.');
    panel(esc(monster(id).name), '<div class="cast-role">'+portrait(id)+traitList(id)+'</div>'+missionCard()+'<p>'+cue+'</p>'+
      btn('pitch',T('Meine 20 Sekunden starten','20 saniyemi başlat','Start my 20 seconds')));
  }
  function pitch() {
    const id = state.roles[state.speaker];
    const sec = Math.ceil(currentRemaining()/1000);
    panel(T('Bühne frei!','Sahne senin!','Take the stage!'),actorText(pitchPlayer(),id)+missionCard()+
      '<div class="cast-clock" role="timer"><b id="cast-seconds">'+sec+'</b><span>'+T('Sekunden','saniye','seconds')+'</span></div>'+
      btn('done',T('Mein Plan steht','Planımı bitirdim','Finish my pitch'))+btn('pause',T('Pause','Duraklat','Pause'),true));
  }
  function runTimer() {
    close();
    if (state.remaining <= 0) return endPitch();
    state.phase = 'pitch';
    deadline = performance.now() + state.remaining;
    pitch();
    timer = setInterval(() => {
      if (!state || state.phase !== 'pitch') return stopTimer();
      const left = currentRemaining();
      if (left <= 0) {tone([620,465]); return endPitch();}
      const clock = document.getElementById('cast-seconds');
      if(clock) clock.textContent = Math.ceil(left/1000);
    },100);
  }
  function pausePitch() {
    state.remaining = currentRemaining();
    stopTimer();
    if (state.remaining <= 0) return endPitch();
    state.phase = 'paused';
    render();
  }
  function paused() {
    panel(T('Pause','Ara','Paused'),'<div class="cast-passto">'+playerBadge(pitchPlayer())+'</div><p>'+
      T('Weiter geht es mit deinem Plan.', 'Planını anlatmaya devam edebilirsin.', 'Pick up where you left off.')+'</p>'+
      btn('resume',T('Weiter · ','Devam et · ','Resume · ')+Math.ceil(state.remaining/1000)+' s'));
  }
  function endPitch() {
    stopTimer();
    if (state.speaker === 0) {
      state.speaker = 1; state.remaining = pitchTime; state.phase = 'role-cover';
    } else state.phase = duo() ? 'duo-check' : 'voter-cover';
    render();
  }
  function checkLabels() {
    return [
      T('Wir haben die Mission gelöst.','Görevi tamamladık.','We solved the mission.'),
      T('Beide Stärken kamen zum Einsatz.','İki gücü de kullandık.','We used both powers.'),
      T('Wir haben beide Macken berücksichtigt.','İki tuhaf huyu da hesaba kattık.','We worked around both quirks.')
    ];
  }
  function duoCheck() {
    const checklist = checkLabels().map((label,i)=>'<label class="cast-check"><input type="checkbox" data-cast="criterion" data-i="'+i+'" '+
      (state.criteria[i]?'checked':'')+'><span>'+label+'</span></label>').join('');
    panel(T('Wie lief euer Plan?','Planınız nasıl gitti?','How did your plan go?'),missionCard()+
      '<p>'+T('Setzt gemeinsam eure Häkchen. Für jedes bekommt ihr einen Punkt.', 'Kutuları birlikte işaretleyin. Her işaret bir puan.', 'Tick the boxes together. Each one earns a shared point.')+'</p>'+
      '<div class="cast-checklist">'+checklist+'</div>'+btn('score',T('Plan werten','Puanları kaydet','Score our plan')));
  }
  function voterCover() {
    panel(T('Geheime Jurystimme','Gizli jüri oyu','Secret jury vote'),'<div class="cast-passto">'+playerBadge(jurors()[state.voter])+'</div><p>'+
      T('Gib dieser Person das Handy. Nur sie sieht ihren Stimmzettel.', 'Telefonu bu kişiye verin. Oy pusulasını yalnızca o görsün.', 'Hand the phone to this person. Only they should see their ballot.')+'</p>'+
      btn('open-vote',T('Meinen Stimmzettel öffnen','Oy pusulamı aç','Open my ballot')));
  }
  function ballot() {
    const options = current().pair.map((player,i)=>{
      const id = state.roles[i];
      return '<button type="button" data-cast="vote" data-i="'+i+'" class="cast-ballot-option" aria-pressed="'+(voteChoice===i)+'">'+
        actorText(player,id)+'</button>';
    }).join('');
    panel(T('Welcher Plan gewinnt?','Hangi plan kazansın?','Which plan wins?'),'<div class="cast-ballot">'+options+'</div>'+
      btn('confirm',T('Stimme abgeben','Oyumu ver','Cast vote'),false,voteChoice===null?'disabled':''));
  }
  function submitVote() {
    if (![0,1].includes(voteChoice)) return;
    state.votes[voteChoice]++;
    state.voter++;
    voteChoice = null;
    state.phase = state.voter === jurors().length ? 'jury-done' : 'voter-cover';
    render();
  }
  function juryDone() {
    panel(T('Die Jury hat gewählt','Jüri kararını verdi','The jury has voted'),'<p>'+
      T('Legt das Handy für alle sichtbar hin und öffnet das Ergebnis.', 'Telefonu herkesin görebileceği bir yere koyup sonucu açın.', 'Put the phone where everyone can see it before opening the result.')+'</p>'+
      btn('reveal-result',T('Ergebnis zeigen','Sonucu göster','Show result')));
  }
  function winner() {
    return state.votes[0] === state.votes[1] ? -1 : Number(state.votes[1] > state.votes[0]);
  }
  function applyScore() {
    if (duo()) state.shared += state.criteria.filter(Boolean).length;
    else {
      const chosen = winner();
      current().pair.forEach((player,i)=>{state.scores[player]+=chosen===-1?1:(chosen===i?2:0);});
    }
    state.phase = 'result';
    render();
  }
  function result() {
    let title,body;
    if (duo()) {
      title = T('Euer Teamergebnis','Takım puanınız','Your team score');
      body = '<div class="cast-earned">+'+state.criteria.filter(Boolean).length+' / 3</div>'+missionCard();
    } else {
      const chosen = winner();
      title = chosen < 0 ? T('Geteilter Sieg!','Berabere!','A shared win!') :
        T('Die Rolle geht an','Rolün sahibi','The role goes to')+' '+nameOf(current().pair[chosen])+'!';
      const rows = current().pair.map((player,i)=>'<div class="cast-tally">'+actorText(player,state.roles[i])+
        '<span>'+state.votes[i]+' '+T(state.votes[i]===1?'Stimme':'Stimmen','oy',state.votes[i]===1?'vote':'votes')+'</span>'+
        '<b>+'+(chosen<0?1:chosen===i?2:0)+'</b></div>').join('');
      body='<div class="cast-totals">'+rows+'</div>';
    }
    const label = state.cursor === state.plan.length-1 ? T('Zum Endstand','Final puanları','See final scores') : T('Nächste Mission','Sonraki görev','Next mission');
    panel(title,body+btn('next',label));
  }
  function final() {
    const title = duo() ? T('Euer Casting ist geschafft!','Seçmeleri tamamladınız!','Your casting is complete!') : T('Endstand','Final puanları','Final scores');
    const rows = state.names.map((_,i)=>i).sort((a,b)=>state.scores[b]-state.scores[a]).map((i,index,all)=>{
      const rank = all.findIndex(j=>state.scores[j]===state.scores[i])+1;
      return '<div class="cast-standing"><strong>'+rank+'.</strong>'+playerBadge(i)+'<b>'+points(state.scores[i])+'</b></div>';
    }).join('');
    const body = duo() ? '<div class="cast-earned">'+state.shared+' / '+(state.rounds*3)+'</div><p>'+
      T('gemeinsame Punkte','ortak puan','shared points')+'</p>' : '<div class="cast-standings">'+rows+'</div>';
    panel(title,body+btn('replay',T('Noch ein Casting','Tekrar oyna','Cast again'))+
      '<button type="button" class="textbtn" data-cast="home">'+T('Zur Spielauswahl','Oyun seçimine dön','Back to games')+'</button>',{final:true});
  }
  function render() {
    const views = {brief,'role-cover':roleCover,role,pitch,paused,'voter-cover':voterCover,ballot,'duo-check':duoCheck,'jury-done':juryDone,result,final};
    views[state.phase]();
    if (state.phase === 'final') window.KopfSession?.clear();
  }
  function cover() {
    if (!active()) return;
    if (state.phase === 'pitch') return pausePitch();
    if (state.phase === 'role') state.phase = 'role-cover';
    else if (state.phase === 'ballot') {voteChoice=null;state.phase='voter-cover';}
    else return;
    render();
  }
  function askLeave() {
    cover();
    dialog(T('Casting verlassen?','Seçmelerden çıkılsın mı?','Leave this casting?'),
      '<p>'+T('Damit beendet ihr diese Partie.', 'Bu oyun sona erecek.', 'This will end the current game.')+'</p>',
      '<div class="stack">'+button('close',T('Weiterspielen','Oyunda kal','Keep playing'),'btn full')+
      btn('home',T('Casting verlassen','Oyundan çık','Leave casting'),true)+'</div>');
  }
  function snapshot() {
    if (!state || state.phase === 'final') return null;
    const saved = JSON.parse(JSON.stringify(state));
    saved.remaining = currentRemaining();
    if (saved.phase === 'pitch') saved.phase = 'paused';
    if (saved.phase === 'role') saved.phase = 'role-cover';
    if (saved.phase === 'ballot') saved.phase = 'voter-cover';
    return saved;
  }
  function restore(saved) {
    if (!saved || saved.version!==1 || !Array.isArray(saved.names) || saved.names.length<2 || saved.names.length>12) return false;
    const n = saved.names.length;
    const within = (value,min,max)=>Number.isInteger(value) && value>=min && value<=max;
    if (!saved.names.every(name=>typeof name==='string' && name.trim() && name.length<=30) ||
      !within(saved.rounds,1,5) || !phases.includes(saved.phase) || saved.phase==='final' ||
      !Array.isArray(saved.plan) || saved.plan.length !== saved.rounds*(n%2?n:n/2) ||
      !within(saved.cursor,0,saved.plan.length-1) || !saved.plan.every(item=>item&&within(item.round,1,saved.rounds)&&
        within(item.mission,0,missions.length-1)&&Array.isArray(item.pair)&&item.pair.length===2&&
        item.pair[0]!==item.pair[1]&&item.pair.every(i=>within(i,0,n-1))))return false;
    if (!Array.isArray(saved.roles) || saved.roles.length!==2 || saved.roles.some(id=>!monsterIds.includes(id)) ||
      !Array.isArray(saved.scores) || saved.scores.length!==n || !saved.scores.every(x=>within(x,0,20)) ||
      !within(saved.speaker,0,1) || !within(saved.voter,0,n-2) || !within(saved.shared,0,saved.rounds*3) ||
      !Array.isArray(saved.criteria) || saved.criteria.length!==3 || saved.criteria.some(x=>typeof x!=='boolean') ||
      !Number.isFinite(saved.remaining) || saved.remaining<0 || saved.remaining>pitchTime ||
      !Array.isArray(saved.votes) || saved.votes.length!==2 || saved.votes.some(x=>!within(x,0,n-2)) ||
      saved.votes[0]+saved.votes[1]!==saved.voter) return false;
    if (['voter-cover','ballot','jury-done'].includes(saved.phase) && n===2 ||
      saved.phase==='duo-check' && n!==2 ||
      ['voter-cover','ballot'].includes(saved.phase) && saved.voter>=n-2 ||
      saved.phase==='jury-done' && saved.voter!==n-2) return false;
    stop();
    state=JSON.parse(JSON.stringify(saved));
    if (state.phase==='pitch') state.phase='paused';
    if (state.phase==='role') state.phase='role-cover';
    if (state.phase==='ballot') state.phase='voter-cover';
    close(); stopClock(); sleep(); game=null;
    render();
    return true;
  }
  document.addEventListener('change', event=>{
    const box=event.target.closest('input[data-cast="criterion"]');
    if (!box || !active() || state.phase!=='duo-check')return;
    const i=Number(box.dataset.i);
    if (Number.isInteger(i) && i>=0 && i<3) state.criteria[i]=box.checked;
    window.KopfSession?.checkpoint();
  });
  document.addEventListener('click', event=>{
    const control=event.target.closest('button[data-cast]');
    if (!control || control.disabled || !active()) return;
    const act=control.dataset.cast;
    if (act==='home' && (modal.open || state.phase==='final')) {
      stop(); close(); window.KopfSession?.clear(); home(); return;
    }
    if (modal.open) return;
    if (act==='ask-leave')return askLeave();
    if (act==='help')return help();
    const phase=state.phase;
    if (phase==='brief' && act==='deal') state.phase='role-cover';
    else if (phase==='role-cover' && act==='open-role') state.phase='role';
    else if (phase==='role' && act==='pitch' || phase==='paused' && act==='resume') return runTimer();
    else if (phase==='pitch' && act==='done')return endPitch();
    else if (phase==='pitch' && act==='pause')return pausePitch();
    else if (phase==='voter-cover' && act==='open-vote')state.phase='ballot';
    else if (phase==='ballot' && act==='vote'){
      const i=Number(control.dataset.i);
      if (i!==0 && i!==1)return;
      voteChoice=i;
      for(const option of app.querySelectorAll('[data-cast="vote"]')) option.setAttribute('aria-pressed',String(option===control));
      app.querySelector('[data-cast="confirm"]').disabled=false; return;
    }else if (phase==='ballot' && act==='confirm')return submitVote();
    else if(phase==='jury-done' && act==='reveal-result' || phase==='duo-check' && act==='score')return applyScore();
    else if(phase==='result' && act==='next'){
      if(state.cursor+1===state.plan.length)state.phase='final';
      else {state.cursor++; resetMission();}
    }else if(phase==='final' && act==='replay')return start(state.names,{rounds:state.rounds});
    else return;
    render();
  });
  document.addEventListener('keydown',event=>{
    if(active() && !modal.open && !event.repeat && state.phase==='pitch' && event.key==='Escape'){
      event.preventDefault();pausePitch();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cover();});
  window.addEventListener('pagehide',cover);
  return {start,stop,help,snapshot,restore,missionCount:missions.length};
})();
