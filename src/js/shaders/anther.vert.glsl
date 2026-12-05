uniform float uGrow;
uniform float uLen;
uniform float uRad;
uniform float uLobe;
uniform float uLobeN;
uniform float uClub;

vec3 surf(vec2 uv){
  float u=clamp(uv.x,0.,1.);
  float th=uv.y*6.2831853;
  float g=smoothstep(0.,1.,uGrow);
  float r=uRad*pow(max(sin(3.14159265*u),0.),.55)*(1.+uClub*(u-.5))*(1.+uLobe*cos(uLobeN*th))*g;
  float z=(u-.5)*uLen*mix(.35,1.,g);
  return vec3(cos(th)*r,sin(th)*r,z);
}

void main(){
  vec3 p=surf(uv);
  emit(p,-surfNormal(uv,vec2(.003,.004)),uv);
}
