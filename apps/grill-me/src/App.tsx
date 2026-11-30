import { useEffect, useState } from "react"
import { SessionScreen } from "@/components/SessionScreen.tsx"
import { StartScreen } from "@/components/StartScreen.tsx"
import { loadSession, saveSession } from "@/grill/storage.ts"
import type { Session } from "@/grill/types.ts"

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadSession())

  useEffect(() => {
    saveSession(session)
  }, [session])

  if (!session) {
    return <StartScreen onStart={setSession} />
  }

  return (
    <SessionScreen
      session={session}
      onSession={setSession}
      onReset={() => setSession(null)}
    />
  )
}
