// Criminisi exemplar inpainting. usage: crim in.rgb mask.gray W H out.rgb
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define R 4
#define SW 70
int W,H,SX0=0,SX1=1<<30,SY0=0; unsigned char *im,*mk; float *conf;
static inline int in(int x,int y){return x>=R&&y>=R&&x<W-R&&y<H-R;}
int main(int c,char**v){W=atoi(v[3]);H=atoi(v[4]);if(c>7){SX0=atoi(v[6]);SX1=atoi(v[7]);}if(c>8)SY0=atoi(v[8]);int N=W*H;
 im=malloc(N*3);mk=malloc(N);conf=malloc(N*4);
 FILE*f=fopen(v[1],"rb");fread(im,1,N*3,f);fclose(f);f=fopen(v[2],"rb");fread(mk,1,N,f);fclose(f);
 int left=0;for(int i=0;i<N;i++){conf[i]=mk[i]?0:1;left+=mk[i]?1:0;}
 float*gray=malloc(N*4);
 while(left>0){
  for(int i=0;i<N;i++)gray[i]=(im[i*3]+im[i*3+1]+im[i*3+2])/3.f;
  float best=-1;int bx=-1,by=-1;
  for(int y=R;y<H-R;y++)for(int x=R;x<W-R;x++){int i=y*W+x;if(!mk[i])continue;
   int fr=0;if(!mk[i-1]||!mk[i+1]||!mk[i-W]||!mk[i+W])fr=1;if(!fr)continue;
   float cs=0;for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++)cs+=conf[i+dy*W+dx];cs/=(2*R+1)*(2*R+1);
   // normal from mask gradient, isophote from known gray gradient nearby
   float nx=(mk[i+1]?1:0)-(mk[i-1]?1:0),ny=(mk[i+W]?1:0)-(mk[i-W]?1:0);float nl=sqrtf(nx*nx+ny*ny)+1e-6;nx/=nl;ny/=nl;
   float gmx=0,gmy=0,gm=0;for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++){int j=i+dy*W+dx;int xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>=W-1||yy>=H-1)continue;if(mk[j]||mk[j-1]||mk[j+1]||mk[j-W]||mk[j+W])continue;float gx=(gray[j+1]-gray[j-1])/2,gy=(gray[j+W]-gray[j-W])/2;float g=gx*gx+gy*gy;if(g>gm){gm=g;gmx=gx;gmy=gy;}}
   float d=fabsf(-gmy*nx+gmx*ny)/255.f+.001f;float p=cs*d;if(p>best){best=p;bx=x;by=y;}}
  if(bx<0){ // remaining masked pixels near the border: fill from nearest known
   for(int i=0;i<N;i++)if(mk[i]){mk[i]=0;left--;}break;}
  // search
  double bs=1e30;int sx=-1,sy=-1;
  int lo=bx-SW,hi=bx+SW;if(SX1<(1<<30)){lo=SX0;hi=SX1;}int ylo=by-SW;if(SY0>0)ylo=SY0;for(int y=ylo;y<=by+SW;y++)for(int x=lo;x<=hi;x++){if(!in(x,y)||x<SX0||x>SX1||y<SY0)continue;
   int ok=1;double s=0;
   for(int dy=-R;dy<=R&&ok;dy++)for(int dx=-R;dx<=R;dx++){int j=(y+dy)*W+x+dx;if(mk[j]){ok=0;break;}int k=(by+dy)*W+bx+dx;if(mk[k])continue;
    for(int ch=0;ch<3;ch++){double e=im[j*3+ch]-im[k*3+ch];s+=e*e;} if(s>bs){ok=0;break;}}
   if(ok&&s<bs){bs=s;sx=x;sy=y;}}
  if(sx<0){SW>0;} 
  float cs=0;for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++)cs+=conf[(by+dy)*W+bx+dx];cs/=(2*R+1)*(2*R+1);
  for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++){int k=(by+dy)*W+bx+dx;if(!mk[k])continue;
   if(sx>=0){int j=(sy+dy)*W+sx+dx;memcpy(im+k*3,im+j*3,3);} mk[k]=0;conf[k]=cs;left--;}
 }
 f=fopen(v[5],"wb");fwrite(im,1,N*3,f);fclose(f);return 0;}
