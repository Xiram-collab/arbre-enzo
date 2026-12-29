/* ---------- état ---------- */
const S={p:{},racine:SEED.racine,src:'seed'};
const RACINE0=SEED.racine;
let db=null,dl=null,dirty=new Set(),tSave=null,lecture=true,drawer=null,ouvert=null;
let SEUL=false;try{SEUL=localStorage.getItem('aff-seul')==='1'}catch(e){}
const DEF={prenom:'',nom:'',genre:'',metier:'',notes:'',conj:[],
 nais:{d:'',l:''},dec:{mort:false,d:'',l:''},pere:{id:null,lien:'bio'},mere:{id:null,lien:'bio'}};
const norm=o=>{const p=Object.assign({},DEF,o);
 p.nais=Object.assign({d:'',l:''},o.nais||{});p.dec=Object.assign({mort:false,d:'',l:''},o.dec||{});
 p.pere=Object.assign({id:null,lien:'bio'},o.pere||{});p.mere=Object.assign({id:null,lien:'bio'},o.mere||{});
 p.conj=Array.isArray(o.conj)?o.conj.slice():[];p.fr=Array.isArray(o.fr)?o.fr.slice():[];return p};
SEED.gens.forEach(g=>S.p[g.id]=norm(g));
const P=i=>i&&S.p[i],E=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const NOM=p=>((p.prenom||'')+' '+(p.nom||'')).trim()||'Sans nom';
const AN2=s=>{const m=String(s||'').match(/\d{4}/);return m?m[0]:''};const AN3=AN2;
const FEM=p=>p.genre==='F';
function vie(p){const b=AN2(p.nais.d),d=AN2(p.dec.d);
 if(b&&d)return b+' – '+d; if(b&&p.dec.mort)return'né'+(FEM(p)?'e':'')+' en '+b+' †';
 if(b)return'né'+(FEM(p)?'e':'')+' en '+b; if(d)return'† '+d; return p.dec.mort?'†':''}
const nid=()=>'N'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- disposition ---------- */
const W=322,H=118,COLW=404,ROW=136,PAD=46,TOP=150;
let LY={Y:{},G:{},BR:{},cut:{},fr:[],hors:[],maxG:0,h:0,w:0};
var PROF0=4,OUV={};
function layout(){CPL=null;
 const Y={},G={},st=new Set(),cut={};let leaf=0;
 const LIM=(typeof MODE==='undefined'||MODE==='classique'||MODE==='vertical');
 const walk=(id,g)=>{const p=P(id);if(!p||g>19||st.has(id))return null;
  if(Y[id]!=null)return Y[id];st.add(id);
  const ys=[];
  if(!(LIM&&g>=PROF0&&!OUV[id]))[p.pere.id,p.mere.id].forEach(x=>{const y=walk(x,g+1);if(y!=null)ys.push(y)});
  st.delete(id);G[id]=g;
  const y=ys.length?ys.reduce((a,b)=>a+b,0)/ys.length:(++leaf)*ROW;Y[id]=y;return y};
 walk(S.racine,0);
 const r=P(S.racine)||norm({});
 const gps=GPS8();
 const BR={};Object.keys(Y).forEach(i=>BR[i]=-1);
 gps.forEach((gid,k)=>{if(!gid)return;const q=[gid];const seen=new Set();
  while(q.length){const i=q.shift();if(!i||seen.has(i)||!P(i))continue;seen.add(i);
   if(BR[i]===-1||BR[i]==null)BR[i]=k;const p=P(i);q.push(p.pere.id,p.mere.id)}});
 const fr=SEUL?[]:Object.keys(S.p).filter(i=>{if(i===S.racine)return false;const p=P(i);
  return(r.pere.id&&p.pere.id===r.pere.id)||(r.mere.id&&p.mere.id===r.mere.id)})
  .sort((a,b)=>(AN2(P(a).nais.d)||'9999').localeCompare(AN2(P(b).nais.d)||'9999'));
 const atteint=(dep)=>{const A=new Set();let pm=0;
  (function marche(i,g,ch){if(!i||!P(i)||g>19||ch.has(i))return;
   A.add(i);if(g>pm)pm=g;const z=P(i),n2=new Set(ch);n2.add(i);
   marche(z.pere.id,g+1,n2);marche(z.mere.id,g+1,n2)})(dep,0,new Set());
  return {A:A,pm:pm}};
 const vue=atteint(S.racine);
 const base=S.p[RACINE0]?atteint(RACINE0).A:vue.A;
 const hors=Object.keys(S.p).filter(i=>!base.has(i)&&fr.indexOf(i)<0).sort((a,b)=>NOM(P(a)).localeCompare(NOM(P(b))));
 const maxG=Math.max(0,...Object.values(G));
 BRNOM=gps.map(g=>g&&P(g)?snorm(P(g).nom):'\u0000');
 LY={Y,G,BR,cut,fr,hors,maxG,ALL:vue.A,profMax:vue.pm,n:leaf,
  w:PAD*2+maxG*COLW+W,h:Math.max(TOP+leaf*ROW+40,TOP+(Y[S.racine]||0)+H/2+72+Math.max(0,fr.length-1)*130+110)};
}
function GPS8(){const r=P(S.racine)||norm({}),f=P(r.pere.id),m=P(r.mere.id);
 const gp=[f&&f.pere.id,f&&f.mere.id,m&&m.pere.id,m&&m.mere.id],o=[];
 gp.forEach(g=>{const q=P(g);
  if(!q){o.push(null,null);return}
  const a=q.pere&&q.pere.id&&P(q.pere.id)?q.pere.id:null,
        b=q.mere&&q.mere.id&&P(q.mere.id)?q.mere.id:null;
  o.push(a||(b?null:g), b)});
 return o}
const COL=['#1d4ed8','#0ea5e9','#b91c1c','#ea580c','#047857','#65a30d','#6d28d9','#db2777'],SOUCHE='#57534e';
let BRNOM=[];
const snorm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
function bidx(i,d){const b=LY.BR[i];if(b!=null&&b>=0)return b;
 const p=P(i);if(!p)return -1;d=d||0;
 if(d<8){const a=[p.pere&&p.pere.id,p.mere&&p.mere.id];
  for(let n=0;n<2;n++){const q=a[n];if(q&&P(q)){const r=bidx(q,d+1);if(r>=0)return r}}}
 const k=snorm(p.nom);return k?BRNOM.indexOf(k):-1}
const coul=i=>{const j=bidx(i);return j>=0?COL[j]:SOUCHE};
const bcl=i=>{const j=bidx(i);return j>=0?' b'+j:''};

/* ---------- fratrie dépliable sur un ancêtre ---------- */
let FRA=null;
function fratrieHors(id){const p=P(id);if(!p)return [];
 const pe=p.pere&&p.pere.id,me=p.mere&&p.mere.id,dec=p.fr||[];
 return Object.keys(S.p).filter(function(k){if(k===id)return false;
  if(LY.Y&&LY.Y[k]!=null)return false;
  const q=P(k);if(!q)return false;
  if(dec.indexOf(k)>=0||((q.fr||[]).indexOf(id)>=0))return true;
  const a=q.pere&&q.pere.id,b=q.mere&&q.mere.id;
  return (pe&&a===pe)||(me&&b===me)})
 .sort(function(a,b){return (AN2(P(a).nais.d)||'9999').localeCompare(AN2(P(b).nais.d)||'9999')})}
function fraBascule(id){FRA=(FRA===id?null:id);first=false;rend({stable:true})}

function brNom(gid){const g=P(gid);if(!g)return '';return g.nom||NOM(g)}
const X=i=>PAD+(LY.G[i]||0)*COLW+W/2, YY=i=>TOP+LY.Y[i]-ROW/2;

/* ---------- rendu SVG ---------- */
const fit2=(t,fs,mx,k)=>{k=k||.56;t=String(t||'');while(fs>9&&t.length*fs*k>mx)fs-=.5;return fs};
function carte(cx,cy,p,id,sml){
 const w=sml?268:W,h=sml?112:H,c=coul(id),me=id===S.racine,sel=id===ouvert;
 const g=E(p.prenom),s=E((p.nom||'').toUpperCase()),dt=E(vie(p))+(p.dec.mort?' \u2020':''),pl=E(p.nais.l||p.dec.l||'');
 const bj=bidx(id);
 let o='<g class="c b'+(bj<0?'s':bj)+'" data-id="'+E(id)+'">';
 o+='<rect x="'+(cx-w/2)+'" y="'+(cy-h/2)+'" width="'+w+'" height="'+h+'" rx="13" fill="#fff" stroke="'+c+'" stroke-width="'+(sel?6:me?5:sml?2:3)+'"/>';
 if(me)o+='<rect x="'+(cx-w/2)+'" y="'+(cy-h/2)+'" width="'+w+'" height="'+h+'" rx="13" fill="'+c+'" fill-opacity=".09"/>';
 if(sel)o+='<rect x="'+(cx-w/2-7)+'" y="'+(cy-h/2-7)+'" width="'+(w+14)+'" height="'+(h+14)+'" rx="19" fill="none" stroke="'+c+'" stroke-width="2" stroke-dasharray="7 6"/>';
 o+='<text x="'+cx+'" y="'+(cy-(sml?28:26))+'" class="gn" font-size="'+fit2(g,sml?17:19,w-46)+'">'+g+'</text>';
 o+='<text x="'+cx+'" y="'+(cy-(sml?6:2))+'" class="sn" font-size="'+fit2(s,sml?19:22,w-36,.62)+'" fill="'+c+'">'+s+'</text>';
 o+='<text x="'+cx+'" y="'+(cy+(sml?17:22))+'" class="dt" font-size="'+fit2(dt,16,w-26)+'">'+dt+'</text>';
 if(pl)o+='<text x="'+cx+'" y="'+(cy+(sml?36:42))+'" class="pl" font-size="'+fit2(pl,14.5,w-24)+'">'+pl+'</text>';
 if(p.metier&&!sml)o+='<title>'+E(p.metier)+'</title>';
 return o+'</g>'}
/* le premier en-tete suit la personne sur laquelle l'arbre est centre */
const HD0=['Départ','Parents','Grands-parents','Arrière-grands-parents','Trisaïeuls','Quadrisaïeuls','Quinquisaïeuls','6e génération','7e génération','8e génération','9e génération'];
const HD=new Proxy(HD0,{get:function(t,k){
 if(k==='0'||k===0){var r=P(S.racine);return (r&&r.prenom)||'Départ'}
 return t[k]}});
function svgTxt(expo){
 const o=[];
 /* chaque titre se pose juste au-dessus de la fiche la plus haute de SA colonne,
    au lieu de rester tout en haut du dessin : avec beaucoup de generations,
    l'intitule restait loin des personnes qu'il designe. */
 const haut={};
 Object.keys(LY.Y).forEach(function(i){const g=LY.G[i]||0,y=YY(i);
  if(haut[g]==null||y<haut[g])haut[g]=y});
 const plafond=expo?128:34;
 for(let g=0;g<=LY.maxG;g++){const cx=PAD+g*COLW+W/2;
  const yt=Math.max(plafond,(haut[g]!=null?haut[g]:TOP)-H/2-46);
  o.push('<text x="'+cx+'" y="'+yt+'" class="hd">'+E(HD[g]||('Génération '+g))+'</text>');
  o.push('<text x="'+cx+'" y="'+(yt+24)+'" class="hd2">GÉNÉRATION '+g+'</text>');
  /* le reperé pointillé est coupé autour du titre pour ne pas le traverser */
  const a=yt-26,b2=yt+34,bas=LY.h-30;
  if(a>plafond-6)o.push('<line x1="'+cx+'" y1="'+(plafond-6)+'" x2="'+cx+'" y2="'+a+'" class="colv"/>');
  if(b2<bas)o.push('<line x1="'+cx+'" y1="'+b2+'" x2="'+cx+'" y2="'+bas+'" class="colv"/>')}
 Object.keys(LY.Y).forEach(id=>{const p=P(id);if(!p)return;
  const ps=[p.pere.id,p.mere.id].filter(x=>P(x)&&LY.Y[x]!=null);if(!ps.length)return;
  const cx=X(id),cy=YY(id),mid=cx+W/2+(COLW-W)/2,ys=ps.map(x=>YY(x));
  const c0=coul(ps[0]);
  const k0=bcl(ps[0]);
  o.push('<path class="ln'+k0+'" stroke="'+c0+'" d="M'+(cx+W/2)+' '+cy+' H'+mid+'"/>');
  o.push('<path class="ln'+k0+'" stroke="'+c0+'" d="M'+mid+' '+Math.min.apply(0,ys)+' V'+Math.max.apply(0,ys)+'"/>');
  ps.forEach(x=>{const lien=(p.pere.id===x?p.pere.lien:p.mere.lien)||'bio';
   o.push('<path class="ln'+bcl(x)+(lien!=='bio'?' adp':'')+'" stroke="'+coul(x)+'" d="M'+mid+' '+YY(x)+' H'+(X(x)-W/2)+'"/>');
   if(lien!=='bio')o.push('<text x="'+(mid+34)+'" y="'+(YY(x)-9)+'" class="lien">'+(lien==='adopt'?'adoption':'tutelle')+'</text>')})});
 if(LY.fr.length){const bx=X(S.racine),by=YY(S.racine),Y0=by+H/2+16+56,ST=130,CS=coul(S.racine);
  o.push('<path class="ln sb" stroke="'+CS+'" d="M'+(bx-W/2-26)+' '+by+' V'+(Y0+(LY.fr.length-1)*ST)+'"/>');
  o.push('<path class="ln sb" stroke="'+CS+'" d="M'+(bx-W/2-26)+' '+by+' H'+(bx-W/2)+'"/>');
  LY.fr.forEach((id,n)=>{const yy=Y0+n*ST;
   o.push('<path class="ln sb" stroke="'+CS+'" d="M'+(bx-W/2-26)+' '+yy+' H'+(bx-134)+'"/>');
   o.push(carte(bx,yy,P(id),id,true))});
  o.push('<text class="sibl" fill="'+CS+'" transform="translate('+(bx-W/2-36)+' '+((by+Y0+(LY.fr.length-1)*ST)/2)+') rotate(-90)">frères et sœurs</text>')}
 Object.keys(LY.Y).forEach(id=>{const p=P(id);if(p)o.push(carte(X(id),YY(id),p,id,false))});

 /* ---- pastilles « frères et sœurs » sur les ancêtres ---- */
 const AV=Object.keys(LY.Y);
 if(!SEUL)AV.forEach(id=>{const f=fratrieHors(id);if(!f.length||id===S.racine)return;
  const c=coul(id),BW=84,BH=38,bx=X(id)+W/2-BW/2+4,by=YY(id)+H/2-BH/2+4;
  o.push('<g class="fx" data-fx="'+E(id)+'" style="cursor:pointer">'
   +'<rect x="'+(bx-BW/2)+'" y="'+(by-BH/2)+'" width="'+BW+'" height="'+BH+'" rx="'+(BH/2)+'" fill="'+c+'" stroke="#fff" stroke-width="2.5"/>'
   +'<text x="'+bx+'" y="'+(by+8)+'" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">'
   +(FRA===id?'\u2212':'+')+f.length+'</text></g>')});
 if(!SEUL&&FRA&&LY.Y[FRA]!=null){const f=fratrieHors(FRA);
  if(f.length){const c=coul(FRA),LH=30,PW=330,n=Math.min(f.length,18);
   const px=X(FRA)-PW/2,py=YY(FRA)+H/2+26,ph=LH*n+46+(f.length>n?24:0);
   o.push('<path class="ln sb" stroke="'+c+'" d="M'+X(FRA)+' '+(YY(FRA)+H/2)+' V'+py+'"/>');
   o.push('<rect x="'+(px+3)+'" y="'+(py+4)+'" width="'+PW+'" height="'+ph+'" rx="14" fill="#000" fill-opacity=".13"/>');
   o.push('<rect x="'+px+'" y="'+py+'" width="'+PW+'" height="'+ph+'" rx="14" fill="#fff" stroke="'+c+'" stroke-width="2.5"/>');
   o.push('<text x="'+(px+16)+'" y="'+(py+26)+'" font-size="13" font-weight="700" fill="'+c+'" letter-spacing=".6">'
    +'FR\u00c8RES ET S\u0152URS</text>');
   f.slice(0,n).forEach((s,k)=>{const q=P(s);if(!q)return;const yy=py+46+k*LH;
    const an=[AN2(q.nais.d),AN2(q.dec.d)].filter(Boolean).join('\u2013');
    o.push('<g class="fl" data-fl="'+E(s)+'" style="cursor:pointer">'
     +'<rect x="'+(px+8)+'" y="'+(yy-19)+'" width="'+(PW-16)+'" height="26" rx="7" fill="#fff"/>'
     +'<circle cx="'+(px+20)+'" cy="'+(yy-6)+'" r="4" fill="'+c+'"/>'
     +'<text x="'+(px+34)+'" y="'+(yy-1)+'" font-size="15">'+E(NOM(q))
     +(an?'  <tspan font-size="13" fill="#6f6454">'+E(an)+'</tspan>':'')+'</text></g>')});
   if(f.length>n)o.push('<text x="'+(px+34)+'" y="'+(py+46+n*LH+6)+'" font-size="13" fill="#6f6454">\u2026 et '
    +(f.length-n)+' autres</text>')}}
 return o.join('')}

/* ---------- affichage ---------- */
const vp=document.getElementById('vp'),stage=document.getElementById('stage');
let k=1,tx=0,ty=0,fitK=1,first=true,ks=1,snapT=null;
const draw=()=>stage.style.transform='translate('+tx+'px,'+ty+'px) scale('+(k/ks)+')';
function net(){const s=stage.firstChild;if(!s||!s.setAttribute)return;
 const n=Math.max(.12,Math.min(4,k));if(Math.abs(n/ks-1)<.02)return;
 ks=n;s.setAttribute('width',Math.round(LY.w*ks));s.setAttribute('height',Math.round(LY.h*ks));draw()}
function snap(){clearTimeout(snapT);stage.classList.add('mv');
 snapT=setTimeout(()=>{stage.classList.remove('mv');net()},140)}
function poseSvg(h){const d=document.createElement('div');d.innerHTML=h;const n=d.firstElementChild;
 if(stage.firstChild)stage.replaceChild(n,stage.firstChild);else stage.appendChild(n);return n}
/* position d'une fiche dans le repere du dessin */
function _POS(i){return MODE==='vertical'?[XV(i),YV(i)]:[X(i),YY(i)]}
/* la fiche la plus proche du centre de l'ecran : c'est elle qu'on garde immobile */
function _ancre(){if(MODE!=='classique'&&MODE!=='vertical')return null;
 const r=vp.getBoundingClientRect();if(!r.width||!LY.Y)return null;
 const cx=r.width/2,cy=r.height/2;let best=null,bd=Infinity;
 for(const i in LY.Y){const q=_POS(i),dx=q[0]*k+tx-cx,dy=q[1]*k+ty-cy,d=dx*dx+dy*dy;
  if(d<bd){bd=d;best=i}}
 if(!best)return null;const q=_POS(best);return {id:best,sx:q[0]*k+tx,sy:q[1]*k+ty}}
function rend(opt){opt=opt||{};
 const stab=opt.stable&&!first&&MODE!=='cone'&&LY.Y&&LY.Y[S.racine]!=null;
 const _AX=()=>MODE==='vertical'?XV(S.racine):X(S.racine),_AY=()=>MODE==='vertical'?YV(S.racine):YY(S.racine);
 const anc=stab?[_AX()*k+tx,_AY()*k+ty]:null;
 const anc2=stab?_ancre():null;
 layout();
 vp.classList.toggle('cone',MODE==='cone');
 if(MODE==='cone'){coneBuild();coneFit();coneDraw();apresRend();return}
 if(!stab)ks=1;
 const _b=svgTxt0();
 poseSvg('<svg id="t" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+LY.w+' '+LY.h+
  '" width="'+Math.round(LY.w*ks)+'" height="'+Math.round(LY.h*ks)+'">'+_b+'</svg>');
 stage.querySelectorAll('.c').forEach(g=>g.addEventListener('click',()=>fiche(g.dataset.id)));
 stage.querySelectorAll('.fx').forEach(g=>g.addEventListener('click',e=>{e.stopPropagation();fraBascule(g.dataset.fx)}));
 stage.querySelectorAll('.fl').forEach(g=>g.addEventListener('click',e=>{e.stopPropagation();fiche(g.dataset.fl)}));
 if(anc2&&LY.Y[anc2.id]!=null){const q=_POS(anc2.id);tx=anc2.sx-q[0]*k;ty=anc2.sy-q[1]*k;draw()}
 else if(anc){tx=anc[0]-_AX()*k;ty=anc[1]-_AY()*k;draw()}
 else if(first){first=false;vueDepart()}else draw();
 if(!stab)net();
 apresRend()}
function apresRend(){maj();hors();majProf();majVue();majHint()}
function vueDepart(){const r=vp.getBoundingClientRect();if(!r.width)return;
 fitK=Math.min(r.width/LY.w,r.height/LY.h)*.96;
 if(MODE==='eventail'||MODE==='cone'||fitK>=.5){fit();return}
 k=Math.min(.62,Math.max(fitK,.5));
 if(MODE==='vertical'){tx=r.width*.5-XV(S.racine)*k;ty=r.height*.74-YV(S.racine)*k;draw();net();return}
 const cx=X(S.racine),cy=YY(S.racine);
 tx=r.width*.26-cx*k;ty=r.height*.5-cy*k;draw();net()}
