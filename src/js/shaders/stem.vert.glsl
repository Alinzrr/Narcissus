uniform vec3 uP0;
uniform vec3 uP1;
uniform vec3 uP2;
uniform vec3 uP3;
uniform vec3 uRef;
uniform vec2 uRad;
uniform float uS;
uniform float uCap;
uniform float uWindK;
uniform float uWob;
varying float vS;

vec3 bez(float s){
  float v=1.-s;
  return v*v*v*uP0+3.*v*v*s*uP1+3.*v*s*s*uP2+s*s*s*uP3;
}

vec3 bezT(float s){
  float v=1.-s;
  return normalize(3.*v*v*(uP1-uP0)+6.*v*s*(uP2-uP1)+3.*s*s*(uP3-uP2));
}

vec3 surf(vec2 uv){
  float u=clamp(uv.x,0.,1.);
  float s=u*uS;
  vec3 c=bez(s);
  vec3 t=bezT(s);
  vec3 a=normalize(cross(t,uRef));
  vec3 b=cross(t,a);
  float th=uv.y*6.2831853;
  float cap=sqrt(max(1.-pow(max((u-1.+uCap)/uCap,0.),2.),0.));
  float r=mix(uRad.x,uRad.y,s*s*(3.-2.*s))*cap*(1.+.045*cos(th*5.+s*9.)+.03*sin(th*3.-s*5.));
  c+=vec3(sin(uTime*1.7+s*5.),0.,cos(uTime*1.3+s*4.))*.02*uWob*s*s;
  vec3 p=c+(a*cos(th)+b*sin(th))*r;
  return p+sway(p.y)*uWindK;
}

void main(){
  vec3 p=surf(uv);
  vS=uv.x*uS;
  emit(p,-surfNormal(uv,vec2(.002,.004)),uv);
}
