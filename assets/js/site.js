/* T&T Cooltrans — script dùng chung. Không dùng thư viện ngoài. */
(function () {
  "use strict";
  var TT = window.TT || {};
  var $ = function (s, g) { return (g || document).querySelector(s); };
  var $$ = function (s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); };
  var soVN = function (n) { return Math.round(n).toLocaleString("vi-VN"); };
  var doc = function (v) { var n = parseFloat(String(v || "").replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; };
  var suKien = function (ten, thamSo) { if (typeof window.gtag === "function") window.gtag("event", ten, thamSo || {}); };

  /* ---------- đầu trang đổi nền khi cuộn ---------- */
  var dauTrang = $(".dau-trang");
  if (dauTrang) {
    var capNhat = function () { dauTrang.classList.toggle("da-cuon", window.scrollY > 8); };
    window.addEventListener("scroll", capNhat, { passive: true });
    capNhat();
  }

  /* ---------- form báo giá đầy đủ ---------- */
  var form = $("#form-bao-gia");
  if (!form) return;
  var f = form.elements;
  var batDau = Date.now();   // gửi kèm thời gian điền form: máy tự gửi thường xong trong vài giây

  // điền sẵn từ thanh báo giá nhanh hoặc máy tính
  var thamSo = new URLSearchParams(location.search);
  if (thamSo.get("lay")) f.diem_lay.value = thamSo.get("lay");
  if (thamSo.get("giao")) f.diem_giao.value = thamSo.get("giao");
  if (thamSo.get("hang")) f.loai_hang.value = thamSo.get("hang");
  if (thamSo.get("kg")) f.khoi_luong.value = thamSo.get("kg");
  if (thamSo.get("m3")) f.the_tich.value = thamSo.get("m3");
  if (/^(dong|mat|khac)$/.test(thamSo.get("nhiet") || "")) {
    $$('input[name="dai_nhiet"]', form).forEach(function (r) { r.checked = r.value === thamSo.get("nhiet"); });
  }

  var homNay = function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  f.ngay_lay.min = homNay();
  f.han_giao.min = homNay();
  f.ngay_lay.addEventListener("change", function () { f.han_giao.min = f.ngay_lay.value || homNay(); });

  // khối lượng tính cước chỉ gửi kèm cho bộ phận báo giá, không hiện trên trang
  var tinhCuoc = function () {
    var kg = doc(f.khoi_luong.value), m3 = doc(f.the_tich.value);
    return Math.max(kg, m3 * 300);
  };

  var giaTri = function (ten) {
    var el = f[ten];
    if (!el) return "";
    if (el instanceof RadioNodeList || (el.length && el[0] && el[0].type === "radio")) {
      var c = $$('input[name="' + ten + '"]', form).filter(function (r) { return r.checked; })[0];
      return c ? c.value : "";
    }
    return String(el.value || "").trim();
  };
  var nhanNhiet = { dong: "Hàng đông −18°C", mat: "Hàng mát 2–8°C", khac: "Dải nhiệt khác, cần tư vấn" };
  var nhanHoaDon = { co: "Có", khong: "Không", chua_ro: "Chưa xác định" };

  var datLoi = function (ten, thongBao) {
    var o = form.querySelector('[data-o="' + ten + '"]');
    if (!o) return;
    o.classList.toggle("co-loi", !!thongBao);
    var l = $(".loi-o", o);
    if (l) l.textContent = thongBao || "";
    $$("input,select,textarea", o).forEach(function (i) {
      if (thongBao) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid");
    });
  };

  var kiemTra = function () {
    var loi = [];
    var can = function (ten, tb) { if (!giaTri(ten)) { datLoi(ten, tb); loi.push(ten); } else datLoi(ten, ""); };
    can("diem_lay", "Vui lòng nhập điểm lấy hàng.");
    can("diem_giao", "Vui lòng nhập điểm giao hàng.");
    can("loai_hang", "Vui lòng cho biết loại hàng.");
    can("dai_nhiet", "Vui lòng chọn dải nhiệt độ.");
    if (!doc(giaTri("khoi_luong"))) { datLoi("khoi_luong", "Vui lòng nhập khối lượng (kg)."); loi.push("khoi_luong"); } else datLoi("khoi_luong", "");
    var nl = giaTri("ngay_lay");
    if (!nl) { datLoi("ngay_lay", "Vui lòng chọn ngày lấy hàng."); loi.push("ngay_lay"); }
    else if (nl < homNay()) { datLoi("ngay_lay", "Ngày lấy hàng đã qua, vui lòng chọn lại."); loi.push("ngay_lay"); }
    else datLoi("ngay_lay", "");
    var hg = giaTri("han_giao");
    if (hg && nl && hg < nl) { datLoi("han_giao", "Hạn giao phải sau ngày lấy hàng."); loi.push("han_giao"); } else datLoi("han_giao", "");
    can("hoa_don", "Vui lòng chọn có cần hóa đơn hay không.");
    can("ho_ten", "Vui lòng nhập họ tên người liên hệ.");
    var dt = giaTri("dien_thoai").replace(/[\s.\-()]/g, "");
    if (!dt) { datLoi("dien_thoai", "Vui lòng nhập số điện thoại."); loi.push("dien_thoai"); }
    else if (!/^(\+?84|0)\d{9,10}$/.test(dt)) { datLoi("dien_thoai", "Số điện thoại chưa đúng, ví dụ 0912 345 678."); loi.push("dien_thoai"); }
    else datLoi("dien_thoai", "");
    var em = giaTri("email");
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { datLoi("email", "Email chưa đúng định dạng."); loi.push("email"); } else datLoi("email", "");
    if (!f.dong_y.checked) { datLoi("dong_y", "Vui lòng đánh dấu đồng ý để T&T Cooltrans được dùng thông tin này báo giá cho Quý khách."); loi.push("dong_y"); } else datLoi("dong_y", "");
    return loi;
  };

  form.addEventListener("input", function (e) {
    var o = e.target.closest("[data-o]");
    if (o && o.classList.contains("co-loi")) datLoi(o.getAttribute("data-o"), "");
  });

  var noiDung = function () {
    var dong = [
      "YÊU CẦU BÁO GIÁ – T&T Cooltrans",
      "Điểm lấy hàng: " + giaTri("diem_lay"),
      "Điểm giao hàng: " + giaTri("diem_giao"),
      "Loại hàng: " + giaTri("loai_hang"),
      "Dải nhiệt độ: " + (nhanNhiet[giaTri("dai_nhiet")] || ""),
      "Khối lượng: " + giaTri("khoi_luong") + " kg" + (giaTri("the_tich") ? " · Thể tích: " + giaTri("the_tich") + " m³" : ""),
      "Ngày lấy hàng: " + giaTri("ngay_lay").split("-").reverse().join("/") + (giaTri("han_giao") ? " · Hạn giao: " + giaTri("han_giao").split("-").reverse().join("/") : ""),
      "Cần hóa đơn GTGT: " + (nhanHoaDon[giaTri("hoa_don")] || ""),
      "",
      "Người liên hệ: " + giaTri("ho_ten") + (giaTri("cong_ty") ? " – " + giaTri("cong_ty") : ""),
      "Điện thoại: " + giaTri("dien_thoai") + (giaTri("email") ? " · Email: " + giaTri("email") : "")
    ];
    if (giaTri("ghi_chu")) dong.push("Ghi chú: " + giaTri("ghi_chu"));
    return dong.join("\n");
  };

  var hienKetQua = function (id) {
    form.hidden = true;
    $$(".ket-qua-gui").forEach(function (k) { k.classList.remove("hien"); });
    var kq = document.getElementById(id);
    kq.classList.add("hien");
    kq.setAttribute("tabindex", "-1");
    kq.focus();
    kq.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  var hienThuCong = function () {
    var text = noiDung();
    var guiLai = $("[data-gui-lai]");
    if (guiLai) guiLai.hidden = !TT.endpoint;
    if (!TT.endpoint) $("[data-ly-do]").textContent = "Form trực tuyến đang tạm ngưng. Quý khách vui lòng nhắn Zalo, gọi điện, hoặc gửi email với nội dung đã soạn sẵn bên dưới để được báo giá ngay.";
    $("[data-noi-dung]").textContent = text;
    var tieuDe = "Yêu cầu báo giá: " + giaTri("diem_lay") + " → " + giaTri("diem_giao") + " (" + giaTri("ho_ten") + ")";
    $("[data-mailto]").setAttribute("href", "mailto:" + (TT.email || "") + "?subject=" + encodeURIComponent(tieuDe) + "&body=" + encodeURIComponent(text));
    hienKetQua("ket-qua-thu-cong");
  };

  var nutSaoChep = $("[data-sao-chep]");
  if (nutSaoChep) nutSaoChep.addEventListener("click", function () {
    var text = $("[data-noi-dung]").textContent;
    var xong = function () { nutSaoChep.querySelector("span").textContent = "Đã sao chép"; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(xong, function () {});
    else { var r = document.createRange(); r.selectNodeContents($("[data-noi-dung]")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); xong(); }
  });

  // Gửi về Google Apps Script (README mục 4). Kiểu urlencoded là "yêu cầu đơn giản" nên không bị chặn CORS,
  // và đọc được trả lời {ok: true} để chắc chắn dòng đã ghi vào Google Sheet.
  var dangGui = false;
  var guiDi = function (nut) {
    if (dangGui) return;
    dangGui = true;
    var duLieu = new URLSearchParams();
    ["diem_lay", "diem_giao", "loai_hang", "khoi_luong", "the_tich", "ngay_lay", "han_giao", "ho_ten", "cong_ty", "dien_thoai", "email", "ghi_chu"].forEach(function (k) { duLieu.set(k, giaTri(k)); });
    duLieu.set("dai_nhiet", nhanNhiet[giaTri("dai_nhiet")] || "");
    duLieu.set("hoa_don", nhanHoaDon[giaTri("hoa_don")] || "");
    duLieu.set("khoi_luong_tinh_cuoc", Math.round(tinhCuoc()));
    duLieu.set("dong_y", f.dong_y.checked ? "co" : "");
    duLieu.set("chinh_sach", TT.chinh_sach || "");
    duLieu.set("t_dien", String(Date.now() - batDau));
    duLieu.set("trang", location.pathname);

    var chu = nut.querySelector("span"), chuCu = chu.textContent;
    nut.disabled = true;
    chu.textContent = "Đang gửi…";
    var huy = window.AbortController ? new AbortController() : null;
    var hen = setTimeout(function () { if (huy) huy.abort(); }, 25000);
    fetch(TT.endpoint, { method: "POST", body: duLieu, signal: huy ? huy.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (kq) {
        if (!kq || !kq.ok) throw new Error((kq && kq.loi) || "khong_ro");
        suKien("generate_lead", { method: "form" });
        hienKetQua("ket-qua-da-gui");
      })
      .catch(function () { suKien("form_loi"); hienThuCong(); })
      .then(function () { clearTimeout(hen); dangGui = false; nut.disabled = false; chu.textContent = chuCu; });
  };

  // Khi chưa gửi được: bấm "Nhắn Zalo" thì tự sao chép nội dung yêu cầu để khách dán ngay vào khung chat
  var zaloThuCong = $("#ket-qua-thu-cong [data-zalo]");
  if (zaloThuCong) zaloThuCong.addEventListener("click", function () {
    var text = $("[data-noi-dung]").textContent;
    if (text && navigator.clipboard) navigator.clipboard.writeText(text).then(function () {
      if (nutSaoChep) nutSaoChep.querySelector("span").textContent = "Đã sao chép, dán vào Zalo";
    }, function () {});
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var baoLoi = $(".bao-loi", form);
    baoLoi.classList.remove("hien");
    if (giaTri("website")) return; // ô bẫy: người thật không thấy ô này
    var loi = kiemTra();
    if (loi.length) {
      baoLoi.textContent = loi.length === 1 && loi[0] === "dong_y"
        ? "Vui lòng đánh dấu ô đồng ý ở cuối form để gửi yêu cầu."
        : "Còn " + loi.length + " mục cần điền hoặc sửa. Vui lòng xem các ô được đánh dấu đỏ.";
      baoLoi.classList.add("hien");
      var dau = form.querySelector('[data-o="' + loi[0] + '"] input, [data-o="' + loi[0] + '"] select, [data-o="' + loi[0] + '"] textarea');
      if (dau) dau.focus();
      return;
    }
    if (!TT.endpoint) { suKien("generate_lead", { method: "thu_cong" }); hienThuCong(); return; }
    guiDi($('button[type="submit"]', form));
  });

  var nutGuiLai = $("[data-gui-lai]");
  if (nutGuiLai) nutGuiLai.addEventListener("click", function () { guiDi(nutGuiLai); });
})();

/* Bản đồ tuyến: rê chuột vào tên vùng thì làm nổi các tỉnh của vùng đó trên bản đồ */
(function () {
  "use strict";
  document.querySelectorAll(".ban-do").forEach(function (bd) {
    bd.querySelectorAll(".ban-do__vung li").forEach(function (li) {
      var cac = bd.querySelectorAll('svg [data-vung="' + li.getAttribute("data-vung") + '"]');
      function bat(co) { cac.forEach(function (el) { el.classList.toggle("sang", co); }); }
      li.addEventListener("mouseenter", function () { bat(true); });
      li.addEventListener("mouseleave", function () { bat(false); });
    });
  });
})();

/* Video đầu trang chủ: chỉ tải khi người xem không tắt chuyển động và không bật tiết kiệm dữ liệu.
   Máy tính lấy bản Full HD 16:9, điện thoại lấy bản vuông dựng riêng (khung hình đầu trang điện thoại gần vuông,
   cắt từ bản ngang sẽ bị phóng to và mờ). Trình duyệt nào giải được HEVC thì dùng HEVC (nét hơn ở cùng dung lượng),
   còn lại dùng H.264. Tự dừng khi cuộn khỏi màn hình, có nút tạm dừng.
   Trang tải xong (ảnh, chữ, form) mới bắt đầu tải video, trong lúc đó hiện ảnh poster; mạng 2G thì giữ poster. */
(function () {
  "use strict";
  var v = document.querySelector(".dau-lon__video");
  if (!v) return;
  var nho = window.matchMedia("(max-width: 640px)").matches;
  if (nho && v.getAttribute("data-poster-nho")) v.poster = v.getAttribute("data-poster-nho");
  var giamChuyenDong = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mang = navigator.connection || {};
  var tietKiem = mang.saveData || /2g$/.test(mang.effectiveType || "");
  if (giamChuyenDong || tietKiem) return;              // giữ ảnh poster
  var loai = nho ? "data-video-nho" : "data-video-lon";
  var h264 = v.getAttribute(loai), hevc = v.getAttribute(loai + "-hevc");
  var coHevc = hevc && v.canPlayType && v.canPlayType('video/mp4; codecs="hvc1.1.6.L120.B0"') === "probably";
  var daNap = false, trongKhung = true;
  function nap() {                                     // gọi sau khi trang đã tải xong
    if (daNap) return; daNap = true;
    v.src = coHevc ? hevc : h264;
    if (trongKhung && !nguoiDung) phat();
  }
  if (document.readyState === "complete") setTimeout(nap, 200);
  else window.addEventListener("load", function () { setTimeout(nap, 200); });
  v.addEventListener("error", function () {            // HEVC báo hỗ trợ nhưng không giải được: quay về H.264
    if (v.src.indexOf("-hevc.mp4") > -1) { v.src = h264; if (!nguoiDung) phat(); }
  });
  var nut = document.querySelector(".dau-lon__dung");
  var nguoiDung = false;                               // người xem đã bấm dừng thì không tự phát lại
  function phat() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function capNhatNut() {
    if (!nut) return;
    nut.hidden = false;
    nut.classList.toggle("dang-dung", v.paused);
    nut.setAttribute("aria-label", v.paused ? "Phát video" : "Tạm dừng video");
  }
  v.addEventListener("play", capNhatNut);
  v.addEventListener("pause", capNhatNut);
  if (nut) nut.addEventListener("click", function () {
    if (v.paused) { nguoiDung = false; phat(); } else { nguoiDung = true; v.pause(); }
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (ds) {
      ds.forEach(function (d) {
        trongKhung = d.isIntersecting;
        if (d.isIntersecting) { if (daNap && !nguoiDung) phat(); } else if (!v.paused) v.pause();
      });
    }, { threshold: 0.15 }).observe(v);
  }
})();

/* Video quy trình (trang Dịch vụ): 7 bước bên cạnh đi theo video. Bước đang chiếu được tô nền, mở phần mô tả,
   vạch dưới chạy theo tiến độ; bấm vào một bước để xem đúng đoạn đó. Chỉ tải video khi cuộn tới, tự phát khi thấy
   ít nhất 40% khung và dừng khi cuộn đi. Tắt chuyển động hoặc tiết kiệm dữ liệu thì giữ poster, bấm mới phát.
   HEVC nếu trình duyệt giải được, không thì H.264. Mốc giây của từng bước nằm ở data-giay, khớp SCENE_START
   trong cong-cu/video-quy-trinh/video.html; data-het là giây kết thúc bước cuối. */
(function () {
  "use strict";
  var v = document.querySelector(".qt-video__phim");
  var ol = document.querySelector(".qt-video .tien-trinh");
  if (!v || !ol) return;
  var muc = Array.prototype.slice.call(ol.children);
  var moc = muc.map(function (li) { return parseFloat(li.getAttribute("data-giay")); });
  var het = parseFloat(ol.getAttribute("data-het"));
  var nut = v.parentNode.querySelector(".qt-video__nut");
  var giamChuyenDong = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tietKiem = navigator.connection && navigator.connection.saveData;
  var tuPhat = !giamChuyenDong && !tietKiem;
  var h264 = v.getAttribute("data-src"), hevc = v.getAttribute("data-src-hevc");
  var nguoiDung = false, trongKhung = false, muonPhat = false, cho = null, dang = -1, raf = 0;
  ol.classList.add("tien-trinh--dong-bo");

  function nap() {
    if (v.getAttribute("src")) return;
    var coHevc = hevc && v.canPlayType && v.canPlayType('video/mp4; codecs="hvc1.1.6.L120.B0"') === "probably";
    v.src = coHevc ? hevc : h264;
  }
  var khung = v.parentNode;
  /* Điện thoại chặn tự phát (iPhone ở chế độ nguồn điện thấp, trình duyệt trong Zalo/Facebook, tắt chuyển động,
     tiết kiệm dữ liệu): hiện nút phát lớn giữa video để người xem biết bấm vào là xem được. */
  function canBam(co) { khung.classList.toggle("can-bam", co); }
  function phat() {
    muonPhat = true; nap();
    var p = v.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") canBam(true); });
  }
  function chon(i) {
    if (i === dang) return;
    if (dang > -1) { muc[dang].classList.remove("dang-chieu"); muc[dang].removeAttribute("aria-current"); }
    muc[i].classList.add("dang-chieu"); muc[i].setAttribute("aria-current", "step");
    dang = i;
  }
  function capNhat() {
    if (cho !== null) return;                          // đang chờ tải để nhảy tới bước vừa bấm
    var t = v.currentTime, i = 0;
    for (var k = 0; k < moc.length; k++) if (t >= moc[k] - 0.05) i = k;
    var cuoi = i + 1 < moc.length ? moc[i + 1] : het;
    chon(i);
    muc[i].style.setProperty("--td", Math.max(0, Math.min(1, (t - moc[i]) / (cuoi - moc[i]))).toFixed(3));
  }
  function vong() { capNhat(); raf = v.paused ? 0 : window.requestAnimationFrame(vong); }
  function capNhatNut() {
    if (!nut) return;
    nut.classList.toggle("dang-dung", v.paused);
    nut.setAttribute("aria-label", v.paused ? "Phát video" : "Tạm dừng video");
  }
  function batTat() { if (v.paused) { nguoiDung = false; phat(); } else { nguoiDung = true; muonPhat = false; v.pause(); } }

  v.addEventListener("error", function () {          // HEVC báo hỗ trợ nhưng không giải được: quay về H.264
    if (v.src.indexOf("-hevc.mp4") > -1) { v.src = h264; if (muonPhat) phat(); }
  });
  v.addEventListener("loadedmetadata", function () { if (cho !== null) { v.currentTime = cho; cho = null; } });
  v.addEventListener("play", function () { canBam(false); capNhatNut(); if (!raf) raf = window.requestAnimationFrame(vong); });
  v.addEventListener("pause", capNhatNut);
  v.addEventListener("seeked", capNhat);
  v.addEventListener("timeupdate", function () { if (!raf) capNhat(); });
  v.addEventListener("click", batTat);
  if (nut) nut.addEventListener("click", batTat);

  muc.forEach(function (li, i) {
    var b = li.querySelector(".tien-trinh__tua");
    if (!b) return;
    b.setAttribute("aria-label", "Xem bước " + (i + 1) + " trong video: " + b.textContent);
    b.addEventListener("click", function () {
      chon(i); li.style.setProperty("--td", "0");
      if (v.readyState >= 1) v.currentTime = moc[i]; else cho = moc[i];
      if (trongKhung) { nguoiDung = false; phat(); }   // video đang trong màn hình thì phát luôn đoạn đó
    });
  });
  chon(0);
  if (!tuPhat) canBam(true);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (ds) {
      ds.forEach(function (d) {
        trongKhung = d.isIntersecting;
        if (trongKhung) { if (tuPhat && !nguoiDung) phat(); } else if (!v.paused) v.pause();
      });
    }, { threshold: 0.4 }).observe(v);
  } else { trongKhung = true; if (tuPhat) phat(); }
})();

/* Nút liên hệ nổi: mở bảng chọn số thì đóng bảng kia; bấm ra ngoài hoặc phím Esc để đóng.
   Có Google Analytics thì ghi sự kiện "lien_he" (kenh: zalo, goi, facebook; vi_tri: nut_noi) để đo chuyển đổi.
   Link Zalo, số gọi, email, Fanpage nằm trong trang (nút, chân trang, trang Liên hệ) cũng ghi "lien_he"
   với vi_tri: trong_trang hoặc chan_trang, nên đếm đủ mọi lượt bấm Zalo dù khách bấm ở đâu. */
(function () {
  "use strict";
  var cum = document.querySelector(".lhn");
  if (!cum) return;
  var ds = Array.prototype.slice.call(cum.querySelectorAll(".lhn__muc"));
  function dongHet(tru) { ds.forEach(function (d) { if (d !== tru) d.open = false; }); }
  ds.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) dongHet(d); }); });
  document.addEventListener("click", function (e) { if (!cum.contains(e.target)) dongHet(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    ds.forEach(function (d) { if (d.open) { d.open = false; d.querySelector("summary").focus(); } });
  });
  cum.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-kenh]") : null;
    if (!a) return;
    if (typeof window.gtag === "function") window.gtag("event", "lien_he", { kenh: a.getAttribute("data-kenh"), vi_tri: "nut_noi" });
    dongHet(null);
  });
  document.addEventListener("click", function (e) {
    if (typeof window.gtag !== "function") return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.closest(".lhn")) return;               // nút nổi đã ghi ở trên
    var h = a.getAttribute("href");
    var kenh = /^https?:\/\/(www\.)?zalo\.me\//.test(h) ? "zalo" : /^tel:/.test(h) ? "goi" : /^mailto:/.test(h) ? "email"
      : /facebook\.com|fb\.com/.test(h) ? "facebook" : "";
    if (!kenh) return;
    window.gtag("event", "lien_he", { kenh: kenh, vi_tri: a.closest("footer") ? "chan_trang" : "trong_trang" });
  });
})();

