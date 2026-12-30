#include <bits/stdc++.h>
using namespace std;
using ll = long long;

// t: ngưỡng cho hộp vuông; S-t: ngưỡng cho hộp tròn.
// Mỗi phần tử trong tập: (số kẹo hiện có, chỉ số hộp).
using Item = pair<int,int>;
enum { DUMMY, ZERO_SQUARE, ZERO_ROUND, ADD_ROUND, REMOVE_SQUARE };
struct Event {
    int t;
    uint32_t tag;
    Event()=default;
    Event(int t,int type,int id):t(t),tag((uint32_t(type)<<20)|uint32_t(id)){}
    int type() const {return tag>>20;}
    int id() const {return tag&((1u<<20)-1);}
};

// Mọi t nằm trong [0,2e9]. Radix sort ổn định 2 lượt, 16 bit/lượt.
void sortEvents(vector<Event>& ev) {
    static constexpr int B=1<<16;
    if(ev.size()<2048){
        sort(ev.begin(),ev.end(),[](const Event& a,const Event& b){return a.t<b.t;});
        return;
    }
    vector<Event> tmp(ev.size());
    vector<unsigned> cnt(B);
    for(int shift=0;shift<=16;shift+=16){
        fill(cnt.begin(),cnt.end(),0);
        auto digit=[&](const Event& e){return (uint32_t(e.t)>>shift)&(B-1);};
        for(const Event& e:ev) ++cnt[digit(e)];
        unsigned sum=0;
        for(auto& c:cnt){unsigned n=c; c=sum; sum+=n;}
        for(const Event& e:ev) tmp[cnt[digit(e)]++]=e;
        ev.swap(tmp);
    }
}

