import { connection } from 'next/server'
import { headers } from 'next/headers'
import { PageView } from '@/components/page-view'
import { trackView } from '@/server/views'
import { readMessages } from '@/server/db'
import { generateCards } from '@/components/falling-cards'
import { getZZZProfile, ZZZ_PROFILE_ID } from '@/server/zenless'

export default async function Page() {
  await connection()
  const date = new Date()
  const cards = generateCards()
  const [{ count }, message, zzz_profile] = await Promise.all([
    headers().then(trackView),
    readMessages({
      limit: 10,
      status: 'approved',
      referenceStatus: 'approved'
    }),
    getZZZProfile(ZZZ_PROFILE_ID)
  ])

  return (
    <PageView // server data
      count={count}
      cards={cards}
      date={date}
      message={message}
      zzz_profile={zzz_profile}
    />
  )
}
