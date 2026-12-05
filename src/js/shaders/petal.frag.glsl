uniform vec3 uColA;
uniform vec3 uColB;
varying float vId;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  float side=dot(N,V)>=0.?1.:-1.;
  N*=side;
  float u=vUv.x;
  float v=vUv.y;
  float av=abs(v);
  float vn=vnoise(vec3(u*6.,v*3.,vId));
  float d=abs(fract(v*7.+.5+(vn-.5)*.3)-.5);
  float fade=smoothstep(0.,.25,u)*(1.-smoothstep(.75,1.,u))*(.5+.5*vn);
  float vein=(1.-smoothstep(0.,.09,d))*fade;
  float micro=fbm(vec3(u*40.,v*18.,vId));
  vec3 col=mix(uColB,uColA,smoothstep(0.,.35,u));
  col=mix(col,col*vec3(.9,.87,.78),vein*.55);
  col*=.94+.08*vn+.06*micro;
  col=mix(col,col*vec3(1.04,1.04,1.02)+.015,smoothstep(.6,1.,av)*.5);
  col*=mix(.5,1.,smoothstep(0.,.3,u));
  if(side<0.)col*=vec3(.96,1.,.94);
  float thin=clamp(.45+.4*av+.3*smoothstep(.6,1.,u),0.,1.);
  N=bumpN(N,vWorld,vein*.8+micro*.3,.0008);
  vec3 c=shade(col,N,V,mix(.7,.5,vein),.2,thin,vec3(1.,.82,.5),.9);
  gl_FragColor=vec4(c,1.);
}
