const API = "http://localhost:3000/api";

const state = {
  token: localStorage.getItem("ai-reading-token") || "",
  user: null,
  authMode: "login",
  goal: "我想系统学习经济学入门",
  recommendationMode: "goal_matching",
  recommendationSources: [],
  recommendation: null,
  recommendationList: [],
  recommendationIndex: 0,
  shelf: [],
  metrics: { bookshelfCount: 0, analysisCount: 0, averageAccuracy: 0, latestAccuracy: 0 },
  logs: [],
  currentAnalysisBookId: null,
  currentPracticeBookId: null,
  currentPracticeSet: null
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const els = {
  authOverlay: $("#authOverlay"),
  authForm: $("#authForm"),
  authTabs: $$("[data-auth-mode]"),
  authNameField: $("#authNameField"),
  authNameInput: $("#authNameInput"),
  authEmailInput: $("#authEmailInput"),
  authPasswordInput: $("#authPasswordInput"),
  authMessage: $("#authMessage"),
  authSubmitButton: $("#authSubmitButton"),
  navItems: $$(".nav-item"),
  views: $$(".page-view"),
  goalInput: $("#goalInput"),
  goalCounter: $("#goalCounter"),
  homeBookSelect: $("#homeBookSelect"),
  goalPreview: $("#goalPreview"),
  progressPreview: $("#progressPreview"),
  recommendButton: $("#recommendButton"),
  goShelfButton: $("#goShelfButton"),
  nextBookButton: $("#nextBookButton"),
  addShelfButton: $("#addShelfButton"),
  detailButton: $("#detailButton"),
  analyzeFromShelf: $("#analyzeFromShelf"),
  uploadFileInput: $("#uploadFileInput"),
  uploadFileName: $("#uploadFileName"),
  createBookButton: $("#createBookButton"),
  newBookTitle: $("#newBookTitle"),
  newBookAuthor: $("#newBookAuthor"),
  newBookDescription: $("#newBookDescription"),
  goPracticeButton: $("#goPracticeButton"),
  viewMetricsButton: $("#viewMetricsButton"),
  refreshPractice: $("#refreshPractice"),
  submitPractice: $("#submitPractice"),
  logoutButton: $("#logoutButton"),
  shelfCount: $("#shelfCount"),
  userName: $("#userName"),
  bookCoverCn: $("#bookCoverCn"),
  bookCoverEn: $("#bookCoverEn"),
  bookTitle: $("#bookTitle"),
  bookAuthor: $("#bookAuthor"),
  bookMatch: $("#bookMatch"),
  bookTags: $("#bookTags"),
  bookSummary: $("#bookSummary"),
  bookReviewA: $("#bookReviewA"),
  bookReviewB: $("#bookReviewB"),
  bookPros: $("#bookPros"),
  bookCons: $("#bookCons"),
  bookSources: $("#bookSources"),
  recommendMeta: $("#recommendMeta"),
  shelfGrid: $("#shelfGrid"),
  analysisTitle: $("#analysisTitle"),
  analysisSummary: $("#analysisSummary"),
  analysisKeywords: $("#analysisKeywords"),
  analysisAudience: $("#analysisAudience"),
  analysisTips: $("#analysisTips"),
  analysisChapters: $("#analysisChapters"),
  practiceTitle: $("#practiceTitle"),
  practiceList: $("#practiceList"),
  metricBooks: $("#metricBooks"),
  metricAnalysis: $("#metricAnalysis"),
  metricAccuracy: $("#metricAccuracy"),
  metricStatus: $("#metricStatus"),
  timelineLog: $("#timelineLog"),
  tagGoals: $$("[data-goal]")
};

const mapStatus = (v) => ({ saved: "已收藏", uploaded: "已上传", analyzed: "已分析", practice_ready: "待练习", practiced: "已练习" }[v] || v || "未知");
const setStatus = (text) => { els.progressPreview.textContent = text; els.metricStatus.textContent = text; };
const log = (text) => { state.logs.push(`[${new Date().toLocaleTimeString("zh-CN")}] ${text}`); renderLogs(); };
const renderLogs = () => { els.timelineLog.innerHTML = state.logs.slice().reverse().map((x) => `<div class="timeline-item-row">${x}</div>`).join(""); };
const switchPage = (page) => { els.views.forEach((v) => v.classList.toggle("active", v.dataset.view === page)); els.navItems.forEach((n) => n.classList.toggle("active", n.dataset.page === page)); };

function renderAuthMode() {
  const isRegister = state.authMode === "register";
  els.authTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.authMode === state.authMode));
  els.authNameField.style.display = isRegister ? "grid" : "none";
  els.authSubmitButton.textContent = isRegister ? "立即注册" : "立即登录";
  els.authMessage.textContent = isRegister
    ? "注册一个账号后，你的书架、分析和练习记录会与该账号绑定。"
    : "登录后继续管理你的书架、分析与练习记录。";
}

