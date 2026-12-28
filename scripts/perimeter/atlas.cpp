// Offline orthographic reprojection of the Wrocław GUGiK survey, March 2025.
// Inputs are the pinned PL-2000:S6 sheets listed in sources.sha256.
#include <tiffio.h>
#include <webp/encode.h>
#include <algorithm>
#include <cmath>
#include <fstream>
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

constexpr int width = 8192, height = 480, scale = 8;
constexpr double datum = 120.74;
using Pixels = vector<uint32_t>;

// Only decode the GeoTIFF blocks touched by the facade rays.
struct Sheet {
    TIFF *file = nullptr;
    map<int, Pixels> blocks;
    ~Sheet() { if (file) TIFFClose(file); }

    uint32_t sample(int u, int v) {
        if (!file || u<0 || v<0 || u>=16000 || v>=10000) return 0;
        auto &block = blocks[(v/256)*64+u/256];
        if (block.empty()) {
            block.resize(256*256);
            if (!TIFFReadRGBATile(file,u/256*256,v/256*256,block.data()))
                throw runtime_error(TIFFFileName(file));
        }
        return block[(255-v%256)*256+u%256];
    }
};

map<string, Sheet> sheets;
float surface[3000][4800];

void load(string path) {
    if (path.ends_with(".tif")) {
        auto &file = sheets[path.substr(path.size()-10,6)].file;
        file = TIFFOpen(path.c_str(),"r");
        uint32_t w,h;
        if (!file || !TIFFGetField(file,TIFFTAG_TILEWIDTH,&w) ||
            !TIFFGetField(file,TIFFTAG_TILELENGTH,&h) || w!=256 || h!=256)
            throw runtime_error(path);
        return;
    }
    ifstream in(path);
    string label;
    double x,z,cell,missing;
    int cols,rows;
    in >> label >> cols >> label >> rows >> label >> x >> label >> z
       >> label >> cell >> label >> missing;
    if (!in || cols!=1600 || rows!=1000 || cell!=.5) throw runtime_error(path);
    int left = lround((x-6432000.25)*2), top = lround((5665000.25-z)*2);
    if (left<0 || top<0 || left+cols>4800 || top+rows>3000) throw runtime_error(path);
    for (int j=top; j<top+rows; j++)
        for (int i=left; i<left+cols; i++)
            if (!(in >> surface[j][i])) throw runtime_error(path);
}

uint32_t ortho(char side, double e, double s) {
    static const string grid[3][3] = {{"23.4","24.3","24.4"},
                                      {"03.2","04.1","04.2"},
                                      {"03.4","04.3","04.4"}};
    int i = floor(e/800), j = floor(s/500);
    if (i<0 || j<0 || i>=3 || j>=3) return 0;
    return sheets[grid[j][i]+"_"+side].sample((e-800*i)*20,(s-500*j)*20);
}

// Trace from the first BDOT wall outwards. Only higher surfaces can add
// pixels behind the previous wall (ridge, chimney or a more distant block).
void column(Pixels &strip, char side, int i, double x, double z, double distance) {
    int dx = (side=='E')-(side=='W'), dz = (side=='S')-(side=='N');
    // Local EPSG:2180 -> metres east and south of (6432000,5665500) in 2177.
    double e = 1130.159+1.000356*x+.013595*z, s = 754.063+1.000356*z-.013595*x;
    double de = 1.000356*dx+.013595*dz, ds = 1.000356*dz-.013595*dx;
    int bottom = -4*scale; // leave a transparent gutter below ground for mipmaps
    bool gap = distance>200;
    for (double d=gap?0:distance; d<(gap?230:distance+72); d+=.25) {
        double a = e+de*d, b = s+ds*d;
        if (a<0 || b<0 || a>=2400 || b>=1500) continue;
        double y = surface[int(b*2)][int(a*2)]-datum;
        if (y<3) continue;
        int top = min(53*scale,int(round(y*scale)));
        if (top<=bottom) continue;
        for (int j=bottom; j<top; j++) {
            // Approximate 45 degree projection onto local ground (~2 m
            // below the plaza). Direction letters denote camera headings.
            double h = j/double(scale)+2;
            auto color = ortho(side,a+h*dx,b+h*dz);
            if (color) strip[(54*scale-1-j)*width+i] = color;
        }
        bottom = top;
    }
}

// Fill unsurveyed intervals with low foliage from the park beside the
// museum. Do not invent buildings, or leave one-pixel slivers above roofs.
void finish(Pixels &strip, const Pixels &south) {
    vector<int> skyline(width,height);
    for (int i=0; i<width; i++)
        for (int y=0; y<height; y++)
            if (strip[y*width+i]) { skyline[i]=y; break; }
    int filled = 0;
    for (int i=0; i<width; i++) {
        int near[7];
        for (int k=-3; k<=3; k++) near[k+3]=skyline[clamp(i+k,0,width-1)];
        sort(near,near+7);
        int tree = 4550+abs(i%1000-500);
        bool gap = !strip[54*scale*width+i];
        if (gap) filled++;
        for (int y=0; y<height; y++) {
            auto &pixel = strip[y*width+i];
            if (y<near[3]-1) pixel=0;
            if (gap && !pixel && y>=27*scale && y<56*scale)
                pixel=south[(2*y-54*scale)*width+tree];
            if (!pixel && y>=51*scale && y<58*scale)
                pixel=south[54*scale*width+tree];
            if (!pixel && y==54*scale) throw runtime_error("Open ground seam");
        }
    }
    cerr << "Foliage columns: " << filled << '/' << width << '\n';
}

int main(int argc, char **argv) {
    TIFFSetWarningHandler(nullptr); // libtiff ignores the GeoTIFF projection tags
    for (int i=1; i<argc; i++) load(argv[i]);
    map<char, Pixels> strips;
    for (char side : string("NESW")) {
        char direction;
        int count;
        cin >> direction >> count;
        if (!cin || direction!=side || count!=width) throw runtime_error("Bad section");
        auto &strip = strips[side];
        strip.resize(width*height);
        for (int i=0; i<width; i++) {
            double x,z,d;
            if (!(cin>>x>>z>>d)) throw runtime_error("Missing ray");
            column(strip,side,i,x,z,d);
        }
    }
    Pixels atlas(width*height*4);
    int row = 0;
    for (char side : string("NESW")) {
        auto &strip = strips[side];
        finish(strip,strips['S']);
        for (int half=0; half<2; half++,row++)
            for (int y=0; y<height; y++)
                copy_n(strip.begin()+y*width+half*width/2,width/2,
                       atlas.begin()+(row*height+y)*width/2);
    }
    for (auto &[key,sheet] : sheets) cerr << key << ' ' << sheet.blocks.size() << " blocks\n";
    uint8_t *webp = nullptr;
    auto size = WebPEncodeRGBA(reinterpret_cast<uint8_t*>(atlas.data()),width/2,height*8,width*2,90,&webp);
    if (!size) throw runtime_error("WebP encoding failed");
    cout.write(reinterpret_cast<char*>(webp),size);
    WebPFree(webp);
}
