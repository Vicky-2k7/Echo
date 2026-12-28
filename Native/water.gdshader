shader_type spatial;
varying float crest;
void vertex(){
 float a=VERTEX.x*1.3+TIME*1.5;
 float b=VERTEX.z*2.2-TIME*2.;
 crest=.065*sin(a)+.05*sin(b);
 VERTEX.y+=crest;
 NORMAL=normalize(vec3(-.084*cos(a),1.,-.11*cos(b)));
}
void fragment(){ALBEDO=vec3(.017,.095,.12)+max(0.,crest)*.7;ROUGHNESS=.17;}
