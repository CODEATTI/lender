import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const bundlePath = fileURLToPath(
  new URL("../assets/index-CcPql2p_.js", import.meta.url),
);
let bundle = readFileSync(bundlePath, "utf8");

const featureImports = `import { mountGoogleMap } from "../src/google-maps.js";
import { prepareProductImageFiles, uploadProductImages } from "../src/product-images.js";
function LendLoopMap({coordinates,address,onSelect,readOnly=!1}){const e=ie.useRef(null),t=ie.useRef(onSelect),[r,a]=ie.useState("");t.current=onSelect;ie.useEffect(()=>{let l=!1,u;return mountGoogleMap(e.current,{coordinates,address,onSelect:m=>{!l&&t.current&&t.current(m)},readOnly}).then(m=>{l?m():u=m}).catch(m=>{!l&&a(m.message)}),()=>{l=!0,u&&u()}},[]);return h.jsxs("div",{className:"space-y-2",children:[h.jsx("div",{ref:e,role:"region","aria-label":"Interactive meetup location map",className:"h-56 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden"}),r?h.jsx("p",{role:"alert",className:"text-xs text-amber-700 dark:text-amber-300",children:r}):!readOnly&&h.jsx("p",{className:"text-[11px] text-zinc-500",children:coordinates?"Pin selected. Move it if needed. This exact point will appear on the public listing.":"Map pin is optional while location services are unavailable. If available, click to choose a public meetup point in Chennai or nearby suburbs."})]})}
`;

const hadFeatureMap = bundle.includes("function LendLoopMap(");
if (!hadFeatureMap) {
  bundle = featureImports + bundle;
}
bundle = bundle.replace(
  "function LendLoopMap({coordinates,onSelect,readOnly=!1})",
  "function LendLoopMap({coordinates,address,onSelect,readOnly=!1})",
);
bundle = bundle.replace(
  "mountGoogleMap(e.current,{coordinates,onSelect:m=>",
  "mountGoogleMap(e.current,{coordinates,address,onSelect:m=>",
);

const earlierMeetupState =
  '[P,M]=ie.useState("Chennai, Tamil Nadu"),[pickupCoordinates,setPickupCoordinates]=ie.useState(null),[isPublishing,setIsPublishing]=ie.useState(!1),[H,N]=ie.useState([])';
