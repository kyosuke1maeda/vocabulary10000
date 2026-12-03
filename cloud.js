import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore,doc,collection,onSnapshot,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const config = {
  apiKey: "AIzaSyBUE2QlhxVUgD0tyuOPlcH2aT0QL9ji4do",
  authDomain: "vocabulary10000.firebaseapp.com",
  projectId: "vocabulary10000",
  storageBucket: "vocabulary10000.firebasestorage.app",
  messagingSenderId: "753838064409",
  appId: "1:753838064409:web:2a163ac425d2748f64fb88"
};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);
let uid=null,unsub=null,epoch=0;
window.cloudLoading=true;
window.loginCloud=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>$('sync').textContent='ログイン失敗：'+e.message);
window.logoutCloud=()=>signOut(auth).catch(e=>$('sync').textContent=e.message);
window.cloudSave=async(w,v)=>{if(!uid)return;const id=uid;try{await setDoc(doc(db,'users',id,'answers',w),{value:v,updated:serverTimestamp()});}catch(e){if(uid===id)$('sync').textContent='同期失敗：'+e.message}};
onAuthStateChanged(auth,user=>{unsub?.();const token=++epoch;uid=user?.uid||null;window.cloudActive=!!uid;key=uid?'vocab10000-user-'+uid:'vocab10000-guest';state={r:{},history:[]};try{state=JSON.parse(localStorage.getItem(key))||state}catch{};window.cloudLoading=!!uid;mode(currentMode);if(!uid){$('sync').textContent='ローカルモード';return} $('sync').textContent='クラウド読込中…';unsub=onSnapshot(collection(db,'users',uid,'answers'),{includeMetadataChanges:true},snap=>{if(token!==epoch)return;if(snap.metadata.fromCache&&window.cloudLoading)return;const r={};snap.forEach(d=>{if(words.includes(d.id)&&[1,2,3].includes(d.data().value))r[d.id]=d.data().value});const changed=JSON.stringify(Object.entries(r).sort())!==JSON.stringify(Object.entries(state.r).sort());state.r=r;window.cloudLoading=false;save();if(changed)mode(currentMode);$('sync').textContent=(snap.metadata.hasPendingWrites?'同期中…':snap.metadata.fromCache?'オフライン':'同期済み')+'：'+user.email},e=>{if(token===epoch){$('sync').textContent='同期エラー：'+e.message;window.cloudLoading=true}})});
