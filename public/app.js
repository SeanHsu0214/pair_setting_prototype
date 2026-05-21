const answerCard = document.querySelector("#answerCard");
const topicsList = document.querySelector("#topicsList");
const weakAnswersList = document.querySelector("#weakAnswersList");
const sourceInventoryList = document.querySelector("#sourceInventoryList");
const syncStatusList = document.querySelector("#syncStatusList");
const conversationsList = document.querySelector("#conversationsList");
const blocksList = document.querySelector("#blocksList");
const memoryList = document.querySelector("#memoryList");
const form = document.querySelector("#askForm");
const questionInput = document.querySelector("#questionInput");
const roleInput = document.querySelector("#roleInput");
const refreshBtn = document.querySelector("#refreshBtn");

function renderList(element, items, formatter) {
  element.innerHTML = "";
  if (!items.length) {
    element.innerHTML = "<li>No data yet.</li>";
    return;
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = formatter(item);
    element.appendChild(li);
  });
}

function renderAnswer(answer) {
  answerCard.classList.remove("empty");
  answerCard.innerHTML = `
    <div class="answer-grid">
      <div>
        <small>Conclusion</small>
        <h3>${answer.summary}</h3>
      </div>
      <div>
        <small>Key points</small>
        <ul>${answer.keyPoints.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
      <div>
        <small>Recommendation</small>
        <p>${answer.recommendation || "No direct recommendation attached."}</p>
      </div>
      <div>
        <small>Uncertainties</small>
        <ul>${answer.uncertainties.map((item) => `<li>${item}</li>`).join("") || "<li>None noted.</li>"}</ul>
      </div>
      <div>
        <small>Sources</small>
        <ul>${answer.sources.map((item) => `<li>${item.title}</li>`).join("") || "<li>No source reference surfaced.</li>"}</ul>
      </div>
      <div>
        <small>Freshness</small>
        <p>Last update: ${answer.lastEffectiveUpdateTime || "N/A"}</p>
        ${answer.disclaimerNotice ? `<div class="notice">${answer.disclaimerNotice}</div>` : ""}
        ${answer.boundaryNotice ? `<div class="notice">${answer.boundaryNotice}</div>` : ""}
      </div>
    </div>
  `;
}

async function loadOverview() {
  const response = await fetch("/api/v1/admin/overview");
  const payload = await response.json();
  const overview = payload.data;
  const sourceResponse = await fetch("/api/v1/ingestion/sources");
  const sourcePayload = await sourceResponse.json();
  const syncResponse = await fetch("/api/v1/sync/status");
  const syncPayload = await syncResponse.json();

  renderList(topicsList, overview.topics, (item) => `${item.topicId}: ${item.questionCount}`);
  renderList(
    weakAnswersList,
    overview.weakAnswers,
    (item) => `${item.question}<br /><small>confidence ${item.answerConfidence}</small>`,
  );
  renderList(
    sourceInventoryList,
    sourcePayload.data.items,
    (item) =>
      `${item.externalRef}<br /><small>${item.metadata.timeWindow || "N/A"} · ${(item.metadata.sourcesReviewed || []).length} sources</small>`,
  );
  renderList(
    syncStatusList,
    [
      `Mode: ${syncPayload.data.mode}`,
      `Auto sync enabled: ${syncPayload.data.autoSyncEnabled}`,
      `Source count: ${syncPayload.data.sourceCount}`,
      `Latest source update: ${syncPayload.data.latestSourceUpdate || "N/A"}`,
    ],
    (item) => item,
  );
  renderList(
    conversationsList,
    overview.conversations.slice(0, 8),
    (item) => `${item.question}<br /><small>${item.userRole} · ${item.questionType}</small>`,
  );
  renderList(
    blocksList,
    overview.sensitivityBlocks,
    (item) => `${item.reasonCode}<br /><small>${item.reasonDetail}</small>`,
  );
  renderList(
    memoryList,
    overview.recentMemoryUpdates,
    (item) => `${item.objectType}: ${item.title}<br /><small>${item.lastUpdatedTime}</small>`,
  );
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const response = await fetch("/api/v1/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: "demo-user",
      userRole: roleInput.value,
      question: questionInput.value,
      options: { allowRefresh: true },
    }),
  });
  const payload = await response.json();
  renderAnswer(payload.data.answer);
  await loadOverview();
});

document.querySelectorAll("[data-question]").forEach((button) => {
  button.addEventListener("click", () => {
    questionInput.value = button.dataset.question;
  });
});

refreshBtn.addEventListener("click", async () => {
  refreshBtn.disabled = true;
  await fetch("/api/v1/ingestion/run-daily", { method: "POST" });
  refreshBtn.disabled = false;
  await loadOverview();
});

loadOverview();