if (bundle.includes(earlierMeetupState)) {
  bundle = bundle.replace(
    earlierMeetupState,
    '[P,M]=ie.useState(""),[pickupCoordinates,setPickupCoordinates]=ie.useState(null),[isPublishing,setIsPublishing]=ie.useState(!1),[H,N]=ie.useState([])',
  );
}
bundle = bundle.replace(
  '})]}),,h.jsx("div",{className:"grid grid-cols-4 gap-2 pt-1"',
  '})]}),h.jsx("div",{className:"grid grid-cols-4 gap-2 pt-1"',
);
if (hadFeatureMap) {
  bundle = bundle.replace(
    'children:"Public Pickup & Return Meetup Location"}),h.jsx("input",{type:"text",value:P',
    'children:"Meetup Location (Optional)"}),h.jsx("input",{type:"text",value:P',
  );
}
bundle = bundle.replace(
  'aria-label:"Remove product photo"',
  '"aria-label":"Remove product photo"',
);
bundle = bundle.replace(
  "i.pickupCoordinates&&h.jsx(LendLoopMap,{coordinates:i.pickupCoordinates,readOnly:!0})",
  "i.pickupLocation&&h.jsx(LendLoopMap,{coordinates:i.pickupCoordinates,address:i.pickupLocation,readOnly:!0})",
);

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
    name: "track product upload progress",
    search:
      "[isPublishing,setIsPublishing]=ie.useState(!1),[H,N]=ie.useState([])",
    replace:
      "[isPublishing,setIsPublishing]=ie.useState(!1),[uploadProgress,setUploadProgress]=ie.useState(0),[H,N]=ie.useState([])",
    doneMarker:
      "[uploadProgress,setUploadProgress]=ie.useState(0),[H,N]=ie.useState([])",
  },
  {
    name: "start product uploads without placeholders",
    search:
      '[H,N]=ie.useState(["https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80"])',
    replace: "[H,N]=ie.useState([])",
    doneMarker: "[H,N]=ie.useState([])",
  },
  {
    name: "default new meetup point to Chennai",
    search:
      '[P,M]=ie.useState("Indiranagar 100ft Rd Safe Meetup Spot"),[H,N]=ie.useState([])',
    replace:
      '[P,M]=ie.useState(""),[pickupCoordinates,setPickupCoordinates]=ie.useState(null),[isPublishing,setIsPublishing]=ie.useState(!1),[H,N]=ie.useState([])',
    doneMarker:
      '[P,M]=ie.useState(""),[pickupCoordinates,setPickupCoordinates]=ie.useState(null),[isPublishing,setIsPublishing]=ie.useState(!1),[uploadProgress,setUploadProgress]=ie.useState(0),[H,N]=ie.useState([])',
  },
  {
    name: "remove sample product photo choices",
    search:
      'h.jsx("span",{className:"text-[11px] text-zinc-400 block mb-1.5",children:"Click any sample preset or paste an image URL:"}),h.jsx("div",{className:"flex flex-wrap gap-1.5",children:Qe.map((V,ne)=>h.jsxs("button",{type:"button",onClick:()=>rt(V.url),className:"text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-50 text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 border border-zinc-200 dark:border-zinc-700 transition",children:["+ ",V.label]},ne))})',
    replace:
      'h.jsx("span",{className:"text-[11px] text-zinc-400 block mb-1.5",children:"Upload exactly 3 original photos. Minimum 1024 × 768 pixels; JPEG, PNG, or WebP."}),h.jsx("input",{type:"file",accept:"image/jpeg,image/png,image/webp",multiple:!0,disabled:H.length>=3,onChange:async V=>{const ne=Array.from(V.target.files||[]);V.target.value="";try{const pe=await prepareProductImageFiles(ne,H.length);N(be=>[...be,...pe])}catch(pe){alert(pe.message)}},className:"w-full text-xs text-zinc-700 dark:text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"})',
    doneMarker: 'children:"Upload at least 1 photo (up to 3).',
  },
  {
    name: "remove URL based product photos",
    search:
      'h.jsxs("div",{className:"flex gap-2 pt-1",children:[h.jsx("input",{type:"text",value:Ie,onChange:V=>$e(V.target.value),placeholder:"https://images.unsplash.com/...",className:"flex-1 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs"}),h.jsx("button",{type:"button",onClick:()=>rt(Ie),className:"px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold",children:"Add Image"})]})',
    replace: "null",
    doneMarker: 'children:"Upload at least 1 photo (up to 3).',
  },
  {
    name: "add meetup map picker",
    search:
      'h.jsxs("div",{className:"space-y-1.5",children:[h.jsx("label",{className:"text-xs font-bold text-zinc-900 dark:text-white",children:"Pickup & Return Meetup Location"}),h.jsx("input",{type:"text",value:P,onChange:V=>M(V.target.value),placeholder:"e.g., Mission Bay Library Lobby or Caltrain Station",className:"w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"})]})',
    replace:
      'h.jsxs("div",{className:"space-y-2",children:[h.jsx("label",{className:"text-xs font-bold text-zinc-900 dark:text-white",children:"Meetup Location (Optional)"}),h.jsx("input",{type:"text",value:P,onChange:V=>M(V.target.value),placeholder:"e.g., Chennai Central Metro Station entrance",className:"w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"}),h.jsx(LendLoopMap,{coordinates:pickupCoordinates,onSelect:setPickupCoordinates})]})',
    doneMarker: 'h.jsx(LendLoopMap,{coordinates:pickupCoordinates,onSelect:setPickupCoordinates})',
  },
  {
    name: "make meetup map selection optional",
    search:
      "Click the map to place a meetup pin in Chennai or nearby suburbs.",
    replace:
      "Map pin is optional while location services are unavailable. If available, click to choose a public meetup point in Chennai or nearby suburbs.",
    doneMarker:
      "Map pin is optional while location services are unavailable.",
  },
  {
    name: "require exactly three uploaded product photos",
    search:
      'onClick:()=>{if(u===1&&!p.trim()){alert("Please enter a product title.");return}m(V=>V+1)}',
    replace:
      'onClick:()=>{if(u===1&&!p.trim()){alert("Please enter a product title.");return}if(u===2&&H.length!==3){alert("Upload exactly 3 high-quality product photos.");return}m(V=>V+1)}',
    doneMarker: 'if(u===2&&H.length<1)',
  },
  {
    name: "remove required meetup location check",
    search:
      'if(u===2&&H.length!==3){alert("Upload exactly 3 high-quality product photos.");return}if(u===2&&(!P.trim()||!pickupCoordinates)){alert("Enter a public meetup name and select its map pin.");return}',
    replace:
      'if(u===2&&H.length!==3){alert("Upload exactly 3 high-quality product photos.");return}',
    doneMarker: 'if(u===2&&H.length<1){alert("Upload at least 1 high-quality product photo.");return}',
  },
  {
    name: "remove required meetup pin selection from product steps",
    search:
      'if(u===2&&!pickupCoordinates){alert("Select a pickup point on the map.");return}',
    replace: "",
    doneMarker:
      'if(u===2&&H.length<1){alert("Upload at least 1 high-quality product photo.");return}m(V=>V+1)',
  },
  {
    name: "persist uploaded product photos and map pin",
    search:
      'Y=()=>{if(!p.trim()||!A.trim()){alert("Please provide a title and description.");return}t({title:p,description:A,category:C,brand:v||"Generic",images:H.length>0?H:["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800"],condition:L,conditionNotes:ce||`${L} condition, thoroughly tested.`,conditionChecklist:me,pricePerDay:Se,pricePerWeek:Ee,securityDeposit:T,location:a.location||"Bengaluru, Karnataka",distanceKm:1.2,isAvailable:!0,usageRules:j,includedAccessories:at,pickupLocation:P,cancellationPolicy:"Flexible: Cancel anytime up to 24 hours prior for 100% refund.",status:"active"}),e()}',
    replace:
      'Y=async()=>{if(isPublishing)return;if(!p.trim()||!A.trim()){alert("Please provide a title and description.");return}if(H.length!==3){alert("Upload exactly 3 high-quality product photos.");return}if(!P.trim()||!pickupCoordinates){alert("Enter a public meetup name and select its map pin.");return}setIsPublishing(!0);try{const images=await uploadProductImages(H,a.id);t({title:p,description:A,category:C,brand:v||"Generic",images,condition:L,conditionNotes:ce||`${L} condition, thoroughly tested.`,conditionChecklist:me,pricePerDay:Se,pricePerWeek:Ee,securityDeposit:T,location:a.location||"Chennai, Tamil Nadu",distanceKm:1.2,isAvailable:!0,usageRules:j,includedAccessories:at,pickupLocation:P,pickupCoordinates,cancellationPolicy:"Flexible: Cancel anytime up to 24 hours prior for 100% refund.",status:"active"});e()}catch(error){console.error("Product publishing failed:",error);alert(`Could not publish product: ${error.message||"Please check your connection and try again."}`)}finally{setIsPublishing(!1)}}',
    doneMarker: "Y=async()=>{if(isPublishing)return;",
  },
  {
    name: "reset product upload progress",
    search: "setIsPublishing(!0);try{const images=await uploadProductImages",
    replace:
      "setIsPublishing(!0);setUploadProgress(0);try{const images=await uploadProductImages",
    doneMarker:
      "setIsPublishing(!0);setUploadProgress(0);try{const images=await uploadProductImages",
  },
  {
    name: "report product upload progress",
    search: "uploadProductImages(H,a.id)",
    replace:
      "uploadProductImages(H,a.id,percent=>setUploadProgress(percent))",
    doneMarker:
      "uploadProductImages(H,a.id,percent=>setUploadProgress(percent))",
  },
  {
    name: "remove required meetup location check when publishing",
    search:
      'if(!P.trim()||!pickupCoordinates){alert("Enter a public meetup name and select its map pin.");return}',
    replace: "",
    doneMarker: "Y=async()=>{if(isPublishing)return;",
  },
  {
    name: "remove required meetup pin selection when publishing",
    search:
      'if(!pickupCoordinates){alert("Select a pickup point on the map.");return}',
    replace: "",
    doneMarker:
      'if(H.length<1){alert("Upload at least 1 high-quality product photo.");return}setIsPublishing(!0);setUploadProgress(0);try',
  },
  {
    name: "make photo removal touch accessible",
    search:
      'className:"absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition",children:h.jsx(m6,{className:"w-3 h-3"})',
    replace:
      '"aria-label":"Remove product photo",className:"absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition",children:h.jsx(m6,{className:"w-3 h-3"})',
    doneMarker: '"aria-label":"Remove product photo",className:"absolute top-1 right-1',
  },
  {
    name: "prevent duplicate product uploads",
    search:
      'id:"publish-product-btn",onClick:Y,className:"py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/30 flex items-center gap-2",children:[h.jsx(PB,{className:"w-4 h-4"}),h.jsx("span",{children:"Publish Product"})]',
    replace:
      'id:"publish-product-btn",onClick:Y,disabled:isPublishing,className:"py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/30 flex items-center gap-2 disabled:opacity-50",children:[h.jsx(PB,{className:"w-4 h-4"}),h.jsx("span",{children:isPublishing?"Uploading...":"Publish Product"})]',
    doneMarker: 'id:"publish-product-btn",onClick:Y,disabled:isPublishing',
  },
  {
    name: "show product upload progress",
    search: 'children:isPublishing?"Uploading...":"Publish Product"',
    replace:
      'children:isPublishing?"Uploading "+uploadProgress+"%...":"Publish Product"',
    doneMarker:
      'children:isPublishing?"Uploading "+uploadProgress+"%...":"Publish Product"',
  },
  {
    name: "copy meetup pin into rental requests",
    search:
      "productCategory:V.category,ownerId:V.ownerId,ownerName:V.ownerName,ownerAvatar:V.ownerAvatar,borrowerId:r.id",
    replace:
      "productCategory:V.category,pickupLocation:V.pickupLocation,pickupCoordinates:V.pickupCoordinates,ownerId:V.ownerId,ownerName:V.ownerName,ownerAvatar:V.ownerAvatar,borrowerId:r.id",
    doneMarker:
      "productCategory:V.category,pickupLocation:V.pickupLocation,pickupCoordinates:V.pickupCoordinates",
  },
  {
    name: "show meetup map in product details",
    search:
      'h.jsxs("div",{className:"p-3.5 rounded-xl bg-zinc-100/70 dark:bg-zinc-800/70 text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2",children:[h.jsx(kB,{className:"w-4 h-4 text-emerald-600 shrink-0 mt-0.5"}),h.jsxs("div",{children:[h.jsx("strong",{children:"Designated Meetup Zone:"})," ",i.pickupLocation]})]})',
    replace:
      'h.jsxs("div",{className:"p-3.5 rounded-xl bg-zinc-100/70 dark:bg-zinc-800/70 text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2",children:[h.jsx(kB,{className:"w-4 h-4 text-emerald-600 shrink-0 mt-0.5"}),h.jsxs("div",{className:"flex-1 space-y-2",children:[h.jsxs("div",{children:[h.jsx("strong",{children:"Designated Meetup Zone:"})," ",i.pickupLocation]}),i.pickupLocation&&h.jsx(LendLoopMap,{coordinates:i.pickupCoordinates,address:i.pickupLocation,readOnly:!0})]})]})',
    doneMarker: 'i.pickupLocation&&h.jsx(LendLoopMap,{coordinates:i.pickupCoordinates,address:i.pickupLocation,readOnly:!0})',
  },
  {
    name: "show fallback when meetup location is omitted",
    search:
      'h.jsx("strong",{children:"Designated Meetup Zone:"})," ",i.pickupLocation]}),i.pickupLocation&&h.jsx(LendLoopMap,',
    replace:
      'h.jsx("strong",{children:"Designated Meetup Zone:"})," ",i.pickupLocation||"To be arranged"]}),i.pickupLocation&&h.jsx(LendLoopMap,',
    doneMarker: 'i.pickupLocation||"To be arranged"',
  },
  {
    name: "open chat full screen",
    search:
      'className:"fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-900/40 backdrop-blur-xs",children:h.jsxs("div",{className:"bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full h-[600px] max-h-[90dvh] shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden"',
    replace:
      'className:"fixed inset-0 z-50 flex items-stretch justify-stretch p-0 bg-zinc-900/40 backdrop-blur-xs",style:{paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"},children:h.jsxs("div",{className:"bg-white dark:bg-zinc-900 w-full h-full max-w-none shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden",style:{height:"100%",maxHeight:"100%",borderRadius:0}',
    doneMarker: 'className:"bg-white dark:bg-zinc-900 w-full h-full max-w-none shadow-2xl',
  },
  {
    name: "use current profile for self chat",
    search:
      'v=u.find(L=>L.id===i)||{name:(E==null?void 0:E.senderName)||"Peer User",avatar:"https://api.dicebear.com/7.x/avataaars/svg?seed="+i,trustScore:92}',
    replace:
      'v=i===r.id?r:u.find(L=>L.id===i)||{name:(E==null?void 0:E.senderName)||"Peer User",avatar:"https://api.dicebear.com/7.x/avataaars/svg?seed="+i,trustScore:92}',
    doneMarker: "v=i===r.id?r:u.find(L=>L.id===i)",
  },
  {
    name: "filter self chat by both participants",
    search:
      'A=a.filter(L=>L.conversationId===`conv_${[r.id,i].sort().join("_")}`||L.senderId===r.id&&L.receiverId===i||L.senderId===i&&L.receiverId===r.id)',
    replace:
      'A=a.filter(L=>r.id===i?L.senderId===r.id&&L.receiverId===r.id:L.conversationId===`conv_${[r.id,i].sort().join("_")}`||L.senderId===r.id&&L.receiverId===i||L.senderId===i&&L.receiverId===r.id)',
    doneMarker: "A=a.filter(L=>r.id===i?L.senderId===r.id&&L.receiverId===r.id:",
  },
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

