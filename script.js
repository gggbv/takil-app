import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB1PwtSusWSTpq9sxLN1KGRL7pZfVr32pg",
  authDomain: "shakil-soinya-universe.firebaseapp.com",
  projectId: "shakil-soinya-universe",
  storageBucket: "shakil-soinya-universe.firebasestorage.app",
  messagingSenderId: "909925049186",
  appId: "1:909925049186:web:30165bd43b09c6fbb0c23b",
  measurementId: "G-N1QCLHJL6V"
};

let db = null;
let auth = null;
let provider = null;
let currentUser = null;
let mySendCode = localStorage.getItem("takilMySendCode") || "";
let activeRoomId = localStorage.getItem("takilRoomId") || "";
let unsubscribeRoom = null;
let isApplyingRemote = false;

try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  provider = new GoogleAuthProvider();
} catch (err) {
  console.warn("Firebase init skipped:", err);
}

const openBtn = document.getElementById("openBtn");
const backToWelcome = document.getElementById("backToWelcome");
const welcomeScreen = document.getElementById("welcomeScreen");
const homeScreen = document.getElementById("homeScreen");

const featureScreen = document.getElementById("featureScreen");
const featureTitle = document.getElementById("featureTitle");
const featureSubtitle = document.getElementById("featureSubtitle");
const galleryBox = document.getElementById("galleryBox");
const lettersBox = document.getElementById("lettersBox");
const notesBox = document.getElementById("notesBox");
const musicBox = document.getElementById("musicBox");
const memoriesBox = document.getElementById("memoriesBox");
const gamesBox = document.getElementById("gamesBox");
const surpriseBox = document.getElementById("surpriseBox");
const chatBox = document.getElementById("chatBox");
const otherBox = document.getElementById("otherBox");
const backToHome = document.getElementById("backToHome");

const photoInput = document.getElementById("photoInput");
const photoUploadTrigger = document.getElementById("photoUploadTrigger");
const selectedPhotoPreview = document.getElementById("selectedPhotoPreview");
const photoCaption = document.getElementById("photoCaption");
const addPhotoBtn = document.getElementById("addPhotoBtn");
const galleryGrid = document.getElementById("galleryGrid");

const audioPlayer = document.getElementById("audioPlayer");
const currentSongTitle = document.getElementById("currentSongTitle");
const prevSongBtn = document.getElementById("prevSongBtn");
const nextSongBtn = document.getElementById("nextSongBtn");
const musicInput = document.getElementById("musicInput");
const playlistBox = document.getElementById("playlistBox");

const tabLoveQuiz = document.getElementById("tabLoveQuiz");
const tabWhoKnows = document.getElementById("tabWhoKnows");
const tabHeartGame = document.getElementById("tabHeartGame");
const loveQuizBox = document.getElementById("loveQuizBox");
const whoKnowsBox = document.getElementById("whoKnowsBox");
const heartGameBox = document.getElementById("heartGameBox");
const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const quizScore = document.getElementById("quizScore");
const whoQuestion = document.getElementById("whoQuestion");
const whoOptions = document.getElementById("whoOptions");
const whoResult = document.getElementById("whoResult");
const startHeartGameBtn = document.getElementById("startHeartGameBtn");
const heartScoreText = document.getElementById("heartScoreText");
const heartArena = document.getElementById("heartArena");

const giftBox = document.getElementById("giftBox");
const surpriseMessage = document.getElementById("surpriseMessage");
const menuCards = document.querySelectorAll(".menu-card");

// Auth & Pair Modal elements
const googleLoginBtn = document.getElementById("googleLoginBtn");
const pairModalBtn = document.getElementById("pairModalBtn");
const takilPairModal = document.getElementById("takilPairModal");
const closePairModalBtn = document.getElementById("closePairModalBtn");
const mySendCodeEl = document.getElementById("mySendCode");
const copySendCodeBtn = document.getElementById("copySendCodeBtn");
const receiveCodeInput = document.getElementById("receiveCodeInput");
const acceptPairBtn = document.getElementById("acceptPairBtn");
const pairLoadingBar = document.getElementById("pairLoadingBar");
const pairStatusMsg = document.getElementById("pairStatusMsg");

// Couple Chat & Call elements
const chatLockNotice = document.getElementById("chatLockNotice");
const chatUnlockedArea = document.getElementById("chatUnlockedArea");
const chatMessagesEl = document.getElementById("chatMessages");
const savedChatItemsEl = document.getElementById("savedChatItems");
const chatInput = document.getElementById("chatInput");
const chatPhotoInput = document.getElementById("chatPhotoInput");
const voiceRecordBtn = document.getElementById("voiceRecordBtn");
const sendChatBtn = document.getElementById("sendChatBtn");

const startAudioCallBtn = document.getElementById("startAudioCallBtn");
const startVideoCallBtn = document.getElementById("startVideoCallBtn");
const hangupCallBtn = document.getElementById("hangupCallBtn");
const incomingCallBanner = document.getElementById("incomingCallBanner");
const acceptCallBtn = document.getElementById("acceptCallBtn");
const declineCallBtn = document.getElementById("declineCallBtn");
const callMediaArea = document.getElementById("callMediaArea");
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");

function safeParseArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

let photos = safeParseArray("shakilSoinyaPhotos");
let letters = safeParseArray("shakilSoinyaLetters");
let memories = safeParseArray("shakilSoinyaMemories");
let sharedSongs = [];
let deletePin = localStorage.getItem("shakilSoinyaDeletePin") || "";
let playlist = [];
let currentSongIndex = 0;
let currentPlayableList = [];
let pendingMemoryPhoto = "";

let isCouplePaired = false;
let chatMessages = [];
let savedChatItems = [];
let lastSeenMessageCount = 0;
let mediaRecorder = null;
let audioChunks = [];
let ringtoneInterval = null;
let pendingCallSignal = null;
let peerConnection = null;
let localStream = null;
let unsubscribeCall = null;

function resetGalleryPickerState() {
  if (photoInput) {
    photoInput.value = "";
    try { photoInput.files = new DataTransfer().files; } catch (_) {}
  }
  if (photoCaption) photoCaption.value = "";
  if (photoUploadTrigger) photoUploadTrigger.classList.remove("hidden");
  if (addPhotoBtn) addPhotoBtn.classList.add("hidden");
  if (selectedPhotoPreview) {
    selectedPhotoPreview.textContent = "";
    selectedPhotoPreview.style.display = "none";
  }
}

/* ===========================
   PREMIUM LOVE / SPARKLE TAP EFFECT
   =========================== */
function spawnLoveBurst(clientX, clientY) {
  const glyphs = ["💗", "💖", "✨", "💘", "🌸"];
  const count = 7;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "takil-love-burst";
    el.textContent = glyphs[i % glyphs.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
    const dist = 42 + Math.random() * 48;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 24;
    const rot = (Math.random() * 60 - 30).toFixed(0) + "deg";

    el.style.left = `${clientX}px`;
    el.style.top = `${clientY}px`;
    el.style.setProperty("--dx", `${dx.toFixed(0)}px`);
    el.style.setProperty("--dy", `${dy.toFixed(0)}px`);
    el.style.setProperty("--rot", rot);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }
}

/* ===========================
   FULL-SCREEN PHOTO LIGHTBOX
   =========================== */
let lightboxIndex = -1;
let lightboxClosingFromPopstate = false;
let touchStartX = 0;

