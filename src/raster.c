// Optional scalar WebAssembly rasterizer for browsers without usable WebGL.
// All buffers come from one checked, grow-only arena in engine.js. No imports,
// allocation, texture downloads or platform-specific SIMD requirements.
typedef unsigned char byte;
typedef struct { float x,y,z; } Point;
typedef struct { float r,g,b; int flags; } Paint;
typedef struct {
    float ex,ey,ez,dx,dy,dz,rx,ry,ux,uy,uz,focal;
    float light,haze,torch,reach,wet,ax,ay,phase,chapter,room,fuse,panic,studio,nlights;
    float lamps[48];
} View;
static View *v;
static float *depth;
static Paint *materials;
static unsigned *owner;
static int W,H,cursor;
static inline float lo(float a,float b){return a<b?a:b;}
static inline float hi(float a,float b){return a>b?a:b;}
static inline float sq(float a){return a*a;}
static inline float sat(float a){return lo(1,hi(0,a));}
static inline byte rgb(float a){return (byte)lo(255,hi(0,a+.5f));}
static inline float fade(float x,float y,float z){return x*x+y*y+z*z;}
static inline int ceilBound(float x,int bound){return (int)__builtin_ceilf(hi(0,lo((float)bound,x)));}

void begin(View *camera,int w,int h,float *z,unsigned *ids,Paint *paints){
    v=camera;W=w;H=h;depth=z;owner=ids;materials=paints;cursor=0;
    for(int i=0;i<W*H;i++)depth[i]=0;
}
static inline Point point(const float *p){
    float x=p[0]-v->ex,y=p[1]-v->ey,z=p[2]-v->ez;
    return (Point){x*v->rx+y*v->ry,x*v->ux+y*v->uy+z*v->uz,x*v->dx+y*v->dy+z*v->dz};
}
static inline void fill(Point a,Point b,Point c,int id){
    Point t;
    if(a.y>b.y){t=a;a=b;b=t;}
    if(b.y>c.y){t=b;b=c;c=t;}
    if(a.y>b.y){t=a;a=b;b=t;}
    int top=ceilBound(a.y,H),bot=ceilBound(c.y,H);
    if(bot<=top)return;
    float step=1/(c.y-a.y);
    for(int j=top;j<bot;j++){
        Point m=j<b.y?a:b,n=j<b.y?b:c;
        float f=(j-a.y)*step,k=(j-m.y)/(n.y-m.y);
        float l=a.x+f*(c.x-a.x),r=m.x+k*(n.x-m.x);
        float q=a.z+f*(c.z-a.z),z=m.z+k*(n.z-m.z);
        if(l>r){float s=l;l=r;r=s;s=q;q=z;z=s;}
        int first=ceilBound(l,W),end=ceilBound(r,W);
        if(first>=end)continue;
        float inc=(z-q)/(r-l);
        q+=(first-l)*inc;
        for(int i=j*W+first,stop=j*W+end;i<stop;i++,q+=inc)
            if(q>depth[i]){depth[i]=q;owner[i]=id;}
    }
}
void raster(const float *src,int faces,int moving){
    const float clip=.065f;
    int island=(int)v->chapter;
    for(int t=0;t<faces;t++,src+=18){
        Point p[3]={point(src),point(src+6),point(src+12)},q[4];
        if(hi(p[0].z,hi(p[1].z,p[2].z))<clip)continue;
        int n=0;
        float minX=W,minY=H,maxX=0,maxY=0;
        for(int i=0;i<3;i++){
            Point a=p[i],b=p[(i+1)%3];
            if(a.z>=clip)q[n++]=a;
            if((a.z>=clip)!=(b.z>=clip)){
                float f=(clip-a.z)/(b.z-a.z);
                q[n++]=(Point){a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,clip};
            }
        }
        for(int i=0;i<n;i++){
            float r=1/q[i].z;
            float x=W*.5f+v->focal*q[i].x*r,y=H*.5f-v->focal*q[i].y*r;
            q[i]=(Point){x,y,r};
            minX=lo(minX,x);maxX=hi(maxX,x);minY=lo(minY,y);maxY=hi(maxY,y);
        }
        if(minX>=W||minY>=H||maxX<=0||maxY<=0)continue;
        float x=src[0],y=src[1],z=src[2],warm=0,L=v->light;
        int city=island==2&&v->room!=3;
        int room=!island&&!v->studio&&(v->room||(x>=7&&x<22&&y>=4&&y<15));
        if(city||island>=3||v->room==3){
            for(int i=0;i<(int)v->nlights*3;i+=3){
                float *l=v->lamps+i;
                warm+=(city?1.42f:.72f)/((city?1:.41f)+fade(x-l[0],y-l[1],z-l[2]));
            }
            if(city)warm+=.42f/(1+fade(x-14.5f,y-18,z));
        }else if(!island&&!v->room&&!v->studio){
            warm=.92f/(.58f+2*fade(x-13.6f,y-15.94f,z-1.09f))+.92f/(.58f+2*fade(x-15.4f,y-15.94f,z-1.09f));
        }
        if(room){
            float lx=x>17?18.68f:x<12?9.64f:14.5f;
            float ly=x>17?12.35f:x<12?10.65f:y>12?13.3f:y>8.85f?10.7f:7;
            L=(v->fuse?.84f:.47f)*(v->panic?.8f:1);
            warm+=(v->fuse?1.1f:.78f)/(.48f+fade(x-lx,y-ly,z-1.29f));
        }
        int flags=(room||v->studio)|((__builtin_fabsf(z-src[8])+__builtin_fabsf(z-src[14])>.05f)<<1)|
                  (moving<<2)|((src[3]>src[5]*1.29f&&src[3]>src[4]&&src[5]>8)<<3);
        materials[cursor]=(Paint){src[3]*(L+warm),src[4]*(L+warm*.56f),src[5]*(L+.12f+warm*.18f),flags};
        for(int i=2;i<n;i++)fill(q[0],q[i-1],q[i],cursor);
        cursor++;
    }
}
static inline unsigned uv(float x,float y){return (((int)y&255)<<8)+((int)x&255);}
void resolve(byte *out,const byte *shadow,const byte *grain,const byte *map){
    int city=v->chapter==2,stone=v->chapter>=3&&v->chapter!=5&&v->chapter!=6;
    float rx=v->rx/v->focal,ry=v->ry/v->focal,falloff=1/(H*H*.067f);
    float horizon=H+2*v->focal*v->dz/hi(.05f,v->uz);
    for(int j=0;j<H;j++){
        float sy=H*.5f-j,dy=sy/v->focal,vx=v->dx+dy*v->ux,vy=v->dy+dy*v->uy,vz=v->dz+dy*v->uz;
        for(int i=0;i<W;i++){
            int idx=j*W+i;
            byte *dst=out+4*idx;
            if(depth[idx]<=0){dst[3]=0;continue;}
            Paint mat=materials[owner[idx]];
            int flags=mat.flags;
            float d=1/depth[idx],fog=lo(.93f,v->haze*d),col=i-W*.5f;
            float x=v->ex+(vx+col*rx)*d,y=v->ey+(vy+col*ry)*d,z=v->ez+vz*d;
            float shade=0;
            if(!(flags&1)&&d<v->reach){
                unsigned a=(int)((x+z*1.35f+1)*32+.5f),b=(int)((y+z*.84f+1)*32+.5f);
                if(a<1023&&b<1023){
                    int k=(b<<10)+a;float r=z*48+3;
                    shade=.25f*((shadow[k]>r)+(shadow[k+1]>r)+(shadow[k+1024]>r)+(shadow[k+1025]>r))*lo(1,(v->reach-d)*.5f);
                }
            }
            float pattern=grain[uv((x+y*.19f)*91,(flags&2?z:y)*194)]-130;
            float gain=(1-fog)*(1+pattern*(flags&4?.00083f:flags&8?.00255f:.0013f))*(1-shade*.49f);
            float sheen=0,add=0;
            byte *ref=out;
            if(!(flags&7)&&z<.045f){
                gain*=1-.43f*hi(0,1-sq(x-v->ax)*15.21f-sq(y-v->ay)*25);
                const byte *m=map+4*uv(x*63,y*63);
                gain*=.69f+m[2]*.00215f+(m[0]-128)*.0017f;
                if(v->wet>.01f&&__builtin_fabsf(z)<.038f){
                    float pooled=sat((m[3]-96)*.013f),strength=v->wet*(city?.85f:stone?.64f:.43f);
                    gain*=1-.34f*strength;
                    int row=(int)(horizon-j+(grain[((j+(int)v->phase)*57+idx*3)&65535]-128)*.046f);
                    if(row>=0&&row<j){ref=out+4*(row*W+i);if(ref[3])sheen=strength*(.11f+.57f*pooled)*lo(1,d*.28f);}
                    add=strength*pooled*13;
                }
            }else if(!(flags&4)){
                const byte *m=map+4*uv((x+y)*84,z*75);
                gain*=.815f+m[2]*.0014f+(m[0]-126)*.0013f;
            }
            if(v->torch)gain+=hi(0,1.48f-(col*col+sy*sy)*falloff-.11f*d);
            float r=mat.r*gain*1.08f+fog*(city?53:84),g=mat.g*gain+fog*(city?67:124),b=mat.b*gain*(1+shade*.38f)+fog*(city?84:139);
            if(sheen>0){r+=sheen*(ref[0]-r*.64f);g+=sheen*(ref[1]-g*.64f);b+=sheen*(ref[2]-b*.64f);}
            dst[0]=rgb(r+add*.61f);dst[1]=rgb(g+add*.86f);dst[2]=rgb(b+add);dst[3]=255;
        }
    }
}
