const STORAGE_KEY = "splitmate-v1-1-data";
const OLD_STORAGE_KEY = "splitmate-v1-data";

const state = loadState();

const memberInput = document.querySelector("#memberInput");
const memberLinkInput = document.querySelector("#memberLinkInput");
const addMemberBtn = document.querySelector("#addMemberBtn");
const memberList = document.querySelector("#memberList");
const memberCount = document.querySelector("#memberCount");

const expenseName = document.querySelector("#expenseName");
const expenseAmount = document.querySelector("#expenseAmount");
const splitMode = document.querySelector("#splitMode");
const payerSelect = document.querySelector("#payerSelect");
const participantsList = document.querySelector("#participantsList");
const selectAllBtn = document.querySelector("#selectAllBtn");
const participantTitle = document.querySelector("#participantTitle");
const participantHint = document.querySelector("#participantHint");
const customTotalNote = document.querySelector("#customTotalNote");
const customTotal = document.querySelector("#customTotal");
const addExpenseBtn = document.querySelector("#addExpenseBtn");
const formMessage = document.querySelector("#formMessage");

const expenseList = document.querySelector("#expenseList");
const expenseCount = document.querySelector("#expenseCount");
const heroTotal = document.querySelector("#heroTotal");
const heroExpenseCount = document.querySelector("#heroExpenseCount");

const balanceList = document.querySelector("#balanceList");
const settlementList = document.querySelector("#settlementList");
const settlementProgress = document.querySelector("#settlementProgress");
const resetBtn = document.querySelector("#resetBtn");

function createEmptyState() {
  return {
    members: [],
    paymentLinks: {},
    expenses: [],
    completedSettlements: {}
  };
}

function loadState() {
  const current = localStorage.getItem(STORAGE_KEY);

  if (current) {
    try {
      return migrateState(JSON.parse(current));
    } catch {
      return createEmptyState();
    }
  }

  const old = localStorage.getItem(OLD_STORAGE_KEY);
  if (old) {
    try {
      return migrateState(JSON.parse(old));
    } catch {
      return createEmptyState();
    }
  }

  return createEmptyState();
}

