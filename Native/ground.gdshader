shader_type spatial;
render_mode cull_disabled;
varying vec3 world;
varying vec3 axis;
uniform sampler2D relief : repeat_enable,filter_linear_mipmap;
uniform sampler2D atlas : source_color,filter_linear_mipmap,repeat_disable;
uniform float wet = 0.;
void vertex(){
 world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 axis=abs(NORMAL);
}
void fragment(){
 vec3 n=FRONT_FACING?NORMAL:-NORMAL;
 bool horizontal=axis.y>max(axis.x,axis.z);
 vec2 uv=horizontal?world.xz:(axis.x>axis.z?world.zy:world.xy);
 vec3 t=texture(relief,uv*.63).rgb;
 vec3 grain=texture(relief,uv*2.8).rgb;
 vec2 bump=(t.rg-.5)*.96+(grain.rg-.5)*.43;
 vec3 change=horizontal?vec3(bump.x,0.,bump.y):(axis.x>axis.z?vec3(0.,bump.y,bump.x):vec3(bump,0.));
 float damp=wet*smoothstep(.3,.73,t.b)*axis.y;
 NORMAL=normalize(n+mat3(VIEW_MATRIX)*change*(1.-damp));
 ALBEDO=COLOR.rgb*(.62+.58*t.b+.23*grain.b-.22*damp);
 float timber=step(COLOR.g*1.19,COLOR.r)*step(COLOR.b*1.24,COLOR.g);
 float soil=step(COLOR.r*.82,COLOR.g)*step(COLOR.b*1.32,COLOR.g)*step(.72,axis.y);
 vec2 local=.009+.48*abs(fract(uv*vec2(.29,.44)) * 2.-1.);
 vec3 detail=texture(atlas,local+vec2(soil>.5?.5:0.,0.)).rgb;
 float strength=clamp(timber+soil,0.,1.);
 ALBEDO=mix(ALBEDO,ALBEDO*(.45+detail*2.8)+detail*.26,strength*.79);
 EMISSION=COLOR.rgb*step(.94,COLOR.r)*smoothstep(.27,.69,COLOR.g);
 ROUGHNESS=clamp(.59+.45*t.b-.69*damp,.14,1.);
 AO=.6+.4*grain.b;
}
