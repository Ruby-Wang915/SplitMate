const STORAGE_KEY = "splitmate-v1-data";

const state = loadState();

const memberInput = document.querySelector("#memberInput");
const addMemberBtn = document.querySelector("#addMemberBtn");
const memberList = document.querySelector("#memberList");
const memberCount = document.querySelector("#memberCount");

const expenseName = document.querySelector("#expenseName");
const expenseAmount = document.querySelector("#expenseAmount");
const payerSelect = document.querySelector("#payerSelect");
const participantsList = document.querySelector("#participantsList");
const selectAllBtn = document.querySelector("#selectAllBtn");
const addExpenseBtn = document.querySelector("#addExpenseBtn");
const formMessage = document.querySelector("#formMessage");

const expenseList = document.querySelector("#expenseList");
const expenseCount = document.querySelector("#expenseCount");
const heroTotal = document.querySelector("#heroTotal");
const heroExpenseCount = document.querySelector("#heroExpenseCount");

const balanceList = document.querySelector("#balanceList");
const settlementList = document.querySelector("#settlementList");
const resetBtn = document.querySelector("#resetBtn");

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return {
      members: [],
      expenses: []
    };
  }

  try {
    return JSON.parse(saved);
  } catch {
    return {
      members: [],
      expenses: []
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return `$${Number(value).toLocaleString("zh-TW", {
    minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function addMember() {
  const name = memberInput.value.trim();

  if (!name) return;

  const duplicate = state.members.some(
    member => member.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    memberInput.value = "";
    memberInput.focus();
    return;
  }

  state.members.push(name);
  memberInput.value = "";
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
  saveState();
  render();
}

function getSelectedParticipants() {
  return [...document.querySelectorAll('input[name="participant"]:checked')]
    .map(input => input.value);
}

function addExpense() {
  const name = expenseName.value.trim();
  const amount = Number(expenseAmount.value);
  const payer = payerSelect.value;
  const participants = getSelectedParticipants();

  formMessage.textContent = "";

  if (state.members.length < 2) {
    formMessage.textContent = "請至少加入 2 位成員。";
    return;
  }

  if (!name) {
    formMessage.textContent = "請輸入消費項目。";
    return;
  }

  if (!amount || amount <= 0) {
    formMessage.textContent = "請輸入有效金額。";
    return;
  }

  if (!payer) {
    formMessage.textContent = "請選擇付款人。";
    return;
  }

  if (participants.length === 0) {
    formMessage.textContent = "請至少選擇 1 位參與者。";
    return;
  }

  if (!participants.includes(payer)) {
    const continueAdd = confirm(
      "付款人沒有參與這筆消費。這種情況可能是代墊款，仍要新增嗎？"
    );
    if (!continueAdd) return;
  }

  state.expenses.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    amount: round2(amount),
    payer,
    participants,
    createdAt: new Date().toISOString()
  });

  expenseName.value = "";
  expenseAmount.value = "";
  saveState();
  render();

  // 預設全選，方便下一筆消費
  document.querySelectorAll('input[name="participant"]').forEach(input => {
    input.checked = true;
  });

  formMessage.textContent = "已新增消費。";
  formMessage.style.color = "#16835b";
  setTimeout(() => {
    formMessage.textContent = "";
    formMessage.style.color = "";
  }, 1500);
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter(expense => expense.id !== id);
  saveState();
  render();
}

function calculateBalances() {
  const balances = Object.fromEntries(
    state.members.map(member => [member, 0])
  );

  for (const expense of state.expenses) {
    if (!(expense.payer in balances)) continue;

    balances[expense.payer] += expense.amount;

    const share = expense.amount / expense.participants.length;

    for (const participant of expense.participants) {
      if (!(participant in balances)) continue;
      balances[participant] -= share;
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

function renderMembers() {
  memberCount.textContent = `${state.members.length} 人`;

  if (state.members.length === 0) {
    memberList.className = "chips empty-state";
    memberList.textContent = "尚未加入成員";
    payerSelect.innerHTML = '<option value="">請先加入成員</option>';
    participantsList.className = "participant-list empty-state";
    participantsList.textContent = "請先建立群組成員";
    return;
  }

  memberList.className = "chips";
  memberList.innerHTML = state.members
    .map(
      member => `
        <span class="member-chip">
          ${escapeHtml(member)}
          <button type="button" data-remove-member="${escapeAttr(member)}" aria-label="移除 ${escapeAttr(member)}">×</button>
        </span>
      `
    )
    .join("");

  payerSelect.innerHTML = `
    <option value="">請選擇付款人</option>
    ${state.members
      .map(member => `<option value="${escapeAttr(member)}">${escapeHtml(member)}</option>`)
      .join("")}
  `;

  participantsList.className = "participant-list";
  participantsList.innerHTML = state.members
    .map(
      member => `
        <label class="participant-option">
          <input type="checkbox" name="participant" value="${escapeAttr(member)}" checked />
          <span>${escapeHtml(member)}</span>
        </label>
      `
    )
    .join("");

  memberList.querySelectorAll("[data-remove-member]").forEach(button => {
    button.addEventListener("click", () => removeMember(button.dataset.removeMember));
  });
}

function renderExpenses() {
  expenseCount.textContent = `${state.expenses.length} 筆`;

  const total = state.expenses.reduce((sum, expense) => sum + expense.amount, 0);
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
      const perPerson = round2(expense.amount / expense.participants.length);

      return `
        <div class="expense-row">
          <div>
            <strong>${escapeHtml(expense.name)}</strong>
            <br>
            <small>${expense.participants.length} 人參與 · 每人約 ${money(perPerson)}</small>
          </div>
          <div class="amount">${money(expense.amount)}</div>
          <div>
            <small>付款人</small><br>
            <strong>${escapeHtml(expense.payer)}</strong>
            <br>
            <small>${expense.participants.map(escapeHtml).join("、")}</small>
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
    return;
  }

  settlementList.className = "settlement-list";
  settlementList.innerHTML = settlements
    .map(
      settlement => `
        <div class="settlement-row">
          <strong>${escapeHtml(settlement.from)}</strong>
          <span class="arrow">→ ${money(settlement.amount)} →</span>
          <strong>${escapeHtml(settlement.to)}</strong>
        </div>
      `
    )
    .join("");
}

function render() {
  renderMembers();
  renderExpenses();
  renderBalancesAndSettlements();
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

addMemberBtn.addEventListener("click", addMember);
memberInput.addEventListener("keydown", event => {
  if (event.key === "Enter") addMember();
});

addExpenseBtn.addEventListener("click", addExpense);

selectAllBtn.addEventListener("click", () => {
  const checkboxes = [...document.querySelectorAll('input[name="participant"]')];
  if (checkboxes.length === 0) return;

  const allChecked = checkboxes.every(input => input.checked);
  checkboxes.forEach(input => {
    input.checked = !allChecked;
  });

  selectAllBtn.textContent = allChecked ? "全部選取" : "取消全選";
});

resetBtn.addEventListener("click", () => {
  const ok = confirm("確定要清除所有成員與消費紀錄嗎？");
  if (!ok) return;

  state.members = [];
  state.expenses = [];
  saveState();
  render();
});

render();