const singlePhotoReplacements = [
  [
    "Upload exactly 3 original photos.",
    "Upload at least 1 photo (up to 3).",
  ],
  ["H.length!==3", "H.length<1"],
  [
    "Upload exactly 3 high-quality product photos.",
    "Upload at least 1 high-quality product photo.",
  ],
];
for (const [search, replace] of singlePhotoReplacements) {
  bundle = bundle.split(search).join(replace);
}

if (!bundle.includes("function saveAppDocuments(")) {
  bundle =
    'function saveAppDocuments(writes){return import("./firestore-Bq0YQSDv.js").then(({commitDocumentWrites})=>commitDocumentWrites(writes))}\n' +
    bundle;
}

function replaceBundleSegment(startMarker, endMarker, replacement, doneMarker) {
  if (bundle.includes(doneMarker)) return;
  const start = bundle.indexOf(startMarker);
  const end = bundle.indexOf(endMarker, start + startMarker.length);
  if (
    start < 0 ||
    end < 0 ||
    bundle.indexOf(startMarker, start + startMarker.length) >= 0
  ) {
    throw new Error(`Could not replace bundle segment "${startMarker}".`);
  }
  bundle = bundle.slice(0, start) + replacement + bundle.slice(end);
}

function replaceBundleText(search, replace, doneMarker, name) {
  if (bundle.includes(doneMarker)) return;
  const occurrences = bundle.split(search).length - 1;
  if (occurrences !== 1) {
    throw new Error(`Could not apply "${name}": expected one match, found ${occurrences}.`);
  }
  bundle = bundle.replace(search, replace);
}

