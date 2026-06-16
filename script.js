const STORAGE_KEY = "moneyplan-data";

function createDefaultData() {
  return {
    initialBalance: 0,
    incomes: [],
    fixedExpenses: [],
    genericExpenses: [],
    investments: [],
    savings: [],
    monthlySnapshots: []
  };
}

let data = loadData();

const euroFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "EUR"
});

const elements = {
  initialBalanceForm: document.getElementById("initialBalanceForm"),
  initialBalanceInput: document.getElementById("initialBalanceInput"),
  initialBalanceError: document.getElementById("initialBalanceError"),
  incomeForm: document.getElementById("incomeForm"),
  incomeError: document.getElementById("incomeError"),
  incomeList: document.getElementById("incomeList"),
  incomeTotal: document.getElementById("incomeTotal"),
  fixedExpenseForm: document.getElementById("fixedExpenseForm"),
  fixedExpenseError: document.getElementById("fixedExpenseError"),
  fixedExpenseList: document.getElementById("fixedExpenseList"),
  fixedExpenseTotal: document.getElementById("fixedExpenseTotal"),
  genericExpenseForm: document.getElementById("genericExpenseForm"),
  genericExpenseError: document.getElementById("genericExpenseError"),
  genericExpenseList: document.getElementById("genericExpenseList"),
  genericExpenseTotal: document.getElementById("genericExpenseTotal"),
  investmentForm: document.getElementById("investmentForm"),
  investmentError: document.getElementById("investmentError"),
  investmentList: document.getElementById("investmentList"),
  investmentTotal: document.getElementById("investmentTotal"),
  investmentValueTotal: document.getElementById("investmentValueTotal"),
  investmentGain: document.getElementById("investmentGain"),
  investmentReturn: document.getElementById("investmentReturn"),
  savingForm: document.getElementById("savingForm"),
  savingError: document.getElementById("savingError"),
  savingList: document.getElementById("savingList"),
  savingTotal: document.getElementById("savingTotal"),
  resetMonthBtn: document.getElementById("resetMonthBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  summaryInitial: document.getElementById("summaryInitial"),
  summaryIncome: document.getElementById("summaryIncome"),
  summaryFixed: document.getElementById("summaryFixed"),
  summaryExpenses: document.getElementById("summaryExpenses"),
  summaryInvested: document.getElementById("summaryInvested"),
  summaryInvestmentValue: document.getElementById("summaryInvestmentValue"),
  summarySavings: document.getElementById("summarySavings"),
  summaryAvailable: document.getElementById("summaryAvailable"),
  incomeCardTotal: document.getElementById("incomeCardTotal"),
  incomeCardCount: document.getElementById("incomeCardCount"),
  fixedExpenseCardTotal: document.getElementById("fixedExpenseCardTotal"),
  fixedExpenseCardCount: document.getElementById("fixedExpenseCardCount"),
  genericExpenseCardTotal: document.getElementById("genericExpenseCardTotal"),
  genericExpenseCardCount: document.getElementById("genericExpenseCardCount"),
  investmentCardTotal: document.getElementById("investmentCardTotal"),
  investmentCardCount: document.getElementById("investmentCardCount"),
  savingCardTotal: document.getElementById("savingCardTotal"),
  savingCardCount: document.getElementById("savingCardCount"),
  monthlyOverviewCardTotal: document.getElementById("monthlyOverviewCardTotal"),
  monthlyOverviewCardCount: document.getElementById("monthlyOverviewCardCount"),
  saveMonthBtn: document.getElementById("saveMonthBtn"),
  monthSaveMessage: document.getElementById("monthSaveMessage"),
  currentMonthLabel: document.getElementById("currentMonthLabel"),
  monthCurrentAvailable: document.getElementById("monthCurrentAvailable"),
  monthCurrentAssets: document.getElementById("monthCurrentAssets"),
  monthCurrentIncome: document.getElementById("monthCurrentIncome"),
  monthCurrentOutflow: document.getElementById("monthCurrentOutflow"),
  monthlyOverviewList: document.getElementById("monthlyOverviewList"),
  wealthChart: document.getElementById("wealthChart")
};

// Loads saved data. If something is invalid, the app starts from a clean structure.
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return createDefaultData();
  }

  try {
    const loadedData = { ...createDefaultData(), ...JSON.parse(saved) };

    Object.keys(createDefaultData()).forEach((key) => {
      if (Array.isArray(createDefaultData()[key]) && !Array.isArray(loadedData[key])) {
        loadedData[key] = [];
      }
    });

    return loadedData;
  } catch {
    return createDefaultData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatMoney(value) {
  return euroFormatter.format(value || 0);
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US").format(new Date(value));
}

function sumItems(items, field = "amount") {
  return items.reduce((total, item) => total + Number(item[field] || 0), 0);
}

function calculateTotals() {
  const totalIncome = sumItems(data.incomes);
  const totalFixed = sumItems(data.fixedExpenses);
  const totalGeneric = sumItems(data.genericExpenses);
  const totalInvested = sumItems(data.investments);
  const totalInvestmentValue = sumItems(data.investments, "currentValue");
  const totalSavings = sumItems(data.savings);
  const investmentGain = totalInvestmentValue - totalInvested;
  const investmentReturn = totalInvested > 0 ? (investmentGain / totalInvested) * 100 : 0;
  const availableBalance = data.initialBalance + totalIncome - totalFixed - totalGeneric - totalInvested - totalSavings;
  const totalAssets = availableBalance + totalSavings + totalInvestmentValue;

  return {
    totalIncome,
    totalFixed,
    totalGeneric,
    totalInvested,
    totalInvestmentValue,
    totalSavings,
    investmentGain,
    investmentReturn,
    availableBalance,
    totalAssets
  };
}

function formatItemCount(count) {
  return count === 1 ? "1 item" : `${count} items`;
}

function formatMonthCount(count) {
  return count === 1 ? "1 saved month" : `${count} saved months`;
}

function displayCategory(category) {
  const categoryLabels = {
    stipendio: "Salary",
    lavoro: "Work",
    regalo: "Gift",
    vendita: "Sale",
    altro: "Other",
    ristorante: "Restaurant",
    spesa: "Groceries",
    tecnologia: "Technology",
    svago: "Leisure",
    trasporti: "Transport"
  };

  return categoryLabels[category] || category;
}

function getCurrentMonthInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  return {
    key: `${year}-${String(month + 1).padStart(2, "0")}`,
    label: new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric"
    }).format(now),
    sortValue: year * 100 + month + 1
  };
}

