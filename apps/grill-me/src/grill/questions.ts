import type { Dimension } from "./types.ts"

export const EXAMPLES = [
  "给社区团购团长用的今日订单看板",
  "远程小组每周对齐优先级的小工具",
  "把一句模糊的产品想法收成一页说明",
] as const

export function clip(text: string, max = 18): string {
  const trimmed = text.trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

export interface FollowupTemplate {
  id: string
  title: string
  question: (answer: string) => string
  hint: string
  placeholder: string
  suggestions: readonly string[]
}

export interface BranchTemplate {
  id: string
  dimension: Dimension
  order: number
  title: string
  question: string
  hint: string
  placeholder: string
  suggestions: readonly string[]
  followup: FollowupTemplate
}

export const BRANCHES: readonly BranchTemplate[] = [
  {
    id: "audience",
    dimension: "audience",
    order: 1,
    title: "用户",
    question: "这是给谁用的？",
    hint: "先定人。问题、路径和边界会跟这一问并排，这一层先不往下钻。",
    placeholder: "例如：社区团购的团长",
    suggestions: ["我自己", "几个人的小团队", "某一类具体的人", "公司里的某个岗位"],
    followup: {
      id: "audience-when",
      title: "使用时机",
      question: (answer) => `「${clip(answer)}」会在什么时候用它？`,
      hint: "写一个具体时刻。",
      placeholder: "例如：每天中午对完货、在群里报数之前",
      suggestions: ["一遇到问题就打开", "每天固定看一次", "被人催的时候", "做决定之前"],
    },
  },
  {
    id: "problem",
    dimension: "problem",
    order: 2,
    title: "问题",
    question: "最痛的那一个问题是什么？",
    hint: "只留一个痛点。其他痛点可以等这版做完再说。",
    placeholder: "例如：订单散落在聊天记录里，对账要一小时",
    suggestions: ["信息散、对不齐", "同样的事在重复做", "不知道先做什么", "结果出来得太慢"],
    followup: {
      id: "problem-cost",
      title: "不解决的代价",
      question: (answer) => `如果一直不解决「${clip(answer)}」，会怎样？`,
      hint: "用来判断这件事值不值得现在做。",
      placeholder: "例如：团长每周多花一个晚上对账",
      suggestions: ["继续费时间", "会做错决定", "人会不用了", "只是不方便，可以忍"],
    },
  },
  {
    id: "outcome",
    dimension: "outcome",
    order: 3,
    title: "成功标准",
    question: "怎样算这版做成了？",
    hint: "写成你能观察到的结果，而不是一份功能清单。",
    placeholder: "例如：团长十分钟内报出今日订单",
    suggestions: ["一个人能走完主路径", "比现在少花一半时间", "愿意下周再用", "能拿出一份给人看的结果"],
    followup: {
      id: "outcome-signal",
      title: "第一周信号",
      question: (answer) => `围绕「${clip(answer)}」，第一周要看到什么信号？`,
      hint: "一个信号就够。",
      placeholder: "例如：有 5 个团长连续用了三天",
      suggestions: ["有人独立走完一次", "有人第二天还来", "比旧办法更快", "有人愿意转给同行"],
    },
  },
  {
    id: "path",
    dimension: "path",
    order: 4,
    title: "主路径",
    question: "第一版只保留哪一条主路径？",
    hint: "从打开到拿到结果，一条就够。",
    placeholder: "例如：看今日各团订单，并标出还没取货的",
    suggestions: ["把输入收成一份文档", "看一眼就知道今天做什么", "帮人做一个决定", "把重复的事收成一步"],
    followup: {
      id: "path-dropoff",
      title: "容易放弃的一步",
      question: (answer) => `在「${clip(answer)}」这条路上，哪一步最容易让人放弃？`,
      hint: "先点出那一步的名字。细节可以以后再补。",
      placeholder: "例如：要把聊天记录里的数字抄进来",
      suggestions: ["第一次不知道怎么开始", "输入太麻烦", "结果看不懂", "中途需要别人配合"],
    },
  },
  {
    id: "boundary",
    dimension: "boundary",
    order: 5,
    title: "不做",
    question: "这版明确不做的是什么？",
    hint: "写下来，是为了防止这棵树越长越偏。剪掉这支表示先不谈边界。",
    placeholder: "例如：不做登录，不做团员端",
    suggestions: ["不做账号和登录", "不做多人实时协作", "不做手机应用", "不接付费模型"],
    followup: {
      id: "boundary-refusal",
      title: "拒绝的说法",
      question: (answer) => `如果有人要求放开「${clip(answer)}」，你怎么回？`,
      hint: "写一句你真的会说出口的话。",
      placeholder: "例如：登录留到有人每天用了再说",
      suggestions: ["这版明确不做", "先用手工顶上", "记到下一版", "做了就演示不完"],
    },
  },
  {
    id: "constraint",
    dimension: "constraint",
    order: 6,
    title: "约束",
    question: "有什么硬约束不能破？",
    hint: "平台、时间、钱、数据放在哪，只写真正硬的。",
    placeholder: "例如：只能是网页，不能调用付费接口",
    suggestions: ["只能在浏览器里用", "不能依赖付费接口", "第一次不用学习", "数据留在这台设备上"],
    followup: {
      id: "constraint-pressure",
      title: "会改方案的约束",
      question: (answer) => `「${clip(answer)}」会让方案的哪一部分让步？`,
      hint: "提醒后面的实现别假装这条不存在。",
      placeholder: "例如：没有付费接口，所以提问只能是写好的",
      suggestions: ["不能用外部服务", "必须一个人能做完", "必须马上能演示", "不能让用户先注册"],
    },
  },
]
