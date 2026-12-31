import { journal, missions } from '../maps/hudson.ts'
import { magic } from '../effects.js'
const $ = (s) => document.querySelector(s)
export function discoveries(save, t, go, still) {
  const list = $('#journal .options'),
    release = $('#release')
  const found = save.data.quests[journal.id]
  const total = journal.objectives.length
  const count = () =>
    journal.objectives.filter((o) => found.includes(o.action)).length
  function render() {
    $('#journal summary').textContent =
      journal.name[Number(document.documentElement.lang === 'zh')] +
      '  ·  ' +
      count() +
      ' / ' +
      total
    list.replaceChildren(
      ...journal.objectives.map(({ action }) => {
        const b = document.createElement('button')
        b.textContent = (found.includes(action) ? '✦ ' : '') + t(action)
        b.onclick = () => go(missions[action])
        return b
      }),
    )
    release.hidden = count() !== total
    release.textContent = t('release')
  }
  const celebrate = () => magic('lantern', $('#stage'), still())
  release.onclick = () => {
    $('dialog').close()
    celebrate()
  }
  return {
    render,
    find(id) {
      if (
        found.includes(id) ||
        !journal.objectives.some((o) => o.action === id)
      )
        return
      found.push(id)
      if (count() === total) {
        save.data.stars += journal.rewards.stars
        save.data.completed.push(journal.id)
        celebrate()
      }
      save.write()
      render()
    },
  }
}
