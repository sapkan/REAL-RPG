// The purse is one balance in whole Silv. The save stores its denominations.
const Money=(()=>{
 const silvPerGold=100
 const exchange='100 Silv = 1 Gold'
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 const balance=()=>silvPerGold*(G.gold||0)+(G.silv||0)
 function store(n){
   if(!valid(n))return false
   G.gold=Math.floor(n/silvPerGold)
   G.silv=n%silvPerGold
   return true
 }
 function init(){
   if(!valid(G.gold))G.gold=0
   if(!valid(G.silv))G.silv=0
   // Older saves held G's separately. Each is a Gold in this build.
   const legacyGold=valid(G.gs)?G.gs:0
   if(store(balance()+legacyGold*silvPerGold))delete G.gs
   delete G.gFound
   delete G.gSites
   delete G.gTaken
 }
 const credit=n=>valid(n)&&store(balance()+n)
 const debit=n=>valid(n)&&store(balance()-n)
 function label(n){
   const gold=Math.floor(n/silvPerGold),silv=n%silvPerGold
   return [gold?gold+' Gold':'',silv||!gold?silv+' Silv':''].filter(Boolean).join(' ')
 }
 const purse=()=>label(balance())
 // The caller saves after granting the purchased item.
 function pay(cost,onPaid,back,item='Trade'){
   if(!valid(cost)||cost===0)return
   const shortage=Math.max(0,cost-balance())
   const actions=[]
   let settled=false
   if(!shortage)actions.push(['Pay '+label(cost),()=>{
     if(settled)return
     if(!debit(cost))return back()
     settled=true
     onPaid()
   }])
   actions.push(['Back',back])
   const info='<b>'+label(cost)+'</b><br>In your purse · '+purse()+'<br><small>'+exchange+'</small>'
   modal(item,info+(shortage?'<br><br>You need another '+label(shortage)+'.':''),actions)
 }
 return {init,credit,debit,balance,label,purse,pay,silvPerGold,exchange}
})()
