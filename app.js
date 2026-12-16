const STORAGE_KEY = "splitmate-v1-2-data";
const PREVIOUS_KEYS = ["splitmate-v1-1-data", "splitmate-v1-data"];

const state = loadState();

const $ = (selector) => document.querySelector(selector);

const memberInput = $("#memberInput");
const memberLinkInput = $("#memberLinkInput");
const addMemberBtn = $("#addMemberBtn");
const memberList = $("#memberList");
const memberCount = $("#memberCount");

const expenseName = $("#expenseName");
const expenseAmount = $("#expenseAmount");
const splitMode = $("#splitMode");
const payerSelect = $("#payerSelect");
const baseAmountLabel = $("#baseAmountLabel");

const simpleSplitArea = $("#simpleSplitArea");
const participantsList = $("#participantsList");
const selectAllBtn = $("#selectAllBtn");
const participantTitle = $("#participantTitle");
const participantHint = $("#participantHint");
const customTotalNote = $("#customTotalNote");
const customTotal = $("#customTotal");

const itemizedArea = $("#itemizedArea");
const addItemBtn = $("#addItemBtn");
const itemList = $("#itemList");
const itemSubtotal = $("#itemSubtotal");

const serviceType = $("#serviceType");
const serviceValueLabel = $("#serviceValueLabel");
const serviceValueText = $("#serviceValueText");
const serviceValue = $("#serviceValue");
const serviceFeeTotal = $("#serviceFeeTotal");
const grandTotal = $("#grandTotal");

const addExpenseBtn = $("#addExpenseBtn");
const formMessage = $("#formMessage");

const expenseList = $("#expenseList");
const expenseCount = $("#expenseCount");
const heroTotal = $("#heroTotal");
const heroExpenseCount = $("#heroExpenseCount");

const balanceList = $("#balanceList");
const settlementList = $("#settlementList");
const settlementProgress = $("#settlementProgress");
const settlementSummary = $("#settlementSummary");
const copySettlementBtn = $("#copySettlementBtn");
const copySummaryMessage = $("#copySummaryMessage");
const resetBtn = $("#resetBtn");
const stepButtons = [...document.querySelectorAll("[data-step-target]")];
const stepPages = [...document.querySelectorAll("[data-step-page]")];
const stepPageIndicator = $("#stepPageIndicator");
const prevStepBtn = $("#prevStepBtn");
const nextStepBtn = $("#nextStepBtn");
const STEP_COUNT = stepPages.length;

let draftItems = [];
let currentStep = 1;

function emptyState() {
  return {
    members: [],
    paymentLinks: {},
    expenses: [],
    completedSettlements: {}
  };
}

function loadState() {
  const keys = [STORAGE_KEY, ...PREVIOUS_KEYS];

  for (const key of keys) {
    const saved = localStorage.getItem(key);
    if (!saved) continue;

    try {
      return migrateState(JSON.parse(saved));
    } catch {}
  }

  return emptyState();
}

