shader_type spatial;
render_mode cull_disabled;
varying vec3 world;
uniform float wet = 0.;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec3 p=world*20.;
 float grain=fract(sin(dot(floor(p),vec3(12.989,78.23,32.14)))*43758.54);
 float damp=wet*smoothstep(.25,.9,abs((INV_VIEW_MATRIX*vec4(NORMAL,0.)).y));
 ALBEDO=COLOR.rgb*(.95+.13*grain-.23*damp);
 ROUGHNESS=mix(.91,.22,damp)+.05*grain;
 if(!FRONT_FACING){NORMAL=-NORMAL;}
}