function fit(){const r=vp.getBoundingClientRect();if(!r.width)return;
 if(MODE==='cone'){if(CFIT)coneBuild();coneFit();coneDraw();return}
 fitK=Math.min(r.width/LY.w,r.height/LY.h)*.96;k=fitK;tx=(r.width-LY.w*k)/2;ty=(r.height-LY.h*k)/2;draw();net()}
function zoomAt(f,cx,cy){const n=Math.max(.0004,Math.min(60,k*f));tx=cx-(cx-tx)*n/k;ty=cy-(cy-ty)*n/k;k=n;draw();snap()}
vp.addEventListener('wheel',e=>{if(MODE==='cone')return;e.preventDefault();const r=vp.getBoundingClientRect();
 zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.012:.0016)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
const PT=new Map();let last=null,moved=false,t0=0,pincee=null;
vp.addEventListener('dragstart',e=>e.preventDefault());
vp.addEventListener('selectstart',e=>e.preventDefault());
/* centre et ecartement des deux doigts, dans le repere de la vue */
function _pince(){const a=[...PT.values()];if(a.length<2)return null;
 const r=vp.getBoundingClientRect();
 return {d:Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY),
         x:(a[0].clientX+a[1].clientX)/2-r.left,
         y:(a[0].clientY+a[1].clientY)/2-r.top}}
vp.addEventListener('pointerdown',e=>{if(MODE==='cone')return;e.preventDefault();vp.setPointerCapture(e.pointerId);PT.set(e.pointerId,e);
 if(PT.size===1){last=[e.clientX,e.clientY];moved=false;t0=e.timeStamp;vp.classList.add('drag')}
 else if(PT.size===2){last=null;moved=true;pincee=_pince()}});   /* on repart de zero : sinon l'ecart perime fait sauter la vue */
vp.addEventListener('pointermove',e=>{if(MODE==='cone')return;if(!PT.has(e.pointerId))return;PT.set(e.pointerId,e);
 if(PT.size===1&&last){const dx=e.clientX-last[0],dy=e.clientY-last[1];
  if(Math.abs(dx)+Math.abs(dy)>3)moved=true;tx+=dx;ty+=dy;last=[e.clientX,e.clientY];draw()}
 else if(PT.size===2){const p=_pince();if(!p||!pincee){pincee=p;return}
  /* le dessin suit le centre des doigts, puis on applique l'ecartement */
  tx+=p.x-pincee.x;ty+=p.y-pincee.y;
  if(pincee.d>0&&p.d>0)zoomAt(p.d/pincee.d,p.x,p.y);else draw();
  pincee=p}});
const up=e=>{if(MODE==='cone')return;PT.delete(e.pointerId);
 if(PT.size===1){const q=[...PT.values()][0];last=[q.clientX,q.clientY];pincee=null;moved=true}  /* un doigt reste : on repart de SA position */
 if(!PT.size){vp.classList.remove('drag');last=null;pincee=null;
 if(!moved&&e.timeStamp-t0<400){
  if(document.body.classList.contains('plein')){plein(false);return}
  const el=document.elementFromPoint(e.clientX,e.clientY);
  const fx=el&&el.closest&&el.closest('.fx');
  if(fx){fraBascule(fx.dataset.fx);return}
  const fl=el&&el.closest&&el.closest('.fl');
  if(fl){fiche(fl.dataset.fl);return}
  const g=el&&el.closest&&el.closest('.c');
  if(g&&g.dataset.id){fiche(g.dataset.id);return}
  if(FRA)fraBascule(FRA)}}};
vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
const B=i=>document.getElementById(i);
B('plus').onclick=()=>{if(MODE==='cone'){ZM=Math.min(14,ZM*1.3);coneDraw();return}
 const r=vp.getBoundingClientRect();zoomAt(1.45,r.width/2,r.height/2)};
B('moins').onclick=()=>{if(MODE==='cone'){ZM=Math.max(.05,ZM/1.3);coneDraw();return}
 const r=vp.getBoundingClientRect();zoomAt(1/1.45,r.width/2,r.height/2)};
B('tout').onclick=()=>{if(MODE==='cone'){coneDepart();coneDraw();return}fit()};
var ICO_PLEIN='<svg viewBox="0 0 24 24"><path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5"/></svg>',
    ICO_SORTIR='<svg viewBox="0 0 24 24"><path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/></svg>';
function plein(on){document.body.classList.toggle('plein',on);
 var b=B('plein');
 if(b){b.innerHTML=on?ICO_SORTIR:ICO_PLEIN;
  b.title=b.setAttribute('aria-label',on?'Quitter le plein \u00e9cran':'Plein \u00e9cran')||
   (on?'Quitter le plein \u00e9cran':'Plein \u00e9cran')}
 requestAnimationFrame(fit)}
B('plein').onclick=()=>plein(!document.body.classList.contains('plein'));
addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.body.classList.contains('plein'))plein(false);else ferme()}});
new ResizeObserver(()=>{if(document.getElementById('s-arbre').classList.contains('on'))vueDepart()}).observe(vp);
/* légende */
function maj(){const lg=B('lg');if(!lg)return;lg.innerHTML='';
 const gps=GPS8(),nb={};
 Object.keys(LY.Y||{}).forEach(i=>{const b=LY.BR[i];if(b!=null&&b>=0)nb[b]=(nb[b]||0)+1});
 const cour=stage.dataset.only;
 const tous=document.createElement('button');
 tous.innerHTML='<span class="dot" style="background:#8a7a5e"></span><b>Toutes les familles</b>';
 tous.setAttribute('aria-pressed',String(!cour));
 tous.onclick=()=>{delete stage.dataset.only;maj();majLgt()};
 lg.appendChild(tous);
 gps.forEach((gid,i)=>{if(!gid||!P(gid))return;const b=document.createElement('button');
  b.style.color=COL[i];b.dataset.b='b'+i;
  b.setAttribute('aria-pressed',String(cour==='b'+i));
  b.innerHTML='<span class="dot" style="background:'+COL[i]+'"></span>'+E(brNom(gid))+
   (nb[i]?'<i style="margin-left:auto;font-style:normal;color:#8a7a5e;font-weight:600">'+nb[i]+'</i>':'');
  b.onclick=()=>{if(stage.dataset.only==='b'+i)delete stage.dataset.only;else stage.dataset.only='b'+i;maj();majLgt()};
  lg.appendChild(b)});
 majLgt();
 const ng=LY.maxG+1,tot=Object.keys(S.p).length,vus=Object.keys(LY.Y||{}).length;
 B('cpt').textContent=(vus&&vus<tot?vus+' personnes affichées sur '+tot
  :tot+' personne'+(tot>1?'s':''))+' · '+ng+(ng>1?' générations':' génération');}
function majLgt(){const t=B('lgt');if(!t)return;const c=stage.dataset.only;
 if(!c){t.textContent='Familles \u25be';t.style.color='';return}
 const i=+c.slice(1),g=GPS8()[i];
 t.innerHTML='<span class="dot" style="background:'+COL[i]+';margin-right:6px"></span>'+E(brNom(g))+' \u25be';
 t.style.color=COL[i]}
function hors(){const h=B('hors');if(!h)return;h.style.display='none';if(1)return;
 if(SEUL||!LY.hors.length){h.style.display='none';return}
 h.style.display='';h.innerHTML='<b>Non rattachés :</b> ';
 LY.hors.forEach(id=>{const a=document.createElement('button');a.className='lnk';a.textContent=NOM(P(id));
  a.onclick=()=>fiche(id);h.appendChild(a)})}

/* ---------- fiche ---------- */
const LIENS=[['bio','Biologique'],['adopt','Adoption'],['tuteur','Tutelle / famille d\'accueil']];
const dz=B('dz'),fc=B('fc');

/* ---------- rattacher quelqu'un par recherche ---------- */
function rchMonte(qid,rid,excl,action){
 var q=B(qid),box=B(rid);if(!q||!box)return;
 q.addEventListener('input',function(){box.innerHTML='';
  var s=String(q.value||'').trim();if(!s)return;
  var out=cherche(s);
  if(!out||!out.length){box.innerHTML='<i class="note">Personne de ce nom dans l\u2019arbre.</i>';return}
  var l=out.filter(function(o){return o.id!==excl});
  if(!l.length){box.innerHTML='<i class="note">Personne de ce nom dans l\u2019arbre.</i>';return}
  l.slice(0,12).forEach(function(o){var b=document.createElement('button');b.className='lnk';
   var an=[AN2(o.p.nais.d),AN2(o.p.dec.d)].filter(Boolean).join('\u2013');
   b.textContent=NOM(o.p)+(an?' ('+an+')':'')+(o.p.nais.l?' \u00b7 '+o.p.nais.l:'');
   b.onclick=function(){action(o.id)};box.appendChild(b)});
  if(l.length>12){var n=document.createElement('i');n.className='note';
   n.textContent='\u2026 et '+(l.length-12)+' autres. Pr\u00e9cise le nom.';box.appendChild(n)}})}



function ficheOkMonte(){
 var bas=fc&&fc.querySelector('.fbas');if(!bas||B('f-ok'))return;
 var b=document.createElement('button');b.id='f-ok';
 b.textContent='\u2713 Cr\u00e9er la fiche';
 b.onclick=function(){var e=B('f-pre');
  if(e&&!e.value.trim()){e.focus();etat('Donne au moins un pr\u00e9nom','w');return}
  flush();ficheCentre(false);ferme();etat('Fiche cr\u00e9\u00e9e \u2713','ok')};
 bas.parentNode.insertBefore(b,bas)}
function ficheCentre(on){var d=dz,v=B('voile');
 if(d)d.classList.toggle('neuve',!!on);
 if(v)v.hidden=!on}
function ficheNeuve(n){fiche(n);ficheCentre(true);ficheOkMonte();
 setTimeout(function(){try{
  if(dz&&dz.scrollTo)dz.scrollTo({top:0,behavior:'auto'});else if(dz)dz.scrollTop=0;
  if(fc)fc.scrollTop=0;
  var e=B('f-pre');if(e){e.focus();e.select&&e.select();
   if(e.scrollIntoView)e.scrollIntoView({block:'center'})}
  etat('Nouvelle fiche \u2014 remplis les informations','w')}catch(x){}},60)}
function opts(sel,excl){let o='<option value="">— inconnu —</option>';
 Object.keys(S.p).sort((a,b)=>NOM(P(a)).localeCompare(NOM(P(b)))).forEach(i=>{if(i===excl)return;
  o+='<option value="'+E(i)+'"'+(i===sel?' selected':'')+'>'+E(NOM(P(i))+(AN2(P(i).nais.d)?' ('+AN2(P(i).nais.d)+')':''))+'</option>'});
 return o}
function lieux(){const s=new Set();Object.values(S.p).forEach(p=>{if(p.nais.l)s.add(p.nais.l);if(p.dec.l)s.add(p.dec.l)});
 return [...s].sort().map(x=>'<option value="'+E(x)+'"></option>').join('')}
function ferme(){ouvert=null;if(typeof ficheCentre==='function')ficheCentre(false);dz.classList.remove('on');document.body.classList.remove('fiche');rend()}
/* --- liens descendants et fratrie, deduits des pointeurs parents --- */
function enfantsDe(id){return Object.keys(S.p).filter(function(x){var q=P(x);
 return q&&(q.pere.id===id||q.mere.id===id)}).sort(function(a,b){
 return (parseInt(AN2(P(a).nais.d),10)||9999)-(parseInt(AN2(P(b).nais.d),10)||9999)})}
function fratrieDe(id){var p=P(id);if(!p)return [];var pe=p.pere.id,me=p.mere.id;
 var dec=p.fr||[];
 return Object.keys(S.p).filter(function(x){if(x===id)return false;var q=P(x);if(!q)return false;
  if(dec.indexOf(x)>=0||(q.fr||[]).indexOf(id)>=0)return true;
  return (pe&&q.pere.id===pe)||(me&&q.mere.id===me)}).sort(function(a,b){
  return (parseInt(AN2(P(a).nais.d),10)||9999)-(parseInt(AN2(P(b).nais.d),10)||9999)})}
/* le role de parent que joue cette personne, et son conjoint eventuel */
function roleParent(id){var p=P(id);return p.genre==='F'?'mere':'pere'}
function fiche(id){const p=P(id);if(!p)return;if(ouvert!==id&&typeof ficheCentre==='function')ficheCentre(false);ouvert=id;
 const ro=lecture?' disabled':'';
 fc.innerHTML=
 '<div class="fh"><div><input id="f-pre" class="big" placeholder="Prénom" value="'+E(p.prenom)+'"'+ro+'>'+
 '<input id="f-nom" class="big maj" placeholder="NOM" value="'+E(p.nom)+'"'+ro+'></div>'+
 '<button id="f-x" title="Fermer">✕</button></div>'+
 '<label>Genre<select id="f-gen"'+ro+'><option value=""'+(p.genre?'':' selected')+'>Non précisé</option>'+
  '<option value="M"'+(p.genre==='M'?' selected':'')+'>Homme</option>'+
  '<option value="F"'+(p.genre==='F'?' selected':'')+'>Femme</option></select></label>'+
 '<fieldset><legend>Naissance</legend>'+
  '<label>Date<input id="f-nd" placeholder="12/04/1902 ou vers 1900" value="'+E(p.nais.d)+'"'+ro+'></label>'+
  '<label>Lieu<input id="f-nl" list="dl-lieux" placeholder="Commune" value="'+E(p.nais.l)+'"'+ro+'></label></fieldset>'+
 '<fieldset><legend>Décès</legend>'+
  '<label class="ck"><input type="checkbox" id="f-mort"'+(p.dec.mort?' checked':'')+ro+'> Cette personne est décédée</label>'+
  '<div id="f-decbloc" style="display:'+(p.dec.mort?'':'none')+'">'+
  '<label>Date<input id="f-dd" placeholder="21/11/1972" value="'+E(p.dec.d)+'"'+ro+'></label>'+
  '<label>Lieu<input id="f-dl" list="dl-lieux" placeholder="Commune" value="'+E(p.dec.l)+'"'+ro+'></label></div></fieldset>'+
 '<fieldset><legend>Parents</legend>'+
  '<label>Père<select id="f-pere"'+ro+'>'+opts(p.pere.id,id)+'</select></label>'+
  '<label>Lien<select id="f-perel"'+ro+'>'+LIENS.map(l=>'<option value="'+l[0]+'"'+(p.pere.lien===l[0]?' selected':'')+'>'+l[1]+'</option>').join('')+'</select></label>'+
  '<button class="add" id="f-addp"'+ro+'>+ Créer le père</button>'+
  '<label>Mère<select id="f-mere"'+ro+'>'+opts(p.mere.id,id)+'</select></label>'+
  '<label>Lien<select id="f-merel"'+ro+'>'+LIENS.map(l=>'<option value="'+l[0]+'"'+(p.mere.lien===l[0]?' selected':'')+'>'+l[1]+'</option>').join('')+'</select></label>'+
  '<button class="add" id="f-addm"'+ro+'>+ Créer la mère</button></fieldset>'+
 '<fieldset><legend>Conjoint(s)</legend><div id="f-conj"></div>'+
  '<label>Rattacher quelqu\'un<input id="f-qc" class="rch" placeholder="Tape les premi\u00e8res lettres\u2026"'+ro+'></label><div class="rch-res" id="f-rc"></div>'+
  '<button class="add" id="f-newc"'+ro+'>+ Créer un conjoint</button></fieldset>'+
 '<fieldset><legend>Enfants</legend><div id="f-enf"></div>'+
  '<label>Rattacher quelqu\'un<input id="f-qe" class="rch" placeholder="Tape les premi\u00e8res lettres\u2026"'+ro+'></label><div class="rch-res" id="f-re"></div>'+
  '<button class="add" id="f-newe"'+ro+'>+ Créer un enfant</button></fieldset>'+
 '<fieldset><legend>Frères et sœurs</legend><div id="f-fra"></div>'+
  '<label>Rattacher quelqu\'un<input id="f-qf" class="rch" placeholder="Tape les premi\u00e8res lettres\u2026"'+ro+'></label><div class="rch-res" id="f-rf"></div>'+
  '<button class="add" id="f-newf"'+ro+'>+ Créer un frère ou une sœur</button>'+
  ((p.pere.id||p.mere.id)?'':'<i class="note">Aucun parent connu : le lien sera enregistré directement entre eux.</i>')+
  '</fieldset>'+
 '<label>Métier<input id="f-met" placeholder="laboureur, instituteur…" value="'+E(p.metier)+'"'+ro+'></label>'+
 '<label>Notes<textarea id="f-not" rows="4" placeholder="Tout ce que tu sais sur cette personne"'+ro+'>'+E(p.notes)+'</textarea></label>'+
 '<div class="fbas"><button id="f-centre">Centrer l\'arbre sur elle</button>'+
  (id===S.racine?'':'<button id="f-sup" class="sup"'+ro+'>Supprimer</button>')+'</div>'+
 '<datalist id="dl-lieux">'+lieux()+'</datalist>';
 const cj=B('f-conj');cj.innerHTML=p.conj.length?'':'<i>aucun</i>';
 p.conj.forEach(ci=>{if(!P(ci))return;const d=document.createElement('div');d.className='row';
  const a=document.createElement('button');a.className='lnk';a.textContent=NOM(P(ci));a.onclick=()=>fiche(ci);
  d.appendChild(a);
  if(!lecture){const x=document.createElement('button');x.className='x';x.textContent='✕';
   x.onclick=()=>{const q=P(id);q.conj=q.conj.filter(z=>z!==ci);const o=P(ci);if(o)o.conj=o.conj.filter(z=>z!==id);
    sauve(id);sauve(ci);fiche(id)};d.appendChild(x)}
  cj.appendChild(d)});
 /* enfants */
 var be=B('f-enf');
 (function(){var L3=enfantsDe(id);be.innerHTML=L3.length?'':'<i>aucun</i>';
  L3.forEach(function(ci){var d=document.createElement('div');d.className='row';
   var a=document.createElement('button');a.className='lnk';
   var an=AN2(P(ci).nais.d);a.textContent=NOM(P(ci))+(an?' ('+an+')':'');
   a.onclick=function(){fiche(ci)};d.appendChild(a);
   if(!lecture){var x=document.createElement('button');x.className='x';x.textContent='✕';
    x.title='Détacher de cette personne';
    x.onclick=function(){var q=P(ci);if(!q)return;
     if(q.pere.id===id)q.pere.id=null;if(q.mere.id===id)q.mere.id=null;
     sauve(ci);fiche(id)};d.appendChild(x)}
   be.appendChild(d)})})();
 /* fratrie : deduite des parents, donc pas de croix de detachement */
 var bf=B('f-fra');
 (function(){var L4=fratrieDe(id);bf.innerHTML=L4.length?'':'<i>aucun</i>';
  L4.forEach(function(ci){var d=document.createElement('div');d.className='row';
   var a=document.createElement('button');a.className='lnk';
   var an=AN2(P(ci).nais.d);a.textContent=NOM(P(ci))+(an?' ('+an+')':'');
   a.onclick=function(){fiche(ci)};d.appendChild(a);
   if(!lecture){var x=document.createElement('button');x.className='x';x.textContent='\u2715';
    x.title='D\u00e9tacher : enl\u00e8ve le lien de parent\u00e9, sans supprimer la personne';
    x.onclick=function(){var q=P(id),f=P(ci);if(!q||!f)return;
     if(q.pere.id&&f.pere.id===q.pere.id)f.pere.id=null;
     if(q.mere.id&&f.mere.id===q.mere.id)f.mere.id=null;
     q.fr=(q.fr||[]).filter(function(z){return z!==ci});
     f.fr=(f.fr||[]).filter(function(z){return z!==id});
     sauve(id);sauve(ci);fiche(id)};d.appendChild(x)}
   bf.appendChild(d)})})();
 /* consultation seule : on enleve ce qui sert a modifier plutot que de le griser */
 if(lecture){
  fc.querySelectorAll('.add').forEach(function(b){b.remove()});
  ['f-sup','f-qc','f-qe','f-qf'].forEach(function(i){var e=B(i);
   if(e){var l=e.closest('label');(l||e).remove()}});
  fc.querySelectorAll('fieldset').forEach(function(fs){
   var vide=!fs.querySelector('input,select,textarea,.row,.note');
   if(vide)fs.remove()});
 }
 B('f-x').onclick=ferme;
 const bc=B('f-centre');bc.textContent=(id===S.racine&&S.racine!==RACINE0)?'↩︎ Revenir à '+NOM(P(RACINE0)||norm({})):"Centrer l'arbre sur elle";
 bc.onclick=()=>{if(id===S.racine&&S.racine!==RACINE0){racine0();return}
  ouvert=id;centreSur(id)};
 const bind=(el,fn)=>{const e=B(el);if(!e)return;const h=ev=>{const q=P(id);if(q)fn(q,ev)};
  e.addEventListener('input',h);e.addEventListener('change',h)};
 bind('f-pre',(q,e)=>{q.prenom=e.target.value;sauve(id)});
 bind('f-nom',(q,e)=>{q.nom=e.target.value;sauve(id)});
 bind('f-gen',(q,e)=>{q.genre=e.target.value;sauve(id)});
 bind('f-nd',(q,e)=>{q.nais.d=e.target.value;sauve(id)});
 bind('f-nl',(q,e)=>{q.nais.l=e.target.value;sauve(id)});
 bind('f-dd',(q,e)=>{q.dec.d=e.target.value;q.dec.mort=true;sauve(id)});
 bind('f-dl',(q,e)=>{q.dec.l=e.target.value;q.dec.mort=true;sauve(id)});
 bind('f-met',(q,e)=>{q.metier=e.target.value;sauve(id)});
 bind('f-not',(q,e)=>{q.notes=e.target.value;sauve(id)});
 bind('f-mort',(q,e)=>{q.dec.mort=e.target.checked;
  B('f-decbloc').style.display=e.target.checked?'':'none';sauve(id)});
 ['pere','mere'].forEach(r=>{bind('f-'+r,(q,e)=>{q[r].id=e.target.value||null;sauve(id)});
  bind('f-'+r+'l',(q,e)=>{q[r].lien=e.target.value;sauve(id)})});
 rchMonte('f-qc','f-rc',id,function(v){
  const q=P(id);if(q.conj.indexOf(v)<0)q.conj.push(v);const o=P(v);if(o&&o.conj.indexOf(id)<0)o.conj.push(id);
  sauve(id);sauve(v);fiche(id)});
 const np=(role)=>{const q=P(id),n=nid();S.p[n]=norm({nom:q.nom});
  if(role==='c'){q.conj.push(n);S.p[n].conj=[id]}else{q[role].id=n;if(role==='pere')S.p[n].genre='M';else S.p[n].genre='F'}
  sauve(id);sauve(n);ficheNeuve(n)};
 const ap=B('f-addp'),am=B('f-addm'),nc=B('f-newc');
 if(ap)ap.onclick=()=>np('pere');if(am)am.onclick=()=>np('mere');if(nc)nc.onclick=()=>np('c');
 /* un enfant : on se pose comme pere ou mere selon le genre, et le conjoint prend l'autre place */
 function rattEnfant(cid){const q=P(id),e=P(cid);if(!e)return;
  const r=roleParent(id);e[r].id=id;
  const autre=r==='pere'?'mere':'pere',cj=(q.conj||[]).map(P).filter(Boolean)
   .filter(z=>autre==='mere'?z.genre!=='M':z.genre!=='F')[0];
  if(cj&&!e[autre].id)e[autre].id=(q.conj||[]).filter(z=>P(z)===cj)[0];
  sauve(cid)}
 const ne=B('f-newe');if(ne)ne.onclick=()=>{const q=P(id),n=nid();
  S.p[n]=norm({nom:q.nom});rattEnfant(n);sauve(n);ficheNeuve(n)};
 rchMonte('f-qe','f-re',id,function(v){if(v===id)return;rattEnfant(v);fiche(id)});
 /* un frere ou une soeur : memes parents que moi */
 function rattFrere(fid){const q=P(id),f=P(fid);if(!f)return;
  if(q.pere.id||q.mere.id){
   if(q.pere.id)f.pere.id=q.pere.id;if(q.mere.id)f.mere.id=q.mere.id;sauve(fid);return}
  q.fr=q.fr||[];f.fr=f.fr||[];
  if(q.fr.indexOf(fid)<0)q.fr.push(fid);
  if(f.fr.indexOf(id)<0)f.fr.push(id);
  sauve(id);sauve(fid)}
 const nf=B('f-newf');if(nf)nf.onclick=()=>{const q=P(id),n=nid();
  S.p[n]=norm({nom:q.nom});rattFrere(n);sauve(n);ficheNeuve(n)};
 rchMonte('f-qf','f-rf',id,function(v){if(v===id)return;rattFrere(v);fiche(id)});
 const sp=B('f-sup');if(sp)sp.onclick=()=>{if(!confirm('Supprimer '+NOM(p)+' ? Les liens vers cette personne seront effacés.'))return;
  Object.keys(S.p).forEach(i=>{const q=S.p[i];if(q.pere.id===id)q.pere.id=null;if(q.mere.id===id)q.mere.id=null;
   if(q.conj.indexOf(id)>=0){q.conj=q.conj.filter(z=>z!==id);sauve(i)}});
  delete S.p[id];supprime(id);ferme()};
 dz.classList.add('on');document.body.classList.add('fiche');rend()}
