import data from '@/../product/sections/client-panel/data.json'
import { Dashboard } from './components/Dashboard'
import type { Alert, Instance, Track } from '@/../product/sections/client-panel/types'

export default function DashboardPreview() {
  const selectedInstanceId = data.selectedInstanceId
  const alertsByInstance = data.alertsByInstance as Record<string, Alert[]>

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <Dashboard
        instances={data.instances as Instance[]}
        selectedInstanceId={selectedInstanceId}
        alerts={alertsByInstance[selectedInstanceId] ?? []}
        currentTrack={data.currentTrack as Track}
        onSelectInstance={(id) => console.log('Select instance:', id)}
        onDismissAlert={(id) => console.log('Dismiss alert:', id)}
      />
    </>
  )
}
