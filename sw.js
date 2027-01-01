'use strict';
const CACHE='kopfparty-app-2027-01-01-v17';
const CORE=["assets/animals.webp","assets/confetti.svg","assets/fairy.webp","assets/film.webp","assets/food.webp","assets/football.webp","assets/games.webp","assets/icon.png","assets/icon.svg","assets/jobs.webp","assets/kids.webp","assets/lilita.ttf","assets/logo.webp","assets/mime.webp","assets/mint.webp","assets/mix.webp","assets/music.webp","assets/nunito.ttf","assets/own.webp","assets/pink.webp","assets/question.webp","assets/retro.webp","assets/ribbon.webp","assets/spark.webp","assets/spielcode-de.svg","assets/spielcode-en.svg","assets/spielcode-es.svg","assets/spielcode-fr.svg","assets/spielcode-tr.svg","assets/spielcode.svg","assets/stars.webp","assets/turkish-tea.webp","assets/world.webp","auswahl.css","decks.js","editor.css","editor.js","english.js","game.css","game.js","impostor.css","impostor.js","index.html","play.js","turkce.js","worlds.js","edition.js","languages.js","ui-locales.js","free-words-extra.js","checkout-client.js","assets/pro-es.bin","assets/pro-fr.bin","free-words.js","assets/pro-access.json","assets/pro-de.bin","assets/pro-tr.bin","assets/pro-en.bin","characters.js","characters.css","party-modes.js","party-modes.css","lobby.js","lobby.css","app-tools.js","manifest.webmanifest","assets/app-192.png","assets/app-512.png","assets/monster-friends.webp","assets/animal-friends-a.webp","assets/animal-friends-b.webp","assets/human-studio.webp","assets/human-studio-male.webp","assets/human-studio-female.webp","avatar-swatches.css","human-portrait.js","avatar-accessories.js","assets/culture-shelf.webp","assets/monster-grumps.webp","profiles.css","player-profiles.js","casting.js","casting.css","koffer.js","koffer.css","bidding.js","bidding.css"];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('kopfparty-app-')&&key!==CACHE).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('message',event=>{
  if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(event.request.mode==='navigate'){
      const ready=await cache.match(new URL('index.html',self.registration.scope).href);
      if(ready)return ready;
      return fetch(event.request);
    }
    const normalized=new URL(url.href);normalized.search='';normalized.hash='';
    const cached=await cache.match(normalized.href);
    if(cached)return cached;
    return fetch(event.request);
  })());
});