function majRacine(){const b=B('racine'),def=S.racine===RACINE0||!S.p[RACINE0];
 b.textContent=def?'':'↩︎ Revenir à '+NOM(P(RACINE0)||norm({}));b.style.display=def?'none':'';
 const cs=B('centre-sur');if(cs)cs.textContent=def?'':'Centré sur '+NOM(P(S.racine)||norm({}));
 const sc=B('s-cous');if(sc&&sc.classList.contains('on'))majCous();}
function racine0(){S.racine=RACINE0;OUV={};VSIG='';first=true;rend();majRacine();
 if(B('s-carte').classList.contains('on'))majCarte();
 if(ouvert)fiche(ouvert)}

/* ---------- sauvegarde ---------- */
function etat(t,cls){const e=B('etat');e.textContent=t;e.className=cls||''}
function sauve(id){if(lecture)return;dirty.add(id);etat('Enregistrement…','w');
 clearTimeout(tSave);tSave=setTimeout(flush,700);rendDiff()}
let tR=null;function rendDiff(){clearTimeout(tR);tR=setTimeout(()=>{const s=stage.scrollTop;rend()},250)}
const LS='arbre-enzo-v1';
function flushLocal(){try{localStorage.setItem(LS,JSON.stringify({p:S.p}));etat('Enregistré sur cet appareil ✓','ok')}catch(e){etat('Non enregistré','err')}}
async function flush(){if(lecture){dirty.clear();return}
 if(!db){dirty.clear();flushLocal();return}
 const ids=[...dirty];dirty.clear();
 try{for(const id of ids){const p=P(id);if(!p)continue;
   await db.doc('people/'+id).set(JSON.parse(JSON.stringify(p)))}
  etat('Enregistré ✓','ok')}
 catch(e){etat('Non enregistré — '+(e&&e.code||'erreur'),'err')}}
async function supprime(id){if(lecture)return;if(!db){flushLocal();return}try{await db.doc('people/'+id).delete();etat('Enregistré ✓','ok')}catch(e){}}


/* ---------- mode éditeur ---------- */
var EDCLE='mode-editeur';
function edLu(){try{return localStorage.getItem(EDCLE)==='1'}catch(e){return false}}
function edMaj(){var b=B('edit-b');if(!b)return;
 b.classList.toggle('on',!lecture);
 b.textContent=lecture?'\u270e Mode \u00e9diteur':'\u270e \u00c9dition activ\u00e9e';
 b.title=lecture?'Modifier l\u2019arbre':'Tu peux modifier l\u2019arbre. Clique pour revenir en lecture.'}
function edEntre(){lecture=false;try{localStorage.setItem(EDCLE,'1')}catch(e){}
 edMaj();if(ouvert)fiche(ouvert);etat('Mode \u00e9diteur \u2014 enregistr\u00e9 sur cet appareil','w')}
function edSort(){lecture=true;try{localStorage.setItem(EDCLE,'0')}catch(e){}
 edMaj();if(ouvert)fiche(ouvert);etat('','')}
function edRaz(){try{localStorage.removeItem(LS);localStorage.removeItem(EDCLE)}catch(e){}
 location.reload()}
(function(){var b=B('edit-b'),d=B('edm');if(!b||!d)return;
 b.onclick=function(){if(!lecture){edSort();return}d.hidden=false};
 var g=B('ed-go');if(g)g.onclick=function(){d.hidden=true;edEntre()};
 var n=B('ed-no');if(n)n.onclick=function(){d.hidden=true};
 var r=B('ed-raz');if(r)r.onclick=edRaz;
 d.addEventListener('click',function(e){if(e.target===d)d.hidden=true});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!d.hidden)d.hidden=true});
 edMaj()})();

/* ---------- site : donnees figees, consultation seule ---------- */
etat('','');
let tTimeout=null;
(function(){
 lecture=true;db=null;dl=null;
 if(typeof BASE!=='undefined'){const n={};
  Object.keys(BASE).forEach(i=>n[i]=norm(Object.assign({id:i},BASE[i])));
  S.p=n;S.src='site'}
 try{var sv=localStorage.getItem(LS);
  if(sv&&localStorage.getItem(EDCLE)==='1'){var o=JSON.parse(sv);
   if(o&&o.p&&Object.keys(o.p).length){const m={};
    Object.keys(o.p).forEach(i=>m[i]=norm(Object.assign({id:i},o.p[i])));
    S.p=m;S.src='local'}}}catch(e){}
 if(edLu())lecture=false;
 edMaj();
 majRacine();rend();
})();
if(false){
/* ancien chargement distant, inutilise sur le site */
}


/* ---------- exports ---------- */
const CSS='<style>text{font-family:system-ui,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}'+
'.gn{text-anchor:middle;fill:#3b3226}.sn{text-anchor:middle;font-weight:bold;letter-spacing:.3px}'+
'.cx{text-anchor:middle;font:bold 20px Georgia,"Times New Roman",serif;fill:#6b6257}'+
'.dt{text-anchor:middle;fill:#5c5243}.pl{text-anchor:middle;fill:#8a7d68;font-style:italic}'+
'.hd{text-anchor:middle;font:bold 23px Georgia,serif;fill:#3b3226}'+
'.hd2{text-anchor:middle;font:bold 13px system-ui;fill:#9c8f78;letter-spacing:.6px}'+
'.col{stroke:#e3d9c6;stroke-width:1.5;stroke-dasharray:3 9}'+
'.ln{fill:none;stroke-width:2.6;stroke-linecap:round}.ln.adp{stroke-dasharray:9 7}'+
'.ln.sb{stroke-width:2;stroke-dasharray:5 6}.lien{font:bold 12px system-ui;fill:#8a7d68}'+
'.sibl{text-anchor:middle;font:bold 13px system-ui;letter-spacing:1.5px}'+
'.ttl{font:bold 40px Georgia,serif;fill:#241d14}.sub{font:400 18px system-ui;fill:#6f6454}</style>';
/* elision devant une voyelle : Arbre d'Enzo, Arbre de Mireille */
function titreArbre(){var n=NOM(P(S.racine)||norm({}));
 return 'Arbre '+(/^[aeiouyàâäéèêëîïôöùûü]/i.test(n.trim())?"d\u2019":'de ')+n}
function svgExport(){layout();const _body=(MODE==='eventail'||MODE==='vertical')?svgTxt0():svgTxt(true);const h=LY.h+70;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+LY.w+' '+h+'" width="'+LY.w+'" height="'+h+'">'+CSS+
 '<rect width="'+LY.w+'" height="'+h+'" fill="#f6f1e7"/>'+
 '<text x="46" y="52" class="ttl">'+E(titreArbre())+'</text>'+
 '<text x="46" y="80" class="sub">'+Object.keys(LY.Y||{}).length+' personnes · '+(LY.maxG+1)+(LY.maxG?' générations':' génération')+'</text>'+
 '<g transform="translate(0,70)">'+_body+'</g></svg>'}
function gedDate(v){ /* JJ/MM/AAAA, AAAA, av/ap/vers AAAA -> date GEDCOM valide */
 var M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
 var s=String(v||'').trim();if(!s)return '';
 var m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{3,4})$/);
 if(m&&+m[2]>=1&&+m[2]<=12)return (+m[1])+' '+M[+m[2]-1]+' '+m[3];
 m=s.match(/^(\d{1,2})\/(\d{3,4})$/);
 if(m&&+m[1]>=1&&+m[1]<=12)return M[+m[1]-1]+' '+m[2];
 m=s.match(/^(\d{3,4})$/);if(m)return m[1];
 m=s.match(/^(av|avant|ap|apres|apr\u00e8s|vers|env|ca)\.?\s+(\d{3,4})$/i);
 if(m){var t=m[1].toLowerCase();
  return (t[0]==='a'&&t[1]==='v'?'BEF ':t[0]==='a'?'AFT ':'ABT ')+m[2]}
 m=s.match(/^(\d{3,4})\s*[-\u2013]\s*(\d{3,4})$/);
 if(m)return 'BET '+m[1]+' AND '+m[2];
 return '('+s.replace(/[()@]/g,' ')+')'} /* phrase libre : valide en 5.5.1 */
function gedTxt(v){return String(v==null?'':v).replace(/@/g,'@@').replace(/[\r\n]+/g,' ').trim()}
function gedLong(niv,bal,v){ /* coupe les textes longs en CONC */
 var t=gedTxt(v),out=[],lim=200;if(!t)return out;
 out.push(niv+' '+bal+' '+t.slice(0,lim));t=t.slice(lim);
 while(t.length){out.push((niv+1)+' CONC '+t.slice(0,lim));t=t.slice(lim)}
 return out}
