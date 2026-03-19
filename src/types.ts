import { DailyParticipant } from '@daily-co/daily-js'
import { extractVideoTrack } from './utils/trackExtraction'

export interface Participant {
  sessionId: string
  userName: string
  isLocal: boolean
  audio: boolean
  video: boolean
  videoTrack: MediaStreamTrack | null
}

export function toParticipant(p: DailyParticipant): Participant {
  return {
    sessionId: p.session_id,
    userName: p.user_name || 'Guest',
    isLocal: p.local,
    audio: p.audio ?? false,
    video: p.video ?? false,
    videoTrack: extractVideoTrack(p),
  }
}
