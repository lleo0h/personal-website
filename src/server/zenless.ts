import 'server-only'
import { z } from 'zod'
import agentPortraits from './zzz-agent-portraits.json'

export const ZZZ_PROFILE_ID = '1007938098'
const CDN = 'https://enka.network'
const DATA_ENDPOINT = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz'

const portraitsByAgent: Partial<
  Record<number, { width: number; height: number; x: number; y: number; zoom: number }>
> = agentPortraits

const avatarsSchema = z.record(
  z.string(),
  z.object({
    Name: z.string().optional(),
    Image: z.string(),
    CircleIcon: z.string()
  })
)

const titlesSchema = z.object({
  Titles: z.record(
    z.string(),
    z.object({
      TitleText: z.string(),
      ColorA: z.string().optional(),
      ColorB: z.string().optional()
    })
  ),
  TitleVariants: z.record(z.string(), z.object({ TitleText: z.string() })).optional()
})

const namesByKeySchema = z.record(z.string(), z.string())
const localizationsSchema = z.object({
  pt: namesByKeySchema.optional(),
  en: namesByKeySchema.optional()
})

const iconsSchema = z.record(z.string(), z.object({ Icon: z.string() }))
const weaponsSchema = z.record(z.string(), z.object({ ImagePath: z.string() }))
const equipmentsSchema = z.object({
  Items: z.record(z.string(), z.object({ SuitId: z.int() })),
  Suits: iconsSchema
})

async function getRawData(file: string): Promise<unknown> {
  const response = await fetch(`${DATA_ENDPOINT}/${file}`, {
    next: { revalidate: 86_400 }
  })

  if (!response.ok) {
    throw new Error(response.statusText)
  }

  return response.json()
}

const [avatars, pfps, banners, weapons, equipments, titles, locs] = await Promise.all([
  getRawData('avatars.json').then((data) => avatarsSchema.parse(data)),
  getRawData('pfps.json').then((data) => iconsSchema.parse(data)),
  getRawData('namecards.json').then((data) => iconsSchema.parse(data)),
  getRawData('weapons.json').then((data) => weaponsSchema.parse(data)),
  getRawData('equipments.json').then((data) => equipmentsSchema.parse(data)),
  getRawData('titles.json').then((data) => titlesSchema.parse(data)),
  getRawData('locs.json').then((data) => localizationsSchema.parse(data))
])

export function getEnkaAvatarAsset(id: number, icon: 'Image' | 'CircleIcon' = 'Image') {
  const path = avatars[id]?.[icon]
  return path ? `${CDN}${path}` : undefined
}

export function getEnkaPfpAsset(id?: number) {
  if (id === undefined) return undefined
  const path = pfps[id]?.Icon
  return path ? `${CDN}${path}` : undefined
}

export function getEnkaBannerAsset(id?: number) {
  if (id === undefined) return undefined
  const path = banners[id]?.Icon
  return path ? `${CDN}${path}` : undefined
}

export function getEnkaWeaponAsset(id: number) {
  const path = weapons[id]?.ImagePath
  return path ? `${CDN}${path}` : undefined
}

export function getEnkaDiscAsset(id: number) {
  const item = equipments.Items[id]
  if (!item) return undefined
  const path = equipments.Suits[item.SuitId]?.Icon
  return path ? `${CDN}${path}` : undefined
}

const medalSchema = z.looseObject({
  MedalType: z.int(),
  Value: z.int().optional(),
  MedalIcon: z.int().optional()
})

const agentSchema = z.looseObject({
  Id: z.int(),
  Level: z.int()
})

const zzzProfileResponseSchema = z.object({
  PlayerInfo: z.object({
    SocialDetail: z.object({
      ProfileDetail: z.object({
        Uid: z.int(),
        Nickname: z.string(),
        Level: z.int(),
        ProfileId: z.int().optional(),
        Title: z.int().optional(),
        TitleInfo: z
          .object({
            Title: z.int().optional(),
            FullTitle: z.int().optional(),
            Args: z.array(z.unknown()).nullish()
          })
          .nullish(),
        CallingCardId: z.int().optional()
      }),
      Desc: z.string().optional(),
      MedalList: z.array(medalSchema).nullish()
    }),
    ShowcaseDetail: z.object({ AvatarList: z.array(agentSchema).nullish() }).nullish()
  }),
  ttl: z.number()
})

export type ZZZProfileResult = Awaited<ReturnType<typeof getZZZProfile>>

export async function getZZZProfile(uid: string) {
  const response = await fetch(`https://enka.network/api/zzz/uid/${uid}`, {
    headers: { 'User-Agent': 'personal-website/1.0' },
    next: { revalidate: 60 }
  })

  if (!response.ok) {
    throw new Error(response.statusText)
  }

  const result = zzzProfileResponseSchema.safeParse(await response.json())

  if (!result.success) {
    throw new Error('Unexpected ZZZ profile response from Enka.Network', { cause: result.error })
  }

  const data = result.data
  const social = data.PlayerInfo.SocialDetail
  const profile = social.ProfileDetail
  const title = titles.Titles[profile.TitleInfo?.Title ?? 0] ?? titles.Titles[profile.Title ?? 0]
  const variant = titles.TitleVariants?.[profile.TitleInfo?.FullTitle ?? 0]
  const variantText = variant && locs.en?.[variant.TitleText]
  const formattedVariant = variantText?.replace(/\{(\d+)\}/g, (placeholder, index: string) => {
    const value = profile.TitleInfo?.Args?.[Number(index)]
    return typeof value === 'string' || typeof value === 'number' ? String(value) : placeholder
  })
  const titleText =
    formattedVariant && !/\{\d+\}/.test(formattedVariant)
      ? formattedVariant
      : title && locs.en?.[title.TitleText]

  return {
    ttl: data.ttl,
    uid: profile.Uid,
    nickname: profile.Nickname,
    signature: social.Desc,
    level: profile.Level,
    title: titleText
      ? {
          text: titleText,
          colorA: title?.ColorA ? `#${title.ColorA}` : undefined,
          colorB: title?.ColorB ? `#${title.ColorB}` : undefined
        }
      : undefined,
    avatarUrl: getEnkaPfpAsset(profile.ProfileId),
    bannerUrl: getEnkaBannerAsset(profile.CallingCardId),
    medals: social.MedalList,
    agents: (data.PlayerInfo.ShowcaseDetail?.AvatarList ?? []).map((agent) => {
      const nameKey = avatars[agent.Id]?.Name
      const portrait = portraitsByAgent[agent.Id]
      return {
        ...agent,
        Name: (nameKey && locs.en?.[nameKey]) || String(agent.Id),
        Portrait: portrait,
        ImageUrl: getEnkaAvatarAsset(agent.Id)
      }
    })
  }
}