function gedcom(){
 var nomArbre=(P(S.racine)&&NOM(P(S.racine)))||'Arbre';
 var L2=['0 HEAD','1 SOUR ArbreGenealogique','2 NAME Arbre g\u00e9n\u00e9alogique',
  '1 DEST GENEANET','1 DATE '+gedDate(new Date().toLocaleDateString('fr-FR')),
  '1 SUBM @SUB1@','1 FILE arbre.ged','1 GEDC','2 VERS 5.5.1','2 FORM LINEAGE-LINKED',
  '1 CHAR UTF-8','0 @SUB1@ SUBM','1 NAME '+gedTxt(nomArbre)];
 /* une seule famille par couple : on indexe sur (mari|femme), parents et conjoints confondus */
 var fam=[],key={},fn=0;
 function famCle(h,w){var k=(h||'')+'|'+(w||'');
  if(!key[k]){fn++;key[k]={id:'F'+fn,h:h||'',w:w||'',c:[]};fam.push(key[k])}return key[k]}
 Object.keys(S.p).forEach(function(id){var p=P(id);
  if(p.pere.id||p.mere.id)famCle(p.pere.id,p.mere.id).c.push(id)});
 Object.keys(S.p).forEach(function(id){var p=P(id);
  (p.conj||[]).forEach(function(c){if(!P(c))return;
   var a=P(id),h=a.genre==='F'?c:id,w=a.genre==='F'?id:c;
   if(a.genre!=='F'&&a.genre!=='M'){h=[id,c].sort()[0];w=[id,c].sort()[1]}
   famCle(h,w)})});
 /* index : a quelles familles chaque personne appartient */
 var FC={},FS={};
 fam.forEach(function(f){f.c.forEach(function(c){(FC[c]=FC[c]||[]).push(f.id)});
  if(f.h)(FS[f.h]=FS[f.h]||[]).push(f.id);
  if(f.w)(FS[f.w]=FS[f.w]||[]).push(f.id)});
 Object.keys(S.p).forEach(function(id){var p=P(id);
  var pre=gedTxt(p.prenom).replace(/\//g,' '),nm=gedTxt(p.nom).replace(/\//g,' ');
  L2.push('0 @I'+id+'@ INDI','1 NAME '+pre+' /'+nm+'/');
  if(pre)L2.push('2 GIVN '+pre);
  if(nm)L2.push('2 SURN '+nm);
  if(p.genre==='M'||p.genre==='F')L2.push('1 SEX '+p.genre);
  if(p.nais.d||p.nais.l){L2.push('1 BIRT');
   var d1=gedDate(p.nais.d);if(d1)L2.push('2 DATE '+d1);
   if(p.nais.l)L2.push('2 PLAC '+gedTxt(p.nais.l))}
  if(p.dec.mort||p.dec.d||p.dec.l){
   var d2=gedDate(p.dec.d);
   L2.push('1 DEAT'+((d2||p.dec.l)?'':' Y'));
   if(d2)L2.push('2 DATE '+d2);
   if(p.dec.l)L2.push('2 PLAC '+gedTxt(p.dec.l))}
  if(p.metier)L2.push.apply(L2,gedLong(1,'OCCU',p.metier));
  if(p.notes)L2.push.apply(L2,gedLong(1,'NOTE',p.notes));
  (FC[id]||[]).forEach(function(f){L2.push('1 FAMC @'+f+'@')});
  (FS[id]||[]).forEach(function(f){L2.push('1 FAMS @'+f+'@')})});
 fam.forEach(function(f){L2.push('0 @'+f.id+'@ FAM');
  if(f.h)L2.push('1 HUSB @I'+f.h+'@');
  if(f.w)L2.push('1 WIFE @I'+f.w+'@');
  f.c.forEach(function(c){L2.push('1 CHIL @I'+c+'@')})});
 L2.push('0 TRLR');
 return '\ufeff'+L2.join('\r\n')+'\r\n'} /* BOM + CRLF : ce qu'attendent les importeurs */
async function telecharge(nom,data){
 /* repli navigateur : dans un cadre protege il est parfois refuse en silence,
    donc on propose aussi le texte a copier */
 var ok=false;
 try{const b=new Blob([data],{type:'application/octet-stream'}),u=URL.createObjectURL(b);
  const a=document.createElement('a');a.href=u;a.download=nom;document.body.appendChild(a);a.click();
  a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok=true}catch(e){}
 montreTexte(nom,data,ok)}
/* dernier recours : on affiche le fichier, il n'y a plus qu'a copier */
function montreTexte(nom,data,lance){
 var o=B('ovt');if(!o)return;
 B('ovt-n').textContent=nom;
 B('ovt-d').textContent=lance
  ? 'Le téléchargement a été lancé. S\u2019il n\u2019arrive pas (certains navigateurs le bloquent dans une page intégrée), copie le texte ci-dessous et colle-le dans un fichier nommé '+nom+'.'
  : 'Ton navigateur refuse le téléchargement depuis cette page. Copie le texte ci-dessous et colle-le dans un fichier nommé '+nom+'.';
 B('ovt-t').value=data;
 o.classList.add('on')}
(function(){var o=B('ovt');if(!o)return;
 B('ovt-x').onclick=function(){o.classList.remove('on')};
 o.addEventListener('click',function(e){if(e.target===o)o.classList.remove('on')});
 B('ovt-c').onclick=function(){var t=B('ovt-t');t.select();t.setSelectionRange(0,t.value.length);
  var fini=function(){B('ovt-c').textContent='Copié \u2713';
   setTimeout(function(){B('ovt-c').textContent='Tout copier'},1800)};
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(t.value).then(fini,function(){try{document.execCommand('copy');fini()}catch(e){}});
  else{try{document.execCommand('copy');fini()}catch(e){}}}})();
const ov=B('ov');
function apercu(){const x=svgExport();B('ovc').innerHTML=x;
 var q=B('ov-q');if(q)q.textContent=((P(S.racine)&&NOM(P(S.racine)))||'Arbre')+' \u00b7 '+
  Object.keys(LY.Y||{}).length+' personnes \u00b7 '+(LY.maxG+1)+' g\u00e9n\u00e9rations';
 /* on laisse width/height : avec max-width/max-height le dessin s'ajuste
    a la fenetre sans jamais etre agrandi au-dela de sa taille reelle */
 B('ovc').classList.remove('v1');
 const s0=B('ovc').querySelector('svg');
 if(s0)s0.onclick=function(){B('ovc').classList.toggle('v1')};
 ov.classList.add('on')}
B('dl-svg').onclick=apercu;
B('ov-x').onclick=()=>ov.classList.remove('on');
ov.addEventListener('click',e=>{if(e.target===ov)ov.classList.remove('on')});
B('ov-dl').onclick=()=>telecharge('arbre-'+((P(S.racine)&&P(S.racine).nom)||'famille').toLowerCase()+'.svg',svgExport());
B('dl-ged').onclick=()=>telecharge('arbre-'+((P(S.racine)&&P(S.racine).nom)||'famille').toLowerCase()+'.ged',gedcom());

/* ---------- onglets ---------- */
function onglet(t){['arbre','carte','eph','cous'].forEach(x=>{B('s-'+x).classList.toggle('on',x===t);
 B('n-'+x).setAttribute('aria-pressed',String(x===t))});
 if(t==='carte'){majCarte();if(map)setTimeout(()=>map.invalidateSize(),60)}
 else if(t==='eph')majEph();
 else if(t==='cous')majCous();
 else fit()}
B('n-arbre').onclick=()=>onglet('arbre');B('n-carte').onclick=()=>onglet('carte');
B('n-eph').onclick=()=>onglet('eph');
B('n-cous').onclick=()=>onglet('cous');
function majEph(){var w=B('ephwrap');if(!w)return;w.innerHTML='';ephPanneau(w)}




/* ---------- « Arbre de » : liste cherchable ---------- */

/* ---------- tout / ancêtres directs ---------- */
function seulMaj(){[['aff-tout',!SEUL],['aff-anc',SEUL],['vs-tout',!SEUL],['vs-anc',SEUL]]
 .forEach(function(x){var b=B(x[0]);if(b)b.setAttribute('aria-pressed',String(x[1]))})}
function seulSet(v){v=!!v;if(v===SEUL){seulMaj();return}SEUL=v;
 try{localStorage.setItem('aff-seul',v?'1':'0')}catch(e){}
 seulMaj();first=false;rend({stable:true});majRacine();
 if(B('pop-vu')&&B('pop-vu').classList.contains('on'))vuRes(B('vq')?B('vq').value:'')}
(function(){[['aff-tout',false],['aff-anc',true],['vs-tout',false],['vs-anc',true]]
 .forEach(function(x){var b=B(x[0]);if(b)b.onclick=function(e){e.stopPropagation();seulSet(x[1])}});
 seulMaj()})();

function vuProches(){var near={},q=[[S.racine,0]];
 while(q.length){var z=q.shift();if(!z[0]||!P(z[0])||z[1]>3||near[z[0]])continue;
  near[z[0]]=1;var y=P(z[0]);q.push([y.pere.id,z[1]+1],[y.mere.id,z[1]+1])}
 (LY.fr||[]).forEach(function(i){near[i]=1});return near}
function vuRes(q){var box=B('vres');if(!box)return;box.innerHTML='';
 var out=cherche(q),near=vuProches();
 if(SEUL&&LY.ALL){var keep=LY.ALL;
  if(out!==null)out=out.filter(function(o){return keep.has(o.id)})}
 if(out===null){out=Array.from(SEUL&&LY.ALL?LY.ALL:Object.keys(S.p)).map(function(i){return {id:i,p:P(i)}})
  .filter(function(o){return o.p});
  out.sort(function(a,b){return (near[b.id]?1:0)-(near[a.id]?1:0)||
   NOM(a.p).localeCompare(NOM(b.p))})}
 if(!out.length){box.innerHTML='<div class="nope">Personne de ce nom dans l\u2019arbre.</div>';return}
 var pr=out.filter(function(o){return near[o.id]}),au=out.filter(function(o){return !near[o.id]});
 var n=0;
 function bloc(titre,lst){if(!lst.length||n>=60)return;
  var g=document.createElement('div');g.className='grp';g.textContent=titre;box.appendChild(g);
  lst.slice(0,Math.max(0,60-n)).forEach(function(o){n++;
   var b=document.createElement('button');b.className='r';
   var an=[AN2(o.p.nais.d),AN2(o.p.dec.d)].filter(Boolean).join('\u2013');
   b.innerHTML='<b>'+E(o.p.prenom||'?')+' '+E((o.p.nom||'').toUpperCase())+'</b>'+
    (an?' <i>'+E(an)+'</i>':'')+(o.p.nais.l?' <i>\u00b7 '+E(o.p.nais.l)+'</i>':'');
   b.onclick=function(){var w=B('pop-vu');if(w)w.classList.remove('on');
    B('vq').value='';centreSur(o.id)};box.appendChild(b)})}
 bloc('Autour de cette personne',pr);bloc('Tout l\u2019arbre',au);
 if(out.length>n){var d=document.createElement('div');d.className='nope';
  d.textContent='\u2026 et '+(out.length-n)+' autres. Pr\u00e9cise le nom.';box.appendChild(d)}}
function majVub(){var b=B('vub');if(!b)return;var p=P(S.racine);
 var a=p?AN2(p.nais.d):'';b.textContent=(p?NOM(p):'\u2026')+(a?' ('+a+')':'');b.title=b.textContent}
(function(){var q=B('vq');if(!q)return;
 q.addEventListener('input',function(){vuRes(q.value)});
 q.addEventListener('click',function(e){e.stopPropagation()});
 q.addEventListener('keydown',function(e){e.stopPropagation();
  if(e.key==='Enter'){var r=B('vres').querySelector('.r');if(r)r.click()}
  if(e.key==='Escape'){var w=B('pop-vu');if(w)w.classList.remove('on')}});
 var t=B('vub');if(t)t.addEventListener('click',function(){
  setTimeout(function(){if(B('pop-vu').classList.contains('on')){q.focus();vuRes(q.value)}},30)})})();

/* ---------- aller vers quelqu'un dans l'arbre ---------- */
function viser(id){if(!id||!P(id))return;
 if(!B('s-arbre').classList.contains('on'))onglet('arbre');
 if(!LY.Y||LY.Y[id]==null){centreSur(id);setTimeout(function(){fiche(id)},60);return}
 var r=vp.getBoundingClientRect();if(!r.width){fiche(id);return}
 var q=_POS(id);k=Math.max(k,.55);
 tx=r.width*.42-q[0]*k;ty=r.height*.5-q[1]*k;draw();net();fiche(id)}

/* ---------- moteur de recherche partagé ---------- */
function cherche(q){var s=String(q||'').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(!s)return null;
 var mots=s.split(/\s+/).filter(Boolean),out=[];
 Object.keys(S.p).forEach(function(id){var p=P(id);if(!p)return;
  var nom=((p.prenom||'')+' '+(p.nom||'')).toLowerCase()
   .normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(!mots.every(function(m){return nom.indexOf(m)>=0}))return;
  var deb=nom.split(/\s+/).some(function(w){return w.indexOf(mots[0])===0});
  out.push({id:id,p:p,sc:(deb?0:1)+(LY.Y&&LY.Y[id]!=null?0:.5)})});
 out.sort(function(a,b){return a.sc-b.sc||
  ((a.p.nom||'')+(a.p.prenom||'')).localeCompare((b.p.nom||'')+(b.p.prenom||''))});
 return out}
function cherRend(box,q,agir,vide){box.innerHTML='';
 var out=cherche(q);
 if(out===null){box.innerHTML='<div class="nope">'+vide+'</div>';return}
 if(!out.length){box.innerHTML='<div class="nope">Personne de ce nom dans l\u2019arbre.</div>';return}
 out.slice(0,40).forEach(function(o){var b=document.createElement('button');b.className='r';
  var an=[AN2(o.p.nais.d),AN2(o.p.dec.d)].filter(Boolean).join('\u2013');
  b.innerHTML='<b>'+E(o.p.prenom||'?')+' '+E((o.p.nom||'').toUpperCase())+'</b>'+
   (an?' <i>'+E(an)+'</i>':'')+(o.p.nais.l?'<br><i>'+E(o.p.nais.l)+'</i>':'');
  b.onclick=function(){agir(o.id)};box.appendChild(b)});
 if(out.length>40){var d=document.createElement('div');d.className='nope';
  d.textContent='\u2026 et '+(out.length-40)+' autres. Pr\u00e9cise le nom.';box.appendChild(d)}}

/* ---------- rechercher un ancêtre (sans changer la racine) ---------- */
function rcRes(q){var box=B('rres');if(!box)return;
 cherRend(box,q,function(id){var w=B('pop-rc');if(w)w.classList.remove('on');
  B('rq').value='';viser(id)},'Tape les premi\u00e8res lettres d\u2019un pr\u00e9nom ou d\u2019un nom.')}
(function(){var q=B('rq');if(!q)return;
 q.addEventListener('input',function(){rcRes(q.value)});
 q.addEventListener('click',function(e){e.stopPropagation()});
 q.addEventListener('keydown',function(e){e.stopPropagation();
  if(e.key==='Enter'){var r=B('rres').querySelector('.r');if(r)r.click()}
  if(e.key==='Escape'){var w=B('pop-rc');if(w)w.classList.remove('on')}});
 var t=B('rct');if(t)t.addEventListener('click',function(){
  setTimeout(function(){if(B('pop-rc').classList.contains('on')){q.focus();rcRes(q.value)}},30)})})();

/* ---------- « Qui es-tu ? » ---------- */
/* ---------- consentement a la mesure d'audience ---------- */
var GA_ID='G-EZCME04MSL';                 /* identifiant Google Analytics, G-XXXXXXXXXX */
var CKCLE='consent-mesure', CKDUREE=182*24*3600*1000;   /* six mois */
function ckLu(){try{var o=JSON.parse(localStorage.getItem(CKCLE)||'null');
 if(!o||!o.t||Date.now()-o.t>CKDUREE)return null;return o.v}catch(e){return null}}
function ckEcrit(v){try{localStorage.setItem(CKCLE,JSON.stringify({v:v,t:Date.now()}))}catch(e){}}
function gaCharge(){
 if(!GA_ID||window.__gaOn)return;window.__gaOn=1;
 window.dataLayer=window.dataLayer||[];
 function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
 gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',
  ad_personalization:'denied',analytics_storage:'denied'});
 gtag('consent','update',{analytics_storage:'granted'});
 var s=document.createElement('script');s.async=true;
 s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA_ID);
 document.head.appendChild(s);
 gtag('js',new Date());gtag('config',GA_ID,{anonymize_ip:true});}
function gaEfface(){try{document.cookie.split(';').forEach(function(c){
  var n=c.split('=')[0].trim();
  if(n.indexOf('_ga')===0||n==='_gid'){
   document.cookie=n+'=; Max-Age=0; path=/';
   document.cookie=n+'=; Max-Age=0; path=/; domain='+location.hostname}})}catch(e){}}
function ckFerme(){var d=B('rgpd');if(d)d.hidden=true}
function ckOuvre(){var d=B('rgpd');if(d)d.hidden=false}
function ckChoix(v){ckEcrit(v);ckFerme();
 if(v==='oui')gaCharge();else gaEfface();
 if(typeof quiDemarre==='function')quiDemarre()}
(function(){var d=B('rgpd');if(!d)return;
 var o=B('ck-oui'),n=B('ck-non');
 if(o)o.onclick=function(){ckChoix('oui')};
 if(n)n.onclick=function(){ckChoix('non')};
 /* fermer sans choisir vaut refus : on ne depose rien */
 d.addEventListener('click',function(e){if(e.target===d)ckChoix('non')});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!d.hidden)ckChoix('non')});
 var b=B('ck-b');if(b)b.onclick=ckOuvre;
 if(ckLu()==='oui')gaCharge()})();

var QCLE='qui-suis-je';
function qLire(){try{return localStorage.getItem(QCLE)}catch(e){return null}}
function qEcrire(v){try{localStorage.setItem(QCLE,v)}catch(e){}}
function qRes(q){var box=B('qres');if(!box)return;
 cherRend(box,q,function(id){qEcrire(id);qFerme();centreSur(id)},
  'Commence \u00e0 taper, les noms appara\u00eetront ici.')}
function qOuvre(){var d=B('qui');if(!d)return;d.hidden=false;
 var q=B('qq');if(q){q.value='';qRes('');setTimeout(function(){q.focus()},60)}}
function qFerme(){var d=B('qui');if(d)d.hidden=true}
(function(){var d=B('qui');if(!d)return;
 var q=B('qq');if(q)q.addEventListener('input',function(){qRes(q.value)});
 function qNon(){qEcrire('non');qFerme();racine0()}
 var n=B('qnon');if(n)n.onclick=qNon;
 d.addEventListener('click',function(e){if(e.target===d)qNon()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!d.hidden)qNon()});
 var b=B('qui-b');if(b)b.onclick=qOuvre;
 if(ckLu()===null){ckOuvre();return}
 quiDemarre()})();
function quiDemarre(){
 var v=qLire();
 if(!v)setTimeout(qOuvre,700);
 else if(v!=='non'&&P(v))setTimeout(function(){centreSur(v)},200)}

/* ---------- onglet Cousins ---------- */
let cousSel=0;
/* ascendance de la personne centrale, pour filtrer les cousinages */
let cousCacheId=null,cousCacheSet=null;
function cousAsc(id){
 if(cousCacheId===id&&cousCacheSet)return cousCacheSet;
 const vu=new Set(),f=[id];
 while(f.length){const x=f.pop();if(!x||vu.has(x))continue;vu.add(x);
  const p=P(x);if(!p)continue;
  if(p.pere&&p.pere.id)f.push(p.pere.id);
  if(p.mere&&p.mere.id)f.push(p.mere.id)}
 cousCacheId=id;cousCacheSet=vu;return vu}
function cousVisibles(){
 if(typeof COUSINS==='undefined')return [];
 const a=cousAsc(S.racine);
 return COUSINS.liste.filter(c=>!c.tete||a.has(c.tete))}

