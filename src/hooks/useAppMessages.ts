import { useCallback, useEffect, useRef } from 'react'
import { DailyCall } from '@daily-co/daily-js'

/**
 * Generic typed hook for sending/receiving Daily app messages.
 * Filter by messageType so multiple hooks can coexist on different channels.
 *
 * Usage:
 *   const { send } = useAppMessages<CreatureMsg>(callObject, 'creature', (msg) => {
 *     addCreature(msg.creature)
 *   })
 *   send({ type: 'creature', creature: newCreature })
 */
export function useAppMessages<T extends { type: string }>(
  callObject: DailyCall | null,
  messageType: string,
  onMessage: (data: T, fromSessionId: string) => void,
): { send: (data: T) => void } {
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    if (!callObject) return

    const handler = (event: any) => {
      if (event?.data?.type === messageType) {
        onMessageRef.current(event.data, event.fromId)
      }
    }

    callObject.on('app-message', handler)
    return () => {
      callObject.off('app-message', handler)
    }
  }, [callObject, messageType])

  const send = useCallback(
    (data: T) => {
      if (!callObject) return
      callObject.sendAppMessage(data, '*')
    },
    [callObject],
  )

  return { send }
}
