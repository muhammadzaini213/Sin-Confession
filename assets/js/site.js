/* ===========================================================
   Pengakuan Dosa IPPL — logika situs
   Data: data/years.json (indeks) + data/tahun/<tahun>.json
   Satu edisi tahun berisi beberapa dokumen (Pengakuan, Pedoman).
   =========================================================== */

(function () {
  "use strict";

  var BASE = document.body.dataset.base || "";
  var page = document.body.dataset.page || "";
  var params = new URLSearchParams(window.location.search);

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function getJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error(url + " -> " + res.status);
      return res.json();
    });
  }

  function loadIndex() {
    return getJSON(BASE + "data/years.json");
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function yearHref(year, docId) {
    var href = BASE + "tahun.html?tahun=" + encodeURIComponent(year);
    if (docId) href += "&dok=" + encodeURIComponent(docId);
    return href;
  }

  function docCount(doc) {
    return doc && doc.items ? doc.items.length : 0;
  }

  function docLabel(doc) {
    return doc.label || doc.id || "Dokumen";
  }

  function docsOf(data) {
    if (data && data.dokumen && data.dokumen.length) return data.dokumen;
    if (data && data.items) {
      return [
        {
          id: "naskah",
          label: "Pengakuan",
          judul: data.judul,
          catatan: data.catatan,
          items: data.items,
        },
      ];
    }
    return [];
  }

  function itemNode(item, i) {
    var li = el("li", "confession");
    var no = el("span", "confession-no", String(i + 1).padStart(2, "0"));
    var body = el("div", "confession-body");
    body.appendChild(el("p", "confession-text", item.saran || ""));
    if (item.nama) body.appendChild(el("p", "confession-by", "\u2014 " + item.nama));
    li.appendChild(no);
    li.appendChild(body);
    return li;
  }

  function yearCard(meta, data) {
    var card = el("div", "year-card");
    var docs = docsOf(data);
    var firstHref = yearHref(meta.tahun, docs.length ? docs[0].id : null);

    var hit = el("a", "year-card-hit");
    hit.href = firstHref;
    hit.setAttribute(
      "aria-label",
      "Buka edisi " + meta.tahun + (docs.length ? " \u2014 " + docLabel(docs[0]) : "")
    );
    card.appendChild(hit);

    card.appendChild(el("span", "year-card-num", String(meta.tahun)));
    card.appendChild(el("span", "year-card-title", meta.judul || ""));

    var info = docs.length
      ? docs
          .map(function (doc) {
            return docLabel(doc) + " " + docCount(doc) + " butir";
          })
          .join(" \u00b7 ")
      : meta.catatan || "";
    card.appendChild(el("span", "year-card-meta", info));

    if (docs.length) {
      var links = el("div", "year-card-links");
      docs.forEach(function (doc) {
        var a = el("a", null, docLabel(doc));
        a.href = yearHref(meta.tahun, doc.id);
        links.appendChild(a);
      });
      card.appendChild(links);
    }

    return card;
  }

  function showNotice(target, text, linkHref, linkText) {
    if (!target) return;
    target.textContent = text;
    if (linkHref) {
      target.appendChild(document.createTextNode(" "));
      var a = el("a", null, linkText || linkHref);
      a.href = linkHref;
      target.appendChild(a);
    }
    target.hidden = false;
    target.classList.remove("is-hidden");
  }

  function fail(target, text, err) {
    showNotice(target, text);
    if (window.console) console.error(err);
  }

  /* ---------- Kerangka halaman ---------- */

  function initChrome() {
    var toggle = $(".nav-toggle");
    var nav = $("#nav");

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var footerYear = $("#footer-year");
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
  }

  /* ---------- Beranda ---------- */

  function initHome() {
    var grid = $("#years-grid");
    var latestList = $("#latest-list");
    var notice = $("#latest-notice");
    if (!grid && !latestList) return;

    loadIndex()
      .then(function (index) {
        var years = (index.daftar || []).slice().sort(function (a, b) {
          return b.tahun - a.tahun;
        });

        return Promise.all(
          years.map(function (meta) {
            return getJSON(BASE + meta.file)
              .then(function (data) {
                return { meta: meta, data: data };
              })
              .catch(function () {
                return { meta: meta, data: null };
              });
          })
        ).then(function (rows) {
          return { index: index, years: years, rows: rows };
        });
      })
      .then(function (result) {
        var rows = result.rows;

        var latest =
          rows.filter(function (row) {
            return row.meta.tahun === result.index.tahunTerbaru && row.data;
          })[0] ||
          rows.filter(function (row) {
            return row.data;
          })[0];

        var totalItems = 0;
        rows.forEach(function (row) {
          var docs = docsOf(row.data);
          var main =
            docs.filter(function (doc) {
              return doc.id === "naskah";
            })[0] || docs[0];
          if (main) totalItems += docCount(main);
        });

        var statYears = $("#stat-years");
        var statItems = $("#stat-items");
        var statLatest = $("#stat-latest");
        if (statYears) statYears.textContent = String(result.years.length);
        if (statItems) statItems.textContent = String(totalItems);
        if (statLatest) statLatest.textContent = latest ? String(latest.meta.tahun) : "\u2014";

        if (latest) {
          var href = yearHref(latest.meta.tahun);
          var latestLink = $("#latest-link");
          var latestMore = $("#latest-more");
          if (latestLink) latestLink.href = href;
          if (latestMore) {
            latestMore.href = href;
            latestMore.textContent = "Lihat semua \u2192";
          }

          var firstDoc = docsOf(latest.data)[0];
          if (latestList && firstDoc) {
            latestList.textContent = "";
            firstDoc.items.slice(0, 4).forEach(function (item, i) {
              latestList.appendChild(itemNode(item, i));
            });
          }
        } else if (latestList && notice) {
          latestList.textContent = "";
          showNotice(notice, "Naskah belum tersedia.", "arsip.html", "Buka arsip");
        }

        if (grid) {
          grid.textContent = "";
          rows.forEach(function (row) {
            grid.appendChild(yearCard(row.meta, row.data));
          });
        }
      })
      .catch(function (err) {
        if (notice) showNotice(notice, "Gagal memuat data naskah.");
        if (window.console) console.error(err);
      });
  }

  /* ---------- Halaman arsip ---------- */

  function sumByLabel(rows) {
    var totals = {};
    rows.forEach(function (row) {
      docsOf(row.data).forEach(function (doc) {
        var key = docLabel(doc);
        totals[key] = (totals[key] || 0) + docCount(doc);
      });
    });
    return Object.keys(totals).map(function (key) {
      return totals[key] + " " + key.toLowerCase();
    });
  }

  function initArchive() {
    var grid = $("#years-grid");
    var notice = $("#archive-notice");
    var totalEl = $("#archive-total");
    if (!grid) return;

    loadIndex()
      .then(function (index) {
        var years = (index.daftar || []).slice().sort(function (a, b) {
          return b.tahun - a.tahun;
        });

        if (!years.length) {
          showNotice(notice, "Belum ada edisi. Tambahkan satu di data/years.json.");
          return null;
        }

        return Promise.all(
          years.map(function (meta) {
            return getJSON(BASE + meta.file)
              .then(function (data) {
                return { meta: meta, data: data };
              })
              .catch(function () {
                return { meta: meta, data: null };
              });
          })
        ).then(function (rows) {
          grid.textContent = "";
          rows.forEach(function (row) {
            grid.appendChild(yearCard(row.meta, row.data));
          });

          if (totalEl) {
            var parts = sumByLabel(rows);
            parts.push(rows.length + (rows.length === 1 ? " edisi" : " edisi"));
            totalEl.textContent = parts.join(" \u00b7 ");
          }
        });
      })
      .catch(function (err) {
        fail(notice, "Gagal memuat daftar tahun.", err);
      });
  }

  /* ---------- Halaman satu tahun (dua dokumen) ---------- */

  function initYear() {
    var list = $("#confessions");
    if (!list) return;

    var tabsEl = $("#doc-tabs");
    var search = $("#search");
    var empty = $("#empty-note");
    var notice = $("#detail-notice");
    var titleEl = $("#year-title");
    var catatanEl = $("#year-catatan");
    var eyebrowEl = $("#year-eyebrow");
    var countEl = $("#year-count");
    var printBtn = $("#print-btn");
    var meta = null;
    var docs = [];
    var active = 0;
    var filter = "";

    function renderNotes(notes) {
      var box = $("#doc-notes");
      if (!box) return;
      box.textContent = "";
      (notes || []).forEach(function (text) {
        box.appendChild(el("p", null, text));
      });
      box.hidden = !notes || !notes.length;
    }

    function render() {
      var q = (filter || "").trim().toLowerCase();
      var doc = docs[active] || { items: [] };
      var items = doc.items || [];
      var shown = 0;

      list.textContent = "";
      items.forEach(function (item) {
        var haystack = ((item.saran || "") + " " + (item.nama || "")).toLowerCase();
        if (q && haystack.indexOf(q) === -1) return;
        list.appendChild(itemNode(item, shown));
        shown += 1;
      });

      if (empty) empty.hidden = shown !== 0 || items.length === 0;
      if (countEl) {
        countEl.textContent =
          shown === items.length
            ? items.length + " butir"
            : shown + " dari " + items.length + " butir";
      }
      renderNotes(doc.catatanAkhir);
    }

    function updateUrl(doc) {
      if (!window.history || !history.replaceState) return;
      history.replaceState(null, "", yearHref(meta.tahun, doc.id));
    }

    function setActive(index, updateHistory) {
      if (index < 0 || index >= docs.length) return;
      active = index;
      var doc = docs[index];

      if (titleEl) titleEl.textContent = doc.judul || meta.judul || "";
      if (catatanEl) catatanEl.textContent = doc.catatan || "";
      document.title = (doc.judul || meta.judul || "Naskah") + " \u2014 Pengakuan Dosa IPPL";

      $all(".doc-tab", tabsEl).forEach(function (tab, i) {
        var on = i === index;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });

      if (search) {
        search.value = "";
        search.setAttribute("aria-label", "Cari di " + docLabel(doc));
      }
      filter = "";
      render();
      if (updateHistory !== false) updateUrl(doc);
    }

    function buildTabs() {
      if (!tabsEl) return;
      tabsEl.textContent = "";
      docs.forEach(function (doc, i) {
        var tab = el("button", "doc-tab");
        tab.type = "button";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", "false");
        tab.appendChild(document.createTextNode(docLabel(doc)));
        tab.appendChild(el("span", "doc-tab-count", String(docCount(doc))));
        tab.addEventListener("click", function () {
          setActive(i, true);
        });
        tabsEl.appendChild(tab);
      });
    }

    loadIndex()
      .then(function (index) {
        var years = (index.daftar || []).slice().sort(function (a, b) {
          return b.tahun - a.tahun;
        });
        var wanted = params.get("tahun");
        var found =
          years.filter(function (y) {
            return String(y.tahun) === String(wanted);
          })[0] ||
          years.filter(function (y) {
            return y.tahun === index.tahunTerbaru;
          })[0] ||
          years[0];

        if (!found) throw new Error("Tidak ada edisi");

        meta = found;
        return getJSON(BASE + found.file);
      })
      .then(function (payload) {
        docs = docsOf(payload);
        if (!docs.length) throw new Error("Tidak ada dokumen");

        if (eyebrowEl) eyebrowEl.textContent = "Edisi " + meta.tahun;
        buildTabs();
        list.textContent = "";
        if (notice) notice.hidden = true;

        var wantedDoc = params.get("dok");
        var start = 0;
        docs.forEach(function (doc, i) {
          if (doc.id === wantedDoc || String(i) === String(wantedDoc)) start = i;
        });
        setActive(start, false);
      })
      .catch(function (err) {
        fail(notice, "Naskah tahun ini belum bisa dimuat.", err);
      });

    if (search) {
      search.addEventListener("input", function () {
        filter = search.value;
        render();
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
  }

  /* ---------- Mulai ---------- */

  initChrome();

  if (page === "home") initHome();
  if (page === "archive") initArchive();
  if (page === "year") initYear();
})();
