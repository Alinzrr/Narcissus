uniform vec3 uColA;
uniform vec3 uColB;
uniform float uSheen;
uniform float uTrans;
uniform float uFade;
varying float vS;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  if(dot(N,V)<0.)N=-N;
  float th=vUv.y*6.2831853;
  float streak=vnoise(vec3(vUv.y*34.,vS*5.,1.7));
  float fine=fbm(vec3(vUv.y*90.,vS*40.,3.1));
  float ridge=.5+.5*cos(th*5.+vS*9.);
  vec3 col=mix(uColA,uColB,smoothstep(0.,1.,vS))*(.82+.28*streak)*(.94+.1*fine);
  col=mix(col,col*vec3(1.1,1.02,.8),ridge*.25);
  N=bumpN(N,vWorld,streak*.7+fine*.3,.0009);
  col=shade(col,N,V,.5,.35*uSheen,uTrans,col*vec3(1.1,1.3,.5),.15);
  col*=mix(1.,smoothstep(-.05,.85,vWorld.y),uFade);
  gl_FragColor=vec4(col,1.);
}
