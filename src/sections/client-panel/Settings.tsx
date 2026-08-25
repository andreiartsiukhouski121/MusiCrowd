import data from '@/../product/sections/client-panel/data.json'
import { Settings } from './components/Settings'
import type { BillingInfo, Instance, StreamingConnection } from '@/../product/sections/client-panel/types'

export default function SettingsPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <Settings
        instances={data.instances as Instance[]}
        selectedInstanceId={data.selectedInstanceId}
        streamingConnection={data.streamingConnection as StreamingConnection}
        billing={data.billing as BillingInfo}
        onSelectInstance={(id) => console.log('Select instance:', id)}
        onUpdateInstanceDetails={(id, updates) => console.log('Update instance details:', id, updates)}
        onConnectStreaming={(provider) => console.log('Connect streaming:', provider)}
        onDisconnectStreaming={() => console.log('Disconnect streaming')}
        onUpdateConnectedCatalogs={(catalogIds) => console.log('Update connected catalogs:', catalogIds)}
        onChangePlan={(plan) => console.log('Change plan:', plan)}
        onUpdatePaymentMethod={(method) => console.log('Update payment method:', method)}
      />
    </>
  )
}
