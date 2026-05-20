import { randomUUID } from "node:crypto";

const seededBooks = [
  {
    id: "book-economics-milk-cola",
    title: "牛奶可乐经济学",
    author: "罗伯特·弗兰克",
    coverTitle: "牛奶可乐经济学",
    description: "从生活中的小问题切入，帮助读者建立经济学直觉与思维方式。",
    tags: ["经济学入门", "生活实例", "思维方式", "通俗易懂"],
    difficulty: "入门",
    matchTopics: ["经济学", "入门", "思维", "案例", "系统学习"],
    review:
      "非常适合作为经济学启蒙读物，用真实生活案例把抽象概念讲得清楚、轻松、可迁移。",
    analysisSeed: {
      summary:
        "这本书通过大量生活中的现象解释供需、激励、机会成本和边际思维，让读者逐渐形成经济学式的观察能力。",
      keywords: ["机会成本", "激励机制", "边际思维", "供需关系", "理性选择"],
      audience: "零基础读者、希望建立经济学思维框架的学生和泛学习者。",
      tips: ["先读案例再回看概念", "把问题映射到自己的生活决策", "练习时关注为什么而不是只记结论"],
      chapters: [
        { title: "生活中的经济学问题", summary: "从日常现象切入经济学观察视角。" },
        { title: "机会成本与边际分析", summary: "理解做选择时真正放弃了什么。" },
        { title: "市场与激励", summary: "解释价格、行为和制度之间的关系。" }
      ]
    },
    practiceSeed: [
      {
        type: "single_choice",
        question: "“机会成本”最准确的含义是什么？",
        options: ["做一件事支付的金钱", "放弃的次优选择价值", "商品的市场价格", "生产商品的总成本"],
        answer: 1,
        explanation: "机会成本强调为了当前选择而放弃的最好替代方案价值。"
      },
      {
        type: "single_choice",
        question: "本书最典型的表达方式是什么？",
        options: ["历史梳理", "公式推导", "生活案例切入", "政策文件分析"],
        answer: 2,
        explanation: "它最大的特点就是用生活里的问题引出经济学概念。"
      },
      {
        type: "single_choice",
        question: "边际思维更关注什么？",
        options: ["整体结果", "新增一单位带来的变化", "只看长期收益", "只看主观偏好"],
        answer: 1,
        explanation: "边际分析关注每增加或减少一点行为带来的变化。"
      }
    ]
  },
  {
    id: "book-island-economy",
    title: "小岛经济学",
    author: "彼得·希夫 / 安德鲁·希夫",
    coverTitle: "小岛经济学",
    description: "通过故事化叙事解释储蓄、资本、通胀与增长，适合整体认知搭建。",
    tags: ["经济学启蒙", "故事化", "逻辑清晰", "适合新手"],
    difficulty: "入门",
    matchTopics: ["经济学", "宏观", "货币", "故事", "启蒙"],
    review:
      "如果你更喜欢故事而不是概念堆叠，这本书能用很低门槛帮助你建立宏观经济的整体图景。",
    analysisSeed: {
      summary:
        "通过小岛社会的演变，解释储蓄、资本积累、生产效率和货币政策如何影响整体经济增长。",
      keywords: ["储蓄", "资本积累", "通货膨胀", "生产效率", "经济增长"],
      audience: "希望先建立宏观经济整体图景、偏好故事化阅读的新手读者。",
      tips: ["把故事角色映射到现实世界", "关注货币扩张前后资源变化", "结合新闻案例理解抽象概念"],
      chapters: [
        { title: "原始生产", summary: "介绍生产、交换和分配的最初形态。" },
        { title: "资本与增长", summary: "说明储蓄和资本如何提升效率。" },
        { title: "货币与风险", summary: "解释不当货币政策如何打乱秩序。" }
      ]
    },
    practiceSeed: [
      {
        type: "single_choice",
        question: "《小岛经济学》最突出的优点是什么？",
        options: ["公式严密", "故事化表达", "法律条文丰富", "学术引用很多"],
        answer: 1,
        explanation: "它用故事化方式把宏观经济现象讲得更容易理解。"
      },
      {
        type: "single_choice",
        question: "书中强调资本积累的核心作用是什么？",
        options: ["降低阅读难度", "提升生产效率", "增加法律约束", "取代市场机制"],
        answer: 1,
        explanation: "资本积累的核心作用是提高生产效率和财富创造能力。"
      },
      {
        type: "single_choice",
        question: "这本书更适合作为哪类读者的起点？",
        options: ["已有研究基础的人", "只想背概念的人", "完全零基础的新手", "只关心统计模型的人"],
        answer: 2,
        explanation: "它尤其适合完全零基础、需要先建立大图景的读者。"
      }
    ]
  },
  {
    id: "book-principles-economics",
    title: "经济学原理",
    author: "格里高利·曼昆",
    coverTitle: "经济学原理",
    description: "系统覆盖微观与宏观经济学框架，适合长期深入学习。",
    tags: ["系统学习", "教材向", "概念全面", "进阶"],
    difficulty: "进阶",
    matchTopics: ["经济学", "原理", "系统", "课程", "理论"],
    review:
      "如果你想把兴趣转化为体系化学习，这本书能给你更完整、更规范的经济学框架。",
    analysisSeed: {
      summary:
        "全书以十大经济学原理为骨架，系统讲解消费者、厂商、市场与宏观政策，是课程化学习的理想起点。",
      keywords: ["稀缺性", "市场均衡", "消费者选择", "宏观政策", "效率与公平"],
      audience: "希望打牢理论基础、准备系统学习经济学的读者。",
      tips: ["按章节建立概念图", "同步整理定义与例题", "先微观后宏观分阶段吸收"],
      chapters: [
        { title: "导论", summary: "理解经济学的研究对象和十大原理。" },
        { title: "微观经济学", summary: "分析个人、企业与市场行为。" },
        { title: "宏观经济学", summary: "讨论增长、失业、通胀与政策工具。" }
      ]
    },
    practiceSeed: [
      {
        type: "single_choice",
        question: "《经济学原理》更适合哪类阅读目标？",
        options: ["轻松故事入门", "系统化长期学习", "只看案例", "快速浏览新闻"],
        answer: 1,
        explanation: "这本书更适合希望长期系统学习经济学的读者。"
      },
      {
        type: "single_choice",
        question: "全书通常围绕什么展开？",
        options: ["十大经济学原理", "文学叙事结构", "政策通报", "历史人物传记"],
        answer: 0,
        explanation: "它以十大经济学原理为学习框架。"
      },
      {
        type: "single_choice",
        question: "这本书的特点更接近哪一种？",
        options: ["概念全面且系统", "只有故事没有框架", "没有章节结构", "仅适合儿童阅读"],
        answer: 0,
        explanation: "它最大的优势就是体系完整、适合课程化学习。"
      }
    ]
  }
];

const state = {
  users: [],
  books: seededBooks,
  bookshelfItems: [],
  uploadedFiles: [],
  analysisReports: [],
  practiceSets: [],
  practiceRecords: [],
  readingLogs: []
};

export function getStore() {
  return state;
}

export function generateId(prefix) {
  return `${prefix}_${randomUUID()}`;
}

export function addLog(userId, action, details = {}) {
  const log = {
    id: generateId("log"),
    userId,
    action,
    details,
    createdAt: new Date().toISOString()
  };
  state.readingLogs.push(log);
  return log;
}
