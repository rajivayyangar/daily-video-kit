import { useEffect, useRef, useState, useCallback } from 'react'
import DailyIframe, { DailyCall } from '@daily-co/daily-js'
import { Participant, toParticipant } from '../types'

export interface UseDailyCallOptions {
  roomUrl: string | null
  userName: string
  onJoined?: () => void
  onParticipantJoined?: (participant: Participant) => void
  onParticipantLeft?: (sessionId: string) => void
  onError?: (error: unknown) => void
}

export function useDailyCall({
  roomUrl,
  userName,
  onJoined,
  onParticipantJoined,
  onParticipantLeft,
  onError,
}: UseDailyCallOptions) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [isJoined, setIsJoined] = useState(false)
  const [localIsMuted, setLocalIsMuted] = useState(false)
  const [localCameraOff, setLocalCameraOff] = useState(false)
  const callRef = useRef<DailyCall | null>(null)
  const destroyedRef = useRef(false)
  const callbacksRef = useRef({ onJoined, onParticipantJoined, onParticipantLeft, onError })
  callbacksRef.current = { onJoined, onParticipantJoined, onParticipantLeft, onError }

  const refreshParticipants = useCallback(() => {
    const co = callRef.current
    if (!co || destroyedRef.current) return
    try {
      const all = co.participants()
      const list: Participant[] = []
      if (all.local) list.push(toParticipant(all.local))
      for (const [id, p] of Object.entries(all)) {
        if (id !== 'local') list.push(toParticipant(p))
      }
      setParticipants(list)
    } catch {
      // call object may be destroyed
    }
  }, [])

  const syncLocalState = useCallback(() => {
    const co = callRef.current
    if (!co || destroyedRef.current) return
    try {
      const local = co.participants().local
      if (!local) return
      setLocalIsMuted(!local.audio)
      setLocalCameraOff(!local.video)
      refreshParticipants()
    } catch {
      // call object may be destroyed
    }
  }, [refreshParticipants])

  useEffect(() => {
    if (!roomUrl || !userName) return
    if (callRef.current) return

    destroyedRef.current = false
    const co = DailyIframe.createCallObject()
    callRef.current = co

    co.on('joined-meeting', () => {
      setIsJoined(true)
      syncLocalState()
      callbacksRef.current.onJoined?.()
    })
    co.on('left-meeting', () => {
      setIsJoined(false)
      setParticipants([])
    })
    co.on('error', (e) => {
      callbacksRef.current.onError?.(e)
    })
    co.on('participant-updated', syncLocalState)
    co.on('participant-joined', (e) => {
      refreshParticipants()
      if (e?.participant) {
        callbacksRef.current.onParticipantJoined?.(toParticipant(e.participant))
      }
    })
    co.on('participant-left', (e) => {
      refreshParticipants()
      if (e?.participant) {
        callbacksRef.current.onParticipantLeft?.(e.participant.session_id)
      }
    })

    co.join({ url: roomUrl, userName })

    return () => {
      destroyedRef.current = true
      co.leave().catch(() => {})
      co.destroy()
      callRef.current = null
    }
  }, [roomUrl, userName, syncLocalState, refreshParticipants])

  const toggleMute = useCallback(() => {
    callRef.current?.setLocalAudio(localIsMuted)
  }, [localIsMuted])

  const toggleCamera = useCallback(() => {
    callRef.current?.setLocalVideo(localCameraOff)
  }, [localCameraOff])

  const enumerateDevices = useCallback(async () => {
    return callRef.current?.enumerateDevices() ?? { devices: [] }
  }, [])

  const setAudioDevice = useCallback(async (deviceId: string) => {
    await callRef.current?.setInputDevicesAsync({ audioSource: deviceId as any })
  }, [])

  const setVideoDevice = useCallback(async (deviceId: string) => {
    await callRef.current?.setInputDevicesAsync({ videoSource: deviceId as any })
  }, [])

  return {
    participants,
    isJoined,
    localIsMuted,
    localCameraOff,
    toggleMute,
    toggleCamera,
    enumerateDevices,
    setAudioDevice,
    setVideoDevice,
    callObject: callRef.current,
  }
}
