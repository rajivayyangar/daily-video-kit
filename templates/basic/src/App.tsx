import { useState } from 'react'
import {
  useDailyCall,
  useRemoteAudio,
  useAudioLevels,
  VideoTile,
} from 'daily-video-kit'

const ROOM_URL = import.meta.env.VITE_DAILY_ROOM_URL as string | undefined

function CallScreen({ roomUrl, userName, onLeave }: {
  roomUrl: string
  userName: string
  onLeave: () => void
}) {
  const {
    participants,
    isJoined,
    localIsMuted,
    localCameraOff,
    toggleMute,
    toggleCamera,
    callObject,
  } = useDailyCall({ roomUrl, userName })

  useRemoteAudio(callObject)
  const speaking = useAudioLevels(callObject)

  if (!isJoined) return <div>Joining...</div>

  const local = participants.find((p) => p.isLocal)
  const remote = participants.find((p) => !p.isLocal)

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        {remote ? (
          <VideoTile participant={remote} isSpeaking={speaking[remote.sessionId]} />
        ) : (
          <div>Waiting for other participant...</div>
        )}
        {local && (
          <div style={{ position: 'absolute', bottom: 16, right: 16, width: 120, height: 160 }}>
            <VideoTile participant={local} isSpeaking={speaking[local.sessionId]} />
          </div>
        )}
      </div>
      <div style={{ padding: 16, display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={toggleMute}>{localIsMuted ? 'Unmute' : 'Mute'}</button>
        <button onClick={toggleCamera}>{localCameraOff ? 'Camera On' : 'Camera Off'}</button>
        <button onClick={onLeave}>Leave</button>
      </div>
    </div>
  )
}

export default function App() {
  const [state, setState] = useState<{ roomUrl: string; userName: string } | null>(null)

  if (!state) {
    return (
      <div>
        <h1>Video Chat</h1>
        <button onClick={() => setState({ roomUrl: ROOM_URL || '', userName: 'User' })}>
          Join
        </button>
      </div>
    )
  }

  return <CallScreen {...state} onLeave={() => setState(null)} />
}
