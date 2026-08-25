import data from '@/../product/sections/voting-app/data.json'
import { BlockedScreen } from './components/BlockedScreen'
import type { Venue } from '@/../product/sections/voting-app/types'

export default function BlockedScreenPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <BlockedScreen venue={data.venue as Venue} />
    </>
  )
}
