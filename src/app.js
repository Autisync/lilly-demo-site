import { beats, film } from './film.js';
const $=s=>document.querySelector(s),el=(t,p={})=>Object.assign(document.createElement(t),p),gbp=n=>'£'+(Number.isInteger(n)?n:n.toFixed(2));
// The names match the services in the CRM: "Book" opens the booking section on that one.
// Prices from the salon's own website, checked 23 December 2026. now = everyone, first = new customers.
const S=[
 {c:'Nails',n:'BIAB, dip gel or Shellac',now:null,first:22,d:'Strengthening overlay or colour on your own nails.'},
 {c:'Nails',n:'BIAB or dip gel, plus gel toes',now:45,d:'Hands and toes together. Saves £13.'},
 {c:'Nails',n:'Nail extensions, plus gel toes',now:52,d:'Full set or infill, with toes at half price.'},
 {c:'Nails',n:'Spa pedicure with free Shellac',now:35,d:'Hard skin, exfoliation and massage, in the massage chair.'},
 {c:'Lashes',n:'Classic lash extensions',now:46,first:39,d:'Full set. Infills from £25.'},
 {c:'Lashes',n:'Russian volume or hybrid lashes',now:49,first:45,d:'Full set. Infills from £29.'},
 {c:'Lashes',n:'Wispy lash extensions',now:47,first:42,d:'Natural and weightless. Infills from £27.'},
 {c:'Lashes',n:'LVL lash lift with tint',now:39,first:29,d:'A lift and tint for your own lashes.'},
 {c:'Brows',n:'Brow lamination',now:null,first:19,d:'Brows lifted and set into shape.'},
 {c:'Brows',n:'Ombre brows, shape and tint',now:null,first:19,d:'Shaped, tinted and softly shaded.'},
 {c:'Face and body',n:'Tailor-made facial',now:32.5,d:'Limited offer, usually £45.'},
 {c:'Face and body',n:'Hollywood or Brazilian wax',now:null,first:22,d:'Add an underarm wax for £37 together.'}];
const CATS=[...new Set(S.map(s=>s.c))];let cat='Nails';
function menu(focus){
 $('#cats').replaceChildren(...CATS.map(c=>{const k=el('button',{type:'button',textContent:c});k.setAttribute('aria-pressed',c===cat);k.onclick=()=>{cat=c;menu(true)};return k}));
 if(focus)$('#cats [aria-pressed=true]').focus({preventScroll:true});
 $('#menu').replaceChildren(...S.filter(s=>s.c===cat).map(s=>{const li=el('li'),t=el('div'),p=el('div',{className:'pr'}),k=el('button',{type:'button',className:'btn sm',textContent:'Book'});
  t.append(el('h3',{textContent:s.n}),el('p',{textContent:s.d}));
  if(s.first!=null)p.append(el('b',{textContent:gbp(s.first)}),el('span',{textContent:s.now==null?'new customers':`new customers, then ${gbp(s.now)}`}));else p.append(el('b',{textContent:gbp(s.now)}));
  k.setAttribute('aria-label','Book '+s.n);k.setAttribute('data-book',s.n);li.append(t,p,k);return li}))}
menu();
const lon=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/London'})),h=lon.getHours()+lon.getMinutes()/60,wd=lon.getDay(),hol=[1125,1126,1].includes(lon.getMonth()*100+lon.getDate()),isOpen=wd>1&&!hol&&h>=10&&h<(wd===6?18:18.5);
$('#open').textContent=isOpen?`Open now until ${wd===6?'6pm':'6:30pm'}`:'Closed now. Book online any time.';

// The loyalty card
let n=4;const st=$('#stamps'),card=()=>{st.replaceChildren(...Array.from({length:10},(_,i)=>el('span',{className:i<n?'on':'',textContent:i<n?'✓':i===4?'Half price brows':i===9?'Free':''})));$('#say').textContent=n>=10?'Free Shellac earned.':n===5?'Half price brows earned.':`${10-n} more ${n===9?'visit':'visits'} to a free Shellac.`;$('#stamp').textContent=n>=10?'Start a new card':'Add a visit'};card();$('#stamp').onclick=()=>{n=n>=10?0:n+1;card()};

// The film and the colours to try on
beats();const set=film({clips:1,tint:true}),sw=$('.sw');
[['Lilly turquoise','#35c9c0'],['Cherry',null,'#c8143c'],['Tangerine','#ff5a1f'],['Plum','#6b1d7a'],['Cobalt','#1f3fd6'],['Ink','#17121a']].forEach(([nm,h,c],i)=>{const k=el('button',{type:'button',ariaLabel:nm});k.style.setProperty('--c',c||h);k.setAttribute('aria-pressed',!i);k.onclick=()=>{[...sw.children].forEach(x=>x.setAttribute('aria-pressed',x===k));$('#shade').textContent=nm;set(h)};sw.append(k)});set('#35c9c0');

