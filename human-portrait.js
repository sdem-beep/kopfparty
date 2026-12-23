'use strict';

// Recolour the individually illustrated materials and gently reshape each face at its own landmarks.
window.KopfHumanPortrait = (() => {
  const size=216;
  const styles=['short','long','wavy','curly','afro','braids','bun','bald','pixie','sidepart','hijab','buzzcut'];
  // Left iris, right iris, and centre of the smile in each square of the studio sheet.
  const diverseAnchors=[
    [.414,.469,.612,.466,.519,.663],[.401,.474,.612,.470,.511,.655],[.408,.475,.617,.468,.522,.655],
    [.410,.469,.617,.462,.522,.650],[.418,.515,.617,.509,.524,.686],[.407,.454,.615,.451,.519,.637],
    [.413,.520,.612,.515,.516,.691],[.396,.447,.607,.444,.502,.648],[.399,.485,.633,.479,.523,.664],
    [.408,.456,.617,.454,.518,.659],[.395,.462,.618,.457,.512,.649],[.396,.447,.607,.444,.502,.648]
  ];
  const faces={oval:[1,1,0],round:[1.07,.95,.05],angular:[1,.99,.14],heart:[1.035,1.02,-.16],
    wide:[1.14,.98,.08],long:[.93,1.10,-.01]};
  const eyes={almond:[1,.84,.025],round:[1.02,1.16,0],soft:[.95,.95,-.03],narrow:[1.02,.68,.01],
    upturned:[1,.9,.20],downturned:[.99,.9,-.20]};
  const noses={soft:[1,.96,0],round:[1.17,.9,.005],straight:[.87,1.16,-.003],
    wide:[1.32,.94,.003],button:[.87,.78,-.005],defined:[.95,1.23,.006]};
  const mouths={smile:[1,1,.006],soft:[.91,.73,-.004],full:[1.04,1.16,-.002],
    bow:[.88,1.05,.004],wide:[1.19,.89,.006],small:[.77,.76,0]};
  const brows={soft:[1,1,0,0],straight:[1,.70,0,.003],arched:[.98,1.13,.14,-.014],
    bold:[1.10,1.30,0,.001],angled:[1.03,1.06,.24,-.003]};
  const wearsHijab=p=>p.gender!=='male' && p.headwear==='hijab';
  const index=p=>Math.max(0,styles.indexOf(wearsHijab(p)?'hijab':p.hair));
  const clamp=v=>Math.min(1,Math.max(0,v));
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

  const sheets={
    diverse:{src:'assets/human-studio.webp',anchors:diverseAnchors},
    female:{src:'assets/human-studio-female.webp',anchors:[
      [.414,.468,.610,.467,.517,.658],[.406,.469,.608,.467,.515,.658],[.414,.472,.613,.468,.525,.658],
      [.415,.468,.612,.464,.523,.658],[.421,.497,.613,.492,.521,.677],[.411,.458,.609,.455,.515,.647],
      [.416,.498,.610,.494,.518,.678],[.402,.460,.606,.455,.506,.653],[.412,.469,.620,.466,.517,.659],
      [.411,.461,.613,.456,.519,.659],[.404,.461,.611,.456,.515,.654],[.402,.460,.606,.455,.506,.653]
    ]},
    male:{src:'assets/human-studio-male.webp',anchors:[
      [.413,.449,.605,.447,.522,.657],[.407,.448,.596,.448,.511,.657],[.408,.449,.595,.447,.506,.657],
      [.405,.448,.594,.448,.510,.656],[.415,.458,.601,.457,.518,.662],[.408,.444,.597,.448,.506,.657],
      [.408,.453,.593,.457,.506,.660],[.403,.443,.598,.446,.495,.657],[.415,.443,.602,.446,.513,.659],
      [.407,.445,.596,.445,.507,.660],[.404,.443,.593,.444,.510,.655],[.403,.443,.598,.446,.495,.657]
    ]}
  };
  const sheetFor=p=>sheets[p.gender]||sheets.diverse;
  const anchorFor=p=>sheetFor(p).anchors[index(p)];

  function headWidth(y,face){
    const jaw=clamp(1-Math.abs(y-.72)/.25);
    return 1+(face[0]-1)*clamp(1-Math.abs(y-.52)/.51)+face[2]*jaw*jaw;
  }
  function forwardY(y,face){
    return y+(y-.46)*(face[1]-1)*clamp(1-Math.abs(y-.56)/.47);
  }
  function landmarks(p){
    const face=faces[p.face]||faces.oval,[lx,ly,rx,ry,mx,my]=anchorFor(p);
    const nx=(lx+rx)/2, ny=(ly+ry)/4+my/2-.003;
    const projectX=(x,y)=>.5+(x-.5)*headWidth(y,face);
    return {lx:projectX(lx,ly),ly:forwardY(ly,face),rx:projectX(rx,ry),ry:forwardY(ry,face),
      nx:projectX(nx,ny),ny:forwardY(ny,face)+(noses[p.nose]||noses.soft)[2],
      mx:projectX(mx,my),my:forwardY(my,face),chinY:forwardY(my+.139,face),faceWidth:.59*headWidth(.67,face)};
  }

  // A gradient map keeps occlusion and highlights from the render even on very dark materials.
  function material(hex, mid, lightness, warmth, highlight){
    const base=rgb(hex), light=[255,249,245], shadow=base.map((v,i)=>v*[.13,.105,.15][i]);
    const shine=blend(base,light,highlight);
    const stops=[[0,shadow],[mid*.48,base.map((v,i)=>v*[.49,.45,.47][i])],[mid,base],
      [mid+(255-mid)*.70,blend(base,shine,.62)],[255,shine]];
    const map=new Uint8ClampedArray(768);
    for(let i=0;i<256;i++){
      const tone=Math.max(0,Math.min(255,i*lightness));
      let j=0;while(j<stops.length-2&&tone>stops[j+1][0])j++;
      const [x,a]=stops[j],[y,b]=stops[j+1],f=clamp((tone-x)/(y-x));
      for(let c=0;c<3;c++)map[i*3+c]=a[c]+(b[c]-a[c])*f+(c===0?warmth:0)*(1-Math.abs(2*f-1));
    }
    return map;
  }
  function region(dx,dy,rx,ry){
    return clamp(4*(1-dx*dx/(rx*rx)-dy*dy/(ry*ry)));
  }
  function colourCell(p,raw,n,anchor){
    const skin=material(p.skin,174,1,2,.48), hair=material(p.hairColor,105,1,0,.68),
      shirt=material(p.outfitColor,157,1,0,.70), wrap=material(p.headwearColor,100,1,0,.67),
      iris=material(p.eyeColor,87,1,0,.83);
    const result=new Uint8ClampedArray(raw.length);
    const [lx,ly,rx,ry,mx,my]=anchor;
    const lipLight=.67+.33*rgb(p.skin)[0]/255;
    for(let i=0;i<raw.length;i+=4){
      const alpha=raw[i+3];if(!alpha)continue;
      const r=raw[i],g=raw[i+1],b=raw[i+2];
      const x=((i/4)%n+.5)/n,y=(Math.floor(i/(4*n))+.5)/n;
      const left=x<(lx+rx)/2;
      const eye=region(x-(left?lx:rx),y-(left?ly:ry),.099,.071);
      const mouth=region(x-mx,y-my,.123,.062);
      const lum=Math.min(255,Math.round(r*.27+g*.56+b*.17));
      let palette=null, preserve=0, mouthLight=1;
      if(wearsHijab(p)&&b>g*1.17&&r>g*1.09&&b>r*1.08)palette=wrap;
      else if(b>r*1.12&&b>g*1.14)palette=hair;
      else if(eye && g>b*1.21 && g>r*.94)palette=iris;
      else if(g>r*1.09 && b>r*1.08 && !eye)palette=shirt;
      else if(r>g*1.06 && r>b*1.12){
        palette=skin;
        // Keep the eye whites, eyelashes, natural lips, teeth and deep mouth interior.
        if(eye)preserve=eye*clamp(clamp((b/(g||1)-.73)*5)+clamp((65-lum)/28));
        if(mouth){
          preserve=mouth*Math.max(clamp((b/(g||1)-.65)*5),clamp((.55-g/(r||1))*6));
          if(r>g*1.7)mouthLight=lipLight;
        }
      }
      preserve=clamp(preserve);
      for(let c=0;c<3;c++)result[i+c]=palette?palette[lum*3+c]*(1-preserve)+raw[i+c]*preserve*mouthLight:raw[i+c];
      result[i+3]=alpha;
    }
    return result;
  }

  function falloff(dx,dy,rx,ry){
    const t=1-(dx*dx)/(rx*rx)-(dy*dy)/(ry*ry);
    return t>0?t*t*(3-2*t):0;
  }
  function paint(p,raw,n=size){
    const face=faces[p.face]||faces.oval, eye=eyes[p.eyes]||eyes.almond, nose=noses[p.nose]||noses.soft;
    const mouth=mouths[p.mouth]||mouths.smile, brow=brows[p.brows]||brows.soft;
    const anchor=anchorFor(p),source=colourCell(p,raw,n,anchor),out=new Uint8ClampedArray(source.length);
    const [lx,ly,rx,ry,mx,my]=anchor,nx=(lx+rx)/2,ny=(ly+ry)/4+my/2-.003, eyeMid=(lx+rx)/2;
    for(let row=0;row<n;row++){
      const y=(row+.5)/n;
      let sy=y;sy+=y-forwardY(sy,face);sy+=y-forwardY(sy,face);
      const width=headWidth(sy,face);
      for(let col=0;col<n;col++){
        const sx=.5+((col+.5)/n-.5)/width;
        let u=sx,v=sy;
        const left=sx<eyeMid, ex=left?lx:rx,ey=left?ly:ry, sign=left?-1:1;
        const dx=sx-ex, dy=sy-ey;
        let w=falloff(dx,dy,.124,.090);
        u+=dx*(1/eye[0]-1)*w;
        v+=(dy*(1/eye[1]-1)+sign*dx*eye[2])*w;
        const by=ey-.118, bd=sy-by;
        w=falloff(dx,bd,.124,.067);
        u+=dx*(1/brow[0]-1)*w;
        v+=(bd*(1/brow[1]-1)+sign*dx*brow[2]-brow[3])*w;
        const ndx=sx-nx,ndy=sy-ny;w=falloff(ndx,ndy,.099,.098);
        u+=ndx*(1/nose[0]-1)*w;v+=(ndy*(1/nose[1]-1)-nose[2])*w;
        const mdx=sx-mx,mdy=sy-my;w=falloff(mdx,mdy,.169,.108);
        u+=mdx*(1/mouth[0]-1)*w;v+=(mdy*(1/mouth[1]-1)+mouth[2]*Math.min(1,Math.abs(mdx)*11))*w;
        const px=u*n-.5,py=v*n-.5,x0=Math.floor(px),y0=Math.floor(py);
        if(x0<0||y0<0||x0>=n-1||y0>=n-1)continue;
        const fx=px-x0,fy=py-y0,k=(y0*n+x0)*4,i=(row*n+col)*4;
        for(let c=0;c<4;c++){
          const a=source[k+c]+(source[k+4+c]-source[k+c])*fx;
          const b=source[k+n*4+c]+(source[k+n*4+4+c]-source[k+n*4+c])*fx;
          out[i+c]=a+(b-a)*fy;
        }
      }
    }
    return out;
  }

  const cells=new Map(), rendered=new Map();
  const images=new Map();
  function loadSheet(src){
    if(!images.has(src)){
      const loading=new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>resolve(img);
        img.onerror=()=>reject(new Error('Portrait image unavailable'));
        img.src=src+'?v=13';
      });
      images.set(src,loading);
      loading.catch(()=>images.delete(src));
    }
    return images.get(src);
  }
  function canvas(){
    const node=document.createElement('canvas');node.width=size;node.height=size;return node;
  }
  function sourceCell(img,p){
    const id=index(p),key=sheetFor(p).src+'#'+id;
    if(cells.has(key))return cells.get(key);
    const ctx=canvas().getContext('2d',{willReadFrequently:true});
    const sw=img.naturalWidth/4,sh=img.naturalHeight/3;
    ctx.drawImage(img,(id%4)*sw,Math.floor(id/4)*sh,sw,sh,0,0,size,size);
    const pixels=ctx.getImageData(0,0,size,size).data;
    cells.set(key,pixels);return pixels;
  }
  function baked(p,img){
    const key=[p.gender,index(p),p.skin,p.face,p.eyes,p.nose,p.mouth,p.brows,p.hairColor,
      p.eyeColor,p.outfitColor,p.headwearColor,p.glasses,p.facialHair,p.freckles].join('|');
    if(rendered.has(key))return rendered.get(key);
    const node=canvas(),ctx=node.getContext('2d'),image=ctx.createImageData(size,size);
    image.data.set(paint(p,sourceCell(img,p)));ctx.putImageData(image,0,0);
    ctx.scale(size,size);
    window.KopfAvatarDetails.draw(ctx,p,landmarks(p));
    if(rendered.size>=40)rendered.delete(rendered.keys().next().value);
    rendered.set(key,node);return node;
  }
  // Large rosters can introduce twelve uncached faces at once. Let the browser paint between batches.
  const pending=new Map();
  let frame=0;
  function paintPending(){
    frame=0;
    const start=performance.now();
    const nodes=[...pending.keys()].sort((a,b)=>Number(!!b.closest('[data-char-preview]'))-Number(!!a.closest('[data-char-preview]')));
    for(const node of nodes){
      const img=pending.get(node);pending.delete(node);
      if(!node.isConnected||node.dataset.loaded)continue;
      try{
        const model=baked(JSON.parse(node.dataset.look),img);
        const view=canvas();view.className='kp-human-model';view.setAttribute('aria-hidden','true');
        view.getContext('2d').drawImage(model,0,0);
        node.replaceChildren(view);node.dataset.loaded='true';
      }catch{ /* Keep the editable vector portrait if canvas is unavailable. */ }
      if(performance.now()-start>=8)break;
    }
    if(pending.size)frame=requestAnimationFrame(paintPending);
  }
  if(window.customElements && window.HTMLElement){
    class HumanAvatar extends HTMLElement{
      connectedCallback(){
        if(this.dataset.loaded)return;
        loadSheet(sheetFor(JSON.parse(this.dataset.look)).src).then(img=>{
          if(!this.isConnected||this.dataset.loaded)return;
          pending.set(this,img);
          if(!frame)frame=requestAnimationFrame(paintPending);
        }).catch(()=>{}); // The fallback portrait also works offline if an installation is interrupted.
      }
      disconnectedCallback(){pending.delete(this);}
    }
    window.customElements.define('kp-human-avatar',HumanAvatar);
  }
  return {paint,landmarks};
})();
