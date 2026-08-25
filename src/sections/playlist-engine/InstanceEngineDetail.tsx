import data from '@/../product/sections/playlist-engine/data.json'
import { InstanceEngineDetail } from './components/InstanceEngineDetail'
import type { EngineInstance, QueuedTrack } from '@/../product/sections/playlist-engine/types'

const instance = data.instances.find((i) => i.id === 'inst-anchor-main') as EngineInstance
const queue = data.queuesByInstance['inst-anchor-main'] as QueuedTrack[]

export default function InstanceEngineDetailPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <InstanceEngineDetail
        instance={instance}
        queue={queue}
        onBack={() => console.log('Back to overview')}
      />
    </>
  )
}
