import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  answerNode,
  canUndo,
  counts,
  frontier,
  isError,
  layerProgress,
  MAX_QUESTION_DEPTH,
  pruneNode,
  undo,
} from "@/grill/interview.ts"
import { toPrd } from "@/grill/prd.ts"
import type { Session } from "@/grill/types.ts"
import { PrdDialog } from "./PrdDialog.tsx"
import { QuestionCard } from "./QuestionCard.tsx"
import { RequirementsTree } from "./RequirementsTree.tsx"

const quiet = "font-normal normal-case tracking-normal"

export function SessionScreen({
  session,
  onSession,
  onReset,
}: {
  session: Session
  onSession: (session: Session) => void
  onReset: () => void
}) {
  const [fieldError, setFieldError] = useState<{ id: string; message: string } | null>(
    null,
  )
  const [prdOpen, setPrdOpen] = useState(false)
  const [resetArmed, setResetArmed] = useState(false)

  const front = frontier(session.nodes)
  const progress = layerProgress(session.nodes)
  const tally = counts(session.nodes)
  const queued = tally.open - front.length

  function apply(result: Session | { error: string }, id?: string) {
    if (isError(result)) {
      if (id) setFieldError({ id, message: result.error })
      return
    }
    setFieldError(null)
    setResetArmed(false)
    onSession(result)
  }

  return (
    <div className="min-h-svh">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-xs tracking-[0.22em] text-muted-foreground">GRILL-ME</p>
            <h1 className="text-xl font-medium tracking-normal">烤一烤</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              className={quiet}
              disabled={!canUndo(session)}
              onClick={() => {
                setFieldError(null)
                setResetArmed(false)
                onSession(undo(session))
              }}
            >
              撤销
            </Button>
            <Button
              type="button"
              variant="outline"
              className={quiet}
              onClick={() => setPrdOpen(true)}
            >
              导出 PRD
            </Button>
            <Button
              type="button"
              variant={resetArmed ? "destructive" : "ghost"}
              className={quiet}
              onClick={() => {
                if (!resetArmed) {
                  setResetArmed(true)
                  return
                }
                onReset()
              }}
            >
              {resetArmed ? "确认重来" : "重来"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0">
          <p className="text-xs text-muted-foreground">想法</p>
          <p className="mt-1 text-lg leading-relaxed break-words">{session.idea}</p>
          <DepthRail depth={progress?.depth ?? null} />
          <Separator className="my-6" />

          {progress ? (
            <div className="mb-6">
              <h2 className="text-base font-medium">第 {progress.depth} 层</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                这一层 {progress.done}/{progress.total} 已处理。
                {queued > 0
                  ? ` 下一层已经排了 ${queued} 支，本层问完才打开。`
                  : progress.depth < MAX_QUESTION_DEPTH
                    ? " 答完或剪掉每一支，下一层才会打开。"
                    : " 这是最后一层，处理完就可以导出草案。"}
              </p>
            </div>
          ) : (
            <div className="mb-6 border border-border p-5">
              <h2 className="text-base font-medium">这棵树问完了</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                可以导出需求草案。右边仍能剪掉不满意的分支，剪完再导出。
              </p>
              <Button
                type="button"
                className={`mt-4 ${quiet}`}
                onClick={() => setPrdOpen(true)}
              >
                导出 PRD
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-4">
            {front.map((node) => (
              <QuestionCard
                key={node.id}
                node={node}
                error={fieldError?.id === node.id ? fieldError.message : null}
                onAnswer={(text) => apply(answerNode(session, node.id, text), node.id)}
                onPrune={() => apply(pruneNode(session, node.id), node.id)}
              />
            ))}
          </div>
        </section>

        <aside className="lg:sticky lg:top-6 lg:max-h-[calc(100svh-3rem)] lg:self-start lg:overflow-auto">
          <RequirementsTree
            nodes={session.nodes}
            onPrune={(id) => apply(pruneNode(session, id), id)}
          />
        </aside>
      </main>

      <PrdDialog
        open={prdOpen}
        markdown={toPrd(session)}
        onOpenChange={setPrdOpen}
      />
    </div>
  )
}

function DepthRail({ depth }: { depth: number | null }) {
  const steps = [
    { id: 0, label: "想法" },
    { id: 1, label: "第 1 层" },
    { id: 2, label: "第 2 层" },
  ]

  return (
    <ol className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {steps.map((step) => {
        const state =
          step.id === 0
            ? "done"
            : depth === null
              ? "done"
              : step.id < depth
                ? "done"
                : step.id === depth
                  ? "now"
                  : "wait"
        return (
          <li key={step.id} className="flex items-center gap-2">
            <span
              className={
                state === "wait"
                  ? "size-2 border border-border"
                  : "size-2 bg-foreground"
              }
              aria-hidden="true"
            />
            <span className={state === "now" ? "font-medium" : "text-muted-foreground"}>
              {step.label}
              {state === "now" ? " · 进行中" : state === "done" ? " · 已过" : " · 未打开"}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