function cousOrd(n){return n+(n===1?'\u1d49\u02b3':'\u1d49')}
function cousNrm(x){return String(x||'').toLowerCase()
 .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function cousChemin(cible){if(!cible||!P(cible)||!P(S.racine))return null;
 var file=[[S.racine]],vus={};vus[S.racine]=1;
 while(file.length){var ch=file.shift(),x=ch[ch.length-1];
  if(x===cible)return ch.slice().reverse();
  var q=P(x);if(!q)continue;
  [q.pere&&q.pere.id,q.mere&&q.mere.id].forEach(function(y){
   if(y&&P(y)&&!vus[y]){vus[y]=1;file.push(ch.concat([y]))}})}
 return null}
function cousChaine(c){
 var ch=c.tete?cousChemin(c.tete):null;
 if(ch&&ch.length)return ch.map(function(i){var q=P(i);
  return [NOM(q),[AN2(q.nais.d),AN2(q.dec.d)].filter(Boolean).join('\u2013'),q.nais.l||'']});
 const r=P(S.racine);if(!r)return c.moi;
 const n=cousNrm(NOM(r));
 for(let i=0;i<c.moi.length;i++)if(cousNrm(c.moi[i][0])===n)return c.moi.slice(0,i+1);
 return c.moi}
function cousDeg(c){const a=cousChaine(c).length,b=c.eux.length;
 return {d:Math.min(a,b)-1,e:Math.abs(a-b),a:a,b:b}}
function cousDe(n){return /^[aeiouyàâéèêëîïôöûüh]/i.test(String(n||''))?'d\u2019'+n:'de '+n}
function cousPhrase(c){const g=cousDeg(c);
 let s='Cousins au '+cousOrd(g.d)+' degré \u2014 l\u2019ancêtre commun est à '+g.a+' générations '
  +cousDe(NOM(P(S.racine)||norm({}))||COUSINS.qui)+' et '+g.b+(c.fem?' d\u2019elle':' de lui');
 if(g.e)s+=' (écart de '+g.e+' génération'+(g.e>1?'s':'')+')';
 return s+'.'}
function cousEch(s){return String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function cousLigne(p){const nom=cousEch(p[0]);let d=cousEch(p[1]||'');
 if(p[2])d+=(d?' \u00b7 ':'')+cousEch(p[2]);
 return '<li><span class="nm">'+nom+'</span>'+(d?'<span class="dt">'+d+'</span>':'')+'</li>'}
function majCous(){const w=B('couswrap');if(!w)return;
 if(typeof COUSINS==='undefined'){w.innerHTML='<div class="cous-in"><p class="cous-st">Aucun cousinage enregistré.</p></div>';return}
 const tous=COUSINS.liste,L=cousVisibles(),cache=tous.length-L.length;
 const qui=cousEch(NOM(P(S.racine)||norm({})))||cousEch(COUSINS.qui);
 if(cousSel>=L.length)cousSel=0;
 let h='<div class="cous-in"><h1 class="cous-tt">Cousins célèbres</h1>';
 if(!L.length){h+='<p class="cous-st">Aucun des '+tous.length+' cousinages connus ne passe par '
   +qui+'. Reviens sur '+cousEch(COUSINS.qui)+' dans « Arbre de » pour les voir tous.</p></div>';
  w.innerHTML=h;return}
 h+='<p class="cous-st">'+L.length+' personnalité'+(L.length>1?'s':'')+' avec '
  +(L.length>1?'lesquelles ':'laquelle ')+qui+' partage un ancêtre, d\u2019après les cousinages '
  +'Geneastar de Geneanet. Clique un nom pour voir la bio, l\u2019ancêtre commun et les deux descendances.'
  +(cache?' <b>'+cache+' autre'+(cache>1?'s':'')+'</b> concerne'+(cache>1?'nt':'')
    +' une branche dont '+qui+' ne descend pas.':'')+'</p><div class="cous-g">';
 L.forEach((c,i)=>{const g=cousDeg(c);
  h+='<button class="cous-c" data-i="'+i+'" aria-pressed="'+(i===cousSel)+'">'
   +'<b>'+cousEch(c.nom)+'</b><span class="m">'+cousEch(c.metier)+'</span>'
   +'<span class="m">'+cousEch(c.vie)+'</span>'
   +'<span class="d">'+cousOrd(g.d)+' degré</span></button>'});
 h+='</div><div id="cous-p"></div></div>';
 w.innerHTML=h;
 w.querySelectorAll('.cous-c').forEach(b=>b.onclick=()=>{cousSel=+b.dataset.i;majCous();
  const p=B('cous-p');if(p)p.scrollIntoView({behavior:'smooth',block:'start'})});
 cousPanneau(L[cousSel])}
function cousPanneau(c){const p=B('cous-p');if(!p||!c)return;
 let h='<div class="cous-p"><h3>'+cousEch(c.nom)+'</h3>'
  +'<p class="vie">'+cousEch(c.metier)+' \u00b7 '+cousEch(c.vie)+'</p>'
  +'<p class="bio">'+cousEch(c.bio)+'</p>'
  +'<div class="cous-anc"><span class="k">Ancêtre commun</span>'
  +'<div class="n">'+cousEch(c.anc)+(c.conj?' <span style="color:#6b6257">\u00d7 '+cousEch(c.conj)+'</span>':'')+'</div>'
  +'<div class="s">'+cousEch(c.per)+(c.lieu?' \u00b7 '+cousEch(c.lieu):'')+'</div></div>'
  +'<div class="cous-cols">'
  +'<div class="cous-col a"><h4>La lignée de '+cousEch(COUSINS.qui)+'</h4><ul class="cous-l">'
  +cousChaine(c).map(cousLigne).join('')+'</ul></div>'
  +'<div class="cous-col b"><h4>La lignée de '+cousEch(c.nom.split(' ').slice(-1)[0])+'</h4><ul class="cous-l">'
  +c.eux.map(cousLigne).join('')+'</ul></div></div>';
 if(c.note)h+='<div class="cous-note"><span class="k">Le lien</span>'+cousEch(c.note)+'</div>';
 h+='<p class="cous-deg">'+cousPhrase(c)+'</p></div>';
 p.innerHTML=h}

/* ---------- carte ---------- */
const DEPN={};try{(DEP.features||[]).forEach(f=>{const q=f.properties||{};if(q.c)DEPN[q.c]=q.n})}catch(e){}
const PAYS={"IT": "Italie", "BE": "Belgique", "CH": "Suisse", "DE": "Allemagne", "ES": "Espagne", "LU": "Luxembourg", "NL": "Pays-Bas", "GB": "Royaume-Uni", "PT": "Portugal", "DZ": "Algérie", "MA": "Maroc", "TN": "Tunisie", "AT": "Autriche", "PL": "Pologne", "MC": "Monaco", "AD": "Andorre", "IE": "Irlande", "DK": "Danemark", "SE": "Suède", "NO": "Norvège", "FI": "Finlande", "CZ": "Tchéquie", "SK": "Slovaquie", "HU": "Hongrie", "RO": "Roumanie", "BG": "Bulgarie", "GR": "Grèce", "HR": "Croatie", "SI": "Slovénie", "RS": "Serbie", "TR": "Turquie", "RU": "Russie", "UA": "Ukraine", "US": "États-Unis", "CA": "Canada", "BR": "Brésil", "AR": "Argentine", "MX": "Mexique", "VN": "Viêt Nam", "SN": "Sénégal", "CI": "Côte d'Ivoire", "LB": "Liban", "MT": "Malte", "HT": "Haïti", "MG": "Madagascar", "AU": "Australie", "IN": "Inde", "CN": "Chine", "JP": "Japon", "EG": "Égypte", "IL": "Israël", "SY": "Syrie", "MR": "Mauritanie", "ML": "Mali", "CM": "Cameroun", "GA": "Gabon", "CG": "Congo", "CD": "Congo (RDC)", "BJ": "Bénin", "TG": "Togo", "BF": "Burkina Faso", "NE": "Niger", "TD": "Tchad", "GN": "Guinée", "CF": "Centrafrique", "DJ": "Djibouti", "KM": "Comores", "MU": "Maurice", "SC": "Seychelles", "LY": "Libye", "ZA": "Afrique du Sud", "NG": "Nigeria", "GH": "Ghana", "KE": "Kenya", "ET": "Éthiopie", "LT": "Lituanie", "LV": "Lettonie", "EE": "Estonie", "BY": "Biélorussie", "MD": "Moldavie", "AL": "Albanie", "BA": "Bosnie-Herzégovine", "MK": "Macédoine du Nord", "ME": "Monténégro", "XK": "Kosovo", "CY": "Chypre", "IS": "Islande", "NZ": "Nouvelle-Zélande", "CL": "Chili", "PE": "Pérou", "CO": "Colombie", "UY": "Uruguay", "VE": "Venezuela", "CU": "Cuba", "DO": "Rép. dominicaine", "KR": "Corée du Sud", "TH": "Thaïlande", "ID": "Indonésie", "PH": "Philippines", "MY": "Malaisie", "SG": "Singapour", "PK": "Pakistan", "BD": "Bangladesh", "IR": "Iran", "IQ": "Irak", "SA": "Arabie saoudite", "JO": "Jordanie", "KH": "Cambodge", "LA": "Laos", "MM": "Birmanie"};
Object.assign(DEPN,PAYS);
let map=null,couche=null,prevenu=false,IDX=null;
const nkey=v=>String(v||'').split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/^(la|le|les|l)[\s'\u2019-]+/,'').replace(/[^a-z0-9]/g,'');
function idx(){if(IDX)return IDX;IDX=new Map();
 const src=[typeof COMMUNES==='undefined'?'':COMMUNES, typeof MONDE==='undefined'?'':MONDE];
 src.forEach(S=>S&&S.split('\n').forEach(l=>{const a=l.split(',');if(a.length<4)return;
  const k=nkey(a[0]);if(!k)return;
  const v={lab:a[0],lat:(+a[1])/1e4,lon:(+a[2])/1e4,dep:a[3]};
  const e=IDX.get(k);if(e)e.push(v);else IDX.set(k,[v])}));
 return IDX}
const d2=(a,b)=>(a.lat-b.lat)*(a.lat-b.lat)+(a.lon-b.lon)*(a.lon-b.lon)*.45;
function cands(v){const o=COORDS[v]||COORDS[String(v).trim()];if(o)return [o];
 const k=nkey(v);if(!k)return [];return (idx().get(k)||[]).slice()}
function resout(vals){const out={},solo=[];
 vals.forEach(v=>{const c=cands(v);if(c.length===1){out[v]=c[0];solo.push(c[0])}});
 const ref=solo.length?{lat:solo.reduce((a,b)=>a+b.lat,0)/solo.length,lon:solo.reduce((a,b)=>a+b.lon,0)/solo.length}:null;
 vals.forEach(v=>{if(out[v])return;let c=cands(v);if(!c.length)return;
  const m=String(v).match(/(?:^|[\s(,])(\d{2,3})(?:[)\s,]|$)/);
  if(m){const d=m[1].length===2?m[1]:m[1];const f=c.filter(x=>x.dep===d);if(f.length)c=f}
  out[v]=ref?c.slice().sort((a,b)=>d2(a,ref)-d2(b,ref))[0]:c[0]});
 return out}
function initCarte(){if(map||typeof L==='undefined')return;
 /* zoomSnap 0 : plus de crans entiers, le zoom glisse comme sur un globe */
 map=L.map('map',{preferCanvas:true,zoomSnap:0,zoomDelta:1,
  wheelPxPerZoomLevel:170,wheelDebounceTime:18,zoomAnimationThreshold:10})
  .setView([46.9,2.4],6);
 map.createPane('fond');map.getPane('fond').style.zIndex=180;
 if(typeof EURO!=='undefined')L.geoJSON(EURO,{pane:'fond',
  style:{color:'#c4bba8',weight:.6,fillColor:'#efe9dc',fillOpacity:1}}).addTo(map);
 /* une seule couche : deux passes doublaient le dessin a chaque zoom */
 L.geoJSON(DEP,{pane:'fond',style:{color:'#8d8270',weight:.7,opacity:.5,
  fillColor:'#e9e0cd',fillOpacity:1}}).addTo(map);
 /* keepBuffer : on garde les tuiles voisines en memoire, sinon le fond blanchit
    des qu'on bouge ; updateWhenZooming : on ne recharge pas pendant l'animation */
 const t=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  {maxZoom:19,keepBuffer:5,updateWhenZooming:false,updateWhenIdle:false,
   attribution:'© OpenStreetMap'}).addTo(map);
 let ok=false;t.on('tileload',()=>{ok=true});
 t.on('tileerror',()=>{});
 couche=L.layerGroup().addTo(map);
 zoomContinu()}

/* Zoom continu facon globe : la molette de Leaflet avance par paliers animes,
   avec un temps mort puis un redessin. On la remplace par un zoom applique
   une fois par image, sans animation : la carte suit le doigt sans a-coup. */
/* Zoom de la molette : Leaflet anime l'echelle en CSS et ne recharge les tuiles
   qu'une fois le geste fini. Appliquer le zoom a chaque image, comme je le faisais,
   obligeait la carte a recharger sans arret, d'ou les blancs. */
/* Molette : chaque cran compte pour un bon demi-niveau et part a l'image suivante,
   sans temporisation. L'animation est courte et ne recharge les tuiles qu'a la fin. */
function zoomContinu(){if(!map)return;
 var cible=null,pt=null,prevu=false;
 map.scrollWheelZoom.disable();
 function applique(){
  prevu=false;
  if(cible==null)return;
  var c=cible;cible=null;
  if(Math.abs(c-map.getZoom())<.004)return;
  /* Leaflet abandonne en silence toute demande de zoom recue pendant qu'il anime :
     deux crans rapproches n'en faisaient qu'un. On solde l'animation en cours. */
  fini();
  /* Avec animation, Leaflet garde les tuiles actuelles et les met a l'echelle
     pendant la transition. Sans animation il les jette aussitot : on voyait
     le fond nu pendant un dixieme de seconde. */
  map.setZoomAround(pt,c,{animate:true,duration:.12});
 }
 /* Pendant son animation de zoom, Leaflet ignore le glissement : il fallait
    attendre la fin (~250 ms) avant de pouvoir deplacer la carte. Des que la main
    se pose, on termine l'animation en cours pour rendre la main tout de suite. */
 var fini=function(){
  try{if(map._animatingZoom&&map._onZoomTransitionEnd)map._onZoomTransitionEnd()}catch(e2){}};
 ['pointerdown','mousedown','touchstart'].forEach(function(ev){
  map.getContainer().addEventListener(ev,fini,{capture:true,passive:true})});
 map.getContainer().addEventListener('wheel',function(e){
  e.preventDefault();
  var d=e.deltaY;
  if(e.deltaMode===1)d*=16; else if(e.deltaMode===2)d*=400;   /* lignes ou pages */
  var pas=-d*(e.ctrlKey?.009:.0045);                          /* pincement du pave tactile */
  pas=Math.max(-.8,Math.min(.8,pas));                        /* un cran ~ un demi-niveau */
  /* on part du zoom vise, pas du zoom courant : les crans s'additionnent
     meme pendant une animation, sinon le geste perd des crans */
  if(cible==null)cible=map.getZoom();
  cible=Math.max(map.getMinZoom(),Math.min(map.getMaxZoom(),cible+pas));
  pt=map.mouseEventToContainerPoint(e);
  if(!prevu){prevu=true;requestAnimationFrame(applique)}
 },{passive:false})}
var PL=null,PLARR=[],INC=[],ANMIN=1600,ANMAX=2026,AN=null,PLAY=null;
function majCarte(){initCarte();if(!map||!couche)return;
 const pl={},inconnus=[],tous=[];
 const dedans=LY.ALL||new Set(Object.keys(S.p));
 const liste=Object.keys(S.p).filter(i=>dedans.has(i)||(LY.fr||[]).indexOf(i)>=0);
 liste.forEach(id=>{const p=P(id);['nais','dec'].forEach(f=>{const v=(p[f].l||'').trim();
  if(v&&tous.indexOf(v)<0)tous.push(v)})});
 const GEO=resout(tous);let mn=9999,mx=0;
 liste.forEach(id=>{const p=P(id);
  [['nais','né'],['dec','décédé']].forEach(([f,lab])=>{const v=(p[f].l||'').trim();if(!v)return;
   const c=GEO[v];
   if(!c){if(inconnus.indexOf(v)<0)inconnus.push(v);return}
   const e=pl[c.lab]||(pl[c.lab]={lab:c.lab,lat:c.lat,lon:c.lon,dep:c.dep,q:[]});
   let y=parseInt(AN2(p[f].d),10)||null;
   if(y!=null&&(y<1200||y>new Date().getFullYear()))y=null; /* garde-fou : code postal pris pour une annee */
   if(y){if(y<mn)mn=y;if(y>mx)mx=y}
   e.q.push({n:NOM(p),e:lab+(FEM(p)?'e':''),d:p[f].d||'?',b:coul(id),bi:bidx(id),id:id,y:y})})});
 PL=pl;INC=inconnus;
 if(!majCarte._cadre){const pts=Object.values(pl).map(z=>[z.lat,z.lon]);
  if(pts.length){majCarte._cadre=1;try{map.fitBounds(L.latLngBounds(pts).pad(.12))}catch(e){}}}
 /* ou se trouve chaque personne sur la carte : naissance d'abord, deces sinon */
 PPERS={};Object.keys(pl).forEach(function(z){var e=pl[z];e.q.forEach(function(x){
  var nais=x.e.charAt(0)==='n';
  if(!PPERS[x.id]||(nais&&!PPERS[x.id].nais))
   PPERS[x.id]={lab:e.lab,lat:e.lat,lon:e.lon,ev:x.e,d:x.d,n:x.n,b:x.b,nais:nais}})});
 PLARR=Object.values(pl).sort((a,b)=>(a.dep+a.lab).localeCompare(b.dep+b.lab));
 ANMIN=mn<9999?mn:1600;ANMAX=Math.max(mx,new Date().getFullYear());
 const sl=B('an');
 if(sl){sl.min=ANMIN;sl.max=ANMAX;sl.value=(AN===null?ANMAX:AN)}
 dessineCarte()}

var ONG='lieux';
/* ---------- Ephemeride : qui est ne ou mort tel jour, tel mois ---------- */
var EPH={mois:0,jour:0,type:'tout'};   /* mois 0 = toute l'annee, jour 0 = tout le mois */
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août',
          'septembre','octobre','novembre','décembre'];
/* jour et mois d'une date JJ/MM/AAAA ; les annees seules n'ont pas de jour */
function jm(d){var m=String(d||'').match(/^(\d{1,2})\/(\d{1,2})\/(\d{3,4})$/);
 if(!m)return null;var j=+m[1],mo=+m[2];
 if(mo<1||mo>12||j<1||j>31)return null;
 return {j:j,m:mo,a:+m[3]}}
/* les livres Geneanet donnaient le mariage dans le texte de la fiche :
   on le recupere la, faute de champ dedie */
var RX_MAR=[/[Mm]ari[ée]e?\s+le\s+(\d{1,2}\/\d{1,2}\/\d{4})/,
            /[Mm]ariage\s*:?\s*(?:le\s+)?(\d{1,2}\/\d{1,2}\/\d{4})/];
function mariageDe(p){if(!p||!p.notes)return null;
 var t=String(p.notes);
 for(var i=0;i<RX_MAR.length;i++){var m=t.match(RX_MAR[i]);if(m)return jm(m[1])}
 return null}
/* Le conjoint pour une date de mariage donnee. Beaucoup de fiches importees
   n'ont pas de lien conjoint : on retrouve alors le couple par leurs enfants,
   sinon le meme mariage serait affiche deux fois. */
var CPL=null;
function couples(){if(CPL)return CPL;CPL={};
 Object.keys(S.p).forEach(function(i){var q=P(i);if(!q)return;
  var pe=q.pere.id,me=q.mere.id;if(!pe||!me)return;
  (CPL[pe]=CPL[pe]||{})[me]=1;(CPL[me]=CPL[me]||{})[pe]=1});
 return CPL}
function conjointMarie(id,q){var p=P(id);
 var memeDate=function(x){var o=P(x);if(!o)return false;
  var r=mariageDe(o);return r&&r.j===q.j&&r.m===q.m&&r.a===q.a};
 var c=(p.conj||[]).filter(memeDate);
 if(c[0])return c[0];
 var cp=couples()[id]||{};
 for(var k in cp)if(memeDate(k))return k;
 return null}
function ephEvts(){
 /* LY.Y = les personnes reellement affichees : c'est ce que commande le
    nombre de generations. LY.ALL contient tous les ancetres atteignables. */
 var vus=Object.keys(LY.Y||{});
 (LY.fr||[]).forEach(function(i){if(vus.indexOf(i)<0)vus.push(i)});
 var out=[];
 vus.forEach(function(id){
  var bi=bidx(id);if(MFIL.size&&!MFIL.has(bi))return;
  var p=P(id);if(!p)return;
  [['nais','naissance'],['dec','deces']].forEach(function(f){
   if(EPH.type!=='tout'&&EPH.type!==f[1])return;
   var q=jm(p[f[0]].d);if(!q)return;
   if(EPH.mois&&q.m!==EPH.mois)return;
   if(EPH.jour&&q.j!==EPH.jour)return;
   out.push({id:id,p:p,kind:f[1],j:q.j,m:q.m,a:q.a,lieu:p[f[0]].l||''})});
  if(EPH.type==='tout'||EPH.type==='mariage'){
   var mq=mariageDe(p);
   if(mq&&(!EPH.mois||mq.m===EPH.mois)&&(!EPH.jour||mq.j===EPH.jour)){
    var cj=conjointMarie(id,mq);
    if(!(cj&&vus.indexOf(cj)>=0&&String(cj)<String(id)))   /* une seule entree par couple */
     out.push({id:id,p:p,kind:'mariage',j:mq.j,m:mq.m,a:mq.a,lieu:'',avec:cj})}}
 });
 out.sort(function(a,b){return a.m-b.m||a.j-b.j||a.a-b.a});
 return out}
/* annees revolues depuis une date, au jour pres : recalcule a chaque ouverture,
   donc dans un an les ages auront augmente tout seuls */
function ansDepuis(j,m,a){var h=new Date(),y=h.getFullYear()-a;
 var mh=h.getMonth()+1,jh=h.getDate();
 if(mh<m||(mh===m&&jh<j))y--;
 return y}
function estAujourdhui(j,m){var h=new Date();return h.getDate()===j&&h.getMonth()+1===m}
/* la phrase sous chaque evenement */
function ephPhrase(e){
 var p=e.p,n=ansDepuis(e.j,e.m,e.a);
 if(e.kind==='mariage')return 'il y a '+n+(n>1?' ans':' an');
 if(e.kind==='naissance'){
  var mortAn=parseInt(AN2(p.dec.d),10)||null;
  if(!p.dec.mort&&!mortAn&&n<110)
   return (estAujourdhui(e.j,e.m)?'anniversaire aujourd\u2019hui \u00b7 ':'')+
    (FEM(p)?'elle a ':'il a ')+n+' ans';
  return (FEM(p)?'elle aurait eu ':'il aurait eu ')+n+' ans';
 }
 return (FEM(p)?'morte il y a ':'mort il y a ')+n+(n>1?' ans':' an')}
/* age qu'avait une personne a une date donnee */
function ageA(p,j,m,a){if(bornee(p.nais.d))return null;
 var b=jm(p.nais.d);
 var na=b?b.a:(parseInt(AN2(p.nais.d),10)||null);
 if(!na)return null;
 var y=a-na;
 if(b&&(m<b.m||(m===b.m&&j<b.j)))y--;
 return (y>=0&&y<=110)?y:null}
/* « avant 1817 », « après 1936 » sont des bornes, pas des dates : en tirer un age
   donnerait un chiffre faux. Seules les dates fermees sont comptees. */
var RX_BORNE=/^\s*(avant|apr[e\u00e8]s|av|ap)\.?\s/i;
function bornee(d){return RX_BORNE.test(String(d||''))}
/* age au deces : exact si les deux dates sont completes, sinon par les annees */
function ageAuDeces(p){
 if(bornee(p.nais.d)||bornee(p.dec.d))return null;
 var a=jm(p.nais.d),b=jm(p.dec.d);
 if(a&&b){var y=b.a-a.a;if(b.m<a.m||(b.m===a.m&&b.j<a.j))y--;
  return (y>=0&&y<=120)?y:null}
 var na=parseInt(AN2(p.nais.d),10),nd=parseInt(AN2(p.dec.d),10);
 if(na&&nd){var z=nd-na;return (z>=0&&z<=120)?z:null}
 return null}
/* la ligne des ages, sous la phrase : on nomme les gens plutot que 'il' et 'elle' */
function ephAges(e){
 var p=e.p,pre=function(q){return (q.prenom||NOM(q)).split(' ')[0]};
 if(e.kind==='mariage'){
  var am=ageA(p,e.j,e.m,e.a),o=P(e.avec),ao=o?ageA(o,e.j,e.m,e.a):null;
  var q=[];
  if(am!=null)q.push(pre(p)+' avait '+am+' ans');
  if(ao!=null)q.push(pre(o)+' en avait '+ao);
  return q.join(', ')}
 if(e.kind==='deces'){var ad=ageAuDeces(p);
  return ad!=null?(pre(p)+' avait '+ad+' ans ce jour-l\u00e0'):''}
 var mortAn=parseInt(AN2(p.dec.d),10)||null;
 if(mortAn)return pre(p)+' est '+(FEM(p)?'morte':'mort')+' \u00e0 '+
  Math.max(0,(ageAuDeces(p)!=null?ageAuDeces(p):mortAn-e.a))+' ans';
 return ''}
/* ce que l'on sait d'autre sur la personne, pour la colonne de droite */
function ephDetails(id){
 var p=P(id),out=[];
 if(p.metier)out.push(['M\u00e9tier',p.metier]);
 var pe=P(p.pere.id),me=P(p.mere.id),par=[];
 if(pe)par.push(NOM(pe));
 if(me)par.push(NOM(me));
 if(par.length)out.push([(FEM(p)?'Fille':'Fils')+' de',par.join(' et ')]);
 var enf=enfantsDe(id).map(function(c){var q=P(c),a=AN2(q.nais.d);
  return NOM(q)+(a?' ('+a+')':'')});
 if(enf.length)out.push([enf.length>1?'Enfants':'Enfant',enf.join(', ')]);
 var l=[p.nais.l,p.dec.l].filter(Boolean);
 if(l.length===2&&l[0]!==l[1])out.push(['Parcours',l[0]+' \u2192 '+l[1]]);
 if(p.notes){var t=String(p.notes).replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
  if(t)out.push(['Note',t.length>220?t.slice(0,220)+'\u2026':t])}
 return out}

/* ---------- les records de la famille, sur le meme perimetre ---------- */
function ephPorte(){
 var vus=Object.keys(LY.Y||{});
 (LY.fr||[]).forEach(function(i){if(vus.indexOf(i)<0)vus.push(i)});
 return vus.filter(function(id){return !MFIL.size||MFIL.has(bidx(id))})}
/* garde les 3 meilleurs selon un score, du plus grand au plus petit (ou l'inverse) */
function top3(ids,calc,desc){
 var L=[];
 ids.forEach(function(i){var v=calc(i);if(v!=null)L.push({id:i,n:v})});
 L.sort(function(a,b){return desc?b.n-a.n:a.n-b.n});
 return L.slice(0,3)}
function ephRecords(){
 var ids=ephPorte(),R=[],an=new Date().getFullYear();
 var vieDe=function(i){var p=P(i);if(!p)return null;var a=ageAuDeces(p);
  return (a==null||a>115)?null:a};
 var neEn=function(i){var p=P(i);if(!p||bornee(p.nais.d))return null;
  var a=parseInt(AN2(p.nais.d),10);return (!a||a<1300||a>an)?null:a};
 var ageAuj=function(i){var p=P(i);if(!p||p.dec.mort||AN2(p.dec.d))return null;
  if(bornee(p.nais.d))return null;
  var q=jm(p.nais.d),a=parseInt(AN2(p.nais.d),10);if(!a)return null;
  var g=q?ansDepuis(q.j,q.m,q.a):(an-a);return (g<0||g>112)?null:g};
 var marEn=function(i){var q=mariageDe(P(i));return q?q.a:null};
 var ageMar=function(i){var p=P(i),q=mariageDe(p);if(!q)return null;
  var a=ageA(p,q.j,q.m,q.a);return (a==null||a<10)?null:a};
 var ans=function(v){return v+(v>1?' ans':' an')};
 R.push({t:'Les plus longues vies',l:top3(ids,vieDe,true),f:ans});
 R.push({t:'Les vies les plus courtes',l:top3(ids,vieDe,false),
  f:function(v){return v===0?'avant un an':ans(v)}});
 R.push({t:'Les plus anciennes naissances',l:top3(ids,neEn,false),f:function(v){return 'en '+v}});
 R.push({t:'Les doyens aujourd’hui',l:top3(ids,ageAuj,true),f:ans});
 R.push({t:'Les plus anciens mariages',l:top3(ids,marEn,false),f:function(v){return 'en '+v}});
 R.push({t:'Mariés les plus jeunes',l:top3(ids,ageMar,false),f:ans});
 return R.filter(function(r){return r.l.length})}

/* ---------- quelques chiffres sur l'ensemble du perimetre ---------- */
var JSEM=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function ephChiffres(){
 var ids=ephPorte(),C=[],an=new Date().getFullYear();
 var moy=function(L){return L.length?Math.round(L.reduce(function(a,b){return a+b},0)/L.length):null};
 var sommet=function(c){var k=null;for(var x in c)if(k===null||c[x]>c[k])k=x;return k};
 var vies=[],mars=[],mNais={},mDec={},pre={},com={},jsem={},h=0,f=0,plus=0,plusId=null;
 ids.forEach(function(i){var p=P(i);if(!p)return;
  var a=ageAuDeces(p);if(a!=null&&a<=115)vies.push(a);
  var q=mariageDe(p);
  if(q){var am=ageA(p,q.j,q.m,q.a);if(am!=null&&am>=10&&am<=90)mars.push(am)}
  var n=jm(p.nais.d);
  if(n){mNais[n.m]=(mNais[n.m]||0)+1;
   var d=new Date(n.a,n.m-1,n.j);
   if(n.a>1582)jsem[d.getDay()]=(jsem[d.getDay()]||0)+1}
  var d2=jm(p.dec.d);if(d2)mDec[d2.m]=(mDec[d2.m]||0)+1;
  var pr=(p.prenom||'').trim().split(/[\s-]+/)[0];
  if(pr)pre[pr]=(pre[pr]||0)+1;
  [p.nais.l,p.dec.l].forEach(function(l){l=(l||'').trim();if(l)com[l]=(com[l]||0)+1});
  if(p.genre==='M')h++;else if(p.genre==='F')f++;
  var g=LY.G[i];if(g!=null&&g>plus){plus=g;plusId=i}});
 var v=moy(vies);
 if(v)C.push({t:'Âge moyen au décès',v:v+' ans',d:'sur '+vies.length+' personnes'});
 var m=moy(mars);
 if(m)C.push({t:'Âge moyen au mariage',v:m+' ans',d:'sur '+mars.length+' mariages'});
 var bn=sommet(mNais);
 if(bn)C.push({t:'On naît surtout en',v:MOIS[bn-1],d:mNais[bn]+' naissances'});
 var bd=sommet(mDec);
 if(bd)C.push({t:'On meurt surtout en',v:MOIS[bd-1],d:mDec[bd]+' décès'});
 var bp=sommet(pre);
 if(bp)C.push({t:'Le prénom le plus porté',v:bp,d:pre[bp]+' personnes'});
 var bc=sommet(com);
 if(bc)C.push({t:'La commune la plus présente',v:bc,d:com[bc]+' événements'});
 var bj=sommet(jsem);
 if(bj!=null)C.push({t:'Le jour qui revient le plus',v:JSEM[bj],d:jsem[bj]+' naissances'});
 if(h+f)C.push({t:'Hommes et femmes',v:Math.round(100*h/(h+f))+' / '+Math.round(100*f/(h+f))+' %',
  d:h+' hommes, '+f+' femmes'});
 if(plusId&&P(plusId)){var ap=AN2(P(plusId).nais.d);
  C.push({t:'La génération la plus lointaine',v:'la '+plus+'e',
   d:NOM(P(plusId))+(ap?', né en '+ap:'')})}
 return C}
function ephBlocChiffres(box){
 var C=ephChiffres();if(!C.length)return;
 var t=document.createElement('p');t.className='lab';t.textContent='Quelques chiffres';
 box.appendChild(t);
 var g=document.createElement('div');g.className='chif';
 C.forEach(function(c){var d=document.createElement('div');d.className='ch';
  d.innerHTML='<u>'+E(c.t)+'</u><b>'+E(c.v)+'</b><i>'+E(c.d)+'</i>';
  g.appendChild(d)});
 box.appendChild(g)}
function ephEncadre(box){
 var R=ephRecords();if(!R.length)return;
 var t=document.createElement('p');t.className='lab';t.textContent='Les records de la famille';
 box.appendChild(t);
 var g=document.createElement('div');g.className='recs';
 R.forEach(function(r){
  var c=document.createElement('div');c.className='rec';
  var h=document.createElement('u');h.textContent=r.t;c.appendChild(h);
  r.l.forEach(function(o,k){var p=P(o.id);if(!p)return;
   var b=document.createElement('button');b.className='rl'+(k?'':' un');
   b.innerHTML='<span class="rg">'+(k+1)+'</span><b>'+E(NOM(p))+'</b><i>'+E(r.f(o.n))+'</i>';
   b.onclick=function(){onglet('arbre');fiche(o.id)};
   c.appendChild(b)});
  g.appendChild(c)});
 box.appendChild(g)}

/* ---------- taille du texte de l'éphéméride ---------- */
var EPHZ=1;try{EPHZ=parseFloat(localStorage.getItem('eph-zoom'))||1}catch(e){}
function ephZoom(v){EPHZ=Math.max(.8,Math.min(1.8,Math.round(v*20)/20));
 try{localStorage.setItem('eph-zoom',String(EPHZ))}catch(e){}
 var w=B('ephwrap'),b=w&&w.querySelector('.eph');
 if(b)b.style.zoom=EPHZ;
 var t=B('ephzv');if(t)t.textContent=Math.round(EPHZ*100)+'%'}
function ephZoomBarre(box){
 var z=document.createElement('span');z.id='ephz';
 var m=document.createElement('button');m.textContent='A\u2212';m.title='Texte plus petit';
 var v=document.createElement('b');v.id='ephzv';
 var p=document.createElement('button');p.textContent='A+';p.title='Texte plus grand';
 m.onclick=function(){ephZoom(EPHZ-.1)};p.onclick=function(){ephZoom(EPHZ+.1)};
 z.appendChild(m);z.appendChild(v);z.appendChild(p);box.appendChild(z)}
function ephPanneau(side){
 var box=document.createElement('div');box.className='eph';
 var intro=document.createElement('div');intro.className='intro';
 intro.innerHTML='<h2>\u00c9ph\u00e9m\u00e9ride familiale</h2>'+
  '<p>Les naissances et les d\u00e9c\u00e8s de la famille, rang\u00e9s par date dans l\u2019ann\u00e9e. '+
  'Choisis un mois pour voir qui est n\u00e9 ou mort \u00e0 cette p\u00e9riode, quelle que soit l\u2019ann\u00e9e. '+
  'Clique un nom pour ouvrir sa fiche dans l\u2019arbre.</p>';
 intro.classList.add('ephtete');ephZoomBarre(intro);box.appendChild(intro);
 /* mois */
 var tm=document.createElement('p');tm.className='lab';tm.textContent='1. Quelle période ?';
 box.appendChild(tm);
 var bm=document.createElement('div');bm.className='mois';
 var bt=document.createElement('button');bt.textContent='Toute l\u2019année';
 bt.className=EPH.mois?'':'on';
 bt.onclick=function(){EPH.mois=0;EPH.jour=0;majEph()};bm.appendChild(bt);
 MOIS.forEach(function(nm,i){var b=document.createElement('button');
  b.textContent=nm.slice(0,4);b.title=nm;
  b.className=(EPH.mois===i+1?'on':'');
  b.onclick=function(){EPH.mois=i+1;majEph()};bm.appendChild(b)});
 box.appendChild(bm);
 /* jour, seulement si un mois est choisi */
 if(EPH.mois){
  var lj=document.createElement('label');lj.className='jl';
  lj.innerHTML='<span>Jour</span>';
  var sj=document.createElement('select');
  var o0=document.createElement('option');o0.value='0';o0.textContent='tout le mois';
  sj.appendChild(o0);
  var nbj=[31,29,31,30,31,30,31,31,30,31,30,31][EPH.mois-1];
  for(var d=1;d<=nbj;d++){var o=document.createElement('option');o.value=String(d);
   o.textContent=d+' '+MOIS[EPH.mois-1];sj.appendChild(o)}
  sj.value=String(EPH.jour);
  sj.onchange=function(){EPH.jour=+sj.value;majEph()};
  lj.appendChild(sj);box.appendChild(lj)}
 /* type d'evenement */
 var tt=document.createElement('p');tt.className='lab';tt.textContent='2. Quels événements ?';
 box.appendChild(tt);
 var bt2=document.createElement('div');bt2.className='typ';
 [['tout','Tout'],['naissance','Naissances'],['mariage','Mariages'],['deces','Décès']].forEach(function(t){
  var b=document.createElement('button');b.textContent=t[1];
  b.className=(EPH.type===t[0]?'on':'');
  b.onclick=function(){EPH.type=t[0];majEph()};bt2.appendChild(b)});
 box.appendChild(bt2);
 /* qui l'on regarde : personne de depart, profondeur, familles */
 var tq=document.createElement('p');tq.className='lab';tq.textContent='3. Quelles personnes ?';
 box.appendChild(tq);
 var aq=document.createElement('p');aq.className='aide';
 aq.textContent='L\u2019\u00e9ph\u00e9m\u00e9ride ne regarde que les anc\u00eatres de la personne choisie, '+
  'sur le nombre de g\u00e9n\u00e9rations indiqu\u00e9. Les pastilles de couleur limitent \u00e0 une ou plusieurs branches.';
 box.appendChild(aq);
 var cadre=document.createElement('div');cadre.className='cadre';
 var l1=document.createElement('label');l1.className='jl';
 l1.innerHTML='<span>Depuis</span>';
 var sp=document.createElement('select');
 Object.keys(S.p).map(function(i){return {i:i,n:NOM(P(i)),a:AN2(P(i).nais.d)}})
  .sort(function(a,b){return a.n.localeCompare(b.n)})
  .forEach(function(q){var o=document.createElement('option');o.value=q.i;
   o.textContent=q.n+(q.a?' ('+q.a+')':'');sp.appendChild(o)});
 sp.value=S.racine;
 sp.onchange=function(){centreSur(sp.value);majEph()};
 l1.appendChild(sp);cadre.appendChild(l1);
 var l2=document.createElement('label');l2.className='jl';
 l2.innerHTML='<span>G\u00e9n\u00e9rations</span>';
 var sg=document.createElement('select');
 var mx=Math.max(2,(LY.profMax||0)+1);
 for(var n=1;n<=mx;n++){var o2=document.createElement('option');o2.value=String(n);
  o2.textContent=(n>=mx?'toutes ('+n+')':String(n));sg.appendChild(o2)}
 sg.value=String(Math.min(mx,(LY.maxG||0)+1));
 sg.onchange=function(){var s=B('gen');if(s){s.value=sg.value;s.oninput.call(s)}
  setTimeout(majEph,30)};
 l2.appendChild(sg);cadre.appendChild(l2);
 box.appendChild(cadre);
 /* familles : memes couleurs et meme filtre que la carte */
 var gps=GPS8(),fam=document.createElement('div');fam.className='fam';
 for(var k=0;k<8;k++){(function(i){var gid=gps[i];if(!gid||!P(gid))return;
  var bb=document.createElement('button'),on=MFIL.has(i);
  bb.className='fb'+(on?' on':'');
  bb.style.borderColor=COL[i];if(on)bb.style.background=COL[i];
  bb.innerHTML='<span class="dot" style="background:'+(on?'#fff':COL[i])+'"></span>'+E(brNom(gid));
  bb.onclick=function(){if(MFIL.has(i))MFIL.delete(i);else MFIL.add(i);majEph()};
  fam.appendChild(bb)})(k)}
 if(MFIL.size){var bt3=document.createElement('button');bt3.className='fb raz';
  bt3.textContent='Toutes les familles';
  bt3.onclick=function(){MFIL.clear();majEph()};fam.appendChild(bt3)}
 box.appendChild(fam);
 /* la liste */
 var tl=document.createElement('p');tl.className='lab';tl.textContent='Les événements';
 box.appendChild(tl);
 var evts=ephEvts();
 var cpt=document.createElement('div');cpt.className='ecpt';
 var quoi=EPH.type==='naissance'?'naissance':EPH.type==='deces'?'d\u00e9c\u00e8s'
  :EPH.type==='mariage'?'mariage':'\u00e9v\u00e9nement';
 var quand=EPH.jour?(EPH.jour+' '+MOIS[EPH.mois-1]):(EPH.mois?('en '+MOIS[EPH.mois-1]):'dans l\u2019ann\u00e9e');
 cpt.textContent=evts.length
  ? evts.length+' '+quoi+(evts.length>1&&quoi!=='d\u00e9c\u00e8s'?'s':'')+' '+quand
  : 'Aucun '+quoi+' '+quand;
 box.appendChild(cpt);
 var cur='';
 evts.forEach(function(e){
  var cle=e.m+'-'+e.j;
  if(cle!==cur){cur=cle;var h=document.createElement('h3');h.className='ejour';
   h.textContent=e.j+' '+MOIS[e.m-1];
   if(estAujourdhui(e.j,e.m)){h.className+=' auj';
    var bd=document.createElement('span');bd.className='bdg';bd.textContent='aujourd\u2019hui';
    h.appendChild(bd)}
   box.appendChild(h)}
  var b=document.createElement('button');b.className='ev';
  var det=ephDetails(e.id);
  var ET={naissance:'Naissance',mariage:'Mariage',deces:'Décès'}[e.kind];
  var ages=ephAges(e);
  b.innerHTML='<span class="tag t-'+e.kind+'" style="--c:'+coul(e.id)+'">'+ET+'</span>'+
   '<span class="pn"><b>'+E(NOM(e.p))+
   (e.kind==='mariage'&&P(e.avec)?' <u>et</u> '+E(NOM(P(e.avec))):'')+'</b>'+
   '<i>en '+e.a+(e.lieu?' \u00e0 '+E(e.lieu):'')+'</i>'+
   '<em>'+E(ephPhrase(e))+'</em>'+
   (ages?'<small>'+E(ages)+'</small>':'')+'</span>'+
   (det.length?'<span class="det">'+det.map(function(d){
     return '<span class="dl"><u>'+E(d[0])+'</u>'+E(d[1])+'</span>'}).join('')+'</span>':'');
  b.onclick=function(){onglet('arbre');fiche(e.id)};
  box.appendChild(b)});
 if(!evts.length){var v=document.createElement('p');v.className='onote';
  v.textContent='Personne dans ce cadre n\u2019a de date au jour pr\u00e8s pour cette p\u00e9riode. '+
   'Beaucoup d\u2019anc\u00eatres anciens n\u2019ont qu\u2019une ann\u00e9e.';box.appendChild(v)}
 var cg=document.createElement('aside');cg.className='eph-cote eph-g';
 var cd=document.createElement('aside');cd.className='eph-cote eph-d';
 ephEncadre(cg);ephBlocChiffres(cd);
 if(cg.childNodes.length||cd.childNodes.length){
  var grille=document.createElement('div');grille.className='eph-grid';
  var cent=document.createElement('div');cent.className='eph-main';
  while(box.firstChild)cent.appendChild(box.firstChild);
  grille.appendChild(cg);grille.appendChild(cent);grille.appendChild(cd);box.appendChild(grille)}
 box.style.zoom=EPHZ;
 side.appendChild(box);
 side.onwheel=function(e){if(!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();ephZoom(EPHZ+(e.deltaY<0?.05:-.05))};
 ephZoom(EPHZ)}

var MFIL=new Set();
/* part genealogique de chaque origine : on descend chaque ligne jusqu'a son
   plus ancien ancetre connu, et on lui attribue sa part (1/2^generation). */
function depDe(id){const p=P(id);if(!p)return null;
 const f=v=>{v=(v||'').trim();if(!v)return null;
  const o=COORDS[v];if(o)return o.dep;
  const c=idx().get(nkey(v));return c&&c.length?c[0].dep:null};
 return f(p.nais&&p.nais.l)||f(p.dec&&p.dec.l)}
function origines(){const acc={};
 (function walk(id,part,herit,prof){
   if(!id||!P(id)||part<1e-9||prof>24)return;
   const p=P(id),d=depDe(id)||herit;
   const pe=p.pere&&p.pere.id&&P(p.pere.id)?p.pere.id:null,
         me=p.mere&&p.mere.id&&P(p.mere.id)?p.mere.id:null;
   if(pe&&me){walk(pe,part/2,d,prof+1);walk(me,part/2,d,prof+1);return}
   if(pe){walk(pe,part/2,d,prof+1);acc[d||'?']=(acc[d||'?']||0)+part/2;return}
   if(me){walk(me,part/2,d,prof+1);acc[d||'?']=(acc[d||'?']||0)+part/2;return}
   acc[d||'?']=(acc[d||'?']||0)+part;
 })(S.racine,1,null,0);
 return Object.keys(acc).map(d=>({dep:d,part:acc[d]})).sort((a,b)=>b.part-a.part)}

var MHINT=1;
function majMHint(){var el=B('mhint');if(!el)return;
 if(!MHINT){el.style.display='none';return}
 el.style.display='';
 el.innerHTML='<button class="x" title="Masquer">\u00d7</button>'+
  '<b>Chaque point est une commune.</b> Sa taille donne le nombre de personnes qui y sont n\u00e9es ou mortes, '+
  'sa couleur la famille, et plus il est fonc\u00e9 plus c\u2019est r\u00e9cent. Clique un point pour voir qui.';
 ['pointerdown','pointermove','pointerup','wheel','click','dblclick'].forEach(function(ev){
  el.addEventListener(ev,function(e){e.stopPropagation()})});
 var x=el.querySelector('.x');
 x.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();
  MHINT=0;majMHint();try{localStorage.setItem(LS+'-mhint','0')}catch(e2){}})}
