'use strict';

window.KopfAvatarDetails = (() => {
  const edges = ['round', 'square', 'cat'];
  const beards = ['moustache', 'beard', 'stubble'];
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

  function colour(value, fallback) {
    const hex = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  }
  function shade(a, b, amount, alpha=1) {
    const channels = a.map((v, i) => Math.round(v + (b[i] - v) * amount));
    return 'rgba(' + channels.join(',') + ',' + alpha + ')';
  }
  function noiseSource(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function freckles(g, f, skin) {
    const random = noiseSource(1108);
    const umber = [87, 42, 22];
    const ink = shade(skin,umber,.70);
    g.save();
    g.fillStyle = ink;
    for (const side of [-1,1]) {
      const centre = f.nx + side*.47;
      // The denser patch starts on the apples of the cheeks and fades outwards.
      for(let i=0;i<13;i++) {
        const a = i * 2.4 + (side===1?.4:0);
        const r = Math.sqrt((i+.35)/13);
        const x = centre + .265*r*Math.cos(a) + (random()-.5)*.032;
        const y = f.ny*.65 + .12*r*Math.sin(a) + (random()-.5)*.035;
        g.globalAlpha = .44 + random()*.37;
        const size = .011 + random()*.011;
        g.beginPath(); g.ellipse(x,y,size,size*(.77+.2*random()),a*.12,0,Math.PI*2); g.fill();
      }
    }
    for (const [x,y,r] of [[-.19,-.04,.013],[-.12,.025,.012],[.07,-.01,.016],[.16,-.058,.01]]) {
      g.globalAlpha=.6; g.beginPath();g.arc(f.nx+x,f.ny*.70+y,r,0,Math.PI*2);g.fill();
    }
    g.restore();
  }

  function jaw(g, f) {
    const cx=f.mx, width=f.faceWidth*.43, chin=f.chin, lower=chin-f.my;
    // The inside edge is a U beneath the lower lip and across the outer cheeks.
    const top=f.ny+(f.my-f.ny)*.10;
    const lipWidth = Math.min(width*.69,.69);
    g.beginPath();
    g.moveTo(cx-width,top);
    g.bezierCurveTo(cx-width*.94,chin-lower*.45,cx-width*.55,chin+.035,cx,chin+.03);
    g.bezierCurveTo(cx+width*.57,chin+.035,cx+width*.96,chin-lower*.47,cx+width,top+.018);
    g.bezierCurveTo(cx+width*.83,top+.22,cx+lipWidth*.98,f.my+.025,cx+lipWidth*.80,f.my+lower*.39);
    g.bezierCurveTo(cx+lipWidth*.55,f.my+lower*.55,cx+lipWidth*.24,f.my+lower*.59,cx,f.my+lower*.59);
    g.bezierCurveTo(cx-lipWidth*.32,f.my+lower*.60,cx-lipWidth*.60,f.my+lower*.54,cx-lipWidth*.83,f.my+lower*.35);
    g.bezierCurveTo(cx-lipWidth*.99,f.my+.005,cx-width*.86,top+.21,cx-width,top);
    g.closePath();
  }
  function beard(g, f, hair, skin, stubble) {
    const dark=[24,17,21], light=[255,228,184];
    g.save();
    jaw(g,f);
    const body=g.createLinearGradient(f.mx-.8,f.ny,f.mx+.55,f.chin+.18);
    if(stubble){
      body.addColorStop(0,shade(skin,hair,.42,.10));
      body.addColorStop(.46,shade(skin,hair,.53,.27));
      body.addColorStop(1,shade(skin,hair,.64,.20));
    }else{
      body.addColorStop(0,shade(hair,light,.30));
      body.addColorStop(.34,shade(hair,light,.11));
      body.addColorStop(.67,shade(hair,dark,.15));
      body.addColorStop(1,shade(hair,dark,.4));
    }
    g.fillStyle=body;g.fill();g.save();g.clip();g.lineCap='round';
    const random=noiseSource(34831), width=f.faceWidth*.43;
    if(!stubble){
      // Soft light from the left wraps around the cheek and fades into the lower jaw.
      const softbox=g.createRadialGradient(f.mx-width*.62,f.my+.05,.01,f.mx-width*.62,f.my+.05,width*.82);
      softbox.addColorStop(0,shade(hair,light,.55,.49));softbox.addColorStop(1,shade(hair,light,.55,0));
      g.fillStyle=softbox;g.fillRect(f.mx-width,f.ny,width*2,f.chin-f.ny+.05);
    }
    for(let i=0;i<(stubble?660:1270);i++){
      const lateral=(random()*2-1);
      const x=f.mx+lateral*width, y=f.ny+random()*(f.chin-f.ny+.04);
      // Strands on the cheek sweep toward the chin; centre strands fall straighter.
      const len=(stubble?.013:.027)+random()*(stubble?.022:.068);
      const sweep=(-lateral*.65+(random()-.5)*.55)*len;
      g.lineWidth=(stubble?.008:.011)+random()*.010;
      g.strokeStyle=random()<.64?shade(hair,dark,random()*.45,stubble?.47:.58):shade(hair,light,.17+random()*.32,stubble?.36:.5);
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+sweep*.20,y+len*.57,x+sweep,y+len);g.stroke();
    }
    g.restore();
    // Break the upper edge into individual tapered hairs instead of a solid painted line.
    const lip=Math.min(width*.69,.69), lower=f.chin-f.my, top=f.ny+(f.my-f.ny)*.10;
    function cubic(a,b,c,d,t){
      const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;
    }
    for(const side of [-1,1]){
      for(let i=0;i<(stubble?48:145);i++){
        const t=random(), u=t<.52?t/.52:(t-.52)/.48;
        const offset=t<.52?cubic(width,width*.83,lip*.98,lip*.8,u):cubic(lip*.8,lip*.55,lip*.24,0,u);
        const y=t<.52?cubic(top,top+.22,f.my+.025,f.my+lower*.39,u):cubic(f.my+lower*.39,f.my+lower*.55,f.my+lower*.59,f.my+lower*.59,u);
        const x=f.mx+side*offset, r=random();
        const strand=stubble?.010+r*.011:.022+r*.027;
        g.strokeStyle=shade(hair,dark,.24,.14+random()*(stubble?.33:.56));
        g.lineWidth=.007+random()*.009;g.lineCap='round';
        g.beginPath();g.moveTo(x-side*strand*.3,y-strand);g.quadraticCurveTo(x,y-strand*.28,x-side*strand*.28,y+strand*.5);g.stroke();
      }
    }
    g.restore();
  }
  function moustache(g, f, hair) {
    const centreX = f.nx*.4+f.mx*.6;
    const gap = Math.max(.15,f.my-f.ny);
    const y = f.ny + gap*.32;
    const spread = Math.min(.51, .21*f.faceWidth);
    const depth = clamp(gap*.30,.054,.11);
    const random = noiseSource(923);
    for(const side of [-1,1]){
      g.save();g.translate(centreX,y);g.scale(side,1);
      g.beginPath();
      g.moveTo(-.014,.018);
      g.bezierCurveTo(.065,-depth*.64,spread*.42,-depth*1.02,spread*.70,-depth*.32);
      g.bezierCurveTo(spread*.84,0,spread*.94,depth*.11,spread, -depth*.28);
      g.bezierCurveTo(spread*.90,depth*1.16,spread*.49,depth*1.38,spread*.26,depth*.76);
      g.quadraticCurveTo(.045,depth*.48,-.014,.018);g.closePath();
      const mid=g.createLinearGradient(0,-depth,0,depth*1.2);
      mid.addColorStop(0,shade(hair,[255,224,182],.24));
      mid.addColorStop(.42,shade(hair,[255,224,182],.09));
      mid.addColorStop(1,shade(hair,[22,15,19],.42));
      g.fillStyle=mid;g.fill();g.clip();g.lineCap='round';
      for(let i=0;i<102;i++){
        const sx=random()*spread, sy=(random()*2-.8)*depth;
        g.strokeStyle=random()<.48?shade(hair,[245,213,167],.35,.64):shade(hair,[28,20,19],.5,.57);
        g.lineWidth=.008+random()*.007;
        g.beginPath();g.moveTo(sx,sy);
        g.quadraticCurveTo(sx+.023,sy-.008,sx+.05+random()*.055,sy+.015*(1-2*sx/spread));g.stroke();
      }
      g.restore();
    }
  }

  function lensPath(g, shape, side) {
    // Each lens is drawn from its centre, positive x pointing towards the temple.
    g.beginPath();
    if(shape==='round'){
      g.ellipse(0,.005,.456,.411,-side*.045,0,Math.PI*2);
    }else if(shape==='square'){
      const w=.455,h=.343;
      g.moveTo(-w+.12,-h);
      g.bezierCurveTo(-.08,-h-.034,.21,-h-.048,w-.10,-h+.006);
      g.quadraticCurveTo(w+.025,-h+.023,w+.005,-h+.15);
      g.lineTo(w-.030,h-.125);g.quadraticCurveTo(w-.039,h,w-.17,h+.008);
      g.quadraticCurveTo(-.01,h+.04,-w+.14,h);
      g.quadraticCurveTo(-w+.056,h-.003,-w+.035,h-.11);
      g.lineTo(-w,-h+.14);g.quadraticCurveTo(-w-.017,-h+.017,-w+.12,-h);
    }else{
      g.moveTo(-.442,-.164);
      g.bezierCurveTo(-.26,-.37,.11,-.39,.504,-.443);
      g.bezierCurveTo(.478,-.205,.414,.106,.284,.227);
      g.bezierCurveTo(.10,.395,-.16,.378,-.320,.217);
      g.bezierCurveTo(-.417,.12,-.454,-.033,-.442,-.164);
    }
    g.closePath();
  }
  function frameStroke(g, trace, width) {
    const metal=g.createLinearGradient(-.2,-.44,.27,.39);
    metal.addColorStop(0,'#705540');metal.addColorStop(.23,'#ad8b70');
    metal.addColorStop(.36,'#584449');metal.addColorStop(.63,'#302c3a');metal.addColorStop(1,'#674d41');
    g.save();g.translate(.007,.017);trace();g.strokeStyle='rgba(62,37,35,.30)';g.lineWidth=width+.014;g.stroke();g.restore();
    trace();g.strokeStyle='#382e38';g.lineWidth=width;g.stroke();
    trace();g.strokeStyle=metal;g.lineWidth=width*.69;g.stroke();
  }
  function glasses(g,f,shape) {
    g.save();
    g.lineJoin='round';g.lineCap='round';
    const rim=shape==='cat'?.077:shape==='square'?.067:.053;
    const outer=clamp(f.faceWidth*.5-.035,.94,1.30);
    for(const side of [-1,1]){
      g.save();g.translate(side<0?0:1,0);g.scale(side,1);
      const end=outer-.5;
      const arm=()=>{g.beginPath();g.moveTo(.398,-.17);g.quadraticCurveTo(.52,-.22,end,-.218);};
      frameStroke(g,arm, rim*.79);
      g.restore();
    }
    for(const side of [-1,1]){
      g.save();g.translate(side<0?0:1,0);g.scale(side,1);
      const trace=()=>lensPath(g,shape,side);
      trace();
      const lens=g.createLinearGradient(-.23,-.42,.24,.44);
      lens.addColorStop(0,'rgba(215,241,255,.31)');
      lens.addColorStop(.34,'rgba(230,250,255,.075)');
      lens.addColorStop(.66,'rgba(186,221,248,.026)');
      lens.addColorStop(1,'rgba(106,143,194,.13)');
      g.fillStyle=lens;g.fill();
      g.save();g.clip();
      const sheen=g.createLinearGradient(-.22,-.32,.19,.12);
      sheen.addColorStop(0,'rgba(255,255,255,.04)');
      sheen.addColorStop(.48,'rgba(255,255,255,.23)');
      sheen.addColorStop(.68,'rgba(255,255,255,.08)');
      sheen.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=sheen;g.beginPath();
      g.moveTo(-.48,-.305);g.lineTo(.18,-.46);g.lineTo(-.44,.17);g.closePath();g.fill();
      g.restore();
      frameStroke(g,trace,rim);
      g.strokeStyle='rgba(255,237,217,.78)';g.lineWidth=rim*.19;
      g.beginPath();
      if(shape==='round'){
        g.ellipse(0,.005,.456,.411,-side*.045,Math.PI*1.20,Math.PI*1.56);
      }else if(shape==='square'){
        g.moveTo(-.32,-.344);g.quadraticCurveTo(-.13,-.362,.07,-.364);
      }else{
        g.moveTo(-.27,-.288);g.quadraticCurveTo(-.12,-.366,.05,-.372);
      }
      g.stroke();
      const hinge=shape==='cat'?.455:.418;
      g.beginPath();g.arc(hinge,shape==='cat'?-.30:-.18,.016,0,Math.PI*2);
      g.fillStyle='#ddc9ae';g.fill();
      g.restore();
    }
    const bridge=()=>{g.beginPath();g.moveTo(.437,-.116);g.bezierCurveTo(.467,-.174,.532,-.174,.563,-.116);};
    frameStroke(g,bridge,rim*.79);
    g.restore();
  }

  function draw(ctx, profile, landmarks) {
    if (!ctx || !profile || !landmarks) return;
    if (!edges.includes(profile.glasses) && !beards.includes(profile.facialHair) && !profile.freckles) return;
    const {lx,ly,rx,ry,nx,ny,mx,my,faceWidth,chinY}=landmarks;
    if (![lx,ly,rx,ry,nx,ny,mx,my,faceWidth,chinY].every(Number.isFinite)) return;
    const dx=rx-lx, dy=ry-ly, squared=dx*dx+dy*dy;
    if (squared < .0001 || faceWidth<=0) return;
    const local=(x,y)=>[((x-lx)*dx+(y-ly)*dy)/squared,((y-ly)*dx-(x-lx)*dy)/squared];
    const [noseX,noseY]=local(nx,ny), [mouthX,mouthY]=local(mx,my);
    const f={nx:noseX,ny:noseY,mx:mouthX,my:mouthY,
      faceWidth:clamp(faceWidth/Math.sqrt(squared),1.85,3.15),
      chin:Math.max(mouthY+.20,local(mx,chinY)[1])};
    const skin=colour(profile.skin,'#dca47c'), hair=colour(profile.hairColor,'#4a302c');
    ctx.save();
    try {
      // The host scales the context to one unit per full portrait width/height.
      // Working in eye-distance units keeps rims and facial hair aligned as the face warps.
      ctx.transform(dx,dy,-dy,dx,lx,ly);
      if(profile.freckles) freckles(ctx,f,skin);
      if(profile.facialHair==='beard' || profile.facialHair==='stubble') beard(ctx,f,hair,skin,profile.facialHair==='stubble');
      if(profile.facialHair==='beard' || profile.facialHair==='moustache') moustache(ctx,f,hair);
      if(edges.includes(profile.glasses)) glasses(ctx,f,profile.glasses);
    } finally {ctx.restore();}
  }
  return Object.freeze({draw});
})();