function ensureLightboxUI() {
  injectPinVaultStyles();
  if (document.getElementById("takilLightbox")) return;

  const overlay = document.createElement("div");
  overlay.id = "takilLightbox";
  overlay.className = "takil-lightbox hidden";
  overlay.innerHTML = `
    <div class="takil-lb-top">
      <span id="takilLbCounter" class="takil-lb-counter">1 / 1</span>
      <button type="button" id="takilLbClose" class="takil-lb-close" aria-label="Close">✕</button>
    </div>
    <div class="takil-lb-stage" id="takilLbStage">
      <button type="button" id="takilLbPrev" class="takil-lb-nav prev" aria-label="Previous">‹</button>
      <img id="takilLbImg" class="takil-lb-img" alt="Full view">
      <button type="button" id="takilLbNext" class="takil-lb-nav next" aria-label="Next">›</button>
    </div>
    <div id="takilLbCaption" class="takil-lb-caption"></div>
  `;

  document.body.appendChild(overlay);

  const closeBtn = document.getElementById("takilLbClose");
  const prevBtn = document.getElementById("takilLbPrev");
  const nextBtn = document.getElementById("takilLbNext");
  const stage = document.getElementById("takilLbStage");

  closeBtn.addEventListener("click", () => closeLightbox(true));
  prevBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(-1); });
  nextBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(1); });

  stage.addEventListener("click", (e) => {
    if (e.clientX && e.clientY) spawnLoveBurst(e.clientX, e.clientY);
    if (e.target === overlay || e.target === stage) closeLightbox(true);
  });

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeLightbox(true);
  });

  stage.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches[0]) {
      touchStartX = e.touches[0].clientX;
      spawnLoveBurst(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener("touchend", (e) => {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 55) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function updateLightboxContent() {
  const overlay = document.getElementById("takilLightbox");
  const imgEl = document.getElementById("takilLbImg");
  const capEl = document.getElementById("takilLbCaption");
  const countEl = document.getElementById("takilLbCounter");
  if (!overlay || !imgEl || !photos[lightboxIndex]) return;

  const item = photos[lightboxIndex];
  imgEl.src = item.src;
  if (capEl) capEl.textContent = item.caption || "আমাদের স্মৃতি ✨";
  if (countEl) countEl.textContent = `${lightboxIndex + 1} / ${photos.length}`;
}

function openLightbox(index) {
  if (!photos[index]) return;
  ensureLightboxUI();
  const wasClosed = lightboxIndex === -1;
  lightboxIndex = index;
  updateLightboxContent();

  const overlay = document.getElementById("takilLightbox");
  if (overlay) overlay.classList.remove("hidden");

  if (wasClosed) {
    try { history.pushState({ takilLightbox: true }, ""); } catch (_) {}
  }
}

function stepLightbox(delta) {
  if (photos.length === 0 || lightboxIndex === -1) return;
  lightboxIndex = (lightboxIndex + delta + photos.length) % photos.length;
  updateLightboxContent();
}

function closeLightbox(goBackHistory = false) {
  const overlay = document.getElementById("takilLightbox");
  if (overlay) overlay.classList.add("hidden");
  const wasOpen = lightboxIndex !== -1;
  lightboxIndex = -1;

  if (goBackHistory && wasOpen && !lightboxClosingFromPopstate) {
    try {
      if (history.state && history.state.takilLightbox) history.back();
    } catch (_) {}
  }
}

window.addEventListener("popstate", () => {
  if (lightboxIndex !== -1) {
    lightboxClosingFromPopstate = true;
    closeLightbox(false);
    setTimeout(() => { lightboxClosingFromPopstate = false; }, 50);
  }
});

/* ===========================
   IMAGE COMPRESS FOR CLOUD SYNC
   =========================== */
function compressImageFile(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(ev.target.result || "");
      img.src = ev.target.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

/* ===========================
   INDEXEDDB FOR PERSISTENT MUSIC
   =========================== */
function openMusicDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) { resolve(null); return; }
    const req = indexedDB.open("ShakilSoinyaMusicDB", 1);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains("songs")) {
        idb.createObjectStore("songs", { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveSongToIDB(songRecord) {
  try {
    const idb = await openMusicDB();
    if (!idb) return;
    idb.transaction("songs", "readwrite").objectStore("songs").put(songRecord);
  } catch (err) { console.warn("IDB save error:", err); }
}

async function deleteSongFromIDB(id) {
  try {
    const idb = await openMusicDB();
    if (!idb) return;
    idb.transaction("songs", "readwrite").objectStore("songs").delete(id);
  } catch (err) { console.warn("IDB delete error:", err); }
}

async function loadSavedSongsFromIDB() {
  try {
    const idb = await openMusicDB();
    if (!idb) return;
    const store = idb.transaction("songs", "readonly").objectStore("songs");
    const records = await new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    records.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    playlist = records.map((rec) => ({
      id: rec.id, name: rec.name, blob: rec.blob, url: URL.createObjectURL(rec.blob)
    }));
    renderPlaylist();
  } catch (err) { console.warn("IDB load error:", err); }
}

/* ===========================
   PREMIUM SOUND & RINGTONES
   =========================== */
function playPremiumTone(type = "notify") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = type === "ring" ? [587.33, 880, 783.99] : [659.25, 987.77];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.3);
    });
  } catch (_) {}
}

function startCallRingtone() {
  stopCallRingtone();
  playPremiumTone("ring");
  ringtoneInterval = setInterval(() => playPremiumTone("ring"), 1800);
}

function stopCallRingtone() {
  if (ringtoneInterval) {
    clearInterval(ringtoneInterval);
    ringtoneInterval = null;
  }
}

function showChatNotification(text) {
  playPremiumTone("notify");
  showVaultToast(`💬 নতুন মেসেজ: ${text || "মিডিয়া"}`);
  if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
    new Notification("TAKIL Couple Chat", { body: text || "নতুন মেসেজ এসেছে 💗" });
  }
}

/* ===========================
   GOOGLE AUTH + 2-DEVICE COUPLE ROOM
   =========================== */
function generateSendCode() {
  return `TK-${Math.floor(100000 + Math.random() * 900000)}`;
}

function saveLocalData() {
  try {
    localStorage.setItem("shakilSoinyaPhotos", JSON.stringify(photos));
    localStorage.setItem("shakilSoinyaLetters", JSON.stringify(letters));
    localStorage.setItem("shakilSoinyaMemories", JSON.stringify(memories));
    if (deletePin) localStorage.setItem("shakilSoinyaDeletePin", deletePin);
    if (mySendCode) localStorage.setItem("takilMySendCode", mySendCode);
    if (activeRoomId) localStorage.setItem("takilRoomId", activeRoomId);
  } catch (err) { console.warn("Local storage warning:", err); }
}

function updateAuthUI() {
  if (mySendCodeEl) mySendCodeEl.textContent = mySendCode || "---";
  if (googleLoginBtn) {
    googleLoginBtn.textContent = currentUser
      ? `✓ ${currentUser.displayName?.split(" ")[0] || "Account"} (Logout)`
      : "Google Login";
  }
}

function canUseCoupleChat() {
  return Boolean(currentUser && activeRoomId && isCouplePaired);
}

function listenCallSignal(roomId) {
  unsubscribeCall?.();
  if (!db || !roomId) return;
  const callDocRef = doc(db, "rooms", roomId, "webrtc", "signal");
  unsubscribeCall = onSnapshot(callDocRef, async (snap) => {
    const d = snap.data();
    if (!d || !currentUser) return;
    if (d.status === "calling" && d.offer && d.callerUid !== currentUser.uid && !peerConnection) {
      pendingCallSignal = d;
      incomingCallBanner?.classList.remove("hidden");
      startCallRingtone();
    }
    if (d.status === "ended") {
      stopCallRingtone();
      incomingCallBanner?.classList.add("hidden");
      cleanupCallMedia();
    }
    if (peerConnection && d.answer && !peerConnection.currentRemoteDescription) {
      await peerConnection.setRemoteDescription(new RTCSessionDescription(d.answer));
    }
    if (peerConnection && Array.isArray(d.candidates)) {
      for (const c of d.candidates) {
        try { await peerConnection.addIceCandidate(new RTCIceCandidate(c)); } catch (_) {}
      }
    }
  });
}

function subscribeToRoom(roomId) {
  if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
  if (!db || !roomId) return;

  unsubscribeRoom = onSnapshot(doc(db, "rooms", roomId), (snap) => {
    if (!snap.exists()) return;
    const data = snap.data() || {};
    isApplyingRemote = true;

    const members = Array.isArray(data.members) ? data.members : [];
    isCouplePaired = members.length >= 2;

    if (Array.isArray(data.photos)) {
      photos = data.photos;
      saveLocalData();
      if (galleryBox && !galleryBox.classList.contains("hidden")) renderGallery();
    }
    if (Array.isArray(data.letters)) {
      letters = data.letters;
      saveLocalData();
      if (lettersBox && !lettersBox.classList.contains("hidden")) renderLetters();
    }
    if (Array.isArray(data.memories)) {
      memories = data.memories;
      saveLocalData();
      if (memoriesBox && !memoriesBox.classList.contains("hidden")) renderMemories();
    }
    if (Array.isArray(data.sharedSongs)) {
      sharedSongs = data.sharedSongs;
      if (musicBox && !musicBox.classList.contains("hidden")) renderPlaylist();
    }
    if (typeof data.deletePin === "string" && data.deletePin.trim()) {
      deletePin = data.deletePin.trim();
      saveLocalData();
    }
    if (Array.isArray(data.savedChatItems)) {
      savedChatItems = data.savedChatItems;
    }
    if (Array.isArray(data.messages)) {
      const prevLen = lastSeenMessageCount;
      chatMessages = data.messages;
      lastSeenMessageCount = chatMessages.length;
      const lastMsg = chatMessages[chatMessages.length - 1];
      if (prevLen > 0 && chatMessages.length > prevLen && lastMsg && lastMsg.senderUid !== currentUser?.uid) {
        showChatNotification(lastMsg.text || (lastMsg.photo ? "ছবি পাঠিয়েছে" : "ভয়েস মেসেজ"));
      }
    }

    listenCallSignal(roomId);
    if (chatBox && !chatBox.classList.contains("hidden")) renderChatBox();

    isApplyingRemote = false;
  });
}

