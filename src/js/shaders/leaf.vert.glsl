uniform float uGrow;
uniform float uPsi;
uniform float uLen;
uniform float uArch;
uniform float uSide;
uniform float uPhase;
uniform float uTwist;
uniform float uWid;
uniform float uWindK;
uniform vec3 uBase;

vec3 gAb;

vec3 surf(vec2 uv){
  float u=clamp(uv.x,0.,1.);
  float g=uGrow;
  float s=u*g;
  float ag=smoothstep(.08,1.,g);
  vec3 er=vec3(cos(uPsi),0.,sin(uPsi));
  vec3 et=vec3(-sin(uPsi),0.,cos(uPsi));
  float q=3.7699*s;
  float x=uArch*ag*pow(s,1.7);
  float y=uLen*(s-.38*s*s);
  float z=uSide*ag*sin(q);
  vec3 T=normalize(er*uArch*ag*1.7*pow(s,.7)+vec3(0.,uLen*(1.-.76*s),0.)+et*uSide*ag*3.7699*cos(q));
  vec3 bl=normalize(et-T*dot(et,T));
  vec3 nl=cross(T,bl);
  float tw=uTwist*pow(s,1.4)*(1.-.6*ag);
  vec3 B=bl*cos(tw)+nl*sin(tw);
  vec3 ab=-bl*sin(tw)+nl*cos(tw);
  float w=uWid*(.3+.7*smoothstep(0.,.22,u))*pow(max(1.-u,0.),.5)*(1.+.1*sin(3.1416*u))*(.55+.45*g);
  float lat=uv.y*w;
  float fold=mix(1.2,.42,ag);
  vec3 p=uBase+er*x+vec3(0.,y,0.)+et*z+B*lat-ab*fold*sqrt(lat*lat+4e-5);
  p+=ab*(sin(uTime*1.7+uPhase+s*6.)*.03*s*s*uWind+.012*sin(u*38.+uv.y*2.5+uPhase)*abs(uv.y)*ag);
  p+=et*sin(uTime*2.1+uPhase)*.02*s*sin(3.1416*g);
  gAb=ab;
  return p+sway(p.y)*uWindK;
}

void main(){
  vec3 p=surf(uv);
  vec3 ab=gAb;
  vec3 n=surfNormal(uv,vec2(.002,.004));
  if(dot(n,ab)>0.)n=-n;
  emit(p,n,uv);
}
