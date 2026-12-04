const test = require('node:test');
const assert = require('node:assert/strict');
const {games, valid, validChart} = require('./payoff');

test('both fictional examples are valid independent charts', () => {
  assert.deepEqual(games.map(game => game.title), ['Relay practice', 'Print workshop']);
  assert.ok(games.every(validChart));
  assert.equal(new Set(games.map(game => game.id)).size, games.length);
});

test('partial charts preserve blanks, zero, and negative payoffs', () => {
  const chart = structuredClone(games[0]);
  chart.values = [[[null, 0], [-73, null]], [[null, null], [null, null]]];
  chart.choices = [['Left', 'Right'], ['North', 'South']];
  assert.ok(validChart(chart));
  assert.ok(!validChart({...chart, choices: [['A', 'B'], ['only one']]}));
  assert.ok(!validChart({...chart, players: ['  ', 'Player']}));
  for (const bad of [null, {}, [], [[[]]], [[[null, ''], [2, 3]], [[4, 5], [6, NaN]]]]) {
    assert.equal(valid(bad), false);
  }
});