async function ensureUserSendCode(user) {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists() && snap.data().sendCode) {
    mySendCode = snap.data().sendCode;
    activeRoomId = snap.data().roomId || mySendCode;
  } else {
    mySendCode = generateSendCode();
    activeRoomId = mySendCode;
    await setDoc(userRef, {
      name: user.displayName || "TAKIL User",
      email: user.email || "",
      sendCode: mySendCode,
      roomId: activeRoomId,
      updatedAt: Date.now()
    }, { merge: true });
  }

  const roomRef = doc(db, "rooms", activeRoomId);
  const roomSnap = await getDoc(roomRef);
  if (!roomSnap.exists()) {
    await setDoc(roomRef, {
      ownerUid: user.uid,
      members: [user.uid],
      createdAt: Date.now()
    }, { merge: true });
  }

  saveLocalData();
  subscribeToRoom(activeRoomId);
  updateAuthUI();
}

async function acceptPartnerCode(rawCode) {
  if (!currentUser) throw new Error("আগে Google Login করো!");
  const code = rawCode.trim().toUpperCase();
  if (!code) throw new Error("Receive বক্সে কোড বসাও।");
  if (code === mySendCode) throw new Error("নিজের কোড না, পার্টনারের কোড বসাও।");

  const roomRef = doc(db, "rooms", code);
  const roomSnap = await getDoc(roomRef);
  if (!roomSnap.exists()) throw new Error("এই কোডটি পাওয়া যায়নি ❌");

  const roomData = roomSnap.data() || {};
  const members = Array.isArray(roomData.members) ? [...roomData.members] : [];

  if (!members.includes(currentUser.uid)) {
    if (members.length >= 2) {
      throw new Error("এই Couple Room-এ ইতিমধ্যে ২ জন কানেক্টেড আছে 🔒");
    }
    members.push(currentUser.uid);
  }

  await setDoc(roomRef, { members, pairedAt: Date.now() }, { merge: true });
  await setDoc(doc(db, "users", currentUser.uid), {
    roomId: code,
    pairedWithCode: code,
    updatedAt: Date.now()
  }, { merge: true });

  activeRoomId = code;
  saveLocalData();
  subscribeToRoom(activeRoomId);
  updateAuthUI();
}

async function syncToCloud() {
  saveLocalData();
  if (!db || !activeRoomId || isApplyingRemote) return;
  try {
    const payload = { photos, letters, memories, sharedSongs, updatedAt: Date.now() };
    if (deletePin) payload.deletePin = deletePin;
    await setDoc(doc(db, "rooms", activeRoomId), payload, { merge: true });
  } catch (err) {
    console.warn("Cloud sync error:", err);
    showVaultToast("ছবির সাইজ বেশি হওয়ায় ক্লাউড সিঙ্ক আটকেছে");
  }
}

if (googleLoginBtn && auth && provider && db) {
  googleLoginBtn.addEventListener("click", async () => {
    try {
      if (currentUser) {
        if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
        unsubscribeCall?.();
        stopCallRingtone();
        await signOut(auth);
        currentUser = null;
        isCouplePaired = false;
        mySendCode = "";
        activeRoomId = "";
        localStorage.removeItem("takilMySendCode");
        localStorage.removeItem("takilRoomId");
        updateAuthUI();
        showVaultToast("লগআউট হয়েছে");
        return;
      }
      const res = await signInWithPopup(auth, provider);
      currentUser = res.user;
      await ensureUserSendCode(currentUser);
      showVaultToast(`Send Code রেডি: ${mySendCode} ✨`);
    } catch (_) {
      showVaultToast("Google Login ব্যর্থ—Firebase Auth/Domain চেক করো");
    }
  });

  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (user) {
      await ensureUserSendCode(user);
    } else {
      isCouplePaired = false;
      updateAuthUI();
    }
  });
}

pairModalBtn?.addEventListener("click", () => {
  updateAuthUI();
  if (pairStatusMsg) pairStatusMsg.textContent = "";
  if (takilPairModal) takilPairModal.style.display = "flex";
});

closePairModalBtn?.addEventListener("click", () => {
  if (takilPairModal) takilPairModal.style.display = "none";
});

copySendCodeBtn?.addEventListener("click", async () => {
  if (!mySendCode) {
    showVaultToast("আগে Google Login করো!");
    return;
  }
  try {
    await navigator.clipboard.writeText(mySendCode);
    showVaultToast("Send Code কপি হয়েছে 📋");
  } catch (_) {
    showVaultToast(`কোড: ${mySendCode}`);
  }
});

acceptPairBtn?.addEventListener("click", async () => {
  if (!receiveCodeInput || !pairStatusMsg) return;
  pairStatusMsg.textContent = "";
  if (pairLoadingBar) pairLoadingBar.style.display = "block";
  acceptPairBtn.disabled = true;

  try {
    await acceptPartnerCode(receiveCodeInput.value);
    pairStatusMsg.textContent = "কানেক্ট হয়েছে! দুজনের ডেটা সিঙ্ক হচ্ছে 🎉";
    setTimeout(() => {
      if (takilPairModal) takilPairModal.style.display = "none";
      receiveCodeInput.value = "";
    }, 900);
  } catch (err) {
    pairStatusMsg.textContent = err?.message || "কানেক্ট করা যায়নি।";
  } finally {
    if (pairLoadingBar) pairLoadingBar.style.display = "none";
    acceptPairBtn.disabled = false;
  }
});

/* ===========================
   SHARED MUSIC UI & SYNC
   =========================== */