replaceBundleSegment(
  "Ie=Y=>{",
  ",$e=",
  `Ie=async Y=>{const V={...Y,id:"prod_"+crypto.randomUUID(),ownerId:r.id,ownerName:r.name,ownerAvatar:r.avatar,ownerVerification:r.verificationLevel,ownerRating:r.rating,ownerTrustScore:r.trustScore,ownerCompletedRentals:r.completedRentals,viewsCount:1,rentalCount:0,createdAt:new Date().toISOString().split("T")[0],status:"active"},ne={id:"notif_"+crypto.randomUUID(),userId:r.id,senderId:r.id,title:"Listing Published Successfully",message:'Your "'+V.title+'" is now live and available for rental requests.',type:"request",read:!1,timestamp:new Date().toISOString()};await saveAppDocuments([{collectionName:"products",documentId:V.id,data:V},{collectionName:"notifications",documentId:ne.id,data:ne}]);C(pe=>[V,...pe]);Se(pe=>[ne,...pe]);return V}`,
  'Ie=async Y=>{const V={...Y,id:"prod_"+crypto.randomUUID()',
);
replaceBundleText(
  ");t({title:p,description:A,category:C",
  ");await t({title:p,description:A,category:C",
  ");await t({title:p,description:A,category:C",
  "await product persistence before completing publication",
);

