import { BRANCHES } from "./questions.ts"
import type { InterviewError, NodePhase, Session, TreeNode } from "./types.ts"

export const MAX_QUESTION_DEPTH = 2
const UNDO_LIMIT = 20

export function isError(result: Session | InterviewError): result is InterviewError {
  return "error" in result
}

export function startSession(rawIdea: string): Session | InterviewError {
  const idea = rawIdea.trim()
  if (!idea) return { error: "先写下一句想法。" }
  if (idea.length > 80) return { error: "想法收成一句，80 字以内。" }

  const root: TreeNode = {
    id: "idea",
    parentId: null,
    depth: 0,
    order: 0,
    dimension: "idea",
    title: "想法",
    question: "你想做什么？",
    hint: "",
    placeholder: "",
    suggestions: [],
    answer: idea,
    status: "answered",
  }

  const branches: TreeNode[] = BRANCHES.map((branch) => ({
    id: branch.id,
    parentId: root.id,
    depth: 1,
    order: branch.order,
    dimension: branch.dimension,
    title: branch.title,
    question: branch.question,
    hint: branch.hint,
    placeholder: branch.placeholder,
    suggestions: branch.suggestions,
    answer: "",
    status: "open",
  }))

  return { idea, nodes: [root, ...branches], undo: [] }
}

export function frontier(nodes: readonly TreeNode[]): TreeNode[] {
  const open = nodes.filter((node) => node.status === "open")
  if (open.length === 0) return []
  const depth = Math.min(...open.map((node) => node.depth))
  return open
    .filter((node) => node.depth === depth)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
}

export function layerProgress(nodes: readonly TreeNode[]): {
  depth: number
  done: number
  total: number
} | null {
  const front = frontier(nodes)
  const current = front[0]
  if (!current) return null
  const layer = nodes.filter((node) => node.depth === current.depth)
  return {
    depth: current.depth,
    done: layer.filter((node) => node.status !== "open").length,
    total: layer.length,
  }
}

export function childrenOf(nodes: readonly TreeNode[], id: string): TreeNode[] {
  return nodes
    .filter((node) => node.parentId === id)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
}

export function nodePhase(nodes: readonly TreeNode[], node: TreeNode): NodePhase {
  if (node.id === "idea") return "root"
  if (node.status === "pruned") return "pruned"
  if (node.status === "answered") return "answered"
  return frontier(nodes).some((item) => item.id === node.id) ? "current" : "queued"
}

export function counts(nodes: readonly TreeNode[]): {
  answered: number
  pruned: number
  open: number
} {
  const rest = nodes.filter((node) => node.id !== "idea")
  return {
    answered: rest.filter((node) => node.status === "answered").length,
    pruned: rest.filter((node) => node.status === "pruned").length,
    open: rest.filter((node) => node.status === "open").length,
  }
}

export function answerNode(
  session: Session,
  id: string,
  raw: string,
): Session | InterviewError {
  const text = raw.trim()
  if (!text) return { error: "先写一句，或剪掉这支。" }
  if (text.length > 160) return { error: "一句就够，请收在 160 字以内。" }
  if (!frontier(session.nodes).some((node) => node.id === id)) {
    return { error: "还没轮到这一层。" }
  }

  const node = session.nodes.find((item) => item.id === id)
  if (!node) return { error: "找不到这支。" }

  const answered: TreeNode = { ...node, status: "answered", answer: text }
  const children = node.depth < MAX_QUESTION_DEPTH ? followupsFor(answered) : []
  const nodes = session.nodes
    .map((item) => (item.id === id ? answered : item))
    .concat(children)

  return withUndo(session, nodes)
}

export function pruneNode(session: Session, id: string): Session | InterviewError {
  if (id === "idea") return { error: "想法本身不能剪掉。" }
  const node = session.nodes.find((item) => item.id === id)
  if (!node) return { error: "找不到这支。" }
  if (node.status === "pruned") return { error: "这支已经剪掉了。" }

  const drop = new Set([id, ...descendantIds(session.nodes, id)])
  const nodes = session.nodes.map((item) =>
    drop.has(item.id) ? { ...item, status: "pruned" as const } : item,
  )
  return withUndo(session, nodes)
}

export function undo(session: Session): Session {
  const previous = session.undo.at(-1)
  if (!previous) return session
  return {
    ...session,
    nodes: previous,
    undo: session.undo.slice(0, -1),
  }
}

export function canUndo(session: Session): boolean {
  return session.undo.length > 0
}

function followupsFor(parent: TreeNode): TreeNode[] {
  const branch = BRANCHES.find((item) => item.id === parent.id)
  if (!branch) return []
  const followup = branch.followup
  return [
    {
      id: followup.id,
      parentId: parent.id,
      depth: parent.depth + 1,
      order: parent.order,
      dimension: parent.dimension,
      title: followup.title,
      question: followup.question(parent.answer),
      hint: followup.hint,
      placeholder: followup.placeholder,
      suggestions: followup.suggestions,
      answer: "",
      status: "open",
    },
  ]
}

function descendantIds(nodes: readonly TreeNode[], id: string): string[] {
  const children = nodes.filter((node) => node.parentId === id)
  return children.flatMap((child) => [child.id, ...descendantIds(nodes, child.id)])
}

function withUndo(session: Session, nodes: TreeNode[]): Session {
  return {
    ...session,
    nodes,
    undo: [...session.undo, session.nodes].slice(-UNDO_LIMIT),
  }
}
