/* ChopBox Naija — demo storefront logic. Swap CONFIG.WHATSAPP with the real business number. */
const CONFIG = {
  WHATSAPP: "2348012345678", // <-- demo number, change before going live
  DELIVERY_FEE: 2500,
  FREE_DELIVERY_FROM: 50000,
  STORAGE_KEY: "chopbox-cart-v1",
};

const PRODUCTS = [
  { id:"puff-puff", name:"Golden Puff Puff", desc:"Soft, sweet and bouncy — fried fresh every morning. The og party starter.", price:500, pack:"Pack of 5", category:"smallchops", img:"assets/img/puff-puff.webp", alt:"Golden Nigerian puff puff in a bowl", badge:"Best Seller", badgeClass:"", spice:"Sweet · no heat", popular:true },
  { id:"samosa", name:"Crispy Beef Samosa", desc:"Flaky triangle, juicy spiced beef inside. Crunch wey you go hear for next table.", price:1200, pack:"Pack of 4", category:"smallchops", img:"assets/img/samosa.webp", alt:"Crispy golden samosas in a basket", badge:"Crowd Favourite", badgeClass:"badge-yellow", spice:"Mild–medium", popular:true },
  { id:"spring-rolls", name:"Chicken Spring Rolls", desc:"Golden, crunchy rolls stuffed with chicken, pepper and crunchy veg.", price:1500, pack:"Pack of 4", category:"smallchops", img:"assets/img/spring-rolls.webp", alt:"Golden chicken spring rolls with dipping sauce", badge:"", badgeClass:"", spice:"Mild–medium", popular:true },
  { id:"chin-chin", name:"Crunchy Chin-Chin", desc:"Nutmeg-kissed, extra crunchy chin-chin. Dangerously snackable.", price:2000, pack:"500g pouch", category:"snacks", img:"assets/img/chin-chin.webp", alt:"Bowl of crunchy Nigerian chin-chin with nutmeg", badge:"Snack & Oga", badgeClass:"badge-green", spice:"Sweet crunch", popular:true },
  { id:"peppered-wings", name:"Peppered Wings", desc:"Smoky grilled wings tossed in our house pepper blend. Bring tissue.", price:3500, pack:"Pack of 6 wings", category:"smallchops", img:"assets/img/peppered-wings.webp", alt:"Glazed peppered chicken wings on a platter", badge:"Spicy 🔥", badgeClass:"", spice:"Sharp pepper", popular:true },
  { id:"suya-skewers", name:"Suya Skewers", desc:"Char-grilled beef skewers with proper suya spice, onions on the side.", price:4000, pack:"Pack of 5 sticks", category:"smallchops", img:"assets/img/suya-skewers.webp", alt:"Beef suya skewers grilling over charcoal", badge:"Weekend Star", badgeClass:"badge-yellow", spice:"Suya heat", popular:true },
  { id:"dodo", name:"Sweet Dodo", desc:"Caramelised fried plantain, golden edges, soft middle. Sweet like owambe.", price:1800, pack:"Serves 2–3", category:"snacks", img:"assets/img/dodo.webp", alt:"Golden fried plantain slices on a plate", badge:"", badgeClass:"", spice:"Sweet", popular:false },
  { id:"party-pack", name:"Mini Chop Box", desc:"Samosa, spring rolls, puff puff and dodo in one party-ready box.", price:18000, pack:"Feeds 10–15", category:"platters", img:"assets/img/party-pack.webp", alt:"Party tray of assorted small chops", badge:"Party", badgeClass:"badge-green", spice:"Mixed heat", popular:false },
  { id:"owambe-tray", name:"Owambe Tray", desc:"Full spread: samosa, spring rolls, puff puff, peppered wings, dodo and suya sticks.", price:45000, pack:"Feeds 30–40", category:"platters", img:"assets/img/owambe-tray.webp", alt:"Chafing dishes of party chops and skewers", badge:"Most Popular", badgeClass:"", spice:"Mixed heat", popular:false },
  { id:"jollof-box", name:"Party Jollof Box", desc:"Smoky party jollof with grilled chicken and dodo. Owambe in a box.", price:6000, pack:"Serves 2–3", category:"platters", img:"assets/img/jollof-box.webp", alt:"Plate of jollof rice with grilled chicken skewers", badge:"Smoky Jollof", badgeClass:"badge-yellow", spice:"Party pepper", popular:false },
  { id:"zobo", name:"Chilled Zobo", desc:"Hibiscus, ginger and pineapple, served ice-cold. The perfect party cooler.", price:1000, pack:"500ml bottle", category:"drinks", img:"assets/img/zobo.webp", alt:"Glass jug of chilled zobo drink with lime", badge:"Ice Cold", badgeClass:"badge-green", spice:"Tangy & fresh", popular:true },
];

