// modules/selected-alert-files.js
var e = (e, t) => Array.from({ length: Math.ceil(e.length / t) }, (n, r) => e.slice(r * t, (r + 1) * t)), t = (e, t, n) => new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("canvas encode")), t, n)), n = (e) => new TextEncoder().encode(e);
function r({ labels: e, rows: t }) {
	return [[...e], ...t.map((e) => [
		e.name,
		e.date,
		...e.values
	])];
}
function i(e, t, n, r, i) {
	let a = 1240, o = 206 + Math.max(0, Math.ceil(e.labels.slice(2).length / 2) - 2) * 61, s = document.createElement("canvas");
	s.width = a, s.height = i ? 1754 : 154 + t.length * (o + 16) + 28;
	let c = s.getContext("2d");
	if (!c) throw Error("canvas unavailable");
	let l = 1176, u = e.dir === "rtl", d = u ? l : 64, f = 1152, p = (t, n, r, { size: i = 28, weight: a = "400", color: o = "#183543", dir: s = e.dir, align: l = u ? "right" : "left", max: d = 1112 } = {}) => {
		c.font = `${a} ${i}px Arial, sans-serif`, c.direction = s, c.textAlign = l, c.fillStyle = o, c.fillText(String(t), n, r, d);
	};
	return c.fillStyle = "#ffffff", c.fillRect(0, 0, a, s.height), c.fillStyle = "#143843", c.fillRect(0, 0, a, 123), p(e.title, d, 62, {
		size: 43,
		weight: "700",
		color: "#ffffff"
	}), p(e.displayPeriod ?? e.rows[0].date, d, 99, {
		dir: "ltr",
		size: 23,
		color: "#e8f2f5"
	}), r > 1 && p(`${n + 1} / ${r}`, u ? 64 : l, 99, {
		dir: "ltr",
		align: u ? "left" : "right",
		size: 22,
		color: "#e8f2f5"
	}), t.forEach((t, n) => {
		let r = 154 + n * (o + 16), i = 1112;
		c.fillStyle = "#f3f9fb", c.fillRect(64, r, i, o), c.strokeStyle = "#bed3dc", c.lineWidth = 2, c.strokeRect(64, r, i, o);
		let a = u ? 88 : f, s = u ? "left" : "right";
		p(t.name, u ? f : 88, r + 48, {
			size: 34,
			weight: "700",
			dir: /^[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(t.name.trim()) ? "rtl" : "ltr",
			max: 792
		}), p(e.labels[1], a, r + 29, {
			align: s,
			size: 19,
			color: "#375666",
			max: 250
		}), p(t.date, a, r + 55, {
			dir: /^[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(String(t.date).trim()) ? "rtl" : "ltr",
			align: s,
			size: 24,
			max: 250
		});
		for (let n = 0; n < t.values.length; n++) {
			let i = n % 2 * 532, a = u ? f - i : 88 + i, o = r + 85 + Math.floor(n / 2) * 61;
			p(e.labels[n + 2], a, o, {
				size: 23,
				color: "#375666",
				max: 520
			}), p(t.values[n], a, o + 33, {
				size: 29,
				weight: "700",
				max: 520
			});
		}
	}), s;
}
async function a(e) {
	if (!e.length) throw Error("no pages");
	let t = [n("%PDF-1.4\n%"), new Uint8Array([
		226,
		227,
		207,
		211,
		10
	])], r = t.reduce((e, t) => e + t.length, 0), i = [0];
	function a(e) {
		let i = typeof e == "string" ? n(e) : e;
		t.push(i), r += i.byteLength;
	}
	function o(e, ...t) {
		i[e] = r, a(`${e} 0 obj\n`), t.forEach(a), a("\nendobj\n");
	}
	o(1, "<< /Type /Catalog /Pages 2 0 R >>"), o(2, `<< /Type /Pages /Count ${e.length} /Kids [${e.map((e, t) => `${3 + t * 3} 0 R`).join(" ")}] >>`);
	for (let [t, { image: r, width: i, height: a }] of e.entries()) {
		let e = 3 + t * 3, s = "q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n", c = new Uint8Array(await r.arrayBuffer());
		o(e, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${e + 2} 0 R >> >> /Contents ${e + 1} 0 R >>`), o(e + 1, `<< /Length ${n(s).length} >>\nstream\n`, s, "endstream"), o(e + 2, `<< /Type /XObject /Subtype /Image /Width ${i} /Height ${a} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${c.length} >>\nstream\n`, c, "\nendstream");
	}
	let s = r;
	a(`xref\n0 ${i.length}\n0000000000 65535 f \n`);
	for (let e of i.slice(1)) a(`${String(e).padStart(10, "0")} 00000 n \n`);
	return a(`trailer\n<< /Size ${i.length} /Root 1 0 R >>\nstartxref\n${s}\n%%EOF\n`), new Blob(t, { type: "application/pdf" });
}
async function o(n, o, s) {
	if (!o.rows.length || o.rows.length > 140 || o.labels.length < 3 || o.labels.length > 22) throw RangeError("dataset size");
	if (o.rows.some((e) => e.values.length + 2 !== o.labels.length)) throw Error("unapproved export shape");
	if (!s()) return [];
	let c = String(o.fileDate || o.rows[0].date).replace(/[^0-9A-Za-z-]+/g, "-").slice(0, 35), l = `${o.baseName || "today-alerts"}-${c}`;
	if (n === "xlsx") {
		let e = await import("./sheet-export-xlsx-cnWIM5K1.js");
		if (!s()) return [];
		let t = e.utils.aoa_to_sheet(r(o));
		t["!cols"] = o.labels.map((e, t) => ({ wch: t === 0 ? 36 : t === 1 ? 15 : 25 }));
		let n = e.utils.book_new();
		e.utils.book_append_sheet(n, t, o.baseName ? "Selected records" : "Today alerts");
		let i = e.write(n, {
			bookType: "xlsx",
			type: "array"
		});
		return [new File([i], l + ".xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })];
	}
	if (!["png", "pdf"].includes(n)) throw Error("unknown file format");
	let u = [], d = e(o.rows, Math.min(7, Math.floor(1560 / (222 + Math.max(0, Math.ceil(o.labels.slice(2).length / 2) - 2) * 61))));
	for (let [e, r] of d.entries()) {
		if (!s()) return [];
		let a = i(o, r, e, d.length, n === "pdf");
		n === "pdf" ? u.push({
			width: a.width,
			height: a.height,
			image: await t(a, "image/jpeg", .91)
		}) : u.push(new File([await t(a, "image/png")], `${l}${d.length > 1 ? `-${e + 1}` : ""}.png`, { type: "image/png" })), a.width = 1, a.height = 1;
	}
	return s() ? n === "pdf" ? [new File([await a(u)], l + ".pdf", { type: "application/pdf" })] : u : [];
}
// modules/alert-export-controls.js
var s = {
	ar: {
		intro: "حدّد البطاقات، وبعدها اختار صيغة الملف. المحدد فقط يدخل في الملف. مفيش إرسال تلقائي.",
		buttons: [
			"جهّز صورة PNG",
			"جهّز PDF",
			"جهّز Excel"
		],
		preparing: "جارٍ تجهيز الملف…",
		ready: "الملف جاهز. اختار المشاركة من الجهاز أو نزّله.",
		fallback: "مشاركة الملف من الجهاز غير متاحة هنا. تقدر تنزّله.",
		download: "تنزيل",
		share: "مشاركة من الجهاز",
		failure: "تعذرت المشاركة. تقدر تنزّل نفس الملف.",
		bad: "تعذّر تجهيز الملف. جرّب الطباعة أو قلّل عدد البطاقات.",
		limit: "اختار ١٤٠ بطاقة أو أقل في المرة الواحدة. الطباعة ما زالت متاحة.",
		cancel: "أُغلقت قائمة المشاركة. الملف ما زال جاهزًا.",
		labels: ["المندوب", "اليوم"]
	},
	en: {
		intro: "Select cards, then choose a file format. Only selected cards are included. Nothing is sent automatically.",
		buttons: [
			"Prepare PNG",
			"Prepare PDF",
			"Prepare Excel"
		],
		preparing: "Preparing file…",
		ready: "File ready. Share from this device or download it.",
		fallback: "File sharing is unavailable here. You can download the file.",
		download: "Download",
		share: "Share from device",
		failure: "Sharing failed. You can download the same file.",
		bad: "Could not prepare the file. Try printing or selecting fewer cards.",
		limit: "Select up to 140 cards at a time. Printing remains available.",
		cancel: "Share picker closed. The file is still available.",
		labels: ["Courier", "Day"]
	},
	ur: {
		intro: "کارڈ اور فائل کی قسم منتخب کریں۔ صرف منتخب کارڈ شامل ہوں گے۔ کچھ خودکار نہیں بھیجا جاتا۔",
		buttons: [
			"PNG تیار کریں",
			"PDF تیار کریں",
			"Excel تیار کریں"
		],
		preparing: "فائل تیار ہو رہی ہے…",
		ready: "فائل تیار ہے۔ شیئر یا ڈاؤن لوڈ کریں۔",
		fallback: "اس آلے پر شیئر نہیں ہو سکتی۔ فائل ڈاؤن لوڈ کریں۔",
		download: "ڈاؤن لوڈ",
		share: "آلے سے شیئر کریں",
		failure: "فائل شیئر نہیں ہو سکی۔ یہی فائل ڈاؤن لوڈ کریں۔",
		bad: "فائل تیار نہیں ہوئی۔ کم کارڈ منتخب کریں یا پرنٹ کریں۔",
		limit: "ایک بار میں 140 تک کارڈ منتخب کریں۔ پرنٹ دستیاب ہے۔",
		cancel: "شیئر مینو بند ہوگیا۔ فائل دستیاب ہے۔",
		labels: ["کورئیر", "دن"]
	}
};
function c(e) {
	return s[e] ?? s.ar;
}
function l(e, t) {
	let n = document.createElement(e);
	return t && (n.textContent = t), n;
}
function u(e) {
	let t = l("button", e);
	return t.type = "button", t;
}
function d(e) {
	try {
		return typeof navigator.share == "function" && typeof navigator.canShare == "function" && navigator.canShare({ files: e });
	} catch {
		return !1;
	}
}
function f(e) {
	let t = URL.createObjectURL(e), n = l("a");
	n.href = t, n.download = e.name, document.body.append(n), n.click(), n.remove(), setTimeout(() => URL.revokeObjectURL(t), 15e3);
}
function p({ lang: e, active: t, count: n, snapshot: r }) {
	let i = c(e), a = l("div"), s = l("div"), p = l("div"), m = l("p");
	a.className = "alert-screen-only alert-file-tools", s.className = p.className = "alert-file-actions", m.setAttribute("role", "status"), m.className = "muted alert-file-status";
	let h = [], g = 0;
	function _() {
		g++, p.replaceChildren(), m.textContent = "", h.forEach((e) => {
			e.disabled = !n();
		});
	}
	for (let [e, c] of [
		"png",
		"pdf",
		"xlsx"
	].entries()) {
		let l = u(i.buttons[e]);
		l.dataset.alertPrepare = c, h.push(l), s.append(l), l.addEventListener("click", async () => {
			if (!t() || !n()) return;
			_();
			let e = g, s = () => e === g && a.isConnected && t(), l = r(i.labels);
			m.textContent = i.preparing;
			try {
				let e = await o(c, l, s);
				if (!s() || !e.length) return;
				let t = d(e), n = u(i.share);
				n.dataset.alertShare = "", t && p.append(n), n.addEventListener("click", () => {
					if (s() && !n.disabled) {
						if (!d(e)) m.textContent = i.fallback, n.hidden = !0;
						else {
							n.disabled = !0;
							try {
								Promise.resolve(navigator.share({
									files: e,
									title: l.title
								})).catch((e) => {
									s() && (m.textContent = e?.name === "AbortError" ? i.cancel : i.failure);
								}).finally(() => {
									s() && (n.disabled = !1);
								});
							} catch (e) {
								s() && (n.disabled = !1, m.textContent = e?.name === "AbortError" ? i.cancel : i.failure);
							}
						}
					}
				}), e.forEach((t, n) => {
					let r = u(`${i.download} ${c.toUpperCase()}${e.length > 1 ? ` ${n + 1}` : ""}`);
					r.dataset.alertDownload = c, r.addEventListener("click", () => {
						s() && f(t);
					}), p.append(r);
				}), m.textContent = t ? i.ready : i.fallback;
			} catch (e) {
				s() && (m.textContent = e instanceof RangeError ? i.limit : i.bad);
			}
		});
	}
	return a.append(s, p, m), _(), {
		container: a,
		clear: _
	};
}
// modules/selected-dataset-export.js
var m = (e, t, n) => {
	let r = document.createElement(t);
	return n && (r.textContent = n), e.append(r), r;
};
function h(e, t) {
	let n = document.createElement("article");
	if (n.className = "selected-dataset-print-sheet", n.dir = e.dir, e.key && (n.dataset.sheetPickerPrint = e.key), t) t(n);
	else {
		m(n, "h1", e.title);
		let t = m(n, "table"), r = m(m(t, "thead"), "tr"), i = m(t, "tbody");
		e.labels.forEach((e) => {
			let t = m(r, "th", e);
			t.scope = "col";
		}), e.rows.forEach((e) => {
			let t = m(i, "tr");
			[
				e.name,
				e.date,
				...e.values
			].forEach((e) => m(t, "td", e));
		});
	}
	if (document.querySelector(".selected-dataset-print-sheet")) return;
	let r, i = () => {
		clearTimeout(r), delete document.body.dataset.selectedDatasetPrinting, n.remove(), window.removeEventListener("afterprint", i);
	};
	document.body.append(n), document.body.dataset.selectedDatasetPrinting = "1", window.addEventListener("afterprint", i, { once: !0 }), r = setTimeout(i, 6e4);
	try {
		window.print();
	} catch (e) {
		throw i(), e;
	}
}
// modules/export-picker.js
var g = {
	ar: {
		print: "طباعة",
		share: "مشاركة",
		printTitle: "اختار اللي عايز تطبعه",
		shareTitle: "اختار اللي عايز تشاركه",
		cancel: "إغلاق",
		pick: "اختار بطاقة أو أكتر. محدش هيستلم حاجة تلقائيًا.",
		count: (e) => `المحدد: ${e}`,
		confirm: "طباعة المحدد",
		formats: "اختار صيغة الملف بعد تحديد البطاقات.",
		unavailable: "تعذّرت الطباعة. جرّب مرة تانية."
	},
	en: {
		print: "Print",
		share: "Share",
		printTitle: "Choose what to print",
		shareTitle: "Choose what to share",
		cancel: "Close",
		pick: "Choose one or more cards. Nothing is sent automatically.",
		count: (e) => `${e} selected`,
		confirm: "Print selected",
		formats: "Choose a file format after selecting cards.",
		unavailable: "Printing was unavailable. Try again."
	},
	ur: {
		print: "پرنٹ",
		share: "شیئر",
		printTitle: "پرنٹ کے لیے منتخب کریں",
		shareTitle: "شیئر کرنے کے لیے منتخب کریں",
		cancel: "بند کریں",
		pick: "ایک یا زیادہ کارڈ منتخب کریں۔ خودکار ارسال نہیں ہوگا۔",
		count: (e) => `${e} منتخب`,
		confirm: "منتخب پرنٹ کریں",
		formats: "منتخب کرنے کے بعد فائل کی قسم چنیں۔",
		unavailable: "پرنٹ دستیاب نہیں۔ دوبارہ کوشش کریں۔"
	}
};
function _(e, { lang: t, key: n, active: r, items: i, snapshot: a, decoratePrint: o, signal: s }) {
	let c = e.ownerDocument, l = g[t] ?? g.ar, u = new Intl.NumberFormat(t === "en" ? "en" : t === "ur" ? "ur-PK" : "ar-SA"), d = (e, t, n = "", r = "") => {
		let i = c.createElement(t);
		return n && (i.textContent = n), r && (i.className = r), e.append(i), i;
	}, f = (e, t) => {
		let n = d(e, "button", t);
		return n.type = "button", n;
	}, m = d(e, "div", "", "alert-screen-only export-picker-bar"), _ = d(e, "p");
	_.setAttribute("role", "status"), _.hidden = !0;
	let v = f(m, l.print), y = f(m, l.share);
	v.dataset.exportPickerPrint = y.dataset.exportPickerShare = n, n === "today-alerts" ? v.dataset.alertPrint = "" : v.dataset.selectedDatasetPrint = n;
	let b = d(e, "dialog", "", "export-picker-dialog");
	b.dataset.exportPicker = n, b.id = "export-picker-" + n, b.setAttribute("aria-labelledby", b.id + "-title");
	for (let e of [v, y]) e.setAttribute("aria-haspopup", "dialog"), e.setAttribute("aria-controls", b.id);
	let x = "", S = null, C = /* @__PURE__ */ new Set(), w = null, T = () => e.isConnected && r();
	function E(e) {
		let t = S;
		x = "", S = null, C.clear(), w?.clear(), w = null, b.replaceChildren(), e && t?.isConnected && T() && t.focus();
	}
	function D(e = !0) {
		b.open && b.close(), E(e);
	}
	b.addEventListener("close", () => {
		!b.open && x && E(!0);
	});
	let O = () => D(!1);
	s?.addEventListener("abort", O, { once: !0 });
	function k(e, n) {
		if (!T() || !i.length || b.open) return;
		_.hidden = !0, x = e, S = n, C = /* @__PURE__ */ new Set();
		let r = () => T() && b.open && x === e, s = d(b, "div", "", "export-picker-head"), m = d(s, "h2", e === "print" ? l.printTitle : l.shareTitle);
		m.id = b.id + "-title";
		let g = f(s, l.cancel);
		g.onclick = () => D(), d(b, "p", l.pick);
		let v = d(b, "ul", "", "export-picker-options"), y = null, E = c.createElement("div");
		E.className = "export-picker-footer";
		let O = d(E, "p");
		O.setAttribute("aria-live", "polite");
		let k = () => {
			O.textContent = l.count(u.format(C.size)), y && (y.disabled = !C.size), w?.clear();
		};
		for (let [e, t] of i.entries()) {
			let n = d(d(v, "li"), "label", "", "export-picker-row"), i = d(n, "input"), a = d(n, "span");
			i.type = "checkbox", i.dataset.exportPickerChoice = String(e), d(a, "strong", t.name).dir = "auto";
			let o = d(a, "small");
			if (t.date) {
				let e = d(o, "bdi", t.date);
				e.dir = "ltr";
			}
			t.preview.some(Boolean) && o.append((t.date ? " · " : "") + t.preview.filter(Boolean).join(" · ")), i.onchange = () => {
				if (!r()) return D(!1);
				i.checked ? C.add(e) : C.delete(e), k();
			};
		}
		let A = () => i.filter((e, t) => C.has(t));
		e === "print" ? (y = f(E, l.confirm), y.dataset.exportPickerConfirm = "", y.onclick = () => {
			if (!r() || !C.size) return;
			let e = A(), t = a(e);
			if (D(), T()) try {
				h(t, o ? (t) => o(t, e) : void 0);
			} catch {
				_.textContent = l.unavailable, _.hidden = !1;
			}
		}) : (d(E, "p", l.formats), w = p({
			lang: t,
			active: r,
			count: () => C.size,
			snapshot: () => a(A())
		}), E.append(w.container)), b.append(E), k(), b.showModal(), v.querySelector("input")?.focus();
	}
	return v.onclick = () => k("print", v), y.onclick = () => k("share", y), b.addEventListener("cancel", (e) => {
		e.preventDefault(), D();
	}), {
		close: D,
		destroy: () => {
			D(!1), s?.removeEventListener("abort", O), m.remove(), _.remove(), b.remove();
		}
	};
}
// modules/sheet-picker-adapter.js
var v = (e) => e?.textContent.replace(/\s+/g, " ").trim() || "", y = {
	day: "اليوم",
	week: "الأسبوع",
	month: "الشهر"
}, b;
function x() {
	b?.picker.destroy(), b?.bar.remove(), b = null;
}
function S() {
	let e = window.coCur?.();
	return typeof e == "string" ? e || "primary" : e ? e.id ?? e.key ?? null : "primary";
}
function C(e) {
	let t = e.querySelector(".hwrap"), n = t?.querySelector(".hgrid");
	if (!n) return null;
	let r = window.HOME?.d, i = window.S?.hf || "day", a = v(t.querySelector(".hd")).replace(/\s*·\s*آخر يوم فيه بيانات\s*$/, ""), o = [...n.children].slice(0, 4).filter((e) => e.matches(".hcard")).map((e, t) => ({
		name: v(e.querySelector(".hlbl")),
		date: `${y[i] || y.day} · ${a}`,
		values: [v(e.querySelector(".hbig")), v(e.querySelector(".hsm"))],
		preview: [v(e.querySelector(".hbig"))],
		payroll: t === 2
	})).filter((e) => !e.payroll || window.ME?.role === "owner");
	return !o.length || o.some((e) => !e.name) ? null : {
		key: "sheet-overview",
		parent: n.parentElement,
		before: n,
		data: r,
		marker: n,
		period: i,
		items: o,
		title: "لوحة المالك",
		baseName: "operating-overview",
		fileDate: String(window.homeCalc?.()?.date?.iso ?? "").slice(0, 10),
		displayPeriod: `${y[i] || y.day} · ${a}`,
		labels: [
			"المؤشر",
			"الفترة",
			"القيمة",
			"التوضيح"
		]
	};
}
function w(e) {
	let t = e.querySelector("[data-parity-alert-picker-mount]"), n = window.S?.ta;
	if (!t || !n || !Array.isArray(n.rows)) return null;
	let r = n.rows.map((e) => {
		let t = e.orders == null ? "ناقص" : String(e.orders), r = e.hours == null ? "" : String(Math.round(e.hours * 10) / 10), i = e.shortO == null ? "" : String(e.shortO), a = e.shortH == null ? "" : String(Math.round(e.shortH * 10) / 10), o = String(e.why ?? "");
		return {
			name: String(e.name ?? ""),
			date: String(n.date),
			values: [
				t,
				r,
				i,
				a,
				o
			],
			preview: [`الطلبات: ${t}`, o]
		};
	}).filter((e) => e.name);
	return r.length ? {
		key: "sheet-today-alerts",
		parent: t,
		before: null,
		data: n,
		marker: t,
		period: String(n.date),
		items: r,
		title: "تنبيهات اليوم",
		baseName: "today-alerts",
		fileDate: String(n.date).slice(0, 10),
		displayPeriod: String(n.date),
		labels: [
			"المندوب",
			"اليوم",
			"الطلبات",
			"الساعات",
			"ناقص طلبات",
			"ناقص ساعات",
			"السبب"
		]
	} : null;
}
function T(e) {
	let t = window.S?.tab, n = window.ME, r = n?.role, i = window.AUTHTOK, a = S();
	if (t !== "home" && t !== "talerts") return x(), !1;
	if (!i || a === null || ![
		"owner",
		"manager",
		"supervisor"
	].includes(r) || t === "home" && r === "supervisor") return x(), !0;
	let o = t === "home" ? C(e) : w(e);
	if (!o) return x(), !0;
	if (b?.bar.isConnected && b.panel.marker === o.marker && b.panel.data === o.data && b.tab === t && b.token === i && b.role === r && b.identity === n && b.company === a && b.panel.period === o.period) return !0;
	x();
	let s = document.createElement("div");
	return s.className = "sheet-picked-export noprint", o.parent.insertBefore(s, o.before), b = {
		bar: s,
		picker: _(s, {
			lang: "ar",
			key: o.key,
			active: () => s.isConnected && window.S?.tab === t && window.ME === n && window.ME?.role === r && window.AUTHTOK === i && S() === a && (t === "home" ? (window.S?.hf || "day") === o.period && window.HOME?.d === o.data : window.S?.ta === o.data && String(window.S?.ta?.date) === o.period),
			items: o.items,
			snapshot: (e) => ({
				key: o.key,
				title: o.title,
				baseName: o.baseName,
				fileDate: o.fileDate,
				displayPeriod: o.displayPeriod,
				dir: "rtl",
				labels: o.labels,
				rows: e
			})
		}),
		panel: o,
		tab: t,
		token: i,
		role: r,
		identity: n,
		company: a
	}, !0;
}
window.handleSheetExportPicker = T;
export { T as handleSheetExportPicker };
