import { defaultLocale, isLocale } from '@/i18n/locales'
import { type ZZZProfileResult } from '@/server/zenless'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

const portraitSize = { width: 200, height: 300 }

export function ZZZProfile({ data }: { data?: ZZZProfileResult }) {
  const t = useTranslations()
  const currentLocale = useLocale()
  const locale = isLocale(currentLocale) ? currentLocale : defaultLocale
  const title = data?.title
  const titleText = title?.text[locale]
  const titleColorA = title?.colorA ?? title?.colorB ?? '#e5e5e5'
  const titleColorB = title?.colorB ?? titleColorA

  return (
    <div className='w-full' aria-hidden={!data}>
      <span className='text-neutral-400'>
        UID: <span className='text-neutral-100'>{data?.uid}</span>
      </span>
      <div className='flex relative isolate aspect-4/1 min-h-fit w-full items-start self-start overflow-hidden hover:shadow-[0px_0px_15px_5px_rgba(255,255,255,0.18)] bg-white/5 px-4 py-2 transition-all duration-300 ring-1 ring-white/15 sm:aspect-28/5 sm:px-6'>
        {data?.bannerUrl && (
          <Image
            src={data.bannerUrl}
            alt={t('ZZZProfile.banner.alt')}
            width={1920}
            height={188}
            draggable={false}
            loading='eager'
            decoding='sync'
            fetchPriority='high'
            className='absolute inset-0 -z-20 size-full [--banner-position:44%_center] sm:[--banner-position:37%_center]'
            style={{ objectFit: 'cover', objectPosition: 'var(--banner-position)' }}
          />
        )}
        <div className='absolute inset-0 -z-10 bg-linear-to-r from-black/90 via-black/30 to-transparent' />
        <div className='flex min-w-0 flex-1 flex-col gap-1 self-stretch'>
          <div className='flex max-w-full items-start gap-2.5 sm:gap-3.5'>
            {data?.avatarUrl && (
              <div className='relative shrink-0'>
                <div className='relative size-12 overflow-hidden rounded-full border-4 border-black sm:size-20 md:size-24'>
                  <Image
                    src={data.avatarUrl}
                    alt={t('ZZZProfile.avatar.alt')}
                    width={96}
                    height={96}
                    loading='eager'
                    decoding='sync'
                    className='size-full object-cover'
                  />
                </div>
                <span className='absolute -top-0.5 -left-0.5 z-10 grid h-5 min-w-5 place-items-center rounded-full bg-zinc-950 px-1 text-[10px] leading-none font-bold text-white sm:h-6 sm:min-w-6 sm:text-xs md:h-7 md:min-w-7 md:text-sm'>
                  <span className='sr-only'>Lv </span>
                  {data.level}
                </span>
              </div>
            )}
            <div className='flex min-w-0 flex-col items-start gap-0.5'>
              <span className='mt-1 max-w-full truncate px-0.5 text-lg font-black bg-linear-to-b from-[#ffffff] via-[#e5e5e5] to-[#a3a3a3] bg-clip-text text-transparent filter-[drop-shadow(1px_0_0_#0a0a0a)_drop-shadow(-1px_0_0_#0a0a0a)_drop-shadow(0_1px_0_#0a0a0a)_drop-shadow(0_-1px_0_#0a0a0a)] sm:mt-3 sm:text-2xl md:mt-4'>
                {data?.nickname}
              </span>
              {titleText && (
                <span
                  className='max-w-full rounded-full bg-zinc-900 px-2.5 py-0.5 text-center text-sm/4 font-black wrap-anywhere text-transparent sm:px-3 sm:text-base/5 forced-colors:text-[CanvasText] [background-clip:text,padding-box]'
                  style={{
                    backgroundImage: `linear-gradient(${titleColorA}, ${titleColorB}), none`
                  }}
                >
                  {titleText}
                </span>
              )}
            </div>
          </div>
          <span className='mt-auto max-w-full text-sm/4 font-black wrap-anywhere text-[#c3c3c3] [-webkit-text-stroke:3px_#0a0a0a] [paint-order:stroke_fill] sm:text-base/5'>
            {data?.signature}
          </span>
        </div>
      </div>
      <ul className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
        {Array.from({ length: 6 }, (_, index) => {
          const agent = data?.agents[index]
          const portrait = agent?.Portrait
          const position = portrait ? `${portrait.x}% ${portrait.y}%` : undefined
          const { width, height } = portrait ?? portraitSize
          const scale = portrait
            ? portrait.zoom * Math.max(portraitSize.width / width, portraitSize.height / height)
            : 1
          return (
            <li
              key={index}
              aria-hidden={!agent}
              className={`relative flex aspect-4/6 min-w-0 flex-col bg-neutral-900 border border-neutral-800 ${
                agent
                  ? 'cursor-pointer transition duration-300 hover:scale-105 hover:bg-neutral-800'
                  : 'pointer-events-none'
              }`}
            >
              {agent?.ImageUrl && (
                <div className='relative mb-px flex-1 overflow-hidden'>
                  <Image
                    src={agent.ImageUrl}
                    alt={t('ZZZProfile.agents.alt', { name: agent.Name[locale] })}
                    width={Math.round(width * scale)}
                    height={Math.round(height * scale)}
                    draggable={false}
                    className='absolute inset-0 size-full'
                    loading='eager'
                    decoding='sync'
                    style={{
                      objectFit: 'cover',
                      objectPosition: position,
                      transformOrigin: position,
                      transform: portrait ? `scale(${portrait.zoom})` : undefined
                    }}
                  />
                </div>
              )}
              {agent && (
                <span className='absolute inset-x-0 bottom-0 bg-linear-to-t from-neutral-950 to-transparent px-2 pt-5 pb-2 text-center text-xs/4 font-semibold wrap-anywhere text-neutral-100 sm:text-sm/5'>
                  {agent.Name[locale]}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
