# Kopfparty: Länder, Kulturen und Fanwelten

Redaktioneller Stand: 23. Dezember 2026. Datenquelle: `worlds.js`.

## Umfang

- 88 Länderpakete in sechs Navigationsregionen (31 Europa, 15 Nordafrika und Naher Osten, 19 Asien, 9 Afrika, 10 Amerika, 4 Ozeanien).
- Mindestens 24 Begriffe pro Land. Ausgebaut sind insbesondere Japan (50), Albanien (32), Kosovo (28), die Türkei (32) und Palästina (28).
- Neun Kultur-Specials. Acht Pakete enthalten je 24 Begriffe zu albanischer, arabischer, kurdischer, japanischer, koreanischer und Māori-Kultur sowie zu Musik in Westafrika und Musik und Tanz in der Karibik. „Türkische Kultur“ umfasst die bisherigen Wörter des Türkei-Specials (101 auf Deutsch, 134 auf Türkisch und 117 auf Englisch). Die Kultur-Specials sind unter „Beliebt“ und im Reiter „Länder & Kulturen“ direkt auswählbar.
- 16 Pakete für Anime, Manga und Animation: allgemeine Anime/Manga-Begriffe, Animefiguren, Naruto, One Piece, Dragon Ball, Sailor Moon, Studio Ghibli, Pokémon, Demon Slayer, Attack on Titan, Spy × Family, Jujutsu Kaisen, Disneyfiguren, Pixarfiguren, Cartoonfiguren und weitere Animationsfilme.
- Zusammen 3.288 deutsche, 3.321 türkische und 3.304 englische Karteneinträge. Davon entfallen jeweils 2.210 auf Länderpakete und 785 auf Fanpakete. Ein Begriff kann zu mehreren passenden Paketen gehören.
- Deutsch, Türkisch und Englisch sind durchgehend vorhanden. Eigennamen und lokale Bezeichnungen bleiben teilweise identisch. Geläufige übersetzbare Sachbegriffe und Titel sind lokalisiert.

Die Pakete sind eine Auswahl für Ratespiele. Sie bilden kein vollständiges Bild eines Landes ab und behaupten nicht, dass alle Menschen dort dieselben Bräuche, Gerichte oder Vorlieben teilen. Geteilte Traditionen dürfen in mehreren Ländern vorkommen. Die groben Bereichsbezeichnungen dienen der Navigation; insbesondere transkontinentale Länder lassen sich nicht auf einen einzigen Kulturraum reduzieren.

Die Auswahl nutzt Städte, Landschaften, Speisen, Gegenstände, Musik, Kunst und Feste. Zuschreibungen über den Charakter, das Aussehen oder die Fähigkeiten einer Bevölkerung wurden nicht als Ratewörter aufgenommen. Einzelne spezifische Kulturbegriffe setzen Vorwissen voraus und können über die vorhandenen Wortfilter abgewählt werden.

## API

```js
window.KopfWorlds.getDecks('de'); // auch 'tr', 'en' und Sprachtags wie 'en-GB'
window.KopfWorlds.countries;
window.KopfWorlds.stats();
```

`getDecks(lang)` liefert neue Objekte mit den Feldern `id`, `title`, `color`, `words`, `icon`, `section`, `region`, `searchNames`. Einträge haben stabile IDs mit `country_`, `culture_` oder `fan_`. Das frühere Türkei-Special behält für Spielstände, Mischungen und Wortergänzungen die ID `turkey`. Die Bereiche heißen `countries`, `cultures` und `popculture`. Ungültige Sprachen fallen auf Deutsch zurück. Die Wortarrays werden pro Aufruf neu erzeugt, damit Änderungen im Spiel die Quelldaten nicht überschreiben.

`countries` enthält eingefrorene Metadaten: `id`, `icon`, `region`, `titles: {de,tr,en}`, `wordCount` und `searchNames`. Die Regionalgruppen lauten `europe`, `mena`, `asia`, `africa`, `americas` und `oceania`. Fanpakete verwenden `anime` oder `animation`.

`stats(lang)` liefert `countryCount`, `cultureCount`, `fanCount`, `deckCount`, `totalWords`, `minCountryWords` und `languages`. `totalWords` zählt die Karteneinträge der gewählten Sprache (standardmäßig Deutsch), einschließlich Überschneidungen zwischen Paketen.

