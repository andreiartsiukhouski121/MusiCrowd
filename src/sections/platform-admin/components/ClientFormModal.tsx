import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { SubscriptionPlan } from '@/../product/sections/platform-admin/types'

interface ClientFormValues {
  name: string
  contactEmail: string
  plan: SubscriptionPlan
}

interface ClientFormModalProps {
  mode: 'create' | 'edit'
  initialValues?: ClientFormValues
  onSubmit: (values: ClientFormValues) => void
  onCancel: () => void
}

const PLAN_OPTIONS: { value: SubscriptionPlan; label: string }[] = [
  { value: 'starter', label: 'Starter' },
  { value: 'growth', label: 'Growth' },
  { value: 'enterprise', label: 'Enterprise' },
]

export function ClientFormModal({ mode, initialValues, onSubmit, onCancel }: ClientFormModalProps) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [contactEmail, setContactEmail] = useState(initialValues?.contactEmail ?? '')
  const [plan, setPlan] = useState<SubscriptionPlan>(initialValues?.plan ?? 'starter')

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onCancel])

  const isValid = name.trim().length > 0 && contactEmail.trim().length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    onSubmit({ name: name.trim(), contactEmail: contactEmail.trim(), plan })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-md p-1 text-zinc-400 hover:bg-stone-100 hover:text-zinc-600 dark:hover:bg-stone-800 dark:hover:text-zinc-300"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <h2
          className="mb-5 text-lg font-bold text-zinc-900 dark:text-zinc-50"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          {mode === 'create' ? 'New client' : 'Edit client'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4" style={{ fontFamily: 'Inter, sans-serif' }}>
          <div>
            <label htmlFor="client-name" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Client name
            </label>
            <input
              id="client-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pulse Fitness Group"
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-stone-400 focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label htmlFor="client-email" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Contact email
            </label>
            <input
              id="client-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="owner@example.com"
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-stone-400 focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
            />
          </div>

          {mode === 'create' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Plan</label>
              <div className="grid grid-cols-3 gap-2">
                {PLAN_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPlan(option.value)}
                    aria-pressed={plan === option.value}
                    className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                      plan === option.value
                        ? 'border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950/40 dark:text-red-400'
                        : 'border-stone-300 text-zinc-600 hover:bg-stone-50 dark:border-stone-700 dark:text-zinc-400 dark:hover:bg-stone-800'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-stone-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid}
              className="rounded-md bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-red-600 dark:hover:bg-red-500"
            >
              {mode === 'create' ? 'Create client' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
