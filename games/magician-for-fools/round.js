export function round(items) {
  let index = 0
  const answers = []
  return {
    get items() { return items },
    get index() { return index },
    get current() { return items[index] },
    get answers() { return [...answers] },
    get score() { return answers.filter((x,i) => x === items[i].key).length },
    get missed() { return items.filter((item,i) => i < answers.length && item.key !== answers[i]) },
    get done() { return index === items.length },
    get answered() { return index < answers.length },
    choose(value) {
      if (this.answered || !this.current?.choices.includes(value)) return false
      answers.push(value)
      return true
    },
    next() {
      if (!this.answered) return false
      index++
      return true
    }
  }
}
