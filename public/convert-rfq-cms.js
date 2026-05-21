const state = {
  page: "coin",
};

const auditLogs = {
  coin: [
    {
      actor: "User A",
      action: "updated BTC coin setting.",
      at: "2026.05.21 17:18:04",
      diffs: [
        ["Native spread (bps)", "18", "20"],
        ["Min transaction amount for Convert", "10", "15"],
        ["Max transaction amount for Convert", "100,000", "120,000"],
      ],
    },
    {
      actor: "User A",
      action: "updated KAG coin setting.",
      at: "2026.05.20 18:42:10",
      diffs: [
        ["Status", "enabled", "disabled"],
        ["Native spread (bps)", "35", "45"],
      ],
    },
    {
      actor: "User B",
      action: "created the coin setting.",
      at: "2026.05.18 11:05:33",
      note: "Created BTC, ETH, USDT, SGD initial Convert RFQ limits.",
    },
  ],
  limit: [
    {
      actor: "User A",
      action: "updated the daily limit.",
      at: "2026.05.21 17:10:00",
      diffs: [["Daily limit", "10,000", "20,000"]],
    },
    {
      actor: "User B",
      action: "updated the daily limit.",
      at: "2026.05.20 18:25:00",
      diffs: [["Daily limit", "50,000", "100,000"]],
    },
  ],
  pair: [
    {
      actor: "User A",
      action: "updated BTC/USDT pair configuration.",
      at: "2026.05.21 16:32:19",
      diffs: [
        ["Spread mode", "naive", "algo"],
        ["Quotation expiration time (seconds)", "20", "12"],
        ["Status", "paused", "enabled"],
      ],
    },
    {
      actor: "User C",
      action: "updated ETH/SGD pair configuration.",
      at: "2026.05.20 14:09:55",
      diffs: [["Quotation expiration time (seconds)", "15", "20"]],
    },
  ],
  transactions: [
    {
      actor: "System",
      action: "recorded Convert RFQ transaction log.",
      at: "2025.08.04 20:00:00",
      note: "Transaction ID 5468964 was recorded with paid asset USD and received asset USDT.",
    },
  ],
};

const coins = [
  { coin: "BTC", status: "enabled", nativeSpread: 20, min: "15", max: "120,000" },
  { coin: "ETH", status: "enabled", nativeSpread: 18, min: "10", max: "100,000" },
  { coin: "USDT", status: "enabled", nativeSpread: 10, min: "10", max: "250,000" },
  { coin: "SGD", status: "enabled", nativeSpread: 10, min: "10", max: "100,000" },
  { coin: "KAG", status: "disabled", nativeSpread: 45, min: "30", max: "20,000" },
];

const limits = [
  { updated: "2026-05-21 17:10:00", limit: "20,000" },
  { updated: "2026-05-20 18:25:00", limit: "100,000" },
];

const pairs = [
  { pair: "BTC/SGD", base: "BTC", quote: "SGD", mode: "naive", valid: "20", status: "enabled" },
  { pair: "ETH/SGD", base: "ETH", quote: "SGD", mode: "naive", valid: "20", status: "enabled" },
  { pair: "BTC/USDT", base: "BTC", quote: "USDT", mode: "algo", valid: "12", status: "enabled" },
  { pair: "ETH/USDT", base: "ETH", quote: "USDT", mode: "algo", valid: "12", status: "enabled" },
  { pair: "KAG/USDT", base: "KAG", quote: "USDT", mode: "naive", valid: "20", status: "paused" },
];

const transactions = [
  {
    timestamp: "2025-08-04 20:00:00",
    transactionId: "5468964",
    userId: "24905",
    paidAsset: "USD",
    paidAmount: "10,000",
    feeRate: "0.1",
    feeCharged: "10",
    rate: "1",
    receivedAsset: "USDT",
    receivedAmount: "9,990",
  },
  {
    timestamp: "2025-08-04 19:00:00",
    transactionId: "54689643",
    userId: "24911",
    paidAsset: "USD",
    paidAmount: "20,000",
    feeRate: "0.1",
    feeCharged: "20",
    rate: "0.999",
    receivedAsset: "USDT",
    receivedAmount: "19,960.02",
  },
];

const pageTitles = {
  coin: "RFQ Coin Setting",
  limit: "Daily limit config",
  pair: "Pair configuration",
  transactions: "Convert Transaction Log",
};

