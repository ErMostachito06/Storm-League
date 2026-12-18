import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBLTFByf7HB0lNE8LRpkI7TVCw3Hk98E-0",
  authDomain: "storm-league-ae1bb.firebaseapp.com",
  projectId: "storm-league-ae1bb",
  storageBucket: "storm-league-ae1bb.firebasestorage.app",
  messagingSenderId: "685222969720",
  appId: "1:685222969720:web:7193182ebcc92f2cb5088d",
  measurementId: "G-ZHJQ1P9VXS"
};


const SUPER_ADMIN_HANDLE = "ale-fissure";
const SECTIONS = ["config", "divisions", "teams", "matches", "stats"];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);

function isSuperAdminProfile(profile, user) {
  return Boolean(
    profile &&
    profile.role === "super_admin" &&
    (profile.handle === SUPER_ADMIN_HANDLE || profile.email === user.email)
  );
}

async function loadSection(section) {
  const snap = await getDoc(doc(db, "league", section));
  const payload = snap.exists() ? snap.data().data : {};
  $("json-editor").value = JSON.stringify(payload, null, 2);
}

async function renderUsersManager() {
  const snap = await getDocs(collection(db, "users"));
  const wrap = $("users-list");
  wrap.innerHTML = "";

  snap.forEach((d) => {
    const u = d.data();
    const perms = u.permissions || {};
    const row = document.createElement("div");
    row.className = "admin-user";

    const checks = SECTIONS.map((sec) =>
      `<label class="admin-check"><input type="checkbox" data-sec="${sec}" ${perms[sec] ? "checked" : ""}> ${sec}</label>`
    ).join("");

    row.innerHTML = `
      <div class="admin-user-head">
        <div><strong></strong> <span class="chip"></span></div>
        <label class="admin-check"><input type="checkbox" class="u-active" ${u.active ? "checked" : ""}> Activo</label>
      </div>
      <div class="admin-checks">${checks}</div>
      <button class="btn u-save" type="button">Guardar permisos</button>
    `;
    row.querySelector("strong").textContent = u.email || d.id;
    row.querySelector(".chip").textContent = u.role || "editor";

    row.querySelector(".u-save").addEventListener("click", async () => {
      const nextPerms = {};
      row.querySelectorAll("input[data-sec]").forEach((cb) => {
        nextPerms[cb.dataset.sec] = cb.checked;
      });
      await setDoc(doc(db, "users", d.id), {
        active: row.querySelector(".u-active").checked,
        permissions: nextPerms
      }, { merge: true });
      $("save-msg").textContent = `Permisos actualizados para ${u.email || d.id}.`;
    });

    wrap.appendChild(row);
  });
}

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("auth-msg").textContent = "";
  try {
    await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
  } catch (err) {
    $("auth-msg").textContent = "Error de acceso: " + err.message;
  }
});

$("btn-logout").addEventListener("click", () => signOut(auth));

$("section-select").addEventListener("change", (e) => loadSection(e.target.value));

$("btn-save-section").addEventListener("click", async () => {
  const section = $("section-select").value;
  try {
    const parsed = JSON.parse($("json-editor").value);
    await setDoc(doc(db, "league", section), { data: parsed }, { merge: true });
    $("save-msg").textContent = `Sección "${section}" guardada en Firestore.`;
  } catch (err) {
    $("save-msg").textContent = "Error al guardar: " + err.message;
  }
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    $("auth-box").hidden = false;
    $("panel-box").hidden = true;
    return;
  }

  const snap = await getDoc(doc(db, "users", user.uid));
  const profile = snap.exists() ? snap.data() : null;
  const superAdmin = isSuperAdminProfile(profile, user);

  if (!profile || (!superAdmin && !profile.active)) {
    $("auth-msg").textContent = "Cuenta sin permisos activos. Pide a ale-fissure que apruebe tu usuario.";
    await signOut(auth);
    return;
  }

  $("auth-box").hidden = true;
  $("panel-box").hidden = false;
  $("who").textContent = user.email;
  $("role-badge").textContent = superAdmin ? " · super_admin (ale-fissure)" : " · editor";
  $("super-admin-box").hidden = !superAdmin;

  if (superAdmin) await renderUsersManager();
  await loadSection($("section-select").value);
});
