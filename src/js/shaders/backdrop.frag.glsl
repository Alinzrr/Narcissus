uniform float uAspect;
varying vec2 vUv;

void main(){
  vec2 p=vUv-vec2(.5,.52);
  p.x*=uAspect;
  float r=length(p);
  vec3 c=vec3(.0035,.0055,.0055)*(1.-smoothstep(0.,.9,r));
  c+=vec3(.01,.022,.018)*exp(-r*r*5.);
  c+=vec3(.012,.01,.004)*exp(-pow(length(p-vec2(.15,.1)),2.)*14.);
  c+=(hash31(vec3(gl_FragCoord.xy,1.))-.5)/255.;
  gl_FragColor=vec4(max(c,0.),1.);
}