const byId = (id) => PRODUCTS.find(p => p.id === id);
const naira = (n) => "₦" + n.toLocaleString("en-NG");

let cart = loadCart(); // { id: qty }
let activeFilter = "all";
let searchTerm = "";

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];

function loadCart(){
  try{ const raw = localStorage.getItem(CONFIG.STORAGE_KEY); if(!raw) return {}; const p = JSON.parse(raw); return (p && typeof p==="object") ? p : {}; }
  catch(e){ return {}; }
}
function saveCart(){ try{ localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(cart)); }catch(e){} }
function cartEntries(){ return Object.entries(cart).filter(([id,q]) => byId(id) && q>0).map(([id,q]) => ({ product: byId(id), qty:q })); }
function cartCountTotal(){ return cartEntries().reduce((s,e)=>s+e.qty,0); }
function cartSubtotal(){ return cartEntries().reduce((s,e)=>s+e.product.price*e.qty,0); }

function showToast(msg){
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(showToast._h); showToast._h = setTimeout(()=>{ t.hidden = true; }, 2600);
}

/* ---------- MENU RENDER ---------- */
function spiceLabel(s){ return s ? `<span class="spice">🌶 ${escapeHtml(s)}</span>` : ""; }
function badgeHtml(p){ return p.badge ? `<span class="badge ${p.badgeClass||""}">${escapeHtml(p.badge)}</span>` : ""; }
function escapeHtml(s){ return String(s||"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function cardHtml(p){
  const qty = cart[p.id] || 0;
  const inCart = qty > 0;
  return `
  <article class="card" data-id="${p.id}">
    <div class="card-media">
      <img src="${p.img}" alt="${escapeHtml(p.alt)}" width="1100" height="1100" loading="lazy">
      ${badgeHtml(p)}${spiceLabel(p.spice)}
    </div>
    <div class="card-body">
      <h3>${escapeHtml(p.name)}</h3>
      <p class="card-desc">${escapeHtml(p.desc)}</p>
      <span class="pack-size">${escapeHtml(p.pack)}</span>
      <div class="card-foot">
        <p class="price">${naira(p.price)}<small>per ${escapeHtml(p.pack.toLowerCase())}</small></p>
        <span class="qty-pill ${inCart ? "show":""}" data-qty-pill="${p.id}" aria-label="Quantity for ${escapeHtml(p.name)}">
          <button type="button" data-dec="${p.id}" aria-label="Remove one ${escapeHtml(p.name)}">−</button>
          <span class="qty-num" data-qty-num="${p.id}">${qty}</span>
          <button type="button" data-inc="${p.id}" aria-label="Add one more ${escapeHtml(p.name)}">+</button>
        </span>
        <button type="button" class="add-btn ${inCart ? "in-cart":""}" data-add="${p.id}" ${inCart ? "hidden":""}>Add +</button>
      </div>
    </div>
  </article>`;
}

function visibleProducts(){
  return PRODUCTS.filter(p => {
    const okF = activeFilter==="all" || p.category===activeFilter;
    const q = searchTerm.trim().toLowerCase();
    const okS = !q || (p.name+" "+p.desc+" "+p.pack).toLowerCase().includes(q);
    return okF && okS;
  });
}

function renderMenu(){
  const grid = $("#menuGrid");
  const list = visibleProducts();
  grid.innerHTML = list.map(cardHtml).join("");
  $("#emptyState").hidden = list.length > 0;
  const note = $("#resultsNote");
  note.textContent = list.length ? `${list.length} item${list.length===1?"":"s"} · prices include pack as shown` : "";
}

function renderQuick(){
  const row = $("#quickRow");
  const picks = PRODUCTS.filter(p=>p.popular).slice(0,6);
  row.innerHTML = picks.map(p=>`
    <button type="button" class="quick-card" data-quick-add="${p.id}" aria-label="Add ${escapeHtml(p.name)} to box">
      <img src="${p.img}" alt="" width="400" height="300" loading="lazy">
      <span class="quick-card-body"><strong>${escapeHtml(p.name)}</strong><span class="q-price">${naira(p.price)}</span><br><span class="q-add">Add to box +</span></span>
    </button>`).join("");
}

/* ---------- CART ---------- */
function syncCardControls(id){
  const pill = document.querySelector(`[data-qty-pill="${id}"]`);
  const num = document.querySelector(`[data-qty-num="${id}"]`);
  const addBtn = document.querySelector(`[data-add="${CSS.escape(id)}"]`);
  const qty = cart[id] || 0;
  if(pill) pill.classList.toggle("show", qty>0);
  if(num) num.textContent = qty;
  if(addBtn){ addBtn.hidden = qty>0; addBtn.classList.toggle("in-cart", qty>0); }
}

function renderCart(){
  const entries = cartEntries();
  const count = cartCountTotal();
  const subtotal = cartSubtotal();

  $("#cartCount").textContent = count;
  document.body.classList.toggle("has-cart", count>0);

  const bar = $("#mobileCartBar");
  bar.hidden = count===0;
  $("#mobileBarCount").textContent = `${count} item${count===1?"":"s"}`;
  $("#mobileBarTotal").textContent = naira(subtotal);

  const list = $("#cartItems");
  const empty = entries.length===0;
  $("#emptyCart").hidden = !empty;
  $("#checkoutForm").style.display = empty ? "none" : "";
  $("#freeDeliveryBox").hidden = empty;
  list.innerHTML = entries.map(({product:p, qty})=>`
    <li class="cart-item">
      <img src="${p.img}" alt="" width="144" height="144">
      <div class="cart-item-main">
        <strong>${escapeHtml(p.name)}</strong>
        <span class="cart-item-meta">${escapeHtml(p.pack)} · ${naira(p.price)} each</span>
        <div class="cart-item-foot">
          <span class="qty-pill show">
            <button type="button" data-dec="${p.id}" aria-label="Remove one ${escapeHtml(p.name)}">−</button>
            <span class="qty-num">${qty}</span>
            <button type="button" data-inc="${p.id}" aria-label="Add one more ${escapeHtml(p.name)}">+</button>
          </span>
          <span class="cart-item-price">${naira(p.price*qty)}</span>
        </div>
        <button type="button" class="remove-btn" data-remove="${p.id}">Remove item</button>
      </div>
    </li>`).join("");

  // totals
  const free = subtotal >= CONFIG.FREE_DELIVERY_FROM;
  const delivery = empty ? 0 : (free ? 0 : CONFIG.DELIVERY_FEE);
  $("#subtotalEl").textContent = naira(subtotal);
  $("#deliveryEl").textContent = empty ? "—" : (free ? "FREE 🎉" : naira(delivery) + " (est.)");
  $("#grandEl").textContent = naira(subtotal + delivery);

  // free delivery progress
  const pct = Math.min(100, Math.round(subtotal / CONFIG.FREE_DELIVERY_FROM * 100));
  $("#progressFill").style.width = pct + "%";
  $("#freeDeliveryText").textContent = free
    ? "🎉 You don unlock FREE Lagos delivery!"
    : `Add ${naira(CONFIG.FREE_DELIVERY_FROM - subtotal)} more for FREE Lagos delivery (orders over ${naira(CONFIG.FREE_DELIVERY_FROM)}).`;

  // refresh menu pills (in case drawer changed qty)
  PRODUCTS.forEach(p => syncCardControls(p.id));
}

function setQty(id, qty){
  if(qty <= 0) delete cart[id]; else cart[id] = qty;
  saveCart(); renderCart();
}
function addToCart(id, open=false){
  const p = byId(id); if(!p) return;
  cart[id] = (cart[id]||0) + 1;
  saveCart(); renderCart();
  const btn = $("#cartOpenBtn"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  showToast(`✓ ${p.name} don enter your box`);
  if(open) openCart();
}

/* ---------- DRAWER ---------- */
let lastFocus = null;
function openCart(){
  lastFocus = document.activeElement;
  $("#scrim").hidden = false;
  const d = $("#cartDrawer"); d.hidden = false;
  document.body.style.overflow = "hidden";
  $("#cartCloseBtn").focus();
}
function closeCart(){
  $("#scrim").hidden = true;
  $("#cartDrawer").hidden = true;
  document.body.style.overflow = "";
  if(lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- EVENTS (delegation) ---------- */
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if(add){ addToCart(add.dataset.add); return; }
  const inc = e.target.closest("[data-inc]");
  if(inc){ setQty(inc.dataset.inc, (cart[inc.dataset.inc]||0)+1); return; }
  const dec = e.target.closest("[data-dec]");
  if(dec){ setQty(dec.dataset.dec, (cart[dec.dataset.dec]||0)-1); return; }
  const rem = e.target.closest("[data-remove]");
  if(rem){ setQty(rem.dataset.remove, 0); showToast("Item removed"); return; }
  const quick = e.target.closest("[data-quick-add]");
  if(quick){ addToCart(quick.dataset.quickAdd); return; }
  const pack = e.target.closest("[data-add-pack]");
  if(pack){
    const id = pack.dataset.addPack;
    addToCart(byId(id) ? id : "owambe-tray");
    openCart(); return;
  }
});

$("#cartOpenBtn").addEventListener("click", openCart);
$("#mobileCartBar").addEventListener("click", openCart);
$("#cartCloseBtn").addEventListener("click", closeCart);
$("#scrim").addEventListener("click", closeCart);
$("#emptyBrowseBtn").addEventListener("click", () => { closeCart(); document.getElementById("menu").scrollIntoView({behavior:"smooth"}); });
document.addEventListener("keydown", (e) => { if(e.key==="Escape" && !$("#cartDrawer").hidden) closeCart(); });

/* filters */
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filter]"); if(!b) return;
  activeFilter = b.dataset.filter;
  $$(".filter-btn").forEach(x => { const on = x===b; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", on ? "true":"false"); });
  renderMenu();
});
$("#menuSearch").addEventListener("input", (e) => { searchTerm = e.target.value; renderMenu(); });
$("#clearSearchBtn").addEventListener("click", () => { searchTerm=""; $("#menuSearch").value=""; renderMenu(); $("#menuSearch").focus(); });

/* ---------- CHECKOUT -> WHATSAPP ---------- */
$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const name = f.name.value.trim();
  const phone = f.phone.value.trim();
  const area = f.area.value.trim();
  const when = f.when.value;
  const date = f.date.value;
  const note = f.note.value.trim();
  const err = $("#formError");

  const entries = cartEntries();
  if(!entries.length){ err.hidden=false; err.textContent="Your box is empty — add something first."; return; }
  if(!name || !phone || !area){
    err.hidden=false; err.textContent="Abeg fill your name, WhatsApp number and delivery area so we fit reach you.";
    (!name ? f.name : !phone ? f.phone : f.area).focus(); return;
  }
  err.hidden = true;

  const subtotal = cartSubtotal();
  const free = subtotal >= CONFIG.FREE_DELIVERY_FROM;
  const delivery = free ? 0 : CONFIG.DELIVERY_FEE;
  const lines = entries.map(({product:p, qty}) => `• ${p.name} (${p.pack}) x${qty} — ${naira(p.price*qty)}`).join("\n");
  const msg = [
    `Hello ChopBox Naija! I wan order chop.`,
    ``,
    `Name: ${name}`,
    `WhatsApp: ${phone}`,
    `Delivery area: ${area}`,
    `When: ${when}${date ? " ("+date+")" : ""}`,
    note ? `Note: ${note}` : null,
    ``,
    `My order:`,
    lines,
    ``,
    `Subtotal: ${naira(subtotal)}`,
    `Delivery: ${free ? "FREE" : naira(delivery)+" (to confirm)"}`,
    `Total: ${naira(subtotal+delivery)}`,
    ``,
    `Please confirm if my order dey available. Thank you!`,
  ].filter(Boolean).join("\n");

  window.open(`https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  showToast("Opening WhatsApp… your order message is ready to send ✓");
});

/* ---------- INIT ---------- */
renderQuick();
renderMenu();
renderCart();

/* duplicate ticker content for seamless loop */
const track = $("#tickerTrack");
track.innerHTML += track.innerHTML;
