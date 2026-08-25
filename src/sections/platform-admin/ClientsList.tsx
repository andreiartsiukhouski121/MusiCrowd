import data from '@/../product/sections/platform-admin/data.json'
import { ClientsList } from './components/ClientsList'
import type { ClientAccount } from '@/../product/sections/platform-admin/types'

export default function ClientsListPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <ClientsList
        clients={data.clients as ClientAccount[]}
        onViewClient={(id) => console.log('View client:', id)}
        onCreateClient={(client) => console.log('Create client:', client)}
        onEditClient={(id, updates) => console.log('Edit client:', id, updates)}
        onSuspendClient={(id) => console.log('Suspend client:', id)}
        onReactivateClient={(id) => console.log('Reactivate client:', id)}
        onDeleteClient={(id) => console.log('Delete client:', id)}
      />
    </>
  )
}
