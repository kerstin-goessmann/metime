import config from './config.js';
const V='https://www.gstatic.com/firebasejs/13.4.0/firebase-';
const app=document.getElementById('app'),nav=document.getElementById('nav');
async function start(){
  if(!config.apiKey){app.innerHTML='<h1>Fast fertig</h1><p>Trag zuerst deine Firebase-Werte in config.js ein.</p>';return}
  const [A,U,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
  const fb=A.initializeApp(config),auth=U.getAuth(fb);
  const db=F.initializeFirestore(fb,{localCache:F.persistentLocalCache()});
  let ref,stop;
  const fail=e=>alert('Synchronisierung fehlgeschlagen: '+e.code);
  window.write=p=>F.setDoc(ref,p,{merge:true}).catch(fail);
  window.addMeal=(d,i)=>write({food:{[d]:F.arrayUnion(i)}});
  window.delMeal=(d,i)=>write({food:{[d]:F.arrayRemove(i)}});
  window.replaceAll=o=>F.setDoc(ref,o).catch(fail);
  window.logout=()=>U.signOut(auth);
  U.onAuthStateChanged(auth,user=>{
    if(stop)stop();
    window.ready=false;nav.innerHTML='';
    if(!user)return login();
    app.innerHTML='<p>Lädt …</p>';
    ref=F.doc(db,'users',user.uid);
    stop=F.onSnapshot(ref,snap=>{
      if(!snap.exists()&&!snap.metadata.fromCache){
        let old;try{old=JSON.parse(localStorage.getItem('massband'))}catch(e){}
        if(old)write(old);
      }
      show(snap.data()||{});
    },fail);
  });
  function login(){
    app.innerHTML='<h1>Anmelden</h1><section><label>E-Mail<input id="mail" type="email" autocomplete="username"></label><label>Passwort<input id="pw" type="password" autocomplete="current-password"></label><button id="in">Anmelden</button></section>';
    document.getElementById('in').onclick=()=>U.signInWithEmailAndPassword(auth,document.getElementById('mail').value.trim(),document.getElementById('pw').value).catch(()=>alert('Anmeldung nicht möglich. Prüfe E-Mail, Passwort und Internetverbindung.'));
  }
}
start().catch(()=>app.innerHTML='<p>Die App konnte nicht geladen werden. Prüfe die Internetverbindung und öffne sie erneut.</p>');
