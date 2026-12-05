attribute vec4 aSeed;
uniform float uTime;
uniform float uSize;
uniform float uVis;
uniform float uPx;
varying float vA;
varying vec3 vCol;

void main(){
  float t=uTime;
  float y=mod(aSeed.y*5.5+t*(.025+.05*aSeed.w),5.5)-.7;
  float ang=aSeed.x*6.2831853+t*.04*(aSeed.z-.5)*2.;
  float rad=.5+3.2*pow(aSeed.z,.8);
  vec3 p=vec3(cos(ang)*rad+sin(t*.3+aSeed.y*9.)*.15,y,sin(ang)*rad+cos(t*.27+aSeed.x*7.)*.15);
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=max(uSize*(.3+.8*aSeed.w)*uPx/-mv.z,1.5);
  float fade=smoothstep(0.,.5,y+.7)*(1.-smoothstep(4.,4.8,y));
  vA=fade*uVis*(.35+.65*(.5+.5*sin(t*(.6+aSeed.w)+aSeed.x*30.)));
  vCol=mix(vec3(1.,.8,.42),vec3(.78,.9,1.),step(.72,aSeed.x))*1.4;
}