try{if(localStorage.getItem(LS+'-mhint')==='0')MHINT=0}catch(e){}
var SQ='';
var PQ='',PPERS={};
function sansAcc(s){return String(s||'').toLowerCase()
 .normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
/* cherche une personne et emmene la carte sur son lieu */
function persRes(box,mk){box.innerHTML='';
 var s=sansAcc(PQ).trim();if(!s)return;
 var mots=s.split(/\s+/).filter(Boolean),out=[];
 Object.keys(S.p).forEach(function(id){var p=P(id);if(!p)return;
  var nom=sansAcc((p.prenom||'')+' '+(p.nom||''));
  if(!mots.every(function(m){return nom.indexOf(m)>=0}))return;
  var deb=nom.split(/\s+/).some(function(w){return w.indexOf(mots[0])===0});
  out.push({id:id,p:p,ou:PPERS[id]||null,sc:(deb?0:1)+(PPERS[id]?0:2)})});
 out.sort(function(a,b){return a.sc-b.sc||
  ((a.p.nom||'')+(a.p.prenom||'')).localeCompare((b.p.nom||'')+(b.p.prenom||''))});
 if(!out.length){box.innerHTML='<div class="nope">Personne de ce nom dans l\u2019arbre.</div>';return}
 out.slice(0,30).forEach(function(o){var b=document.createElement('button');
  b.className='r'+(o.ou?'':' sans');
  var an=[AN2(o.p.nais.d),AN2(o.p.dec.d)].filter(Boolean).join('\u2013');
  b.innerHTML='<span class="dot" style="background:'+(o.ou?o.ou.b:'#b9b0a0')+'"></span>'+
   '<span class="pn"><b>'+E(o.p.prenom||'?')+' '+E((o.p.nom||'').toUpperCase())+'</b>'+
   '<i>'+(o.ou?E(o.ou.ev)+' \u00e0 '+E(o.ou.lab):'aucun lieu connu')+
   (an?' \u00b7 '+E(an):'')+'</i></span>';
  if(o.ou)b.onclick=function(){map.flyTo([o.ou.lat,o.ou.lon],13,{duration:.9});
   var m=mk[o.ou.lab];if(m)setTimeout(function(){m.openPopup()},950);
   var sd=B('side');if(sd)sd.classList.remove('show');var bg=B('burger');if(bg)bg.textContent='Lieux'};
  else b.disabled=true;
  box.appendChild(b)});
 if(out.length>30){var d=document.createElement('div');d.className='nope';
  d.textContent='\u2026 et '+(out.length-30)+' autres. Pr\u00e9cise le nom.';box.appendChild(d)}}

function dessineCarte(){if(!map||!couche||!PL)return;couche.clearLayers();majMHint();
 const tout=(AN===null),an=tout?ANMAX:AN,den=Math.max(1,an-ANMIN);
 const side=B('side');side.innerHTML='';let cur='';
 const tete=document.createElement('div');tete.className='tete';
 /* un seul bouton : il cadre sur tous les lieux, ou qu'ils soient */
 const bf=document.createElement('button');bf.textContent='Tout voir';
 bf.title='Recadrer la carte sur tous les lieux de l\u2019arbre';
 bf.onclick=function(){
  if(!PLARR.length){map.flyTo([46.9,2.4],6,{duration:.8});return}
  map.flyToBounds(L.latLngBounds(PLARR.map(z=>[z.lat,z.lon])).pad(.12),{duration:.9})};
 tete.appendChild(bf);
 side.appendChild(tete);
 const gps=GPS8();
 const lgb=document.createElement('div');lgb.className='mlg';
 const ttl=document.createElement('h4');ttl.textContent='Familles \u2014 clique pour filtrer';
 lgb.appendChild(ttl);
 for(let k=0;k<8;k+=2){
  const row=document.createElement('div');row.className='cp';let vide=true;
  [k,k+1].forEach((i,n)=>{const gid=gps[i];
   if(!gid||!P(gid))return;
   if(!vide){const amp=document.createElement('span');amp.className='amp';
    amp.textContent='\u00d7';row.appendChild(amp)}
   vide=false;
   const b=document.createElement('button'),on=MFIL.has(i);
   b.setAttribute('aria-pressed',String(on));
   b.style.borderColor=COL[i];b.style.background=on?COL[i]:'#fff';
   b.innerHTML='<span class="dot" style="background:'+(on?'#fff':COL[i])+'"></span>'+
     '<span class="nm">'+E(brNom(gid))+'</span>';
   b.onclick=()=>{if(MFIL.has(i))MFIL.delete(i);else MFIL.add(i);dessineCarte()};
   row.appendChild(b)});
  if(!vide)lgb.appendChild(row)}
 const act=document.createElement('div');act.className='act';
 const bt=document.createElement('button');bt.textContent='Toutes';
 bt.onclick=()=>{MFIL.clear();dessineCarte()};act.appendChild(bt);
 if(MFIL.size){const bn=document.createElement('button');bn.textContent='Inverser';
  bn.onclick=()=>{const n=new Set();for(let i=0;i<8;i++)if(!MFIL.has(i)&&gps[i]&&P(gps[i]))n.add(i);
   MFIL=n;dessineCarte()};act.appendChild(bn)}
 lgb.appendChild(act);
 const nb=document.createElement('div');
 nb.style.cssText='color:#6f6454;font-size:12.5px;padding-top:8px';
 nb.textContent=MFIL.size?('Filtre actif \u00b7 '+MFIL.size+' famille'+(MFIL.size>1?'s':''))
  :'Plus c\u2019est r\u00e9cent, plus c\u2019est fonc\u00e9.';
 lgb.appendChild(nb);
 side.appendChild(lgb);
 const ong=document.createElement('div');ong.className='ong';
 [['lieux','Lieux'],['origines','Origines']].forEach(([k,lab])=>{
  const t=document.createElement('button');t.textContent=lab;
  t.className='tb'+(ONG===k?' on':'');
  t.onclick=()=>{ONG=k;dessineCarte()};ong.appendChild(t)});
 side.appendChild(ong);
 const lst=document.createElement('div');lst.style.display=(ONG==='lieux'?'':'none');side.appendChild(lst);
 if(ONG==='lieux'){const sq=document.createElement('input');sq.id='sq';sq.type='search';
  sq.placeholder='Chercher une commune\u2026';sq.value=SQ;
  sq.oninput=()=>{SQ=sq.value;const f=nkey(SQ);
   [...lst.querySelectorAll('button')].forEach(b=>{
    b.style.display=(!f||nkey(b.textContent).indexOf(f)>=0)?'':'none'});
   [...lst.querySelectorAll('h3')].forEach(hh=>{let n=hh.nextElementSibling,vu=false;
    while(n&&n.tagName==='BUTTON'){if(n.style.display!=='none')vu=true;n=n.nextElementSibling}
    hh.style.display=vu?'':'none'})};
  lst.appendChild(sq);
  const pq=document.createElement('input');pq.id='pq';pq.type='search';
  pq.placeholder='Chercher un anc\u00eatre\u2026';pq.value=PQ;
  const pr=document.createElement('div');pr.id='pres';
  pq.oninput=()=>{PQ=pq.value;persRes(pr,mk)};
  pq.onkeydown=e=>{if(e.key==='Enter'){const b=pr.querySelector('.r');if(b)b.click()}};
  lst.appendChild(pq);lst.appendChild(pr)}
 const mk={};let nl=0,nev=0;
 PLARR.forEach(e=>{
  const q=e.q.filter(x=>(tout||(x.y!=null&&x.y<=an))&&(!MFIL.size||MFIL.has(x.bi)));
  if(!q.length)return;
  nl++;nev+=q.length;
  const br={};q.forEach(x=>{br[x.b]=(br[x.b]||0)+1});
  const c=Object.keys(br).sort((a,b)=>br[b]-br[a])[0]||SOUCHE;
  const ys=q.map(x=>x.y).filter(y=>y!=null);
  const yr=ys.length?Math.max.apply(null,ys):null;
  const u=Math.pow(yr==null?1:Math.max(0,Math.min(1,(yr-ANMIN)/den)),.7);
  const rad=Math.round(6.5+Math.sqrt(q.length)*3.4);
  L.circleMarker([e.lat,e.lon],{radius:rad+2.4,color:'#fff',weight:0,
   fillColor:'#fff',fillOpacity:.55*(.35+.65*u),interactive:false}).addTo(couche);
  const m=L.circleMarker([e.lat,e.lon],{radius:rad,
   color:c,weight:2,opacity:.35+.65*u,
   fillColor:c,fillOpacity:.2+.55*u}).addTo(couche);
  m.bindTooltip('<b>'+E(e.lab)+'</b> · '+q.length+(q.length>1?' personnes':' personne'),
   {direction:'top',opacity:1,className:'tt'});
  const li=q.slice().sort((a,b)=>(a.y||0)-(b.y||0));
  m.bindPopup('<h4>'+E(e.lab)+'</h4><div class="pd">'+E(DEPN[e.dep]||e.dep)+
   ' · '+q.length+(q.length>1?' personnes':' personne')+
   (tout?'':' sur '+e.q.length+' avant '+an)+'</div><ul>'+
   li.map(x=>'<li><span class="dot" style="background:'+x.b+'"></span>'+
    '<span class="pn"><b>'+E(x.n)+'</b><i>'+E(x.e)+' le '+E(x.d)+'</i></span></li>').join('')+
   '</ul>',{maxWidth:340});
  mk[e.lab]=m;
  if(e.dep!==cur){cur=e.dep;const h=document.createElement('h3');h.className='dep';
   h.textContent=(DEPN[e.dep]||e.dep)+' ('+e.dep+')';h.title='Zoomer sur ce d\u00e9partement';
   const dp=e.dep;h.onclick=()=>{const gg=PLARR.filter(z=>z.dep===dp);
    map.flyToBounds(L.latLngBounds(gg.map(z=>[z.lat,z.lon])).pad(.35),{duration:.9});side.classList.remove('show');var bg=B('burger');if(bg)bg.textContent='Lieux'};
   lst.appendChild(h)}
  const b=document.createElement('button');
  b.innerHTML='<span class="dot" style="background:'+c+';opacity:'+(.25+.75*u).toFixed(2)+'"></span><b>'+E(e.lab)+'</b> <i>\u00b7 '+q.length+'</i>';
  b.onclick=()=>{map.flyTo([e.lat,e.lon],15,{duration:.9});mk[e.lab].openPopup();side.classList.remove('show');var bg=B('burger');if(bg)bg.textContent='Lieux'};
  lst.appendChild(b)});
 if(ONG==='origines'){const og=document.createElement('div');
  const ori=origines(),mx=ori.length?ori[0].part:1;
  let oh='<p class="onote">D\u2019o\u00f9 viennent tes anc\u00eatres. Chaque ligne est suivie jusqu\u2019\u00e0 son plus ancien anc\u00eatre connu, et sa part compte pour 1/2 \u00e0 chaque g\u00e9n\u00e9ration. Le total fait 100&nbsp;%.</p>';
  ori.forEach(o=>{const pc=o.part*100;if(pc<0.01)return;
   const nomd=o.dep==='?'?'Origine inconnue':(DEPN[o.dep]||o.dep);
   const num=/^\d/.test(o.dep)?' ('+o.dep+')':'';
   oh+='<div class="org"><div class="orgt"><b>'+E(nomd)+'</b>'+E(num)+'<i>'+
    (pc>=1?pc.toFixed(1):pc.toFixed(2))+'\u00a0%</i></div>'+
    '<div class="orgb"><span style="width:'+(o.part/mx*100).toFixed(1)+'%"></span></div></div>'});
  og.innerHTML=oh;side.appendChild(og)}
 if(INC.length){const h=document.createElement('h3');h.textContent='Non localis\u00e9s';lst.appendChild(h);
  const d=document.createElement('p');d.className='nl';d.textContent=INC.join(', ');lst.appendChild(d)}
 const lab=B('anlab');
 if(lab)lab.textContent=(tout?'Toutes les \u00e9poques':'En '+an)+' \u00b7 '+nl+' lieu'+(nl>1?'x':'')+' \u00b7 '+nev+' \u00e9v\u00e9nement'+(nev>1?'s':'');
}
function stopPlay(){if(PLAY){clearInterval(PLAY);PLAY=null;const b=B('an-play');if(b)b.textContent='\u25b6 Animer'}}
function togglePlay(){if(PLAY){stopPlay();return}
 const b=B('an-play');if(b)b.textContent='\u25a0 Stop';
 let y=(AN===null||AN>=ANMAX)?ANMIN:AN;
 const pas=Math.max(1,Math.round((ANMAX-ANMIN)/170));
 PLAY=setInterval(()=>{y+=pas;
  if(y>=ANMAX){AN=null;B('an').value=ANMAX;dessineCarte();stopPlay();return}
  AN=y;B('an').value=y;dessineCarte()},70)}
/* un seul bouton pour ouvrir et refermer le panneau de la carte */
B('burger').onclick=function(){var s=B('side'),o=s.classList.toggle('show');
 B('burger').textContent=o?'\u2715 Fermer':'Lieux'};
B('an').oninput=function(){stopPlay();const v=+this.value;AN=(v>=ANMAX)?null:v;dessineCarte()};
B('an-tout').onclick=()=>{stopPlay();AN=null;B('an').value=ANMAX;dessineCarte()};
B('an-play').onclick=togglePlay;
B('fermer').onclick=ferme;
B('racine').onclick=racine0;
/* démarrage */
majRacine();rend();

/* ---------- modes de vue : classique / éventail / cône 3D ---------- */
var MODE='classique';
var FR0=132,FSTEP=80,FSPAN=Math.PI*1.72,FAN={w:0,h:0,n:[]};
var FRG=function(g){return FR0+g*FSTEP};
function fLeaves(id,path){var p=P(id);if(!p)return 1;
 var ps=[p.pere.id,p.mere.id].filter(function(x){return P(x)&&!path.has(x)});
 if(!ps.length)return 1;var np=new Set(path);np.add(id);
 return ps.reduce(function(s,x){return s+fLeaves(x,np)},0)}
function fanNodes(){var out=[];
 (function walk(id,g,a0,a1,path,par){var p=P(id);if(!p||g>19||path.has(id))return;
  var me=out.length;out.push({id:id,g:g,a0:a0,a1:a1,am:(a0+a1)/2,par:par});
  var np=new Set(path);np.add(id);
  var ps=[p.pere.id,p.mere.id].filter(function(x){return P(x)&&!np.has(x)});
  if(!ps.length)return;
  var tot=ps.reduce(function(s,x){return s+fLeaves(x,np)},0),a=a0;
  ps.forEach(function(x){var w=(a1-a0)*fLeaves(x,np)/tot;walk(x,g+1,a,a+w,np,me);a+=w})
 })(S.racine,0,-Math.PI/2-FSPAN/2,-Math.PI/2+FSPAN/2,new Set(),-1);
 return out}
function fanSvg(){
 var N=fanNodes();FAN.n=N;
 var maxg=0;N.forEach(function(n){if(n.g>maxg)maxg=n.g});
 var R=FRG(maxg),M=48,cx=R+M,cy=R+M;FAN.w=2*(R+M);FAN.h=2*(R+M);
 var o=[],pol=function(r,a){return[(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)]};
 for(var g=1;g<=maxg;g++)o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+FRG(g)+'" fill="none" class="col"/>');
 N.forEach(function(n){
  var p=P(n.id);if(!p)return;
  var c=coul(n.id),bj=bidx(n.id),sel=n.id===ouvert;
  var nom=E((p.nom||'').toUpperCase()),pre=E(p.prenom||''),an=E(vie(p)+(p.dec.mort?' \u2020':''));
  o.push('<g class="c b'+(bj<0?'s':bj)+'" data-id="'+E(n.id)+'">');
  if(n.g===0){
   o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+FR0+'" fill="#fff" stroke="'+c+'" stroke-width="'+(sel?7:5)+'"/>');
   o.push('<text x="'+cx+'" y="'+(cy-14)+'" class="gn" font-size="'+fit2(pre,20,FR0*1.6)+'">'+pre+'</text>');
   o.push('<text x="'+cx+'" y="'+(cy+12)+'" class="sn" fill="'+c+'" font-size="'+fit2(nom,23,FR0*1.6,.62)+'">'+nom+'</text>');
   o.push('<text x="'+cx+'" y="'+(cy+36)+'" class="dt" font-size="14">'+an+'</text></g>');return}
  var r1=FRG(n.g-1),r2=FRG(n.g),A=pol(r1,n.a0),Bp=pol(r2,n.a0),C=pol(r2,n.a1),D=pol(r1,n.a1);
  var big=(n.a1-n.a0)>Math.PI?1:0;
  o.push('<path d="M'+A[0]+' '+A[1]+'L'+Bp[0]+' '+Bp[1]+'A'+r2+' '+r2+' 0 '+big+' 1 '+C[0]+' '+C[1]+
   'L'+D[0]+' '+D[1]+'A'+r1+' '+r1+' 0 '+big+' 0 '+A[0]+' '+A[1]+'Z" fill="#fff" fill-opacity=".93" stroke="'+c+'" stroke-width="'+(sel?4.5:1.6)+'"/>');
  var rm=(r1+r2)/2,deg=n.am*180/Math.PI,arc=(n.a1-n.a0)*rm,mx=r2-r1-16;
  if(n.g<=2&&arc>88){
   var t=pol(rm,n.am);
   o.push('<g transform="translate('+t[0]+','+t[1]+') rotate('+(deg+90).toFixed(1)+')">');
   o.push('<text y="-7" class="gn" font-size="'+fit2(pre,16,mx)+'">'+pre+'</text>');
   o.push('<text y="11" class="sn" fill="'+c+'" font-size="'+fit2(nom,17,mx,.62)+'">'+nom+'</text>');
   o.push('<text y="27" class="dt" font-size="11.5">'+an+'</text></g>');
  }else if(arc>12){
   var flip=Math.cos(n.am)<0,rr=flip?deg+180:deg,xx=flip?-(r1+9):(r1+9),ta=flip?'end':'start';
   var lbl=nom+(AN2(p.nais.d)?' '+AN2(p.nais.d):''),two=arc>31;
   o.push('<g transform="translate('+cx+','+cy+') rotate('+rr.toFixed(1)+')">');
   o.push('<text x="'+xx+'" y="'+(two?-1:4)+'" text-anchor="'+ta+'" font-weight="800" fill="'+c+'" font-size="'+fit2(lbl,13.5,mx,.6)+'">'+lbl+'</text>');
   if(two)o.push('<text x="'+xx+'" y="14" text-anchor="'+ta+'" fill="#5c5243" font-size="'+fit2(pre,12,mx)+'">'+pre+'</text>');
   o.push('</g>')}
  o.push('</g>')});
 return o.join('')}