replaceBundleSegment(
  "je=Y=>{",
  ",ke=",
  `je=async Y=>{const V=g.find(De=>De.id===Y.productId);if(!V)throw new Error("Product not found");const ne=Math.floor(1e5+Math.random()*9e5).toString(),pe=Math.floor(1e5+Math.random()*9e5).toString(),be={id:"rent_"+crypto.randomUUID(),productId:V.id,productTitle:V.title,productImage:V.images[0]||"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",productCategory:V.category,pickupLocation:V.pickupLocation,pickupCoordinates:V.pickupCoordinates,ownerId:V.ownerId,ownerName:V.ownerName,ownerAvatar:V.ownerAvatar,borrowerId:r.id,borrowerName:r.name,borrowerAvatar:r.avatar,borrowerVerification:r.verificationLevel,borrowerRating:r.rating,borrowerTrustScore:r.trustScore,startDate:Y.startDate,endDate:Y.endDate,totalDays:Y.totalDays,dailyPrice:Y.dailyPrice,subtotal:Y.subtotal,securityDeposit:Y.securityDeposit,platformFee:Y.platformFee,totalAmount:Y.totalAmount,status:"requested",pickupCode:ne,returnCode:pe,beforeRentalPhotos:[],afterRentalPhotos:[],borrowerReviewed:!1,ownerReviewed:!1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},Re={id:"notif_"+crypto.randomUUID(),userId:V.ownerId,senderId:r.id,title:"New Rental Request!",message:r.name+' requested to rent "'+V.title+'" ('+Y.totalDays+" days).",type:"request",rentalId:be.id,read:!1,timestamp:"Just now"},Ve={id:"notif_"+crypto.randomUUID(),userId:r.id,senderId:r.id,title:"Rental Request Sent",message:'Your request for "'+V.title+'" is sent to '+V.ownerName+" for approval.",type:"request",rentalId:be.id,read:!1,timestamp:"Just now"};await saveAppDocuments([{collectionName:"rentals",documentId:be.id,data:be},{collectionName:"notifications",documentId:Re.id,data:Re},{collectionName:"notifications",documentId:Ve.id,data:Ve}]);v(De=>[be,...De]);Se(De=>[Ve,...De]);return be}`,
  'je=async Y=>{const V=g.find(De=>De.id===Y.productId)',
);
replaceBundleText(
  "pickupCoordinates:V.pickupCoordinates,ownerId:",
  "pickupCoordinates:V.pickupCoordinates??null,ownerId:",
  "pickupCoordinates:V.pickupCoordinates??null,ownerId:",
  "default missing pickup coordinates in rental writes",
);
replaceBundleText(
  'N=()=>{if(H){alert("You cannot rent your own listed product.");return}ce(!0);try{const Ie=u({productId:i.id,startDate:D,endDate:F,totalDays:Ee,dailyPrice:R,subtotal:T,securityDeposit:k,platformFee:P,totalAmount:M});ce(!1),r(Ie.id)}catch(Ie){ce(!1),alert(Ie.message||"Failed to create rental request")}}',
  'N=async()=>{if(H){alert("You cannot rent your own listed product.");return}ce(!0);try{const Ie=await u({productId:i.id,startDate:D,endDate:F,totalDays:Ee,dailyPrice:R,subtotal:T,securityDeposit:k,platformFee:P,totalAmount:M});ce(!1),r(Ie.id)}catch(Ie){ce(!1),console.error("Rental request failed:",Ie),alert(Ie.message||"Failed to create rental request")}}',
  'N=async()=>{if(H){alert("You cannot rent your own listed product.");return}ce(!0);try{const Ie=await u(',
  "await rental persistence before confirming a request",
);

