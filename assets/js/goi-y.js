/* T&T Cooltrans — ô gõ có gợi ý.
   - data-goi-y="dia-diem": 34 tỉnh, thành sau sắp xếp 2025, nhận cả tên tỉnh cũ và địa danh quen gọi (Sài Gòn, Nha Trang, Bình Dương…)
   - data-goi-y="hang": loại hàng, chọn xong tự đặt dải nhiệt độ (ô ẩn "nhiet" hoặc nút chọn "dai_nhiet")
   Khách vẫn gõ tự do được (địa chỉ kho, tên hàng chưa có trong danh sách). */
(function () {
  "use strict";

  /* ---------- dữ liệu ---------- */
  var VUNG = {
    bac: ["Miền Bắc", "mien bac|phia bac|bac bo|ngoai bac"],
    trung: ["Miền Trung", "mien trung|trung bo|duyen hai mien trung"],
    tn: ["Tây Nguyên", "tay nguyen"],
    dnb: ["Đông Nam Bộ", "dong nam bo|mien dong|mien nam|nam bo"],
    tay: ["Miền Tây", "mien tay|tay nam bo|dong bang song cuu long|dbscl|mien nam|nam bo"]
  };
  // [tên hiện hành, vùng, tỉnh cũ đã nhập vào, tên gọi khác, địa danh trong tỉnh]
  var TINH = [
    ["Hà Nội", "bac", "", "HN|Ha Noi|Thu do", ""],
    ["Hải Phòng", "bac", "Hải Dương", "HP", "Đình Vũ|Lạch Huyện"],
    ["Quảng Ninh", "bac", "", "", "Hạ Long|Móng Cái|Cẩm Phả"],
    ["Bắc Ninh", "bac", "Bắc Giang", "", ""],
    ["Hưng Yên", "bac", "Thái Bình", "", ""],
    ["Ninh Bình", "bac", "Hà Nam|Nam Định", "", "Phủ Lý"],
    ["Phú Thọ", "bac", "Vĩnh Phúc|Hòa Bình", "", "Việt Trì"],
    ["Thái Nguyên", "bac", "Bắc Kạn", "", ""],
    ["Tuyên Quang", "bac", "Hà Giang", "", ""],
    ["Lào Cai", "bac", "Yên Bái", "", "Sa Pa"],
    ["Lạng Sơn", "bac", "", "", "Hữu Nghị|Tân Thanh"],
    ["Cao Bằng", "bac", "", "", ""],
    ["Lai Châu", "bac", "", "", ""],
    ["Điện Biên", "bac", "", "", ""],
    ["Sơn La", "bac", "", "", "Mộc Châu"],
    ["Thanh Hóa", "trung", "", "", "Nghi Sơn|Sầm Sơn"],
    ["Nghệ An", "trung", "", "", "Vinh"],
    ["Hà Tĩnh", "trung", "", "", "Vũng Áng"],
    ["Quảng Trị", "trung", "Quảng Bình", "", "Đông Hà|Đồng Hới"],
    ["Huế", "trung", "", "Thừa Thiên Huế", ""],
    ["Đà Nẵng", "trung", "Quảng Nam", "", "Hội An|Tam Kỳ|Chu Lai"],
    ["Quảng Ngãi", "trung", "Kon Tum", "", "Dung Quất"],
    ["Khánh Hòa", "trung", "Ninh Thuận", "", "Nha Trang|Cam Ranh|Phan Rang"],
    ["Gia Lai", "tn", "Bình Định", "", "Pleiku|Quy Nhơn"],
    ["Đắk Lắk", "tn", "Phú Yên", "Dak Lak", "Buôn Ma Thuột|Tuy Hòa"],
    ["Lâm Đồng", "tn", "Đắk Nông|Bình Thuận", "", "Đà Lạt|Bảo Lộc|Phan Thiết"],
    ["TP. Hồ Chí Minh", "dnb", "Bình Dương|Bà Rịa – Vũng Tàu", "HCM|TPHCM|TP.HCM|Hồ Chí Minh|Sài Gòn|Saigon|SG", "Thủ Đức|Cát Lái|Vũng Tàu|Thủ Dầu Một"],
    ["Đồng Nai", "dnb", "Bình Phước", "", "Biên Hòa|Long Thành"],
    ["Tây Ninh", "dnb", "Long An", "", "Tân An|Bến Lức"],
    ["Cần Thơ", "tay", "Sóc Trăng|Hậu Giang", "", ""],
    ["Vĩnh Long", "tay", "Bến Tre|Trà Vinh", "", ""],
    ["Đồng Tháp", "tay", "Tiền Giang", "", "Mỹ Tho|Cao Lãnh|Sa Đéc"],
    ["An Giang", "tay", "Kiên Giang", "", "Long Xuyên|Châu Đốc|Rạch Giá|Phú Quốc"],
    ["Cà Mau", "tay", "Bạc Liêu", "", ""]
  ];
  var THUONG_GAP = ["Hà Nội", "Hải Phòng", "Bắc Ninh", "Đà Nẵng", "Khánh Hòa", "TP. Hồ Chí Minh", "Đồng Nai", "Cần Thơ"];

  var NHAN_NHIET = { dong: "Hàng đông −18°C", mat: "Hàng mát 2–8°C" };
  var HANG_GOC = [
    { t: "Hàng đông lạnh", s: "−18°C · thủy hải sản, thịt, thực phẩm chế biến, kem", v: "Hàng đông lạnh", n: "dong", k: "hang dong|dong lanh|dong|am 18|18" },
    { t: "Hàng mát", s: "2–8°C · bơ, trái cây, nông sản, dược phẩm bảo quản mát", v: "Hàng mát", n: "mat", k: "hang mat|mat|lanh mat|2 8" }
  ];
  var HANG_KHAC = { t: "Hàng khác", s: "Ghi rõ tên hàng, T&T Cooltrans tư vấn nhiệt độ bảo quản phù hợp", v: "", n: "khac", lop: "goi-y-ds__khac", nhacGo: "Nhập tên hàng cần vận chuyển" };
  var HANG = [
    ["Tôm đông lạnh", "dong", "tom|thuy hai san|hai san"],
    ["Cá đông lạnh, cá phi lê", "dong", "ca|ca basa|ca tra|ca hoi|phi le|fillet"],
    ["Mực, bạch tuộc đông lạnh", "dong", "muc|bach tuoc|hai san"],
    ["Hải sản đông lạnh các loại", "dong", "hai san|thuy hai san|cua|ghe|ngheu|so diep|oc"],
    ["Thịt heo đông lạnh", "dong", "thit|heo|lon|suon"],
    ["Thịt bò đông lạnh", "dong", "thit|bo|thit bo"],
    ["Thịt gà, gia cầm đông lạnh", "dong", "thit|ga|vit|gia cam"],
    ["Viên thả lẩu", "dong", "vien|lau|bo vien|ca vien|tha lau"],
    ["Xúc xích, chả, thực phẩm chế biến", "dong", "xuc xich|cha|che bien|thuc pham|ha cao|dimsum|banh bao|nem"],
    ["Kem", "dong", "kem|ice cream"],
    ["Bơ", "mat", "bo|qua bo|nong san"],
    ["Trái cây tươi", "mat", "trai cay|hoa qua|thanh long|xoai|nho|sau rieng|nong san"],
    ["Rau củ tươi", "mat", "rau|cu|rau cu|nong san"],
    ["Dược phẩm bảo quản mát", "mat", "duoc|duoc pham|thuoc|y te"]
  ].map(function (h) { return { t: h[0], s: NHAN_NHIET[h[1]], v: h[0], n: h[1], k: h[2] }; });

  /* ---------- so khớp không dấu ---------- */
  var bo = function (s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d")
      .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  };
  // 3: khớp từ đầu cụm · 2: khớp đầu một từ bên trong · 0: không khớp
  var khop = function (cum, q, qLien) {
    var b = bo(cum);
    if (!b) return 0;
    if (b.indexOf(q) === 0 || b.replace(/ /g, "").indexOf(qLien) === 0) return 3;
    if ((" " + b).indexOf(" " + q) >= 0) return 2;
    return 0;
  };
  var tach = function (s) { return s ? s.split("|") : []; };
  var moTaTinh = function (t) {
    var cu = tach(t[2]);
    return VUNG[t[1]][0] + (cu.length ? " · gồm cả " + cu.join(", ") : "");
  };

  var goiYDiaDiem = function (go) {
    var q = bo(go), qLien = q.replace(/ /g, "");
    if (!q) {
      return THUONG_GAP.map(function (ten) {
        var t = TINH.filter(function (x) { return x[0] === ten; })[0];
        return { t: ten, s: moTaTinh(t), v: ten };
      });
    }
    var kq = [], daCo = {};
    var them = function (d, m) { if (!daCo[m.v]) { daCo[m.v] = 1; m.d = d; m.i = kq.length; kq.push(m); } };
    TINH.forEach(function (t) {
      var ten = t[0];
      var d = khop(ten, q, qLien);
      tach(t[3]).forEach(function (b) { d = Math.max(d, khop(b, q, qLien)); });
      if (d) them(d * 10 + 3, { t: ten, s: moTaTinh(t), v: ten });
      tach(t[2]).forEach(function (cu) {
        var dc = khop(cu, q, qLien);
        if (dc) them(dc * 10 + 1, { t: cu, s: "Nay thuộc " + ten, v: cu + ", " + ten });
      });
      tach(t[4]).forEach(function (noi) {
        var dn = khop(noi, q, qLien);
        if (dn) them(dn * 10 + 2, { t: noi, s: ten, v: noi + ", " + ten });
      });
    });
    if (q.length >= 4) {
      Object.keys(VUNG).forEach(function (k) {
        var trung = tach(VUNG[k][1]).some(function (tu) { return tu.indexOf(q) === 0; });
        if (!trung) return;
        var cac = TINH.filter(function (t) { return t[1] === k; }).map(function (t) { return t[0]; });
        them(25, { t: VUNG[k][0], s: cac.length > 5 ? cac.slice(0, 4).join(", ") + " và các tỉnh khác" : cac.join(", "), v: VUNG[k][0] });
        cac.forEach(function (ten) {
          var t = TINH.filter(function (x) { return x[0] === ten; })[0];
          them(5, { t: ten, s: moTaTinh(t), v: ten });
        });
      });
    }
    kq.sort(function (a, b) { return b.d - a.d || a.i - b.i; });
    return kq.slice(0, 8);
  };

  var goiYHang = function (go) {
    var q = bo(go), qLien = q.replace(/ /g, "");
    if (!q) return HANG_GOC.concat([HANG_KHAC]);
    var kq = [];
    HANG_GOC.concat(HANG).forEach(function (h, i) {
      var d = khop(h.t, q, qLien) * 2;
      tach(h.k).forEach(function (k) { d = Math.max(d, khop(k, q, qLien)); });
      if (d) kq.push({ d: d, i: i, m: h });
    });
    kq.sort(function (a, b) { return b.d - a.d || a.i - b.i; });
    var out = kq.slice(0, 7).map(function (x) { return x.m; });
    var trungHet = out.some(function (m) { return bo(m.t) === q; });
    if (!trungHet) {
      out.push({ t: "Hàng khác: “" + go.trim() + "”", s: "Chưa có trong danh sách · T&T Cooltrans tư vấn nhiệt độ phù hợp", v: go.trim(), n: "khac", lop: "goi-y-ds__khac" });
    }
    return out;
  };

  /* ---------- đặt dải nhiệt độ khi chọn loại hàng ---------- */
  var datNhiet = function (input, n, chiOAn) {
    var form = input.form;
    if (!form) return;
    var an = form.querySelector('input[type="hidden"][name="nhiet"]');
    // khách gõ lại tên hàng: bỏ dải nhiệt đã chọn, trừ khi đã chọn "Hàng khác" (vẫn cần tư vấn)
    if (an && !(chiOAn && an.value === "khac")) an.value = n || "";
    if (chiOAn || !n) return;
    var r = form.querySelector('input[type="radio"][name="dai_nhiet"][value="' + n + '"]');
    if (r && !r.checked) {
      r.checked = true;
      r.dispatchEvent(new Event("input", { bubbles: true }));
      r.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  /* ---------- ô gõ có danh sách gợi ý (combobox) ---------- */
  var dem = 0;
  var gan = function (input) {
    var loai = input.getAttribute("data-goi-y");
    var tim = loai === "hang" ? goiYHang : goiYDiaDiem;
    var id = "goi-y-" + (++dem);
    var ds = document.createElement("ul");
    ds.id = id;
    ds.className = "goi-y-ds";
    ds.setAttribute("role", "listbox");
    ds.hidden = true;
    var nhan = input.labels && input.labels[0];
    if (nhan) { if (!nhan.id) nhan.id = id + "-nhan"; ds.setAttribute("aria-labelledby", nhan.id); }
    input.parentNode.appendChild(ds);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", id);
    input.setAttribute("autocomplete", "off");

    var muc = [], chon = -1, dangChon = false;
    var dong = function () {
      ds.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      chon = -1;
    };
    var danhDau = function (i) {
      var cac = ds.children;
      if (chon >= 0 && cac[chon]) cac[chon].setAttribute("aria-selected", "false");
      chon = i;
      var el = cac[i];
      if (!el) { input.removeAttribute("aria-activedescendant"); return; }
      el.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", el.id);
      if (el.offsetTop < ds.scrollTop) ds.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > ds.scrollTop + ds.clientHeight) ds.scrollTop = el.offsetTop + el.offsetHeight - ds.clientHeight;
    };
    var lay = function (i) {
      var m = muc[i];
      if (!m) return;
      input.value = m.v;
      if (m.nhacGo) input.placeholder = m.nhacGo;
      if (loai === "hang") datNhiet(input, m.n);
      dong();
      dangChon = true;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      dangChon = false;
    };
    var hien = function () {
      muc = tim(input.value);
      ds.innerHTML = "";
      if (!muc.length) { dong(); return; }
      muc.forEach(function (m, i) {
        var li = document.createElement("li");
        li.id = id + "-" + i;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");
        if (m.lop) li.className = m.lop;
        var b = document.createElement("b");
        b.textContent = m.t;
        li.appendChild(b);
        if (m.s) { var s = document.createElement("span"); s.textContent = m.s; li.appendChild(s); }
        li.addEventListener("mousedown", function (e) { e.preventDefault(); lay(i); });
        ds.appendChild(li);
      });
      chon = -1;
      ds.scrollTop = 0;
      ds.hidden = false;
      input.setAttribute("aria-expanded", "true");
    };

    input.addEventListener("input", function () {
      if (dangChon) return;
      if (loai === "hang") datNhiet(input, "", true);
      hien();
    });
    input.addEventListener("focus", function () { if (!input.value.trim()) hien(); });
    input.addEventListener("click", function () { if (ds.hidden) hien(); });
    input.addEventListener("blur", function () { setTimeout(dong, 100); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (ds.hidden) hien();
        danhDau(Math.min(chon + 1, muc.length - 1));
      } else if (e.key === "ArrowUp") {
        if (!ds.hidden) { e.preventDefault(); danhDau(Math.max(chon - 1, 0)); }
      } else if (e.key === "Enter") {
        if (!ds.hidden && chon >= 0) { e.preventDefault(); lay(chon); }
      } else if (e.key === "Escape") {
        if (!ds.hidden) { e.preventDefault(); dong(); }
      } else if (e.key === "Tab") {
        dong();
      }
    });
  };

  Array.prototype.forEach.call(document.querySelectorAll("input[data-goi-y]"), gan);
})();