function showAuthOverlay(show) {
  els.authOverlay.classList.toggle("visible", show);
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) throw new Error(payload.message || "请求失败");
  return payload.data;
}

async function ensureAuth() {
  try {
    if (state.token) {
      const data = await request("/auth/me");
      state.user = data.user;
      return;
    }
  } catch (_e) {
    state.token = "";
    localStorage.removeItem("ai-reading-token");
  }
  throw new Error("未登录");
}

async function submitAuthForm() {
  const email = els.authEmailInput.value.trim();
  const password = els.authPasswordInput.value;
  const name = els.authNameInput.value.trim();

  if (!email || !password) {
    throw new Error("请输入邮箱和密码");
  }

  if (state.authMode === "register" && !name) {
    throw new Error("请输入昵称");
  }

  const path = state.authMode === "register" ? "/auth/register" : "/auth/login";
  const body =
    state.authMode === "register"
      ? { name, email, password }
      : { email, password };

  const data = await request(path, {
    method: "POST",
    body: JSON.stringify(body)
  });

  state.token = data.token;
  state.user = data.user;
  localStorage.setItem("ai-reading-token", state.token);
  els.authPasswordInput.value = "";
  showAuthOverlay(false);
}

function logout() {
  state.token = "";
  state.user = null;
  state.shelf = [];
  state.recommendationMode = "catalog_recommendation";
  state.recommendationSources = [];
  state.recommendation = null;
  state.recommendationList = [];
  state.recommendationIndex = 0;
  state.metrics = { bookshelfCount: 0, analysisCount: 0, averageAccuracy: 0, latestAccuracy: 0 };
  state.logs = [];
  localStorage.removeItem("ai-reading-token");
  els.userName.textContent = "访客";
  els.shelfCount.textContent = "0";
  els.shelfGrid.innerHTML = "";
  els.practiceList.innerHTML = "";
  els.analysisSummary.textContent = "";
  els.analysisAudience.textContent = "";
  els.analysisKeywords.innerHTML = "";
  els.analysisTips.innerHTML = "";
  els.analysisChapters.innerHTML = "";
  els.bookPros.innerHTML = "";
  els.bookCons.innerHTML = "";
  els.bookSources.innerHTML = "";
  renderLogs();
  renderMetrics();
  setStatus("已退出登录");
  showAuthOverlay(true);
}

function updateGoal() {
  state.goal = els.goalInput.value || "我想系统学习经济学入门";
  els.goalPreview.textContent = state.goal;
  els.goalCounter.textContent = `${state.goal.length}/100`;
}

function buildPlaceholderRecommendation(book) {
  if (!book) {
    return {
      id: "",
      title: "还没有可评估的书",
      author: "请先去书架创建并上传一本书",
      coverTitle: "等待上传书籍",
      description: "上传自己的书籍文本后，系统会根据你的阅读目标判断这本书是否适合当前阶段阅读。",
      matchScore: 0,
      review: "当前还没有匹配评估结果。",
      reason: "建议先在书架页创建书籍记录并上传 txt 文本，再回到首页发起评估。",
      tags: ["等待上传", "个人书架"],
      pros: ["上传文本后可以生成更准确的判断"],
      cons: ["没有上传文本时无法进行内容级别匹配"]
    };
  }

  return {
    id: book.bookId,
    title: book.title,
    author: book.author,
    coverTitle: book.title,
    description: book.description || "这本书已经在你的书架中，上传文本后即可进行匹配评估。",
    matchScore: 0,
    review: "当前还没有这本书的匹配评估结果。",
    reason: "点击“开始评估”后，系统会根据阅读目标与上传内容生成判断。",
    tags: book.tags || ["个人书架"],
    pros: ["已加入个人书架，可继续分析与练习"],
    cons: ["尚未生成目标匹配评估"]
  };
}

