import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

const quiet = "font-normal normal-case tracking-normal"

export function PrdDialog({
  open,
  markdown,
  onOpenChange,
}: {
  open: boolean
  markdown: string
  onOpenChange: (open: boolean) => void
}) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown)
    } catch {
      const area = document.createElement("textarea")
      area.value = markdown
      area.setAttribute("readonly", "")
      area.style.position = "fixed"
      area.style.left = "-9999px"
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand("copy")
      area.remove()
      if (!ok) {
        setCopied(false)
        setCopyError("复制失败，请在草案里手动选择。")
        return
      }
    }
    setCopied(true)
    setCopyError(null)
    window.setTimeout(() => setCopied(false), 2000)
  }

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "烤一烤-prd.md"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setCopied(false)
          setCopyError(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="normal-case tracking-normal">产品需求草案</DialogTitle>
          <DialogDescription>
            按当前这棵树生成。剪掉的分支算明确不做，没问完的会单独列出。
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[min(52vh,28rem)] border border-border">
          <pre className="p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap">
            {markdown}
          </pre>
        </ScrollArea>
        {copyError ? (
          <p role="alert" className="text-sm text-destructive">
            {copyError}
          </p>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" className={quiet} onClick={() => void copy()}>
            {copied ? "已复制" : "复制"}
          </Button>
          <Button type="button" className={quiet} onClick={download}>
            下载 Markdown
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
