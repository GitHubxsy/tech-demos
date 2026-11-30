import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { isError, startSession } from "@/grill/interview.ts"
import { EXAMPLES } from "@/grill/questions.ts"
import type { Session } from "@/grill/types.ts"

const quiet =
  "h-auto whitespace-normal text-left font-normal normal-case tracking-normal"

export function StartScreen({ onStart }: { onStart: (session: Session) => void }) {
  const [idea, setIdea] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit(value: string) {
    const result = startSession(value)
    if (isError(result)) {
      setError(result.error)
      return
    }
    onStart(result)
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-2xl flex-col px-6 py-16">
      <p className="text-xs tracking-[0.22em] text-muted-foreground">GRILL-ME</p>
      <h1 className="mt-3 text-4xl font-medium tracking-normal">烤一烤</h1>
      <p className="mt-4 text-lg leading-relaxed">
        按广度优先，把一句模糊的想法问成一棵需求树。
      </p>
      <ol className="mt-8 space-y-2 text-sm leading-relaxed text-muted-foreground">
        <li>1. 你先写下一句想法。</li>
        <li>2. 每一层的问题一起问完，再进入下一层。</li>
        <li>3. 不需要的分支直接剪掉，最后导出一页需求草案。</li>
      </ol>
      <p className="mt-4 text-sm text-muted-foreground">
        这一版不调用模型，也不需要密钥。
      </p>

      <form
        className="mt-10"
        onSubmit={(event) => {
          event.preventDefault()
          submit(idea)
        }}
      >
        <label htmlFor="idea" className="text-sm font-medium">
          你的想法
        </label>
        <Textarea
          id="idea"
          value={idea}
          maxLength={80}
          placeholder="用一句话写下想做的东西，先不用想功能清单"
          className="mt-2 min-h-24 text-base"
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            setIdea(event.target.value)
            setError(null)
          }}
        />
        {error ? (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">一句，80 字以内。</p>
        )}
        <Button type="submit" className={`mt-6 ${quiet}`}>
          开始烤
        </Button>
      </form>

      <div className="mt-10">
        <p className="text-xs tracking-[0.18em] text-muted-foreground">例子</p>
        <div className="mt-3 flex flex-col items-start gap-2">
          {EXAMPLES.map((example) => (
            <Button
              key={example}
              type="button"
              variant="outline"
              className={quiet}
              onClick={() => {
                setIdea(example)
                setError(null)
              }}
            >
              {example}
            </Button>
          ))}
        </div>
      </div>

      <p className="mt-auto pt-16 text-xs leading-relaxed text-muted-foreground">
        想法来自 Kasong：Grill-Me 是沿着需求树做广度优先对齐，剪掉不要的分支，再导出 PRD。{" "}
        <a
          className="underline underline-offset-4"
          href="https://x.com/kasong2048/status/2100509534880137457"
          target="_blank"
          rel="noreferrer"
        >
          原帖
        </a>
      </p>
    </div>
  )
}
