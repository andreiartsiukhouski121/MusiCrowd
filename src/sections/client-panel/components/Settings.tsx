import { InstanceSwitcher } from './InstanceSwitcher'
import { InstanceDetailsCard } from './InstanceDetailsCard'
import { ShareableLinkCard } from './ShareableLinkCard'
import { StreamingIntegrationCard } from './StreamingIntegrationCard'
import { BillingPlanCard } from './BillingPlanCard'
import { PaymentMethodCard } from './PaymentMethodCard'
import { InvoiceHistoryCard } from './InvoiceHistoryCard'
import type { SettingsProps } from '@/../product/sections/client-panel/types'

export function Settings({
  instances,
  selectedInstanceId,
  streamingConnection,
  billing,
  onSelectInstance,
  onUpdateInstanceDetails,
  onConnectStreaming,
  onDisconnectStreaming,
  onUpdateConnectedCatalogs,
  onChangePlan,
  onUpdatePaymentMethod,
}: SettingsProps) {
  const selectedInstance = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]

  if (!selectedInstance) return null

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Settings
          </h1>
          <div className="mt-2 h-0.5 w-10 bg-red-600" />
        </div>

        {instances.length > 1 && (
          <InstanceSwitcher
            instances={instances}
            selectedInstanceId={selectedInstance.id}
            onSelectInstance={onSelectInstance}
          />
        )}
      </div>

      <div className="space-y-6">
        <InstanceDetailsCard instance={selectedInstance} onUpdateInstanceDetails={onUpdateInstanceDetails} />

        <ShareableLinkCard instance={selectedInstance} />

        <StreamingIntegrationCard
          connection={streamingConnection}
          onConnectStreaming={onConnectStreaming}
          onDisconnectStreaming={onDisconnectStreaming}
          onUpdateConnectedCatalogs={onUpdateConnectedCatalogs}
        />

        <BillingPlanCard
          plan={billing.plan}
          paymentStatus={billing.paymentStatus}
          nextPaymentDate={billing.nextPaymentDate}
          onChangePlan={onChangePlan}
        />

        <PaymentMethodCard paymentMethod={billing.paymentMethod} onUpdatePaymentMethod={onUpdatePaymentMethod} />

        <InvoiceHistoryCard invoices={billing.invoices} />
      </div>
    </div>
  )
}