ll solve(int n,int S,int K,const vector<int>& x,const vector<int>& a,
         const vector<int>& y,const vector<int>& b) {
    const int M=n+K;
    vector<Event> ev;
    ev.reserve(4*n+2);
    ev.push_back({0,DUMMY,0}); ev.push_back({S,DUMMY,0});
    for(int i=0;i<n;i++){
        if(x[i]<=S) ev.push_back({x[i],ZERO_SQUARE,i});
        ev.push_back({max(0,S-y[i]),ZERO_ROUND,i});
        ev.push_back({max(0,S-b[i]),ADD_ROUND,i});
        if(a[i]<=S) ev.push_back({a[i],REMOVE_SQUARE,i});
    }
    sortEvents(ev);
    // Hai phép kiểm tra tuyến tính: không cần thêm kẹo; hoặc vô nghiệm.
    int eligible=n, already=n;
    bool possible=false;
    for(size_t l=0,r;l<ev.size();l=r){
        r=l;
        while(r<ev.size() && ev[r].t==ev[l].t) {
            if(ev[r].type()==ADD_ROUND) ++eligible;
            if(ev[r].type()==ZERO_ROUND) ++already;
            ++r;
        }
        if(already>=M) return 0;
        if(eligible>=M) possible=true;
        for(size_t j=l;j<r;j++){
            if(ev[j].type()==REMOVE_SQUARE) --eligible;
            if(ev[j].type()==ZERO_SQUARE) --already;
        }
    }
    if(!possible) return -1;

    // Hai hàng đợi cho mỗi phía: chưa chọn (nhiều kẹo sẵn nhất),
    // đã chọn (ít kẹo sẵn nhất). Xóa lười qua trạng thái id.
    // state=0: không đủ sức chứa; 1: có thể chọn, chưa chọn; 2: đã chọn.
    priority_queue<Item> spare[2];
    priority_queue<Item,vector<Item>,greater<Item>> kept[2];
    vector<unsigned char> state[2]={vector<unsigned char>(n,2),
                                    vector<unsigned char>(n,0)};
    vector<Item> squares; squares.reserve(n);
    for(int i=0;i<n;i++) squares.push_back({x[i],i});
    // t=0: mọi hộp vuông có chi phí 0, được ưu tiên khi hòa.
    // M=N+K>N nên chắc chắn chọn đủ cả N hộp vuông ngay từ đầu.
    kept[0]=priority_queue<Item,vector<Item>,greater<Item>>(greater<Item>{},move(squares));
    int t=0, num=n, slope=0;
    ll cost=0, ans=LLONG_MAX;
    auto need=[&](int s,int v) -> int {
        return max(0,(s==0?t:S-t)-v);
    };
    // Đạo hàm phải (độ dốc khi tăng t ngay sau thời điểm hiện tại).
    auto ds=[&](int s,int v) -> int {
        return s==0 ? int(t>=v) : -int(S-t>v);
    };
    auto take=[&](int s){
        Item it=spare[s].top(); spare[s].pop(); kept[s].push(it);
        state[s][it.second]=2;
        ++num; cost+=need(s,it.first); slope+=ds(s,it.first);
    };
    auto drop=[&](int s,Item it,bool keepAvailable){
        // Một mục cũ trong heap sẽ bị bỏ ở lần lấy đỉnh tiếp theo.
        if(keepAvailable) spare[s].push(it);
        state[s][it.second]=keepAvailable?1:0;
        --num; cost-=need(s,it.first); slope-=ds(s,it.first);
    };
    auto clean=[&](){
        for(int s=0;s<2;s++){
            while(!spare[s].empty() && state[s][spare[s].top().second]!=1) spare[s].pop();
            while(!kept[s].empty() && state[s][kept[s].top().second]!=2) kept[s].pop();
        }
    };
    // Xếp ưu tiên: ít chi phí trước; hòa thì ưu tiên hộp vuông;
    // cùng phía: nhiều kẹo sẵn trước, rồi chỉ số lớn hơn.
    auto better=[&](int s,Item u,int w,Item v){
        if(s==w) return u>v;
        int c=need(s,u.first),d=need(w,v.first);
        return c!=d ? c<d : s<w;
    };
    auto best=[&]() -> int {
        if(spare[0].empty()) return spare[1].empty()?-1:1;
        if(spare[1].empty()) return 0;
        return better(0,spare[0].top(),1,spare[1].top())?0:1;
    };
    auto worst=[&]() -> int {
        if(kept[0].empty()) return kept[1].empty()?-1:1;
        if(kept[1].empty()) return 0;
        return better(0,kept[0].top(),1,kept[1].top())?1:0;
    };
    auto balance=[&](){
        clean();
        while(num<M){
            int s=best(); if(s<0) break;
            take(s); clean();
        }
        while(num==M){
            int s=best(); if(s<0) break;
            int w=worst();
            Item u=spare[s].top(),v=kept[w].top();
            if(!better(s,u,w,v)) break;
            kept[w].pop(); drop(w,v,true); take(s); clean();
        }
    };
    for(size_t l=0,r;l<ev.size();l=r){
        int next=ev[l].t;
        cost+=1LL*(next-t)*slope;
        t=next;
        r=l;
        while(r<ev.size() && ev[r].t==t){
            auto e=ev[r++];
            // Các hộp đang chọn đổi độ dốc tại điểm gãy.
            if(e.type()==ZERO_SQUARE && t>0 && state[0][e.id()]==2) ++slope;
            if(e.type()==ZERO_ROUND  && t>0 && state[1][e.id()]==2) ++slope;
            // Hộp tròn với b=S-t đủ sức chứa ngay tại t.
            if(e.type()==ADD_ROUND){
                state[1][e.id()]=1; spare[1].push({y[e.id()],e.id()});
            }
        }
        balance();
        if(num==M) ans=min(ans,cost);
        // Hộp vuông với a=t vẫn hợp lệ tại t, bỏ SAU khi tính đáp án.
        bool removed=false;
        for(size_t j=l;j<r;j++) if(ev[j].type()==REMOVE_SQUARE){
            int i=ev[j].id();
            if(state[0][i]==2) drop(0,{x[i],i},false);
            else state[0][i]=0;
            removed=true;
        }
        if(removed) balance();
    }
    return ans==LLONG_MAX?-1:ans;
}

// Input khối, vẫn dùng file .INP/.OUT khi tệp tồn tại.
struct FastInput {
    static constexpr size_t SZ=1<<16;
    char buf[SZ];
    size_t pos=0,len=0;
    int get(){
        if(pos==len){len=fread(buf,1,SZ,stdin);pos=0;if(!len)return EOF;}
        return (unsigned char)buf[pos++];
    }
    bool read(int& v){
        int c;
        do{c=get(); if(c==EOF)return false;}while(c<=32);
        v=0;
        do{v=v*10+(c-'0');c=get();}while(c>='0'&&c<='9');
        return true;
    }
};

int main(){
    if(FILE *f=fopen("LKCANDY.INP","r")){
        fclose(f); freopen("LKCANDY.INP","r",stdin);
        freopen("LKCANDY.OUT","w",stdout);
    }
    FastInput in;
    int T; if(!in.read(T)) return 0;
    while(T--){
        int n,S,K; if(!in.read(n)||!in.read(S)||!in.read(K)) return 0;
        vector<int>x(n),a(n),y(n),b(n);
        for(int i=0;i<n;i++) if(!in.read(x[i])||!in.read(a[i])||!in.read(y[i])||!in.read(b[i])) return 0;
        printf("%lld\n",solve(n,S,K,x,a,y,b));
    }
}

