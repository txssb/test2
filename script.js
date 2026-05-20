const books = [
  {
    title: "牛奶可乐经济学",
    coverCn: "牛奶可乐<br />经济学",
    coverEn: "The Economic Naturalist",
    author: "罗伯特·弗兰克（Robert H. Frank） 著",
    match: "综合匹配度 95%",
    tags: ["经济学入门", "生活实例", "思维方式", "通俗易懂"],
    summary:
      "本书通过日常生活中的经济学现象，帮助你建立经济学的直觉与思维方式。语言幽默，案例生动，是经济学入门的经典之选。",
    reviews: [
      "这本书以轻松有趣的方式讲解经济学核心概念，非常适合初学者建立系统的知识框架。内容覆盖供需、激励、市场等基础主题，并通过生活中的案例帮助你理解抽象理论。",
      "对于“系统学习经济学入门”的目标，这本书可以作为你构建经济学思维的第一块基石。"
    ],
    analysis: {
      summary:
        "作者用一个个生活问题切入经济学原理，把抽象概念转换成具象判断，帮助读者从“会背定义”过渡到“会用经济学思考”。",
      keywords: ["机会成本", "激励机制", "供需关系", "理性选择", "边际思维"],
      audience: "适合零基础读者、希望建立经济学思维框架的学生，以及希望提升分析能力的泛学习者。",
      tips: ["先读案例再回看概念", "把每章问题写成自己的现实场景", "做练习时重点关注“为什么”而非结论"],
      chapters: [
        ["第一部分", "从生活问题切入，建立经济学的观察视角。"],
        ["第二部分", "用机会成本和边际分析解释日常选择。"],
        ["第三部分", "通过市场、价格和激励机制理解行为逻辑。"]
      ]
    }
  },
  {
    title: "小岛经济学",
    coverCn: "小岛<br />经济学",
    coverEn: "How an Economy Grows",
    author: "彼得·希夫 / 安德鲁·希夫 著",
    match: "综合匹配度 92%",
    tags: ["经济学启蒙", "故事化", "逻辑清晰", "适合新手"],
    summary:
      "用寓言式故事解释储蓄、资本、通货膨胀与经济增长，阅读门槛低，适合建立经济运行的整体认知。",
    reviews: [
      "如果你希望先对经济运行方式有一个整体轮廓，而不是一开始就进入概念密集型内容，这本书会更友好。",
      "它的最大优点是把宏观现象讲得非常直白，适合作为入门前的“认知预热”。"
    ],
    analysis: {
      summary:
        "通过小岛社会的演变，读者可以理解储蓄、投资和货币政策如何影响生产效率与整体财富增长。",
      keywords: ["储蓄", "资本积累", "生产效率", "货币膨胀", "经济增长"],
      audience: "适合对宏观经济完全陌生、偏好故事化阅读、需要先建立大图景的读者。",
      tips: ["画出小岛经济演变路径", "对比现实世界中的货币现象", "把故事中的角色决策映射到真实社会"],
      chapters: [
        ["起点阶段", "展示原始生产方式与资源分配问题。"],
        ["扩张阶段", "解释资本积累如何提升生产效率。"],
        ["风险阶段", "说明错误货币政策如何扰动经济秩序。"]
      ]
    }
  },
  {
    title: "经济学原理",
    coverCn: "经济学<br />原理",
    coverEn: "Principles of Economics",
    author: "格里高利·曼昆（N. Gregory Mankiw） 著",
    match: "综合匹配度 89%",
    tags: ["系统学习", "教材向", "概念全面", "进阶"],
    summary:
      "更系统地覆盖微观与宏观经济学基础框架，适合在建立兴趣之后进一步系统化学习。",
    reviews: [
      "相比前两本，这本书更像一套体系化课程，适合准备长期深入学习的读者。",
      "如果你愿意接受更高的阅读密度，它会给你更完整、更规范的经济学框架。"
    ],
    analysis: {
      summary:
        "全书以十大经济学原理为骨架，逐步展开消费者、厂商、市场与宏观政策等核心主题，结构完整，适合课程化学习。",
      keywords: ["稀缺性", "市场均衡", "消费者选择", "宏观政策", "效率与公平"],
      audience: "适合希望打牢理论基础、计划长期系统学习经济学的读者。",
      tips: ["按章节建立概念地图", "同步整理定义与例题", "先微观后宏观，分阶段吸收"],
      chapters: [
        ["导论", "解释经济学研究对象与十大原理。"],
        ["微观部分", "分析个人、企业与市场的行为逻辑。"],
        ["宏观部分", "讨论增长、失业、通胀与政策工具。"]
      ]
    }
  }
];

