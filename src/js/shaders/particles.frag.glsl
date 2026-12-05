varying float vA;
varying vec3 vCol;

void main(){
  float d=length(gl_PointCoord-.5);
  float a=1.-smoothstep(0.,.5,d);
  a*=a;
  gl_FragColor=vec4(vCol,a*vA);
}
