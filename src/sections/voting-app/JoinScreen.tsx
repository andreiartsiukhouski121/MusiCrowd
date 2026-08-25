import data from '@/../product/sections/voting-app/data.json'
import { JoinScreen } from './components/JoinScreen'
import type { Venue } from '@/../product/sections/voting-app/types'

export default function JoinScreenPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <JoinScreen venue={data.venue as Venue} />
    </>
  )
}
