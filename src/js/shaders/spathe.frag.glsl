uniform float uDry;
uniform float uInner;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  bool inside=dot(N,V)<0.;
  if(inside)N=-N;
  float u=vUv.x;
  float fib=fbm(vec3(vUv.y*60.,u*9.,4.));
  float vein=1.-smoothstep(0.,.12,abs(fract(vUv.y*34.+vnoise(vec3(vUv.y*5.,u*6.,1.))*.6+.5)-.5));
  vec3 col=mix(vec3(.2,.3,.09),vec3(.62,.5,.24),smoothstep(.1,.85,u));
  col=mix(col,vec3(.55,.38,.15),uDry*smoothstep(0.,.5,u+fib*.4));
  col*=.8+.35*fib;
  col=mix(col,col*.75,vein*.5);
  if(inside)col*=vec3(.8,.7,.55);
  N=bumpN(N,vWorld,vein*.6+fib*.4,.0007);
  vec3 c=shade(col,N,V,.85,.08,.9,col*vec3(1.3,1.1,.6),0.);
  c+=vec3(1.,.8,.45)*uInner*.12*(1.-u*.6)*(.4+.6*pow(1.-clamp(dot(N,V),0.,1.),1.5));
  gl_FragColor=vec4(c,1.);
}