/* Video thực tế trong khảm ảnh: chỉ tải khi cuộn tới, tự phát khi thấy ít nhất 40% khung và dừng khi cuộn đi.
   Người xem tắt chuyển động hoặc bật tiết kiệm dữ liệu thì giữ ảnh poster, bấm nút mới tải và phát.
   Đã bấm dừng thì không tự phát lại. */
(function () {
  "use strict";
  var ds = document.querySelectorAll(".kham__video");
  if (!ds.length) return;
  var giamChuyenDong = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tietKiem = navigator.connection && navigator.connection.saveData;
  var tuPhat = !giamChuyenDong && !tietKiem;
  Array.prototype.forEach.call(ds, function (v) {
    var nut = v.parentNode.querySelector(".kham__dung");
    var nguoiDung = false;
    function canBam(co) { v.parentNode.classList.toggle("can-bam", co); }
    function phat() {
      if (!v.getAttribute("src")) v.src = v.getAttribute("data-src");
      var p = v.play();
      if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") canBam(true); });
    }
    function capNhatNut() {
      if (!nut) return;
      nut.classList.toggle("dang-dung", v.paused);
      nut.setAttribute("aria-label", v.paused ? "Phát video" : "Tạm dừng video");
    }
    v.addEventListener("play", function () { canBam(false); capNhatNut(); });
    v.addEventListener("pause", capNhatNut);
    function batTat() { if (v.paused) { nguoiDung = false; phat(); } else { nguoiDung = true; v.pause(); } }
    if (nut) nut.addEventListener("click", batTat);
    v.addEventListener("click", batTat);
    if (!tuPhat) { canBam(true); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (dsQuan) {
        dsQuan.forEach(function (d) { if (d.isIntersecting) { if (!nguoiDung) phat(); } else if (!v.paused) v.pause(); });
      }, { threshold: 0.4 }).observe(v);
    } else phat();
  });
})();

