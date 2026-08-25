/**
 * Types for the Platform Admin section
 */

export type SubscriptionPlan = 'starter' | 'growth' | 'enterprise'

export type PaymentStatus = 'paid' | 'overdue' | 'failed'

export type AccountStatus = 'active' | 'suspended'

export type InstanceStatus = 'online' | 'offline'

export type InvoiceStatus = 'paid' | 'failed'

export type ActivityLeaderType = 'client' | 'instance'

export interface ClientAccount {
  id: string
  name: string
  contactEmail: string
  plan: SubscriptionPlan
  paymentStatus: PaymentStatus
  nextPaymentDate: string
  instanceCount: number
  accountStatus: AccountStatus
  createdAt: string
  /** Free-form admin notes, e.g. context on a payment issue or suspension. */
  notes: string
}

export interface Instance {
  id: string
  name: string
  clientId: string
  clientName: string
  city: string
  status: InstanceStatus
  activeSessions: number
  lastActiveAt: string
}

export interface Invoice {
  id: string
  clientId: string
  amount: number
  date: string
  status: InvoiceStatus
  plan: SubscriptionPlan
}

export interface PlatformMetrics {
  totalClients: number
  totalInstances: number
  activeSessionsNow: number
  votesLast30Days: number
  newClientsThisMonth: number
}

export interface ActivityLeader {
  id: string
  name: string
  type: ActivityLeaderType
  votes30d: number
}

export interface ActivityPoint {
  date: string
  votes: number
}

/**
 * Props for the Clients list view — the Platform Admin home screen.
 */
export interface ClientsListProps {
  clients: ClientAccount[]

  /** User clicks a client row to open its detail page. */
  onViewClient?: (clientId: string) => void
  /** User submits the "new client" form. */
  onCreateClient?: (client: Pick<ClientAccount, 'name' | 'contactEmail' | 'plan'>) => void
  /** User saves edits to a client's name/contact info. */
  onEditClient?: (clientId: string, updates: Partial<Pick<ClientAccount, 'name' | 'contactEmail'>>) => void
  /** User suspends/blocks a client's access. */
  onSuspendClient?: (clientId: string) => void
  /** User restores a suspended client's access. */
  onReactivateClient?: (clientId: string) => void
  /** User permanently deletes a client account. */
  onDeleteClient?: (clientId: string) => void
}