function formatSnapshotMonth(snapshot) {
  if (!snapshot.monthKey) {
    return snapshot.monthLabel || "-";
  }

  const [year, month] = snapshot.monthKey.split("-").map(Number);
  const date = new Date(year, month - 1, 1);

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clearError(errorElement) {
  errorElement.textContent = "";
}

function showError(errorElement, message) {
  errorElement.textContent = message;
}

function readBaseTransaction(form, errorElement) {
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const amount = Number(formData.get("amount"));
  const category = String(formData.get("category") || "").trim();
  const date = String(formData.get("date") || "");

  if (!name) {
    showError(errorElement, "Enter a name.");
    return null;
  }

  if (!amount || amount <= 0) {
    showError(errorElement, "Enter a positive amount.");
    return null;
  }

  clearError(errorElement);
  return { id: createId(), name, amount, category, date };
}

function renderTable(container, items, columns, emptyMessage) {
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    return;
  }

  const headerCells = columns.map((column) => `<th>${column.label}</th>`).join("");
  const rows = items.map((item) => {
    const cells = columns.map((column) => `<td>${column.render(item)}</td>`).join("");
    return `<tr>${cells}</tr>`;
  }).join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>${headerCells}</tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function deleteItem(collectionName, id) {
  data[collectionName] = data[collectionName].filter((item) => item.id !== id);
  saveData();
  renderAll();
}

function deleteButton(collectionName, id) {
  return `<button class="delete-btn" type="button" data-collection="${collectionName}" data-id="${id}">Delete</button>`;
}

function renderTransactionList(container, collectionName, items, emptyMessage) {
  renderTable(container, items, [
    { label: "Name", render: (item) => item.name },
    { label: "Amount", render: (item) => formatMoney(item.amount) },
    { label: "Category", render: (item) => displayCategory(item.category) || "-" },
    { label: "Date", render: (item) => formatDate(item.date) },
    { label: "", render: (item) => deleteButton(collectionName, item.id) }
  ], emptyMessage);
}

function renderInvestments() {
  renderTable(elements.investmentList, data.investments, [
    { label: "Name", render: (item) => item.name },
    { label: "Invested", render: (item) => formatMoney(item.amount) },
    { label: "Current value", render: (item) => formatMoney(item.currentValue) },
    { label: "Date", render: (item) => formatDate(item.date) },
    { label: "", render: (item) => deleteButton("investments", item.id) }
  ], "No investments saved.");
}

function renderSavings() {
  renderTable(elements.savingList, data.savings, [
    { label: "Goal", render: (item) => item.name },
    { label: "Amount", render: (item) => formatMoney(item.amount) },
    { label: "Date", render: (item) => formatDate(item.date) },
    { label: "Note", render: (item) => item.note || "-" },
    { label: "", render: (item) => deleteButton("savings", item.id) }
  ], "No savings deposits yet.");
}

function getSortedMonthlySnapshots() {
  return [...data.monthlySnapshots].sort((a, b) => a.sortValue - b.sortValue);
}

function renderMonthlyOverview() {
  const snapshots = getSortedMonthlySnapshots();

  if (snapshots.length === 0) {
    elements.monthlyOverviewList.innerHTML = '<div class="empty-state">No saved months yet. Use the "Save month" button to create the first snapshot of the current month.</div>';
    drawWealthChart([]);
    return;
  }

  renderTable(elements.monthlyOverviewList, snapshots, [
    { label: "Month", render: (item) => formatSnapshotMonth(item) },
    { label: "Income", render: (item) => formatMoney(item.totalIncome) },
    { label: "Fixed expenses", render: (item) => formatMoney(item.totalFixed) },
    { label: "General expenses", render: (item) => formatMoney(item.totalGeneric) },
    { label: "Invested", render: (item) => formatMoney(item.totalInvested) },
    { label: "Investment value", render: (item) => formatMoney(item.totalInvestmentValue) },
    { label: "Savings", render: (item) => formatMoney(item.totalSavings) },
    { label: "Available balance", render: (item) => formatMoney(item.availableBalance) },
    { label: "Total wealth", render: (item) => formatMoney(item.totalAssets) },
    { label: "", render: (item) => `<button class="delete-btn delete-month-btn" type="button" data-month-id="${item.id}">Delete</button>` }
  ], "No saved months yet.");

  drawWealthChart(snapshots);
}

function saveCurrentMonthSnapshot() {
  const totals = calculateTotals();
  const monthInfo = getCurrentMonthInfo();
  const existingIndex = data.monthlySnapshots.findIndex((item) => item.monthKey === monthInfo.key);
  const snapshot = {
    id: existingIndex >= 0 ? data.monthlySnapshots[existingIndex].id : createId(),
    monthKey: monthInfo.key,
    monthLabel: monthInfo.label,
    sortValue: monthInfo.sortValue,
    savedAt: new Date().toISOString(),
    initialBalance: data.initialBalance,
    totalIncome: totals.totalIncome,
    totalFixed: totals.totalFixed,
    totalGeneric: totals.totalGeneric,
    totalInvested: totals.totalInvested,
    totalInvestmentValue: totals.totalInvestmentValue,
    totalSavings: totals.totalSavings,
    availableBalance: totals.availableBalance,
    totalAssets: totals.totalAssets
  };

  if (existingIndex >= 0) {
    data.monthlySnapshots[existingIndex] = snapshot;
    elements.monthSaveMessage.textContent = "Month updated in history.";
  } else {
    data.monthlySnapshots.push(snapshot);
    elements.monthSaveMessage.textContent = "Month saved to history.";
  }

  saveData();
  renderAll();
}

function deleteMonthlySnapshot(id) {
  if (!confirm("Do you want to delete this month from history?")) {
    return;
  }

  data.monthlySnapshots = data.monthlySnapshots.filter((item) => item.id !== id);
  elements.monthSaveMessage.textContent = "Month deleted from history.";
  saveData();
  renderAll();
}

function drawWealthChart(snapshots) {
  const canvas = elements.wealthChart;

  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d");
  const wrapper = canvas.parentElement;
  const width = Math.max(wrapper.clientWidth, 320);
  const height = 280;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const padding = { top: 24, right: 22, bottom: 46, left: 74 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  context.font = '700 12px BetterSans, Arial, sans-serif';
  context.lineWidth = 1;
  context.strokeStyle = "#e9e9e5";
  context.fillStyle = "#777a80";

  if (snapshots.length === 0) {
    context.fillText("Save at least one month to view the chart.", padding.left, height / 2);
    return;
  }

  const values = snapshots.map((item) => item.totalAssets);
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 1);
  const range = maxValue - minValue || 1;

  for (let index = 0; index <= 3; index += 1) {
    const y = padding.top + (chartHeight / 3) * index;
    const value = maxValue - (range / 3) * index;

    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();
    context.fillText(formatCompactEuro(value), 12, y + 4);
  }

  const points = snapshots.map((item, index) => {
    const x = snapshots.length === 1
      ? padding.left + chartWidth / 2
      : padding.left + (chartWidth / (snapshots.length - 1)) * index;
    const y = padding.top + chartHeight - ((item.totalAssets - minValue) / range) * chartHeight;

    return { x, y, item };
  });

  context.strokeStyle = "#111214";
  context.lineWidth = 3;
  context.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }
  });
  context.stroke();

  points.forEach((point) => {
    context.beginPath();
    context.fillStyle = "#15803d";
    context.arc(point.x, point.y, 4, 0, Math.PI * 2);
    context.fill();
  });

  context.fillStyle = "#777a80";
  points.forEach((point) => {
    const label = formatSnapshotMonth(point.item).split(" ")[0].slice(0, 3);
    context.fillText(label, point.x - 12, height - 18);
  });
}

