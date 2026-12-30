#include <bits/stdc++.h>
using namespace std;
using ll = long long;

// t: ngưỡng cho hộp vuông; S-t: ngưỡng cho hộp tròn.
// Mỗi phần tử trong tập: (số kẹo hiện có, chỉ số hộp).
using Item = pair<int,int>;
enum { DUMMY, ZERO_SQUARE, ZERO_ROUND, ADD_ROUND, REMOVE_SQUARE };
struct Event {
    int t, type, id;
    bool operator<(const Event& b) const { return t < b.t; }
};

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
    sort(ev.begin(),ev.end());
    // Hai phép kiểm tra tuyến tính: không cần thêm kẹo; hoặc vô nghiệm.
    int eligible=n, already=n;
    bool possible=false;
    for(size_t l=0,r;l<ev.size();l=r){
        r=l;
        while(r<ev.size() && ev[r].t==ev[l].t) {
            if(ev[r].type==ADD_ROUND) ++eligible;
            if(ev[r].type==ZERO_ROUND) ++already;
            ++r;
        }
        if(already>=M) return 0;
        if(eligible>=M) possible=true;
        for(size_t j=l;j<r;j++){
            if(ev[j].type==REMOVE_SQUARE) --eligible;
            if(ev[j].type==ZERO_SQUARE) --already;
        }
    }
    if(!possible) return -1;

    // Hai hàng đợi cho mỗi phía: chưa chọn (nhiều kẹo sẵn nhất),
    // đã chọn (ít kẹo sẵn nhất). Xóa lười qua trạng thái id.
    // state=0: không đủ sức chứa; 1: có thể chọn, chưa chọn; 2: đã chọn.
    priority_queue<Item> spare[2];
    priority_queue<Item,vector<Item>,greater<Item>> kept[2];
    vector<unsigned char> state[2]={vector<unsigned char>(n,1),
                                    vector<unsigned char>(n,0)};
    vector<Item> squares; squares.reserve(n);
    for(int i=0;i<n;i++) squares.push_back({x[i],i});
    spare[0]=priority_queue<Item>(less<Item>{},move(squares));
    int t=0, num=0, slope=0;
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
            if(e.type==ZERO_SQUARE && t>0 && state[0][e.id]==2) ++slope;
            if(e.type==ZERO_ROUND  && t>0 && state[1][e.id]==2) ++slope;
            // Hộp tròn với b=S-t đủ sức chứa ngay tại t.
            if(e.type==ADD_ROUND){
                state[1][e.id]=1; spare[1].push({y[e.id],e.id});
            }
        }
        balance();
        if(num==M) ans=min(ans,cost);
        // Hộp vuông với a=t vẫn hợp lệ tại t, bỏ SAU khi tính đáp án.
        bool removed=false;
        for(size_t j=l;j<r;j++) if(ev[j].type==REMOVE_SQUARE){
            int i=ev[j].id;
            if(state[0][i]==2) drop(0,{x[i],i},false);
            else state[0][i]=0;
            removed=true;
        }
        if(removed) balance();
    }
    return ans==LLONG_MAX?-1:ans;
}

int main(){
    if(FILE *f=fopen("LKCANDY.INP","r")){
        fclose(f); freopen("LKCANDY.INP","r",stdin);
        freopen("LKCANDY.OUT","w",stdout);
    }
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int T; if(!(cin>>T)) return 0;
    while(T--){
        int n,S,K; cin>>n>>S>>K;
        vector<int>x(n),a(n),y(n),b(n);
        for(int i=0;i<n;i++) cin>>x[i]>>a[i]>>y[i]>>b[i];
        cout<<solve(n,S,K,x,a,y,b)<<'\n';
    }
}

