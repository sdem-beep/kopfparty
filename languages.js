'use strict';

window.KopfLocale = (() => {
  const names = Object.freeze({de:'Deutsch',tr:'Türkçe',en:'English',es:'Español',fr:'Français'});
  const codes = Object.freeze(Object.keys(names));
  const strings = new Map();
  const countries = new Map();
  function add(entries) {
    for(const [key,pair] of Object.entries(entries)) strings.set(key,pair);
  }
  function translated(value, language) {
    if(typeof value==='string') return strings.get(value)?.[language==='es'?0:1] ?? value;
    if(Array.isArray(value)) return value.map(word=>translated(word,language));
    if(value && typeof value==='object') return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,translated(v,language)]));
    return value;
  }
  function text(language,de,tr,en,es,fr) {
    if(language==='tr')return tr;
    if(language==='en')return en;
    if(language==='es')return es ?? translated(en,'es');
    if(language==='fr')return fr ?? translated(en,'fr');
    return de;
  }
  function title(id,language,englishTitle) {
    if(id.startsWith('country_') && ['es','fr'].includes(language)) {
      if(!countries.has(language))countries.set(language,new Intl.DisplayNames([language],{type:'region'}));
      return countries.get(language).of(id.slice(8).toUpperCase());
    }
    return ['es','fr'].includes(language)?translated(englishTitle,language):englishTitle;
  }
  return Object.freeze({codes,names,text,title,add});
})();