function ensureSharedMusicUI() {
  if (!musicBox || document.getElementById("sharedSongComposer")) return;
  const wrap = document.createElement("div");
  wrap.id = "sharedSongComposer";
  wrap.style.cssText = "margin:10px 0 12px;padding:12px;border-radius:16px;background:rgba(255,255,255,0.82);border:1.5px solid #f48fb1;text-align:left;";
  wrap.innerHTML = `
    <div style="font-size:12px;font-weight:800;color:#ad1457;margin-bottom:6px;">🌐 পার্টনারের সাথে শেয়ার্ড গান (MP3/Audio Link)</div>
    <input id="sharedSongName" type="text" placeholder="গানের নাম..." class="caption-input" style="margin:4px 0;">
    <input id="sharedSongUrl" type="url" placeholder="https://... অডিও লিংক" class="caption-input" style="margin:4px 0;">
    <button id="addSharedSongBtn" class="open-btn" type="button" style="width:100%;padding:10px 14px;font-size:14px;margin-top:6px;">শেয়ার করো 🎶</button>
  `;
  playlistBox?.parentNode?.insertBefore(wrap, playlistBox);

  document.getElementById("addSharedSongBtn")?.addEventListener("click", async () => {
    const nameEl = document.getElementById("sharedSongName");
    const urlEl = document.getElementById("sharedSongUrl");
    const name = nameEl?.value.trim() || "";
    const url = urlEl?.value.trim() || "";
    if (!url) return showVaultToast("একটা অডিও লিংক দাও!");
    if (!db || !activeRoomId) return showVaultToast("আগে Google Login ও Pair করো!");

    sharedSongs.unshift({
      id: `shared_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: name || "Shared Song 🎵",
      url,
      addedBy: currentUser?.displayName || "Partner",
      addedAt: Date.now()
    });
    if (nameEl) nameEl.value = "";
    if (urlEl) urlEl.value = "";
    await syncToCloud();
    renderPlaylist();
    showVaultToast("শেয়ার্ড গান সিঙ্ক হয়েছে 🎶");
  });
}

/* ===========================
   COUPLE CHAT + MEDIA + CALLS
   =========================== */
async function pushRoomChatPayload() {
  if (!db || !activeRoomId) return;
  await setDoc(doc(db, "rooms", activeRoomId), {
    messages: chatMessages.slice(-80),
    savedChatItems: savedChatItems.slice(-40),
    updatedAt: Date.now()
  }, { merge: true });
}

function renderChatBox() {
  const unlocked = canUseCoupleChat();
  chatLockNotice?.classList.toggle("hidden", unlocked);
  chatUnlockedArea?.classList.toggle("hidden", !unlocked);
  if (!unlocked) {
    showVaultToast("🔒 আগে Send/Receive কোড দিয়ে কানেক্ট করো!");
    return;
  }

  if (chatMessagesEl) {
    chatMessagesEl.innerHTML = chatMessages.map((m, i) => {
      const mine = currentUser && m.senderUid === currentUser.uid;
      return `
        <div class="takil-msg ${mine ? "mine" : "theirs"}">
          <div style="font-size:11px;font-weight:700;">${mine ? "তুমি" : (m.senderName || "Partner")}</div>
          ${m.text ? `<div style="font-size:13.5px;margin-top:2px;">${m.text}</div>` : ""}
          ${m.photo ? `<img src="${m.photo}" alt="Chat photo">` : ""}
          ${m.audio ? `<audio controls src="${m.audio}"></audio>` : ""}
          <div class="takil-msg-meta">
            <span>${new Date(m.time || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            <button type="button" class="takil-save-btn" onclick="saveChatItem(${i})">⭐ Save</button>
          </div>
        </div>
      `;
    }).join("");
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  if (savedChatItemsEl) {
    savedChatItemsEl.innerHTML = savedChatItems.length
      ? savedChatItems.map((s) => `<span class="takil-saved-chip">${s.label}</span>`).join("")
      : `<span style="opacity:.65;">মেসেজের ⭐ Save চাপলে এখানে থাকবে</span>`;
  }
}

window.saveChatItem = async function (index) {
  const item = chatMessages[index];
  if (!item || !canUseCoupleChat()) return;
  const label = item.photo ? "📷 Photo" : item.audio ? "🎙️ Voice" : `✉️ ${(item.text || "").slice(0, 16)}`;
  savedChatItems.unshift({ id: item.time || Date.now(), label, text: item.text || "", photo: item.photo || "" });
  await pushRoomChatPayload();
  renderChatBox();
  showVaultToast("Saved-এ যোগ হয়েছে ⭐");
};

sendChatBtn?.addEventListener("click", async () => {
  if (!canUseCoupleChat()) return showVaultToast("❌ কানেক্ট না হলে চ্যাট করা যাবে না!");
  const text = chatInput?.value.trim();
  if (!text) return;
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
  chatMessages.push({ senderUid: currentUser.uid, senderName: currentUser.displayName || "Partner", text, time: Date.now() });
  lastSeenMessageCount = chatMessages.length;
  chatInput.value = "";
  await pushRoomChatPayload();
  renderChatBox();
});

chatPhotoInput?.addEventListener("change", async () => {
  if (!canUseCoupleChat()) return showVaultToast("❌ কানেক্ট না হলে ছবি পাঠানো যাবে না!");
  const file = chatPhotoInput.files?.[0];
  if (!file) return;
  const photo = await compressImageFile(file, 760, 0.68);
  chatMessages.push({ senderUid: currentUser.uid, senderName: currentUser.displayName || "Partner", photo, time: Date.now() });
  lastSeenMessageCount = chatMessages.length;
  chatPhotoInput.value = "";
  await pushRoomChatPayload();
  renderChatBox();
});

voiceRecordBtn?.addEventListener("click", async () => {
  if (!canUseCoupleChat()) return showVaultToast("❌ কানেক্ট না হলে ভয়েস মেসেজ যাবে না!");
  if (!mediaRecorder || mediaRecorder.state === "inactive") {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => audioChunks.push(e.data);
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunks, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onload = async () => {
          chatMessages.push({ senderUid: currentUser.uid, senderName: currentUser.displayName || "Partner", audio: reader.result, time: Date.now() });
          lastSeenMessageCount = chatMessages.length;
          await pushRoomChatPayload();
          renderChatBox();
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.start();
      voiceRecordBtn.classList.add("recording");
      showVaultToast("🎙️ রেকর্ড হচ্ছে... আবার চাপলে পাঠাবে");
    } catch (_) {
      showVaultToast("মাইক্রোফোন পারমিশন দাও");
    }
  } else {
    mediaRecorder.stop();
    voiceRecordBtn.classList.remove("recording");
  }
});

function cleanupCallMedia() {
  peerConnection?.close();
  localStream?.getTracks().forEach((t) => t.stop());
  peerConnection = null;
  localStream = null;
  callMediaArea?.classList.add("hidden");
  hangupCallBtn?.classList.add("hidden");
}

async function setupPeer(withVideo) {
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo });
  if (localVideo) localVideo.srcObject = localStream;
  callMediaArea?.classList.remove("hidden");
  hangupCallBtn?.classList.remove("hidden");
  peerConnection = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  localStream.getTracks().forEach((track) => peerConnection.addTrack(track, localStream));
  peerConnection.ontrack = (ev) => { if (remoteVideo && ev.streams[0]) remoteVideo.srcObject = ev.streams[0]; };
}

startAudioCallBtn?.addEventListener("click", async () => {
  if (!canUseCoupleChat()) return showVaultToast("❌ লক! আগে কোড দিয়ে কানেক্ট করো।");
  await setupPeer(false);
  const callDocRef = doc(db, "rooms", activeRoomId, "webrtc", "signal");
  const candidates = [];
  peerConnection.onicecandidate = async (ev) => {
    if (ev.candidate) { candidates.push(ev.candidate.toJSON()); await setDoc(callDocRef, { candidates }, { merge: true }); }
  };
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  await setDoc(callDocRef, { offer, withVideo: false, callerUid: currentUser.uid, status: "calling", answer: null }, { merge: true });
});

startVideoCallBtn?.addEventListener("click", async () => {
  if (!canUseCoupleChat()) return showVaultToast("❌ লক! আগে কোড দিয়ে কানেক্ট করো।");
  await setupPeer(true);
  const callDocRef = doc(db, "rooms", activeRoomId, "webrtc", "signal");
  const candidates = [];
  peerConnection.onicecandidate = async (ev) => {
    if (ev.candidate) { candidates.push(ev.candidate.toJSON()); await setDoc(callDocRef, { candidates }, { merge: true }); }
  };
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  await setDoc(callDocRef, { offer, withVideo: true, callerUid: currentUser.uid, status: "calling", answer: null }, { merge: true });
});

acceptCallBtn?.addEventListener("click", async () => {
  if (!pendingCallSignal || !activeRoomId) return;
  stopCallRingtone();
  incomingCallBanner?.classList.add("hidden");
  await setupPeer(Boolean(pendingCallSignal.withVideo));
  const callDocRef = doc(db, "rooms", activeRoomId, "webrtc", "signal");
  await peerConnection.setRemoteDescription(new RTCSessionDescription(pendingCallSignal.offer));
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  await setDoc(callDocRef, { answer, status: "connected" }, { merge: true });
  pendingCallSignal = null;
});

declineCallBtn?.addEventListener("click", async () => {
  stopCallRingtone();
  incomingCallBanner?.classList.add("hidden");
  pendingCallSignal = null;
  if (db && activeRoomId) {
    await setDoc(doc(db, "rooms", activeRoomId, "webrtc", "signal"), { status: "ended" }, { merge: true });
  }
});

hangupCallBtn?.addEventListener("click", async () => {
  stopCallRingtone();
  cleanupCallMedia();
  if (db && activeRoomId) {
    await setDoc(doc(db, "rooms", activeRoomId, "webrtc", "signal"), { status: "ended" }, { merge: true });
  }
});

/* ===========================
   PREMIUM VAULT, LIGHTBOX & CARDS UI
   =========================== */
function injectPinVaultStyles() {
  if (document.getElementById("pinVaultStyle")) return;
  const style = document.createElement("style");
  style.id = "pinVaultStyle";
  style.textContent = `
    .takil-lightbox { position: fixed; inset: 0; z-index: 100000; background: rgba(6, 7, 13, 0.96); backdrop-filter: blur(14px); display: flex; flex-direction: column; justify-content: space-between; padding: 14px 16px 22px; }
    .takil-lightbox.hidden { display: none; }
    .takil-lb-top { display: flex; align-items: center; justify-content: space-between; color: #fff; }
    .takil-lb-counter { font-size: 13px; font-weight: 700; padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,0.12); }
    .takil-lb-close { width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.22); background: rgba(255,255,255,0.12); color: #fff; font-size: 18px; cursor: pointer; }
    .takil-lb-stage { position: relative; flex: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; margin: 10px 0; }
    .takil-lb-img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 14px; box-shadow: 0 20px 60px rgba(0,0,0,0.65); }
    .takil-lb-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.22); background: rgba(0,0,0,0.45); color: #fff; font-size: 24px; cursor: pointer; }
    .takil-lb-nav.prev { left: 6px; }
    .takil-lb-nav.next { right: 6px; }
    .takil-lb-caption { text-align: center; color: #ffe4ee; font-size: 14px; font-weight: 600; padding: 8px 12px; border-radius: 14px; background: rgba(255,255,255,0.08); }
    .vault-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; margin-bottom: 12px; border-radius: 16px; background: linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.12)); backdrop-filter: blur(14px); border: 1px solid rgba(233,30,99,0.25); box-shadow: 0 10px 26px rgba(194,24,91,0.12); }
    .vault-status { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: #7a1246; }
    .vault-pill-btn { padding: 7px 12px; border-radius: 999px; border: 1px solid rgba(255, 130, 175, 0.55); background: linear-gradient(135deg, #ff4d8d, #ff758f); color: #fff; font-size: 12px; font-weight: 700; cursor: pointer; }
    .pin-backdrop { position: fixed; inset: 0; z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 18px; background: rgba(10, 8, 18, 0.72); backdrop-filter: blur(14px); }
    .pin-card { width: 100%; max-width: 360px; border-radius: 26px; padding: 22px 20px; background: linear-gradient(160deg, rgba(34, 24, 52, 0.96), rgba(18, 15, 30, 0.98)); border: 1px solid rgba(255, 255, 255, 0.16); color: #fff; text-align: center; }
    .pin-card.shake { animation: pinShake 0.32s ease; }
    @keyframes pinShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
    .pin-badge { display: inline-flex; padding: 5px 12px; border-radius: 999px; font-size: 11px; background: rgba(255, 77, 141, 0.18); color: #ff9ec2; margin-bottom: 10px; }
    .pin-title { font-size: 19px; font-weight: 700; margin: 0 0 4px; }
    .pin-sub { font-size: 12.5px; color: rgba(255,255,255,0.72); margin: 0 0 16px; }
    .pin-dots { display: flex; justify-content: center; gap: 12px; margin-bottom: 12px; }
    .pin-dot { width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.35); }
    .pin-dot.filled { background: linear-gradient(135deg, #ff4d8d, #ffb3c6); border-color: #ff85b3; }
    .pin-msg { min-height: 18px; font-size: 12px; color: #ff8fa3; margin-bottom: 12px; }
    .pin-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 12px; }
    .pin-key { height: 52px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.06); color: #fff; font-size: 18px; font-weight: 600; cursor: pointer; }
    .pin-cancel { width: 100%; padding: 10px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.14); background: transparent; color: rgba(255,255,255,0.78); cursor: pointer; }
    .upload-toast { position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 99998; padding: 10px 18px; border-radius: 999px; background: rgba(24, 20, 38, 0.94); border: 1px solid rgba(255, 130, 175, 0.45); color: #fff; font-size: 13px; }
    .letters-composer, .memory-composer { display: flex; flex-direction: column; gap: 12px; margin-top: 10px; padding: 16px; border-radius: 22px; background: linear-gradient(155deg, rgba(255, 255, 255, 0.88), rgba(255, 240, 246, 0.78)); border: 1px solid rgba(255, 110, 160, 0.32); }
    .memory-row-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    @media (max-width: 520px) { .memory-row-2col { grid-template-columns: 1fr; } }
    .premium-field-label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; font-weight: 700; color: #880e4f; text-align: left; }
    .premium-date-input, .letters-composer input, .letters-composer textarea, .memory-composer input[type="text"] { width: 100%; padding: 12px 14px; border-radius: 14px; border: 1.5px solid rgba(233, 30, 99, 0.22); background: #fff; color: #22162b; font-size: 15px; }
    .memory-dropzone { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 16px 14px; border-radius: 18px; border: 2px dashed rgba(236, 64, 122, 0.45); background: rgba(255,255,255,0.72); cursor: pointer; }
    .memory-dropzone input[type="file"] { display: none; }
    .memory-preview-img { width: 100%; max-height: 170px; object-fit: cover; border-radius: 14px; }
    .letters-list-wrap, .memories-grid-wrap { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; margin-top: 16px; align-items: start; }
    .premium-item-card { background: #fff; border-radius: 20px; padding: 14px; border: 1px solid rgba(236, 64, 122, 0.18); display: flex; flex-direction: column; gap: 8px; text-align: left; }
    .premium-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .premium-date-chip { padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; color: #ad1457; background: #fce4ec; }
    .premium-card-img { width: 100%; height: 155px; object-fit: cover; border-radius: 14px; cursor: pointer; }
    .premium-card-title { margin: 0; font-size: 15px; font-weight: 700; color: #2b1829; }
    .premium-card-text { margin: 0; font-size: 13.5px; line-height: 1.5; color: #554252; white-space: pre-wrap; }
    .premium-card-actions { display: flex; justify-content: flex-end; margin-top: 4px; }
  `;
  document.head.appendChild(style);
}

function showVaultToast(text) {
  if (typeof window.takilToast === "function") {
    window.takilToast(text);
    return;
  }
  injectPinVaultStyles();
  document.querySelector(".upload-toast")?.remove();
  const el = document.createElement("div");
  el.className = "upload-toast";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function openPinModal({ badge = "PRIVATE VAULT", title, subtitle, maxLen = 4, onSubmit }) {
  injectPinVaultStyles();
  return new Promise((resolve) => {
    let value = "";
    const backdrop = document.createElement("div");
    backdrop.className = "pin-backdrop";
    backdrop.innerHTML = `
      <div class="pin-card" role="dialog" aria-modal="true">
        <div class="pin-badge">🔐 ${badge}</div>
        <h3 class="pin-title">${title}</h3>
        <p class="pin-sub">${subtitle}</p>
        <div class="pin-dots" id="pinDots"></div>
        <div class="pin-msg" id="pinMsg"></div>
        <div class="pin-pad" id="pinPad"></div>
        <button type="button" class="pin-cancel" id="pinCancel">বাতিল করো</button>
      </div>
    `;
    const card = backdrop.querySelector(".pin-card");
    const dotsWrap = backdrop.querySelector("#pinDots");
    const msgEl = backdrop.querySelector("#pinMsg");
    const padWrap = backdrop.querySelector("#pinPad");
    const cancelBtn = backdrop.querySelector("#pinCancel");

    const renderDots = () => {
      dotsWrap.innerHTML = "";
      for (let i = 0; i < maxLen; i++) {
        const dot = document.createElement("span");
        dot.className = `pin-dot ${i < value.length ? "filled" : ""}`;
        dotsWrap.appendChild(dot);
      }
    };
    const close = (result) => { backdrop.remove(); resolve(result); };
    const submitValue = async () => {
      const res = await onSubmit(value, {
        setError(errText) {
          msgEl.textContent = errText;
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
          value = "";
          renderDots();
        },
        setSubtitle(newSub) {
          backdrop.querySelector(".pin-sub").textContent = newSub;
          msgEl.textContent = "";
          value = "";
          renderDots();
        }
      });
      if (res && res.done) close(res.value ?? true);
    };
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "⌫"].forEach((k) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pin-key";
      btn.textContent = k;
      btn.addEventListener("click", () => {
        if (k === "Clear") { value = ""; msgEl.textContent = ""; renderDots(); return; }
        if (k === "⌫") { value = value.slice(0, -1); msgEl.textContent = ""; renderDots(); return; }
        if (value.length < maxLen) {
          value += k;
          msgEl.textContent = "";
          renderDots();
          if (value.length === maxLen) submitValue();
        }
      });
      padWrap.appendChild(btn);
    });
    cancelBtn.addEventListener("click", () => close(false));
    renderDots();
    document.body.appendChild(backdrop);
  });
}

async function setNewDeletePin() {
  let firstPin = "";
  let step = 1;
  return await openPinModal({
    badge: "PIN SETUP",
    title: "নতুন PIN সেট করো",
    subtitle: "৪ ডিজিটের একটি গোপন PIN চাপো",
    maxLen: 4,
    onSubmit(pin, ui) {
      if (step === 1) { firstPin = pin; step = 2; ui.setSubtitle("নিশ্চিত করতে একই PIN আবার চাপো"); return { done: false }; }
      if (pin !== firstPin) { step = 1; firstPin = ""; ui.setError("দুইবার PIN মেলেনি! আবার সেট করো"); return { done: false }; }
      deletePin = pin;
      syncToCloud();
      renderGallery();
      showVaultToast("প্রিমিয়াম ডিলিট PIN সেট হয়েছে ✨");
      return { done: true, value: true };
    }
  });
}

async function verifyDeletePin(itemLabel = "এই আইটেম") {
  if (!deletePin) {
    const created = await setNewDeletePin();
    if (!created) return false;
  }
  return await openPinModal({
    badge: "DELETE LOCK",
    title: `${itemLabel} ডিলিট করবে?`,
    subtitle: "নিরাপত্তার জন্য তোমার ৪-ডিজিট PIN দাও",
    maxLen: 4,
    onSubmit(pin, ui) {
      if (pin !== deletePin) { ui.setError("ভুল PIN! ডিলিট করা যাবে না ❌"); return { done: false }; }
      return { done: true, value: true };
    }
  });
}

async function changeDeletePinFlow() {
  if (!deletePin) { await setNewDeletePin(); return; }
  const verified = await openPinModal({
    badge: "SECURITY CHECK",
    title: "পুরনো PIN যাচাই করো",
    subtitle: "নতুন PIN সেট করতে বর্তমান PIN দাও",
    maxLen: 4,
    onSubmit(pin, ui) {
      if (pin !== deletePin) { ui.setError("পুরনো PIN মেলেনি ❌"); return { done: false }; }
      return { done: true, value: true };
    }
  });
  if (verified) await setNewDeletePin();
}

function ensurePinControls() {
  if (!galleryBox) return;
  let bar = document.getElementById("pinControlBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "pinControlBar";
    bar.className = "vault-bar";
    galleryBox.prepend(bar);
  }
  bar.innerHTML = `
    <div class="vault-status"><span>${deletePin ? "🔒 Vault Active (4-Digit PIN)" : "🔓 PIN Not Set"}</span></div>
    <button type="button" id="changePinBtn" class="vault-pill-btn">${deletePin ? "PIN বদলাও" : "PIN সেট করো"}</button>
  `;
  const btn = document.getElementById("changePinBtn");
  if (btn) btn.onclick = changeDeletePinFlow;
}

function ensureLettersUI() {
  injectPinVaultStyles();
  if (!lettersBox) return;
  const addBtn = document.getElementById("addLetterBtn");
  if (addBtn && !addBtn.dataset.bound) {
    addBtn.dataset.bound = "1";
    addBtn.addEventListener("click", () => {
      const tInput = document.getElementById("letterTitle");
      const bInput = document.getElementById("letterBody");
      const title = tInput ? tInput.value.trim() : "";
      const body = bInput ? bInput.value.trim() : "";
      if (!title && !body) { showVaultToast("শিরোনাম বা চিঠি—কিছু একটা লেখো 💌"); return; }
      letters.unshift({ title: title || "প্রিয় চিঠি ❤️", body: body || "তোমার জন্য ভালোবাসা।" });
      if (tInput) tInput.value = "";
      if (bInput) bInput.value = "";
      syncToCloud();
      renderLetters();
      showVaultToast("চিঠি সেভ ও সিঙ্ক হয়েছে 💌");
    });
  }
}

function ensureMemoriesUI() {
  injectPinVaultStyles();
  if (!memoriesBox) return;
  if (!document.getElementById("premiumMemoryComposer")) {
    const todayStr = new Date().toISOString().slice(0, 10);
    memoriesBox.innerHTML = `
      <div id="premiumMemoryComposer" class="memory-composer">
        <div class="memory-row-2col">
          <label class="premium-field-label">📅 স্মৃতির তারিখ (ক্যালেন্ডার)<input type="date" id="memoryDate" class="premium-date-input" value="${todayStr}"></label>
          <label class="premium-field-label">✨ ছোট শিরোনাম / ক্যাপশন<input type="text" id="memoryCaption" placeholder="যেমন: রিকশায় প্রথম সন্ধ্যা..."></label>
        </div>
        <label class="memory-dropzone">
          <input type="file" id="memoryPhotoInput" accept="image/*">
          <div id="memoryPreviewWrap" style="width:100%;">
            <div style="font-size:28px;">🖼️</div>
            <div style="font-size:13.5px;font-weight:700;color:#ad1457;">প্রিমিয়াম ছবি আপলোড করো</div>
          </div>
        </label>
        <button id="addMemoryBtn" class="open-btn" type="button">স্মৃতি সেভ করো ❤️</button>
      </div>
      <div id="memoriesList" class="memories-grid-wrap"></div>
    `;
  }
  const fileInput = document.getElementById("memoryPhotoInput");
  const previewWrap = document.getElementById("memoryPreviewWrap");
  const addBtn = document.getElementById("addMemoryBtn");
  if (fileInput && !fileInput.dataset.bound) {
    fileInput.dataset.bound = "1";
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      pendingMemoryPhoto = await compressImageFile(file, 900, 0.72);
      if (previewWrap) previewWrap.innerHTML = `<img src="${pendingMemoryPhoto}" alt="Preview" class="memory-preview-img">`;
    });
  }
  if (addBtn && !addBtn.dataset.bound) {
    addBtn.dataset.bound = "1";
    addBtn.addEventListener("click", () => {
      const dateEl = document.getElementById("memoryDate");
      const capEl = document.getElementById("memoryCaption");
      const date = dateEl ? dateEl.value : "";
      const caption = capEl ? capEl.value.trim() : "";
      if (!caption && !pendingMemoryPhoto) return;
      memories.unshift({ date, caption: caption || "আমাদের সুন্দর স্মৃতি ❤️", photo: pendingMemoryPhoto || "" });
      pendingMemoryPhoto = "";
      if (fileInput) fileInput.value = "";
      if (capEl) capEl.value = "";
      if (previewWrap) previewWrap.innerHTML = `<div style="font-size:28px;">🖼️</div><div style="font-size:13.5px;font-weight:700;color:#ad1457;">প্রিমিয়াম ছবি আপলোড করো</div>`;
      syncToCloud();
      renderMemories();
      showVaultToast("স্মৃতি সিঙ্ক হয়েছে ✨");
    });
  }
}

if (openBtn && welcomeScreen && homeScreen) {
  openBtn.addEventListener("click", () => { welcomeScreen.classList.add("hidden"); homeScreen.classList.remove("hidden"); });
}
if (backToWelcome && welcomeScreen && homeScreen) {
  backToWelcome.addEventListener("click", () => { homeScreen.classList.add("hidden"); welcomeScreen.classList.remove("hidden"); });
}

let heartTimer = null, heartSpawnTimer = null, heartScore = 0;
function stopHeartGame() { clearInterval(heartTimer); clearInterval(heartSpawnTimer); heartTimer = null; heartSpawnTimer = null; }

function hideAllBoxes() {
  [galleryBox, lettersBox, notesBox, musicBox, memoriesBox, gamesBox, surpriseBox, chatBox, otherBox].forEach(b => b && b.classList.add("hidden"));
  stopHeartGame();
}

function closeAllGalleryMenus() {
  document.querySelectorAll(".gallery-menu-popover").forEach((el) => el.classList.add("hidden"));
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".gallery-thumb-wrap")) {
    closeAllGalleryMenus();
  }
});

window.downloadGalleryPhoto = function (index) {
  const item = photos[index];
  if (!item || !item.src) return;
  const a = document.createElement("a");
  a.href = item.src;
  const safeName = (item.caption || `soniya-photo-${index + 1}`)
    .replace(/[^\w\u0980-\u09FF-]+/g, "_")
    .slice(0, 30);
  a.download = `${safeName || "photo"}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showVaultToast("ছবি ডাউনলোড শুরু হয়েছে 📥");
};

function renderGallery() {
  ensurePinControls();
  ensureLightboxUI();
  if (!galleryGrid) return;
  const latestSaved = safeParseArray("shakilSoinyaPhotos");
  if (photos.length === 0 && latestSaved.length > 0) photos = latestSaved;
  galleryGrid.innerHTML = "";

  photos.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "gallery-item";
    div.innerHTML = `
      <div class="gallery-thumb-wrap">
        <img src="${item.src}" alt="Memory">
        <button type="button" class="gallery-more-btn" aria-label="More options">⋮</button>
        <div class="gallery-menu-popover hidden">
          <button type="button" class="gallery-menu-item dl-btn">⬇️ ডাউনলোড</button>
          <button type="button" class="gallery-menu-item danger del-btn">🗑️ ডিলিট 🔒</button>
        </div>
      </div>
      <p class="gallery-caption-text">${item.caption || "আমাদের স্মৃতি ✨"}</p>
    `;

    const wrapEl = div.querySelector(".gallery-thumb-wrap");
    const imgEl = div.querySelector("img");
    const moreBtn = div.querySelector(".gallery-more-btn");
    const popover = div.querySelector(".gallery-menu-popover");
    const dlBtn = div.querySelector(".dl-btn");
    const delBtn = div.querySelector(".del-btn");

    imgEl?.addEventListener("click", (e) => {
      spawnLoveBurst(e.clientX, e.clientY);
      closeAllGalleryMenus();
      setTimeout(() => openLightbox(index), 180);
    });

    moreBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = popover.classList.contains("hidden");
      closeAllGalleryMenus();
      if (willOpen) popover.classList.remove("hidden");
    });

    dlBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      closeAllGalleryMenus();
      window.downloadGalleryPhoto(index);
    });

    delBtn?.addEventListener("click", async (e) => {
      e.stopPropagation();
      closeAllGalleryMenus();
      await window.deletePhoto(index);
    });

    wrapEl?.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".gallery-menu-popover")) return;
      spawnLoveBurst(e.clientX, e.clientY);
    }, { passive: true });

    galleryGrid.appendChild(div);
  });
}

window.deletePhoto = async function (index) {
  const target = photos[index];
  if (!target) return;
  const ok = await verifyDeletePin("এই ছবিটা");
  if (!ok) {
    showVaultToast("PIN ছাড়া ছবি ডিলিট করা যাবে না 🔒");
    return;
  }
  photos.splice(index, 1);
  await syncToCloud();
  renderGallery();
  showVaultToast("PIN যাচাইয়ের পর ছবি ডিলিট হয়েছে ✨");
};

function renderLetters() {
  ensureLettersUI();
  const listEl = document.getElementById("lettersList");
  if (!listEl) return;
  listEl.classList.add("letters-list-wrap");
  const latestSaved = safeParseArray("shakilSoinyaLetters");
  if (letters.length === 0 && latestSaved.length > 0) letters = latestSaved;
  listEl.innerHTML = "";
  if (letters.length === 0) {
    listEl.innerHTML = `<p style="text-align:center;font-size:13px;grid-column:1/-1;">এখনো কোনো চিঠি নেই।</p>`;
    return;
  }
  letters.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "premium-item-card";
    div.innerHTML = `
      <div class="premium-card-top">
        <h4 class="premium-card-title">💌 ${item.title}</h4>
        <span class="premium-date-chip">ট্যাপ করে পড়ো</span>
      </div>
      <div class="letter-content hidden premium-card-text" id="letterText-${index}">${item.body}</div>
      <div class="premium-card-actions"><button type="button" class="delete-small" onclick="deleteLetter(event, ${index})">মুছো 🔒</button></div>
    `;
    div.addEventListener("click", () => {
      const textEl = document.getElementById(`letterText-${index}`);
      if (textEl) textEl.classList.toggle("hidden");
    });
    listEl.appendChild(div);
  });
}

window.deleteLetter = async function (e, index) {
  e.stopPropagation();
  const ok = await verifyDeletePin("এই চিঠিটা");
  if (!ok) return;
  letters.splice(index, 1);
  await syncToCloud();
  renderLetters();
  showVaultToast("চিঠি ডিলিট হয়েছে");
};

function renderPlaylist() {
  ensureSharedMusicUI();
  if (!playlistBox) return;
  currentPlayableList = [
    ...sharedSongs.map((s) => ({ ...s, isShared: true })),
    ...playlist.map((s) => ({ ...s, isShared: false }))
  ];
  playlistBox.innerHTML = "";
  if (currentPlayableList.length === 0) {
    playlistBox.innerHTML = `<p style="text-align:center;font-size:13px;">প্লেলিস্ট খালি।</p>`;
    return;
  }
  currentPlayableList.forEach((song, idx) => {
    const div = document.createElement("div");
    div.className = "letter-card";
    const tag = song.isShared ? "🌐 Shared" : "📱 Local";
    div.innerHTML = `<h4>${idx === currentSongIndex ? "▶ " : "🎵 "}${song.name} <small style="opacity:.7;">(${tag})</small></h4><button type="button" class="delete-small" onclick="deleteSong(event, ${idx})">মুছো 🔒</button>`;
    div.addEventListener("click", () => loadAndPlaySong(idx));
    playlistBox.appendChild(div);
  });
}

window.deleteSong = async function (e, index) {
  e.stopPropagation();
  const ok = await verifyDeletePin("এই গানটা");
  if (!ok) return;
  const target = currentPlayableList[index];
  if (!target) return;
  if (target.isShared) {
    sharedSongs = sharedSongs.filter((s) => s.id !== target.id);
    await syncToCloud();
  } else {
    if (target.id) await deleteSongFromIDB(target.id);
    playlist = playlist.filter((s) => s.id !== target.id);
  }
  renderPlaylist();
};

function loadAndPlaySong(idx) {
  if (!currentPlayableList[idx] || !audioPlayer) return;
  currentSongIndex = idx;
  const song = currentPlayableList[idx];
  audioPlayer.src = song.url;
  if (currentSongTitle) currentSongTitle.innerText = `বাজছে: ${song.name}`;
  audioPlayer.play().catch(() => {});
  renderPlaylist();
}

function renderMemories() {
  ensureMemoriesUI();
  const listEl = document.getElementById("memoriesList");
  if (!listEl) return;
  listEl.classList.add("memories-grid-wrap");
  const latestSaved = safeParseArray("shakilSoinyaMemories");
  if (memories.length === 0 && latestSaved.length > 0) memories = latestSaved;
  listEl.innerHTML = "";
  if (memories.length === 0) { listEl.innerHTML = `<p style="text-align:center;font-size:13px;grid-column:1/-1;">এখনো কোনো স্মৃতি নেই।</p>`; return; }
  memories.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "premium-item-card";
    div.innerHTML = `
      <div class="premium-card-top">
        <span class="premium-date-chip">📅 ${item.date || "বিশেষ দিন"}</span>
        <button type="button" class="delete-small" onclick="deleteMemory(${index})">মুছো 🔒</button>
      </div>
      ${item.photo ? `<img src="${item.photo}" alt="Memory" class="premium-card-img">` : ""}
      <p class="premium-card-text">${item.caption}</p>
    `;
    listEl.appendChild(div);
  });
}

