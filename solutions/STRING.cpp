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
        iota(prev.begin(), prev.end(), 0);
        int kinds = 26;
        struct Key { int left, right, id; };
        size_t maxM = 26;
        for (int h = 1; h <= H; ++h) maxM = max(maxM, level[h].size());
        vector<Key> tmp, ord;
        vector<int> countL, countR, rank;
        tmp.reserve(maxM);
        ord.reserve(maxM);
        countL.reserve(maxM + 1);
        countR.reserve(maxM + 1);
        rank.reserve(maxM);
        for (int h = 1; h <= H; ++h) {
            const auto &v = level[h];
            int m = (int)v.size();
            tmp.resize(m);
            ord.resize(m);
            rank.resize(m);
            countL.assign(kinds + 1, 0);
            countR.assign(kinds + 1, 0);
            for (int id = 0; id < m; ++id) {
                int x = prev[v[id].left], y = prev[v[id].right];
                ord[id] = {x, y, id};
                ++countL[x + 1]; ++countR[y + 1];
            }
            for (int i = 1; i <= kinds; ++i) {
                countL[i] += countL[i - 1]; countR[i] += countR[i - 1];
            }
            // Stable counting sort by right rank, then by left rank.
            for (int i = 0; i < m; ++i) tmp[countR[ord[i].right]++] = ord[i];
            for (int i = 0; i < m; ++i) ord[countL[tmp[i].left]++] = tmp[i];
            int a = -1, b = -1, k = -1;
            for (int i = 0; i < m; ++i) {
                const Key &x = ord[i];
                if (x.left != a || x.right != b) ++k, a = x.left, b = x.right;
                rank[x.id] = k;
            }
            kinds = k + 1;
            prev.swap(rank);
            // Structures have finished serving all updates. Only ranks are needed.
            vector<Node>().swap(level[h]);
        }
        return prev;
    }
};
struct Fenwick {
    int n; vector<int> bit;
    explicit Fenwick(int sz) : n(sz), bit(sz + 1, 0) {}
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
