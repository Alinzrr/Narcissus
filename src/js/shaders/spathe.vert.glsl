uniform float uGrow;
uniform float uOpen;

vec3 surf(vec2 uv){
  float u=clamp(uv.x,0.,1.);
  float e=smoothstep(0.,1.,uOpen);
  float L=mix(1.45,.5,e);
  float gap=e*2.3;
  float th=uv.y*(6.2831853-gap)+gap*.5+1.2+.55*u;
  float prof=max(sin(3.14159265*pow(u,.8)),0.);
  float r=(.085+.185*pow(prof,.9))*(1.-pow(smoothstep(.35,1.,u),1.6)*.98);
  r*=(1.+e*.45*smoothstep(.1,.7,u))*mix(.55,1.,uGrow);
  r*=1.+.035*sin(th*7.+u*6.)+.04*(vnoise(vec3(th*1.3,u*4.,2.))-.5);
  float z=-.38+L*u*uGrow-e*.28*u*u;
  return vec3(cos(th)*r,sin(th)*r,z);
}

void main(){
  vec3 p=surf(uv);
  emit(p,-surfNormal(uv,vec2(.002,.004)),uv);
}