replaceBundleSegment(
  "ke=(Y,V)=>{",
  ",nt=",
  `ke=(Y,V)=>{const ne=E.find(Ve=>Ve.id===Y);if(!ne)return;const updatedAt=new Date().toISOString();v(Ve=>Ve.map(De=>De.id===Y?{...De,status:V,updatedAt}:De));let pe="",be="",Re=ne.borrowerId;V==="accepted"?(pe="Rental Request Accepted!",be=ne.ownerName+' accepted your request for "'+ne.productTitle+'". Complete payment/deposit to confirm escrow.',Re=ne.borrowerId):V==="paid"?(pe="Payment & Escrow Deposit Confirmed",be="Security deposit and rental payment secured in LendLoop Escrow. Ready for pickup!",Re=ne.ownerId):V==="handover_ready"?(pe="Pickup Verification Code Ready",be="Meet "+ne.ownerName+" to inspect item condition and enter 6-digit pickup code.",Re=ne.borrowerId):V==="active"?(pe="Handover Complete - Rental Active!",be="6-digit pickup code verified. Item is now in active rental.",Re=ne.borrowerId):V==="returned"?(pe="Return Verification Confirmed",be="Item handed back successfully. Please confirm condition inspection and settlement.",Re=ne.ownerId):V==="completed"?(pe="Rental Completed & Security Deposit Released",be="Transaction finalized! Security deposit of "+N(ne.securityDeposit)+" returned to borrower. Please leave a rating!",Re=ne.borrowerId,t(Ve=>Ve.map(De=>{if(De.id===ne.borrowerId||De.id===ne.ownerId){const st=De.completedRentals+1,qt=Math.min(99,De.trustScore+1);return{...De,completedRentals:st,trustScore:qt,verificationLevel:st>=5?"trusted":De.verificationLevel}}return De}))):V==="declined"&&(pe="Rental Request Declined",be=ne.ownerName+" was unable to accept this booking request.",Re=ne.borrowerId);const writes=[{collectionName:"rentals",documentId:Y,data:{status:V,updatedAt},operation:"update"}];if(pe){const notification={id:"notif_"+crypto.randomUUID(),userId:Re,senderId:r.id,title:pe,message:be,type:"code",rentalId:Y,read:!1,timestamp:"Just now"};writes.push({collectionName:"notifications",documentId:notification.id,data:notification});if(notification.userId===r.id)Se(Ve=>[notification,...Ve])}saveAppDocuments(writes).catch(error=>console.error("Failed to persist rental status and notification:",error))}`,
  "ke=(Y,V)=>{const ne=E.find(Ve=>Ve.id===Y);if(!ne)return;const updatedAt=new Date().toISOString();",
);

