uniform float uTime;
uniform float uWind;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vUv;

vec3 sway(float y){
  float a=pow(max(y,0.)*.3,2.)*.07*uWind;
  return vec3(
    sin(uTime*.62+y*.9)*.6+sin(uTime*1.13+1.7)*.4,
    0.,
    sin(uTime*.48+y*.7+1.3)*.6+sin(uTime*.97+.4)*.4
  )*a;
}

vec3 surf(vec2 uv);

vec3 surfNormal(vec2 uv,vec2 e){
  vec3 a=surf(uv+vec2(e.x,0.))-surf(uv-vec2(e.x,0.));
  vec3 b=surf(uv+vec2(0.,e.y))-surf(uv-vec2(0.,e.y));
  vec3 c=cross(a,b);
  float l=length(c);
  return l>1e-12?c/l:normalize(a+b+vec3(1e-3));
}

void emit(vec3 p,vec3 n,vec2 uv){
  vec4 w=modelMatrix*vec4(p,1.);
  vWorld=w.xyz;
  vNormal=normalize(mat3(modelMatrix)*n);
  vUv=uv;
  gl_Position=projectionMatrix*viewMatrix*w;
}