function renderRecommendation() {
  const b = state.recommendation;
  if (!b) {
    state.recommendation = buildPlaceholderRecommendation(state.shelf[state.recommendationIndex]);
  }
  const current = state.recommendation;
  if (!current) return;
  els.bookCoverCn.innerHTML = (current.coverTitle || current.title).replace(/(.{4})/g, "$1<br />");
  els.bookCoverEn.textContent = current.title;
  els.bookTitle.textContent = current.title;
  els.bookAuthor.textContent = `${current.author} 著`;
  els.bookMatch.textContent = `目标匹配度 ${current.matchScore || 0}%`;
  els.bookSummary.textContent = current.summary || current.description;
  els.bookReviewA.textContent = current.review || "当前还没有匹配评估结果。";
  els.bookReviewB.textContent = current.reason || "上传文本后即可根据阅读目标生成判断。";
  els.recommendMeta.textContent = `基于“${state.goal}”与上传文本生成 · 书架书籍 ${state.recommendationIndex + 1}/${state.recommendationList.length || 1}`;
  const mergedTags = [...(current.tags || []), ...(current.keywords || [])].slice(0, 6);
  els.bookTags.innerHTML = mergedTags.map((tag) => `<span>${tag}</span>`).join("");
  els.bookPros.innerHTML = (current.pros || []).slice(0, 4).map((item) => `<li>${item}</li>`).join("") || "<li>暂无</li>";
  els.bookCons.innerHTML = (current.cons || []).slice(0, 4).map((item) => `<li>${item}</li>`).join("") || "<li>暂无明显不足</li>";
  els.bookSources.innerHTML = `<div class="source-item muted-source"><strong>评估方式</strong><span>当前已取消联网搜索，系统正在根据阅读目标与上传书籍内容直接比较匹配度。</span></div>`;
}

function renderShelf() {
  els.shelfCount.textContent = String(state.shelf.length);
  els.metricBooks.textContent = String(state.metrics.bookshelfCount || state.shelf.length);
  els.homeBookSelect.innerHTML = state.shelf.length
    ? state.shelf.map((item) => `<option value="${item.bookId}">${item.title}</option>`).join("")
    : `<option value="">请先去书架添加并上传书籍</option>`;
  if (!state.shelf.length) {
    els.shelfGrid.innerHTML = `<article class="shelf-book"><div class="shelf-copy"><strong>书架还是空的</strong><p>先创建一本你自己的书，并上传 txt 文本。</p></div></article>`;
    state.recommendation = buildPlaceholderRecommendation(null);
    renderRecommendation();
    return;
  }
  els.shelfGrid.innerHTML = state.shelf.map((item, i) => `
    <article class="shelf-book ${i === 0 ? "current" : ""}">
      <div class="shelf-cover">${item.title.slice(0, 4)}</div>
      <div class="shelf-copy">
        <strong>${item.title}</strong>
        <span>${item.author}</span>
        <p>${item.description}</p>
        <p>状态：${mapStatus(item.status)}</p>
        <div class="shelf-actions">
          <button type="button" class="ghost-button small-button" data-analysis="${item.bookId}">查看分析</button>
          <button type="button" class="subtle-button small-button" data-practice="${item.bookId}">开始练习</button>
        </div>
      </div>
    </article>`).join("");
  $$("[data-analysis]").forEach((btn) => btn.addEventListener("click", () => openAnalysis(btn.dataset.analysis)));
  $$("[data-practice]").forEach((btn) => btn.addEventListener("click", () => openPractice(btn.dataset.practice, true)));
  const selectedBook = state.shelf[state.recommendationIndex] || state.shelf[0];
  if (selectedBook) {
    els.homeBookSelect.value = selectedBook.bookId;
    if (!state.recommendation || state.recommendation.id !== selectedBook.bookId || !state.recommendation.matchScore) {
      state.recommendation = buildPlaceholderRecommendation(selectedBook);
      renderRecommendation();
    }
  }
}

