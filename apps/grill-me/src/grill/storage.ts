import type { Session, TreeNode } from "./types.ts"

const KEY = "grill-me-session-v1"

export function serializeSession(session: Session): string {
  return JSON.stringify(session)
}

export function parseSession(raw: string | null): Session | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!isSession(value)) return null
    return {
      idea: value.idea,
      nodes: value.nodes,
      undo: Array.isArray(value.undo) ? value.undo : [],
    }
  } catch {
    return null
  }
}

export function loadSession(): Session | null {
  if (typeof localStorage === "undefined") return null
  return parseSession(localStorage.getItem(KEY))
}

export function saveSession(session: Session | null): void {
  if (typeof localStorage === "undefined") return
  if (!session) {
    localStorage.removeItem(KEY)
    return
  }
  localStorage.setItem(KEY, serializeSession(session))
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false
  const record = value as Partial<Session>
  if (typeof record.idea !== "string" || !Array.isArray(record.nodes)) return false
  return record.nodes.some((node) => isNode(node) && node.id === "idea")
}

function isNode(value: unknown): value is TreeNode {
  if (!value || typeof value !== "object") return false
  const node = value as Partial<TreeNode>
  return typeof node.id === "string" && typeof node.status === "string"
}
