import { useEffect, useRef, ReactNode } from 'react'
import { Participant } from '../types'
import { getInitials } from '../utils/initials'

export interface VideoTileProps {
  participant: Participant
  isSpeaking?: boolean
  className?: string
  renderFallback?: (initials: string, participant: Participant) => ReactNode
}

/**
 * Minimal video tile component. Renders a <video> element for the participant's
 * video track, or a fallback (initials by default) when camera is off.
 *
 * Uses CSS class names for styling (no CSS bundled):
 * - dvk-video-tile: outer container
 * - dvk-video-tile--speaking: added when isSpeaking is true
 * - dvk-video-tile--local: added for local participant
 * - dvk-video-tile__video: the video element
 * - dvk-video-tile__fallback: camera-off fallback container
 * - dvk-video-tile__initials: initials text
 * - dvk-video-tile__label: name label at bottom
 * - dvk-video-tile__muted: muted badge
 */
export function VideoTile({
  participant,
  isSpeaking = false,
  className = '',
  renderFallback,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    if (participant.videoTrack && participant.video) {
      const existing = el.srcObject as MediaStream | null
      if (!existing || existing.getVideoTracks()[0]?.id !== participant.videoTrack.id) {
        el.srcObject = new MediaStream([participant.videoTrack])
        el.play().catch(() => {})
      }
    } else {
      el.srcObject = null
    }
  }, [participant.videoTrack, participant.video])

  const initials = getInitials(participant.userName)

  const classes = [
    'dvk-video-tile',
    isSpeaking && 'dvk-video-tile--speaking',
    participant.isLocal && 'dvk-video-tile--local',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {participant.video && participant.videoTrack ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={participant.isLocal}
          className="dvk-video-tile__video"
          style={participant.isLocal ? { transform: 'scaleX(-1)' } : undefined}
        />
      ) : renderFallback ? (
        renderFallback(initials, participant)
      ) : (
        <div className="dvk-video-tile__fallback">
          <span className="dvk-video-tile__initials">{initials}</span>
        </div>
      )}

      <div className="dvk-video-tile__label">
        <span>
          {participant.userName}
          {participant.isLocal && ' (you)'}
        </span>
        {!participant.audio && (
          <span className="dvk-video-tile__muted">muted</span>
        )}
      </div>
    </div>
  )
}
