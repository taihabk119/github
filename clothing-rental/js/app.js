(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (n) => n.toLocaleString("vi-VN") + "đ";
  const DAY = 86400000;
  const CART_KEY = "rental_cart_v2";

  // Danh mục cố định — nếu đổi ở đây thì đổi cả trong admin/config.yml
  const CATEGORIES = [
    { id: "all",      name: "Tất cả" },
    { id: "vay-cuoi", name: "Váy cưới" },
    { id: "ao-dai",   name: "Áo dài" },
    { id: "dam-tiec", name: "Đầm dạ hội" },
    { id: "vest",     name: "Vest nam" },
    { id: "ky-yeu",   name: "Kỷ yếu – Sự kiện" },
    { id: "co-trang", name: "Cổ trang – Chụp ảnh" },
  ];
  let SHOP = {};
  let PRODUCTS = [];

  const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const toList = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim()).filter(Boolean);

  const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";
  const toISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const fmtDate = (iso) => iso.split("-").reverse().join("/");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Tính tiền thuê ---------- */
  function rentalDays(from, to) {
    const d = Math.round((new Date(to) - new Date(from)) / DAY);
    return Math.max(1, d);
  }
  function rentalCost(pricePerDay, days) {
    const fromDay = SHOP.discountFromDay, percent = SHOP.discountPercent;
    const full = Math.min(days, fromDay - 1);
    const discounted = Math.max(0, days - full);
    return Math.round(pricePerDay * full + pricePerDay * discounted * (1 - percent / 100));
  }

  /* ---------- Ảnh / khung màu thay ảnh ---------- */
  // Ảnh chỉ tải khi sắp cuộn tới (đỡ nặng khi có nhiều mẫu)
  const lazyObs = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.style.backgroundImage = en.target.dataset.bg;
          lazyObs.unobserve(en.target);
        });
      }, { rootMargin: "400px 0px" })
    : null;

  function applyImage(el, p, lazy) {
    el.className = el.className.replace(/\bph(--[\w-]+)?\b/g, "").trim();
    if (p.image) {
      const bg = `url("${encodeURI(p.image).replace(/["()]/g, "")}")`;
      if (lazy && lazyObs) {
        el.style.backgroundImage = "";
        el.dataset.bg = bg;
        lazyObs.observe(el);
      } else {
        el.style.backgroundImage = bg;
      }
      el.textContent = "";
    } else {
      el.style.backgroundImage = "";
      el.classList.add("ph", "ph--" + p.category);
      el.textContent = p.name;
    }
  }

  /* ---------- Thông tin shop ---------- */
  function fillShop() {
    $$("[data-shop]").forEach((el) => {
      const key = el.dataset.shop;
      el.textContent = SHOP[key] || "";
      if (key === "phone") el.href = "tel:" + SHOP.phone.replace(/\s/g, "");
    });
    $("#floatZalo").href = "https://zalo.me/" + SHOP.zalo;
    $("#sendZalo").href = "https://zalo.me/" + SHOP.zalo;
    $("#year").textContent = new Date().getFullYear();
    const fromDay = SHOP.discountFromDay, percent = SHOP.discountPercent;
    $("#discountText").textContent = `Từ ngày thứ ${fromDay} trở đi giảm ${percent}% giá thuê.`;
  }

  /* ---------- Danh sách sản phẩm ---------- */
  const PAGE = 16; // số mẫu hiện mỗi lần
  const state = { cat: "all", q: "", sort: "default", limit: PAGE };

  function renderFilters() {
    $("#filters").innerHTML = CATEGORIES.map(
      (c) => `<button class="filter${c.id === state.cat ? " is-active" : ""}" data-cat="${c.id}">${esc(c.name)}</button>`
    ).join("");
  }

  function renderProducts() {
    const q = state.q.trim().toLowerCase();
    let list = PRODUCTS.filter(
      (p) => (state.cat === "all" || p.category === state.cat) && (!q || p.name.toLowerCase().includes(q))
    );
    if (state.sort === "price-asc") list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (state.sort === "price-desc") list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);

    const total = list.length;
    list = list.slice(0, state.limit);

    const grid = $("#productGrid");
    grid.innerHTML = list
      .map(
        (p) => `
      <article class="card" data-id="${esc(p.id)}" tabindex="0">
        <div class="card__img">${p.tag ? `<span class="card__tag">${esc(p.tag)}</span>` : ""}</div>
        <div class="card__body">
          <span class="card__cat">${esc(catName(p.category))}</span>
          <h3 class="card__name">${esc(p.name)}</h3>
          <p class="card__price">${money(p.pricePerDay)} <small>/ ngày</small></p>
        </div>
      </article>`
      )
      .join("");

    // Gắn ảnh (giữ lại nhãn tag)
    $$(".card", grid).forEach((card) => {
      const p = PRODUCTS.find((x) => x.id === card.dataset.id);
      const img = $(".card__img", card);
      const tag = $(".card__tag", img);
      applyImage(img, p, true);
      img.classList.add("card__img");
      if (tag) img.prepend(tag);
    });

    $("#emptyMsg").hidden = total > 0;
    const more = $("#loadMore");
    const left = total - list.length;
    more.hidden = left <= 0;
    more.textContent = `Xem thêm (còn ${left} mẫu)`;
    $("#shownCount").textContent = total ? `Đang hiện ${list.length} / ${total} mẫu` : "";
  }

  /* ---------- Modal sản phẩm ---------- */
  let current = null;
  const pick = { size: null, color: null };

  function openProduct(id) {
    current = PRODUCTS.find((p) => p.id === id);
    if (!current) return;
    pick.size = current.sizes.length === 1 ? current.sizes[0] : null;
    pick.color = current.colors.length === 1 ? current.colors[0] : null;

    applyImage($("#pmImg"), current);
    $("#pmImg").classList.add("pm__img");
    $("#pmCat").textContent = catName(current.category);
    $("#pmName").textContent = current.name;
    $("#pmPrice").textContent = money(current.pricePerDay);
    $("#pmDeposit").textContent = money(current.deposit);
    $("#pmDesc").textContent = current.desc;
    renderChips("#pmSizes", current.sizes, "size");
    renderChips("#pmColors", current.colors, "color");

    const today = new Date();
    const from = $("#pmFrom"), to = $("#pmTo");
    from.min = toISO(today);
    if (!from.value || from.value < from.min) from.value = toISO(new Date(today.getTime() + DAY));
    syncToMin();
    $("#pmError").textContent = "";
    updateSummary();
    $("#productModal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function renderChips(sel, items, key) {
    const box = $(sel);
    box.innerHTML = items
      .map((v) => `<button type="button" class="chip${pick[key] === v ? " is-active" : ""}" data-v="${esc(v)}">${esc(v)}</button>`)
      .join("");
    box.onclick = (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      pick[key] = b.dataset.v;
      $$(".chip", box).forEach((c) => c.classList.toggle("is-active", c === b));
      $("#pmError").textContent = "";
    };
  }

  function syncToMin() {
    const from = $("#pmFrom"), to = $("#pmTo");
    const minTo = new Date(new Date(from.value).getTime() + DAY * SHOP.minDays);
    const maxTo = new Date(new Date(from.value).getTime() + DAY * SHOP.maxDays);
    to.min = toISO(minTo);
    to.max = toISO(maxTo);
    if (!to.value || to.value < to.min || to.value > to.max) to.value = to.min;
  }

  function updateSummary() {
    if (!current) return;
    const days = rentalDays($("#pmFrom").value, $("#pmTo").value);
    const rent = rentalCost(current.pricePerDay, days);
    $("#pmSummary").innerHTML = `
      <div class="row"><span>Số ngày thuê</span><strong>${days} ngày</strong></div>
      <div class="row"><span>Tiền thuê</span><strong>${money(rent)}</strong></div>
      <div class="row"><span>Tiền cọc (hoàn lại)</span><strong>${money(current.deposit)}</strong></div>`;
  }

  function closeProduct() {
    $("#productModal").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- Giỏ thuê ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
  const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  function addToCart() {
    if (!pick.size) return ($("#pmError").textContent = "Vui lòng chọn size.");
    if (!pick.color) return ($("#pmError").textContent = "Vui lòng chọn màu.");
    const from = $("#pmFrom").value, to = $("#pmTo").value;
    if (!from || !to || to <= from) return ($("#pmError").textContent = "Ngày trả phải sau ngày nhận.");

    cart.push({ key: Date.now(), id: current.id, size: pick.size, color: pick.color, from, to });
    saveCart();
    renderCart();
    closeProduct();
    toast("Đã thêm vào giỏ thuê");
  }

  function cartLines() {
    return cart
      .map((it) => {
        const p = PRODUCTS.find((x) => x.id === it.id);
        if (!p) return null;
        const days = rentalDays(it.from, it.to);
        return { ...it, p, days, rent: rentalCost(p.pricePerDay, days) };
      })
      .filter(Boolean);
  }

  function renderCart() {
    const lines = cartLines();
    $("#cartCount").textContent = lines.length;
    const box = $("#cartItems");
    if (!lines.length) {
      box.innerHTML = `<p class="drawer__empty">Giỏ thuê đang trống.<br/>Chọn mẫu đồ bạn thích nhé!</p>`;
      $("#cartFoot").hidden = true;
      return;
    }
    $("#cartFoot").hidden = false;
    box.innerHTML = lines
      .map(
        (l) => `
      <div class="ci">
        <div class="ci__img" data-pid="${esc(l.p.id)}"></div>
        <div>
          <div class="ci__name">${esc(l.p.name)}</div>
          <div class="ci__meta">Size ${esc(l.size)} · ${esc(l.color)}</div>
          <div class="ci__meta">${fmtDate(l.from)} → ${fmtDate(l.to)} (${l.days} ngày)</div>
          <div class="ci__price">${money(l.rent)} <span class="ci__meta">+ cọc ${money(l.p.deposit)}</span></div>
        </div>
        <button class="ci__remove" data-key="${l.key}" aria-label="Xóa">×</button>
      </div>`
      )
      .join("");
    $$(".ci__img", box).forEach((el) => applyImage(el, PRODUCTS.find((p) => p.id === el.dataset.pid)));
    $$(".ci__img", box).forEach((el) => el.classList.add("ci__img"));

    const rent = lines.reduce((s, l) => s + l.rent, 0);
    const dep = lines.reduce((s, l) => s + l.p.deposit, 0);
    $("#cartRent").textContent = money(rent);
    $("#cartDeposit").textContent = money(dep);
    $("#cartTotal").textContent = money(rent + dep);
  }

  const openCart = () => { $("#cartDrawer").hidden = false; document.body.style.overflow = "hidden"; };
  const closeCart = () => { $("#cartDrawer").hidden = true; document.body.style.overflow = ""; };

  /* ---------- Gửi đơn ---------- */
  function showDone(text) {
    $("#doneText").value = text;
    $("#doneModal").hidden = false;
  }

  function checkout(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get("delivery") === "ship" && !f.get("address").trim()) {
      toast("Vui lòng nhập địa chỉ giao hàng");
      return;
    }
    const lines = cartLines();
    const rent = lines.reduce((s, l) => s + l.rent, 0);
    const dep = lines.reduce((s, l) => s + l.p.deposit, 0);
    const text = [
      `ĐẶT THUÊ ĐỒ – ${SHOP.name}`,
      `Khách: ${f.get("name")} – ${f.get("phone")}`,
      f.get("delivery") === "ship" ? `Giao tới: ${f.get("address")}` : "Nhận tại shop",
      "",
      ...lines.map((l, i) => `${i + 1}. ${l.p.name} | Size ${l.size} | ${l.color} | ${fmtDate(l.from)}–${fmtDate(l.to)} (${l.days} ngày) | ${money(l.rent)}`),
      "",
      `Tiền thuê: ${money(rent)}`,
      `Tiền cọc: ${money(dep)}`,
      `Tổng: ${money(rent + dep)}`,
    ].join("\n");

    // TODO: kết nối Google Sheets / email để lưu đơn tự động (xem README)
    cart = [];
    saveCart();
    renderCart();
    closeCart();
    e.target.reset();
    showDone(text);
  }

  function contact(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const text = [
      `ĐẶT LỊCH THỬ ĐỒ – ${SHOP.name}`,
      `Khách: ${f.get("name")} – ${f.get("phone")}`,
      `Ngày thử: ${fmtDate(f.get("date"))}`,
      `Dịp: ${f.get("occasion")}`,
      f.get("note") ? `Ghi chú: ${f.get("note")}` : "",
    ].filter(Boolean).join("\n");
    e.target.reset();
    showDone(text);
  }

  /* ---------- Toast ---------- */
  let tId;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(tId);
    tId = setTimeout(() => t.classList.remove("is-show"), 2200);
  }

  /* ---------- Sự kiện ---------- */
  function bind() {
    $("#filters").addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      state.cat = b.dataset.cat;
      state.limit = PAGE;
      renderFilters();
      renderProducts();
    });
    $("#search").addEventListener("input", (e) => { state.q = e.target.value; state.limit = PAGE; renderProducts(); });
    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; state.limit = PAGE; renderProducts(); });
    $("#loadMore").addEventListener("click", () => { state.limit += PAGE; renderProducts(); });

    $("#productGrid").addEventListener("click", (e) => {
      const c = e.target.closest(".card");
      if (c) openProduct(c.dataset.id);
    });
    $("#productGrid").addEventListener("keydown", (e) => {
      const c = e.target.closest(".card");
      if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openProduct(c.dataset.id); }
    });

    $("#pmFrom").addEventListener("change", () => { syncToMin(); updateSummary(); });
    $("#pmTo").addEventListener("change", updateSummary);
    $("#pmAdd").addEventListener("click", addToCart);
    $$("[data-close]").forEach((el) => el.addEventListener("click", closeProduct));

    $("#openCart").addEventListener("click", openCart);
    $$("[data-close-cart]").forEach((el) => el.addEventListener("click", closeCart));
    $("#cartItems").addEventListener("click", (e) => {
      const b = e.target.closest(".ci__remove");
      if (!b) return;
      cart = cart.filter((it) => it.key !== +b.dataset.key);
      saveCart();
      renderCart();
    });
    $("#checkoutForm").addEventListener("submit", checkout);
    $("#contactForm").addEventListener("submit", contact);
    $("#contactForm [name=date]").min = toISO(new Date());

    $$("[data-close-done]").forEach((el) => el.addEventListener("click", () => ($("#doneModal").hidden = true)));
    $("#copyDone").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("#doneText").value); }
      catch { $("#doneText").select(); document.execCommand("copy"); }
      toast("Đã sao chép nội dung");
    });

    $("#menuToggle").addEventListener("click", () => $("#nav").classList.toggle("is-open"));
    $$("#nav a").forEach((a) => a.addEventListener("click", () => $("#nav").classList.remove("is-open")));

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      closeProduct();
      closeCart();
      $("#doneModal").hidden = true;
    });
  }

  /* ---------- Tải dữ liệu (sửa qua trang /admin) ---------- */
  async function init() {
    try {
      const [shop, data] = await Promise.all([
        fetch("data/shop.json", { cache: "no-cache" }).then((r) => r.json()),
        fetch("data/products.json", { cache: "no-cache" }).then((r) => r.json()),
      ]);
      SHOP = shop;
      const seen = {};
      PRODUCTS = (data.products || [])
        .filter((p) => p && p.name && p.available !== false)
        .map((p) => {
          let id = slug(p.name) || "sp";
          seen[id] = (seen[id] || 0) + 1;
          if (seen[id] > 1) id += "-" + seen[id];
          const sizes = toList(p.sizes), colors = toList(p.colors);
          return {
            ...p, id,
            pricePerDay: +p.pricePerDay || 0,
            deposit: +p.deposit || 0,
            sizes: sizes.length ? sizes : ["Freesize"],
            colors: colors.length ? colors : ["Như hình"],
            tag: p.tag || "", image: p.image || "", desc: p.desc || "",
          };
        });
    } catch (err) {
      console.error(err);
      $("#emptyMsg").textContent = "Không tải được danh sách trang phục. Vui lòng tải lại trang.";
    }
    SHOP.minDays = +SHOP.minDays || 1;
    SHOP.maxDays = +SHOP.maxDays || 14;
    SHOP.discountFromDay = +SHOP.discountFromDay || 4;
    SHOP.discountPercent = +SHOP.discountPercent || 0;
    SHOP.zalo = String(SHOP.zalo || "").replace(/\D/g, "");
    fillShop();
    renderFilters();
    renderProducts();
    renderCart();
  }

  bind();
  init();
})();