function renderAnalysis(report, title) {
  els.analysisTitle.textContent = `《${title}》分析报告`;
  els.analysisSummary.textContent = report.summary;
  els.analysisAudience.textContent = report.audience;
  els.analysisKeywords.innerHTML = (report.keywords || []).map((x) => `<span>${x}</span>`).join("");
  els.analysisTips.innerHTML = (report.tips || []).map((x) => `<li>${x}</li>`).join("");
  els.analysisChapters.innerHTML = (report.chapters || []).map((c) => `<article class="chapter-card"><strong>${c.title}</strong><p>${c.summary}</p></article>`).join("");
}

function renderPractice(set, title) {
  state.currentPracticeSet = set;
  els.practiceTitle.textContent = `《${title}》练习`;
  els.practiceList.innerHTML = set.questions.map((q, i) => `
    <article class="question-card">
      <strong>${i + 1}. ${q.prompt || q.question}</strong>
      <div class="options-list">
        ${q.options.map((opt, j) => `<label class="option-row"><input type="radio" name="q-${i}" value="${j}" /><span>${opt}</span></label>`).join("")}
      </div>
      <p class="answer-feedback" id="feedback-${i}"></p>
    </article>`).join("");
}

function renderMetrics() {
  els.metricAnalysis.textContent = String(state.metrics.analysisCount || 0);
  els.metricAccuracy.textContent = `${state.metrics.latestAccuracy || state.metrics.averageAccuracy || 0}%`;
}

async function loadRecommendation() {
  const bookId = els.homeBookSelect.value || state.shelf[state.recommendationIndex]?.bookId || state.shelf[0]?.bookId;
  if (!bookId) {
    throw new Error("请先在书架中创建并上传一本书");
  }

  setStatus("正在评估这本书与你目标的匹配度");
  const data = await request(`/matching/${bookId}`, { method: "POST", body: JSON.stringify({ goal: state.goal }) });
  const currentIndex = state.shelf.findIndex((item) => item.bookId === bookId);
  state.recommendationIndex = currentIndex >= 0 ? currentIndex : 0;
  state.recommendation = {
    ...data.book,
    ...data.report,
    review: data.report.verdict,
    reason: data.report.readingSuggestion || data.report.fitFor,
    pros: data.report.strengths,
    cons: data.report.gaps
  };
  renderRecommendation();
  setStatus("匹配评估已生成");
  log(`完成了《${data.book.title}》与“${state.goal}”的匹配评估`);
}

function showNextRecommendation() {
  if (!state.shelf.length) {
    throw new Error("请先在书架添加一本书");
  }

  state.recommendationIndex = (state.recommendationIndex + 1) % state.shelf.length;
  const nextBook = state.shelf[state.recommendationIndex];
  els.homeBookSelect.value = nextBook.bookId;
  state.recommendation = buildPlaceholderRecommendation(nextBook);
  renderRecommendation();
  setStatus(`已切换到书架书籍 ${state.recommendationIndex + 1}`);
  log(`切换查看《${nextBook.title}》的评估状态`);
}

async function loadShelf() {
  const data = await request("/bookshelf");
  state.shelf = data.items || [];
  state.recommendationList = state.shelf.map((item) => item.bookId);
  if (state.recommendationIndex >= state.shelf.length) {
    state.recommendationIndex = Math.max(0, state.shelf.length - 1);
  }
  renderShelf();
}

async function loadMetrics() {
  const [overview, logs] = await Promise.all([request("/metrics/overview"), request("/metrics/logs")]);
  state.metrics = overview.overview || state.metrics;
  state.logs = (logs.logs || []).map((x) => x.action);
  renderMetrics();
  renderLogs();
}

