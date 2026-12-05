uniform float uZ0;
uniform float uLen;
uniform float uGrow;
uniform float uR[6];
uniform float uFlare;
uniform float uFrill;
uniform float uSeed;
uniform float uCapB;

float prof(float u){
  float f=clamp(u,0.,1.)*5.;
  int i=int(min(floor(f),4.));
  float t=f-float(i);
  float p0=uR[max(i-1,0)];
  float p1=uR[i];
  float p2=uR[i+1];
  float p3=uR[min(i+2,5)];
  return .5*(2.*p1+(p2-p0)*t+(2.*p0-5.*p1+4.*p2-p3)*t*t+(3.*p1-p0-3.*p2+p3)*t*t*t);
}

vec3 surf(vec2 uv){
  float u=clamp(uv.x,0.,1.);
  float th=uv.y*6.2831853;
  float rim=smoothstep(.72,1.,u);
  float lob=cos(th*6.+uSeed)*.6+(vnoise(vec3(cos(th)*1.5,sin(th)*1.5,uSeed))-.5)*.9;
  float r=prof(u);
  r*=1.+uFrill*rim*lob+uWind*.012*sin(uTime*.9+th*2.+u*3.)*u;
  r+=uFlare*pow(rim,1.6);
  r*=mix(.5,1.,uGrow);
  if(uCapB>0.)r*=sqrt(clamp(u*uCapB,0.,1.));
  float z=uZ0+uLen*mix(.14,1.,uGrow)*u+uFrill*rim*lob*.05;
  return vec3(cos(th)*r,sin(th)*r,z);
}

void main(){
  vec3 p=surf(uv);
  emit(p,-surfNormal(uv,vec2(.002,.004)),uv);
}