function formatCompactEuro(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value || 0);
}

function renderTotals() {
  const totals = calculateTotals();
  const snapshots = getSortedMonthlySnapshots();
  const latestSnapshot = snapshots[snapshots.length - 1];
  const monthInfo = getCurrentMonthInfo();
  const currentOutflow = totals.totalFixed + totals.totalGeneric + totals.totalInvested + totals.totalSavings;

  elements.initialBalanceInput.value = data.initialBalance || "";
  elements.incomeTotal.textContent = formatMoney(totals.totalIncome);
  elements.fixedExpenseTotal.textContent = formatMoney(totals.totalFixed);
  elements.genericExpenseTotal.textContent = formatMoney(totals.totalGeneric);
  elements.investmentTotal.textContent = formatMoney(totals.totalInvested);
  elements.investmentValueTotal.textContent = formatMoney(totals.totalInvestmentValue);
  elements.investmentGain.textContent = formatMoney(totals.investmentGain);
  elements.investmentGain.className = totals.investmentGain >= 0 ? "positive" : "negative";
  elements.investmentReturn.textContent = `${totals.investmentReturn.toFixed(2)}%`;
  elements.investmentReturn.className = totals.investmentReturn >= 0 ? "positive" : "negative";
  elements.savingTotal.textContent = formatMoney(totals.totalSavings);

  elements.summaryInitial.textContent = formatMoney(data.initialBalance);
  elements.summaryIncome.textContent = formatMoney(totals.totalIncome);
  elements.summaryFixed.textContent = formatMoney(totals.totalFixed);
  elements.summaryExpenses.textContent = formatMoney(totals.totalGeneric);
  elements.summaryInvested.textContent = formatMoney(totals.totalInvested);
  elements.summaryInvestmentValue.textContent = formatMoney(totals.totalInvestmentValue);
  elements.summarySavings.textContent = formatMoney(totals.totalSavings);
  elements.summaryAvailable.textContent = formatMoney(totals.availableBalance);

  elements.incomeCardTotal.textContent = formatMoney(totals.totalIncome);
  elements.incomeCardCount.textContent = formatItemCount(data.incomes.length);
  elements.fixedExpenseCardTotal.textContent = formatMoney(totals.totalFixed);
  elements.fixedExpenseCardCount.textContent = formatItemCount(data.fixedExpenses.length);
  elements.genericExpenseCardTotal.textContent = formatMoney(totals.totalGeneric);
  elements.genericExpenseCardCount.textContent = formatItemCount(data.genericExpenses.length);
  elements.investmentCardTotal.textContent = formatMoney(totals.totalInvested);
  elements.investmentCardCount.textContent = formatItemCount(data.investments.length);
  elements.savingCardTotal.textContent = formatMoney(totals.totalSavings);
  elements.savingCardCount.textContent = formatItemCount(data.savings.length);
  elements.monthlyOverviewCardTotal.textContent = formatMoney(latestSnapshot ? latestSnapshot.totalAssets : totals.totalAssets);
  elements.monthlyOverviewCardCount.textContent = formatMonthCount(data.monthlySnapshots.length);
  elements.currentMonthLabel.textContent = monthInfo.label;
  elements.monthCurrentAvailable.textContent = formatMoney(totals.availableBalance);
  elements.monthCurrentAssets.textContent = formatMoney(totals.totalAssets);
  elements.monthCurrentIncome.textContent = formatMoney(totals.totalIncome);
  elements.monthCurrentOutflow.textContent = formatMoney(currentOutflow);
}

