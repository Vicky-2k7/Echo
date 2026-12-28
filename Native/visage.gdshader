shader_type spatial;
render_mode cull_disabled;
uniform sampler2D atlas : source_color,filter_linear_mipmap,repeat_disable;
uniform bool infected = false;
void vertex(){
 float jaw=smoothstep(.69,.99,UV.y);
 VERTEX.y-=jaw*.016*(.5+.5*sin(TIME*4.8));
}
void fragment(){
 vec2 uv=clamp(UV,.008,.992);
 vec3 skin=texture(atlas,.5*uv+vec2(infected?.5:0.,.5)).rgb;
 vec2 orbit=vec2(abs(uv.x-.5)-(infected?.218:.178),uv.y-(infected?.361:.391));
 float iris=1.-smoothstep(.004,.023,length(orbit));
 ALBEDO=skin;
 ROUGHNESS=.71;
 EMISSION=skin*.48+iris*(infected?vec3(.86,.53,.19):vec3(.75,.98,1.))*(.76+.22*sin(TIME*3.1));
}
