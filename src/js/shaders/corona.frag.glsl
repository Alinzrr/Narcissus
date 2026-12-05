uniform vec3 uCA;
uniform vec3 uCB;
uniform vec3 uCC;
uniform float uGlow;
uniform float uTransl;
uniform float uRough;
uniform float uSeed;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  bool inside=dot(N,V)<0.;
  if(inside)N=-N;
  float u=vUv.x;
  float th=vUv.y*6.2831853;
  float rid=.5+.5*sin(th*20.+vnoise(vec3(th,u*3.,uSeed))*3.);
  float n=fbm(vec3(vUv.y*30.,u*6.,uSeed));
  vec3 col=mix(uCA,uCB,smoothstep(0.,.45,u));
  col=mix(col,uCC,smoothstep(.6,1.,u));
  col*=.88+.2*n;
  col=mix(col,col*vec3(1.08,.95,.7),rid*.3);
  if(inside)col*=vec3(1.05,.9,.65);
  N=bumpN(N,vWorld,rid*.6+n*.4,.0008);
  vec3 c=shade(col,N,V,uRough,.35,uTransl,col*vec3(1.3,1.,.4),.4);
  float ao=inside?mix(.3,1.,smoothstep(0.,.85,u)):mix(.55,1.,smoothstep(0.,.25,u));
  c*=ao;
  c+=uCB*uGlow*(inside?pow(1.-u,2.):0.)*.35;
  c+=uCC*.12*smoothstep(.9,1.,u);
  gl_FragColor=vec4(c,1.);
}
