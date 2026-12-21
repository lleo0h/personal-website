function registerCalendar() {
  if (customElements.get('calendar-days')) return

  class CalendarDays extends HTMLElement {
    connectedCallback() {
      const today = new Date()
      const year = today.getFullYear()
      const month = today.getMonth()
      const firstWeekday = new Date(year, month, 1).getDay()
      const totalDays = new Date(year, month + 1, 0).getDate()
      const currentDay = today.getDate()

      const monthLabel = document.createElement('span')
      monthLabel.part.add('month')
      monthLabel.textContent = String(month + 1)

      const grid = document.createElement('div')
      grid.part.add('grid')

      for (let day = 1 - firstWeekday; day <= totalDays; day++) {
        const cell = document.createElement('div')
        cell.part.add('day')

        if (day === currentDay) {
          const highlight = document.createElement('span')
          highlight.part.add('today')
          highlight.textContent = String(day)
          cell.append(highlight)
        } else if (day > 0) {
          cell.textContent = String(day)
        }

        grid.append(cell)
      }

      const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
      root.replaceChildren(monthLabel, grid)
    }
  }

  customElements.define('calendar-days', CalendarDays)
}

export function CalendarScript() {
  return <script dangerouslySetInnerHTML={{ __html: `(${registerCalendar.toString()})()` }} />
}
