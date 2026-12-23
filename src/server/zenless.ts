import 'server-only'
import { z } from 'zod'
import agentPortraits from './zzz-agent-portraits.json'

const ENKA_URL = (endpoint: string) => `https://enka.network/${endpoint.replace(/^\/+/, '')}`
const DATA_URL = (filename: string) =>
  `https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/${filename}`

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

const medalSchema = z.looseObject({
  MedalType: z.int(),
  Value: z.int().optional(),
  MedalIcon: z.int().optional()
})

const weaponSchema = z.looseObject({
  Uid: z.int(),
  Id: z.int(),
  Exp: z.int().optional(),
  Level: z.int(),
  BreakLevel: z.int().optional(),
  UpgradeLevel: z.int().optional(),
  IsAvailable: z.boolean().optional(),
  IsLocked: z.boolean().optional()
})

const statSchema = z.looseObject({
  PropertyId: z.int(),
  PropertyValue: z.int(),
  PropertyLevel: z.int().optional()
})

const equipmentSchema = z.looseObject({
  Uid: z.int(),
  Id: z.int(),
  Exp: z.int().optional(),
  Level: z.int().min(0).max(15),
  BreakLevel: z.int().optional(),
  IsLocked: z.boolean().optional(),
  IsAvailable: z.boolean().optional(),
  IsTrash: z.boolean().optional(),
  MainStatList: z.array(statSchema).nullish(),
  MainPropertyList: z.array(statSchema).nullish(),
  RandomPropertyList: z.array(statSchema).nullish()
})

const equippedSchema = z.looseObject({
  Slot: z.int(),
  Equipment: equipmentSchema
})

const skillLevelListSchema = z.union([
  z.array(z.looseObject({ Index: z.int(), Level: z.int() })),
  z.record(z.string().regex(/^\d+$/), z.int())
])

const agentSchema = z.looseObject({
  Id: z.int(),
  Exp: z.int().optional(),
  Level: z.int(),
  PromotionLevel: z.int().optional(),
  TalentLevel: z.int().optional(),
  SkinId: z.int().optional(),
  UpgradeId: z.int().optional(),
  CoreSkillEnhancement: z.int().optional(),
  TalentToggleList: z.array(z.boolean()).nullish(),
  WeaponUid: z.int().optional(),
  WeaponEffectState: z.literal([0, 1, 2]).optional(),
  IsHidden: z.boolean().optional(),
  IsFavorite: z.boolean().optional(),
  IsUpgradeUnlocked: z.boolean().optional(),
  ClaimedRewardList: z.array(z.int()).nullish(),
  ObtainmentTimestamp: z.int().optional(),
  Weapon: weaponSchema.nullish(),
  SkillLevelList: skillLevelListSchema.nullish(),
  EquippedList: z.array(equippedSchema).nullish()
})

const zzzProfileResponseSchema = z.object({
  uid: z.string().optional(),
  region: z.string().optional(),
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
        CallingCardId: z.int().optional(),
        AvatarId: z.int().optional(),
        PlatformType: z.int().optional()
      }),
      Desc: z.string().optional(),
      MedalList: z.array(medalSchema).nullish()
    }),
    ShowcaseDetail: z.object({ AvatarList: z.array(agentSchema).nullish() }).nullish()
  }),
  ttl: z.number()
})

async function getRawData(filename: string): Promise<unknown> {
  const response = await fetch(DATA_URL(filename), { next: { revalidate: 86_400 } })
  if (!response.ok) throw new Error(response.statusText)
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

function getEnkaAvatarAsset(id: number, icon: 'Image' | 'CircleIcon' = 'Image') {
  const path = avatars[id]?.[icon]
  return path ? ENKA_URL(path) : undefined
}

function getEnkaPfpAsset(id?: number) {
  if (id === undefined) return undefined
  const path = pfps[id]?.Icon
  return path ? ENKA_URL(path) : undefined
}

function getEnkaBannerAsset(id?: number) {
  if (id === undefined) return undefined
  const path = banners[id]?.Icon
  return path ? ENKA_URL(path) : undefined
}

function getEnkaWeaponAsset(id: number) {
  const path = weapons[id]?.ImagePath
  return path ? ENKA_URL(path) : undefined
}

function getEnkaDiscAsset(id: number) {
  const item = equipments.Items[id]
  if (!item) return undefined
  const path = equipments.Suits[item.SuitId]?.Icon
  return path ? ENKA_URL(path) : undefined
}

export const ZZZ_PROFILE_ID = '1007938098'

export async function getZZZProfile(uid: string = '1007938098') {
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
  const titleInfo = profile.TitleInfo
  const baseTitle = titles.Titles[titleInfo?.Title ?? 0] ?? titles.Titles[profile.Title ?? 0]
  const titleVariant = titles.TitleVariants?.[titleInfo?.FullTitle ?? 0]

  const getTitleText = (localization: Record<string, string> = {}) => {
    const baseText = baseTitle && localization[baseTitle.TitleText]
    const variantText = titleVariant && localization[titleVariant.TitleText]

    if (!variantText) return baseText

    const formattedText = variantText.replace(/\{(\d+)\}/g, (placeholder, index: string) => {
      const value = titleInfo?.Args?.[Number(index)]
      return typeof value === 'string' || typeof value === 'number' ? String(value) : placeholder
    })

    if (/\{\d+\}/.test(formattedText)) return baseText

    return formattedText || baseText
  }

  const titleEn = getTitleText(locs.en)
  const titlePt = getTitleText(locs.pt)

  return {
    uid: profile.Uid,
    nickname: profile.Nickname,
    signature: social.Desc,
    level: profile.Level,
    title:
      titleEn || titlePt
        ? {
            text: { 'en-US': titleEn || titlePt, 'pt-BR': titlePt || titleEn },
            colorA: baseTitle?.ColorA ? `#${baseTitle.ColorA}` : undefined,
            colorB: baseTitle?.ColorB ? `#${baseTitle.ColorB}` : undefined
          }
        : undefined,
    avatarUrl: getEnkaPfpAsset(profile.ProfileId),
    bannerUrl: getEnkaBannerAsset(profile.CallingCardId),
    medals: social.MedalList,
    agents: (data.PlayerInfo.ShowcaseDetail?.AvatarList ?? []).map((agent) => {
      const nameKey = avatars[agent.Id]?.Name
      const nameEn = nameKey && locs.en?.[nameKey]
      const namePt = nameKey && locs.pt?.[nameKey]
      const fallbackName = nameEn || namePt || String(agent.Id)
      const portrait = portraitsByAgent[agent.Id]

      return {
        ...agent,
        Name: { 'en-US': fallbackName, 'pt-BR': namePt || fallbackName },
        Portrait: portrait,
        ImageUrl: getEnkaAvatarAsset(agent.Id)
      }
    })
  }
}

export type ZZZProfileResult = Awaited<ReturnType<typeof getZZZProfile>>
