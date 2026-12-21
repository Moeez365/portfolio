(() => {
'use strict';
/* Moeez Nadeem | procedural portrait
   Right-handed coordinates, +Y up and +Z forward. No external assets. */
function buildMoeez() {
  const {sin,cos,PI,abs,sqrt,hypot,pow,sign,min,max} = Math;
  const TAU=2*PI;
  const positions=[], colors=[], indices=[];
  const skin=0xc78260, skinLight=0xd5926b, shadow=0xa75d45;
  const hair=0x221b20, dark=0x161419, lock=0x2c2326;
  const cream=0xf5e3c5, ivory=0xfff2dc, trim=0xd7b991, trouser=0xe9dbc5;
  const silver=0xd7d2ca, bronze=0x967453, leather=0x402824;
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,f)=>a.map(v=>v*f);
  const unit=a=>mul(a,1/(hypot(...a)||1));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sp=(x,n)=>sign(x)*pow(abs(x),n);
  function rotate([x,y,z],a=0,b=0,c=0) {
    const Y=y*cos(a)-z*sin(a), Z=y*sin(a)+z*cos(a);
    const X=x*cos(b)+Z*sin(b);
    return [X*cos(c)-Y*sin(c),X*sin(c)+Y*cos(c),Z*cos(b)-x*sin(b)];
  }
  function interpolate(points,t) {
    const q=max(0,min(1,t))*(points.length-1),i=min(points.length-2,Math.floor(q)),u=q-i;
    const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)];
    return b.map((v,k)=>v+.5*u*((c[k]-a[k])+u*((2*a[k]-5*v+4*c[k]-d[k])+u*(3*(v-c[k])+d[k]-a[k]))));
  }
  let transform=p=>p;
  function surface(col,nu,nv,fn) {
    const base=positions.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++) {
      const u=TAU*i/nu,v=j/nv;
      const [x,y,z,shade=1]=fn(u,v);
      positions.push(...transform([x,y,z]));
      const color=typeof col==='function'?col(u,v):col;
      for(const s of [16,8,0]) colors.push(min(255,Math.round((color>>s&255)*shade)));
      if(j<nv) {
        const a=base+nu*j+i,b=base+nu*j+(i+1)%nu;
        indices.push(a,b,a+nu,b,b+nu,a+nu);
      }
    }
  }
  function oval(col,center,size,angles=[],s=16,n=10,exp=1) {
    surface(col,s,n,(u,v)=>{
      const a=PI*(v-.5),r=sp(cos(a),exp);
      const p=[sp(sin(u),exp)*r*size[0],sp(sin(a),exp)*size[1],sp(cos(u),exp)*r*size[2]];
      return add(center,rotate(p,...angles));
    });
  }
  // Profile rows are [height, half width, half depth, center x, center z].
  function loft(col,profile,exp=1,s=28,steps=3,modifier=null) {
    surface(col,s,steps*(profile.length-1),(u,v)=>{
      const [y,w,d,x=0,z=0]=interpolate(profile,v);
      const point=[x+w*sp(sin(u),exp),y,z+d*sp(cos(u),exp)];
      return modifier?modifier(point,u,v):point;
    });
  }
  function tube(col,path,r,segments=9,steps=4,axis=[0,0,1]) {
    const nodes=[],n=steps*(path.length-1);
    for(let j=0;j<=n;j++) {
      const v=j/n,center=interpolate(path,v);
      const tangent=unit(sub(interpolate(path,v+.0001).slice(0,3),interpolate(path,v-.0001).slice(0,3)));
      const first=unit(cross(tangent,axis)),second=unit(cross(first,tangent));
      nodes.push({center,first,second});
    }
    surface(col,segments,n,(u,v)=>{
      const {center,first,second}=nodes[Math.round(v*n)];
      const p=add(mul(first,sp(sin(u),1)*(center[3]??r)),mul(second,cos(u)*(center[4]??center[3]??r)));
      return add(center.slice(0,3),p);
    });
  }
  function button(x,y,z,r) {
    oval(bronze,[x,y,z],[r,r,.012],[],14,7);
    oval(silver,[x,y,z+.009],[r*.83,r*.83,.01],[],14,7);
    oval(0xb59b76,[x,y,z+.018],[r*.41,r*.41,.006],[],10,5);
  }
  const sides=[-1,1];
  for(const s of sides) {
    const f=s===1?-.058:.096, x=s*.289;
    const prev=transform;
    transform=p=>add([x,0,f],rotate(p,0,s*.14,0));
    loft(0x231a1b,[[.018,.158,.313,0,.109],[.025,.168,.329,0,.11],[.067,.172,.332,0,.11],[.08,.157,.308,0,.104]],.69,24,2);
    loft(leather,[[.073,.163,.324,0,.106],[.12,.166,.318,0,.103],[.164,.15,.285,0,.082],[.213,.145,.202,0,.024],[.25,.14,.162,0,-.014],[.267,.126,.145,0,-.015]],.77,24,3);
    tube(0x74503a,[[-.13,.128,.21],[-.114,.153,.32],[0,.153,.386],[.114,.153,.32],[.13,.128,.21]],.006,7);
    oval(0x5b392c,[0,.201,.205],[.142,.023,.064],[.38,0,0],16,7,.65);
    transform=prev;
    const leg=[
      [.225,.146,.153,x,f],[.248,.16,.17,x,f],[.28,.148,.16,x,f],[.308,.164,.171,x,f],
      [.37,.161,.17,x-.008*s,f],[.425,.176,.19,x,f],[.49,.157,.183,x,f],
      [.65,.164,.184,x-.012*s,f*.95],[1.04,.175,.196,x-.03*s,f+.016],
      [1.18,.197,.215,x-.04*s,f+.035],[1.36,.20,.212,x-.043*s,f],[1.82,.19,.212,s*.219,0]
    ];
    loft(trouser,leg,.91,24,3,([x,y,z],u,v)=>[x+.006*sin(7*u+y*3),y+.017*sin(2*u+12*y),z+.01*cos(5*u-y*2),.9+.043*cos(5*u+y*2)-.22*v**5]);
  }
  loft(ivory,[[1.33,.525,.37,0,.009],[1.355,.528,.373,0,.009],[1.58,.517,.351,0,.01],[1.98,.48,.306,0,0],[2.35,.40,.262,0,0],[2.66,.374,.251,0,0]],.82,40,4,
    ([x,y,z],u,v)=>[x+.006*sin(8*u),y+.038*cos(2*u)*(.5-v),z+.013*sin(10*u+v)*(.84-v),.98+.022*cos(10*u+v)-.18*v**4]);
  tube(0xe2cdb2,[[0,1.379,.384],[0,1.55,.375],[0,1.91,.324],[0,2.22,.292]],.006,6);
  loft(skin,[[3.51,.23,.19,0,0],[3.71,.209,.189,0,0],[3.91,.213,.18,0,0],[4.16,.23,.20,0,0]],1,24,2,
    ([x,y,z],u,v)=>[x,y,z,.78+.1*sin(v*PI)]);
  // Long sleeves, brass cuff studs and sculpted hands.
  for(const s of sides) {
    const wrist=s===1?.642:-.655;
    const f=s===1?.13:.195;
    loft(ivory,[
     [2.055,.109,.113,wrist,f],[2.09,.119,.126,wrist,f],[2.21,.126,.125,wrist,f-.03],
     [2.255,.145,.149,wrist,f-.04],[2.29,.144,.137,wrist,f-.06],[2.35,.14,.144,wrist,f-.087],
     [2.65,.151,.164,.665*s,-.02],[2.72,.148,.174,.655*s,-.04],[2.77,.163,.167,.65*s,-.05],
     [3.04,.171,.191,.61*s,-.04],[3.35,.18,.205,.57*s,-.02],[3.49,.175,.182,.531*s,-.02],
     [3.55,.137,.14,.48*s,-.02],[3.58,.076,.087,.44*s,-.015]
    ],.97,22,3,([x,y,z],u,v)=>[x+.004*sin(6*u+v*3),y+.018*sin(2*u+13*v),z+.006*cos(7*u-v*2),.962+.029*cos(6*u-7*v)]);
    oval(cream,[wrist,2.13,f-.012],[.124,.093,.132],[],20,10,.35);
    button(wrist+s*.052,2.128,f+.114,.022);
    const ox=wrist,oy=1.94;
    oval(skin,[ox,oy,f],[.091,.16,.114],[0,0,-s*.08],18,12,.83);
    for(let i=0;i<4;i++){
      const z=f+.075-.05*i,delta=[.012,0,.015,.051][i];
      tube(skinLight,[[ox+s*.042,oy-.025,z,.028],[ox+s*.055,oy-.132+delta,z,.03],
        [ox+s*.04,oy-.212+delta,z,.026],[ox+s*.013,oy-.235+delta,z+.003,.018],[ox+s*.006,oy-.241+delta,z,.001]],.022,9,3);
    }
    tube(skinLight,[[ox,2.018,f+.043,.047],[ox-.035*s,1.955,f+.11,.049],[ox-.05*s,1.877,f+.133,.035],[ox-.057*s,1.844,f+.12,.008]],.03,11,3);
  }
  // Fitted waistcoat and standing collar.
  const coat=[[2.16,.444,.296,0,.012],[2.18,.471,.308,0,.012],[2.27,.472,.312,0,.012],
    [2.55,.447,.30,0,.01],[2.83,.459,.303,0,.006],[3.16,.507,.317,0,0],
    [3.4,.553,.295,0,0],[3.505,.53,.254,0,0],[3.58,.414,.219,0,0],
    [3.65,.236,.197,0,0],[3.675,.203,.18,0,0]];
  loft(cream,coat,.86,44,4,([x,y,z],u,v)=>[x,y+.04*pow(max(0,cos(u)),36)*max(0,1-v*9),z,.988+.012*cos(5*u)-.065*v**6]);
  loft(0xeed5b1,[[3.584,.253,.219,0,0],[3.619,.245,.223,0,0],[3.741,.223,.2,0,0],[3.754,.222,.197,0,0]],.86,32,3,
    ([x,y,z],u,v)=>[x,y-.058*pow(max(0,cos(u)),18)*v,z]);
  tube(trim,[[.029,2.195,.319],[.029,2.35,.322],[.029,2.65,.31],[.029,2.94,.313],[.029,3.16,.317],[.029,3.36,.3],[.029,3.51,.249],[.029,3.613,.224],[.029,3.71,.20]],.005,7);
  for(const [y,z] of [[2.34,.324],[2.58,.31],[2.82,.309],[3.06,.315],[3.30,.31],[3.54,.245]])button(-.006,y,z+.003,.036);
  tube(0xdec4a1,[[.193,3.198,.309],[.302,3.211,.274],[.405,3.224,.213]],.012,8);
  for(const s of sides)tube(0xe2c9a8,[[.215*s,2.54,.289],[.307*s,2.53,.245],[.403*s,2.515,.166]],.011,7);
  // Head local origin is the bridge of the glasses.
  transform=p=>add([.008,4.39,.022],rotate(p,-.026,-.052,-.108));
  const face=[[-.565,.045,.146,0,.096],[-.531,.197,.277,0,.071],[-.457,.309,.36,0,.027],[-.341,.407,.39,0,.013],
  [-.165,.465,.414,0,0],[-.055,.484,.421,0,-.006],[.09,.48,.416,0,-.01],[.25,.475,.43,0,-.009],
  [.389,.449,.424,0,-.016],[.51,.366,.38,0,-.02],[.59,.237,.264,0,-.02],[.645,.006,.008,0,0]];
  loft(skinLight,face,.84,52,4,([x,y,z],u)=>{
    const side=abs(x),nearEye=Math.exp(-pow((side-.195)/.11,2)-pow(y/.081,2))*max(0,cos(u));
    return [x,y,z-.022*nearEye+max(0,-cos(u))*max(0,-y-.165)*.66,.99-.18*nearEye-.065*max(0,-cos(u))];
  });
  oval(skin,[0,-.301,-.087],[.357,.252,.334],[],32,18);
  // Jawline, beard and tapered sideburns.
  loft((u,v)=>cos(u)<-.07?skin:hair,[[-.613,.04,.106,0,.137],[-.583,.187,.294,0,.094],[-.521,.299,.367,0,.043],
    [-.434,.383,.398,0,.014],[-.285,.449,.417,0,.001],[-.15,.478,.425,0,0],[-.042,.481,.418,0,-.006]],.87,56,4,
    ([x,y,z],u,v)=>{
      const mid=max(0,cos(u)),edge=pow(abs(sin(u)),6),front=pow(mid,4);
      return [x,y+(-.306*front-.102*(1-edge)+.028*edge-.14*max(0,-cos(u)))*v**3,z+.021*mid-.014*(1-mid)+max(0,-cos(u))*max(0,-y-.18)*.50,.94+.035*mid*cos(29*u)+.065*v];
    });
  for(const s of sides){
    oval(skin,[s*.48,-.106,-.027],[.109,.173,.092],[.12,s*.28,s*-.14],18,13);
    oval(0xab5f48,[s*.509,-.097,.038],[.061,.103,.039],[0,s*.26,0],14,9);
    oval(skinLight,[s*.488,-.155,.068],[.042,.061,.026]);
    // Almond eyes with upper and lower lid contours.
    oval(0xeed9c5,[s*.191,-.007,.373],[.116,.063,.031],[0,s*.255,-s*.04],22,12);
    oval(0x573425,[s*.181,-.007,.400],[.054,.056,.015],[0,s*.23,0]);
    oval(0x1d1718,[s*.181,-.006,.411],[.035,.041,.009],[0,s*.23,0]);
    oval(0xfff8e8,[s*.181-.014,.010,.422],[.011,.011,.006],[],9,6);
    tube(0x593527,[[s*.07,-.013,.407,.003],[s*.124,.032,.409,.009],[s*.19,.046,.399,.009],[s*.256,.035,.376,.009],[s*.306,-.007,.345,.003]],.009,8);
    tube(0xb47556,[[s*.079,-.026,.399,.002],[s*.17,-.069,.391,.008],[s*.246,-.06,.365,.007],[s*.297,-.025,.34,.002]],.008,7);
    tube(hair,[[s*.074,.107,.411,.014],[s*.122,.123,.41,.028],[s*.22,.142,.385,.031],[s*.296,.137,.346,.022],[s*.358,.105,.291,.003]],.02,11);
  }
  loft(skinLight,[[-.194,.024,.032,0,.42],[-.17,.081,.064,0,.435],[-.131,.079,.081,0,.448],[-.084,.061,.069,0,.429],
    [.012,.049,.051,0,.407],[.115,.033,.026,0,.396]],1,22,4);
  for(const s of sides){
    oval(skin,[s*.061,-.161,.451],[.049,.036,.038]);
    oval(0x7a422e,[s*.054,-.183,.484],[.019,.008,.012],[],10,6);
  }
  tube(0xad604c,[[-.164,-.278,.395,.002],[-.073,-.315,.424,.016],[0,-.317,.433,.018],[.075,-.314,.424,.015],[.167,-.272,.394,.001]],.012,10);
  tube(0x643127,[[-.174,-.272,.392,.002],[-.078,-.296,.427,.008],[0,-.299,.435,.008],[.078,-.296,.427,.008],[.174,-.27,.392,.002]],.008,9);
  for(const s of sides){
    tube(hair,[[0,-.222,.424,.029],[s*.061,-.225,.427,.037],[s*.129,-.238,.415,.034],[s*.186,-.252,.394,.02],[s*.22,-.302,.37,.004]],.025,12);
    tube(0x291d21,[[0,-.37,.425,.024],[s*.055,-.375,.425,.029],[s*.161,-.4,.405,.038],[s*.29,-.373,.343,.042],[s*.37,-.321,.263,.044],[s*.438,-.223,.176,.041],[s*.476,-.062,.101,.025],[s*.461,.16,.093,.02]],.04,11);
  }
  oval(hair,[0,-.384,.414],[.086,.044,.03]);
  // Swept crown, shorter at the temples. Each lock is a tapered 3D spline.
  loft(dark,[[-.421,.204,.16,0,-.201],[-.385,.31,.254,0,-.182],[-.29,.393,.31,0,-.154],[-.176,.445,.311,0,-.133],[-.035,.491,.37,0,-.084],[.064,.495,.397,0,-.07],[.19,.507,.43,0,-.055],
    [.34,.513,.469,0,-.026],[.485,.471,.447,.008,-.03],[.596,.395,.38,.02,-.024],[.669,.268,.292,.038,-.02],[.71,.07,.122,.062,-.014],[.718,.002,.004,.065,0]],.88,44,3,
    ([x,y,z],u,v)=>[x,y+max(0,cos(u))**2*.21*(1-v),z]);
  for(const s of sides){
    tube(hair,[[s*.472,-.068,.107,.019],[s*.462,.15,.158,.042],[s*.465,.285,.17,.056],[s*.429,.43,.196,.065],[s*.367,.516,.153,.048]],.05,11);
  }
  for(let k=0;k<8;k++){
    const z=.41-k*.077,h=.05*sin(k*.67);
    tube([lock,0x241d21,hair,0x302529][k%4],[
      [-.442,.323+h,z-.187,.02,.025],[-.366,.456+h,z-.095,.091,.104],
      [-.135,.51+k*.021+h,z+.005,.126,.099],[.104,.568+k*.014+h,z+.031,.142,.101],
      [.316,.633+h,z-.03,.114,.108],[.432-k*.012,.607+h,z-.13,.069,.076],[.474-k*.028,.51+h-k*.018,z-.204,.008,.02]
    ],.1,13,4);
  }
  tube(hair,[[-.447,.337,.187,.011],[-.346,.427,.362,.054],[-.13,.396,.449,.075],[.142,.439,.46,.091],[.347,.523,.402,.09],[.45,.586,.271,.03]],.04,13);
  tube(0x3a2929,[[-.322,.41,.369,.006],[-.159,.435,.467,.022],[.106,.492,.53,.03],[.297,.563,.479,.022],[.462,.567,.302,.006]],.02,10);
  tube(hair,[[.418,.492,.282,.045],[.315,.423,.383,.069],[.237,.358,.426,.033],[.123,.277,.441,.013],[-.049,.187,.429,.001]],.033,11);
  tube(lock,[[.445,.488,.228,.017],[.358,.389,.339,.052],[.33,.298,.36,.02],[.274,.191,.374,.001]],.024,11);
  // Soft rectangular metal rims, bridge, hinges and temple arms.
  for(const s of sides) {
    const rim=[];
    for(let i=0;i<=44;i++) {
      const a=TAU*i/44,lx=.187*sp(cos(a),.58),ly=.139*sp(sin(a),.68);
      rim.push([s*(.228+lx*(1+ly*.42)),ly-.014-.042*lx,.493-.155*lx]);
    }
    tube(0xd6d1c9,rim,.0108,9,1);
    oval(0xb4aca4,[s*.426,.052,.459],[.036,.016,.019],[],10,6,.54);
    tube(silver,[[s*.445,.049,.465],[s*.475,.044,.378],[s*.498,.037,.167],[s*.5,.054,.012],[s*.51,.038,-.089],[s*.515,-.02,-.116]],.012,8,3,[0,1,0]);
  }
  tube(silver,[[-.048,.049,.511],[-.028,.065,.518],[.028,.065,.518],[.048,.049,.511]],.011,10,4);
  const P=new Float32Array(positions),N=new Float32Array(P.length);
  const I=P.length/3<65536?new Uint16Array(indices):new Uint32Array(indices);
  for(let i=0;i<I.length;i+=3) {
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
    const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
    const X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
    for(const k of [a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}
  }
  for(let i=0;i<N.length;i+=3){
    const len=hypot(N[i],N[i+1],N[i+2]);
    if(len<1e-10){N[i]=0;N[i+1]=1;N[i+2]=0}
    else{N[i]/=len;N[i+1]/=len;N[i+2]/=len}
  }
  return {P,N,C:new Uint8Array(colors),I};
}