const pageTitle = document.querySelector("#pageTitle");
const toast = document.querySelector("#toast");
const drawer = document.querySelector("#drawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const drawerTitle = document.querySelector("#drawerTitle");
const drawerKicker = document.querySelector("#drawerKicker");
const drawerBody = document.querySelector("#drawerBody");
let toastTimer = null;

function tag(value) {
  const color =
    value === "enabled" || value === "completed"
      ? "green"
      : value === "algo"
        ? "blue"
        : value === "paused" || value === "expired"
          ? "orange"
          : value === "failed"
            ? "red"
            : "gray";
  return `<span class="tag ${color}">${value}</span>`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function openDrawer({ title, kicker = "Edit config", body, saveText = "Save changes", readonly = false }) {
  drawerTitle.textContent = title;
  drawerKicker.textContent = kicker;
  drawerBody.innerHTML = body;
  document.querySelector("#saveDrawerBtn").textContent = saveText;
  document.querySelector("#saveDrawerBtn").hidden = readonly;
  drawer.classList.toggle("readonly", readonly);
  drawerBackdrop.hidden = false;
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  window.setTimeout(() => {
    drawerBackdrop.hidden = true;
  }, 180);
}

function formBody(fields) {
  return `<div class="form-grid">${fields
    .map(
      (field) => `<div class="field ${field.full ? "full" : ""}">
        <label>${field.label}</label>
        ${
          field.type === "select"
            ? `<select class="input">${field.options.map((option) => `<option ${option === field.value ? "selected" : ""}>${option}</option>`).join("")}</select>`
            : `<input class="input" value="${field.value}" ${field.readonly ? "readonly" : ""} />`
        }
      </div>`,
    )
    .join("")}</div>`;
}

function detailBody(rows) {
  return `<div class="detail-list">${rows.map(([label, value]) => `<div class="detail-row"><span>${label}</span><strong>${value}</strong></div>`).join("")}</div>`;
}

function openCoinEditor(item) {
  openDrawer({
    title: `${item.coin} Convert limits`,
    body: formBody([
      { label: "Coin", value: item.coin, readonly: true },
      { label: "Status", value: item.status, type: "select", options: ["enabled", "disabled"] },
      { label: "Native spread (bps)", value: item.nativeSpread },
      { label: "Min transaction amount for Convert", value: item.min },
      { label: "Max transaction amount for Convert", value: item.max },
      { label: "Change reason", value: "Adjust Convert RFQ single transaction guardrail", full: true },
    ]),
  });
}

function openLimitEditor(item) {
  openDrawer({
    title: "Daily limit",
    body: formBody([
      { label: "Daily limit", value: item.limit },
      { label: "Updated time", value: item.updated, readonly: true },
      { label: "Operator note", value: "Applies per user per day in USD value. Configuration time is UTC+8.", full: true },
    ]),
  });
}

function openPairEditor(item) {
  openDrawer({
    title: item.pair,
    body: formBody([
      { label: "Base coin", value: item.base, readonly: true },
      { label: "Quote coin", value: item.quote, readonly: true },
      { label: "Spread mode", value: item.mode, type: "select", options: ["naive", "algo"] },
      { label: "Quotation expiration time (seconds)", value: item.valid },
      { label: "Status", value: item.status, type: "select", options: ["enabled", "paused"] },
      { label: "Activity log reason", value: "Update pair configuration for Convert RFQ", full: true },
    ]),
  });
}

function openTxDetail(item) {
  openDrawer({
    title: item.transactionId,
    kicker: "Transaction detail",
    readonly: true,
    body: detailBody([
      ["Timestamp", item.timestamp],
      ["UserID", item.userId],
      ["Paid Asset", item.paidAsset],
      ["Paid Amount", item.paidAmount],
      ["Fee Charged (%)", item.feeRate],
      ["Fee Charged", item.feeCharged],
      ["Rate", item.rate],
      ["Received Asset", item.receivedAsset],
      ["Received Amount", item.receivedAmount],
    ]),
  });
}

function auditDiffTable(diffs) {
  if (!diffs?.length) {
    return "";
  }
  return `<table class="audit-diff-table">
    <thead>
      <tr>
        <th>Field</th>
        <th>From</th>
        <th>To</th>
      </tr>
    </thead>
    <tbody>
      ${diffs
        .map(
          ([field, from, to]) => `<tr>
            <td>${field}</td>
            <td>${from}</td>
            <td><span>${to}</span></td>
          </tr>`,
        )
        .join("")}
    </tbody>
  </table>`;
}

function openAuditLog() {
  const items = auditLogs[state.page] || [];
  openDrawer({
    title: "Activity Log",
    kicker: "",
    readonly: true,
    body: `<div class="activity-timeline">${items
      .map(
        (item) => `<article class="activity-entry">
          <div class="activity-dot">◷</div>
          <div class="activity-content">
            <p class="activity-title">${item.actor} ${item.action}</p>
            <p class="activity-time">${item.at}</p>
            ${item.note ? `<p class="activity-note">${item.note}</p>` : ""}
            ${auditDiffTable(item.diffs)}
          </div>
        </article>`,
      )
      .join("")}</div>`,
  });
}

function openRiskDecisions() {
  openDrawer({
    title: "Open decisions",
    kicker: "Launch readiness",
    readonly: true,
    body: detailBody([
      ["Slack warning channel and owner", tag("blocked")],
      ["Slack throttling rule", tag("open")],
      ["Quote decision log retention", tag("open")],
      ["Recovery policy from Naive back to Algo", "Post-MVP SOP"],
      ["Market Pool monitoring owner", "Separate project dependency"],
    ]),
  });
}

function matches(item, query) {
  return JSON.stringify(item).toLowerCase().includes(query.toLowerCase());
}

function renderCoinRows() {
  document.querySelector("#coinRows").innerHTML = coins
    .map(
      (item, index) => `<tr>
        <td><strong>${item.coin}</strong></td>
        <td>${tag(item.status)}</td>
        <td>${item.nativeSpread}</td>
        <td>${item.min}</td>
        <td>${item.max}</td>
        <td class="row-actions"><button class="btn link" data-edit-coin="${index}" type="button">Edit</button></td>
      </tr>`,
    )
    .join("");
}

function renderLimitRows() {
  document.querySelector("#limitRows").innerHTML = limits
    .map(
      (item, index) => `<tr>
        <td>${item.updated}</td>
        <td>${item.limit}</td>
        <td class="row-actions"><button class="btn link" data-edit-limit="${index}" type="button">Edit</button></td>
      </tr>`,
    )
    .join("");
}

function renderPairRows() {
  const query = document.querySelector("#pairSearch").value.trim();
  const mode = document.querySelector("#pairMode").value;
  const status = document.querySelector("#pairStatus").value;
  document.querySelector("#pairRows").innerHTML = pairs
    .filter((item) => matches(item, query))
    .filter((item) => mode === "all" || item.mode === mode)
    .filter((item) => status === "all" || item.status === status)
    .map(
      (item, index) => `<tr>
        <td><strong>${item.pair}</strong></td>
        <td>${tag(item.mode)}</td>
        <td>${item.valid}</td>
        <td>${tag(item.status)}</td>
        <td class="row-actions"><button class="btn link" data-edit-pair="${index}" type="button">Edit</button></td>
      </tr>`,
    )
    .join("");
}

function renderTxRows() {
  const dateRange = document.querySelector("#txDateRange").value.trim();
  const transactionId = document.querySelector("#txTransactionId").value.trim();
  const userId = document.querySelector("#txUserId").value.trim();
  document.querySelector("#txRows").innerHTML = transactions
    .filter((item) => item.timestamp.includes(dateRange))
    .filter((item) => item.transactionId.includes(transactionId))
    .filter((item) => item.userId.includes(userId))
    .map(
      (item, index) => `<tr>
        <td class="timestamp-cell">${item.timestamp.replace(" ", "<br>")}</td>
        <td>${item.transactionId}</td>
        <td>${item.userId}</td>
        <td>${item.paidAsset}</td>
        <td>${item.paidAmount}</td>
        <td>${item.feeRate}</td>
        <td>${item.feeCharged}</td>
        <td>${item.rate}</td>
        <td>${item.receivedAsset}</td>
        <td>${item.receivedAmount}</td>
      </tr>`,
    )
    .join("");
}

function renderAll() {
  renderCoinRows();
  renderLimitRows();
  renderPairRows();
  renderTxRows();
}

function setPage(page) {
  state.page = page;
  pageTitle.textContent = pageTitles[page];
  document.querySelectorAll(".page-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `page-${page}`));
  document.querySelectorAll(".menu-item[data-page]").forEach((item) => item.classList.toggle("active", item.dataset.page === page));
}

document.querySelectorAll(".menu-item[data-page]").forEach((button) => {
  button.addEventListener("click", () => setPage(button.dataset.page));
});

document.querySelector("#activityLogBtn").addEventListener("click", openAuditLog);

document.querySelector("#closeDrawerBtn").addEventListener("click", closeDrawer);
document.querySelector("#cancelDrawerBtn").addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
document.querySelector("#saveDrawerBtn").addEventListener("click", () => {
  auditLogs[state.page].unshift({
    actor: "Current user",
    action: `updated ${pageTitles[state.page]}.`,
    at: "2026.05.21 17:30:00",
    note: "Saved from prototype drawer.",
  });
  closeDrawer();
  showToast("Changes saved and activity log entry created.");
});

document.body.addEventListener("click", (event) => {
  const coinButton = event.target.closest("[data-edit-coin]");
  const limitButton = event.target.closest("[data-edit-limit]");
  const pairButton = event.target.closest("[data-edit-pair]");
  const txButton = event.target.closest("[data-view-tx]");
  if (coinButton) openCoinEditor(coins[Number(coinButton.dataset.editCoin)]);
  if (limitButton) openLimitEditor(limits[Number(limitButton.dataset.editLimit)]);
  if (pairButton) openPairEditor(pairs[Number(pairButton.dataset.editPair)]);
  if (txButton) openTxDetail(transactions[Number(txButton.dataset.viewTx)]);
});

["pairSearch", "pairMode", "pairStatus"].forEach((id) => document.querySelector(`#${id}`).addEventListener("input", renderPairRows));
["txDateRange", "txTransactionId", "txUserId"].forEach((id) => document.querySelector(`#${id}`).addEventListener("input", renderTxRows));

renderAll();
