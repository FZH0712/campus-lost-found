(function () {
  "use strict";

  const KEYS = {
    items: "campusLostFound.items.v1",
    clues: "campusLostFound.clues.v1",
    session: "campusLostFound.adminSession.v1"
  };

  const ICON_PATHS = {
    bag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    headphones: '<path d="M4 14v-3a8 8 0 0 1 16 0v3"/><path d="M4 13h3v7H5a1 1 0 0 1-1-1v-6ZM20 13h-3v7h2a1 1 0 0 0 1-1v-6Z"/>',
    umbrella: '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9ZM12 3v15a2 2 0 0 0 4 0"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22V5.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22V5.5Z"/>',
    keys: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M15 8l2 2M17 6l2 2"/>',
    bottle: '<path d="M9 3h6M10 3v4l-3 4v9h10v-9l-3-4V3M7 13h10"/>',
    other: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>'
  };

  const UI_ICONS = {
    location: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  function createId(prefix) {
    const id = window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    return prefix + "-" + id;
  }

  function toInputDate(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function seedData() {
    if (localStorage.getItem(KEYS.items) === null) {
      const now = Date.now();
      const items = [
        {
          id: "item-blue-backpack",
          title: "蓝色双肩背包",
          type: "lost",
          description: "深蓝色双肩包，侧面有水杯袋，拉链上挂着一个小吊牌，内有专业教材。",
          location: "图书馆三楼自习区",
          time: toInputDate(new Date(now - 2 * 86400000)),
          contact: "林同学 138****2031",
          image: "",
          icon: "bag",
          clueCount: 2,
          createdAt: new Date(now - 2 * 86400000).toISOString()
        },
        {
          id: "item-campus-card",
          title: "校园一卡通",
          type: "found",
          description: "在第一食堂北门附近拾到一张校园卡，卡套为透明磨砂材质，请失主说明卡面信息。",
          location: "第一食堂北门",
          time: toInputDate(new Date(now - 86400000)),
          contact: "周同学 156****7812",
          image: "",
          icon: "card",
          clueCount: 1,
          createdAt: new Date(now - 86400000).toISOString()
        },
        {
          id: "item-headphones",
          title: "白色无线耳机",
          type: "lost",
          description: "白色入耳式无线耳机，充电盒外侧贴有一张圆形贴纸，可能遗落在教学楼座位附近。",
          location: "明德楼 B204",
          time: toInputDate(new Date(now - 3 * 86400000)),
          contact: "陈同学 177****4506",
          image: "",
          icon: "headphones",
          clueCount: 0,
          createdAt: new Date(now - 3 * 86400000).toISOString()
        },
        {
          id: "item-umbrella",
          title: "黑色折叠雨伞",
          type: "found",
          description: "雨后在体育馆入口发现一把黑色折叠伞，伞柄处有银色挂绳，暂由体育馆服务台保管。",
          location: "体育馆一层服务台",
          time: toInputDate(new Date(now - 4 * 86400000)),
          contact: "体育馆服务台 010-****6208",
          image: "",
          icon: "umbrella",
          clueCount: 0,
          createdAt: new Date(now - 4 * 86400000).toISOString()
        }
      ];
      writeJSON(KEYS.items, items);
    }

    if (localStorage.getItem(KEYS.clues) === null) {
      const now = Date.now();
      writeJSON(KEYS.clues, [
        {
          id: "clue-demo-1",
          itemId: "item-blue-backpack",
          content: "周五傍晚在图书馆三楼靠窗位置看到一个相似背包，后来好像被送到了一层服务台。",
          contact: "热心同学",
          status: "pending",
          createdAt: new Date(now - 7200000).toISOString()
        },
        {
          id: "clue-demo-2",
          itemId: "item-blue-backpack",
          content: "可以联系图书馆服务台核对，工作人员登记过一个蓝色背包。",
          contact: "",
          status: "done",
          createdAt: new Date(now - 18000000).toISOString()
        },
        {
          id: "clue-demo-3",
          itemId: "item-campus-card",
          content: "可能是我的校园卡，卡套内还有一张黄色便签，可以进一步核对姓名。",
          contact: "失主 139****0518",
          status: "pending",
          createdAt: new Date(now - 3600000).toISOString()
        }
      ]);
    }
  }

  function getItems() {
    return readJSON(KEYS.items, []);
  }

  function getClues() {
    return readJSON(KEYS.clues, []);
  }

  function addItem(data) {
    const items = getItems();
    const item = Object.assign({}, data, {
      id: createId("item"),
      clueCount: 0,
      createdAt: new Date().toISOString()
    });
    items.unshift(item);
    writeJSON(KEYS.items, items);
    return item;
  }

  function addClue(itemId, content, contact) {
    const items = getItems();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (!item) throw new Error("该信息已不存在，请刷新页面后重试。");
    const clues = getClues();
    clues.unshift({
      id: createId("clue"),
      itemId: itemId,
      content: content,
      contact: contact,
      status: "pending",
      createdAt: new Date().toISOString()
    });
    item.clueCount = (Number(item.clueCount) || 0) + 1;
    writeJSON(KEYS.clues, clues);
    writeJSON(KEYS.items, items);
  }

  function deleteItem(itemId) {
    writeJSON(KEYS.items, getItems().filter(function (item) { return item.id !== itemId; }));
    writeJSON(KEYS.clues, getClues().filter(function (clue) { return clue.itemId !== itemId; }));
  }

  function resetClueCount(itemId) {
    const items = getItems();
    const item = items.find(function (entry) { return entry.id === itemId; });
    if (item) {
      item.clueCount = 0;
      writeJSON(KEYS.items, items);
    }
  }

  function toggleClueStatus(clueId) {
    const clues = getClues();
    const clue = clues.find(function (entry) { return entry.id === clueId; });
    if (clue) {
      clue.status = clue.status === "done" ? "pending" : "done";
      writeJSON(KEYS.clues, clues);
    }
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char];
    });
  }

  function safeImageURL(value) {
    if (!value) return "";
    const source = String(value);
    if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(source)) return source;
    try {
      const url = new URL(source);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function itemIcon(name) {
    const path = ICON_PATHS[name] || ICON_PATHS.other;
    return '<div class="item-icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + path + "</svg></div>";
  }

  function itemVisual(item) {
    const url = safeImageURL(item.image);
    if (url) {
      return '<img src="' + escapeHTML(url) + '" alt="' + escapeHTML(item.title) + '" loading="lazy" referrerpolicy="no-referrer" data-item-image data-icon="' + escapeHTML(item.icon || "other") + '">';
    }
    return itemIcon(item.icon);
  }

  function formatDateTime(value) {
    if (!value) return "未填写";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    window.clearTimeout(showToast.timer);
    toast.textContent = message;
    toast.classList.add("show");
    showToast.timer = window.setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }

  seedData();

  window.CampusStore = {
    KEYS: KEYS,
    getItems: getItems,
    getClues: getClues,
    addItem: addItem,
    addClue: addClue,
    deleteItem: deleteItem,
    resetClueCount: resetClueCount,
    toggleClueStatus: toggleClueStatus,
    escapeHTML: escapeHTML,
    itemVisual: itemVisual,
    formatDateTime: formatDateTime,
    toInputDate: toInputDate
  };
  window.CampusUI = { showToast: showToast };

  function initFrontend() {
    const grid = document.getElementById("itemsGrid");
    if (!grid) return;

    const dialog = document.getElementById("itemDialog");
    const clueForm = document.getElementById("clueForm");
    const emptyState = document.getElementById("emptyState");
    let activeFilter = "all";
    let activeItemId = null;

    function bindImageFallbacks(container) {
      container.querySelectorAll("img[data-item-image]").forEach(function (image) {
        image.addEventListener("error", function () {
          const wrapper = document.createElement("div");
          wrapper.innerHTML = itemIcon(image.dataset.icon);
          image.replaceWith(wrapper.firstElementChild);
        }, { once: true });
      });
    }

    function render() {
      const items = getItems();
      const lostCount = items.filter(function (item) { return item.type === "lost"; }).length;
      const foundCount = items.filter(function (item) { return item.type === "found"; }).length;
      const filtered = activeFilter === "all" ? items : items.filter(function (item) { return item.type === activeFilter; });

      document.getElementById("totalStat").textContent = items.length;
      document.getElementById("lostStat").textContent = lostCount;
      document.getElementById("foundStat").textContent = foundCount;
      document.getElementById("allCount").textContent = items.length;
      document.getElementById("lostCount").textContent = lostCount;
      document.getElementById("foundCount").textContent = foundCount;
      document.getElementById("resultSummary").textContent = "当前显示 " + filtered.length + " 条信息";

      grid.innerHTML = filtered.map(function (item) {
        const typeLabel = item.type === "lost" ? "失物" : "招领";
        const actionLabel = item.type === "lost" ? "查看详情并提供线索" : "查看详情并提交认领";
        return '<article class="item-card">' +
          '<div class="item-visual visual-' + escapeHTML(item.type) + '">' + itemVisual(item) + "</div>" +
          '<div class="item-content">' +
            '<div class="item-topline"><span class="type-badge type-' + escapeHTML(item.type) + '">' + typeLabel + '</span><time class="item-date" datetime="' + escapeHTML(item.time) + '">' + escapeHTML(formatDateTime(item.time)) + "</time></div>" +
            "<h3>" + escapeHTML(item.title) + "</h3>" +
            '<p class="item-description">' + escapeHTML(item.description) + "</p>" +
            '<div class="item-meta"><span>' + UI_ICONS.location + escapeHTML(item.location) + "</span><span>" + UI_ICONS.clock + escapeHTML(formatDateTime(item.time)) + "</span></div>" +
            '<div class="item-footer"><span class="item-contact" title="' + escapeHTML(item.contact) + '">联系人：' + escapeHTML(item.contact) + '</span><span class="clue-count"><strong>' + (Number(item.clueCount) || 0) + "</strong> 条线索</span></div>" +
            '<button class="card-action" type="button" data-open-item="' + escapeHTML(item.id) + '">' + actionLabel + UI_ICONS.arrow + "</button>" +
          "</div>" +
        "</article>";
      }).join("");

      emptyState.hidden = filtered.length !== 0;
      grid.hidden = filtered.length === 0;
      bindImageFallbacks(grid);
    }

    function openDialog(itemId) {
      const item = getItems().find(function (entry) { return entry.id === itemId; });
      if (!item) {
        showToast("该信息已被删除。");
        render();
        return;
      }
      activeItemId = itemId;
      const typeLabel = item.type === "lost" ? "失物" : "招领";
      const modalType = document.getElementById("modalType");
      modalType.textContent = typeLabel;
      modalType.className = "type-badge type-" + item.type;
      document.getElementById("modalTitle").textContent = item.title;
      document.getElementById("modalDescription").textContent = item.description;
      document.getElementById("modalLocation").textContent = item.location;
      document.getElementById("modalTime").textContent = formatDateTime(item.time);
      document.getElementById("modalContact").textContent = item.contact;
      document.getElementById("modalClueCount").textContent = (Number(item.clueCount) || 0) + " 条";
      const visual = document.getElementById("modalVisual");
      visual.innerHTML = '<div class="item-visual visual-' + escapeHTML(item.type) + '">' + itemVisual(item) + "</div>";
      bindImageFallbacks(visual);
      clueForm.reset();
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }

    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeFilter = button.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(function (entry) {
          const selected = entry === button;
          entry.classList.toggle("active", selected);
          entry.setAttribute("aria-pressed", String(selected));
        });
        render();
      });
    });

    grid.addEventListener("click", function (event) {
      const button = event.target.closest("[data-open-item]");
      if (button) openDialog(button.dataset.openItem);
    });

    document.getElementById("closeDialog").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      activeItemId = null;
      document.body.style.overflow = "";
    });

    clueForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!activeItemId) return;
      const formData = new FormData(clueForm);
      const content = String(formData.get("content") || "").trim();
      const contact = String(formData.get("contact") || "").trim();
      if (!content) return;
      try {
        addClue(activeItemId, content, contact);
        dialog.close();
        render();
        showToast("提交成功，感谢你提供的线索。");
      } catch (error) {
        showToast(error.message || "保存失败，请检查浏览器本地存储设置。");
      }
    });

    window.addEventListener("storage", function (event) {
      if (event.key === KEYS.items || event.key === KEYS.clues) render();
    });

    render();
  }

  initFrontend();
})();
