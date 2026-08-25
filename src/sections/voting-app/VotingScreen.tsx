import data from '@/../product/sections/voting-app/data.json'
import { VotingScreen } from './components/VotingScreen'
import type { Track, Venue, VoteChoice, VoteTally } from '@/../product/sections/voting-app/types'

export default function VotingScreenPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <VotingScreen
        venue={data.venue as Venue}
        track={data.currentTrack as Track}
        voteTally={data.voteTally as VoteTally}
        myVote={data.myVote as VoteChoice | null}
        onVote={(choice) => console.log('Vote:', choice)}
      />
    </>
  )
}