function buildClientBookId() {
  return `user_book_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
}

async function createBookRecord() {
  const title = els.newBookTitle.value.trim();
  const author = els.newBookAuthor.value.trim();
  const description = els.newBookDescription.value.trim();
  if (!title) {
    throw new Error("请输入书名");
  }

  const bookId = buildClientBookId();
  const body = {
    bookId,
    status: "saved",
    book: {
      id: bookId,
      title,
      author: author || "作者待补充",
      coverTitle: title,
      description: description || "用户手动加入书架的个人阅读书籍。",
      tags: ["个人书架"],
      review: "来自用户自行上传的阅读书籍。",
      difficulty: "未知"
    }
  };

  const shelf = await request("/bookshelf", { method: "POST", body: JSON.stringify(body) });
  els.newBookTitle.value = "";
  els.newBookAuthor.value = "";
  els.newBookDescription.value = "";
  log(`《${shelf.item.title}》已加入书架`);
  return shelf.item;
}

async function addToShelf() {
  const item = await createBookRecord();
  await loadShelf();
  await loadMetrics();
  els.homeBookSelect.value = item.bookId;
  state.recommendationIndex = state.shelf.findIndex((entry) => entry.bookId === item.bookId);
  state.recommendation = buildPlaceholderRecommendation(item);
  renderRecommendation();
  setStatus("书籍已创建并加入书架");
  switchPage("shelf");
}

function readSelectedFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsText(file, "utf-8");
  });
}

async function createBookAndMaybeUpload() {
  const item = await createBookRecord();
  await loadShelf();
  els.homeBookSelect.value = item.bookId;

  const file = els.uploadFileInput.files?.[0];
  if (file) {
    const content = await readSelectedFile(file);
    if (!content.trim()) {
      throw new Error("上传文件内容为空");
    }

    await request("/uploads", {
      method: "POST",
      body: JSON.stringify({
        bookshelfItemId: item.id,
        fileName: file.name,
        format: "txt",
        content
      })
    });
    els.uploadFileInput.value = "";
    els.uploadFileName.textContent = "可选：创建时一起上传 txt 文件";
    setStatus("书籍已创建并上传文本，可回首页评估匹配度");
    log(`已为《${item.title}》创建记录并上传文本 ${file.name}`);
  } else {
    setStatus("书籍已创建，可继续上传文本");
  }

  state.recommendationIndex = state.shelf.findIndex((entry) => entry.bookId === item.bookId);
  state.recommendation = buildPlaceholderRecommendation(item);
  renderRecommendation();
  await loadShelf();
  await loadMetrics();
}

async function openAnalysis(bookId) {
  const item = state.shelf.find((x) => x.bookId === bookId) || state.shelf[0];
  if (!item) return setStatus("书架中还没有书，无法分析");
  state.currentAnalysisBookId = item.bookId;
  setStatus("正在生成分析报告");
  let report;
  try {
    report = (await request(`/analysis/${item.bookId}`)).report;
  } catch (_e) {
    report = (await request(`/analysis/${item.bookId}`, { method: "POST" })).report;
  }
  renderAnalysis(report, item.title);
  await loadShelf();
  await loadMetrics();
  setStatus("分析报告已生成");
  log(`查看了《${item.title}》的分析报告`);
  switchPage("analysis");
}

async function openPractice(bookId, forceGenerate) {
  const item = state.shelf.find((x) => x.bookId === bookId) || state.shelf[0];
  if (!item) return setStatus("书架中还没有书，无法开始练习");
  state.currentPracticeBookId = item.bookId;
  setStatus("正在准备练习题");
  let set;
  if (forceGenerate) set = (await request(`/practice/${item.bookId}/generate`, { method: "POST", body: JSON.stringify({ count: 3 }) })).set;
  else {
    try { set = (await request(`/practice/${item.bookId}`)).set; }
    catch (_e) { set = (await request(`/practice/${item.bookId}/generate`, { method: "POST", body: JSON.stringify({ count: 3 }) })).set; }
  }
  renderPractice(set, item.title);
  await loadShelf();
  await loadMetrics();
  setStatus("练习题已准备完成");
  log(`开始了《${item.title}》的练习`);
  switchPage("practice");
}

async function submitPractice() {
  if (!state.currentPracticeSet) return setStatus("当前没有可提交的练习");
  const answers = state.currentPracticeSet.questions.map((_, i) => {
    const checked = document.querySelector(`input[name='q-${i}']:checked`);
    return checked ? Number(checked.value) : null;
  });
  const record = (await request(`/practice/${state.currentPracticeSet.id}/submit`, { method: "POST", body: JSON.stringify({ answers }) })).record;
  record.results.forEach((r, i) => {
    const el = document.querySelector(`#feedback-${i}`);
    el.textContent = `${r.isCorrect ? "回答正确" : "回答有误"}：${r.explanation}`;
    el.classList.toggle("is-correct", r.isCorrect);
    el.classList.toggle("is-wrong", !r.isCorrect);
  });
  state.metrics.latestAccuracy = record.accuracy;
  renderMetrics();
  setStatus(`本次练习正确率 ${record.accuracy}%`);
  log(`完成练习，正确率 ${record.accuracy}%`);
  await loadShelf();
  await loadMetrics();
}