window.deleteMemory = async function (index) {
  const ok = await verifyDeletePin("এই স্মৃতিটা");
  if (!ok) return;
  memories.splice(index, 1);
  await syncToCloud();
  renderMemories();
};

/* ===========================
   1,000+ LOVE & WHO KNOWS QUIZ
   =========================== */
const baseLoveQuizData = [
  { q: "আমাদের অ্যাপের নাম কী?", opts: ["TAKIL 🌸", "Moon World", "Star Box"], ans: 0 },
  { q: "শাকিলের সবচেয়ে প্রিয় মানুষ কে?", opts: ["Soniya ❤️", "কেউ না", "অজানা"], ans: 0 },
  { q: "আমাদের প্রথম দেখা কোথায় হয়েছিল?", opts: ["পার্ক/রাস্তায়", "ক্যাফেতে", "হঠাৎ এক মোড়ে"], ans: 0 },
  { q: "একসাথে প্রথম কী খেয়েছিলাম?", opts: ["ফুচকা/চটপটি", "আইসক্রিম", "চা/কফি"], ans: 0 },
  { q: "কে কার হাতে বেশি খাইয়ে দিতে ভালোবাসে?", opts: ["দুজনেই সমান", "শাকিল", "সোনিয়া"], ans: 0 }
];
const quizPlaces = ["ঝাল মুড়ির দোকান", "নদীর পাড়", "ছাদের বারান্দা", "রিকশার হুড তুলে", "কফিশপ", "বৃষ্টিভেজা গলি", "গার্মেন্টসের ছুটির পর"];
const quizFoods = ["ফুচকা", "চকলেট আইসক্রিম", "গরম চা", "বিরিয়ানি", "বাদাম ভাজা", "মোগলাই", "কফি"];
const quizMoments = ["হাতে খাইয়ে দেওয়া", "চোখে চোখ রাখা", "এক ছাতার নিচে হাঁটা", "ভয়েস নোট শোনা", "ভিডিও কলে চুপচাপ থাকা"];