function svgTxt0(){if(MODE==='eventail'){var s=fanSvg();LY.w=FAN.w;LY.h=FAN.h;return s}
 if(MODE==='vertical')return svgTxtV();
 return svgTxt()}

/* --- 3D : couloir d'ancetres. La racine est devant, en bas ;
   chaque generation monte d'un cran ET recule en profondeur. --- */
var CV=null,CX2=null,YAW=0,PIT=.18,DIST=1,ZM=1,C3=[],CE=[],HIT=[],CFIT=true,CTR=[0,0,0];
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
 c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
var RISE=150,DEEP=230,SPR=190;
function coneBuild(){
 var ids=Object.keys(LY.Y);if(!ids.length){C3=[];CE=[];return}
 var mg=LY.maxG||1,n=LY.n||1;
 SPR=Math.max(120,Math.min(230,3400/Math.max(1,n)));
 RISE=Math.max(110,Math.min(190,1500/Math.max(1,mg)));
 DEEP=Math.max(150,Math.min(300,2200/Math.max(1,mg)));
 var cx=(n-1)/2,pos={};
 C3=ids.map(function(id,k){
  var g=LY.G[id]||0,slot=LY.Y[id]/ROW-1;
  pos[id]=k;
  return {id:id,g:g,x:(slot-cx)*SPR,y:g*RISE,z:g*DEEP}});
 CE=[];
 ids.forEach(function(id){var p=P(id);if(!p)return;
  [p.pere&&p.pere.id,p.mere&&p.mere.id].forEach(function(q){
   if(q&&pos[q]!=null)CE.push([pos[id],pos[q]])})});
 CTR=[0,mg*RISE*.5,mg*DEEP*.5];
 if(CFIT)coneDepart()}
function coneDepart(){CFIT=false;YAW=0;PIT=.16;ZM=1;
 var mg=LY.maxG||1;DIST=820+mg*DEEP*.5;coneAuto()}
function coneCanvas(){if(CV)return CV;
 CV=document.createElement('canvas');CV.id='cv';vp.appendChild(CV);CX2=CV.getContext('2d');
 var dr=false,mv=false,lx=0,ly=0,t0=0,pan=false;
 CV.addEventListener('pointerdown',function(e){e.preventDefault();CV.setPointerCapture(e.pointerId);
  dr=true;mv=false;pan=e.shiftKey||e.button===1;lx=e.clientX;ly=e.clientY;t0=e.timeStamp});
 CV.addEventListener('pointermove',function(e){if(!dr)return;
  var dx=e.clientX-lx,dy=e.clientY-ly;if(Math.abs(dx)+Math.abs(dy)>3)mv=true;
  if(pan){OFX+=dx;OFY+=dy}
  else{YAW+=dx*.005;PIT=Math.max(-.35,Math.min(1.1,PIT+dy*.004))}
  lx=e.clientX;ly=e.clientY;coneDraw()});
 var fin=function(e){if(!dr)return;dr=false;
  if(!mv&&e.timeStamp-t0<400){var r=CV.getBoundingClientRect(),hx=e.clientX-r.left,hy=e.clientY-r.top;
   for(var i=HIT.length-1;i>=0;i--){var h=HIT[i];
    if(hx>h.x-h.w/2&&hx<h.x+h.w/2&&hy>h.y-h.h/2&&hy<h.y+h.h/2){fiche(h.id);return}}}};
 CV.addEventListener('pointerup',fin);CV.addEventListener('pointercancel',fin);
 CV.addEventListener('wheel',function(e){e.preventDefault();
  var f=Math.exp(e.deltaY*.0013);DIST=Math.max(160,Math.min(90000,DIST*f));coneDraw()},{passive:false});
 return CV}
function coneFit(){var c=coneCanvas(),r=vp.getBoundingClientRect();
 if(!r.width)return;var d=Math.min(2,window.devicePixelRatio||1);
 c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);
 c.style.width=r.width+'px';c.style.height=r.height+'px';CX2.setTransform(d,0,0,d,0,0)}
var OFX=0,OFY=0;
function coneProj(w,h,zm,raw){
 if(zm==null)zm=ZM;
 var cy=Math.cos(YAW),sy=Math.sin(YAW),cp=Math.cos(PIT),sp=Math.sin(PIT),
     ox=w/2+(raw?0:OFX),oy=h/2+(raw?0:OFY),F=820;
 return C3.map(function(p){
  var x=p.x-CTR[0],y=p.y-CTR[1],z=p.z-CTR[2];
  var X=x*cy-z*sy,Z=x*sy+z*cy;
  var Y2=y*cp-Z*sp,Z2=y*sp+Z*cp;
  var dz=Z2+DIST,s=F/Math.max(DIST*.14,dz);
  return {id:p.id,g:p.g,sx:ox+X*s*zm,sy:oy-Y2*s*zm,s:s*zm,d:dz,vis:dz>DIST*.12}})}
/* boite englobante a l'ecran, fiches comprises */
function coneBox(w,h,zm){
 var a=1e9,b=-1e9,c=1e9,d=-1e9,n=0;
 coneProj(w,h,zm,true).forEach(function(q){if(!q.vis)return;n++;
  var hw=Math.max(27,66*q.s),hh=Math.max(11,24*q.s);
  a=Math.min(a,q.sx-hw);b=Math.max(b,q.sx+hw);
  c=Math.min(c,q.sy-hh);d=Math.max(d,q.sy+hh)});
 return n?{a:a,b:b,c:c,d:d}:null}
/* cadre la scene : echelle puis centrage reel du contenu */
function coneAuto(){var r=vp.getBoundingClientRect(),w=r.width,h=r.height;
 if(!w||!C3.length)return;
 var k1=coneBox(w,h,1);if(!k1)return;
 ZM=Math.max(.5,Math.min(1.35,Math.min(w*.94/Math.max(1,k1.b-k1.a),h*.9/Math.max(1,k1.d-k1.c))));
 var k2=coneBox(w,h,ZM);if(!k2)return;
 OFX=w/2-(k2.a+k2.b)/2;OFY=h/2-(k2.c+k2.d)/2}