/* Nút liên hệ đặt trong trang (data-mo-lhn="zalo" hoặc "goi"): khi có nhiều số thì mở bảng chọn số của nút nổi
   thay vì mở thẳng số đầu. Chỉ có một số thì để đường link mở như bình thường. Đặt sau khối nút nổi để
   trình nghe "bấm ra ngoài thì đóng bảng" của khối đó chạy trước. */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-mo-lhn]") : null;
    if (!a) return;
    var tom = document.querySelector(".lhn__muc > .lhn__nut--" + a.getAttribute("data-mo-lhn"));
    if (!tom) return;
    e.preventDefault();
    var d = tom.parentNode;
    d.open = true;
    var dau = d.querySelector(".lhn__bang a");
    if (dau) dau.focus();
  });
})();

/* Băng-rôn ảnh chạy đầu trang Cam kết: tự chuyển mỗi 5 giây, vuốt, bấm chấm hoặc mũi tên để chuyển.
   Dừng khi rê chuột hoặc focus vào, khi tab bị ẩn; người xem tắt chuyển động thì không tự chuyển.
   Ảnh không đang hiện được ẩn khỏi trình đọc màn hình và phím Tab. */
(function () {
  "use strict";
  var khoi = document.querySelector(".bang-ron");
  if (!khoi) return;
  var khung = khoi.querySelector(".bang-ron__khung"), ray = khoi.querySelector(".bang-ron__ray");
  var ds = Array.prototype.slice.call(ray.children), n = ds.length, i = 0, hen = null, giu = false;
  var giam = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cham = khoi.querySelector(".bang-ron__cham");
  var nutCham = ds.map(function (_, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Ảnh " + (k + 1) + " / " + n);
    b.addEventListener("click", function () { den(k); });
    cham.appendChild(b);
    return b;
  });
  function chay() {
    clearTimeout(hen);
    if (giam || giu || document.hidden) return;
    hen = setTimeout(function () { den(i + 1); }, 5000);
  }
  function den(k) {
    i = (k + n) % n;
    ray.style.transform = "translateX(" + (-100 * i) + "%)";
    ds.forEach(function (s, j) {
      var hien = j === i;
      s.setAttribute("aria-hidden", hien ? "false" : "true");
      if ("inert" in s) s.inert = !hien;
      var a = s.querySelector("a");
      if (a) a.tabIndex = hien ? 0 : -1;
    });
    nutCham.forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });
    chay();
  }
  khoi.querySelector(".bang-ron__mui--truoc").addEventListener("click", function () { den(i - 1); });
  khoi.querySelector(".bang-ron__mui--sau").addEventListener("click", function () { den(i + 1); });
  var x0 = null, y0 = 0;
  khung.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  khung.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) den(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  khoi.addEventListener("mouseenter", function () { giu = true; chay(); });
  khoi.addEventListener("mouseleave", function () { giu = false; chay(); });
  khoi.addEventListener("focusin", function () { giu = true; chay(); });
  khoi.addEventListener("focusout", function (e) { if (!khoi.contains(e.relatedTarget)) { giu = false; chay(); } });
  document.addEventListener("visibilitychange", chay);
  // tải trước các ảnh sau khi trang đã tải xong, để chuyển ảnh không bị khoảng trống
  window.addEventListener("load", function () {
    ds.forEach(function (s) { var im = s.querySelector("img"); if (im && im.loading === "lazy") im.loading = "eager"; });
  });
  den(0);
})();