const practiceSets = [
  [
    {
      question: "“机会成本”最准确的含义是什么？",
      options: ["做一件事所支付的金钱", "放弃的次优选择价值", "商品的市场价格", "生产商品的总成本"],
      answer: 1,
      explain: "机会成本强调的是为了当前选择而放弃的最好替代方案价值。"
    },
    {
      question: "本书最突出的表达方式是什么？",
      options: ["数学推导", "历史文献比较", "生活案例切入", "政策法规梳理"],
      answer: 2,
      explain: "《牛奶可乐经济学》最大的特点是用生活中的问题引出经济学思维。"
    },
    {
      question: "边际思维强调什么？",
      options: ["一次性全面决策", "关注新增一单位带来的变化", "只看长期结果", "优先考虑情绪体验"],
      answer: 1,
      explain: "边际分析关注的是每增加或减少一点行为，会带来怎样的成本和收益变化。"
    }
  ],
  [
    {
      question: "为什么这类入门书适合零基础读者？",
      options: ["因为内容全部是结论", "因为用案例降低理解门槛", "因为不涉及任何概念", "因为没有逻辑框架"],
      answer: 1,
      explain: "案例化表达能先建立直觉，再逐步理解背后的概念。"
    },
    {
      question: "阅读这本书的最佳策略更接近哪一种？",
      options: ["只记结论", "先做题后阅读", "边读边把案例映射到生活", "跳读所有概念"],
      answer: 2,
      explain: "把案例映射回现实生活，是这本书最适合的阅读方式。"
    },
    {
      question: "如果你要从本书带走一个核心能力，最可能是什么？",
      options: ["经济学观察与解释能力", "复杂公式推导能力", "专业写作能力", "快速背诵能力"],
      answer: 0,
      explain: "它更偏向帮助读者建立经济学式观察世界的思维方式。"
    }
  ]
];

const state = {
  currentPage: "home",
  currentBookIndex: 0,
  shelf: [books[0]],
  practiceIndex: 0,
  accuracy: 0,
  latestStatus: "待答题",
  logs: ["已生成《牛奶可乐经济学》推荐结果"]
};

const els = {
  navItems: [...document.querySelectorAll(".nav-item")],
  views: [...document.querySelectorAll(".page-view")],
  goalInput: document.querySelector("#goalInput"),
  goalCounter: document.querySelector("#goalCounter"),
  goalPreview: document.querySelector("#goalPreview"),
  progressPreview: document.querySelector("#progressPreview"),
  recommendButton: document.querySelector("#recommendButton"),
  nextBookButton: document.querySelector("#nextBookButton"),
  addShelfButton: document.querySelector("#addShelfButton"),
  detailButton: document.querySelector("#detailButton"),
  analyzeFromShelf: document.querySelector("#analyzeFromShelf"),
  goPracticeButton: document.querySelector("#goPracticeButton"),
  viewMetricsButton: document.querySelector("#viewMetricsButton"),
  refreshPractice: document.querySelector("#refreshPractice"),
  submitPractice: document.querySelector("#submitPractice"),
  shelfCount: document.querySelector("#shelfCount"),
  bookCoverCn: document.querySelector("#bookCoverCn"),
  bookCoverEn: document.querySelector("#bookCoverEn"),
  bookTitle: document.querySelector("#bookTitle"),
  bookAuthor: document.querySelector("#bookAuthor"),
  bookMatch: document.querySelector("#bookMatch"),
  bookTags: document.querySelector("#bookTags"),
  bookSummary: document.querySelector("#bookSummary"),
  bookReviewA: document.querySelector("#bookReviewA"),
  bookReviewB: document.querySelector("#bookReviewB"),
  recommendMeta: document.querySelector("#recommendMeta"),
  shelfGrid: document.querySelector("#shelfGrid"),
  analysisTitle: document.querySelector("#analysisTitle"),
  analysisSummary: document.querySelector("#analysisSummary"),
  analysisKeywords: document.querySelector("#analysisKeywords"),
  analysisAudience: document.querySelector("#analysisAudience"),
  analysisTips: document.querySelector("#analysisTips"),
  analysisChapters: document.querySelector("#analysisChapters"),
  practiceTitle: document.querySelector("#practiceTitle"),
  practiceList: document.querySelector("#practiceList"),
  metricBooks: document.querySelector("#metricBooks"),
  metricAnalysis: document.querySelector("#metricAnalysis"),
  metricAccuracy: document.querySelector("#metricAccuracy"),
  metricStatus: document.querySelector("#metricStatus"),
  timelineLog: document.querySelector("#timelineLog"),
  tagGoals: [...document.querySelectorAll("[data-goal]")]
};

