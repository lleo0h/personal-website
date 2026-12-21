import { createElement } from 'react'
import { useTranslations } from 'next-intl'

export function Calendar() {
  const t = useTranslations('Calendar')
  const weekDays = t.raw('weekDays') as string[]

  return (
    <div className='relative w-90 max-w-full min-w-0 uppercase'>
      <div className='relative z-10 grid grid-cols-7 gap-2'>
        {weekDays.map((day) => (
          <div key={day} className='text-center text-sm font-bold'>
            {day}
          </div>
        ))}
      </div>
      {createElement('calendar-days')}
    </div>
  )
}