function renderAll() {
  renderTotals();
  renderTransactionList(elements.incomeList, "incomes", data.incomes, "No income saved.");
  renderTransactionList(elements.fixedExpenseList, "fixedExpenses", data.fixedExpenses, "No fixed expenses saved.");
  renderTransactionList(elements.genericExpenseList, "genericExpenses", data.genericExpenses, "No general expenses saved.");
  renderInvestments();
  renderSavings();
  renderMonthlyOverview();
}

function addTransaction(form, errorElement, collectionName) {
  const transaction = readBaseTransaction(form, errorElement);

  if (!transaction) {
    return;
  }

  data[collectionName].push(transaction);
  saveData();
  form.reset();
  renderAll();
}

elements.initialBalanceForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = Number(elements.initialBalanceInput.value);

  if (elements.initialBalanceInput.value === "" || value < 0) {
    showError(elements.initialBalanceError, "Enter a valid initial balance greater than or equal to zero.");
    return;
  }

  clearError(elements.initialBalanceError);
  data.initialBalance = value;
  saveData();
  renderAll();
});

elements.incomeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTransaction(elements.incomeForm, elements.incomeError, "incomes");
});

elements.fixedExpenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTransaction(elements.fixedExpenseForm, elements.fixedExpenseError, "fixedExpenses");
});