function switchPage(page) {
  state.currentPage = page;
  els.views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === page);
  });
  els.navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });
}

function renderRecommendation() {
  const book = books[state.currentBookIndex];
  els.bookCoverCn.innerHTML = book.coverCn;
  els.bookCoverEn.textContent = book.coverEn;
  els.bookTitle.textContent = book.title;
  els.bookAuthor.textContent = book.author;
  els.bookMatch.textContent = book.match;
  els.bookSummary.textContent = book.summary;
  els.bookReviewA.textContent = book.reviews[0];
  els.bookReviewB.textContent = book.reviews[1];
  els.recommendMeta.textContent = `基于“${els.goalInput.value || "系统学习经济学入门"}”生成`;
  els.bookTags.innerHTML = book.tags.map((tag) => `<span>${tag}</span>`).join("");
}

function renderShelf() {
  els.shelfCount.textContent = String(state.shelf.length);
  els.metricBooks.textContent = String(state.shelf.length);
  els.shelfGrid.innerHTML = state.shelf
    .map(
      (book, index) => `
        <article class="shelf-book ${index === 0 ? "current" : ""}">
          <div class="shelf-cover">${book.title.slice(0, 4)}</div>
          <div class="shelf-copy">
            <strong>${book.title}</strong>
            <span>${book.author}</span>
            <p>${book.summary}</p>
            <div class="shelf-actions">
              <button type="button" class="ghost-button small-button" data-action="analysis">查看分析</button>
              <button type="button" class="subtle-button small-button" data-action="practice">开始练习</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  els.shelfGrid.querySelectorAll("[data-action='analysis']").forEach((button) => {
    button.addEventListener("click", () => switchPage("analysis"));
  });
  els.shelfGrid.querySelectorAll("[data-action='practice']").forEach((button) => {
    button.addEventListener("click", () => switchPage("practice"));
  });
}

function renderAnalysis() {
  const book = state.shelf[0] || books[state.currentBookIndex];
  const { analysis } = book;
  els.analysisTitle.textContent = `《${book.title}》分析报告`;
  els.analysisSummary.textContent = analysis.summary;
  els.analysisAudience.textContent = analysis.audience;
  els.analysisKeywords.innerHTML = analysis.keywords.map((item) => `<span>${item}</span>`).join("");
  els.analysisTips.innerHTML = analysis.tips.map((tip) => `<li>${tip}</li>`).join("");
  els.analysisChapters.innerHTML = analysis.chapters
    .map(
      ([title, text]) => `
        <article class="chapter-card">
          <strong>${title}</strong>
          <p>${text}</p>
        </article>
      `
    )
    .join("");
}

function renderPractice() {
  const book = state.shelf[0] || books[state.currentBookIndex];
  const currentSet = practiceSets[state.practiceIndex];
  els.practiceTitle.textContent = `《${book.title}》练习`;
  els.practiceList.innerHTML = currentSet
    .map(
      (item, qIndex) => `
        <article class="question-card">
          <strong>${qIndex + 1}. ${item.question}</strong>
          <div class="options-list">
            ${item.options
              .map(
                (option, optionIndex) => `
                  <label class="option-row">
                    <input type="radio" name="q-${qIndex}" value="${optionIndex}" />
                    <span>${option}</span>
                  </label>
                `
              )
              .join("")}
          </div>
          <p class="answer-feedback" id="feedback-${qIndex}"></p>
        </article>
      `
    )
    .join("");
}

function updateMetrics() {
  els.metricAnalysis.textContent = state.shelf.length > 0 ? "1" : "0";
  els.metricAccuracy.textContent = `${state.accuracy}%`;
  els.metricStatus.textContent = state.latestStatus;
  els.timelineLog.innerHTML = state.logs
    .slice()
    .reverse()
    .map((item) => `<div class="timeline-item-row">${item}</div>`)
    .join("");
}

function addLog(text) {
  state.logs.push(text);
  updateMetrics();
}

els.navItems.forEach((item) => {
  item.addEventListener("click", () => switchPage(item.dataset.page));
});

els.goalInput.addEventListener("input", () => {
  const length = els.goalInput.value.length;
  els.goalCounter.textContent = `${length}/100`;
  els.goalPreview.textContent = els.goalInput.value || "我想系统学习经济学入门";
});

els.tagGoals.forEach((button) => {
  button.addEventListener("click", () => {
    els.goalInput.value = button.dataset.goal;
    els.goalInput.dispatchEvent(new Event("input"));
  });
});

els.recommendButton.addEventListener("click", () => {
  renderRecommendation();
  state.latestStatus = "已生成推荐";
  els.progressPreview.textContent = "已更新推荐结果";
  addLog(`围绕“${els.goalInput.value || "系统学习经济学入门"}”生成了新的推荐结果`);
});

els.nextBookButton.addEventListener("click", () => {
  state.currentBookIndex = (state.currentBookIndex + 1) % books.length;
  renderRecommendation();
  addLog(`切换推荐到《${books[state.currentBookIndex].title}》`);
});

els.addShelfButton.addEventListener("click", () => {
  const currentBook = books[state.currentBookIndex];
  if (!state.shelf.find((item) => item.title === currentBook.title)) {
    state.shelf.unshift(currentBook);
  }
  state.latestStatus = "已加入书架";
  els.progressPreview.textContent = "书籍已入架，可开始分析";
  renderShelf();
  renderAnalysis();
  updateMetrics();
  addLog(`《${currentBook.title}》已加入书架`);
  switchPage("shelf");
});

els.detailButton.addEventListener("click", () => {
  renderAnalysis();
  state.latestStatus = "查看分析中";
  els.progressPreview.textContent = "正在查看书籍分析";
  addLog(`查看了《${books[state.currentBookIndex].title}》的分析详情`);
  switchPage("analysis");
});

els.analyzeFromShelf.addEventListener("click", () => {
  state.latestStatus = "分析完成";
  els.progressPreview.textContent = "分析报告已生成";
  addLog("已从书架进入分析页");
  switchPage("analysis");
});

els.goPracticeButton.addEventListener("click", () => {
  state.latestStatus = "练习中";
  els.progressPreview.textContent = "正在完成读后练习";
  addLog("从分析页进入练习模块");
  switchPage("practice");
});

els.refreshPractice.addEventListener("click", () => {
  state.practiceIndex = (state.practiceIndex + 1) % practiceSets.length;
  renderPractice();
  addLog("切换了一组新的练习题");
});

els.submitPractice.addEventListener("click", () => {
  const currentSet = practiceSets[state.practiceIndex];
  let correct = 0;
  currentSet.forEach((item, qIndex) => {
    const checked = document.querySelector(`input[name='q-${qIndex}']:checked`);
    const feedback = document.querySelector(`#feedback-${qIndex}`);
    if (checked && Number(checked.value) === item.answer) {
      correct += 1;
      feedback.textContent = `回答正确：${item.explain}`;
      feedback.classList.add("is-correct");
      feedback.classList.remove("is-wrong");
    } else {
      feedback.textContent = `回答有误：${item.explain}`;
      feedback.classList.add("is-wrong");
      feedback.classList.remove("is-correct");
    }
  });
  state.accuracy = Math.round((correct / currentSet.length) * 100);
  state.latestStatus = "练习已完成";
  els.progressPreview.textContent = `本次练习正确率 ${state.accuracy}%`;
  updateMetrics();
  addLog(`完成练习，正确率 ${state.accuracy}%`);
});

els.viewMetricsButton.addEventListener("click", () => switchPage("metrics"));

els.goalInput.value = "我想系统学习经济学入门";
els.goalInput.dispatchEvent(new Event("input"));
renderRecommendation();
renderShelf();
renderAnalysis();
renderPractice();
updateMetrics();
