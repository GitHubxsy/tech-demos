import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import type { TreeNode } from "@/grill/types.ts"

const quiet =
  "h-auto whitespace-normal text-left font-normal normal-case tracking-normal"

export function QuestionCard({
  node,
  error,
  onAnswer,
  onPrune,
}: {
  node: TreeNode
  error: string | null
  onAnswer: (text: string) => void
  onPrune: () => void
}) {
  const [draft, setDraft] = useState("")

  return (
    <Card id={`q-${node.id}`} size="sm">
      <CardHeader>
        <p className="text-xs text-muted-foreground">{node.title}</p>
        <CardTitle className="text-base font-medium normal-case tracking-normal">
          {node.question}
        </CardTitle>
        <CardDescription>{node.hint}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            onAnswer(draft)
          }}
        >
          <div className="flex flex-wrap gap-2">
            {node.suggestions.map((suggestion) => {
              const selected = draft === suggestion
              return (
                <Button
                  key={suggestion}
                  type="button"
                  size="sm"
                  variant={selected ? "default" : "outline"}
                  className={quiet}
                  aria-pressed={selected}
                  onClick={() => setDraft(suggestion)}
                >
                  {suggestion}
                </Button>
              )
            })}
          </div>
          <div>
            <label htmlFor={`answer-${node.id}`} className="sr-only">
              回答：{node.question}
            </label>
            <Textarea
              id={`answer-${node.id}`}
              value={draft}
              maxLength={160}
              placeholder={node.placeholder}
              aria-invalid={error ? true : undefined}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault()
                  onAnswer(draft)
                }
              }}
            />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <CardFooter className="justify-between gap-3 px-0">
            <Button
              type="button"
              variant="ghost"
              className={quiet}
              onClick={onPrune}
            >
              剪掉这支
            </Button>
            <Button type="submit" className={quiet}>
              记下
            </Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
  )
}