replaceBundleSegment(
  "ze=Y=>{",
  ",an=",
  `ze=Y=>{const V={id:"rev_"+crypto.randomUUID(),rentalId:Y.rentalId,reviewerId:r.id,reviewerName:r.name,reviewerAvatar:r.avatar,reviewerRole:Y.reviewerRole,reviewedUserId:Y.reviewedUserId,rating:Y.rating,categories:Y.categories,comment:Y.comment,createdAt:new Date().toISOString()},notification={id:"notif_"+crypto.randomUUID(),userId:Y.reviewedUserId,senderId:r.id,title:"New Review Received! ★",message:r.name+" left you a "+Y.rating+'-star review: "'+Y.comment.substring(0,60)+'..."',type:"review",rentalId:Y.rentalId,read:!1,timestamp:"Just now"};A(ne=>[V,...ne]);v(ne=>ne.map(pe=>pe.id===Y.rentalId?Y.reviewerRole==="borrower"?{...pe,borrowerReviewed:!0}:{...pe,ownerReviewed:!0}:pe));t(ne=>ne.map(pe=>{if(pe.id===Y.reviewedUserId){const be=pe.reviewCount+1,Re=Number(((pe.rating*pe.reviewCount+Y.rating)/be).toFixed(2)),Ve=Math.min(100,Math.round(pe.trustScore+(Y.rating>=4?2:-5)));return{...pe,rating:Re,reviewCount:be,trustScore:Ve}}return pe}));if(notification.userId===r.id)Se(ne=>[notification,...ne]);saveAppDocuments([{collectionName:"reviews",documentId:V.id,data:V},{collectionName:"notifications",documentId:notification.id,data:notification}]).catch(error=>console.error("Failed to persist review and notification:",error))}`,
  'ze=Y=>{const V={id:"rev_"+crypto.randomUUID()',
);

replaceBundleSegment(
  "an=(Y,V,ne,pe)=>{",
  ",j=",
  `an=async(Y,V,ne,pe)=>{const be=[r.id,Y].sort().join("_"),Re={id:"msg_"+crypto.randomUUID(),conversationId:"conv_"+be,senderId:r.id,senderName:r.name,receiverId:Y,rentalId:ne,productTitle:pe,message:V,timestamp:new Date().toISOString(),read:!1},Ve={id:"notif_"+crypto.randomUUID(),userId:Y,senderId:r.id,title:"Message from "+r.name,message:V.length>70?V.substring(0,70)+"...":V,type:"message",rentalId:ne,productTitle:pe,read:!1,timestamp:new Date().toISOString()};await saveAppDocuments([{collectionName:"messages",documentId:Re.id,data:Re},{collectionName:"notifications",documentId:Ve.id,data:Ve}]);ce(De=>[...De,Re]);if(Ve.userId===r.id)Se(De=>[Ve,...De]);return Re}`,
  'an=async(Y,V,ne,pe)=>{const be=[r.id,Y].sort().join("_"),Re={id:"msg_"+crypto.randomUUID()',
);
replaceBundleText(
  'const F=L=>{L.trim()&&(l(i,L.trim(),e),g(""))};',
  'const F=async L=>{if(!L.trim())return;try{await l(i,L.trim(),e);g("")}catch(error){console.error("Message send failed:",error);alert("Message could not be sent. Please try again.")}};',
  "const F=async L=>{if(!L.trim())return;try{await l(i,L.trim(),e);",
  "wait for message delivery before clearing the composer",
);