const loveQuizData = (() => {
  const bank = [...baseLoveQuizData];
  let i = 0;
  while (bank.length < 1000) {
    const place = quizPlaces[i % quizPlaces.length];
    const food = quizFoods[(i * 3) % quizFoods.length];
    const moment = quizMoments[(i * 5) % quizMoments.length];
    const mode = i % 3;
    if (mode === 0) {
      bank.push({ q: `#${bank.length + 1} "${place}"-এ গেলে সবচেয়ে ভালো কী লাগবে?`, opts: [moment, "ফোন বন্ধ রাখা", "রাগ করে থাকা"], ans: 0 });
    } else if (mode === 1) {
      bank.push({ q: `#${bank.length + 1} কে কার জন্য আগে "${food}" আনবে?`, opts: ["দুজনেই একসাথে", "শাকিল", "সোনিয়া"], ans: 0 });
    } else {
      bank.push({ q: `#${bank.length + 1} "${moment}" মুহূর্তটা কেমন?`, opts: ["সবচেয়ে সুন্দর স্মৃতি", "সাধারণ দিন", "ভুলে যাওয়ার মতো"], ans: 0 });
    }
    i++;
  }
  return bank;
})();

let quizIndex = 0, quizPoints = 0, whoIndex = 0;
function renderLoveQuiz() {
  if (!quizQuestion || !quizOptions) return;
  const item = loveQuizData[quizIndex % loveQuizData.length];
  quizQuestion.innerText = `${quizIndex + 1}. ${item.q}`;
  quizOptions.innerHTML = "";
  item.opts.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "menu-card"; btn.innerText = opt;
    btn.addEventListener("click", () => {
      if (i === item.ans) { quizPoints++; showVaultToast("দারুণ! সঠিক উত্তর ❤️"); }
      else { showVaultToast("পরের প্রশ্নে চলো 😊"); }
      quizIndex++;
      renderLoveQuiz();
    });
    quizOptions.appendChild(btn);
  });
  if (quizScore) quizScore.innerText = `স্কোর: ${quizPoints} / ${quizIndex} • মোট পুল: ${loveQuizData.length}টি`;
}