function drawAvatar(mesh,w,h,angle,center=2.61,span=5.52,tilt=0) {
  const {P,N,C,I}=mesh, size=w*h, zbuf=new Float32Array(size).fill(-Infinity);
  const out=new Uint8ClampedArray(size*4),V=new Float32Array(P.length),L=new Float32Array(P.length);
  const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt),scale=h/span;
  for(let j=0;j<P.length;j+=3){
    const x=P[j],y=P[j+1]-center,z=P[j+2],Z=z*c-x*s;
    V[j]=w/2+scale*(x*c+z*s);V[j+1]=h/2-scale*(y*ct-Z*st);V[j+2]=Z*ct+y*st;
    const a=N[j]*c+N[j+2]*s,b=N[j+1]*ct-(N[j+2]*c-N[j]*s)*st,d=(N[j+2]*c-N[j]*s)*ct+N[j+1]*st;
    const light=.68+.34*Math.max(0,-a*.46+b*.66+d*.58)+.09*Math.max(0,d);
    const rim=Math.pow(Math.max(0,a*.75+b*.52-d*.4),3)*55;
    const bright=Math.pow(Math.max(0,-a*.26+b*.37+d*.886),29)*16;
    L[j]=C[j]*light+rim+bright;
    L[j+1]=C[j+1]*light+rim*.95+bright;
    L[j+2]=C[j+2]*light+rim*.92+bright+(1-Math.min(1,light))*15;
  }
  for(let f=0;f<I.length;f+=3) {
    const a=I[f]*3,b=I[f+1]*3,d=I[f+2]*3;
    const ax=V[a],ay=V[a+1],bx=V[b]-ax,by=V[b+1]-ay,dx=V[d]-ax,dy=V[d+1]-ay;
    const det=bx*dy-by*dx;if(Math.abs(det)<.000001)continue;
    const left=Math.max(0,Math.ceil(Math.min(ax,V[b],V[d]))),right=Math.min(w-1,Math.floor(Math.max(ax,V[b],V[d])));
    const top=Math.max(0,Math.ceil(Math.min(ay,V[b+1],V[d+1]))),bottom=Math.min(h-1,Math.floor(Math.max(ay,V[b+1],V[d+1])));
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const u=((x-ax)*dy-(y-ay)*dx)/det,v=((y-ay)*bx-(x-ax)*by)/det,t=1-u-v;
      if(u<-.000001||v<-.000001||t<-.000001)continue;
      const k=x+y*w,z=t*V[a+2]+u*V[b+2]+v*V[d+2];if(z<=zbuf[k])continue;
      zbuf[k]=z;
      for(let q=0;q<3;q++)out[4*k+q]=t*L[a+q]+u*L[b+q]+v*L[d+q];
      out[4*k+3]=255;
    }
  }
  return out;
}