replaceBundleSegment(
  "j=Y=>{",
  ",de=",
  `j=Y=>{const pending=W.filter(ne=>ne.receiverId===r.id&&ne.senderId===Y&&!ne.read);if(pending.length===0)return;ce(ne=>ne.map(pe=>pe.receiverId===r.id&&pe.senderId===Y?{...pe,read:!0}:pe));saveAppDocuments(pending.map(message=>({collectionName:"messages",documentId:message.id,data:{read:!0},operation:"update"}))).catch(error=>console.error("Could not mark messages read:",error))}`,
  'j=Y=>{const pending=W.filter(ne=>ne.receiverId===r.id&&ne.senderId===Y&&!ne.read);',
);

replaceBundleSegment(
  "de=Y=>{",
  ",Le=",
  `de=Y=>{const notification=we.find(ne=>ne.id===Y);if(!notification||notification.read)return;Se(V=>V.map(ne=>ne.id===Y?{...ne,read:!0}:ne));saveAppDocuments([{collectionName:"notifications",documentId:Y,data:{read:!0},operation:"update"}]).catch(error=>console.error("Could not mark notification read:",error))}`,
  'de=Y=>{const notification=we.find(ne=>ne.id===Y);',
);

replaceBundleSegment(
  "Le=()=>{",
  ",Pe=",
  `Le=()=>{const unread=we.filter(notification=>!notification.read);if(unread.length===0)return;Se(V=>V.map(ne=>({...ne,read:!0})));saveAppDocuments(unread.map(notification=>({collectionName:"notifications",documentId:notification.id,data:{read:!0},operation:"update"}))).catch(error=>console.error("Could not mark notifications read:",error))}`,
  "Le=()=>{const unread=we.filter(notification=>!notification.read);",
);

replaceBundleSegment(
  "Pe=Y=>{",
  ",Qe=",
  `Pe=Y=>{var ne;const V={id:"disp_"+crypto.randomUUID(),rentalId:Y.rentalId,productTitle:Y.productTitle,reporterId:r.id,reporterName:r.name,reporterRole:r.id===((ne=E.find(pe=>pe.id===Y.rentalId))==null?void 0:ne.borrowerId)?"borrower":"owner",accusedId:Y.accusedId,accusedName:Y.accusedName,reason:Y.reason,description:Y.description,evidencePhotos:Y.evidencePhotos,status:"submitted",createdAt:new Date().toISOString()},adminNotification={id:"notif_"+crypto.randomUUID(),userId:"user_admin",senderId:r.id,title:"New Dispute Submitted",message:r.name+' reported issue for "'+Y.productTitle+'": '+Y.reason,type:"dispute",rentalId:Y.rentalId,read:!1,timestamp:"Just now"},accusedNotification={id:"notif_"+crypto.randomUUID(),userId:Y.accusedId,senderId:r.id,title:"Dispute Notice Opened",message:'An issue was flagged for rental "'+Y.productTitle+'". LendLoop Trust team is reviewing.',type:"dispute",rentalId:Y.rentalId,read:!1,timestamp:"Just now"};L(pe=>[V,...pe]);v(pe=>pe.map(be=>be.id===Y.rentalId?{...be,status:"disputed",disputeId:V.id}:be));Se(pe=>[...(adminNotification.userId===r.id?[adminNotification]:[]),...(accusedNotification.userId===r.id?[accusedNotification]:[]),...pe]);saveAppDocuments([{collectionName:"notifications",documentId:adminNotification.id,data:adminNotification},{collectionName:"notifications",documentId:accusedNotification.id,data:accusedNotification}]).catch(error=>console.error("Failed to persist dispute notifications:",error))}`,
  'Pe=Y=>{var ne;const V={id:"disp_"+crypto.randomUUID()',
);

replaceBundleSegment(
  "rt=(Y,V)=>{",
  ",ut=",
  `rt=(Y,V)=>{t(ne=>ne.map(pe=>pe.id===Y?{...pe,verificationLevel:"verified",trustScore:Math.min(100,pe.trustScore+10),badges:[...new Set([...pe.badges,"✓ Identity Verified","✓ "+V+" Verified"])],identityDocSubmitted:!0}:pe));const notification={id:"notif_"+crypto.randomUUID(),userId:Y,senderId:r.id,title:"Profile Verified! ✓",message:"Congratulations! Your identity document ("+V+") was reviewed and verified. Your Trust Score increased to +10!",type:"accepted",read:!1,timestamp:"Just now"};if(notification.userId===r.id)Se(ne=>[notification,...ne]);saveAppDocuments([{collectionName:"notifications",documentId:notification.id,data:notification}]).catch(error=>console.error("Failed to persist verification notification:",error))}`,
  'rt=(Y,V)=>{t(ne=>ne.map(pe=>pe.id===Y?',
);

writeFileSync(bundlePath, bundle);
