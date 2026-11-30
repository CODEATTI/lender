import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const bundlePath = fileURLToPath(
  new URL("../assets/index-CcPql2p_.js", import.meta.url),
);
let bundle = readFileSync(bundlePath, "utf8");

const profileFunction = "createLendLoopFallbackProfile";
const fallbackProfile = `${profileFunction}=async i=>{const e={id:i.uid,name:i.displayName||i.email?.split("@")[0]||"Member",email:i.email||"",phone:i.phoneNumber||"",role:"borrower",location:"",avatar:\`https://api.dicebear.com/7.x/avataaars/svg?seed=\${i.uid}\`,verificationLevel:"basic",rating:0,trustScore:50,completedRentals:0,reviewCount:0,badges:[],identityDocSubmitted:!1,createdAt:Rt.now()};await pT(Zf(cm,"users",i.uid),e,{merge:!0});return{...e,createdAt:new Date().toISOString()}}`;

const legacyFallbackProfile = fallbackProfile.replace(
  `${profileFunction}=`,
  "fT=",
);

if (bundle.includes(legacyFallbackProfile)) {
  bundle = bundle.replace(legacyFallbackProfile, fallbackProfile);
  bundle = bundle.replace(
    "if(!a.exists())return await fT(r);",
    `if(!a.exists())return await ${profileFunction}(r);`,
  );
  bundle = bundle.replace(
    "return await fT(t)",
    `return await ${profileFunction}(t)`,
  );
}

const replacements = [
  {
    name: "fallback profile helper",
    search: "cm=bL(ET),yT=async",
    replace: `cm=bL(ET),${fallbackProfile},yT=async`,
    doneMarker: fallbackProfile,
  },
  {
    name: "create profile on first login",
    search: 'if(!a.exists())throw new Error("User profile not found");',
    replace: `if(!a.exists())return await ${profileFunction}(r);`,
    doneMarker: `if(!a.exists())return await ${profileFunction}(r);`,
  },
  {
    name: "restore profile for existing session",
    search:
      'vT=async i=>{var r,a,l;const e=await mT(Zf(cm,"users",i));if(!e.exists())return null;const t=e.data();',
    replace:
      `vT=async i=>{var r,a,l;const e=await mT(Zf(cm,"users",i));if(!e.exists()){const t=lm.currentUser;if(!t||t.uid!==i)return null;return await ${profileFunction}(t)}const t=e.data();`,
    doneMarker: `if(!e.exists()){const t=lm.currentUser;`,
  },
  {
    name: "sync registration with Firestore listeners",
    search:
      "const a=(await MI(lm,i,e)).user,l={id:a.uid,name:t.name,email:i,phone:t.phone",
    replace:
      'const a=(await MI(lm,i,e)).user,{syncLogin:r}=await import("./firestore-Bq0YQSDv.js");await r(i,e);const l={id:a.uid,name:t.name,email:i,phone:t.phone',
    doneMarker:
      'const a=(await MI(lm,i,e)).user,{syncLogin:r}=await import("./firestore-Bq0YQSDv.js");await r(i,e);const l={id:a.uid,name:t.name',
  },
  {
    name: "sync login with Firestore listeners",
    search:
      'const r=(await jI(lm,i,e)).user,a=await mT(Zf(cm,"users",r.uid));',
    replace:
      'const r=(await jI(lm,i,e)).user,{syncLogin:se}=await import("./firestore-Bq0YQSDv.js");await se(i,e);const a=await mT(Zf(cm,"users",r.uid));',
    doneMarker:
      'const r=(await jI(lm,i,e)).user,{syncLogin:se}=await import("./firestore-Bq0YQSDv.js");await se(i,e);const a=await mT(Zf(cm,"users",r.uid));',
  },
  {
    name: "sync logout with Firestore listeners",
    search: "AL=async()=>{await UI(lm)}",
    replace:
      'AL=async()=>{await UI(lm);const{syncLogout:i}=await import("./firestore-Bq0YQSDv.js");await i()}',
    doneMarker:
      'AL=async()=>{await UI(lm);const{syncLogout:i}=await import("./firestore-Bq0YQSDv.js");await i()}',
  },
  {
    name: "guard authenticated render",
    search: "isLoggedIn:l,setCurrentUser:a",
    replace: "isLoggedIn:l&&r!==null,setCurrentUser:a",
    doneMarker: "isLoggedIn:l&&r!==null,setCurrentUser:a",
  },
  {
    name: "clear empty message snapshots",
    search: 'Y=V("messages",ne=>{if(ne.length===0)return;const pe=ne.map',
    replace: 'Y=V("messages",ne=>{const pe=ne.map',
    doneMarker: 'Y=V("messages",ne=>{const pe=ne.map',
  },
  {
    name: "clear empty notification snapshots",
    search:
      'Y=V("notifications",ne=>{if(ne.length===0)return;const pe=ne.map',
    replace: 'Y=V("notifications",ne=>{const pe=ne.map',
    doneMarker: 'Y=V("notifications",ne=>{const pe=ne.map',
  },
  {
    name: "replace message snapshots",
    search:
      "ce(be=>{const Re=new Map;return be.forEach(Ve=>Re.set(Ve.id,Ve)),pe.forEach(Ve=>Re.set(Ve.id,Ve)),Array.from(Re.values())})",
    replace: "ce(pe)",
    doneMarker: 'ce(pe)})}).catch(V=>console.error("Firestore message sync error:",V))',
  },
  {
    name: "replace notification snapshots",
    search:
      "Se(be=>{const Re=new Map;return be.forEach(Ve=>Re.set(Ve.id,Ve)),pe.forEach(Ve=>Re.set(Ve.id,Ve)),Array.from(Re.values())})",
    replace: "Se(pe)",
    doneMarker:
      'Se(pe)})}).catch(V=>console.error("Firestore notification sync error:",V))',
  },
];

for (const { name, search, replace, doneMarker } of replacements) {
  const occurrences = bundle.split(search).length - 1;
  if (occurrences === 0 && bundle.includes(doneMarker)) continue;
  if (occurrences !== 1) {
    throw new Error(
      `Could not apply "${name}": expected one match, found ${occurrences}.`,
    );
  }
  bundle = bundle.replace(search, replace);
}

writeFileSync(bundlePath, bundle);
