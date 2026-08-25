import data from '@/../product/sections/client-panel/data.json'
import { PlaybackRules } from './components/PlaybackRules'
import type { Instance, PlaybackRule } from '@/../product/sections/client-panel/types'

export default function PlaybackRulesPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <PlaybackRules
        instances={data.instances as Instance[]}
        selectedInstanceId={data.selectedInstanceId}
        playbackRule={data.playbackRule as PlaybackRule}
        genreOptions={data.genreOptions}
        onSelectInstance={(id) => console.log('Select instance:', id)}
        onUpdateGenres={(genres) => console.log('Update genres:', genres)}
        onUpdateBpmRange={(min, max) => console.log('Update BPM range:', min, max)}
        onUpdateEnergyRange={(min, max) => console.log('Update energy range:', min, max)}
        onUpdateGeofenceRadius={(radius) => console.log('Update geofence radius:', radius)}
        onAddBlacklistEntry={(entry) => console.log('Add blacklist entry:', entry)}
        onRemoveBlacklistEntry={(id) => console.log('Remove blacklist entry:', id)}
      />
    </>
  )
}
