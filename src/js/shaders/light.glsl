uniform vec3 uLDir[3];
uniform vec3 uLCol[3];
uniform vec3 uAmb;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vUv;

vec3 bumpN(vec3 N,vec3 p,float h,float k){
  vec3 dx=dFdx(p);
  vec3 dy=dFdy(p);
  vec3 r1=cross(dy,N);
  vec3 r2=cross(N,dx);
  float det=dot(dx,r1);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(abs(det)*N-k*g);
}

vec3 shade(vec3 alb,vec3 N,vec3 V,float rough,float spec,float thin,vec3 sss,float velvet){
  vec3 col=uAmb*alb*(.55+.45*N.y);
  float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);
  float sh=mix(96.,10.,rough);
  for(int i=0;i<3;i++){
    vec3 L=uLDir[i];
    float nl=dot(N,L);
    float dif=clamp((nl+.3)/1.3,0.,1.);
    float sp=pow(clamp(dot(N,normalize(L+V)),0.,1.),sh)*spec*smoothstep(0.,.3,nl);
    float tr=pow(clamp(dot(V,-normalize(L+N*.4)),0.,1.),2.5)*thin;
    col+=uLCol[i]*(alb*dif*dif+sss*tr+vec3(sp));
    col+=uLCol[i]*alb*velvet*fr*clamp(nl*.5+.5,0.,1.)*.6;
  }
  return col;
}
