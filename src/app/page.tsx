import { connection } from 'next/server'
import { headers } from 'next/headers'
import { PageView } from '@/components/page-view'
import { trackView } from '@/server/views'
import { generateCards } from '@/components/falling-cards'
import { getZZZProfile, ZZZ_PROFILE_ID } from '@/server/zenless'

export default async function Page() {
  await connection()
  const cards = generateCards()
  const [{ count }, zzz_profile] = await Promise.all([
    headers().then(trackView),
    getZZZProfile(ZZZ_PROFILE_ID).catch(() => undefined)
  ])

  return (
    <PageView // server data
      count={count}
      cards={cards}
      zzz_profile={zzz_profile}
    />
  )
}
