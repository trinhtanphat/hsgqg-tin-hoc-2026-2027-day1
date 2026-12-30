#include <bits/stdc++.h>
using namespace std;
using ll=long long;
int main(){
    if(FILE* f=fopen("TASK.INP","r")){fclose(f);freopen("TASK.INP","r",stdin);freopen("TASK.OUT","w",stdout);}
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int N,L,R;if(!(cin>>N>>L>>R))return 0;
    vector<ll> f(N+1);
    for(int i=0;i<N;++i)cin>>f[i];
    for(int i=N-1;i>=0;--i)f[i]+=f[i+1];
    const ll base=f[0],NEG=-(1LL<<62);
    f[0]=0;
    vector<int> q(N+1); int head=0,tail=0;
    for(int i=1;i<=N;++i){
        ll suffix=f[i];
        while(head<tail && q[head]<i-R)++head;
        int j=i-L;
        if(j>=0 && f[j]!=NEG){
            while(head<tail && f[q[tail-1]]<=f[j])--tail;
            q[tail++]=j;
        }
        f[i]=(head<tail?suffix+f[q[head]]:NEG);
    }
    cout<<base+f[N]<<'\n';
}