function bind() {
  els.authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.authMode = tab.dataset.authMode;
      renderAuthMode();
    });
  });
  els.authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await submitAuthForm();
      els.userName.textContent = state.user?.name || "已登录用户";
      log(`已登录，当前用户：${state.user?.name || state.user?.email}`);
      await loadShelf();
      await loadMetrics();
      setStatus("登录成功，系统可用");
    } catch (e) {
      setStatus(`认证失败：${e.message}`);
      els.authMessage.textContent = `认证失败：${e.message}`;
    }
  });
  els.navItems.forEach((item) => item.addEventListener("click", () => switchPage(item.dataset.page)));
  els.goalInput.addEventListener("input", updateGoal);
  els.tagGoals.forEach((btn) => btn.addEventListener("click", () => { els.goalInput.value = btn.dataset.goal; updateGoal(); }));
  els.recommendButton.addEventListener("click", () => loadRecommendation().catch((e) => setStatus(`评估失败：${e.message}`)));
  els.goShelfButton.addEventListener("click", () => switchPage("shelf"));
  els.nextBookButton.addEventListener("click", () => {
    try {
      showNextRecommendation();
    } catch (error) {
      setStatus(`切换书籍失败：${error.message}`);
    }
  });
  els.addShelfButton.addEventListener("click", () => loadRecommendation().catch((e) => setStatus(`评估失败：${e.message}`)));
  els.createBookButton.addEventListener("click", () => createBookAndMaybeUpload().catch((e) => setStatus(`创建书籍失败：${e.message}`)));
  els.uploadFileInput.addEventListener("change", () => {
    const file = els.uploadFileInput.files?.[0];
    els.uploadFileName.textContent = file ? file.name : "可选：创建时一起上传 txt 文件";
  });
  els.detailButton.addEventListener("click", () => openAnalysis(els.homeBookSelect.value || state.recommendation?.id || state.shelf[0]?.bookId).catch((e) => setStatus(`查看分析失败：${e.message}`)));
  els.analyzeFromShelf.addEventListener("click", () => openAnalysis(state.shelf[0]?.bookId).catch((e) => setStatus(`分析失败：${e.message}`)));
  els.goPracticeButton.addEventListener("click", () => openPractice(state.currentAnalysisBookId || state.shelf[0]?.bookId, false).catch((e) => setStatus(`进入练习失败：${e.message}`)));
  els.refreshPractice.addEventListener("click", () => openPractice(state.currentPracticeBookId || state.shelf[0]?.bookId, true).catch((e) => setStatus(`刷新练习失败：${e.message}`)));
  els.submitPractice.addEventListener("click", () => submitPractice().catch((e) => setStatus(`提交练习失败：${e.message}`)));
  els.viewMetricsButton.addEventListener("click", () => loadMetrics().then(() => switchPage("metrics")).catch((e) => setStatus(`读取数据失败：${e.message}`)));
  els.logoutButton.addEventListener("click", logout);
}

(async function bootstrap() {
  bind();
  renderAuthMode();
  els.goalInput.value = state.goal;
  updateGoal();
  renderLogs();
  try {
    await ensureAuth();
    showAuthOverlay(false);
    els.userName.textContent = state.user?.name || state.user?.email || "已登录用户";
    log(`已连接后端，当前用户：${state.user?.name || state.user?.email}`);
    await loadShelf();
    await loadMetrics();
    setStatus("后端已连接，系统可用");
  } catch (e) {
    showAuthOverlay(true);
    els.userName.textContent = "访客";
    setStatus("请先登录后再使用系统");
    log("当前未登录，请先登录或注册");
  }
})();
