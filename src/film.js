// The scroll film: plays the frames as the page moves, and recolours the nails.
export function beats(){const s=document.querySelector('.stage'),b=[...document.querySelectorAll('.beat')];
  const go=()=>{const r=s.getBoundingClientRect(),h=r.height-innerHeight,p=h>0?Math.min(.999,Math.max(0,-r.top/h)):0,i=Math.floor(p*b.length);b.forEach((x,j)=>x.classList.toggle('on',i===j))};
  go();addEventListener('scroll',go,{passive:true});addEventListener('resize',go)}

// Real footage driven by scroll. Each film/clip<n>.json holds 48 WebP frames as base64.
// Scrolling moves through the clip and wipes to the next; between scrolls the hands keep moving.
export function film({clips=3,frames=48,tint=false}={}){
  const sec=document.querySelector('.stage'),cv=sec.querySelector('canvas'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const im=[],sheets=[];let shade=null,seen=true,last='';
  const load=c=>{if(im[c])return;im[c]=[];fetch(`film/clip${c}.json`).then(r=>r.json()).then(l=>{const pic=d=>{const x=new Image();x.onload=()=>{last=''};x.src='data:image/webp;base64,'+d;return x};(l.frames||l).forEach((d,i)=>im[c][i]=pic(d));if(l.gate)sheets[c]=pic(l.gate)}).catch(()=>{im[c]=null})};
  load(0);const rest=()=>{for(let c=1;c<clips;c++)load(c)};addEventListener('load',()=>setTimeout(rest,900));addEventListener('scroll',rest,{once:true,passive:true});
  const size=()=>{const d=Math.min(devicePixelRatio,1.75);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;last=''};size();addEventListener('resize',size);
  const near=(c,i)=>{const a=im[c];if(!a)return -1;for(let k=0;k<frames;k++)for(const j of[i-k,i+k])if(a[j]?.complete&&a[j].naturalWidth)return j;return -1};
  function clip(c,i,zoom){i=near(c,i);if(i<0)return;const W=cv.width,H=cv.height,k=Math.max(W/800,H/900)*zoom,w=800*k,h=900*k,x=(W-w)/2,y=(H-h)/2;g.drawImage(im[c][i],x,y,w,h);
    const f=shade&&sheets[c]?.complete&&sheets[c].naturalWidth&&safe(im[c][i],sheets[c],i,c);if(f)g.drawImage(f,x,y,w,h)}
  const safe=(a,b,i,c)=>{try{return recolour(a,b,i,shade,c===0)}catch(e){console.warn('Shade preview off',e);return null}};
  const pong=v=>{const n=frames-1,m=v%(2*n);return Math.round(m>n?2*n-m:m)};
  function frame(p,t){const v=Math.min(p,.9999)*clips,c=Math.floor(v),l=v-c,i=pong(l*30+t*9),e=c<clips-1?Math.max(0,(l-.84)/.16):0,key=[c,i,l.toFixed(3),shade,near(c,i)].join();if(key===last&&!e)return;last=key;
    clip(c,i,1.02+l*.1);if(e){const s=e*e*(3-2*e),h=cv.height;g.save();g.beginPath();g.rect(0,h*(1-s),cv.width,h*s);g.clip();clip(c+1,pong(t*9),1.02);g.restore()}}
  const prog=()=>{const b=sec.getBoundingClientRect(),h=b.height-innerHeight;return h>0?Math.min(1,Math.max(0,-b.top/h)):0};let cur=0,hold=false;
  let beat=0;const paint=t=>{beat=performance.now();{const q=sec.getBoundingClientRect();seen=q.bottom>0&&q.top<innerHeight}if(seen){cur+=(prog()-cur)*(calm?1:.16);frame(calm?0:cur,calm?0:t/1000)}};
  const tick=t=>{if(hold)return;requestAnimationFrame(tick);paint(t)};requestAnimationFrame(tick);
  setInterval(()=>{if(!hold&&performance.now()-beat>250)paint(performance.now())},120); // keeps playing if the browser pauses animation frames
  window.__shot=(p,t=1)=>{hold=true;last='';frame(p,t)};
  const band=document.querySelector('.shots');if(band&&!calm){const f=()=>{const r=band.getBoundingClientRect();band.style.setProperty('--s',Math.min(1,Math.max(0,1-(r.bottom)/(innerHeight+r.height))))};f();addEventListener('scroll',f,{passive:true})}
  return h=>{shade=h;last='';if(!hold)paint(performance.now())}
}

// Repaints only the polish. For every pixel it splits the red polish into base colour and shine,
// swaps the base colour and keeps the shine, so edges and reflections come from the real footage.
let gl,loc;
function recolour(img,gate,i,hex,glow){
  if(gl===null)return null;
  if(!gl){
    const c=document.createElement('canvas');c.width=800;c.height=900;gl=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return gl=null;
    const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D f,m;uniform vec2 cell;uniform vec3 shade;uniform float glow;
      void main(){vec3 c=texture2D(f,v).rgb;vec2 k0=clamp(v,vec2(.004),vec2(.996));vec4 q=texture2D(m,(cell+k0)/vec2(8.,6.));
      float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),sat=(hi-lo)/max(hi,.001),red=step(hi-.004,c.r);
      // edge pixels are part polish, part skin: take out only the red that polish added, then add the new shade in the same amount
      float s=min(c.g,c.b),base=mix(.27,.12,q.g),e=max(0.,(c.r-s)-base*hi)/(1.-base)*red*q.r,cover=smoothstep(.3,.58,sat);
      float d=min(e/.7,1.25),lum=dot(shade,vec3(.3,.6,.1));d=mix(d,pow(d,mix(1.,.5,lum)),cover);
      vec3 r0=c-e*vec3(1.,0.,.21);r0.r=max(r0.r,min(c.r,s*(1.+.17*(1.-cover))));r0.b=max(r0.b,r0.g*.94);
      // polish is far redder than the glow it throws on nearby skin: only polish takes the shade, the glow goes back to skin tone
      float D=c.r-s,warm=glow*smoothstep(-.14,-.02,(c.g-c.b)/max(D,.02))*smoothstep(.1,.16,D)*(1.-smoothstep(.4,.48,D));q.g*=(1.-warm)*max(smoothstep(.2,.32,D),smoothstep(.5,.66,s));
      float pale=smoothstep(.45,.75,lum)*smoothstep(.6,.85,shade.r),on=max(smoothstep(.29+.09*warm-.12*pale,.43+.04*warm-.14*pale,D),q.g*smoothstep(.1,.24,D));
      vec3 sk=c;if(red>.5){sk.r=min(c.r,max(max(c.g,c.b)*1.2,hi*.94));sk.g=max(c.g,sk.r*.79);sk.b=max(c.b,sk.r*.75);}
      // where polish blends into skin at its edge, use the full shade so no grey outline is left
      vec3 pol=mix(min(r0+d*shade,1.),min(shade*pow(.66,mix(1.,.45,lum))+.07,1.),(1.-q.g)*(1.-smoothstep(.62,.8,sat)));
      vec3 o=mix(sk,pol,max(on,q.g*(1.-step(.1,D))));
      // first clip: every nail has its own solid outline, so fill it and keep only the white of the shine
      if(glow>.5){float w=smoothstep(.3,.85,s),k=pow(clamp((c.r-s*.6)/.68,.35,1.15),mix(1.,.6,lum));o=mix(sk,min(mix(shade*k+vec3(s*.22),vec3(min(s*1.06,1.)),w),1.),texture2D(m,(cell+k0)/vec2(8.,6.)).g);}
      gl_FragColor=vec4(o*q.r,q.r);}`));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('Shade preview off',gl.getAttachedShaders(p).map(x=>gl.getShaderInfoLog(x)).join(' '));return gl=null}gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const A=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(A);gl.vertexAttribPointer(A,2,gl.FLOAT,false,0,0);
    loc={cell:gl.getUniformLocation(p,'cell'),shade:gl.getUniformLocation(p,'shade'),glow:gl.getUniformLocation(p,'glow'),t:[0,1].map(n=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}),gate:null};
    gl.uniform1i(gl.getUniformLocation(p,'f'),0);gl.uniform1i(gl.getUniformLocation(p,'m'),1);
  }
  const up=(n,x)=>{gl.activeTexture(gl.TEXTURE0+n);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,x)};
  up(0,img);if(loc.gate!==gate){up(1,gate);loc.gate=gate}
  gl.uniform1f(loc.glow,glow?1:0);gl.uniform2f(loc.cell,i%8,i>>3);const n=parseInt(hex.slice(1),16);gl.uniform3f(loc.shade,(n>>16)/255,(n>>8&255)/255,(n&255)/255);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);return gl.canvas;
}
