#include<bits/stdc++.h>
using namespace std;
using P=void*;
extern "C"{
P rtcNewDevice(const char*);P rtcNewScene(P);P rtcNewGeometry(P,int);
P rtcSetNewGeometryBuffer(P,int,unsigned,int,size_t,size_t);void rtcCommitGeometry(P);unsigned rtcAttachGeometry(P,P);void rtcCommitScene(P);void rtcIntersect1(P,P,P);void rtcOccluded1(P,P,P);
}
struct V{float x,y,z;V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};}V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}V operator*(float k)const{return{x*k,y*k,z*k};}float dot(V a){return x*a.x+y*a.y+z*a.z;}V cross(V a){return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};} V unit(){return *this*(1/sqrtf(dot(*this)));}};
struct Vert{V p;float u,v;};struct Face{Vert a,b,c;float col;};
struct alignas(16) Ray{V o;float near;V d;float time=0,far=4000;unsigned mask=~0u,id=0,flags=0;V n;float u,v;unsigned mid,geom=~0u,extra[16];};
P scene;vector<Face> f;int tw,th;vector<unsigned char>tex;
V sun=V{.63,-.48,.78}.unit();
int W,H;
struct A{float x,y,z;};
vector<float> depth;vector<int> ids;
struct Surface{V a,b,c;int lit,dim;};
struct Batch{V mid;float radius;int first,end;};
vector<Surface>tri;vector<Batch>batch;
V eye,forward,X,Y;
float focal;
inline V project(V p){p=p-eye;return {X.dot(p),Y.dot(p),forward.dot(p)};}
inline A screen(V p){float z=1/p.z;return {W*.5f+p.x*focal*z,H*.5f-p.y*focal*z,z};}
inline void paint(A a,A b,A c,int id){
 if(a.y>b.y)swap(a,b);if(a.y>c.y)swap(a,c);if(b.y>c.y)swap(b,c);
 int top=max(0,int(ceilf(a.y))),bot=min(H,int(ceilf(c.y)));if(top>=bot)return;
 float k=(c.x-a.x)/(c.y-a.y),dz=(c.z-a.z)/(c.y-a.y);
 float span=b.x-a.x-k*(b.y-a.y);if(abs(span)<.00001)return;
 float zx=(b.z-a.z-dz*(b.y-a.y))/span;
 for(int j=0;j<2;j++){
  A u=j?b:a,v=j?c:b;
  int start=j?max(top,int(ceilf(b.y))):top,end=j?bot:min(bot,int(ceilf(b.y)));if(start>=end)continue;
  float kk=(v.x-u.x)/(v.y-u.y);
  for(int y=start;y<end;y++){
   float x0=a.x+(y-a.y)*k,x1=u.x+(y-u.y)*kk;
   int l=max(0,int(ceilf(min(x0,x1)))),r=min(W,int(ceilf(max(x0,x1))));
   float z0=a.z+(y-a.y)*dz;
   auto d=depth.data()+y*W;auto m=ids.data()+y*W;
   #pragma omp simd
   for(int x=l;x<r;x++){float z=z0+(x-x0)*zx;if(z>d[x]){d[x]=z;m[x]=id;}}
  }
 }
}
void draw(V a,V b,V c,int id){
 constexpr float near=.075f;
 if(max(a.z,max(b.z,c.z))<near)return;
 if(min(a.z,min(b.z,c.z))>=near){paint(screen(a),screen(b),screen(c),id);return;}
 V p[5];int n=0;V prev=c;
 for(auto v:{a,b,c}){
 if((v.z>=near)!=(prev.z>=near)){V t=prev+(v-prev)*((near-prev.z)/(v.z-prev.z));t.z=near;p[n++]=t;}
 if(v.z>=near)p[n++]=v;prev=v;
 }
 for(int k=2;k<n;k++)paint(screen(p[0]),screen(p[k-1]),screen(p[k]),id);
}
int tint(int col,float l){
 int r=min(255,int((col>>16)*(l+.055))),g=min(255,int((col>>8&255)*l)),b=min(255,int((col&255)*(l-.035)));
 return r<<16|g<<8|b;
}
int main(int argc,char**argv){
 ifstream file("scene.bin",ios::binary|ios::ate);f.resize(file.tellg()/64);file.seekg(0);file.read((char*)f.data(),f.size()*64);
 ifstream im("tex",ios::binary);im>>tw>>th;im.get();tex.resize(tw*th*3);im.read((char*)tex.data(),tex.size());
 P dev=rtcNewDevice("threads=2"),g=rtcNewGeometry(dev,0);scene=rtcNewScene(dev);
 V* v=(V*)rtcSetNewGeometryBuffer(g,1,0,0x9003,12,f.size()*3);int*ix=(int*)rtcSetNewGeometryBuffer(g,0,0,0x5003,12,f.size());
 for(int i=0;i<f.size();i++){v[i*3]=f[i].a.p;v[i*3+1]=f[i].b.p;v[i*3+2]=f[i].c.p;for(int j=0;j<3;j++)ix[i*3+j]=i*3+j;}
 rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcCommitScene(scene);
 W=atoi(argv[1]);H=atoi(argv[2]);tri.resize(f.size());
 #pragma omp parallel for num_threads(2) schedule(dynamic,1024)
 for(int i=0;i<f.size();i++){
 auto &s=f[i];V a=s.a.p,b=s.b.p,c=s.c.p,p=(a+b+c)*(1.f/3);
 V n=(b-a).cross(c-a).unit();if(!isfinite(n.x))n={0,0,1};
 float direct=abs(n.dot(sun));
 Ray ray{p,.011f,sun};rtcOccluded1(scene,&ray,nullptr);
 float l=.59+.09*abs(n.z)+(ray.far<0?0:.42*direct);
 if(abs(p.y)<12&&p.x<198&&p.x>-13&&p.z<10&&ray.far<0)l+=.16+.07*abs(n.x)+(p.x<8?.09:0);
 tri[i]={a,b,c,s.col<0?-1:tint(s.col,l),0};
 }
 for(int i=0;i<tri.size();i+=64){
 int end=min(i+64,(int)tri.size());V low{1e9,1e9,1e9},high=low*(-1);
 for(int j=i;j<end;j++)for(V p:{tri[j].a,tri[j].b,tri[j].c}){
 low={min(p.x,low.x),min(p.y,low.y),min(p.z,low.z)};high={max(p.x,high.x),max(p.y,high.y),max(p.z,high.z)};}
 V delta=high-low;batch.push_back({(high+low)*.5f,sqrtf(delta.dot(delta))*.5f,i,end});}
 depth.resize(W*H);ids.resize(W*H);vector<unsigned char> buf(W*H*3);
 float angle,roll;V q;
 while(cin>>eye.x>>eye.y>>eye.z>>q.x>>q.y>>q.z>>angle>>roll){
 forward=(q-eye).unit();V R=forward.cross({0,0,1}).unit(),U=R.cross(forward);
 focal=W/(2*tanf(angle*.008726646f));roll*=.01745329;
 X=R*cosf(roll)+U*sinf(roll);Y=U*cosf(roll)-R*sinf(roll);
 fill(depth.begin(),depth.end(),0);
 float ax=W*.5f/focal,ay=H*.5f/focal;
 for(auto &bb:batch){
 auto p=project(bb.mid);float r=bb.radius;
 if(p.z+r<0||abs(p.x)>ax*(p.z+r)+r||abs(p.y)>ay*(p.z+r)+r)continue;
 for(int j=bb.first;j<bb.end;j++){
 auto &t=tri[j];V a=project(t.a),b=project(t.b),c=project(t.c);float far=max(a.z,max(b.z,c.z));
 if(far<=0||min(a.x,min(b.x,c.x))>ax*far||max(a.x,max(b.x,c.x))< -ax*far||min(a.y,min(b.y,c.y))>ay*far||max(a.y,max(b.y,c.y))< -ay*far)continue;
 draw(a,b,c,t.lit);}
 }
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 int i=y*W+x,col=ids[i];float z=depth[i];
 if(!z||z<.0125){
 float h=clamp((forward.z+X.z*(x-W*.5f)/focal+Y.z*(H*.5f-y)/focal)*1.9f,0.f,1.f);
 float w=z>0?min(.95f,(1/z-80)*.0013f):1;
 float r=(col>>16)*(1-w)+(254-143*h)*w,g=(col>>8&255)*(1-w)+(221-50*h)*w,b=(col&255)*(1-w)+(181+42*h)*w;
 col=int(r)<<16|int(g)<<8|int(b);
 }else if(col<0){
 V p=eye+(forward+X*((x-W*.5f)/focal)+Y*((H*.5f-y)/focal))*(1/z);
 int tx=clamp(int(tw*(.5f+p.y*.3587f)),0,tw-1),ty=clamp(int(th*(.877118f-(p.z-3.91f)*.28699f)),0,th-1);
 auto px=&tex[3*(ty*tw+tx)];col=px[0]<<16|px[1]<<8|px[2];}
 buf[i*3]=col>>16;buf[i*3+1]=col>>8;buf[i*3+2]=col;
 }
 fwrite(buf.data(),1,buf.size(),stdout);
 }
}
