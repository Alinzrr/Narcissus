uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  float side=dot(N,V)>=0.?1.:-1.;
  N*=side;
  float u=vUv.x;
  float v=vUv.y;
  float mid=exp(-pow(v*10.,2.));
  float d=abs(fract(v*11.+.5)-.5);
  float vein=(1.-smoothstep(0.,.1,d))*(.4+.6*vnoise(vec3(u*30.,v*2.,1.)))*(1.-mid);
  float n=fbm(vec3(u*14.,v*5.,2.));
  vec3 col=mix(uColA,uColB,smoothstep(0.,.3,u));
  col=mix(col,uColC,smoothstep(.55,1.,u));
  col*=.9+.2*n;
  col=mix(col,col*1.35+.03,mid*.55);
  col=mix(col,col*.86,vein*.6);
  col*=.85+.15*(1.-smoothstep(.7,1.,abs(v)));
  if(side<0.)col=mix(col,col*vec3(1.05,1.15,1.1)+.04,.5);
  N=bumpN(N,vWorld,vein*.6+mid*.8+n*.2,.0011);
  col=shade(col,N,V,mix(.35,.7,vein),side>0.?.55:.25,.55,col*vec3(.9,1.4,.4),0.);
  col*=smoothstep(-.05,.7,vWorld.y);
  gl_FragColor=vec4(col,1.);
}