function renderWhoKnowsQuiz() {
  if (!whoQuestion || !whoOptions) return;
  const item = loveQuizData[(whoIndex * 7 + 2) % loveQuizData.length];
  whoQuestion.innerText = `Who Knows Who? — ${item.q}`;
  whoOptions.innerHTML = "";
  ["শাকিল বেশি জানে", "সোনিয়া বেশি জানে", "দুজনেই সমান জানে"].forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "menu-card"; btn.innerText = opt;
    btn.addEventListener("click", () => {
      whoIndex++;
      if (whoResult) whoResult.innerText = `তোমাদের ভোট: ${opt}`;
      renderWhoKnowsQuiz();
    });
    whoOptions.appendChild(btn);
  });
}

function showGameTab(which) {
  [loveQuizBox, whoKnowsBox, heartGameBox].forEach(b => b && b.classList.add("hidden"));
  stopHeartGame();
  if (which === "quiz" && loveQuizBox) { loveQuizBox.classList.remove("hidden"); renderLoveQuiz(); }
  if (which === "who" && whoKnowsBox) { whoKnowsBox.classList.remove("hidden"); renderWhoKnowsQuiz(); }
  if (which === "heart" && heartGameBox) heartGameBox.classList.remove("hidden");
}
if (tabLoveQuiz) tabLoveQuiz.addEventListener("click", () => showGameTab("quiz"));
if (tabWhoKnows) tabWhoKnows.addEventListener("click", () => showGameTab("who"));
if (tabHeartGame) tabHeartGame.addEventListener("click", () => showGameTab("heart"));

