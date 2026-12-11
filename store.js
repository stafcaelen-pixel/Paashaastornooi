(function(){
var C=window.PHT_CONFIG||{},FB=C.firebase||{};
var demo=!FB.apiKey||/PLAK/.test(FB.apiKey);
var P={demo:demo,record:C.record||500,teams:C.teams||[],_log:[]};
window.PHT=P;
P.slug=function(n){return String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')};
var bc=null;try{bc=new BroadcastChannel('pht')}catch(e){}
function LS(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function SS(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
P.merge=function(doc){var D=C.defaults||{},d=doc||{},m={},kr={};
  Object.keys(D.m||{}).forEach(function(k){m[k]=Object.assign({},D.m[k])});Object.keys(d.m||{}).forEach(function(k){m[k]=Object.assign(m[k]||{},d.m[k])});
  Object.keys(D.krant||{}).forEach(function(k){kr[k]=D.krant[k]});Object.keys(d.krant||{}).forEach(function(k){kr[k]=d.krant[k]});
  return {teams:d.teams||D.teams||[],m:m,krant:kr}};
P.matchList=function(D){var N={};D.teams.forEach(function(t){N[t.id]=t.n});
  return Object.keys(D.m).map(function(id){var x=D.m[id];return {id:id,d:x.d,t:x.t,sp:x.sp,pl:x.pl,r:x.r,lbl:x.lbl||'',a:N[x.a]||'',b:N[x.b]||'',ia:x.a||'',ib:x.b||'',sa:x.sa==null?null:x.sa,sb:x.sb==null?null:x.sb}}).sort(function(a,b){return a.d-b.d||(a.t<b.t?-1:a.t>b.t?1:0)||(a.pl-b.pl)})};
P.poules=function(D){var g={};D.teams.forEach(function(t){if(t.v&&t.pv)(g['Voetbal poule '+t.pv]=g['Voetbal poule '+t.pv]||[]).push(t.n);if(t.b&&t.pb)(g['Volleybal poule '+t.pb]=g['Volleybal poule '+t.pb]||[]).push(t.n)});
  return Object.keys(g).sort().map(function(k){return {n:k,t:g[k]}})};
P.standings=function(poules,ml){return poules.map(function(p){var sp=/^Volley/.test(p.n)?'Volleybal':'Voetbal',R={};p.t.forEach(function(n){R[n]={n:n,g:0,w:0,gl:0,v:0,vo:0,te:0,pt:0}});
  ml.forEach(function(m){if(m.sp!==sp||!R[m.a]||!R[m.b]||m.sa==null||m.sb==null||m.sa===''||m.sb==='')return;var a=R[m.a],b=R[m.b],x=+m.sa,y=+m.sb;a.g++;b.g++;a.vo+=x;a.te+=y;b.vo+=y;b.te+=x;
    if(x>y){a.w++;a.pt+=3;b.v++}else if(x<y){b.w++;b.pt+=3;a.v++}else{a.gl++;b.gl++;a.pt++;b.pt++}});
  return {n:p.n,rows:Object.keys(R).map(function(k){return R[k]}).sort(function(a,b){return b.pt-a.pt||(b.vo-b.te)-(a.vo-a.te)||b.vo-a.vo||(a.n<b.n?-1:1)})}})};
P.penClean=function(l){var seen={};return (l||[]).slice().sort(function(a,b){return (b.g+b.p)-(a.g+a.p)||(a.t||0)-(b.t||0)}).filter(function(x){var k=String(x.n).toLowerCase().trim();if(seen[k])return false;seen[k]=1;return true}).slice(0,10)};
if(demo){
  var ss=[],ls=[];
  function nS(){var d=LS('pht_stand',{p:{}});ss.forEach(function(f){f(d,{pending:false})})}
  function nL(){var l=LS('pht_log',[]).slice(0,10).map(function(x){x.t=new Date(x.t);return x});P._log=l;ls.forEach(function(f){f(l)})}
  window.addEventListener('storage',function(e){if(e.key==='pht_stand')nS();if(e.key==='pht_log')nL()});
  P.onStand=function(cb){ss.push(cb);cb(LS('pht_stand',{p:{}}),{pending:false})};
  P.getStand=function(){return Promise.resolve(LS('pht_stand',{p:{}}))};
  P.add=function(id,n,name,undo){var d=LS('pht_stand',{p:{}});d.p[id]=(d.p[id]||0)+n;SS('pht_stand',d);
    var l=LS('pht_log',[]);l.unshift({t:Date.now(),id:id,name:name,n:n,by:'demo',undo:!!undo,undone:!!undo});SS('pht_log',l.slice(0,50));nS();nL();return Promise.resolve()};
  P.onLog=function(cb){ls.push(cb);nL()};
  P.undoLast=function(){var l=LS('pht_log',[]),e=l.filter(function(x){return !x.undone&&!x.undo})[0];if(!e)return Promise.resolve(false);e.undone=true;SS('pht_log',l);P.add(e.id,-e.n,e.name,true);return Promise.resolve(e)};
  P.reset=function(){SS('pht_stand',{p:{}});SS('pht_log',[]);nS();nL();return Promise.resolve()};
  var ds=[];function dget(){return LS('pht_data',{})}function nD(){var D=P.merge(dget());ds.forEach(function(f){f(D)})}
  window.addEventListener('storage',function(e){if(e.key==='pht_data')nD()});
  P.getData=function(){return Promise.resolve(P.merge(dget()))};P.onData=function(cb){ds.push(cb);cb(P.merge(dget()))};
  P.saveTeams=function(a){var d=dget();d.teams=a;SS('pht_data',d);nD();return Promise.resolve()};
  P.saveMatch=function(id,o){var d=dget();d.m=d.m||{};d.m[id]=Object.assign(d.m[id]||{},o);SS('pht_data',d);nD();return Promise.resolve()};
  P.saveKrant=function(k,o){var d=dget();d.krant=d.krant||{};d.krant[k]=o;SS('pht_data',d);nD();return Promise.resolve()};
  P.penTop=function(){return Promise.resolve(P.penClean(LS('pht_pen',[])))};
  P.penAdd=function(n,g,p){var l=LS('pht_pen',[]);l.push({n:n,g:g,p:p,t:Date.now()});SS('pht_pen',l.slice(-200));return Promise.resolve()};
  P.onUser=function(cb){cb({email:'demo'})};P.login=function(){return Promise.resolve()};P.logout=function(){return Promise.resolve()};
  return;
}
var fbp=null;
function fb(){if(!fbp)fbp=(async function(){
  var B='https://www.gstatic.com/firebasejs/10.12.2/';
  var m=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-firestore.js'),import(B+'firebase-auth.js')]);
  var A=m[0],F=m[1],AU=m[2],app=A.initializeApp(FB);
  var db;try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
  return {F:F,AU:AU,db:db,auth:AU.getAuth(app)}})();return fbp}
function sd(f){return f.F.doc(f.db,'pht','stand')}
P.onStand=function(cb,o){
  fb().then(function(f){f.F.onSnapshot(sd(f),{includeMetadataChanges:true},function(s){var d=s.data()||{p:{}};cb(d,{pending:s.metadata.hasPendingWrites,fromCache:s.metadata.fromCache});if(o&&o.broadcast&&bc)bc.postMessage({p:d.p||{}})},function(e){cb(null,{error:e.code||'fout'})})});
  if(bc)bc.onmessage=function(e){cb({p:e.data.p||{}},{pending:true,local:true})}};
P.getStand=function(){return fb().then(function(f){return f.F.getDoc(sd(f))}).then(function(s){return s.data()||{p:{}}})};
P.add=function(id,n,name,undo){return fb().then(function(f){var u=f.auth.currentUser,p={};p[id]=f.F.increment(n);
  var a=f.F.setDoc(sd(f),{p:p,t:f.F.serverTimestamp()},{merge:true});
  var b=f.F.addDoc(f.F.collection(f.db,'pht','stand','log'),{t:f.F.serverTimestamp(),id:id,name:name,n:n,by:u?u.email:'',undo:!!undo,undone:!!undo});
  return Promise.all([a,b])})};
P.onLog=function(cb){fb().then(function(f){var q=f.F.query(f.F.collection(f.db,'pht','stand','log'),f.F.orderBy('t','desc'),f.F.limit(10));
  f.F.onSnapshot(q,function(s){var l=s.docs.map(function(d){var x=d.data();x.ref=d.ref;x.t=x.t&&x.t.toDate?x.t.toDate():new Date();return x});P._log=l;cb(l)},function(){})})};
P.undoLast=function(){var e=P._log.filter(function(x){return !x.undone&&!x.undo})[0];if(!e)return Promise.resolve(false);
  return fb().then(function(f){return f.F.updateDoc(e.ref,{undone:true})}).then(function(){return P.add(e.id,-e.n,e.name,true)}).then(function(){return e})};
P.reset=function(){return fb().then(function(f){return Promise.all([f.F.setDoc(sd(f),{p:{},t:f.F.serverTimestamp()}),f.F.addDoc(f.F.collection(f.db,'pht','stand','log'),{t:f.F.serverTimestamp(),id:'',name:'Stand op nul gezet',n:0,by:f.auth.currentUser?f.auth.currentUser.email:'',undo:true,undone:true})])})};
function dd(f){return f.F.doc(f.db,'pht','data')}
P.getData=function(){return fb().then(function(f){return f.F.getDoc(dd(f))}).then(function(x){return P.merge(x.data())})};
P.onData=function(cb){fb().then(function(f){f.F.onSnapshot(dd(f),function(x){cb(P.merge(x.data()))},function(){})})};
P.saveTeams=function(a){return fb().then(function(f){return f.F.setDoc(dd(f),{teams:a},{merge:true})})};
P.saveMatch=function(id,o){var m={};m[id]=o;return fb().then(function(f){return f.F.setDoc(dd(f),{m:m},{merge:true})})};
P.saveKrant=function(k,o){var m={};m[k]=o;return fb().then(function(f){return f.F.setDoc(dd(f),{krant:m},{merge:true})})};
P.penTop=function(){return fb().then(function(f){return f.F.getDocs(f.F.query(f.F.collection(f.db,'penalty'),f.F.orderBy('g','desc'),f.F.limit(100)))}).then(function(sn){return P.penClean(sn.docs.map(function(d){var x=d.data();return {n:x.n,g:x.g,p:x.p,t:x.t&&x.t.toMillis?x.t.toMillis():0}}))})};
P.penAdd=function(n,g,p){return fb().then(function(f){return Promise.race([f.F.addDoc(f.F.collection(f.db,'penalty'),{n:n,g:g,p:p,t:f.F.serverTimestamp()}),new Promise(function(r){setTimeout(r,5000)})])})};
P.onUser=function(cb){fb().then(function(f){f.AU.onAuthStateChanged(f.auth,cb)})};
P.login=function(e,p){return fb().then(function(f){return f.AU.signInWithEmailAndPassword(f.auth,e,p)})};
P.logout=function(){return fb().then(function(f){return f.AU.signOut(f.auth)})};
})();
