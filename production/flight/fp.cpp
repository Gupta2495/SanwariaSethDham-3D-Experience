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
V shade(V o,V d){
 Ray r{o,.035f,d};rtcIntersect1(scene,&r,nullptr);
 float h=min(1.f,max(0.f,d.z*2.4f));V sky=V{255,224,186}*(1-h)+V{99,166,221}*h;
 if(r.geom==~0u)return sky;
 auto &t=f[r.mid];int c=t.col;
 if(c<0){
 float a=1-r.u-r.v;
 int x=clamp(int((a*t.a.u+r.u*t.b.u+r.v*t.c.u)*tw),0,tw-1),y=clamp(int((a*t.a.v+r.u*t.b.v+r.v*t.c.v)*th),0,th-1);
 auto p=tex.data()+3*(y*tw+x);return{float(p[0]),float(p[1]),float(p[2])};}
 V n=r.n.unit();if(n.dot(d)>0)n=n*(-1);
 V p=o+d*r.far;float l=max(0.f,n.dot(sun));
 if(l>0){Ray b{p,.018f,sun};rtcOccluded1(scene,&b,nullptr);if(b.far<0)l=0;}
 float light=.60+.085*n.z+.37*l;
 if(p.x<198&&p.x>-13&&abs(p.y)<11&&p.z<10){
 float loc=max(0.f,1-abs(p.y)/11)*min(1.f,max(0.f,(10-p.z)/2));
 light+=loc*(.19+.12*abs(n.x)+.07*max(0.f,1.f-abs(p.x-2)/7));
 }
 V col={float(c>>16),float(c>>8&255),float(c&255)};
 col={col.x*(light+.05f),col.y*light,col.z*(light-.04f)};
 float fog=min(.86f,max(0.f,(r.far-80)*.00073f));
 return col*(1-fog)+sky*fog;
}
int main(int argc,char**argv){
 ifstream file("scene.bin",ios::binary|ios::ate);f.resize(file.tellg()/64);file.seekg(0);file.read((char*)f.data(),f.size()*64);
 ifstream im("tex",ios::binary);im>>tw>>th;im.get();tex.resize(tw*th*3);im.read((char*)tex.data(),tex.size());
 P dev=rtcNewDevice("threads=2"),g=rtcNewGeometry(dev,0);scene=rtcNewScene(dev);
 V* v=(V*)rtcSetNewGeometryBuffer(g,1,0,0x9003,12,f.size()*3);int*ix=(int*)rtcSetNewGeometryBuffer(g,0,0,0x5003,12,f.size());
 for(int i=0;i<f.size();i++){v[i*3]=f[i].a.p;v[i*3+1]=f[i].b.p;v[i*3+2]=f[i].c.p;for(int j=0;j<3;j++)ix[i*3+j]=i*3+j;}
 rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcCommitScene(scene);
 int W=atoi(argv[1]),H=atoi(argv[2]);vector<unsigned char> buf(W*H*3);V o,q;float angle,roll;
 while(cin>>o.x>>o.y>>o.z>>q.x>>q.y>>q.z>>angle>>roll){
 V dir=(q-o).unit(),R=dir.cross({0,0,1}).unit(),U=R.cross(dir);
 float k=2*tanf(angle*.008726646f)/W;roll*=.01745329;
 V right=(R*cosf(roll)+U*sinf(roll))*k,up=(U*cosf(roll)-R*sinf(roll))*k;
 #pragma omp parallel for num_threads(2) schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 V a=shade(o,(dir+right*(x+.5f-W*.5f)+up*(H*.5f-y-.5f)).unit());
 int j=3*(x+y*W);buf[j]=min(255.f,a.x);buf[j+1]=min(255.f,a.y);buf[j+2]=min(255.f,a.z);}
 fwrite(buf.data(),1,buf.size(),stdout);fflush(stdout);}
}
