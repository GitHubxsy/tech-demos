export type Dimension =
  | "audience"
  | "problem"
  | "outcome"
  | "path"
  | "boundary"
  | "constraint"

export type NodeStatus = "open" | "answered" | "pruned"

export interface TreeNode {
  id: string
  parentId: string | null
  depth: number
  order: number
  dimension: Dimension | "idea"
  title: string
  question: string
  hint: string
  placeholder: string
  suggestions: readonly string[]
  answer: string
  status: NodeStatus
}

export interface Session {
  idea: string
  nodes: TreeNode[]
  undo: TreeNode[][]
}

export interface InterviewError {
  error: string
}

export type NodePhase = "root" | "current" | "queued" | "answered" | "pruned"
