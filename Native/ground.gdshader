shader_type spatial;
render_mode cull_disabled;
varying vec3 world;
varying vec3 axis;
uniform sampler2D relief : repeat_enable,filter_linear_mipmap;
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
 ROUGHNESS=clamp(.59+.45*t.b-.69*damp,.14,1.);
 AO=.6+.4*grain.b;
}