## Gezielte Quellenprüfung

Die Wortauswahl wurde selbst zusammengestellt. Bei spezifischen Kulturbegriffen wurden ergänzend die folgenden Primärquellen bzw. offiziellen Tourismus- und Kulturangebote geprüft. Diese Liste dokumentiert gezielte Kontrollen; sie ist keine Behauptung, dass jede einzelne Karte wissenschaftlich oder muttersprachlich begutachtet wurde. Es wurden keine Beschreibungstexte, Dialoge oder Abbildungen aus den Quellen übernommen.

| Themen | Quelle |
| --- | --- |
| Berat, Gjirokastër und albanische Stadt- und Baukultur | [UNESCO: Historic Centres of Berat and Gjirokastra](https://whc.unesco.org/en/list/569), [Albanische Tourismusagentur: Gjirokastër](https://akt.gov.al/en/qytetet/gjirokaster/) |
| Prizren und lokale Speisen, darunter Flija, Pite und Süßspeisen | [Visit Prizren: About Prizren](https://visit-prizren.com/en/rreth-prizrenit/) |
| Japanische Alltagskultur, Speisen, Feste und Handwerk | [JNTO: Traditional Culture](https://education.jnto.go.jp/en/why-japan/traditional-culture/), [JNTO: Cultural Experiences](https://www.japan.travel/en/guide/cultural-experiences/), [JNTO: Food & Drink](https://www.japan.travel/en/things-to-do/eat-and-drink/) |
| Marokkanische Speisen und Tee | [Visit Morocco: Gastronomy](https://www.visitmorocco.com/en/discover-morocco/gastronomy) |
| Tunesische Speisen, darunter Brik und Lablabi | [Discover Tunisia: Sophistication and tradition](https://www.discovertunisia.com/en/sophistication-and-tradition) |
| Geteilte Couscous-Traditionen und Imzad | [UNESCO: Couscous](https://ich.unesco.org/en/RL/knowledge-know-how-and-practices-pertaining-to-the-production-and-consumption-of-couscous-01602), [UNESCO: Imzad](https://ich.unesco.org/en/RL/practices-and-knowledge-linked-to-the-imzad-of-the-tuareg-communities-of-algeria-mali-and-niger-00891) |
| Mansaf, Zarb und jordanische Speisen | [Jordan Tourism Board: Feasting in Jordan](https://international.visitjordan.com/page/13/feastinginjordan.aspx), [UNESCO: Al-Mansaf](https://ich.unesco.org/en/RL/al-mansaf-in-jordan-a-festive-banquet-and-its-cultural-meanings-01849) |
| Palästinensische Speisen und Maftoul | [Travel Palestine: Cuisine](https://www.travelpalestine.ps/en/Category/2/Cuisine) |
| Omanische Speisen und Handwerk | [Experience Oman: About Oman](https://experienceoman.om/en/about-oman) |
| Machboos, Luqaimat, Balaleet, Margoog und Harees | [Visit Qatar: Cuisine](https://visitqatar.com/intl-en/about-qatar/cuisine) |
| Qanbus und Gesang von Sanaa | [UNESCO: Song of Sana'a](https://ich.unesco.org/en/USL/song-of-sanaa-00077) |
| Saudi-arabische Speisen | [Saudipedia: Saudi dishes](https://saudipedia.com/en/what-is-the-most-famous-saudi-dish), [Saudi Culinary Arts Commission: Gastronomy Tourism](https://culinary.moc.gov.sa/-/media/Project/Ministries/Commission/culinaryarts/Culinary-Arts-Books/CAC-Gastronomy-Tourism-Book.pdf) |
| Ghanas regionale Speisen, Kente und weitere Kulturformen | [Ghana National Commission on Culture: Regional Representation](https://ghanaculture.gov.gh/regional-representation-and-diversity/), [Visit Ghana: Kente Village](https://visitghana.com/adanwomse-kente-village/) |
| Indonesische Gerichte und Angklung | [Indonesia Travel: Food](https://www.indonesia.travel/us/en/travel-ideas/gastronomy/don-t-leave-indonesia-before-you-get-a-taste-of-these-12-favorite-local-foods), [Indonesia Travel: Angklung](https://www.indonesia.travel/id/id/travel-ideas/culture/angklung) |
| Albanische Kleidung und Tanz, arabische Puppenkunst, kurdische Erzähltraditionen | [UNESCO · Xhubleta](https://ich.unesco.org/en/USL/xhubleta-skills-craftsmanship-and-forms-of-usage-01880), [UNESCO · K’cimi](https://ich.unesco.org/en/RL/k-cimi-dancing-of-tropoje-01881), [UNESCO · Al-Aragoz](https://ich.unesco.org/en/USL/traditional-hand-puppetry-01376), [Kurdisches Institut · Dengbêj](https://institutkurdi.ch/en/dengbej-and-storytelling) |
| Japanischer Alltag, koreanische Spiele, Māori-Spiele | [Web Japan · Ekiben](https://web-japan.org/trends/11_culture/pop130304.html), [Seoul Metropolitan Government](https://english.seoul.go.kr/service/amusement/traditional-culture/1-overview-of-traditional-culture/), [Te Ara · Ngā tākaro](https://teara.govt.nz/en/traditional-maori-games-nga-takaro/page-5) |
| Musik in Westafrika und der Karibik | [Smithsonian Folkways · Gambia](https://folkways.si.edu/gambias-music-vol-1/world/album/smithsonian), [UNESCO · Morna](https://ich.unesco.org/en/RL/morna-musical-practice-of-cabo-verde-01469), [UNESCO · Compas](https://ich.unesco.org/en/RL/the-compas-of-haiti-02273), [Vereinte Nationen · Steelpan](https://www.un.org/en/observances/steelpan-day) |
| Jamaika, Trinidad und Tobago, Ruanda und Madagaskar | [Visit Jamaica · Musik](https://www.visitjamaica.com/discover-jamaica/music-culture/music/), [Visit Trinidad · Küche](https://visittrinidad.tt/things-to-do/cuisine/), [Visit Rwanda · Kultur](https://visitrwanda.com/interests/rwandan-culture-and-traditions/), [UNESCO · Hiragasy](https://ich.unesco.org/en/RL/hiragasy-a-performing-art-of-the-central-highlands-of-madagascar-01740) |
| Fidschi, Samoa, Nepal und Armenien | [Tourism Fiji · Lovo](https://www.fiji.travel/things-to-do/local-eats/all-about-lovo), [Samoa Tourism · Tanz](https://www.samoa.travel/discover/our-culture/dance/), [Nepal Tourism Board · Tihar](https://ntb.gov.np/en/tihar), [Armenia Travel · Musikinstrumente](https://armenia.travel/articles/armenian-music-instruments/) |
| Naruto-Namen | [Naruto Official Site](https://naruto-official.com/de/anime/naruto1) |
| One-Piece-Namen | [Official anime site](https://the-one-piece.net/en/), [One Piece character directory](https://one-piece.com/character/zoro/) |
| Dragon-Ball-Namen | [Dragon Ball Official Site](https://en.dragon-ball-official.com/news/01_3929.html) |
| Ghibli-Filmkatalog | [Studio Ghibli: Works](https://www.ghibli.jp/works/) |
| Demon-Slayer-Namen | [Official character directory](https://demonslayer-anime.com/hta/character/) |
| Disney-/Pixar-Werke | [Disney Deutschland: Filme](https://www.disney.de/filme), [Pixar: Feature Films](https://www.pixar.com/feature-films) |

Fanpakete enthalten Namen und kurze Spielbegriffe. Die enthaltenen Emojis sind allgemeine Kategoriesymbole. Es sind keine offiziellen Charakterbilder oder Logos enthalten. Aus der Namensnennung folgt keine Partnerschaft oder Lizenz. Eine etwaige kommerzielle Veröffentlichung von Markenpaketen muss zusätzlich geprüft werden; dieses Datenmodul trifft dazu keine rechtliche Zusage.

## Prüfung

`node --check worlds.js` ist erfolgreich. Anschließend wurden alle drei Sprachversionen auf eindeutige Deck-IDs, mindestens 24 Einträge, leere Übersetzungen, verbliebene Trenner und Dubletten innerhalb eines Decks geprüft. Die Prüfung kontrollierte außerdem unabhängige Wortarrays und die Auswahl mit einem regionalen Sprachtag. Nach der redaktionellen Korrektur sind diese Prüfungen erneut auszuführen, wenn neue Inhalte dazukommen.
