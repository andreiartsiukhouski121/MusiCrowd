import data from '@/../product/sections/client-panel/data.json'
import { NowPlaying } from './components/NowPlaying'
import type { Instance, QueueTrack, Track } from '@/../product/sections/client-panel/types'

export default function NowPlayingPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <NowPlaying
        instances={data.instances as Instance[]}
        selectedInstanceId={data.selectedInstanceId}
        currentTrack={data.currentTrack as Track}
        queue={data.queue as QueueTrack[]}
        onSelectInstance={(id) => console.log('Select instance:', id)}
      />
    </>
  )
}