/* Trang chủ, mục chuyên tuyến: danh sách tuyến dạng tab (bấm hoặc dùng phím mũi tên), làm nổi vùng tương ứng trên bản đồ,
   đánh dấu cột "hôm nay", tính "chuyến xuất phát kế tiếp" của từng tuyến theo data-thu (bỏ qua ngày tạm nghỉ trong
   data-nghi, lấy từ site.json), và đo vị trí 4 chặng của hành trình để xe nhỏ dừng đúng từng chặng. */
(function () {
  "use strict";
  var muc = document.getElementById("chuyen-tuyen");
  if (!muc) return;
  var moi = function (s, g) { return Array.prototype.slice.call((g || muc).querySelectorAll(s)); };
  var hai = function (n) { return (n < 10 ? "0" : "") + n; };
  var nay = new Date();

  var THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var lich = muc.querySelector(".ct-lich");
  var nghi = ((lich && lich.getAttribute("data-nghi")) || "").split(/[\s,;]+/).filter(Boolean);
  moi("[data-ke-tiep][data-thu]").forEach(function (o) {
    var ngayXe = o.getAttribute("data-thu").split(",").map(Number);
    for (var i = 1; i <= 21; i++) {
      var d = new Date(nay.getFullYear(), nay.getMonth(), nay.getDate() + i);
      if (ngayXe.indexOf(d.getDay()) >= 0 && nghi.indexOf(hai(d.getDate()) + "/" + hai(d.getMonth() + 1) + "/" + d.getFullYear()) < 0) {
        o.textContent = THU[d.getDay()] + ", " + d.getDate() + "/" + (d.getMonth() + 1);
        break;
      }
    }
  });
  moi('.ct-dong__ngay [data-thu="' + nay.getDay() + '"]').forEach(function (o) { o.classList.add("hom-nay"); });

  var tabs = moi('[role="tab"]');
  var bd = muc.querySelector(".ban-do");
  function chon(t, layFocus) {
    tabs.forEach(function (b) {
      var co = b === t;
      b.setAttribute("aria-selected", co ? "true" : "false");
      b.tabIndex = co ? 0 : -1;
      var p = document.getElementById(b.getAttribute("aria-controls"));
      if (p) p.hidden = !co;
    });
    if (layFocus) t.focus();
    if (!bd) return;
    var vung = (t.getAttribute("data-vung") || "").split(" ");
    var trong = function (el) { return vung.indexOf(el.getAttribute("data-vung")) >= 0; };
    moi("svg [data-vung]", bd).forEach(function (el) { el.classList.toggle("chon", trong(el)); });
    moi(".ban-do__vung li", bd).forEach(function (li) { li.classList.toggle("chon", trong(li)); });
    bd.classList.add("co-chon");
  }
  var PHIM = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      chon(t);
      if (typeof window.gtag === "function") window.gtag("event", "chon_tuyen", { tuyen: t.querySelector(".ct-dong__ten").textContent });
    });
    t.addEventListener("keydown", function (e) {
      var j = PHIM[e.key] ? i + PHIM[e.key] : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      chon(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) chon(tabs[0]);

  var ht = muc.querySelector(".ct-ht__duong");
  function doHanhTrinh() {
    if (!ht) return;
    var cac = ht.querySelectorAll("li");
    if (!cac.length) return;
    var x = [];
    Array.prototype.forEach.call(cac, function (li, k) {
      x.push(li.offsetLeft + li.offsetWidth / 2);
      ht.style.setProperty("--x" + (k + 1), (x[k] - 13) + "px");
      ht.style.setProperty("--y" + (k + 1), (li.offsetTop - 3) + "px");
    });
    ht.style.setProperty("--ht-x1", x[0] + "px");
    ht.style.setProperty("--ht-ngang", (x[x.length - 1] - x[0]) + "px");
    ht.style.setProperty("--ht-dai", (cac[cac.length - 1].offsetTop - cac[0].offsetTop) + "px");
  }
  doHanhTrinh();
  window.addEventListener("resize", doHanhTrinh);
  window.addEventListener("load", doHanhTrinh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(doHanhTrinh);
})();
