uniform vec3 uCol;
uniform vec3 uCol2;
uniform float uLobeN;

void main(){
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 N=normalize(vNormal);
  if(dot(N,V)<0.)N=-N;
  float grain=vnoise(vec3(vUv*vec2(60.,90.),1.3));
  float speck=smoothstep(.62,.82,vnoise(vec3(vUv*vec2(140.,220.),4.7)));
  float groove=pow(abs(cos(vUv.y*3.14159265*uLobeN)),6.);
  vec3 col=mix(uCol,uCol2,grain*.6+speck*.5);
  col*=1.-.25*groove;
  N=bumpN(N,vWorld,grain*.5+speck,.0006);
  vec3 c=shade(col,N,V,.6,.35+.3*speck,.25,col,.2);
  gl_FragColor=vec4(c,1.);
}