function migrateState(raw) {
  const migrated = emptyState();

  migrated.members = Array.isArray(raw.members)
    ? raw.members.map(member =>
        typeof member === "string" ? member : String(member.name || "")
      ).filter(Boolean)
    : [];

  migrated.paymentLinks =
    raw.paymentLinks && typeof raw.paymentLinks === "object"
      ? raw.paymentLinks
      : {};

  migrated.completedSettlements =
    raw.completedSettlements && typeof raw.completedSettlements === "object"
      ? raw.completedSettlements
      : {};

  migrated.expenses = Array.isArray(raw.expenses)
    ? raw.expenses.map(expense => {
        const participants = Array.isArray(expense.participants)
          ? expense.participants
          : [];

        let shares =
          expense.shares && typeof expense.shares === "object"
            ? expense.shares
            : null;

        if (!shares && participants.length > 0) {
          const share = Number(expense.amount || 0) / participants.length;
          shares = Object.fromEntries(
            participants.map(name => [name, share])
          );
        }

        return {
          ...expense,
          splitMode: expense.splitMode || "equal",
          baseAmount: Number(expense.baseAmount ?? expense.amount ?? 0),
          serviceFee: Number(expense.serviceFee || 0),
          serviceParticipants:
            Array.isArray(expense.serviceParticipants)
              ? expense.serviceParticipants
              : participants,
          participants,
          shares: shares || {},
          items: Array.isArray(expense.items) ? expense.items : []
        };
      })
    : [];

  return migrated;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function money(value) {
  const number = Number(value || 0);
  const abs = Math.abs(number);

  return `${number < 0 ? "-" : ""}$${abs.toLocaleString("zh-TW", {
    minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

function safeUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";

  const lower = url.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) return "";

  if (
    /^https?:\/\//i.test(url) ||
    /^[a-z][a-z0-9+.-]*:\/\/.+/i.test(url)
  ) return url;

  return "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function escapeAttr(value) { return escapeHtml(value); }

function cssEscape(value) {
  if (window.CSS && CSS.escape) return CSS.escape(value);
  return String(value).replace(/["\\]/g,"\\$&");
}

function showMessage(message, ok=false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", Boolean(message && ok));
  formMessage.classList.toggle("error", Boolean(message && !ok));
}

function addMember() {
  const name = memberInput.value.trim();
  const link = memberLinkInput.value.trim();

  if (!name) return;

  if (state.members.some(m => m.toLowerCase() === name.toLowerCase())) {
    alert("這個名字已經在群組裡了。");
    return;
  }

  if (link && !safeUrl(link)) {
    alert("轉帳連結格式不安全或無法辨識。");
    return;
  }

  state.members.push(name);
  if (link) state.paymentLinks[name] = link;

  memberInput.value = "";
  memberLinkInput.value = "";
  saveState();
  render();
}

function removeMember(name) {
  const used = state.expenses.some(expense =>
    expense.payer === name || expense.participants.includes(name)
  );

  if (used) {
    alert("這位成員已經出現在消費紀錄中，請先刪除相關消費。");
    return;
  }

  if (!confirm(`確定要刪除成員「${name}」嗎？`)) return;

  state.members = state.members.filter(m => m !== name);
  delete state.paymentLinks[name];
  saveState();
  render();
}

function savePaymentLink(name) {
  const input = document.querySelector(
    `[data-link-input="${cssEscape(name)}"]`
  );
  if (!input) return;

  const link = input.value.trim();
  if (link && !safeUrl(link)) {
    alert("轉帳連結格式不安全或無法辨識。");
    return;
  }

  if (link) state.paymentLinks[name] = link;
  else delete state.paymentLinks[name];

  saveState();
  alert(link ? "已儲存收款連結。" : "已清除收款連結。");
  renderBalancesAndSettlements();
}

function renderMembers() {
  memberCount.textContent = `${state.members.length} 人`;

  if (state.members.length === 0) {
    memberList.className = "member-list empty-state";
    memberList.textContent = "尚未加入成員";
    payerSelect.innerHTML = '<option value="">請先加入成員</option>';
    renderSplitArea();
    return;
  }

  memberList.className = "member-list";
  memberList.innerHTML = state.members.map(member => `
    <div class="member-row">
      <span class="member-name">${escapeHtml(member)}</span>
      <input
        type="text"
        value="${escapeAttr(state.paymentLinks[member] || "")}"
        data-link-input="${escapeAttr(member)}"
        placeholder="貼上 ${escapeAttr(member)} 的收款連結"
      />
      <button class="small-btn save-link" type="button"
        data-save-link="${escapeAttr(member)}">儲存連結</button>
      <button class="icon-btn" type="button"
        data-remove-member="${escapeAttr(member)}">×</button>
    </div>
  `).join("");

  payerSelect.innerHTML = `
    <option value="">請選擇付款人</option>
    ${state.members.map(member =>
      `<option value="${escapeAttr(member)}">${escapeHtml(member)}</option>`
    ).join("")}
  `;

  memberList.querySelectorAll("[data-save-link]").forEach(button => {
    button.addEventListener("click", () =>
      savePaymentLink(button.dataset.saveLink)
    );
  });

  memberList.querySelectorAll("[data-remove-member]").forEach(button => {
    button.addEventListener("click", () =>
      removeMember(button.dataset.removeMember)
    );
  });

  renderSplitArea();
}

function renderSplitArea() {
  const mode = splitMode.value;

  simpleSplitArea.classList.toggle("hidden", mode === "itemized");
  itemizedArea.classList.toggle("hidden", mode !== "itemized");
  baseAmountLabel.classList.toggle("hidden", mode === "itemized");

  if (state.members.length === 0) {
    participantsList.className = "participant-list empty-state";
    participantsList.textContent = "請先建立群組成員";
    itemList.innerHTML = '<div class="empty-state">請先建立群組成員</div>';
    updateTotals();
    return;
  }

  if (mode === "equal") {
    participantTitle.textContent = "哪些人有參與這筆消費？";
    participantHint.textContent = "勾選參與者後，餐點金額平均分。";
    customTotalNote.classList.add("hidden");
    expenseAmount.disabled = false;

    participantsList.innerHTML = state.members.map(member => `
      <label class="participant-option">
        <input type="checkbox" name="participant" value="${escapeAttr(member)}" checked />
        <span>${escapeHtml(member)}</span>
      </label>
    `).join("");
  }

  if (mode === "custom") {
    participantTitle.textContent = "每個人實際應付多少？";
    participantHint.textContent = "輸入各自餐點金額；服務費會另外平均加上。";
    customTotalNote.classList.remove("hidden");
    expenseAmount.disabled = true;

    participantsList.innerHTML = state.members.map(member => `
      <label class="participant-option custom">
        <input type="checkbox" name="participant" value="${escapeAttr(member)}" checked />
        <span>${escapeHtml(member)}</span>
        <input class="custom-share" type="number" min="0" step="0.01"
          placeholder="${escapeAttr(member)} 餐點金額" />
      </label>
    `).join("");

    participantsList.querySelectorAll(".custom-share").forEach(input => {
      input.addEventListener("input", updateTotals);
    });

    participantsList.querySelectorAll('input[type="checkbox"]').forEach(box => {
      box.addEventListener("change", () => {
        const row = box.closest(".participant-option");
        const input = row.querySelector(".custom-share");
        input.disabled = !box.checked;
        row.classList.toggle("disabled-row", !box.checked);
        if (!box.checked) input.value = "";
        updateTotals();
      });
    });
  }

  if (mode === "itemized") {
    expenseAmount.disabled = true;
    if (draftItems.length === 0) addDraftItem();
    renderItemList();
  }

  participantsList
    .querySelectorAll('input[name="participant"]')
    .forEach(box => box.addEventListener("change", updateTotals));

  updateTotals();
}

function getSelectedParticipants() {
  return [...document.querySelectorAll('input[name="participant"]:checked')]
    .map(input => input.value);
}

function getCustomBaseShares() {
  const shares = {};

  document.querySelectorAll(".participant-option.custom").forEach(row => {
    const checkbox = row.querySelector('input[type="checkbox"]');
    const input = row.querySelector(".custom-share");

    if (!checkbox.checked) return;

    const value = Number(input.value);
    if (value > 0) shares[checkbox.value] = round2(value);
  });

  return shares;
}

function addDraftItem() {
  draftItems.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    name: "",
    amount: "",
    participants: [...state.members]
  });
}

function removeDraftItem(id) {
  if (!confirm("確定要刪除這個品項嗎？")) return;

  draftItems = draftItems.filter(item => item.id !== id);
  if (draftItems.length === 0) addDraftItem();
  renderItemList();
  updateTotals();
}

function renderItemList() {
  if (state.members.length === 0) {
    itemList.innerHTML = '<div class="empty-state">請先建立群組成員</div>';
    return;
  }

  itemList.innerHTML = draftItems.map((item, index) => `
    <div class="item-card" data-item-id="${item.id}">
      <div class="item-top">
        <label>
          品項 ${index + 1}
          <input class="item-name" type="text"
            value="${escapeAttr(item.name)}" placeholder="例如：啤酒" />
        </label>
        <label>
          金額
          <input class="item-amount" type="number" min="0" step="0.01"
            value="${escapeAttr(item.amount)}" placeholder="300" />
        </label>
        <button class="icon-btn remove-item" type="button">🗑️</button>
      </div>

      <div class="item-participants">
        ${state.members.map(member => `
          <label class="item-check">
            <input type="checkbox" value="${escapeAttr(member)}"
              ${item.participants.includes(member) ? "checked" : ""} />
            <span>${escapeHtml(member)}</span>
          </label>
        `).join("")}
      </div>
    </div>
  `).join("");

  itemList.querySelectorAll(".item-card").forEach(card => {
    const item = draftItems.find(x => x.id === card.dataset.itemId);
    const nameInput = card.querySelector(".item-name");
    const amountInput = card.querySelector(".item-amount");

    nameInput.addEventListener("input", () => {
      item.name = nameInput.value;
    });

    amountInput.addEventListener("input", () => {
      item.amount = amountInput.value;
      updateTotals();
    });

    card.querySelectorAll('.item-participants input[type="checkbox"]')
      .forEach(box => {
        box.addEventListener("change", () => {
          item.participants = [...card.querySelectorAll(
            '.item-participants input[type="checkbox"]:checked'
          )].map(x => x.value);
          updateTotals();
        });
      });

    card.querySelector(".remove-item").addEventListener("click", () => {
      removeDraftItem(item.id);
    });
  });
}

function getItemizedData() {
  return draftItems.map(item => ({
    id: item.id,
    name: item.name.trim() || "未命名品項",
    amount: round2(Number(item.amount || 0)),
    participants: [...item.participants]
  }));
}

function getBaseData() {
  const mode = splitMode.value;

  if (mode === "equal") {
    const participants = getSelectedParticipants();
    const amount = round2(Number(expenseAmount.value || 0));
    const shares = {};

    if (participants.length > 0) {
      const each = amount / participants.length;
      participants.forEach(name => shares[name] = each);
    }

    return { baseAmount: amount, participants, shares, items: [] };
  }

  if (mode === "custom") {
    const shares = getCustomBaseShares();
    const participants = Object.keys(shares);
    const baseAmount = round2(
      Object.values(shares).reduce((sum, value) => sum + value, 0)
    );

    return { baseAmount, participants, shares, items: [] };
  }

  const items = getItemizedData();
  const shares = {};
  const participantSet = new Set();

  for (const item of items) {
    if (item.amount <= 0 || item.participants.length === 0) continue;

    const each = item.amount / item.participants.length;
    item.participants.forEach(name => {
      participantSet.add(name);
      shares[name] = (shares[name] || 0) + each;
    });
  }

  const participants = [...participantSet];
  const baseAmount = round2(
    items.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  );

  return { baseAmount, participants, shares, items };
}

function calculateServiceFee(baseAmount) {
  const type = serviceType.value;
  const value = Number(serviceValue.value || 0);

  if (type === "none") return 0;
  if (type === "percent10") return round2(baseAmount * 0.10);
  if (type === "customPercent") return round2(baseAmount * (value / 100));
  if (type === "fixed") return round2(value);

  return 0;
}

function updateTotals() {
  const base = getBaseData();

  if (splitMode.value === "custom") {
    customTotal.textContent = money(base.baseAmount);
  }

  if (splitMode.value === "itemized") {
    itemSubtotal.textContent = money(base.baseAmount);
  }

  const fee = calculateServiceFee(base.baseAmount);
  serviceFeeTotal.textContent = money(fee);
  grandTotal.textContent = money(round2(base.baseAmount + fee));
}

function resetExpenseForm() {
  expenseName.value = "";
  expenseAmount.value = "";
  payerSelect.value = "";
  splitMode.value = "equal";
  serviceType.value = "none";
  serviceValue.value = "";
  draftItems = [];
  addDraftItem();
  renderServiceControls();
  renderSplitArea();
  updateTotals();
}

function addExpense() {
  showMessage("");

  const name = expenseName.value.trim();
  const payer = payerSelect.value;
  const mode = splitMode.value;
  const base = getBaseData();

  if (state.members.length < 2) {
    showMessage("請至少加入 2 位成員。");
    return;
  }

  if (!name) {
    showMessage("請輸入消費名稱。");
    return;
  }

  if (!payer) {
    showMessage("請選擇付款人。");
    return;
  }

  if (base.baseAmount <= 0) {
    showMessage("請輸入有效的餐點／消費金額。");
    return;
  }

  if (base.participants.length === 0) {
    showMessage("請至少指定 1 位參與者。");
    return;
  }

  if (mode === "custom") {
    const checked = [...document.querySelectorAll(
      '.participant-option.custom input[type="checkbox"]:checked'
    )];

    const invalid = checked.some(box => {
      const input = box.closest(".participant-option").querySelector(".custom-share");
      return Number(input.value) <= 0;
    });

    if (invalid) {
      showMessage("已勾選的參與者都要輸入大於 0 的餐點金額。");
      return;
    }
  }

  if (mode === "itemized") {
    const items = getItemizedData();

    if (items.some(item => item.amount <= 0)) {
      showMessage("每個品項都要輸入大於 0 的金額。");
      return;
    }

    if (items.some(item => item.participants.length === 0)) {
      showMessage("每個品項至少要選 1 位參與者。");
      return;
    }
  }

  const fee = calculateServiceFee(base.baseAmount);
  const finalShares = { ...base.shares };

  if (fee > 0) {
    const feeEach = fee / base.participants.length;
    base.participants.forEach(name => {
      finalShares[name] = (finalShares[name] || 0) + feeEach;
    });
  }

  if (!base.participants.includes(payer)) {
    const ok = confirm("付款人沒有參與這筆消費。這可能是代墊款，仍要新增嗎？");
    if (!ok) return;
  }

  state.expenses.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    splitMode: mode,
    payer,
    baseAmount: round2(base.baseAmount),
    serviceFee: round2(fee),
    amount: round2(base.baseAmount + fee),
    participants: base.participants,
    serviceParticipants: base.participants,
    shares: finalShares,
    items: base.items,
    createdAt: new Date().toISOString()
  });

  state.completedSettlements = {};
  resetExpenseForm();

  saveState();
  render();
  showMessage("已新增消費。", true);

  setTimeout(() => showMessage(""), 1500);
}

function deleteExpense(id) {
  const expense = state.expenses.find(item => item.id === id);
  if (!expense) return;
  if (!confirm(`確定要刪除消費「${expense.name}」嗎？`)) return;

  state.expenses = state.expenses.filter(expense => expense.id !== id);
  state.completedSettlements = {};
  saveState();
  render();
}

function calculateBalances() {
  const balances = Object.fromEntries(
    state.members.map(member => [member, 0])
  );

  for (const expense of state.expenses) {
    if (!(expense.payer in balances)) continue;

    balances[expense.payer] += Number(expense.amount || 0);

    for (const [participant, share] of Object.entries(expense.shares || {})) {
      if (!(participant in balances)) continue;
      balances[participant] -= Number(share || 0);
    }
  }

  for (const member of Object.keys(balances)) {
    balances[member] = round2(balances[member]);
  }

  return balances;
}

function calculateSettlements(balances) {
  const creditors = [];
  const debtors = [];

  for (const [name, balance] of Object.entries(balances)) {
    if (balance > 0.009) creditors.push({ name, amount: balance });
    else if (balance < -0.009) debtors.push({ name, amount: -balance });
  }

  creditors.sort((a,b) => b.amount - a.amount);
  debtors.sort((a,b) => b.amount - a.amount);

  const settlements = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const payment = round2(Math.min(debtor.amount, creditor.amount));

    if (payment > 0) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount: payment
      });
    }

    debtor.amount = round2(debtor.amount - payment);
    creditor.amount = round2(creditor.amount - payment);

    if (debtor.amount <= 0.009) i++;
    if (creditor.amount <= 0.009) j++;
  }

  return settlements;
}

function settlementKey(s) {
  return `${s.from}__${s.to}__${round2(s.amount)}`;
}

function getSettlementSummary() {
  const settlements = calculateSettlements(calculateBalances());

  if (settlements.length === 0) {
    return state.expenses.length === 0
      ? "SplitMate 結算摘要\n尚無消費紀錄，尚未產生結算款項。"
      : "SplitMate 結算摘要\n目前已結清，無需轉帳。";
  }

  const completedCount = settlements.filter(
    settlement => state.completedSettlements[settlementKey(settlement)]
  ).length;
  const lines = [
    "SplitMate 結算摘要",
    `待轉帳 ${settlements.length - completedCount} 筆｜已完成 ${completedCount} 筆`,
    ...settlements.map(settlement => {
      const completed = state.completedSettlements[settlementKey(settlement)];
      return `• ${settlement.from} → ${settlement.to}：${money(settlement.amount)}（${completed ? "已轉帳" : "待轉帳"}）`;
    })
  ];

  return lines.join("\n");
}

function renderSettlementSummary() {
  settlementSummary.textContent = getSettlementSummary();
  copySummaryMessage.textContent = "";
  copySummaryMessage.classList.remove("success");
}

function copyTextFallback(text) {
  const copyField = document.createElement("textarea");
  copyField.value = text;
  copyField.setAttribute("readonly", "");
  copyField.style.position = "fixed";
  copyField.style.opacity = "0";
  document.body.append(copyField);

  try {
    copyField.select();
    return document.execCommand("copy");
  } finally {
    copyField.remove();
  }
}

async function copySettlementSummary() {
  const summary = getSettlementSummary();

  try {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(summary);
      } catch {
        if (!copyTextFallback(summary)) throw new Error("Clipboard copy command was rejected.");
      }
    } else {
      if (!copyTextFallback(summary)) throw new Error("Clipboard copy command was rejected.");
    }

    copySummaryMessage.textContent = "已複製結算摘要，可以貼到群組分享。";
    copySummaryMessage.classList.add("success");
  } catch {
    copySummaryMessage.textContent = "無法自動複製，請選取上方摘要文字後手動複製。";
    copySummaryMessage.classList.remove("success");
  }
}

function renderExpenses() {
  expenseCount.textContent = `${state.expenses.length} 筆`;

  const total = state.expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0), 0
  );

  heroTotal.textContent = money(round2(total));
  heroExpenseCount.textContent = `${state.expenses.length} 筆消費`;

  if (state.expenses.length === 0) {
    expenseList.className = "expense-list empty-state";
    expenseList.textContent = "還沒有消費紀錄";
    return;
  }

  expenseList.className = "expense-list";
  expenseList.innerHTML = state.expenses
    .slice().reverse()
    .map(expense => {
      const modeLabel =
        expense.splitMode === "itemized"
          ? "品項分帳"
          : expense.splitMode === "custom"
            ? "各自金額"
            : "平均分帳";

      const shareText = Object.entries(expense.shares || {})
        .map(([person, share]) =>
          `${escapeHtml(person)} ${money(round2(share))}`
        ).join(" · ");

      const feeText = Number(expense.serviceFee || 0) > 0
        ? ` · 服務費 ${money(expense.serviceFee)}`
        : "";

      const itemText =
        expense.splitMode === "itemized" && Array.isArray(expense.items)
          ? `<br><small>${expense.items.map(item =>
              `${escapeHtml(item.name)} ${money(item.amount)}`
            ).join(" ｜ ")}</small>`
          : "";

      return `
        <div class="expense-row">
          <div>
            <strong>${escapeHtml(expense.name)}</strong>
            <br>
            <small>${modeLabel}${feeText}</small>
            ${itemText}
          </div>
          <div class="amount">${money(expense.amount)}</div>
          <div class="share-summary">
            <small>付款人：<strong>${escapeHtml(expense.payer)}</strong></small><br>
            <small>${shareText}</small>
          </div>
          <button class="icon-btn" type="button"
            data-delete-expense="${expense.id}">🗑️</button>
        </div>
      `;
    }).join("");

  expenseList.querySelectorAll("[data-delete-expense]").forEach(button => {
    button.addEventListener("click", () =>
      deleteExpense(button.dataset.deleteExpense)
    );
  });
}

function renderBalancesAndSettlements() {
  renderSettlementSummary();

  if (state.members.length === 0) {
    balanceList.className = "balance-list empty-state";
    balanceList.textContent = "加入消費後，這裡會顯示每個人的收付款狀態";
    settlementList.className = "settlement-list empty-state";
    settlementList.textContent = "尚無需要結算的款項";
    settlementProgress.textContent = "0 / 0";
    settlementProgress.classList.remove("complete");
    return;
  }

  const balances = calculateBalances();

  balanceList.className = "balance-list";
  balanceList.innerHTML = state.members.map(member => {
    const balance = balances[member];
    const css =
      balance > 0.009 ? "positive" :
      balance < -0.009 ? "negative" : "neutral";

    const label =
      balance > 0.009 ? "應收" :
      balance < -0.009 ? "應付" : "已結清";

    return `
      <div class="balance-row">
        <div>
          <strong>${escapeHtml(member)}</strong><br>
          <small>${label}</small>
        </div>
        <span class="balance-number ${css}">
          ${balance > 0 ? "+" : ""}${money(balance)}
        </span>
      </div>
    `;
  }).join("");

  const settlements = calculateSettlements(balances);

  if (settlements.length === 0) {
    settlementList.className = "settlement-list empty-state";
    settlementList.textContent =
      state.expenses.length === 0
        ? "新增消費後，這裡會自動整理結算方式"
        : "目前帳目已結清 🎉";
    settlementProgress.textContent = "0 / 0";
    settlementProgress.classList.remove("complete");
    return;
  }

  const completedCount = settlements.filter(
    s => state.completedSettlements[settlementKey(s)]
  ).length;

  settlementProgress.textContent =
    `${completedCount} / ${settlements.length}`;
  settlementProgress.classList.toggle(
    "complete",
    completedCount === settlements.length
  );
  if (completedCount === settlements.length) {
    settlementProgress.textContent = "全部完成";
  }

  settlementList.className = "settlement-list";
  settlementList.innerHTML = settlements.map(s => {
    const key = settlementKey(s);
    const completed = Boolean(state.completedSettlements[key]);
    const url = safeUrl(state.paymentLinks[s.to] || "");

    return `
      <div class="settlement-row ${completed ? "completed" : ""}">
        <input class="settlement-check" type="checkbox"
          data-settlement-key="${escapeAttr(key)}"
          aria-label="${completed ? "取消已轉帳" : "標記為已轉帳"}：${escapeAttr(s.from)} 轉給 ${escapeAttr(s.to)}"
          ${completed ? "checked" : ""} />

        <div class="settlement-main">
          <strong>${escapeHtml(s.from)}</strong>
          <span class="settlement-arrow">→ ${money(s.amount)} →</span>
          <strong class="settlement-to">${escapeHtml(s.to)}</strong>
        </div>

        <div class="transfer-actions">
          ${
            url
              ? `<a class="transfer-link" href="${escapeAttr(url)}"
                   target="_blank" rel="noopener noreferrer">前往轉帳</a>`
              : `<span class="transfer-link missing">未設定連結</span>`
          }
          ${completed ? `<span class="paid-label">✓ 已轉帳</span>` : ""}
        </div>
      </div>
    `;
  }).join("");

  settlementList.querySelectorAll("[data-settlement-key]").forEach(box => {
    box.addEventListener("change", () => {
      const key = box.dataset.settlementKey;

      if (box.checked) {
        state.completedSettlements[key] = true;
        showMessage("已標記為已轉帳。", true);
      } else {
        delete state.completedSettlements[key];
        showMessage("已取消已轉帳狀態。");
      }

      saveState();
      renderBalancesAndSettlements();
    });
  });
}

function renderServiceControls() {
  const type = serviceType.value;
  const needsValue = type === "customPercent" || type === "fixed";

  serviceValueLabel.classList.toggle("hidden", !needsValue);

  if (type === "customPercent") {
    serviceValueText.textContent = "服務費百分比 (%)";
    serviceValue.placeholder = "例如 10";
  } else if (type === "fixed") {
    serviceValueText.textContent = "服務費固定金額";
    serviceValue.placeholder = "例如 100";
  }

  updateTotals();
}

function render() {
  renderMembers();
  renderExpenses();
  renderBalancesAndSettlements();
  renderServiceControls();
}

function showStep(step) {
  currentStep = Math.min(STEP_COUNT, Math.max(1, step));

  stepPages.forEach(page => {
    page.hidden = Number(page.dataset.stepPage) !== currentStep;
  });

  stepButtons.forEach(button => {
    if (Number(button.dataset.stepTarget) === currentStep) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  stepPageIndicator.textContent = `STEP ${currentStep} / ${STEP_COUNT}`;
  prevStepBtn.disabled = currentStep === 1;
  nextStepBtn.disabled = currentStep === STEP_COUNT;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

stepButtons.forEach(button => {
  button.addEventListener("click", () => {
    showStep(Number(button.dataset.stepTarget));
  });
});
prevStepBtn.addEventListener("click", () => showStep(currentStep - 1));
nextStepBtn.addEventListener("click", () => showStep(currentStep + 1));

addMemberBtn.addEventListener("click", addMember);
memberInput.addEventListener("keydown", e => {
  if (e.key === "Enter") addMember();
});

splitMode.addEventListener("change", () => {
  expenseAmount.value = "";
  renderSplitArea();
});

selectAllBtn.addEventListener("click", () => {
  const boxes = [...document.querySelectorAll(
    'input[name="participant"]'
  )];

  if (boxes.length === 0) return;

  const allChecked = boxes.every(box => box.checked);

  boxes.forEach(box => {
    box.checked = !allChecked;

    if (splitMode.value === "custom") {
      const row = box.closest(".participant-option");
      const input = row.querySelector(".custom-share");
      input.disabled = allChecked;
      row.classList.toggle("disabled-row", allChecked);
      if (allChecked) input.value = "";
    }
  });

  updateTotals();
});

addItemBtn.addEventListener("click", () => {
  addDraftItem();
  renderItemList();
  updateTotals();
});

expenseAmount.addEventListener("input", updateTotals);
serviceType.addEventListener("change", renderServiceControls);
serviceValue.addEventListener("input", updateTotals);
addExpenseBtn.addEventListener("click", addExpense);
copySettlementBtn.addEventListener("click", copySettlementSummary);

resetBtn.addEventListener("click", () => {
  const ok = confirm("確定要清除所有成員、消費與付款狀態嗎？");
  if (!ok) return;

  state.members = [];
  state.paymentLinks = {};
  state.expenses = [];
  state.completedSettlements = {};
  draftItems = [];
  addDraftItem();

  saveState();
  render();
});

addDraftItem();
render();
showStep(currentStep);