function coneDraw(){if(!CV||!CX2)return;var r=vp.getBoundingClientRect(),w=r.width,h=r.height;
 if(!w||!C3.length)return;
 var gr=CX2.createLinearGradient(0,0,0,h);
 gr.addColorStop(0,'#e8e2d4');gr.addColorStop(1,'#faf7f0');
 CX2.fillStyle=gr;CX2.fillRect(0,0,w,h);
 var pr=coneProj(w,h);
 /* sol : une ligne d'horizon par generation */
 CX2.save();
 for(var g=0;g<=LY.maxG;g++){
  var row=pr.filter(function(q){return q.g===g&&q.vis});
  if(row.length<2)continue;
  var y0=row[0].sy,xa=Infinity,xb=-Infinity,ys=0;
  row.forEach(function(q){xa=Math.min(xa,q.sx);xb=Math.max(xb,q.sx);ys+=q.sy});
  ys/=row.length;
  CX2.strokeStyle='rgba(120,108,88,.16)';CX2.lineWidth=1;
  CX2.beginPath();CX2.moveTo(xa-60,ys+22*row[0].s);CX2.lineTo(xb+60,ys+22*row[0].s);CX2.stroke();
  if(row[0].s>.16){var lb=(HD[g]||('Génération '+g)).toUpperCase(),
    fs=Math.max(9,Math.min(12,12*row[0].s)),ly=ys+20*row[0].s;
   CX2.font='800 '+fs+'px system-ui';CX2.textAlign='left';CX2.textBaseline='middle';
   var tw=CX2.measureText(lb).width;
   CX2.fillStyle='rgba(250,247,240,.82)';
   rrect(CX2,10,ly-fs*.95,tw+14,fs*1.9,fs);CX2.fill();
   CX2.fillStyle='rgba(109,98,80,.85)';CX2.fillText(lb,17,ly)}}
 CX2.restore();
 CX2.lineWidth=1.4;
 CE.forEach(function(e){var a=pr[e[0]],b=pr[e[1]];if(!a||!b||!a.vis||!b.vis)return;
  CX2.strokeStyle=coul(C3[e[1]].id);CX2.globalAlpha=.3;
  CX2.beginPath();CX2.moveTo(a.sx,a.sy);CX2.lineTo(b.sx,b.sy);CX2.stroke()});
 CX2.globalAlpha=1;HIT=[];
 pr.map(function(q,i){return {q:q,i:i}}).filter(function(o){return o.q.vis})
   .sort(function(a,b){return b.q.d-a.q.d}).forEach(function(o){
  var q=o.q,p=P(q.id);if(!p)return;
  var bw=132*q.s,bh=42*q.s,c=coul(q.id),sel=q.id===ouvert;
  var fade=Math.max(.25,Math.min(1,1.35-q.d/(DIST*2.2)));
  if(bw<52&&!sel){var rd=Math.max(2.4,Math.min(9,bw*.14));
   CX2.fillStyle=c;CX2.globalAlpha=.75*fade;CX2.beginPath();CX2.arc(q.sx,q.sy,rd,0,6.2832);CX2.fill();
   CX2.globalAlpha=1;HIT.push({id:q.id,x:q.sx,y:q.sy,w:Math.max(18,rd*4),h:Math.max(18,rd*4)});return}
  bw=Math.max(52,bw);bh=Math.max(19,bh);
  CX2.globalAlpha=fade;
  CX2.fillStyle='#fff';CX2.strokeStyle=c;CX2.lineWidth=sel?3.5:1.5;
  rrect(CX2,q.sx-bw/2,q.sy-bh/2,bw,bh,Math.min(10,bh/3));CX2.fill();CX2.stroke();
  var fs=Math.max(7,Math.min(15,13.5*q.s));
  CX2.textAlign='center';CX2.textBaseline='middle';
  CX2.fillStyle=c;CX2.font='800 '+fs.toFixed(1)+'px system-ui';
  var nm=(p.nom||'').toUpperCase();
  while(nm.length>3&&CX2.measureText(nm).width>bw-9)nm=nm.slice(0,-1);
  var an=AN2(p.nais.d),pre=(p.prenom||'').split(' ')[0],
      trois=bh>46&&pre,two=an&&bh>27;
  if(trois){CX2.fillStyle='#5c5243';CX2.font='600 '+(fs*.82).toFixed(1)+'px system-ui';
   var pw=pre;while(pw.length>2&&CX2.measureText(pw).width>bw-10)pw=pw.slice(0,-1);
   CX2.fillText(pw,q.sx,q.sy-fs*.82);CX2.fillStyle=c;CX2.font='800 '+fs.toFixed(1)+'px system-ui'}
  CX2.fillText(nm,q.sx,q.sy+(trois?fs*.12:0)-(two&&!trois?fs*.34:0));
  if(two){CX2.fillStyle='#5c5243';CX2.font='600 '+(fs*.8).toFixed(1)+'px system-ui';
   CX2.fillText(an,q.sx,q.sy+(trois?fs*1.05:fs*.66))}
  CX2.globalAlpha=1;
  HIT.push({id:q.id,x:q.sx,y:q.sy,w:bw,h:bh})})}

/* --- boutons de mode --- */

/* --- vue verticale (racine en bas, ancetres vers le haut) --- */
var LWV=372,LHV=252,PADV=70,TOPV=150;
var XV=function(i){return PADV+W/2+(LY.Y[i]/ROW-1)*LWV},
    YV=function(i){return TOPV+(LY.maxG-(LY.G[i]||0))*LHV};
function svgTxtV(){
 var o=[],g,gy;
 var wmax=PADV*2+W+Math.max(0,LY.n-1)*LWV;
 for(g=0;g<=LY.maxG;g++){gy=TOPV+(LY.maxG-g)*LHV;
  o.push('<line x1="24" y1="'+(gy+H/2+34)+'" x2="'+(wmax-24)+'" y2="'+(gy+H/2+34)+'" class="col"/>');
  o.push('<text x="30" y="'+(gy+H/2+26)+'" text-anchor="start" class="hd2">GÉNÉRATION '+g+' · '+E(HD[g]||('Génération '+g)).toUpperCase()+'</text>')}
 Object.keys(LY.Y).forEach(function(id){var p=P(id);if(!p)return;
  var ps=[p.pere.id,p.mere.id].filter(function(x){return P(x)&&LY.Y[x]!=null});if(!ps.length)return;
  var cx=XV(id),cy=YV(id),mid=cy-H/2-(LHV-H)/2,xs=ps.map(XV);
  var c0=coul(ps[0]),k0=bcl(ps[0]);
  o.push('<path class="ln'+k0+'" stroke="'+c0+'" d="M'+cx+' '+(cy-H/2)+' V'+mid+'"/>');
  o.push('<path class="ln'+k0+'" stroke="'+c0+'" d="M'+Math.min.apply(0,xs)+' '+mid+' H'+Math.max.apply(0,xs)+'"/>');
  ps.forEach(function(x){var lien=(p.pere.id===x?p.pere.lien:p.mere.lien)||'bio';
   o.push('<path class="ln'+bcl(x)+(lien!=='bio'?' adp':'')+'" stroke="'+coul(x)+'" d="M'+XV(x)+' '+mid+' V'+(YV(x)+H/2)+'"/>')})});
 if(LY.fr.length){var bx=XV(S.racine),by=YV(S.racine),X0=bx+W/2+180,ST=300,CS=coul(S.racine),yb=by+H/2+22;
  o.push('<path class="ln sb" stroke="'+CS+'" d="M'+bx+' '+yb+' H'+(X0+(LY.fr.length-1)*ST)+'"/>');
  o.push('<path class="ln sb" stroke="'+CS+'" d="M'+bx+' '+(by+H/2)+' V'+yb+'"/>');
  LY.fr.forEach(function(id,n){var xx=X0+n*ST;
   o.push('<path class="ln sb" stroke="'+CS+'" d="M'+xx+' '+yb+' V'+(by+56)+'"/>');
   o.push(carte(xx,by,P(id),id,true))});
  wmax=Math.max(wmax,X0+(LY.fr.length-1)*ST+180)}
 Object.keys(LY.Y).forEach(function(id){var p=P(id);if(p)o.push(carte(XV(id),YV(id),p,id,false))});
 LY.w=wmax;LY.h=TOPV+LY.maxG*LHV+H/2+90;
 return o.join('')}

var MODES=[['classique','Classique'],['vertical','Vertical'],['eventail','Éventail']];
if(MODE==='cone')MODE='classique';
function majModes(){var m=B('modes');if(!m)return;m.innerHTML='';
 MODES.forEach(function(x){var b=document.createElement('button');b.textContent=x[1];
  b.setAttribute('aria-pressed',String(MODE===x[0]));
  b.onclick=function(){if(MODE===x[0])return;MODE=x[0];first=true;if(MODE==='cone')CFIT=true;rend();majModes();majHint()};
  m.appendChild(b)})}
majModes();


/* ---------- aide contextuelle + menus ---------- */
var AIDE={
 classique:'<b>Vue classique.</b> Tu es à gauche, tes ancêtres se déploient vers la droite : les parents, puis les grands-parents, et ainsi de suite. Clique une fiche pour tout savoir sur la personne.',
 vertical:'<b>Vue verticale.</b> Tu es en bas, tes ancêtres montent au-dessus de toi, une rangée par génération.',
 eventail:'<b>Éventail.</b> Toutes les générations d’un coup d’œil, en demi-cercle. Pratique pour voir quelle branche est la mieux remplie.'};
var AIDE_VUE=1;
function majHint(){var el=B('hint');if(!el)return;
 if(!AIDE_VUE){el.style.display='none';return}
 el.style.display='';
 el.innerHTML='<button class="x" title="Masquer">\u00d7</button>'+(AIDE[MODE]||'');
 ['pointerdown','pointermove','pointerup','wheel','click'].forEach(function(ev){
  el.addEventListener(ev,function(e){e.stopPropagation()})});
 var x=el.querySelector('.x');
 x.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();
  AIDE_VUE=0;majHint();try{localStorage.setItem(LS+'-aide','0')}catch(e2){}})}
try{if(localStorage.getItem(LS+'-aide')==='0')AIDE_VUE=0}catch(e){}
function pop(id){var w=B(id);if(!w)return;var b=w.querySelector('.gh');
 b.onclick=function(e){e.stopPropagation();
  document.querySelectorAll('.pop.on').forEach(function(o){if(o!==w)o.classList.remove('on')});
  w.classList.toggle('on')};
 w.querySelector('.menu').addEventListener('click',function(e){
  if(e.target.tagName==='BUTTON'&&e.target.id)w.classList.remove('on')})}

/* les boutons flottants ne doivent pas etre avales par le glissement de #vp */
(function(){var z=B('zc');if(!z)return;
 ['pointerdown','pointermove','pointerup','wheel','touchstart'].forEach(function(ev){
  z.addEventListener(ev,function(e){e.stopPropagation()},false)})})();
pop('pop-lg');pop('pop-ex');pop('pop-ct');pop('pop-rc');pop('pop-vu');

/* ---------- centrer sur quelqu'un ---------- */
function ctRes(q){var box=B('cres');if(!box)return;box.innerHTML='';
 var s=String(q||'').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(s.length<1){box.innerHTML='<div class="nope">Tape les premi\u00e8res lettres d\u2019un pr\u00e9nom ou d\u2019un nom.</div>';return}
 var mots=s.split(/\s+/).filter(Boolean),out=[];
 Object.keys(S.p).forEach(function(id){var p=P(id);if(!p)return;
  var nom=((p.prenom||'')+' '+(p.nom||'')).toLowerCase()
   .normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(!mots.every(function(m){return nom.indexOf(m)>=0}))return;
  var deb=nom.split(/\s+/).some(function(w){return w.indexOf(mots[0])===0});
  out.push({id:id,p:p,sc:(deb?0:1)+(LY.Y&&LY.Y[id]!=null?0:.5)})});
 out.sort(function(a,b){return a.sc-b.sc||
  ((a.p.nom||'')+(a.p.prenom||'')).localeCompare((b.p.nom||'')+(b.p.prenom||''))});
 if(!out.length){box.innerHTML='<div class="nope">Personne de ce nom dans l\u2019arbre.</div>';return}
 out.slice(0,40).forEach(function(o){var b=document.createElement('button');b.className='r';
  var an=[AN2(o.p.nais.d),AN2(o.p.dec.d)].filter(Boolean).join('\u2013');
  b.innerHTML='<b>'+E(o.p.prenom||'?')+' '+E((o.p.nom||'').toUpperCase())+'</b>'+
   (an?' <i>'+E(an)+'</i>':'')+(o.p.nais.l?'<br><i>'+E(o.p.nais.l)+'</i>':'');
  b.onclick=function(){var w=B('pop-ct');if(w)w.classList.remove('on');
   B('cq').value='';centreSur(o.id)};
  box.appendChild(b)});
 if(out.length>40){var d=document.createElement('div');d.className='nope';
  d.textContent='\u2026 et '+(out.length-40)+' autres. Pr\u00e9cise le nom.';box.appendChild(d)}}
(function(){var q=B('cq');if(!q)return;
 q.addEventListener('input',function(){ctRes(q.value)});
 q.addEventListener('click',function(e){e.stopPropagation()});
 q.addEventListener('keydown',function(e){e.stopPropagation();
  if(e.key==='Enter'){var r=B('cres').querySelector('.r');if(r)r.click()}
  if(e.key==='Escape'){var w=B('pop-ct');if(w)w.classList.remove('on')}});
 var t=B('ctt');if(t)t.addEventListener('click',function(){
  setTimeout(function(){if(B('pop-ct').classList.contains('on')){q.focus();ctRes(q.value)}},30)})})();
document.addEventListener('click',function(){document.querySelectorAll('.pop.on').forEach(function(o){o.classList.remove('on')})});

/* --- dépliage par branche --- */
function deplie(id){if(!id)return;OUV[id]=1;first=true;rend();majProf()}
function toutDeplier(){Object.keys(LY.Y).forEach(function(i){OUV[i]=1});
 var n=0;while(Object.keys(LY.cut).length&&n<22){Object.keys(LY.cut).forEach(function(i){OUV[i]=1});layout();n++}
 first=true;rend();majProf()}
function replier(){OUV={};first=true;rend();majProf()}
function majProf(){var m=B('prof');if(!m)return;m.innerHTML='';
 var nb=Object.keys(LY.Y).length,re=Object.keys(LY.cut).length;
 var s=document.createElement('b');s.className='pz';
 s.textContent=nb+' affichée'+(nb>1?'s':'')+' · '+(LY.maxG+1)+' gén.';
 m.appendChild(s);
 var mk=function(t,fn){var b=document.createElement('button');b.textContent=t;b.onclick=fn;return b};
 if(re)m.appendChild(mk('Tout déplier',toutDeplier));
 if(Object.keys(OUV).length)m.appendChild(mk('Replier',replier));
}

/* --- curseur de générations, en direct --- */
var rafP=null;
function rendLive(){if(rafP)return;rafP=requestAnimationFrame(function(){rafP=null;rend({stable:true})})}
function deplie(id){if(!id)return;OUV[id]=1;rend({stable:true})}
function toutDeplier(){PROF0=19;OUV={};rend({stable:true})}
function majProf(){var sl=B('gen'),v=B('genv'),n=B('genn');if(!sl)return;
 var mx=Math.max(2,(LY.profMax||0)+1);
 if(+sl.max!==mx)sl.max=mx;
 var cour=Math.min((PROF0||0)+1,mx);
 if(+sl.value!==cour)sl.value=cour;
 if(v)v.textContent=(cour>=mx?'toutes':cour);
 if(n){var q=Object.keys(LY.Y||{}).length;n.textContent=q+' affichée'+(q>1?'s':'')}}

/* --- changer la personne au centre de l'arbre --- */
var VSIG='';
function majVue(){var sel=B('vue');if(!sel)return;
 var ids=Object.keys(S.p),sig=ids.length+'|'+S.racine;
 if(sig!==VSIG){VSIG=sig;
  var near={},q=[[S.racine,0]];
  while(q.length){var z=q.shift();if(!z[0]||!P(z[0])||z[1]>3||near[z[0]])continue;
   near[z[0]]=1;var y=P(z[0]);q.push([y.pere.id,z[1]+1],[y.mere.id,z[1]+1])}
  (LY.fr||[]).forEach(function(i){near[i]=1});
  var pr=[],au=[];
  ids.forEach(function(i){(near[i]?pr:au).push(i)});
  var tri=function(a,b){return NOM(P(a)).localeCompare(NOM(P(b)))};
  pr.sort(tri);au.sort(tri);
  var lab=function(i){var p=P(i),a=AN2(p.nais.d);return NOM(p)+(a?' ('+a+')':'')};
  var h='<optgroup label="Autour de cette personne">';
  pr.forEach(function(i){h+='<option value="'+E(i)+'">'+E(lab(i))+'</option>'});
  h+='</optgroup><optgroup label="Tout l\u2019arbre">';
  au.forEach(function(i){h+='<option value="'+E(i)+'">'+E(lab(i))+'</option>'});
  sel.innerHTML=h+'</optgroup>'}
 if(sel.value!==S.racine)sel.value=S.racine;majVub()}
function centreSur(i){if(!i||!P(i)||i===S.racine)return;
 S.racine=i;OUV={};VSIG='';first=true;rend();majRacine();
 if(B('s-carte').classList.contains('on'))majCarte();
 if(ouvert)fiche(ouvert)}

B('gen').oninput=function(){var mx=Math.max(2,(LY.profMax||0)+1),v=+this.value;
 PROF0=(v>=mx)?19:(v-1);OUV={};rendLive()};
B('gen-moins').onclick=function(){var s=B('gen');s.value=Math.max(+s.min,(+s.value)-1);s.oninput.call(s)};
B('gen-plus').onclick=function(){var s=B('gen');s.value=Math.min(+s.max,(+s.value)+1);s.oninput.call(s)};
B('gen-tout').onclick=toutDeplier;
B('vue').onchange=function(){centreSur(this.value)};
majProf();majVue();

/* ---------- image de l'arbre : PNG et impression ---------- */
function svgEnPng(ech,nom){
 var src=svgExport();
 var s=src.match(/<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/);
 var w=s?+s[1]:1600,h=s?+s[2]:1000;
 var max=10000;                                   /* au-dela les navigateurs refusent la toile */
 ech=Math.min(ech,max/w,max/h);
 var img=new Image();
 img.onload=function(){
  var c=document.createElement('canvas');
  c.width=Math.round(w*ech);c.height=Math.round(h*ech);
  var g=c.getContext('2d');
  g.fillStyle='#faf6ec';g.fillRect(0,0,c.width,c.height);   /* fond papier, sinon transparent */
  g.drawImage(img,0,0,c.width,c.height);
  c.toBlob(function(b){
   if(!b){etat('Image impossible \u00e0 produire','err');return}
   var u=URL.createObjectURL(b),a=document.createElement('a');
   a.href=u;a.download=nom;document.body.appendChild(a);a.click();a.remove();
   setTimeout(function(){URL.revokeObjectURL(u)},4000);
   etat('Image t\u00e9l\u00e9charg\u00e9e \u2713','ok');
  },'image/png');
 };
 img.onerror=function(){etat('Image impossible \u00e0 produire','err')};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
}
function nomFichier(ext){
 var r=P(S.racine);
 var n=((r&&(r.prenom+' '+r.nom))||'arbre').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 return 'arbre-'+n+'-'+(LY.maxG+1)+'-generations.'+ext;
}
(function(){
 var bp=B('dl-png');if(bp)bp.onclick=function(){apercu()};
 var op=B('ov-png');if(op)op.onclick=function(){svgEnPng(2,nomFichier('png'))};
 var opr=B('ov-pr');if(opr)opr.onclick=function(){window.print()};
})();

/* ---------- PDF vectoriel : le texte reste du texte, net a toute echelle ---------- */
function svgEnPdf(nom){
 if(typeof window.jspdf==='undefined'){etat('PDF indisponible','err');return}
 var src=svgExport();
 var m=src.match(/<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/);
 var w=m?+m[1]:1600,h=m?+m[2]:1000;
 /* 1 unite du dessin = 1 px CSS ; 1 pt = 1/72 pouce, 1 px = 1/96 pouce */
 var pw=w*72/96,ph=h*72/96;
 var pdf=new window.jspdf.jsPDF({orientation:pw>ph?'landscape':'portrait',
  unit:'pt',format:[pw,ph],compress:true});
 /* le convertisseur lit un vrai noeud SVG : on le pose hors champ le temps du rendu */
 var box=document.createElement('div');
 box.style.cssText='position:fixed;left:-99999px;top:0;width:'+w+'px;height:'+h+'px';
 box.innerHTML=src;document.body.appendChild(box);
 var el=box.querySelector('svg');
 var fini=function(){try{box.remove()}catch(e){}};
 etat('Pr\u00e9paration du PDF\u2026','w');
 if(typeof window.svg2pdf==='function'||(window.svg2pdf&&window.svg2pdf.svg2pdf)){
  var conv=(typeof window.svg2pdf==='function')?window.svg2pdf:window.svg2pdf.svg2pdf;
  Promise.resolve(conv(el,pdf,{x:0,y:0,width:pw,height:ph}))
   .then(function(){pdf.save(nom);etat('PDF t\u00e9l\u00e9charg\u00e9 \u2713','ok');fini()})
   .catch(function(){fini();pdfImage(nom,src,w,h)});
 }else{fini();pdfImage(nom,src,w,h)}
}
/* repli : si la conversion vectorielle echoue, une image tres haute definition */
function pdfImage(nom,src,w,h){
 var ech=Math.min(4,16000/w,16000/h,Math.sqrt(60e6/(w*h)));   /* bornes des toiles des navigateurs */
 ech=Math.max(1,ech);
 var img=new Image();
 img.onload=function(){
  var c=document.createElement('canvas');
  c.width=Math.round(w*ech);c.height=Math.round(h*ech);
  var g=c.getContext('2d');
  g.fillStyle='#faf6ec';g.fillRect(0,0,c.width,c.height);
  g.drawImage(img,0,0,c.width,c.height);
  try{
   var pw=w*72/96,ph=h*72/96;
   var pdf=new window.jspdf.jsPDF({orientation:pw>ph?'landscape':'portrait',
    unit:'pt',format:[pw,ph],compress:true});
   pdf.addImage(c.toDataURL('image/png'),'PNG',0,0,pw,ph);  /* PNG : pas d'artefacts sur le texte */
   pdf.save(nom);etat('PDF t\u00e9l\u00e9charg\u00e9 \u2713','ok');
  }catch(e){etat('PDF impossible \u00e0 produire','err')}
 };
 img.onerror=function(){etat('PDF impossible \u00e0 produire','err')};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
}
(function(){var b=B('ov-pdf');if(b)b.onclick=function(){svgEnPdf(nomFichier('pdf'))}})();
