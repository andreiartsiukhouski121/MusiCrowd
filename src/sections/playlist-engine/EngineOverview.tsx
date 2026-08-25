import data from '@/../product/sections/playlist-engine/data.json'
import { EngineOverview } from './components/EngineOverview'
import type { EngineInstance } from '@/../product/sections/playlist-engine/types'

export default function EngineOverviewPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <EngineOverview
        instances={data.instances as EngineInstance[]}
        onSelectInstance={(id) => console.log('Select instance:', id)}
      />
    </>
  )
}
