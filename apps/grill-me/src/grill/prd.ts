import { childrenOf, counts } from "./interview.ts"
import type { Dimension, Session, TreeNode } from "./types.ts"

const SECTIONS: readonly { dimension: Dimension; heading: string }[] = [
  { dimension: "audience", heading: "用户与场景" },
  { dimension: "problem", heading: "要解决的问题" },
  { dimension: "outcome", heading: "怎样算做成" },
  { dimension: "path", heading: "第一版主路径" },
  { dimension: "constraint", heading: "约束" },
]

export function toPrd(session: Session): string {
  const idea = session.nodes.find((node) => node.id === "idea")?.answer ?? session.idea
  const tally = counts(session.nodes)
  const lines: string[] = [
    `# ${idea}`,
    "",
    `这份草案按广度优先对齐。已记下 ${tally.answered} 条，剪掉 ${tally.pruned} 条，还有 ${tally.open} 条没问完。`,
    "",
  ]

  for (const section of SECTIONS) {
    const body = answeredLines(session.nodes, section.dimension)
    if (body.length === 0) continue
    lines.push(`## ${section.heading}`, "", ...body, "")
  }

  const excluded = excludedLines(session.nodes)
  if (excluded.length > 0) {
    lines.push("## 明确不做", "", ...excluded, "")
  }

  const open = session.nodes
    .filter((node) => node.status === "open")
    .sort((a, b) => a.depth - b.depth || a.order - b.order || a.id.localeCompare(b.id))
  if (open.length > 0) {
    lines.push(
      "## 还没问完",
      "",
      ...open.map((node) => `- ${node.title}：${node.question}`),
      "",
    )
  }

  lines.push("## 需求树", "", ...outline(session.nodes, "idea", 0), "")
  return `${lines.join("\n").trim()}\n`
}

function answeredLines(nodes: readonly TreeNode[], dimension: Dimension): string[] {
  return nodes
    .filter((node) => node.dimension === dimension && node.status === "answered")
    .sort((a, b) => a.depth - b.depth || a.order - b.order)
    .map((node) => `- ${node.title}：${node.answer}`)
}

function excludedLines(nodes: readonly TreeNode[]): string[] {
  const lines: string[] = []
  for (const node of nodes) {
    if (node.dimension === "boundary" && node.status === "answered") {
      lines.push(`- ${node.title}：${node.answer}`)
    }
  }
  for (const node of nodes) {
    if (node.status !== "pruned" || node.id === "idea") continue
    lines.push(`- 已剪枝 · ${node.title}${node.answer ? `：${node.answer}` : ""}`)
  }
  return lines
}

function outline(nodes: readonly TreeNode[], id: string, depth: number): string[] {
  const node = nodes.find((item) => item.id === id)
  if (!node) return []
  const indent = "  ".repeat(depth)
  const detail = node.answer ? `：${node.answer}` : ""
  const lines = [`${indent}- ${node.title}${detail}（${statusMark(node)}）`]
  for (const child of childrenOf(nodes, id)) {
    lines.push(...outline(nodes, child.id, depth + 1))
  }
  return lines
}

function statusMark(node: TreeNode): string {
  if (node.status === "pruned") return "已剪枝"
  if (node.status === "answered") return "已记下"
  return "未问"
}
