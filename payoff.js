// Coordinates are always [row, column]. Each payoff pair is [column player, row player].
const Payoff = (() => {
  // Fictional practice data. Each editor slot starts with its own example.
  const games = [
    {
      id: 'relay', title: 'Relay practice', players: ['Runner A', 'Runner B'],
      choices: [['Sprint', 'Pace'], ['Sprint', 'Pace']], unit: 'points',
      values: [[[6, 11], [13, 7]], [[-2, 12], [5, 10]]]
    },
    {
      id: 'print-shop', title: 'Print workshop', players: ['Studio A', 'Studio B'],
      choices: [['Posters', 'Cards'], ['Posters', 'Cards']], unit: 'dollars',
      values: [[[45, 68], [82, 54]], [[57, 91], [76, 63]]]
    }
  ];

  function valid(values) {
    return Array.isArray(values) && values.length === 2 && values.every(row =>
      Array.isArray(row) && row.length === 2 && row.every(pair =>
        Array.isArray(pair) && pair.length === 2 && pair.every(n =>
          n === null || (Number.isSafeInteger(n) && Math.abs(n) <= 1e12))));
  }

  function validChart(chart) {
    const label = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 40;
    const pair = value => Array.isArray(value) && value.length === 2 && value.every(label);
    return chart && label(chart.title) && pair(chart.players) && Array.isArray(chart.choices) &&
      chart.choices.length === 2 && chart.choices.every(pair) &&
      ['points', 'dollars'].includes(chart.unit) && valid(chart.values);
  }

  return {games, valid, validChart};
})();
if (typeof module !== "undefined") module.exports = Payoff;
