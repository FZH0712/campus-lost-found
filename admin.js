(function () {
  "use strict";

  const store = window.CampusStore;
  const ui = window.CampusUI;
  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const logoutButton = document.getElementById("logoutButton");
  const itemForm = document.getElementById("itemForm");
  const itemsBody = document.getElementById("adminItemsBody");
  const cluesBody = document.getElementById("adminCluesBody");
  const escapeHTML = store.escapeHTML;
  const imageInput = document.getElementById("itemImage");
  const imagePickerTitle = document.getElementById("imagePickerTitle");
  const imagePickerPlaceholder = document.getElementById("imagePickerPlaceholder");
  const imagePreview = document.getElementById("imagePreview");
  const removeImageButton = document.getElementById("removeImage");
  let selectedImageData = "";
  let isPreparingImage = false;

  function clearImageSelection() {
    selectedImageData = "";
    imageInput.value = "";
    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");
    imagePickerPlaceholder.hidden = false;
    imagePickerTitle.textContent = "点击选择本机图片";
    removeImageButton.hidden = true;
  }

  function prepareLocalImage(file) {
    return new Promise(function (resolve, reject) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        reject(new Error("请选择 JPG、PNG 或 WebP 格式的图片。"));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("原图不能超过 10MB，请选择较小的图片。"));
        return;
      }

      const reader = new FileReader();
      reader.onerror = function () { reject(new Error("图片读取失败，请重新选择。")); };
      reader.onload = function () {
        const image = new Image();
        image.onerror = function () { reject(new Error("图片无法识别，请更换图片。")); };
        image.onload = function () {
          try {
            const scale = Math.min(1, 1000 / image.naturalWidth, 750 / image.naturalHeight);
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas unavailable");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/webp", 0.82));
          } catch (error) {
            reject(new Error("图片处理失败，请更换图片。"));
          }
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  imageInput.addEventListener("change", async function () {
    const file = imageInput.files && imageInput.files[0];
    if (!file) return;
    clearImageSelection();
    isPreparingImage = true;
    imageInput.disabled = true;
    imagePickerTitle.textContent = "正在处理图片...";

    try {
      selectedImageData = await prepareLocalImage(file);
      imagePreview.src = selectedImageData;
      imagePreview.hidden = false;
      imagePickerPlaceholder.hidden = true;
      removeImageButton.hidden = false;
    } catch (error) {
      clearImageSelection();
      ui.showToast(error.message || "图片处理失败，请重新选择。");
    } finally {
      isPreparingImage = false;
      imageInput.disabled = false;
    }
  });

  removeImageButton.addEventListener("click", clearImageSelection);

  function isLoggedIn() {
    return sessionStorage.getItem(store.KEYS.session) === "authenticated";
  }

  function updateView() {
    const loggedIn = isLoggedIn();
    loginView.hidden = loggedIn;
    dashboardView.hidden = !loggedIn;
    logoutButton.hidden = !loggedIn;
    if (loggedIn) renderDashboard();
  }

  function renderDashboard() {
    const items = store.getItems();
    const clues = store.getClues();
    const currentClues = items.reduce(function (sum, item) { return sum + (Number(item.clueCount) || 0); }, 0);
    const pendingClues = clues.filter(function (clue) { return clue.status !== "done"; }).length;

    document.getElementById("adminTotalItems").textContent = items.length;
    document.getElementById("adminTotalClues").textContent = currentClues;
    document.getElementById("adminPendingClues").textContent = pendingClues;
    document.getElementById("itemsPanelCount").textContent = items.length + " 条";
    document.getElementById("cluesPanelCount").textContent = clues.length + " 条";
    renderItems(items);
    renderClues(clues, items);
  }

  function renderItems(items) {
    if (!items.length) {
      itemsBody.innerHTML = '<tr><td colspan="6" class="table-empty">暂无信息，可通过左侧表单发布。</td></tr>';
      return;
    }

    itemsBody.innerHTML = items.map(function (item) {
      const typeLabel = item.type === "lost" ? "失物" : "招领";
      return "<tr>" +
        '<td class="table-title" data-label="信息"><strong>' + escapeHTML(item.title) + "</strong><small>" + escapeHTML(item.description) + "</small></td>" +
        '<td data-label="类型"><span class="type-badge type-' + escapeHTML(item.type) + '">' + typeLabel + "</span></td>" +
        '<td class="table-meta" data-label="地点 / 时间">' + escapeHTML(item.location) + "<br>" + escapeHTML(store.formatDateTime(item.time)) + "</td>" +
        '<td data-label="联系人">' + escapeHTML(item.contact) + "</td>" +
        '<td data-label="线索"><span class="table-count">' + (Number(item.clueCount) || 0) + "</span> 条</td>" +
        '<td data-label="操作"><div class="table-actions">' +
          '<button class="text-button" type="button" data-action="reset" data-id="' + escapeHTML(item.id) + '">线索清零</button>' +
          '<button class="text-button danger" type="button" data-action="delete" data-id="' + escapeHTML(item.id) + '">删除</button>' +
        "</div></td>" +
      "</tr>";
    }).join("");
  }

  function renderClues(clues, items) {
    if (!clues.length) {
      cluesBody.innerHTML = '<tr><td colspan="6" class="table-empty">暂无用户提交的线索或认领说明。</td></tr>';
      return;
    }

    const itemTitles = {};
    items.forEach(function (item) { itemTitles[item.id] = item.title; });
    cluesBody.innerHTML = clues.map(function (clue) {
      const isDone = clue.status === "done";
      const itemTitle = itemTitles[clue.itemId] || "关联信息已删除";
      return "<tr>" +
        '<td class="table-title" data-label="关联信息"><strong>' + escapeHTML(itemTitle) + "</strong></td>" +
        '<td class="clue-text" data-label="说明内容">' + escapeHTML(clue.content) + "</td>" +
        '<td data-label="联系方式">' + (escapeHTML(clue.contact) || "未填写") + "</td>" +
        '<td class="table-meta" data-label="提交时间">' + escapeHTML(store.formatDateTime(clue.createdAt)) + "</td>" +
        '<td data-label="状态"><span class="status-badge ' + (isDone ? "status-done" : "status-pending") + '">' + (isDone ? "已处理" : "未处理") + "</span></td>" +
        '<td data-label="操作"><button class="text-button" type="button" data-clue-id="' + escapeHTML(clue.id) + '">' + (isDone ? "标记未处理" : "标记已处理") + "</button></td>" +
      "</tr>";
    }).join("");
  }

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");

    if (username === "FZH" && password === "123456") {
      sessionStorage.setItem(store.KEYS.session, "authenticated");
      loginError.textContent = "";
      loginForm.reset();
      updateView();
      ui.showToast("登录成功。");
    } else {
      loginError.textContent = "账号或密码错误，请使用 FZH / 123456。";
      document.getElementById("password").select();
    }
  });

  logoutButton.addEventListener("click", function () {
    sessionStorage.removeItem(store.KEYS.session);
    updateView();
    ui.showToast("已退出登录。");
  });

  itemForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isPreparingImage) {
      ui.showToast("图片正在处理，请稍候再发布。");
      return;
    }
    const formData = new FormData(itemForm);
    const data = {
      title: String(formData.get("title") || "").trim(),
      type: String(formData.get("type") || "lost"),
      description: String(formData.get("description") || "").trim(),
      location: String(formData.get("location") || "").trim(),
      time: String(formData.get("time") || ""),
      contact: String(formData.get("contact") || "").trim(),
      image: selectedImageData,
      icon: String(formData.get("icon") || "other")
    };
    if (!data.title || !data.description || !data.location || !data.time || !data.contact) return;

    try {
      store.addItem(data);
      itemForm.reset();
      clearImageSelection();
      document.getElementById("itemTime").value = store.toInputDate(new Date());
      renderDashboard();
      ui.showToast("新信息已发布，可在前台查看。");
    } catch (error) {
      ui.showToast("保存失败，请检查浏览器本地存储空间。");
    }
  });

  itemsBody.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const itemId = button.dataset.id;
    const item = store.getItems().find(function (entry) { return entry.id === itemId; });
    if (!item) {
      renderDashboard();
      return;
    }

    if (button.dataset.action === "reset") {
      if (window.confirm("确定将“" + item.title + "”的线索数量清零吗？已提交的说明记录会保留。")) {
        store.resetClueCount(itemId);
        renderDashboard();
        ui.showToast("线索数量已清零。");
      }
    }

    if (button.dataset.action === "delete") {
      if (window.confirm("确定删除“" + item.title + "”吗？该信息及其关联说明将一并删除。")) {
        store.deleteItem(itemId);
        renderDashboard();
        ui.showToast("信息已删除。");
      }
    }
  });

  cluesBody.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-clue-id]");
    if (!button) return;
    store.toggleClueStatus(button.dataset.clueId);
    renderDashboard();
    ui.showToast("处理状态已更新。");
  });

  window.addEventListener("storage", function (event) {
    if (isLoggedIn() && (event.key === store.KEYS.items || event.key === store.KEYS.clues)) {
      renderDashboard();
    }
  });

  document.getElementById("itemTime").value = store.toInputDate(new Date());
  updateView();
})();
