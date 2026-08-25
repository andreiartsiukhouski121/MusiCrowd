import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { VotingFlow } from './VotingFlow'

export default async function VotePage(props: PageProps<'/vote/[slug]'>) {
  const { slug } = await props.params

  const instance = await db.instance.findUnique({
    where: { shareableSlug: slug },
  })

  if (!instance) notFound()

  return (
    <VotingFlow
      instanceId={instance.id}
      lat={instance.lat}
      lng={instance.lng}
      geofenceRadiusMeters={instance.geofenceRadiusMeters}
      venue={{
        id: instance.id,
        name: instance.name,
        city: instance.city,
      }}
    />
  )
}
