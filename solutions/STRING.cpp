#include <bits/stdc++.h>
using namespace std;

struct Node { int left, right; };
struct PersistentStrings {
    int H, P;
    vector<vector<Node>> level;
    PersistentStrings(int n, int q) : H(0), P(1) {
        while (P < n) P <<= 1, ++H;
        level.resize(H + 1);
        for (int h = 1; h <= H; ++h) {
            // At most two partially intersected nodes per update per depth.
            level[h].reserve(26 + (P >> h) + (h == H ? q : 2*q));
            for (int c = 0; c < 26; ++c) level[h].push_back({c,c});
        }
    }
    int join(int h, int a, int b) {
        if (a == b && a < 26) return a;
        int id = (int)level[h].size();
        level[h].push_back({a,b});
        return id;
    }
    int build(int h, int l, int r, const string &s) {
        if (l >= (int)s.size()) return 0; // same padding for every version
        if (h == 0) return s[l] - 'a';
        int m = (l + r)/2;
        int a = build(h-1,l,m,s), b = build(h-1,m,r,s);
        return join(h,a,b);
    }
    int assign(int h, int old, int l, int r, int ql, int qr, int c) {
        // [ql,qr) is already clipped to [l,r), with ql < qr.
        if (old == c || (ql == l && qr == r)) return c;
        // Partial overlap cannot occur at a unit-length segment.
        Node nd = level[h][old];
        int m = (l+r)/2;
        int a = nd.left, b = nd.right;
        if (ql < m) a = assign(h-1,a,l,m,ql,min(qr,m),c);
        if (m < qr) b = assign(h-1,b,m,r,max(ql,m),qr,c);
        if (a == nd.left && b == nd.right) return old;
        return join(h,a,b);
    }
    // Return exact lexical rank for every top-level node.
    vector<int> rootRanks() {
        vector<int> prev(26);
        iota(prev.begin(),prev.end(),0);
        int kinds = 26;
        for (int h = 1; h <= H; ++h) {
            const auto &v = level[h];
            int m = (int)v.size();
            vector<int> rank(m);
            int k=-1;
            // Dense lexicographic pair table only when its size is O(m).
            long long pairSlots = 1LL*kinds*kinds;
            if (pairSlots <= 2LL*m) {
                vector<int> byPair((size_t)pairSlots, -1);
                for (const Node &x : v)
                    byPair[prev[x.left]*kinds + prev[x.right]]=0;
                for (int &r : byPair)
                    if (r==0) r=++k;
                for (int id=0; id<m; ++id)
                    rank[id]=byPair[prev[v[id].left]*kinds + prev[v[id].right]];
            } else {
                // With N,Q <= 400000, IDs < 2^21 at each height;
                // exact packed pair index < 2^42. No hashing is involved.
                constexpr int ID_BITS=21, DIGIT=11, RADIX=1<<DIGIT;
                constexpr uint64_t ID_MASK=(1ULL<<ID_BITS)-1;
                constexpr uint64_t DIGIT_MASK=RADIX-1;
                int passes=0;
                for (uint64_t x=(uint64_t)kinds*kinds-1; x; x>>=DIGIT)
                    ++passes;
                vector<int> counts(passes*RADIX,0);
                unique_ptr<uint64_t[]> items(new uint64_t[m]), tmp(new uint64_t[m]);
                for (int id=0; id<m; ++id) {
                    uint64_t pair=(uint64_t)prev[v[id].left]*kinds + prev[v[id].right];
                    items[id]=(pair<<ID_BITS)|(uint64_t)id;
                    for (int p=0; p<passes; ++p)
                        ++counts[p*RADIX + ((pair>>(p*DIGIT))&DIGIT_MASK)];
                }
                // Stable LSD radix sort on the pair code only.
                for (int p=0; p<passes; ++p) {
                    int *cnt=counts.data()+p*RADIX, pos=0;
                    for (int j=0; j<RADIX; ++j) {
                        int z=cnt[j];
                        cnt[j]=pos;
                        pos+=z;
                    }
                    int shift=ID_BITS+p*DIGIT;
                    for (int id=0; id<m; ++id) {
                        uint64_t x=items[id];
                        tmp[cnt[(x>>shift)&DIGIT_MASK]++]=x;
                    }
                    items.swap(tmp);
                }
                uint64_t last=UINT64_MAX;
                for (int id=0; id<m; ++id) {
                    uint64_t x=items[id], pair=x>>ID_BITS;
                    if(pair!=last) ++k, last=pair;
                    rank[x&ID_MASK]=k;
                }
            }
            kinds=k+1;
            prev.swap(rank);
            // Structures have finished serving all updates. Only ranks are needed.
            vector<Node>().swap(level[h]);
        }
        return prev;
    }
};
struct Fenwick {
    int n; vector<int> bit;
    Fenwick(int n):n(n),bit(n+1,0){}
    void add(int i){ for (;i<=n;i+=i&-i) ++bit[i]; }
    int kth(int k) const {
        int pos=0, step=1;
        while ((step<<1) <= n) step <<= 1;
        for (;step;step>>=1) {
            int next=pos+step;
            if (next<=n && bit[next]<k) { k-=bit[next]; pos=next; }
        }
        return pos+1;
    }
};
struct Event { int type, value; };
int main() {
    if (FILE *f=fopen("STRING.INP","r")) {
        fclose(f);
        freopen("STRING.INP","r",stdin);
        freopen("STRING.OUT","w",stdout);
    }
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int N,Q; if (!(cin>>N>>Q)) return 0;
    string s; cin>>s;
    PersistentStrings seg(N,Q);
    vector<int> roots; roots.reserve(Q+1);
    vector<Event> events; events.reserve(Q);
    roots.push_back(seg.build(seg.H,0,seg.P,s));
    for (int i=0;i<Q;++i) {
        int type;cin>>type;
        if (type==1) {
            int p,l,r;char c;cin>>p>>l>>r>>c;
            roots.push_back(seg.assign(seg.H,roots[p],0,seg.P,l-1,r,c-'a'));
            events.push_back({1,(int)roots.size()-1});
        } else {
            int k;cin>>k;events.push_back({2,k});
        }
    }
    vector<int> rank = seg.rootRanks();
    int m=(int)roots.size();
    // Stable counting sort of roots by rank, ties preserving version ID.
    int kinds = *max_element(rank.begin(),rank.end())+1;
    vector<int> order(m), cnt(kinds+1,0);
    for (int root : roots) ++cnt[rank[root]+1];
    for (int i=1; i<=kinds; ++i) cnt[i]+=cnt[i-1];
    for (int id=0; id<m; ++id) order[cnt[rank[roots[id]]]++]=id;
    vector<int> pos(m);
    for(int i=0;i<m;++i) pos[order[i]]=i+1;
    Fenwick bit(m); bit.add(pos[0]);
    for (auto e : events) {
        if (e.type == 1) bit.add(pos[e.value]);
        else cout<<order[bit.kth(e.value)-1]<<'\n';
    }
}
