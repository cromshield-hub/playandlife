import test from 'node:test'
import assert from 'node:assert/strict'
import { questions } from '../games/magician-for-fools/questions.js'
import { round } from '../games/magician-for-fools/round.js'

test('Part 5 has ten distinct prompts with one blank and four choices', () => {
  assert.equal(questions.length,10)
  assert.equal(new Set(questions.map(q=>q.sentence)).size,10)
  for(const q of questions){
    assert.equal(q.sentence.split('______').length,2)
    assert.equal(q.choices.length,4)
    assert.equal(new Set(q.choices).size,4)
    assert.ok(q.choices.includes(q.key))
    assert.ok(q.right && q.wrong && q.why)
  }
})

test('score once, recover the missed questions in order and finish replay', () => {
  const game=round(questions)
  for(let i=0;i<10;i++){
    assert.equal(game.next(),false)
    const q=game.current
    assert.equal(game.choose(''),false)
    assert.equal(game.choose(i%2?q.key:q.choices.find(x=>x!==q.key)),true)
    assert.equal(game.choose(q.key),false)
    assert.equal(game.next(),true)
  }
  assert.equal(game.score,5)
  assert.ok(game.done)
  assert.equal(game.next(),false)
  assert.equal(game.choose('x'),false)
  assert.deepEqual(game.missed,questions.filter((_,i)=>i%2===0))
  const review=round(game.missed)
  for(const q of review.items){
    assert.equal(review.choose(q.key),true)
    review.next()
  }
  assert.equal(review.score,5)
  assert.equal(review.missed.length,0)
  assert.ok(review.done)
})