elements.genericExpenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTransaction(elements.genericExpenseForm, elements.genericExpenseError, "genericExpenses");
});

elements.investmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const investment = readBaseTransaction(elements.investmentForm, elements.investmentError);

  if (!investment) {
    return;
  }

  const currentValue = Number(new FormData(elements.investmentForm).get("currentValue"));

  if (!currentValue || currentValue <= 0) {
    showError(elements.investmentError, "Enter a positive current value.");
    return;
  }

  data.investments.push({ ...investment, currentValue });
  saveData();
  elements.investmentForm.reset();
  renderAll();
});

elements.savingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const saving = readBaseTransaction(elements.savingForm, elements.savingError);

  if (!saving) {
    return;
  }

  const note = String(new FormData(elements.savingForm).get("note") || "").trim();
  data.savings.push({ ...saving, note });
  saveData();
  elements.savingForm.reset();
  renderAll();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-btn");

  if (!button) {
    return;
  }

  if (button.classList.contains("delete-month-btn")) {
    deleteMonthlySnapshot(button.dataset.monthId);
    return;
  }

  deleteItem(button.dataset.collection, button.dataset.id);
});

elements.saveMonthBtn.addEventListener("click", saveCurrentMonthSnapshot);

elements.resetMonthBtn.addEventListener("click", () => {
  if (!confirm("Do you want to reset the month? Fixed expenses will be kept.")) {
    return;
  }

  data.incomes = [];
  data.genericExpenses = [];
  data.investments = [];
  data.savings = [];
  saveData();
  renderAll();
});

elements.clearAllBtn.addEventListener("click", () => {
  if (!confirm("Do you want to clear all MoneyPlan data? This action cannot be undone.")) {
    return;
  }

  data = createDefaultData();
  saveData();
  renderAll();
});

function openModal(modalId) {
  const modal = document.getElementById(modalId);

  if (!modal) {
    return;
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  if (modalId === "monthlyOverviewModal") {
    requestAnimationFrame(() => drawWealthChart(getSortedMonthlySnapshots()));
  }
}

function closeModal(modal) {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  if (!document.querySelector(".modal.is-open")) {
    document.body.classList.remove("modal-open");
  }
}

document.querySelectorAll("[data-modal-target]").forEach((card) => {
  card.addEventListener("click", () => {
    openModal(card.dataset.modalTarget);
  });
});

document.querySelectorAll("[data-modal-close]").forEach((button) => {
  button.addEventListener("click", () => {
    closeModal(button.closest(".modal"));
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  document.querySelectorAll(".modal.is-open").forEach(closeModal);
});

window.addEventListener("resize", () => {
  drawWealthChart(getSortedMonthlySnapshots());
});

renderAll();

const canRegisterServiceWorker =
  "serviceWorker" in navigator &&
  (window.location.protocol === "https:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

if (canRegisterServiceWorker) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.log("Service worker not registered:", error);
    });
  });
}
