import { describe, expect, test } from "bun:test"
import {
  answerNode,
  frontier,
  isError,
  pruneNode,
  startSession,
  undo,
} from "../src/grill/interview.ts"
import { clip } from "../src/grill/questions.ts"
import { toPrd } from "../src/grill/prd.ts"
import { parseSession, serializeSession } from "../src/grill/storage.ts"
import type { Session } from "../src/grill/types.ts"

const IDEA = "给社区团购团长用的今日订单看板"

function started(): Session {
  const result = startSession(IDEA)
  if (isError(result)) throw new Error(result.error)
  return result
}

function mustSession(result: Session | { error: string }): Session {
  if (isError(result)) throw new Error(result.error)
  return result
}

describe("breadth-first interview", () => {
  test("a new idea opens six sibling branches and nothing deeper", () => {
    const session = started()
    expect(frontier(session.nodes).map((node) => node.id)).toEqual([
      "audience",
      "problem",
      "outcome",
      "path",
      "boundary",
      "constraint",
    ])
    expect(session.nodes.some((node) => node.depth === 2)).toBe(false)
  })

  test("an answer queues the next layer without opening it", () => {
    const session = mustSession(answerNode(started(), "audience", "社区团购的团长"))
    expect(frontier(session.nodes).map((node) => node.id)).toEqual([
      "problem",
      "outcome",
      "path",
      "boundary",
      "constraint",
    ])
    const child = session.nodes.find((node) => node.parentId === "audience")
    expect(child?.status).toBe("open")
    expect(child?.question).toContain("社区团购的团长")
    expect(isError(answerNode(session, child?.id ?? "", "每天中午"))).toBe(true)
  })

  test("a long answer is quoted, then clipped, inside the queued question", () => {
    const answer = "社区团购的团长需要在中午之前看完所有订单"
    const session = mustSession(answerNode(started(), "audience", answer))
    const child = session.nodes.find((node) => node.id === "audience-when")
    expect(child?.question).toContain(clip(answer))
    expect(child?.question.includes(answer)).toBe(false)
  })

  test("the next layer opens only after this layer is settled", () => {
    let session = started()
    for (const id of ["problem", "outcome", "path", "boundary", "constraint"]) {
      session = mustSession(pruneNode(session, id))
    }
    session = mustSession(answerNode(session, "audience", "团长"))
    expect(frontier(session.nodes).map((node) => node.id)).toEqual(["audience-when"])
  })

  test("pruning a branch also prunes the child that was waiting", () => {
    let session = mustSession(answerNode(started(), "audience", "团长"))
    session = mustSession(pruneNode(session, "audience"))
    expect(session.nodes.find((node) => node.id === "audience")?.status).toBe("pruned")
    expect(session.nodes.find((node) => node.id === "audience-when")?.status).toBe(
      "pruned",
    )
    expect(frontier(session.nodes).some((node) => node.id === "audience-when")).toBe(
      false,
    )
  })

  test("undo puts a pruned branch back on the current layer", () => {
    const session = undo(mustSession(pruneNode(started(), "path")))
    expect(session.nodes.find((node) => node.id === "path")?.status).toBe("open")
    expect(frontier(session.nodes).some((node) => node.id === "path")).toBe(true)
  })

  test("a blank idea or a blank answer is refused", () => {
    expect(isError(startSession("   "))).toBe(true)
    expect(isError(answerNode(started(), "audience", "   "))).toBe(true)
  })
})

describe("prd and storage", () => {
  test("the draft keeps answers, lists prunes, and names open questions", () => {
    let session = mustSession(answerNode(started(), "audience", "社区团购的团长"))
    session = mustSession(pruneNode(session, "path"))
    const markdown = toPrd(session)
    expect(markdown.startsWith(`# ${IDEA}`)).toBe(true)
    expect(markdown).toContain("社区团购的团长")
    expect(markdown).toContain("已剪枝 · 主路径")
    expect(markdown).toContain("## 还没问完")
    expect(markdown).toContain("使用时机")
    expect(markdown.includes("第一版只保留哪一条主路径")).toBe(false)
  })

  test("a session survives a JSON round trip", () => {
    const session = started()
    const again = parseSession(serializeSession(session))
    expect(again?.idea).toBe(IDEA)
    expect(again?.nodes).toHaveLength(session.nodes.length)
    expect(parseSession(null)).toBeNull()
    expect(parseSession("{")).toBeNull()
    expect(parseSession('{"idea":1}')).toBeNull()
  })
})
