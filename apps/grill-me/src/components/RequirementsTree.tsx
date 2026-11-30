import { Button } from "@/components/ui/button"
import { childrenOf, nodePhase } from "@/grill/interview.ts"
import type { NodePhase, TreeNode } from "@/grill/types.ts"
import { cn } from "@/lib/utils.ts"

const PHASE_LABEL: Record<NodePhase, string> = {
  root: "起点",
  current: "当前层",
  queued: "下一层",
  answered: "已记下",
  pruned: "已剪枝",
}

export function RequirementsTree({
  nodes,
  onPrune,
}: {
  nodes: TreeNode[]
  onPrune: (id: string) => void
}) {
  return (
    <section className="border border-border p-5">
      <h2 className="text-xs tracking-[0.18em] text-muted-foreground">需求树</h2>
      <ul className="mt-4">
        <TreeBranch nodes={nodes} id="idea" onPrune={onPrune} />
      </ul>
      <ul className="mt-6 space-y-1 text-xs leading-relaxed text-muted-foreground">
        <li>当前层：正在问</li>
        <li>已记下：答案留在树上</li>
        <li>下一层：本层问完才打开</li>
        <li>已剪枝：不进入草案正文</li>
      </ul>
    </section>
  )
}

function TreeBranch({
  nodes,
  id,
  onPrune,
}: {
  nodes: TreeNode[]
  id: string
  onPrune: (id: string) => void
}) {
  const node = nodes.find((item) => item.id === id)
  if (!node) return null
  const phase = nodePhase(nodes, node)
  const children = childrenOf(nodes, id)

  return (
    <li className="mt-3">
      <div
        className={cn(
          "border-l-2 pl-3",
          phase === "current" ? "border-foreground" : "border-border",
          phase === "pruned" && "opacity-60",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {phase === "current" ? (
              <button
                type="button"
                className="text-left text-sm font-medium underline-offset-4 hover:underline"
                onClick={() => {
                  document.getElementById(`q-${node.id}`)?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  })
                }}
              >
                {node.title}
              </button>
            ) : (
              <p
                className={cn(
                  "text-sm font-medium",
                  phase === "pruned" && "text-muted-foreground line-through",
                )}
              >
                {node.title}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{PHASE_LABEL[phase]}</p>
            {node.answer ? (
              <p className="mt-1 text-sm leading-relaxed break-words">{node.answer}</p>
            ) : null}
          </div>
          {node.id !== "idea" && node.status !== "pruned" ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="font-normal normal-case tracking-normal"
              onClick={() => onPrune(node.id)}
            >
              剪掉
            </Button>
          ) : null}
        </div>
        {children.length > 0 ? (
          <ul>
            {children.map((child) => (
              <TreeBranch
                key={child.id}
                nodes={nodes}
                id={child.id}
                onPrune={onPrune}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  )
}
