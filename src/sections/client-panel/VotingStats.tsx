import data from '@/../product/sections/client-panel/data.json'
import { VotingStats } from './components/VotingStats'
import type { Instance, VotingStats as VotingStatsType } from '@/../product/sections/client-panel/types'

export default function VotingStatsPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <VotingStats
        instances={data.instances as Instance[]}
        selectedInstanceId={data.selectedInstanceId}
        votingStats={data.votingStats as VotingStatsType}
        onSelectInstance={(id) => console.log('Select instance:', id)}
      />
    </>
  )
}
