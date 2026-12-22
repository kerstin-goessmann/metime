import config from './config.js';
const V='https://www.gstatic.com/firebasejs/13.4.0/firebase-';
const app=document.getElementById('app'),nav=document.getElementById('nav');
async function start(){
  if(!config.apiKey){app.innerHTML='<h1>Fast fertig</h1><p>Trag zuerst deine Firebase-Werte in config.js ein.</p>';return}
  const [A,U,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
  const fb=A.initializeApp(config),auth=U.getAuth(fb);
  const db=F.initializeFirestore(fb,{localCache:F.persistentLocalCache()});
  let ref,pics,stops=[],prev={},photos={},last;
  const fail=e=>alert('Synchronisierung fehlgeschlagen: '+e.code);
  const strip=o=>{const c=JSON.parse(JSON.stringify(o));Object.values(c.food).flat().forEach(m=>m.items.forEach(f=>delete f.img));return c};
  const flat=o=>{const r={prof:o.prof};for(const k of ['water','food','drinks','cnt'])for(const d in o[k])r[k+'.'+d]=o[k][d];for(const k in o.m)for(const d in o.m[k])r['m.'+k+'.'+d]=o.m[k][d];return r};
  window.persist=s=>{
    Object.values(s.food).flat().forEach(m=>m.items.forEach(f=>{
      if(f.img&&!f.pid){f.pid=Date.now()+'-'+f.nr;photos[f.pid]=f.img;F.setDoc(F.doc(pics,f.pid),{img:f.img}).catch(fail)}
    }));
    const now=flat(strip(s)),p={};
    for(const k in now)if(JSON.stringify(now[k])!==JSON.stringify(prev[k]))p[k]=now[k];
    for(const k in prev)if(!(k in now))p[k]=F.deleteField();
    prev=now;
    if(Object.keys(p).length)F.updateDoc(ref,p).catch(fail);
  };
  window.clearPhotos=()=>{Object.keys(photos).forEach(id=>F.deleteDoc(F.doc(pics,id)));photos={}};
  window.logout=()=>U.signOut(auth);
  const apply=()=>{
    const s=Object.assign(EMPTY(),JSON.parse(JSON.stringify(last)));
    s.m=Object.assign(EMPTY().m,s.m);
    prev=flat(strip(s));
    Object.values(s.food).flat().forEach(m=>m.items.forEach(f=>{if(f.pid)f.img=photos[f.pid]||''}));
    show(s);
  };
  U.onAuthStateChanged(auth,user=>{
    stops.forEach(x=>x());stops=[];photos={};prev={};last=null;
    window.ready=false;nav.innerHTML='';
    if(!user)return login();
    app.innerHTML='<p>Lädt …</p>';
    ref=F.doc(db,'users',user.uid,'app','state');
    pics=F.collection(db,'users',user.uid,'photos');
    stops=[F.onSnapshot(ref,snap=>{
      if(!snap.exists()){if(!snap.metadata.fromCache)F.setDoc(ref,EMPTY(),{merge:true}).catch(fail);return}
      if(window.ready&&snap.metadata.hasPendingWrites)return;
      last=snap.data();apply();
    },fail),F.onSnapshot(pics,q=>{
      q.forEach(d=>photos[d.id]=d.data().img);
      if(window.ready&&!q.metadata.hasPendingWrites){last=strip(S);apply()}
    },fail)];
  });
  function login(){
    app.innerHTML='<h1 class="p">Anmelden</h1><div class="c"><label>E-Mail<input id="mail" type="email" autocomplete="username"></label><label>Passwort<input id="pw" type="password" autocomplete="current-password"></label><div class="row"><button class="btn" id="in">Anmelden</button></div></div>';
    document.getElementById('in').onclick=()=>U.signInWithEmailAndPassword(auth,document.getElementById('mail').value.trim(),document.getElementById('pw').value).catch(()=>alert('Anmeldung nicht möglich. Prüfe E-Mail, Passwort und Internetverbindung.'));
  }
}
start().catch(()=>app.innerHTML='<p>Die App konnte nicht geladen werden. Prüfe die Internetverbindung und öffne sie erneut.</p>');