if (startHeartGameBtn && heartArena && heartScoreText) {
  startHeartGameBtn.addEventListener("click", () => {
    stopHeartGame(); heartScore = 0; let timeLeft = 15; heartArena.innerHTML = "";
    heartSpawnTimer = setInterval(() => {
      const h = document.createElement("button"); h.type = "button"; h.innerText = "💗";
      h.style.cssText = `position:absolute;font-size:26px;background:transparent;border:none;left:${Math.floor(Math.random()*Math.max(10,heartArena.clientWidth-40))}px;top:${Math.floor(Math.random()*Math.max(10,heartArena.clientHeight-40))}px;`;
      h.addEventListener("click", () => { heartScore++; heartScoreText.innerText = `Score: ${heartScore} | Time: ${timeLeft}s`; h.remove(); });
      heartArena.appendChild(h); setTimeout(() => h.remove(), 1100);
    }, 550);
    heartTimer = setInterval(() => {
      timeLeft--; heartScoreText.innerText = `Score: ${heartScore} | Time: ${timeLeft}s`;
      if (timeLeft <= 0) { stopHeartGame(); heartScoreText.innerText = `🎉 Final Score: ${heartScore}`; }
    }, 1000);
  });
}

if (giftBox) {
  giftBox.addEventListener("click", () => {
    if (surpriseMessage) surpriseMessage.classList.remove("hidden");
  });
}

menuCards.forEach((card) => {
  card.addEventListener("click", () => {
    const name = card.innerText.replace(/\s+/g, " ").trim();
    homeScreen.classList.add("hidden"); featureScreen.classList.remove("hidden");
    if (featureTitle) featureTitle.innerText = name;
    if (featureSubtitle) featureSubtitle.innerText = "";
    hideAllBoxes();
    if (name.includes("Gallery")) { galleryBox?.classList.remove("hidden"); resetGalleryPickerState(); renderGallery(); }
    else if (name.includes("Letters")) { lettersBox?.classList.remove("hidden"); renderLetters(); }
    else if (name.includes("ওভারটাইম") || name.includes("Notes")) {
      notesBox?.classList.remove("hidden");
      if (featureSubtitle) featureSubtitle.innerText = "Soniya • মাসিক বেতন, হাজিরা বোনাস ও ওভারটাইম";
    }
    else if (name.includes("Music")) { musicBox?.classList.remove("hidden"); renderPlaylist(); }
    else if (name.includes("Memories")) { memoriesBox?.classList.remove("hidden"); renderMemories(); }
    else if (name.includes("Games")) { gamesBox?.classList.remove("hidden"); showGameTab("quiz"); }
    else if (name.includes("Surprise")) { surpriseBox?.classList.remove("hidden"); surpriseMessage?.classList.add("hidden"); }
    else if (name.includes("Chat")) { chatBox?.classList.remove("hidden"); renderChatBox(); }
    else { otherBox?.classList.remove("hidden"); }
  });
});

if (addPhotoBtn && photoInput) {
  addPhotoBtn.addEventListener("click", async () => {
    const files = Array.from(photoInput.files || []);
    const caption = photoCaption ? photoCaption.value.trim() : "";
    for (const file of files) {
      const compressedSrc = await compressImageFile(file, 900, 0.72);
      if (compressedSrc) photos.unshift({ src: compressedSrc, caption });
    }
    if (files.length > 0) {
      await syncToCloud();
      renderGallery();
      showVaultToast("ছবি সেভ ও সিঙ্ক হয়েছে 📸");
    }
    resetGalleryPickerState();
  });
}

if (musicInput) {
  musicInput.addEventListener("change", async () => {
    const files = Array.from(musicInput.files || []);
    for (const file of files) {
      const id = `song_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const url = URL.createObjectURL(file);
      playlist.push({ id, name: file.name, blob: file, url });
      await saveSongToIDB({ id, name: file.name, blob: file, addedAt: Date.now() });
    }
    renderPlaylist();
    if (currentPlayableList.length > 0 && audioPlayer && !audioPlayer.src) loadAndPlaySong(0);
    musicInput.value = "";
  });
}

if (prevSongBtn) prevSongBtn.addEventListener("click", () => currentPlayableList.length && loadAndPlaySong((currentSongIndex - 1 + currentPlayableList.length) % currentPlayableList.length));
if (nextSongBtn) nextSongBtn.addEventListener("click", () => currentPlayableList.length && loadAndPlaySong((currentSongIndex + 1) % currentPlayableList.length));

if (backToHome) {
  backToHome.addEventListener("click", () => {
    closeLightbox(false);
    stopHeartGame();
    hideAllBoxes();
    if (audioPlayer) audioPlayer.pause();
    featureScreen.classList.add("hidden"); homeScreen.classList.remove("hidden");
  });
}

(function lockPinchZoomOnly() {
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
})();

loadSavedSongsFromIDB();
updateAuthUI();
