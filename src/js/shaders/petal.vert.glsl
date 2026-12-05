attribute float aId;
uniform float uOpen;
uniform float uTop;
varying float vId;

vec3 gAb;

vec3 surf(vec2 uv){
  float id=aId;
  float par=mod(id,2.);
  float h1=hash11(id*7.13+1.);
  float h2=hash11(id*3.71+5.);
  float h3=hash11(id*9.37+2.);
  float phi=id*1.0471976+(h1-.5)*.08;
  float st=par*.2+floor(id*.5)*.05+h2*.05;
  float o=smoothstep(st,st+.62,uOpen);
  float u=clamp(uv.x,0.,1.);
  float L=(.9+.12*(h1-.5))*(1.-.07*par);
  float W=mix(.27,.34,par)*(.92+.16*h3);
  float a=mix(.3,1.28+.16*(h2-.5),o);
  float b=mix(-.62,-.22+.1*(h3-.5),o);
  float ang=a+b*u;
  float ws=mix(.3,1.,smoothstep(0.,.8,o));
  float bell=pow(max(sin(3.14159265*pow(u,.75)),0.),.85);
  float tip=sqrt(max(1.-pow(smoothstep(.55,1.,u),2.),0.));
  float w=W*ws*(.22+.78*bell)*tip;
  float lat=uv.y*w;
  float r0=.085+(1.-par)*.014*(1.-o);
  vec3 rh=vec3(cos(phi),sin(phi),0.);
  vec3 tg=vec3(-sin(phi),cos(phi),0.);
  vec3 N=rh*cos(ang)-vec3(0.,0.,sin(ang));
  vec3 p=rh*(r0+L*(cos(a)-cos(ang))/b)+vec3(0.,0.,uTop+L*(sin(ang)-sin(a))/b-(1.-par)*.012);
  float cup=mix(1.6,.7,o)*(1.-.3*u);
  p+=tg*lat-N*cup*lat*lat;
  float rim=smoothstep(.3,1.,abs(uv.y));
  p-=N*(vnoise(vec3(u*4.,uv.y*1.5,id))-.5)*.06*rim*o;
  p+=N*(sin(u*7.+id*1.7)*.012*abs(uv.y)*o+sin(uTime*1.9+id*1.3+u*4.)*.014*u*u*o*uWind);
  gAb=N;
  return p;
}

void main(){
  vec3 p=surf(uv);
  vec3 ab=gAb;
  vec3 n=surfNormal(uv,vec2(.002,.004));
  if(dot(n,ab)>0.)n=-n;
  vId=aId;
  emit(p,n,uv);
}