// Orthographic camera. Buffers stay on the GPU between interactions.
function gpuRenderer(gl,mesh) {
  const vertex = `
    attribute vec3 position, normal, tint;
    uniform vec2 turn;
    uniform vec3 camera;
    varying mediump vec3 color;
    varying mediump vec3 direction;
    vec3 spin(vec3 v) {
      return vec3(v.x*turn.x + v.z*turn.y, v.y, v.z*turn.x - v.x*turn.y);
    }
    void main(){
      vec3 p=spin(position);
      gl_Position=vec4(p.x*camera.x,(p.y-camera.z)*camera.y,-p.z*0.3,1.0);
      direction=spin(normal);
      color=tint;
    }`;
  const fragment = `
    precision mediump float;
    varying mediump vec3 color;
    varying mediump vec3 direction;
    void main(){
      vec3 n=normalize(direction);
      float light=.68+.34*max(0.,dot(n,vec3(-.46,.66,.58)))+.09*max(0.,n.z);
      float rim=pow(max(0.,dot(n,vec3(.75,.52,-.4))),3.)*.216;
      float shine=pow(max(0.,dot(n,vec3(-.26,.37,.886))),29.)*.063;
      vec3 rgb=color*light+vec3(1.,.95,.92)*rim+vec3(shine);
      rgb.b+=(1.-min(1.,light))*.059;
      gl_FragColor=vec4(rgb,1.);
    }`;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const camera=gl.getUniformLocation(program,'camera'),turn=gl.getUniformLocation(program,'turn');
  for(const [name,data] of [['position',mesh.P],['normal',mesh.N],['tint',mesh.C]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    const bytes=data instanceof Uint8Array;
    gl.vertexAttribPointer(loc,3,bytes?gl.UNSIGNED_BYTE:gl.FLOAT,bytes,0,0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.I,gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  return (w,h,angle,center,span)=>{
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(turn,Math.cos(angle),Math.sin(angle));
    gl.uniform3f(camera,2*h/(span*w),2/span,center);
    gl.drawElements(gl.TRIANGLES,mesh.I.length,gl.UNSIGNED_SHORT,0);
  };
}

function mountPortrait(frame) {
  const mesh=buildMoeez();
  const zoom=frame.querySelector('[data-zoom]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let canvas=frame.querySelector('canvas'), render, gpu=false;
  let angle=-.19, target=angle, close=false, detail=0, drag=null, pending=0;
  function schedule(){
    if(!pending)pending=requestAnimationFrame(paint);
  }
  function paint(){
    pending=0;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    const ratio=Math.min(window.devicePixelRatio||1,2,(gpu?1600:780)/h);
    const W=Math.round(w*ratio),H=Math.round(h*ratio);
    if(canvas.width!==W || canvas.height!==H){canvas.width=W;canvas.height=H}
    const speed=reduced.matches || !gpu || drag ? 1 : .24;
    angle+=(target-angle)*speed;
    detail+=(Number(close)-detail)*speed;
    if(Math.abs(target-angle)<.001)angle=target;
    if(Math.abs(Number(close)-detail)<.001)detail=Number(close);
    // Keep the crown in frame even on narrow phones.
    const span=Math.max(5.52-3.25*detail,1.82*H/W);
    const center=5.37-span/2;
    render(W,H,angle,center,span);
    if(angle!==target || detail!==Number(close))schedule();
  }
  function setup(){
    try {
      const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
      if(gl){
        render=gpuRenderer(gl,mesh);
        gpu=true;
        return;
      }
    } catch(err) {
      console.warn('Using software rendering for portrait',err);
      const replacement=canvas.cloneNode(true);
      canvas.replaceWith(replacement);
      canvas=replacement;
    }
    const ctx=canvas.getContext('2d');
    render=(w,h,a,center,span)=>ctx.putImageData(new ImageData(drawAvatar(mesh,w,h,a,center,span),w,h),0,0);
  }
  setup();
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{
    render=gpuRenderer(canvas.getContext('webgl'),mesh);
    schedule();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    target=angle;
    drag={id:e.pointerId,x:e.clientX,start:angle};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    target=drag.start+(e.clientX-drag.x)*Math.PI*1.55/canvas.clientWidth;
    schedule();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId)drag=null;
  });
  function rotateBy(direction){
    target+=direction*Math.PI/6;
    schedule();
  }
  function setZoom(next){
    close=next;
    zoom.textContent=close?'Full body':'Close-up';
    frame.classList.toggle('is-close',close);
    schedule();
  }
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')rotateBy(-1);
    else if(e.key==='ArrowRight')rotateBy(1);
    else if(e.key==='Home'){target=angle-Math.atan2(Math.sin(angle),Math.cos(angle));setZoom(false)}
    else return;
    e.preventDefault();
  });
  frame.querySelectorAll('[data-turn]').forEach(button=>{
    button.addEventListener('click',()=>rotateBy(Number(button.dataset.turn)));
  });
  zoom.addEventListener('click',()=>setZoom(!close));
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(canvas);
  else window.addEventListener('resize',schedule);
  schedule();
}
const frame=document.querySelector('.hero-section .portrait-frame');
if(frame)mountPortrait(frame);
})();