function migrateState(raw) {
  const migrated = createEmptyState();

  migrated.members = Array.isArray(raw.members)
    ? raw.members.map(member =>
        typeof member === "string" ? member : String(member.name || "")
      ).filter(Boolean)
    : [];

  migrated.paymentLinks = raw.paymentLinks && typeof raw.paymentLinks === "object"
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

        let shares = expense.shares && typeof expense.shares === "object"
          ? expense.shares
          : null;

        if (!shares && participants.length > 0) {
          const equalShare = Number(expense.amount || 0) / participants.length;
          shares = Object.fromEntries(
            participants.map(name => [name, round2(equalShare)])
          );
        }

        return {
          ...expense,
          splitMode: expense.splitMode || "equal",
          participants,
          shares: shares || {}
        };
      })
    : [];

  return migrated;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  const number = Number(value || 0);
  const abs = Math.abs(number);

  return `${number < 0 ? "-" : ""}$${abs.toLocaleString("zh-TW", {
    minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function addMember() {
  const name = memberInput.value.trim();
  const link = memberLinkInput.value.trim();

  if (!name) return;

  const duplicate = state.members.some(
    member => member.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    alert("這個名字已經在群組裡了。");
    memberInput.focus();
    return;
  }

  if (link && !safeUrl(link)) {
    alert("轉帳連結格式不安全或無法辨識，請使用 http(s):// 或合法 App 連結。");
    return;
  }

  state.members.push(name);
  if (link) state.paymentLinks[name] = link;

  memberInput.value = "";
  memberLinkInput.value = "";
  saveState();
  render();
  memberInput.focus();
}

function removeMember(name) {
  const isUsed = state.expenses.some(
    expense =>
      expense.payer === name ||
      expense.participants.includes(name)
  );

  if (isUsed) {
    alert("這位成員已經出現在消費紀錄中，請先刪除相關消費。");
    return;
  }

  state.members = state.members.filter(member => member !== name);
  delete state.paymentLinks[name];
  saveState();
  render();
}

function savePaymentLink(name) {
  const input = document.querySelector(`[data-link-input="${cssEscape(name)}"]`);
  if (!input) return;

  const link = input.value.trim();

  if (link && !safeUrl(link)) {
    alert("轉帳連結格式不安全或無法辨識，請使用 http(s):// 或合法 App 連結。");
    return;
  }

  if (link) {
    state.paymentLinks[name] = link;
  } else {
    delete state.paymentLinks[name];
  }

  saveState();
  alert(link ? "已儲存收款連結。" : "已清除收款連結。");
  renderBalancesAndSettlements();
}

function getSelectedParticipants() {
  return [...document.querySelectorAll('input[name="participant"]:checked')]
    .map(input => input.value);
}

function getCustomShares() {
  const shares = {};

  document.querySelectorAll(".participant-option.custom").forEach(row => {
    const checkbox = row.querySelector('input[type="checkbox"]');
    const amountInput = row.querySelector(".custom-share");

    if (!checkbox.checked) return;

    const amount = Number(amountInput.value);
    if (amount > 0) shares[checkbox.value] = round2(amount);
  });

  return shares;
}

function updateCustomTotal() {
  if (splitMode.value !== "custom") return;

  const shares = getCustomShares();
  const total = round2(
    Object.values(shares).reduce((sum, amount) => sum + amount, 0)
  );

  customTotal.textContent = money(total);
  expenseAmount.value = total > 0 ? total : "";
}

function addExpense() {
  const name = expenseName.value.trim();
  const payer = payerSelect.value;
  const mode = splitMode.value;

  formMessage.textContent = "";
  formMessage.style.color = "";

  if (state.members.length < 2) {
    showFormError("請至少加入 2 位成員。");
    return;
  }

  if (!name) {
    showFormError("請輸入消費項目。");
    return;
  }

  if (!payer) {
    showFormError("請選擇付款人。");
    return;
  }

  let amount = 0;
  let participants = [];
  let shares = {};

  if (mode === "equal") {
    amount = Number(expenseAmount.value);
    participants = getSelectedParticipants();

    if (!amount || amount <= 0) {
      showFormError("請輸入有效金額。");
      return;
    }

    if (participants.length === 0) {
      showFormError("請至少選擇 1 位參與者。");
      return;
    }

    const exactShare = amount / participants.length;
    shares = Object.fromEntries(
      participants.map(person => [person, exactShare])
    );
  } else {
    shares = getCustomShares();
    participants = Object.keys(shares);
    amount = round2(
      Object.values(shares).reduce((sum, value) => sum + value, 0)
    );

    if (participants.length === 0) {
      showFormError("請至少勾選 1 位參與者，並輸入他的應付金額。");
      return;
    }

    const checkedButEmpty = [...document.querySelectorAll(
      '.participant-option.custom input[type="checkbox"]:checked'
    )].some(checkbox => {
      const row = checkbox.closest(".participant-option");
      const input = row.querySelector(".custom-share");
      return Number(input.value) <= 0;
    });

    if (checkedButEmpty) {
      showFormError("已勾選的參與者都要輸入大於 0 的金額。");
      return;
    }
  }

  if (!participants.includes(payer)) {
    const continueAdd = confirm(
      "付款人沒有參與這筆消費。這可能是代墊款，仍要新增嗎？"
    );
    if (!continueAdd) return;
  }

  state.expenses.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    amount: round2(amount),
    payer,
    participants,
    splitMode: mode,
    shares,
    createdAt: new Date().toISOString()
  });

  // 帳目改變後，舊的完成狀態可能已經不再對應。
  state.completedSettlements = {};

  expenseName.value = "";
  expenseAmount.value = "";
  saveState();
  render();

  formMessage.textContent = "已新增消費。";
  formMessage.style.color = "#16835b";
  setTimeout(() => {
    formMessage.textContent = "";
    formMessage.style.color = "";
  }, 1500);
}

function showFormError(message) {
  formMessage.textContent = message;
  formMessage.style.color = "";
}

function deleteExpense(id) {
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

    for (const participant of expense.participants) {
      if (!(participant in balances)) continue;
      balances[participant] -= Number(expense.shares?.[participant] || 0);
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
    if (balance > 0.009) {
      creditors.push({ name, amount: balance });
    } else if (balance < -0.009) {
      debtors.push({ name, amount: -balance });
    }
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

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

function settlementKey(settlement) {
  return `${settlement.from}__${settlement.to}__${round2(settlement.amount)}`;
}

function renderMembers() {
  memberCount.textContent = `${state.members.length} 人`;

  if (state.members.length === 0) {
    memberList.className = "member-list empty-state";
    memberList.textContent = "尚未加入成員";
    payerSelect.innerHTML = '<option value="">請先加入成員</option>';
    renderParticipantControls();
    return;
  }

  memberList.className = "member-list";
  memberList.innerHTML = state.members
    .map(member => `
      <div class="member-row">
        <span class="member-name">${escapeHtml(member)}</span>
        <input
          type="text"
          value="${escapeAttr(state.paymentLinks[member] || "")}"
          data-link-input="${escapeAttr(member)}"
          placeholder="貼上 ${escapeAttr(member)} 的收款連結"
        />
        <button class="small-btn save-link" type="button" data-save-link="${escapeAttr(member)}">儲存連結</button>
        <button class="icon-btn" type="button" data-remove-member="${escapeAttr(member)}" aria-label="移除 ${escapeAttr(member)}">×</button>
      </div>
    `)
    .join("");

  payerSelect.innerHTML = `
    <option value="">請選擇付款人</option>
    ${state.members
      .map(member => `<option value="${escapeAttr(member)}">${escapeHtml(member)}</option>`)
      .join("")}
  `;

  memberList.querySelectorAll("[data-save-link]").forEach(button => {
    button.addEventListener("click", () => savePaymentLink(button.dataset.saveLink));
  });

  memberList.querySelectorAll("[data-remove-member]").forEach(button => {
    button.addEventListener("click", () => removeMember(button.dataset.removeMember));
  });

  renderParticipantControls();
}

function renderParticipantControls() {
  const mode = splitMode.value;

  if (state.members.length === 0) {
    participantsList.className = "participant-list empty-state";
    participantsList.textContent = "請先建立群組成員";
    customTotalNote.classList.add("hidden");
    return;
  }

  participantsList.className = "participant-list";

  if (mode === "equal") {
    participantTitle.textContent = "哪些人有參與這筆消費？";
    participantHint.textContent = "平均分帳時，只要勾選有參與的人。";
    customTotalNote.classList.add("hidden");
    expenseAmount.disabled = false;
    expenseAmount.placeholder = "1200";

    participantsList.innerHTML = state.members
      .map(member => `
        <label class="participant-option">
          <input type="checkbox" name="participant" value="${escapeAttr(member)}" checked />
          <span>${escapeHtml(member)}</span>
        </label>
      `)
      .join("");
  } else {
    participantTitle.textContent = "每個人實際應付多少？";
    participantHint.textContent = "勾選參與者並輸入各自金額，總金額會自動加總。";
    customTotalNote.classList.remove("hidden");
    expenseAmount.disabled = true;
    expenseAmount.placeholder = "由下方自動加總";

    participantsList.innerHTML = state.members
      .map(member => `
        <label class="participant-option custom">
          <input type="checkbox" name="participant" value="${escapeAttr(member)}" checked />
          <span>${escapeHtml(member)}</span>
          <input
            class="custom-share"
            data-share-member="${escapeAttr(member)}"
            type="number"
            min="0"
            step="0.01"
            placeholder="${escapeAttr(member)} 應付"
          />
        </label>
      `)
      .join("");

    participantsList.querySelectorAll(".custom-share").forEach(input => {
      input.addEventListener("input", updateCustomTotal);
    });

    participantsList.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener("change", () => {
        const row = checkbox.closest(".participant-option");
        const input = row.querySelector(".custom-share");
        input.disabled = !checkbox.checked;
        row.classList.toggle("disabled-row", !checkbox.checked);
        if (!checkbox.checked) input.value = "";
        updateCustomTotal();
      });
    });

    updateCustomTotal();
  }
}

function renderExpenses() {
  expenseCount.textContent = `${state.expenses.length} 筆`;

  const total = state.expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  heroTotal.textContent = money(round2(total));
  heroExpenseCount.textContent = `${state.expenses.length} 筆消費`;

  if (state.expenses.length === 0) {
    expenseList.className = "expense-list empty-state";
    expenseList.textContent = "還沒有消費紀錄";
    return;
  }

  expenseList.className = "expense-list";
  expenseList.innerHTML = state.expenses
    .slice()
    .reverse()
    .map(expense => {
      const shareText = expense.participants
        .map(person => `${escapeHtml(person)} ${money(round2(expense.shares?.[person] || 0))}`)
        .join(" · ");

      return `
        <div class="expense-row">
          <div>
            <strong>${escapeHtml(expense.name)}</strong>
            <br>
            <small>${expense.splitMode === "custom" ? "各自金額" : "平均分帳"} · ${expense.participants.length} 人</small>
          </div>
          <div class="amount">${money(expense.amount)}</div>
          <div class="share-summary">
            <small>付款人：<strong>${escapeHtml(expense.payer)}</strong></small><br>
            <small>${shareText}</small>
          </div>
          <button class="icon-btn" type="button" data-delete-expense="${expense.id}" title="刪除">🗑️</button>
        </div>
      `;
    })
    .join("");

  expenseList.querySelectorAll("[data-delete-expense]").forEach(button => {
    button.addEventListener("click", () => deleteExpense(button.dataset.deleteExpense));
  });
}

function renderBalancesAndSettlements() {
  if (state.members.length === 0) {
    balanceList.className = "balance-list empty-state";
    balanceList.textContent = "加入消費後，這裡會顯示每個人的收付款狀態";
    settlementList.className = "settlement-list empty-state";
    settlementList.textContent = "尚無需要結算的款項";
    settlementProgress.textContent = "0 / 0";
    return;
  }

  const balances = calculateBalances();

  balanceList.className = "balance-list";
  balanceList.innerHTML = state.members
    .map(member => {
      const balance = balances[member];
      const cssClass = balance > 0.009 ? "positive" : balance < -0.009 ? "negative" : "neutral";
      const label = balance > 0.009
        ? "應收"
        : balance < -0.009
          ? "應付"
          : "已結清";

      return `
        <div class="balance-row">
          <div>
            <strong>${escapeHtml(member)}</strong>
            <br>
            <small>${label}</small>
          </div>
          <span class="balance-number ${cssClass}">
            ${balance > 0 ? "+" : ""}${money(balance)}
          </span>
        </div>
      `;
    })
    .join("");

  const settlements = calculateSettlements(balances);

  if (settlements.length === 0) {
    settlementList.className = "settlement-list empty-state";
    settlementList.textContent = state.expenses.length === 0
      ? "新增消費後，這裡會自動整理結算方式"
      : "目前帳目已結清 🎉";
    settlementProgress.textContent = "0 / 0";
    return;
  }

  const completedCount = settlements.filter(
    settlement => state.completedSettlements[settlementKey(settlement)]
  ).length;

  settlementProgress.textContent = `${completedCount} / ${settlements.length}`;

  settlementList.className = "settlement-list";
  settlementList.innerHTML = settlements
    .map(settlement => {
      const key = settlementKey(settlement);
      const completed = Boolean(state.completedSettlements[key]);
      const url = safeUrl(state.paymentLinks[settlement.to] || "");

      return `
        <div class="settlement-row ${completed ? "completed" : ""}">
          <input
            class="settlement-check"
            type="checkbox"
            data-settlement-key="${escapeAttr(key)}"
            ${completed ? "checked" : ""}
            aria-label="標記 ${escapeAttr(settlement.from)} 已轉帳給 ${escapeAttr(settlement.to)}"
          />

          <div class="settlement-main">
            <strong>${escapeHtml(settlement.from)}</strong>
            <span class="settlement-arrow">→ ${money(settlement.amount)} →</span>
            <strong class="settlement-to">${escapeHtml(settlement.to)}</strong>
          </div>

          <div class="transfer-actions">
            ${
              url
                ? `<a class="transfer-link" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">前往轉帳</a>`
                : `<span class="transfer-link missing">未設定連結</span>`
            }
            ${completed ? `<span class="paid-label">✓ 已轉帳</span>` : ""}
          </div>
        </div>
      `;
    })
    .join("");

  settlementList.querySelectorAll("[data-settlement-key]").forEach(checkbox => {
    checkbox.addEventListener("change", () => {
      const key = checkbox.dataset.settlementKey;

      if (checkbox.checked) {
        state.completedSettlements[key] = true;
      } else {
        delete state.completedSettlements[key];
      }

      saveState();
      renderBalancesAndSettlements();
    });
  });
}

function render() {
  renderMembers();
  renderExpenses();
  renderBalancesAndSettlements();
}

function safeUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";

  const lower = url.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "";
  }

  // 支援一般網頁網址與合法 App scheme，例如 bankapp://...
  if (
    /^https?:\/\//i.test(url) ||
    /^[a-z][a-z0-9+.-]*:\/\/.+/i.test(url)
  ) {
    return url;
  }

  return "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function cssEscape(value) {
  if (window.CSS && CSS.escape) return CSS.escape(value);
  return String(value).replace(/["\\]/g, "\\$&");
}

addMemberBtn.addEventListener("click", addMember);
memberInput.addEventListener("keydown", event => {
  if (event.key === "Enter") addMember();
});

addExpenseBtn.addEventListener("click", addExpense);

splitMode.addEventListener("change", () => {
  expenseAmount.value = "";
  renderParticipantControls();
});

selectAllBtn.addEventListener("click", () => {
  const checkboxes = [...document.querySelectorAll('input[name="participant"]')];
  if (checkboxes.length === 0) return;

  const allChecked = checkboxes.every(input => input.checked);

  checkboxes.forEach(input => {
    input.checked = !allChecked;

    if (splitMode.value === "custom") {
      const row = input.closest(".participant-option");
      const amountInput = row.querySelector(".custom-share");
      amountInput.disabled = allChecked;
      row.classList.toggle("disabled-row", allChecked);
      if (allChecked) amountInput.value = "";
    }
  });

  selectAllBtn.textContent = allChecked ? "全部選取" : "取消全選";
  updateCustomTotal();
});

resetBtn.addEventListener("click", () => {
  const ok = confirm("確定要清除所有成員、消費紀錄與付款狀態嗎？");
  if (!ok) return;

  state.members = [];
  state.paymentLinks = {};
  state.expenses = [];
  state.completedSettlements = {};
  saveState();
  render();
});

render();
