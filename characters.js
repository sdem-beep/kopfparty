'use strict';

/* Original, locally rendered Kopfparty characters. No image service or account required. */
window.KopfCharacters = (() => {
  const STORE = 'kopfparty.characters.v1';
  // The chooser runs from darkest to lightest. The hex values are the same material
  // colours passed to the portrait renderer and retained in saved characters.
  const skinTones = [
    ['#452b24','Sehr dunkles Braun','Çok koyu kahverengi','Very deep brown'],
    ['#603a2b','Dunkles Braun','Koyu kahverengi','Deep brown'],
    ['#79452e','Dunkles Rotbraun','Koyu kızıl kahve','Deep reddish brown'],
    ['#925739','Warmes Braun','Sıcak kahverengi','Warm brown'],
    ['#af704c','Mittleres Kupferbraun','Orta bakır kahvesi','Medium copper brown'],
    ['#c68c61','Goldbraun','Altın kahverengi','Golden brown'],
    ['#dca578','Helles Goldbraun','Açık altın kahverengi','Light golden brown'],
    ['#e7b891','Warmes Beige','Sıcak bej','Warm beige'],
    ['#f4d0b1','Helles Beige','Açık bej','Light beige'],
    ['#ffe2ce','Sehr helles Pfirsichbeige','Çok açık şeftali beji','Very light peach beige']
  ];
  const skins = skinTones.map(tone => tone[0]);
  // Keep the twelve original slot appearances independent of palette display order.
  const defaultSkins = skins.slice().reverse();
  const hairColors = ['#211c25', '#4b3029', '#75503b', '#a16b42', '#d19a57', '#f0d195', '#b95539', '#c8c0bb', '#f3ece2', '#7b54ab', '#bc6187', '#397a86'];
  const eyeColors = ['#52362d', '#302622', '#7b5839', '#71925d', '#698da5', '#787885', '#ad9361', '#487b77'];
  const accents = ['#8863da', '#4da79a', '#df819b', '#ecb454', '#6c9cce', '#c17fbd', '#cf7856', '#557c72', '#424c77', '#e6b7a3'];
  const backgrounds = ['#dacbf6', '#bce6dd', '#f5ccda', '#f7e3ab', '#c6def4', '#ead0eb', '#f0d2b7', '#cbdcc3'];
  const genders = [
    ['female', 'Weiblich', 'Kadın', 'Female'],
    ['male', 'Männlich', 'Erkek', 'Male'],
    ['diverse', 'Divers', 'Diğer / non-binary', 'Non-binary']
  ];
  const species = [
    ['cat', 'Katze', 'Kedi', 'Cat'], ['dog', 'Hund', 'Köpek', 'Dog'],
    ['fox', 'Fuchs', 'Tilki', 'Fox'], ['bear', 'Bär', 'Ayı', 'Bear'],
    ['panda', 'Panda', 'Panda', 'Panda'], ['rabbit', 'Hase', 'Tavşan', 'Rabbit'],
    ['owl', 'Eule', 'Baykuş', 'Owl'], ['lion', 'Löwe', 'Aslan', 'Lion'],
    ['tiger', 'Tiger', 'Kaplan', 'Tiger'], ['wolf', 'Wolf', 'Kurt', 'Wolf'],
    ['raccoon', 'Waschbär', 'Rakun', 'Raccoon'], ['koala', 'Koala', 'Koala', 'Koala']
  ];
  // Each group's six portraits follow the row-major order of its local atlas.
  const friends = [
    ['blob', 'Wackelblob', 'Jöle', 'Jellyblob'],
    ['fluffhorn', 'Flauschhorn', 'Pofuduk Boynuz', 'Fluffhorn'],
    ['jazzbat', 'Jazzflügel', 'Caz Kanat', 'Jazzwing'],
    ['sprout', 'Blattspross', 'Filiz', 'Sprout'],
    ['cyclops', 'Kullerauge', 'Tek Göz', 'Wink'],
    ['cloudyeti', 'Wolkenyeti', 'Bulut Yetisi', 'Cloud Yeti']
  ];
  const grumps = [
    ['brummfels', 'Brummfels', 'Somurtkan Kaya', 'Grumble Rock'],
    ['schmollmolch', 'Schmollmolch', 'Küskün Semender', 'Pouty Newt'],
    ['grummelwolke', 'Grummelwolke', 'Huysuz Bulut', 'Grumble Cloud'],
    ['muffelmotte', 'Muffelmotte', 'Somurtuk Güve', 'Moody Moth'],
    ['stachelstunk', 'Stachelstunk', 'Huysuz Diken', 'Prickle Grump'],
    ['miesmuschel', 'Miesmuschel', 'Küskün Midye', 'Crabby Clam']
  ];
  const monsterPacks = [
    {id:'friends', title:['Lustige Monster', 'Neşeli canavarlar', 'Silly monsters'], members:friends},
    {id:'grumps', title:['Griesgrame', 'Huysuzlar', 'Grumps'], members:grumps}
  ];
  const monsters = monsterPacks.flatMap(pack => pack.members);
  const kinds = [
    ['human', 'Mensch', 'İnsan', 'Human'],
    ['animal', 'Tier', 'Hayvan', 'Animal'],
    ['monster', 'Monster', 'Canavar', 'Monster']
  ];
  const faces = [
    ['oval', 'Oval', 'Oval', 'Oval'], ['round', 'Rund', 'Yuvarlak', 'Round'],
    ['angular', 'Kantig', 'Köşeli', 'Angular'], ['heart', 'Herzförmig', 'Kalp', 'Heart'],
    ['wide', 'Breit', 'Geniş', 'Wide'], ['long', 'Länglich', 'Uzun', 'Long']
  ];
  const eyes = [
    ['almond', 'Mandelförmig', 'Badem', 'Almond'], ['round', 'Rund', 'Yuvarlak', 'Round'],
    ['soft', 'Weich', 'Yumuşak', 'Soft'], ['narrow', 'Schmal', 'İnce', 'Narrow'],
    ['upturned', 'Ansteigend', 'Yukarı eğimli', 'Upturned'], ['downturned', 'Abfallend', 'Aşağı eğimli', 'Downturned']
  ];
  const noses = [
    ['soft', 'Weich', 'Yumuşak', 'Soft'], ['round', 'Rund', 'Yuvarlak', 'Round'],
    ['straight', 'Gerade', 'Düz', 'Straight'], ['wide', 'Breit', 'Geniş', 'Wide'],
    ['button', 'Kurz', 'Kısa', 'Short'], ['defined', 'Markant', 'Belirgin', 'Defined']
  ];
  const mouths = [
    ['smile', 'Lächeln', 'Gülümseme', 'Smile'], ['soft', 'Weich', 'Yumuşak', 'Soft'],
    ['full', 'Voll', 'Dolgun', 'Full'], ['bow', 'Herzbogen', 'Kalp yayı', 'Cupid’s bow'],
    ['wide', 'Breit', 'Geniş', 'Wide'], ['small', 'Klein', 'Küçük', 'Small']
  ];
  const brows = [
    ['soft', 'Weich', 'Yumuşak', 'Soft'], ['straight', 'Gerade', 'Düz', 'Straight'],
    ['arched', 'Gebogen', 'Kavisli', 'Arched'], ['bold', 'Kräftig', 'Kalın', 'Bold'],
    ['angled', 'Kantig', 'Köşeli', 'Angled']
  ];
  const hair = [
    ['short', 'Kurz', 'Kısa', 'Short'], ['long', 'Lang', 'Uzun', 'Long'],
    ['wavy', 'Wellig', 'Dalgalı', 'Wavy'], ['curly', 'Lockig', 'Kıvırcık', 'Curly'],
    ['afro', 'Afro', 'Afro', 'Afro'], ['braids', 'Zöpfe', 'Örgü', 'Braids'],
    ['bun', 'Dutt', 'Topuz', 'Bun'], ['bald', 'Glatze', 'Saçsız', 'Bald'],
    ['buzzcut', 'Asker Tıraşı (3 mm)', 'Asker tıraşı (3 mm)', 'Buzz cut (3 mm)'],
    ['pixie', 'Pixie', 'Pixie', 'Pixie'], ['sidepart', 'Seitenscheitel', 'Yandan ayrık', 'Side part']
  ];
  // Keep the original slot appearances when a player has no saved hairstyle.
  const startingHair = ['short','long','wavy','curly','afro','braids','bun','bald','pixie','sidepart'];
  const glasses = [
    ['none', 'Ohne', 'Yok', 'None'], ['round', 'Rund', 'Yuvarlak', 'Round'],
    ['square', 'Eckig', 'Köşeli', 'Square'], ['cat', 'Geschwungen', 'Kavisli', 'Curved']
  ];
  const facialHair = [
    ['none', 'Ohne', 'Yok', 'None'], ['stubble', 'Stoppeln', 'Kirli sakal', 'Stubble'],
    ['moustache', 'Schnurrbart', 'Bıyık', 'Moustache'], ['beard', 'Vollbart', 'Tam sakal', 'Full beard']
  ];
  const enums = {gender:genders, species, monster:monsters, face:faces, eyes, nose:noses, mouth:mouths, brows, hair, glasses, facialHair};
  const palettes = {skin:skins, hairColor:hairColors, eyeColor:eyeColors, outfitColor:accents, headwearColor:accents, backdrop:backgrounds};
  let serial = 0;
  let active = null;
  let cached = null;

  const tr = (de, turkish, en) => typeof T === 'function' ? T(de, turkish, en) : de;
  const escape = value => typeof esc === 'function' ? esc(value) : String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label = row => tr(row[1], row[2], row[3]);
  const clampIndex = index => Number.isInteger(Number(index)) ? Math.max(0, Math.min(11, Number(index))) : 0;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const canWearHeadscarf = profile => profile.gender !== 'male';

  function defaults(index) {
    const i = clampIndex(index);
    return {
      kind:i % 3 === 2 ? 'animal' : 'human', species:species[i][0], gender:genders[i % 3][0],
      monster:friends[i % friends.length][0],
      skin:defaultSkins[(i * 3) % defaultSkins.length], face:faces[i % faces.length][0],
      eyes:eyes[i % eyes.length][0], nose:noses[(i + 2) % noses.length][0],
      mouth:mouths[i % mouths.length][0], brows:brows[i % brows.length][0],
      hair:startingHair[i % startingHair.length], hairColor:hairColors[(i * 2) % hairColors.length],
      eyeColor:eyeColors[i % eyeColors.length], outfitColor:accents[i % accents.length],
      backdrop:backgrounds[i % backgrounds.length], glasses:i === 4 ? 'round' : 'none',
      facialHair:'none', headwear:'none',
      headwearColor:accents[(i + 2) % accents.length], freckles:false
    };
  }

  function normalize(value, index) {
    const result = defaults(index);
    const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    if (kinds.some(row => row[0] === source.kind)) result.kind = source.kind;
    for (const [field, values] of Object.entries(enums)) {
      if (values.some(row => row[0] === source[field])) result[field] = source[field];
    }
    for (const [field, values] of Object.entries(palettes)) {
      if (values.includes(source[field])) result[field] = source[field];
    }
    result.headwear = canWearHeadscarf(result) && source.headwear === 'hijab' ? 'hijab' : 'none';
    result.freckles = source.freckles === true;
    return result;
  }

  function readAll() {
    if (cached) return cached;
    let raw = [];
    try { raw = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { /* Local memory still works. */ }
    cached = Array.from({length:12}, (_, i) => normalize(Array.isArray(raw) ? raw[i] : null, i));
    return cached;
  }

  function get(index) { return {...readAll()[clampIndex(index)]}; }

  // Returns whether the profile could also be stored beyond the current session.
  function set(index, profile) {
    const i = clampIndex(index);
    const all = readAll();
    all[i] = normalize(profile, i);
    try { localStorage.setItem(STORE, JSON.stringify(all)); return true; } catch { return false; }
  }

  function mix(a, b, amount) {
    const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const x = rgb(a), y = rgb(b);
    return '#' + x.map((n, i) => Math.round(n + (y[i] - n) * amount).toString(16).padStart(2, '0')).join('');
  }

  function eye(shape, x, y, color, id) {
    const outlines = {
      almond:'M-8 0 Q0-7 8 0 Q0 6-8 0Z', round:'M-7 0 A7 6 0 1 1 7 0 A7 6 0 1 1-7 0Z',
      soft:'M-8 0 C-5-5 5-5 8 0 C4 6-4 6-8 0Z', narrow:'M-8 0 Q0-4 8 0 Q0 4-8 0Z',
      upturned:'M-8 1 Q0-6 8-3 Q6 5-2 4Z', downturned:'M-8-2 Q0-5 8 1 Q1 5-6 3Z'
    };
    return `<g transform="translate(${x} ${y})"><clipPath id="${id}"><path d="${outlines[shape]}"/></clipPath><path d="${outlines[shape]}" fill="#fffaf4" stroke="#493438" stroke-opacity=".42" stroke-width=".7"/><g clip-path="url(#${id})"><circle cy=".4" r="3.8" fill="${color}"/><circle cy=".5" r="2" fill="#24232c"/><circle cx="-1.1" cy="-1.1" r="1.1" fill="white"/></g></g>`;
  }

  function human(p, uid) {
    const skin = `url(#${uid}-skin)`, hairFill = `url(#${uid}-hair)`;
    const cheek = mix(p.skin, '#df6f73', .25), shadow = mix(p.skin, '#663b36', .36);
    const headPaths = {
      oval:'M37 53C36 19 92 19 91 53L89 72Q85 92 64 97Q43 92 39 72Z',
      round:'M34 54C34 20 94 20 94 54L93 71Q89 95 64 96Q39 95 35 71Z',
      angular:'M37 51C36 21 92 21 91 51L91 76L79 92L64 97L49 92L37 76Z',
      heart:'M34 51C34 19 94 19 94 51Q94 76 64 98Q34 76 34 51Z',
      wide:'M32 54C33 25 95 25 96 54L93 76Q87 93 64 94Q41 93 35 76Z',
      long:'M40 49C40 20 88 20 88 49L87 77Q82 96 64 100Q46 96 41 77Z'
    };
    const faceBase = {
      female:{width:.94,height:.98,browY:51,browWidth:1.75},
      male:{width:1.10,height:1.055,browY:54,browWidth:2.9},
      diverse:{width:1,height:1,browY:52,browWidth:2}
    }[p.gender];
    let back = '', front = '';
    if (p.headwear !== 'hijab') {
      if (['long','wavy','braids','curly'].includes(p.hair)) {
        back = `<path d="M29 56Q24 19 64 20Q105 19 100 59L106 109Q93 117 79 105L49 105Q33 115 22 107Z" fill="${hairFill}"/>`;
      }
      if (p.hair === 'bun') back = `<circle cx="65" cy="25" r="17" fill="${hairFill}"/><path d="M53 18Q64 9 75 20" fill="none" stroke="white" stroke-opacity=".16" stroke-width="3"/>`;
      if (p.hair === 'afro') {
        back = `<g fill="${hairFill}">${[[34,43,17],[42,28,17],[61,22,18],[82,29,18],[96,47,16],[31,64,15],[96,67,15],[39,78,13],[89,80,13]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
      }
      const styles = {
        short:'M34 54L34 41Q33 21 64 22Q95 22 95 44L91 58L85 43Q63 50 42 41L39 58Z',
        long:'M30 61L31 43Q30 19 64 21Q98 18 98 50L97 76L88 69L87 45Q73 43 65 34Q55 47 41 48L39 76L30 78Z',
        wavy:'M29 62Q20 46 32 37Q28 24 48 24Q64 13 79 23Q100 19 102 39Q108 52 96 65L86 47Q73 49 61 34Q50 49 39 48L38 64Z',
        curly:'M31 59Q20 43 33 35Q29 23 43 23Q50 14 64 22Q79 12 86 26Q103 22 101 39Q112 52 96 61L87 46Q78 52 71 42Q61 52 53 43Q41 53 37 63Z',
        afro:'M30 54Q26 26 48 27Q58 16 70 27Q93 22 99 50L88 53Q77 41 65 42Q53 41 41 54Z',
        braids:'M31 53Q30 19 64 21Q98 19 97 55L87 51Q82 34 65 32Q46 35 41 53Z',
        bun:'M32 54Q28 21 63 21Q99 21 96 55L89 50Q79 36 65 34Q51 38 39 53Z',
        bald:'',
        buzzcut:'M35 55L34 44C34 28 48 20 64 20C82 20 94 29 94 45L93 55L89 59L87 46L83 38Q75 37 64 38Q53 37 45 38L41 46L39 59Z',
        pixie:'M33 59L30 42Q31 20 61 22Q82 13 99 33L89 34L100 40L88 47Q64 56 41 43L39 61Z',
        sidepart:'M34 56L31 43Q31 22 61 22Q93 16 97 42L91 56L86 39Q61 56 41 44L40 58Z'
      };
      front = styles[p.hair] ? `<path d="${styles[p.hair]}" fill="${hairFill}"/>` : '';
      if (p.hair === 'buzzcut') {
        front += `<defs><pattern id="${uid}-buzz" width="3.8" height="3.4" patternUnits="userSpaceOnUse"><path d="M.6 1.4l.35-.8M2.4 3l.4-.8" stroke="${mix(p.hairColor,'#ffffff',.42)}" stroke-linecap="round" stroke-width=".65"/></pattern></defs><path d="${styles.buzzcut}" fill="url(#${uid}-buzz)"/>`;
      }
      if (p.hair === 'braids') {
        front += `<g fill="${hairFill}" stroke="${mix(p.hairColor, '#ffffff', .12)}" stroke-width=".65">${[34,94].map(x => Array.from({length:6}, (_, i) => `<ellipse cx="${x + (i % 2 ? 1 : -1)}" cy="${57 + i * 8}" rx="7" ry="6"/>`).join('')).join('')}</g><path d="M29 99h10M89 99h10" stroke="${p.outfitColor}" stroke-width="4" stroke-linecap="round"/>`;
      }
      if (p.hair === 'wavy' || p.hair === 'curly') front += `<path d="M31 55Q22 65 33 76Q40 82 30 95M97 55Q105 66 96 76Q88 83 99 97" fill="none" stroke="${mix(p.hairColor, '#ffffff', .14)}" stroke-width="4" stroke-linecap="round"/>`;
      if (p.hair !== 'bald' && p.hair !== 'buzzcut') front += `<path d="M43 32Q62 23 79 31" fill="none" stroke="#ffffff" stroke-opacity=".11" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    let beard = '';
    if (p.facialHair === 'beard') beard = `<path d="M40 73Q47 82 53 81L64 84L75 81Q84 80 89 73L87 85Q80 99 64 103Q47 98 41 86Z" fill="${hairFill}"/><path d="M48 86Q64 100 80 86" fill="none" stroke="white" stroke-opacity=".08" stroke-width="2"/>`;
    if (p.facialHair === 'stubble') beard = `<g fill="${p.hairColor}" opacity=".55">${Array.from({length:22}, (_, i) => {const a = Math.PI * (.08 + .84 * i / 21);return `<circle cx="${64 + Math.cos(a) * 23}" cy="${75 + Math.sin(a) * 19}" r=".8"/>`;}).join('')}</g>`;
    const browPaths = {soft:'M-7 0Q0-3 7 0', straight:'M-7-1L7-1', arched:'M-7 1Q0-6 7 0', bold:'M-7 0Q0-2 7 0', angled:'M-7 1L0-3L7-1'};
    const browSvg = `<g fill="none" stroke="${p.hairColor}" stroke-width="${p.brows === 'bold' ? faceBase.browWidth + 1.2 : faceBase.browWidth}" stroke-linecap="round"><path d="${browPaths[p.brows]}" transform="translate(51 ${faceBase.browY})"/><path d="${browPaths[p.brows]}" transform="translate(77 ${faceBase.browY}) scale(-1 1)"/></g>`;
    const nosePaths = {soft:'M64 65L61 75Q64 78 68 75', round:'M64 66Q57 76 61 78Q67 80 70 75', straight:'M64 64L62 76L68 77', wide:'M63 66Q58 69 57 77Q64 82 72 77Q71 72 67 70', button:'M61 73Q64 77 68 73', defined:'M64 63L59 77Q64 81 70 76'};
    const nose = `<path d="${nosePaths[p.nose]}" fill="none" stroke="${shadow}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 67L63 71" stroke="#ffffff" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>`;
    const lip = mix(p.skin, '#a63d57', .5);
    const mouthPaths = {
      smile:`<path d="M54 83Q64 87 74 83Q70 93 64 92Q57 92 54 83Z" fill="${mix(lip, '#652332', .25)}"/><path d="M56 84Q64 87 72 84L70 87Q64 90 58 87Z" fill="#fff9ee"/>`,
      soft:`<path d="M56 85Q64 82 72 85Q64 91 56 85Z" fill="${lip}"/><path d="M57 85Q64 86 71 85" stroke="${shadow}" stroke-width=".8"/>`,
      full:`<path d="M54 85Q59 80 64 83Q69 80 74 85Q69 93 64 92Q58 92 54 85Z" fill="${lip}"/><path d="M55 85Q64 87 73 85" fill="none" stroke="${shadow}" stroke-width=".9"/>`,
      bow:`<path d="M55 85L60 81L64 84L68 81L73 85Q64 92 55 85Z" fill="${lip}"/><path d="M57 85H71" stroke="${shadow}" stroke-width=".7"/>`,
      wide:`<path d="M51 84Q64 88 77 84Q64 94 51 84Z" fill="${lip}"/><path d="M51 84Q64 88 77 84" fill="none" stroke="${shadow}" stroke-width="1"/>`,
      small:`<path d="M59 85Q64 82 69 85Q64 90 59 85Z" fill="${lip}"/>`
    };
    let specs = '';
    if (p.glasses !== 'none') {
      const lenses = p.glasses === 'round' ? '<circle cx="51" cy="62" r="10"/><circle cx="77" cy="62" r="10"/>' : p.glasses === 'square' ? '<rect x="41" y="54" width="20" height="16" rx="4"/><rect x="67" y="54" width="20" height="16" rx="4"/>' : '<path d="M39 53L60 56Q63 72 49 71Q39 69 39 53ZM89 53L68 56Q65 72 79 71Q89 69 89 53Z"/>';
      specs = `<g fill="#d5ecff" fill-opacity=".16" stroke="#47334e" stroke-width="2.2">${lenses}<path d="M61 61Q64 58 67 61M40 59L35 57M88 59L93 57" fill="none"/></g><path d="M45 57L48 56M71 57L74 56" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>`;
    }
    let wrap = '';
    if (p.headwear === 'hijab') {
      wrap = `<path d="M28 52Q26 19 63 20Q101 18 101 53L106 104L87 116L64 103L41 116L22 104ZM39 52Q45 33 64 33Q84 34 89 52L88 71Q83 91 64 97Q44 91 39 71Z" fill="url(#${uid}-wrap)" fill-rule="evenodd"/><path d="M34 51Q35 26 63 25Q91 24 96 48M31 94Q43 103 63 107M96 96Q87 104 76 109" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" stroke-linecap="round"/><path d="M40 87Q47 102 76 111" fill="none" stroke="${mix(p.headwearColor, '#282037', .25)}" stroke-opacity=".4" stroke-width="2"/>`;
    }
    const freckles = p.freckles ? `<g fill="${mix(p.skin, '#633b2f', .4)}" opacity=".65">${[[46,72],[50,74],[54,72],[74,72],[78,74],[82,71]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r=".8"/>`).join('')}</g>` : '';
    const moustache = p.facialHair === 'moustache' || p.facialHair === 'beard' ? `<path d="M64 79Q57 75 52 82Q58 86 64 81Q70 86 76 82Q71 75 64 79Z" fill="${hairFill}"/>` : '';
    return `${back}<path d="M24 128L27 113Q29 101 49 98L79 98Q99 101 102 113L105 128Z" fill="url(#${uid}-shirt)"/><path d="M54 84H74V101Q64 113 54 101Z" fill="${skin}"/><path d="M54 92Q64 98 74 92V98Q64 105 54 98Z" fill="${shadow}" opacity=".2"/><path d="M47 100Q64 117 81 100M39 111L35 125M89 111L93 125" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>${p.headwear === 'hijab' ? '' : `<ellipse cx="36" cy="64" rx="6" ry="9" fill="${skin}"/><ellipse cx="92" cy="64" rx="6" ry="9" fill="${skin}"/>`}<path d="${headPaths[p.face]}" fill="${skin}" transform="translate(64 45) scale(${faceBase.width} ${faceBase.height}) translate(-64 -45)"/><path d="M44 43Q50 33 61 33" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/><ellipse cx="45" cy="74" rx="8" ry="4" fill="${cheek}" opacity=".45"/><ellipse cx="83" cy="74" rx="8" ry="4" fill="${cheek}" opacity=".45"/>${beard}${browSvg}${eye(p.eyes,51,62,p.eyeColor,uid+'-el')}${eye(p.eyes,77,62,p.eyeColor,uid+'-er')}${nose}${freckles}${moustache}${mouthPaths[p.mouth]}${front}${wrap}${specs}`;
  }

  function animal(p, uid) {
    const shades = {cat:['#caa08b','#795b53'],dog:['#ca955e','#78533e'],fox:['#e48945','#9b4b34'],bear:['#af815b','#79533d'],panda:['#eee9df','#393b46'],rabbit:['#e8caca','#bb929d'],owl:['#b6957b','#785b52'],lion:['#e9b65c','#a96b3d'],tiger:['#e9a34b','#4a3740'],wolf:['#9ca8b7','#5c697d'],raccoon:['#b7b9ba','#515361'],koala:['#b0b4bf','#7a7f8e']};
    const [fur, dark] = shades[p.species];
    const cream = '#fff0d9', ink = '#373040';
    const gradient = `url(#${uid}-fur)`;
    const def = `<defs><radialGradient id="${uid}-fur" cx="35%" cy="22%" r="85%"><stop stop-color="${mix(fur, '#fff5e4', .3)}"/><stop offset=".65" stop-color="${fur}"/><stop offset="1" stop-color="${mix(fur, dark, .2)}"/></radialGradient></defs>`;
    let behind = '', head = `<path d="M31 58Q31 29 64 29Q97 29 97 58L94 78Q84 101 64 101Q43 101 34 78Z" fill="${gradient}"/>`, detail = '', muzzle = '', eyeY = 62;
    const triangles = `<path d="M31 55L27 21Q45 22 49 39M97 55L101 21Q83 22 79 39" fill="${gradient}"/><path d="M34 45L33 29L44 39M94 45L95 29L84 39" fill="#dba6a2"/>`;
    const roundedEars = `<circle cx="36" cy="36" r="14" fill="${gradient}"/><circle cx="92" cy="36" r="14" fill="${gradient}"/><circle cx="36" cy="36" r="8" fill="${mix(fur, '#ad7684', .5)}"/><circle cx="92" cy="36" r="8" fill="${mix(fur, '#ad7684', .5)}"/>`;
    switch (p.species) {
      case 'cat':
        behind = triangles;
        detail = `<path d="M57 31L61 43M66 31L66 42M75 33L71 43" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`;
        muzzle = `<ellipse cx="55" cy="81" rx="12" ry="10" fill="${cream}"/><ellipse cx="73" cy="81" rx="12" ry="10" fill="${cream}"/><path d="M39 77L23 73M39 83L22 85M89 77L105 73M89 83L106 85" stroke="${dark}" stroke-width="1.3" stroke-linecap="round"/>`;
        break;
      case 'dog':
        behind = `<path d="M37 33Q17 32 21 74Q23 88 38 79L48 40ZM91 33Q111 32 107 74Q105 88 90 79L80 40Z" fill="${dark}"/>`;
        detail = `<ellipse cx="78" cy="60" rx="15" ry="18" fill="${dark}" opacity=".67"/>`;
        muzzle = `<ellipse cx="64" cy="83" rx="21" ry="16" fill="${cream}"/><path d="M60 91Q64 99 69 91V86H60Z" fill="#d77b8e"/>`;
        break;
      case 'fox':
        behind = triangles;
        head = `<path d="M31 50Q39 28 64 31Q89 28 97 50L105 76Q84 95 64 103Q44 95 23 76Z" fill="${gradient}"/>`;
        muzzle = `<path d="M31 64Q46 70 64 87Q82 70 97 64Q94 89 64 103Q34 89 31 64Z" fill="${cream}"/>`;
        break;
      case 'bear':
        behind = roundedEars;
        muzzle = `<ellipse cx="64" cy="83" rx="19" ry="15" fill="${cream}"/>`;
        break;
      case 'panda':
        behind = `<circle cx="36" cy="34" r="15" fill="${dark}"/><circle cx="92" cy="34" r="15" fill="${dark}"/>`;
        detail = `<ellipse cx="49" cy="63" rx="13" ry="17" transform="rotate(24 49 63)" fill="${dark}"/><ellipse cx="79" cy="63" rx="13" ry="17" transform="rotate(-24 79 63)" fill="${dark}"/>`;
        muzzle = `<ellipse cx="64" cy="85" rx="18" ry="13" fill="#fffcf2"/>`;
        break;
      case 'rabbit':
        behind = `<ellipse cx="45" cy="30" rx="12" ry="26" transform="rotate(-10 45 30)" fill="${gradient}"/><ellipse cx="83" cy="30" rx="12" ry="26" transform="rotate(10 83 30)" fill="${gradient}"/><ellipse cx="45" cy="29" rx="5" ry="18" transform="rotate(-10 45 29)" fill="#d99ea8"/><ellipse cx="83" cy="29" rx="5" ry="18" transform="rotate(10 83 29)" fill="#d99ea8"/>`;
        head = `<ellipse cx="64" cy="71" rx="32" ry="31" fill="${gradient}"/>`;
        eyeY = 66;
        muzzle = `<ellipse cx="55" cy="84" rx="12" ry="10" fill="${cream}"/><ellipse cx="73" cy="84" rx="12" ry="10" fill="${cream}"/><path d="M59 88H69V96H59Z" fill="#fffdf2" stroke="#c5a5a4" stroke-width=".6"/><path d="M64 88V95" stroke="#c5a5a4" stroke-width=".6"/>`;
        break;
      case 'owl':
        behind = `<path d="M31 49L26 21L50 35M97 49L102 21L78 35" fill="${dark}"/>`;
        head = `<path d="M27 58Q29 27 64 31Q99 27 101 58L97 82Q84 102 64 102Q44 102 31 82Z" fill="${gradient}"/>`;
        detail = `<ellipse cx="47" cy="62" rx="21" ry="23" fill="${cream}"/><ellipse cx="81" cy="62" rx="21" ry="23" fill="${cream}"/>`;
        muzzle = `<path d="M57 77L64 88L71 77L64 72Z" fill="#e6b15b"/><path d="M43 91L47 94M55 95L59 98M70 95L74 98M82 91L86 94" stroke="${dark}" stroke-width="2" stroke-linecap="round"/>`;
        break;
      case 'lion':
        behind = `<g fill="${dark}">${Array.from({length:12}, (_, i) => {const a = i * Math.PI / 6;return `<circle cx="${64 + Math.cos(a) * 34}" cy="${61 + Math.sin(a) * 34}" r="16"/>`;}).join('')}</g>${roundedEars}`;
        head = `<ellipse cx="64" cy="65" rx="32" ry="34" fill="${gradient}"/>`;
        muzzle = `<ellipse cx="54" cy="82" rx="13" ry="12" fill="${cream}"/><ellipse cx="74" cy="82" rx="13" ry="12" fill="${cream}"/>`;
        break;
      case 'tiger':
        behind = roundedEars;
        detail = `<path d="M57 32L61 47L54 43M70 32L67 47L75 42M33 55L43 59L33 62M95 55L85 59L95 62M35 72L43 73L37 79M93 72L85 73L91 79" fill="${dark}"/>`;
        muzzle = `<ellipse cx="54" cy="82" rx="13" ry="12" fill="${cream}"/><ellipse cx="74" cy="82" rx="13" ry="12" fill="${cream}"/>`;
        break;
      case 'wolf':
        behind = triangles;
        head = `<path d="M34 49Q41 31 64 32Q87 31 94 49L102 67L98 77L104 83L89 91L64 104L39 91L24 83L30 77L26 67Z" fill="${gradient}"/>`;
        muzzle = `<path d="M35 64Q49 67 64 82Q79 67 93 64Q89 91 64 103Q39 91 35 64Z" fill="${cream}"/>`;
        break;
      case 'raccoon':
        behind = roundedEars;
        detail = `<path d="M32 55Q43 47 62 57H66Q85 47 96 55L91 73Q81 81 66 69H62Q47 81 37 73Z" fill="${dark}"/><path d="M59 34H69L67 64H61Z" fill="${cream}" opacity=".8"/>`;
        muzzle = `<ellipse cx="64" cy="84" rx="18" ry="14" fill="${cream}"/>`;
        break;
      case 'koala':
        behind = `<circle cx="29" cy="50" r="20" fill="${gradient}"/><circle cx="99" cy="50" r="20" fill="${gradient}"/><circle cx="29" cy="50" r="12" fill="#dbd4d7"/><circle cx="99" cy="50" r="12" fill="#dbd4d7"/>`;
        muzzle = `<ellipse cx="64" cy="87" rx="18" ry="11" fill="${mix(fur, '#fff7e8', .45)}"/>`;
        break;
    }
    const pupil = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="7" fill="${ink}"/><circle cx="${x-1.6}" cy="${y-2}" r="2" fill="#fff"/><circle cx="${x+2}" cy="${y+2.5}" r=".8" fill="#fff" opacity=".45"/>`;
    const animalEyes = p.species === 'owl' ? pupil(47,62) + pupil(81,62) : pupil(50,eyeY) + pupil(78,eyeY);
    const nose = p.species === 'owl' ? '' : p.species === 'koala' ? `<ellipse cx="64" cy="74" rx="9" ry="13" fill="${dark}"/><ellipse cx="61" cy="69" rx="3" ry="4" fill="#fff" opacity=".12"/>` : `<path d="M58 78Q64 75 70 78Q70 83 64 85Q58 83 58 78Z" fill="${['cat','rabbit'].includes(p.species) ? '#c97989' : ink}"/><path d="M61 78H65" stroke="#fff" stroke-opacity=".3" stroke-width="1.3" stroke-linecap="round"/>`;
    const smile = ['owl','rabbit'].includes(p.species) ? '' : `<path d="M64 85V88M56 89Q60 93 64 88Q68 93 72 89" fill="none" stroke="${dark}" stroke-width="1.4" stroke-linecap="round"/>`;
    return `${def}<path d="M25 128L28 114Q35 99 64 99Q93 99 100 114L103 128Z" fill="url(#${uid}-shirt)"/><path d="M45 103Q64 113 83 103M45 113L44 125M83 113L84 125" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none"/>${behind}${head}${detail}${muzzle}${animalEyes}${nose}${smile}<path d="M43 42Q51 37 58 38" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>`;
  }

  function svg(profile) {
    const p = normalize(profile, 0), uid = 'kp-char-' + (++serial);
    return `<svg class="kp-character-svg" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><radialGradient id="${uid}-bg" cx="30%" cy="18%" r="90%"><stop stop-color="${mix(p.backdrop, '#ffffff', .45)}"/><stop offset=".65" stop-color="${p.backdrop}"/><stop offset="1" stop-color="${mix(p.backdrop, '#655078', .18)}"/></radialGradient><linearGradient id="${uid}-skin" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${mix(p.skin, '#fff7e8', .2)}"/><stop offset=".65" stop-color="${p.skin}"/><stop offset="1" stop-color="${mix(p.skin, '#6d4035', .14)}"/></linearGradient><linearGradient id="${uid}-hair" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${mix(p.hairColor, '#e8d4c6', .18)}"/><stop offset=".6" stop-color="${p.hairColor}"/><stop offset="1" stop-color="${mix(p.hairColor, '#161528', .2)}"/></linearGradient><linearGradient id="${uid}-shirt" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${mix(p.outfitColor, '#fff7e9', .28)}"/><stop offset=".55" stop-color="${p.outfitColor}"/><stop offset="1" stop-color="${mix(p.outfitColor, '#39234f', .25)}"/></linearGradient><linearGradient id="${uid}-wrap" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${mix(p.headwearColor, '#fff6e8', .3)}"/><stop offset=".5" stop-color="${p.headwearColor}"/><stop offset="1" stop-color="${mix(p.headwearColor, '#342640', .28)}"/></linearGradient><clipPath id="${uid}-clip"><rect x="4" y="4" width="120" height="120" rx="35"/></clipPath><filter id="${uid}-shadow" x="-40%" y="-30%" width="180%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" flood-color="#49364a" flood-opacity=".18"/></filter></defs><rect x="3" y="3" width="122" height="122" rx="36" fill="url(#${uid}-bg)" stroke="#fff" stroke-opacity=".85" stroke-width="2"/><g clip-path="url(#${uid}-clip)"><circle cx="100" cy="27" r="15" fill="#fff" opacity=".22"/><circle cx="20" cy="86" r="23" fill="#fff" opacity=".16"/><g filter="url(#${uid}-shadow)">${p.kind === 'animal' ? animal(p,uid) : human(p,uid)}</g></g><path d="M19 30Q21 15 37 14" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/><rect x="4" y="4" width="120" height="120" rx="35" fill="none" stroke="#fff" stroke-opacity=".38"/></svg>`;
  }

  function monsterPack(id) {
    return monsterPacks.find(pack => pack.members.some(row => row[0] === id)) || monsterPacks[0];
  }

  function monsterPortrait(id) {
    const pack = monsterPack(id);
    const index = Math.max(0, pack.members.findIndex(row => row[0] === id));
    const x = (index % 3) * 50;
    const y = Math.floor(index / 3) * 100;
    return `<span class="kp-monster-portrait" data-monster-id="${pack.members[index][0]}" data-monster-pack="${pack.id}"
      style="--kp-monster-x:${x}%;--kp-monster-y:${y}%" aria-hidden="true"></span>`;
  }

  // Position the scarf at the base of each illustrated bust.
  const necks=[[50,91,36],[50,89,44],[51,88,45],[48,88,47],[51,86,46],[52,90,35],
    [48,90,44],[50,91,44],[47,90,44],[42,92,42],[48,93,37],[47,94,34]];
  function neckerchief(id,color){
    const [x,y,w]=necks[id], uid='kp-cloth-'+(++serial);
    return `<svg class="kp-animal-scarf" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="${uid}" x1=".15" y1="0" x2=".8" y2="1"><stop stop-color="${mix(color,'#ffffff',.52)}"/><stop offset=".28" stop-color="${color}"/><stop offset=".58" stop-color="${mix(color,'#34243e',.31)}"/><stop offset="1" stop-color="${mix(color,'#ffffff',.20)}"/></linearGradient></defs>
      <g transform="translate(${x} ${y}) scale(${w/48})"><path d="M-23-4Q-4 3 19-4Q18 2 15 4L4 13Q1 15-2 12L-17 4Q-22 2-23-4Z" fill="url(#${uid})"/><path d="M-20-2Q-4 4 15-1M-12 3Q-4 7 3 8" fill="none" stroke="#fff" stroke-opacity=".33" stroke-width=".8" stroke-linecap="round"/><path d="M17 0Q24-5 25-2L23 4 26 6Q21 8 16 4Z" fill="url(#${uid})"/></g></svg>`;
  }
  function animalPortrait(p){
    const id=Math.max(0,species.findIndex(row=>row[0]===p.species)),cell=id%6;
    const url='assets/animal-friends-'+(id<6?'a':'b')+'.webp';
    return `<kp-animal-avatar class="kp-animal-portrait" data-species="${p.species}" style="--portrait-bg:${p.backdrop};--animal-left:${-100*(cell%3)}%;--animal-top:${-100*Math.floor(cell/3)}%" aria-hidden="true">
      <span class="kp-photo-fallback">${svg(p)}</span><span class="kp-animal-art"><img class="kp-animal-model" src="${url}" alt="" draggable="false">${neckerchief(id,p.outfitColor)}</span></kp-animal-avatar>`;
  }
  if(window.customElements && window.HTMLElement){
    class AnimalAvatar extends HTMLElement{
      connectedCallback(){
        if(this.dataset.loaded)return;
        // An element can connect before the parser has inserted its children.
        queueMicrotask(()=>{
          const img=this.querySelector('.kp-animal-model');
          if(!img||!this.isConnected)return;
          const ready=()=>{if(img.naturalWidth>0)this.dataset.loaded='true';};
          if(img.complete)ready();else img.addEventListener('load',ready,{once:true});
        });
      }
    }
    window.customElements.define('kp-animal-avatar',AnimalAvatar);
  }
  function portrait(profile){
    if(profile.kind==='monster')return monsterPortrait(profile.monster);
    if(profile.kind==='animal')return animalPortrait(profile);
    return `<kp-human-avatar class="kp-human-portrait" style="--portrait-bg:${profile.backdrop}" data-look="${escape(JSON.stringify(profile))}" aria-hidden="true">${svg(profile)}</kp-human-avatar>`;
  }

  function characterName(profile) {
    if (profile.kind === 'monster') return label(monsters.find(row => row[0] === profile.monster));
    if (profile.kind === 'animal') return label(species.find(row => row[0] === profile.species));
    return label(kinds[0]);
  }

  function monsterOptions(pack, draft) {
    return pack.members.map(row => `<button type="button" class="kp-monster-option"
      data-char-field="monster" data-char-value="${row[0]}" aria-pressed="${draft.monster === row[0]}">
      ${monsterPortrait(row[0])}<span class="kp-monster-label">${escape(label(row))}</span>
      <span class="kp-monster-check" aria-hidden="true">✓</span></button>`).join('');
  }

  function monsterPicker(draft) {
    const activePack = monsterPack(draft.monster);
    const controls = monsterPacks.map(pack => `<button type="button" data-char-pack="${pack.id}"
      aria-pressed="${activePack.id === pack.id}" aria-controls="kp-monster-grid">${escape(tr(...pack.title))}</button>`).join('');
    return `<div data-char-monster ${draft.kind === 'monster' ? '' : 'hidden'}>
      <fieldset class="kp-char-field"><legend>${escape(tr('Wähle dein Monster','Canavarını seç','Choose your monster'))}</legend>
      <div class="kp-monster-packs" role="group" aria-label="${escape(tr('Monstergruppe','Canavar grubu','Monster group'))}">${controls}</div>
      <div class="kp-monster-grid" id="kp-monster-grid" data-monster-grid="${activePack.id}">${monsterOptions(activePack,draft)}</div></fieldset></div>`;
  }

  function switchMonsterPack(session, packId) {
    const nextPack = monsterPacks.find(pack => pack.id === packId);
    const currentPack = monsterPack(session.draft.monster);
    if (!nextPack || nextPack === currentPack) return;
    session.monsterChoices[currentPack.id] = session.draft.monster;
    session.draft.monster = session.monsterChoices[nextPack.id] || nextPack.members[0][0];
    update(session, tr(...nextPack.title) + ' · ' + characterName(session.draft));
  }

  function render(index, optionalClass = '') {
    const i = clampIndex(index), profile = get(i);
    const extraClass = String(optionalClass).replace(/[^a-zA-Z0-9_\-\s]/g, '').slice(0, 100);
    const name = characterName(profile);
    return `<span class="kp-avatar ${extraClass}" role="img" aria-label="${escape(tr('Figur für Spieler ','Oyuncu karakteri ','Character for player ') + (i + 1) + ': ' + name)}">${portrait(profile)}</span>`;
  }

  function renderProfile(value) {
    const profile = normalize(value, 0);
    return `<span class="kp-avatar" role="img" aria-label="${escape(characterName(profile))}">${portrait(profile)}</span>`;
  }

  function monsterInfo(id) {
    const monster = monsters.find(row => row[0] === id);
    if (!monster) return null;
    const name = label(monster);
    return {name, html: `<span class="kp-avatar" role="img" aria-label="${escape(name)}">${monsterPortrait(id)}</span>`};
  }

  function choice(field, row, draft, extra = '') {
    return `<button type="button" class="kp-char-choice ${extra}" data-char-field="${field}" data-char-value="${escape(row[0])}" aria-pressed="${draft[field] === row[0]}">${escape(label(row))}</button>`;
  }

  function optionField(field, title, rows, draft) {
    return `<fieldset class="kp-char-field"><legend>${escape(title)}</legend><div class="kp-char-options">${rows.map(row => choice(field,row,draft)).join('')}</div></fieldset>`;
  }

  function skinToneName(hex) {
    const tone = skinTones.find(row => row[0] === hex);
    return tone ? label(tone) : '';
  }

  function colorField(field, title, colors, draft) {
    const skin = field === 'skin';
    const choices = colors.map((hex, i) => {
      const name = skin ? title + ' · ' + skinToneName(hex) : title + ' ' + (i + 1);
      // Draw the colour as literal foreground artwork. A theme can suppress or
      // recolour button backgrounds, which should never change the sample itself.
      return `<button type="button" class="kp-char-swatch" data-char-field="${field}" data-char-value="${hex}"
        aria-pressed="${draft[field] === hex}" aria-label="${escape(name)}" title="${escape(name)}">
        <svg class="kp-swatch-ink" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
          <circle cx="20" cy="20" r="18" fill="${hex}"/>
        </svg><span class="kp-char-swatch-tick" aria-hidden="true">✓</span></button>`;
    });
    const current = skin ? ` <span class="kp-swatch-name" data-kp-skin-name aria-hidden="true">${escape(skinToneName(draft.skin))}</span>` : '';
    return `<fieldset class="kp-char-field"><legend>${escape(title)}${current}</legend><div class="kp-char-swatches">${choices.join('')}</div></fieldset>`;
  }

  function portraitButton(field, row, artwork, draft) {
    return `<button type="button" class="kp-char-card" data-char-field="${field}" data-char-value="${row[0]}" aria-pressed="${draft[field] === row[0]}">
      <span class="kp-char-card-art">${artwork}</span><span class="kp-monster-label">${escape(label(row))}</span>
      <span class="kp-monster-check" aria-hidden="true">✓</span></button>`;
  }

  function speciesButtons(draft) {
    return species.map(row => portraitButton('species', row,
      animalPortrait({...draft, kind:'animal', species:row[0]}), draft)).join('');
  }

  function kindPicker(session) {
    const draft = session.draft;
    session.kindCardDraft = {...draft};
    const cards = kinds.map(row => portraitButton('kind', row, portrait({...draft, kind:row[0]}), draft)).join('');
    return `<fieldset class="kp-char-field"><legend>${escape(tr('Welche Figur?','Hangi karakter?','Character type'))}</legend>
      <div class="kp-char-kind-grid">${cards}</div></fieldset>`;
  }

  function refreshKindPortraits(session) {
    const previous = session.kindCardDraft, draft = session.draft;
    // Keep each button in place so changing the portrait preserves keyboard focus.
    for (const [kind] of kinds) {
      let changed;
      if (kind === 'monster') changed = previous.monster !== draft.monster;
      else if (kind === 'animal') changed = ['species','outfitColor','backdrop'].some(key => previous[key] !== draft[key]);
      else changed = Object.keys(draft).some(key => !['kind','species','monster'].includes(key) && previous[key] !== draft[key]);
      if (changed) {
        const artwork = session.modal.querySelector(`[data-char-field="kind"][data-char-value="${kind}"] .kp-char-card-art`);
        artwork.innerHTML = portrait({...draft, kind});
      }
    }
    session.kindCardDraft = {...draft};
  }

  function hairTabLabel(profile) {
    return canWearHeadscarf(profile) ? tr('Haare & Tuch','Saç ve örtü','Hair & headscarf') : tr('Haare','Saç','Hair');
  }

  function headwearControls(profile) {
    if (!canWearHeadscarf(profile)) return '';
    return `${optionField('headwear',tr('Kopfbedeckung','Başörtüsü','Head covering'),[['none','Ohne','Yok','None'],['hijab','Hijab','Başörtüsü','Hijab']],profile)}
      <div data-char-hair-note class="kp-char-note" ${profile.headwear === 'hijab' ? '' : 'hidden'}>${escape(tr('Die Frisur bleibt gespeichert und wird vom Tuch verdeckt.','Saç modeli kayıtlı kalır ve örtünün altında görünmez.','Your hairstyle stays saved beneath the headscarf.'))}</div>
      ${colorField('headwearColor',tr('Tuchfarbe','Örtü rengi','Headscarf color'),accents,profile)}`;
  }

  function editorBody(session) {
    const p = session.draft;
    const tabs = [['face',tr('Gesicht','Yüz','Face')],['hair',hairTabLabel(p)],['extras',tr('Extras','Ek özellikler','Extras')]];
    return `<div class="kp-char-editor"><div class="kp-char-preview-bar"><div class="kp-char-preview" data-char-preview>${portrait(p)}</div><div class="kp-char-preview-copy"><span class="kp-char-eyebrow">${escape(tr('Deine Spielfigur','Oyun karakterin','Your character'))}</span><strong>${escape(tr('Spieler ','Oyuncu ','Player ') + (session.index + 1))}</strong><button type="button" class="kp-char-random" data-char-action="random"><span aria-hidden="true">✦</span> ${escape(tr('Zufälliger Look','Rastgele görünüm','Random look'))}</button>
      <button type="button" class="kp-char-reset" data-char-action="reset" disabled>${escape(tr('Änderungen zurücksetzen','Değişiklikleri geri al','Undo changes'))}</button></div></div><div class="kp-char-content">${kindPicker(session)}<div data-char-human ${p.kind === 'human' ? '' : 'hidden'}>${optionField('gender',tr('Geschlecht','Cinsiyet','Gender'),genders,p)}<p class="kp-char-note">${escape(tr('Die Auswahl ändert das Gesicht. Frisur und Extras wählst du selbst.','Bu seçim yüzü değiştirir. Saç modelini ve aksesuarları sen seçersin.','This changes the face. You choose the hairstyle and extras.'))}</p><div class="kp-char-tabs" role="tablist" aria-label="${escape(tr('Figur gestalten','Karakteri düzenle','Customize character'))}">${tabs.map(([id,text],i) => `<button type="button" role="tab" id="kp-char-tab-${id}" aria-controls="kp-char-panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-char-tab="${id}">${escape(text)}</button>`).join('')}</div><section role="tabpanel" id="kp-char-panel-face" aria-labelledby="kp-char-tab-face" data-char-panel="face">${colorField('skin',tr('Hautton','Ten rengi','Skin tone'),skins,p)}${optionField('face',tr('Gesichtsform','Yüz şekli','Face shape'),faces,p)}${optionField('eyes',tr('Augenform','Göz şekli','Eye shape'),eyes,p)}${colorField('eyeColor',tr('Augenfarbe','Göz rengi','Eye color'),eyeColors,p)}${optionField('nose',tr('Nasenform','Burun şekli','Nose shape'),noses,p)}${optionField('mouth',tr('Mund & Lippen','Ağız ve dudaklar','Mouth & lips'),mouths,p)}${optionField('brows',tr('Augenbrauen','Kaşlar','Eyebrows'),brows,p)}</section><section role="tabpanel" id="kp-char-panel-hair" aria-labelledby="kp-char-tab-hair" data-char-panel="hair" hidden><div data-char-headwear>${headwearControls(p)}</div>${optionField('hair',tr('Frisur','Saç modeli','Hairstyle'),hair,p)}${colorField('hairColor',tr('Haarfarbe','Saç rengi','Hair color'),hairColors,p)}</section><section role="tabpanel" id="kp-char-panel-extras" aria-labelledby="kp-char-tab-extras" data-char-panel="extras" hidden>${optionField('glasses',tr('Brille','Gözlük','Glasses'),glasses,p)}${optionField('facialHair',tr('Bart','Sakal','Facial hair'),facialHair,p)}<fieldset class="kp-char-field"><legend>${escape(tr('Sommersprossen','Çiller','Freckles'))}</legend><button type="button" class="kp-char-choice" data-char-field="freckles" data-char-value="toggle" aria-pressed="${p.freckles}">${escape(tr('Sommersprossen','Çiller','Freckles'))}</button></fieldset></section></div><div data-char-animal ${p.kind === 'animal' ? '' : 'hidden'}><fieldset class="kp-char-field"><legend>${escape(tr('Wähle deine Tierfigur','Hayvan karakterini seç','Choose your animal'))}</legend><div class="kp-char-animal-grid" data-colors="${p.backdrop} ${p.outfitColor}">${speciesButtons(p)}</div></fieldset></div>${monsterPicker(p)}
      <div class="kp-char-colors" data-char-colors ${p.kind === 'monster' ? 'hidden' : ''}>${colorField('outfitColor',tr('Kleidungsfarbe','Kıyafet rengi','Clothing color'),accents,p)}${colorField('backdrop',tr('Hintergrund','Arka plan','Background'),backgrounds,p)}</div><p class="kp-char-note kp-char-storage">${escape(tr('Deine Figur wird nur auf diesem Gerät gespeichert.','Karakterin yalnızca bu cihazda saklanır.','Your character is saved only on this device.'))}</p><span class="kp-char-sr" data-char-status role="status" aria-live="polite"></span></div></div>`;
  }

  function update(session, announce = '') {
    const m = session.modal, p = session.draft;
    const skinName = m.querySelector('[data-kp-skin-name]');
    if (skinName) skinName.textContent = skinToneName(p.skin);
    m.querySelector('[data-char-preview]').innerHTML = portrait(p);
    refreshKindPortraits(session);
    const animals=m.querySelector('.kp-char-animal-grid');
    const colors=p.backdrop+' '+p.outfitColor;
    if(p.kind==='animal'&&animals.dataset.colors!==colors){
      animals.innerHTML=speciesButtons(p);animals.dataset.colors=colors;
    }
    m.querySelector('[data-char-human]').hidden = p.kind !== 'human';
    m.querySelector('[data-char-animal]').hidden = p.kind !== 'animal';
    m.querySelector('[data-char-monster]').hidden = p.kind !== 'monster';
    const pack = monsterPack(p.monster);
    m.querySelectorAll('[data-char-pack]').forEach(control => {
      control.setAttribute('aria-pressed', String(pack.id === control.dataset.charPack));
    });
    const grid = m.querySelector('[data-monster-grid]');
    if (grid.dataset.monsterGrid !== pack.id) {
      grid.dataset.monsterGrid = pack.id;
      grid.innerHTML = monsterOptions(pack, p);
    }
    m.querySelector('[data-char-colors]').hidden = p.kind === 'monster';
    m.querySelector('[data-char-action="reset"]').disabled = Object.keys(p).every(field => session.original[field] === p[field]);
    const headwear = m.querySelector('[data-char-headwear]');
    if (Boolean(headwear.firstElementChild) !== canWearHeadscarf(p)) {
      headwear.innerHTML = headwearControls(p);
      m.querySelector('[data-char-tab="hair"]').textContent = hairTabLabel(p);
    }
    const hairNote = headwear.querySelector('[data-char-hair-note]');
    if (hairNote) hairNote.hidden = p.headwear !== 'hijab';
    m.querySelectorAll('[data-char-field]').forEach(control => {
      const field = control.dataset.charField;
      const selected = field === 'freckles' ? p.freckles : p[field] === control.dataset.charValue;
      control.setAttribute('aria-pressed', String(selected));
    });
    if (announce) m.querySelector('[data-char-status]').textContent = announce;
  }

  function randomize(session) {
    const next = {...session.draft};
    if (next.kind === 'monster') {
      next.monster = pick(monsterPack(next.monster).members.filter(row => row[0] !== next.monster))[0];
      session.draft = next;
      update(session, tr('Neues Monster', 'Yeni canavar', 'New monster') + ' · ' + characterName(next));
      return;
    }
    if (next.kind === 'animal') {
      next.species = pick(species.filter(row => row[0] !== next.species))[0];
    } else {
      for (const field of ['face','eyes','nose','mouth','brows','hair','glasses']) next[field] = pick(enums[field])[0];
      next.facialHair = next.gender === 'female' || Math.random() < .5 ? 'none' : pick(facialHair.slice(1))[0];
      for (const field of ['skin','hairColor','eyeColor']) next[field] = pick(palettes[field]);
      if (canWearHeadscarf(next)) next.headwearColor = pick(accents);
      next.headwear = canWearHeadscarf(next) && Math.random() < .18 ? 'hijab' : 'none';
      next.freckles = Math.random() < .3;
    }
    next.outfitColor = pick(accents);
    next.backdrop = pick(backgrounds);
    session.draft = normalize(next, session.index);
    update(session, tr('Neuer Look. Noch nicht gespeichert.','Yeni görünüm. Henüz kaydedilmedi.','New look. Not saved yet.'));
  }

  function selectTab(session, id, focus = false) {
    const tabs = [...session.modal.querySelectorAll('[data-char-tab]')];
    if (!tabs.some(tab => tab.dataset.charTab === id)) return;
    session.tab = id;
    tabs.forEach(tab => {
      const chosen = tab.dataset.charTab === id;
      tab.setAttribute('aria-selected', String(chosen));
      tab.tabIndex = chosen ? 0 : -1;
      if (chosen && focus) tab.focus({preventScroll:true});
    });
    session.modal.querySelectorAll('[data-char-panel]').forEach(panel => panel.hidden = panel.dataset.charPanel !== id);
  }

  function finish(session, saved, alreadyClosed = false) {
    if (active !== session || session.done) return;
    session.done = true;
    let persisted = true;
    if (saved) persisted = set(session.index, session.draft);
    const m = session.modal;
    m.removeEventListener('click', session.onClick);
    m.removeEventListener('keydown', session.onKey);
    m.removeEventListener('cancel', session.onCancel);
    m.removeEventListener('close', session.onClose);
    m.classList.remove('kp-character-dialog');
    active = null;
    if (!alreadyClosed && m.open) m.close();
    // A close event is queued by the browser. Defer the caller's next modal one task.
    setTimeout(() => {
      if (typeof session.onDone === 'function') session.onDone(saved, get(session.index));
      else if (session.opener?.isConnected) session.opener.focus({preventScroll:true});
      if (saved && !persisted && typeof toast === 'function') toast(tr('Figur für diese Sitzung übernommen. Dein Browser konnte sie nicht dauerhaft speichern.','Karakter bu oturum için kaydedildi. Tarayıcı kalıcı olarak kaydedemedi.','Character applied for this session. Your browser could not save it permanently.'));
    }, 0);
  }

  function open(index, onDone) {
    if (active) return false;
    const m = document.getElementById('modal');
    if (!m || typeof dialog !== 'function') return false;
    const original = get(index);
    const session = {index:clampIndex(index), original, draft:{...original}, monsterChoices:{}, modal:m, onDone, opener:document.activeElement, tab:'face', done:false};
    active = session;
    const title = tr('Deine Spielfigur','Oyun karakterin','Your character');
    const foot = `<div class="kp-char-footer"><button type="button" class="kp-char-cancel" data-char-action="cancel">${escape(tr('Abbrechen','İptal','Cancel'))}</button><button type="button" class="kp-char-save" data-char-action="save"><span aria-hidden="true">✓</span> ${escape(tr('Figur speichern','Karakteri kaydet','Save character'))}</button></div>`;
    m.classList.add('kp-character-dialog');
    dialog(title, editorBody(session), foot);
    const closeButton = m.querySelector('.modal-head .close');
    if (closeButton) {
      closeButton.removeAttribute('data-a');
      closeButton.dataset.charAction = 'cancel';
      closeButton.setAttribute('aria-label', tr('Abbrechen und zurück','İptal et ve geri dön','Cancel and return'));
    }
    session.onClick = event => {
      const target = event.target.closest('[data-char-action],[data-char-field],[data-char-tab],[data-char-pack]');
      if (!target || !m.contains(target) || active !== session) return;
      event.preventDefault();
      if (target.dataset.charAction === 'cancel') return finish(session, false);
      if (target.dataset.charAction === 'save') return finish(session, true);
      if (target.dataset.charAction === 'random') return randomize(session);
      if (target.dataset.charAction === 'reset') {
        session.draft = {...session.original};
        session.monsterChoices = {};
        update(session, tr('Änderungen zurückgesetzt.', 'Değişiklikler geri alındı.', 'Changes undone.'));
        m.querySelector('[data-char-field="kind"][aria-pressed="true"]')?.focus({preventScroll:true});
        return;
      }
      if (target.dataset.charTab) return selectTab(session, target.dataset.charTab);
      if (target.dataset.charPack) return switchMonsterPack(session, target.dataset.charPack);
      const field = target.dataset.charField;
      if (field === 'freckles') session.draft.freckles = !session.draft.freckles;
      else {
        const value = target.dataset.charValue;
        if (field === 'gender' && value === 'female' && session.draft.gender !== value) session.draft.facialHair = 'none';
        session.draft[field] = value;
      }
      session.draft = normalize(session.draft, session.index);
      update(session);
    };
    session.onKey = event => {
      const pack = event.target.closest('[data-char-pack]');
      if (pack && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
        event.preventDefault();
        const controls = [...m.querySelectorAll('[data-char-pack]')];
        const current = controls.indexOf(pack);
        const next = event.key === 'Home' ? controls[0] : event.key === 'End' ? controls[controls.length - 1]
          : controls[(current + (event.key === 'ArrowRight' ? 1 : -1) + controls.length) % controls.length];
        switchMonsterPack(session, next.dataset.charPack);
        next.focus({preventScroll:true});
        return;
      }
      const tab = event.target.closest('[data-char-tab]');
      if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const ids = ['face','hair','extras'], current = ids.indexOf(tab.dataset.charTab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? ids.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
      selectTab(session, ids[next], true);
    };
    session.onCancel = event => { event.preventDefault(); finish(session, false); };
    session.onClose = () => finish(session, false, true);
    m.addEventListener('click', session.onClick);
    m.addEventListener('keydown', session.onKey);
    m.addEventListener('cancel', session.onCancel);
    m.addEventListener('close', session.onClose);
    const body = m.querySelector('.modal-body');
    if (body) body.scrollTop = 0;
    requestAnimationFrame(() => { if (active === session) m.querySelector('[data-char-field="kind"][aria-pressed="true"]')?.focus({preventScroll:true}); });
    return true;
  }

  return {render, renderProfile, monsterInfo, open, get, set};
})();
