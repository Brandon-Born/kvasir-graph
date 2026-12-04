'use strict';
(() => {
  const {games, valid, validChart} = Payoff;
  const byId = id => document.getElementById(id);
  const prefix = 'kvasir-matrix-v1-';
  const customPrefix = prefix + 'custom-';
  const storageKey = game => prefix + game.id;
  const charts = new Map();
  let active;

  function load(game) {
    let stored;
    try { stored = localStorage.getItem(storageKey(game)); }
    catch { byId('saved').textContent = 'Storage unavailable'; }
    try {
      const chart = JSON.parse(stored || 'null');
      if (validChart(chart)) return {...chart, id: game.id};
    } catch { /* A damaged entry falls back to the practice example. */ }
    return validChart(game) ? structuredClone(game) : null;
  }

  function draw(game) {
    const {figure, button} = charts.get(game);
    const {values} = game;
    button.textContent = game.title;
    const [top, left] = game.players;
    const svg = (tag, attributes, text) => {
      const node = document.createElementNS(figure.namespaceURI, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      if (text !== undefined) node.textContent = text;
      figure.append(node);
      return node;
    };
    const measure = document.createElement('canvas').getContext('2d');
    const label = (text, x, y, size, attrs = {}, maxWidth = 650) => {
      const node = svg('text', {x, y, 'font-size': size, ...attrs}, text);
      measure.font = (attrs['font-weight'] || 400) + ' ' + size + 'px ' + (attrs['font-family'] || 'Segoe UI, Arial, sans-serif');
      if (measure.measureText(text).width > maxWidth) {
        node.setAttribute('textLength', maxWidth);
        node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      return node;
    };
    const format = new Intl.NumberFormat('en-US', game.unit === 'dollars'
      ? {style: 'currency', currency: 'USD', maximumFractionDigits: 0} : {});
    const [topColor, leftColor] = ['#187d73', '#a64d1b'];
    figure.replaceChildren();
    svg('title', {}, game.title + ' payoff matrix');
    const descriptions = values.flatMap((row, r) => row.map((pair, c) =>
      left + ' ' + game.choices[1][r] + ', ' + top + ' ' + game.choices[0][c] + ': ' + pair.map(n => n === null ? 'blank' : format.format(n)).join(', ')));
    svg('desc', {}, 'Payoffs for ' + top + ' then ' + left + '. ' + descriptions.join('. '));
    svg('rect', {width: 720, height: 410, fill: 'white'});
    label(game.title, 32, 50, 28, {'font-family': 'Georgia, serif', 'font-weight': 600});
    label('Payoffs (' + top + ', ' + left + ') · ' + game.unit, 32, 82, 18, {fill: '#51696d'});

    // A neutral grid keeps the two player colors independent of the outcome.
    const leftEdge = 32, choicesStart = 112;
    const x = 218, y = 144, width = 232, height = 75, header = 46;
    const rowsStart = y + header, bottom = rowsStart + 2 * height, right = x + 2 * width;
    svg('rect', {x, y, width: width * 2, height: header, fill: '#deefec'});
    svg('rect', {x: leftEdge, y: rowsStart, width: x - leftEdge, height: height * 2, fill: '#f3f7f7'});
    svg('path', {
      d: [
        `M${x} ${y}H${right}V${bottom}H${leftEdge}V${rowsStart}H${x}Z`,
        `M${x} ${rowsStart}H${right} M${x} ${rowsStart}V${bottom}`,
        `M${x + width} ${y}V${bottom} M${choicesStart} ${rowsStart}V${bottom}`,
        `M${choicesStart} ${rowsStart + height}H${right}`
      ].join(' '),
      fill: 'none', stroke: '#b6c9cc', 'stroke-width': 1.5
    });
    const center = {'text-anchor': 'middle', 'dominant-baseline': 'central'};
    label(top, x + width, 120, 22, {...center, fill: topColor, 'font-weight': 650});
    label(left, (leftEdge + choicesStart) / 2, rowsStart + height, 22, {...center, fill: leftColor, 'font-weight': 650}, choicesStart - leftEdge - 10);
    game.choices[0].forEach((choice, i) => {
      label(choice, x + (i + .5) * width, y + header / 2, 20, center, width - 12);
      label(game.choices[1][i], (choicesStart + x) / 2, rowsStart + (i + .5) * height, 18, center, x - choicesStart - 10);
    });
    values.forEach((row, r) => row.forEach((pair, c) => {
      if (pair.every(n => n === null)) return;
      const formatted = pair.map(n => n === null ? '—' : format.format(n));
      const pairText = formatted.join(', ');
      const cell = label('', x + (c + .5) * width, y + header + (r + .5) * height, 26,
        {...center, 'font-family': 'Georgia, serif'});
      if (pairText.length > 17) {
        cell.setAttribute('textLength', width - 24);
        cell.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      formatted.forEach((value, player) => {
        if (player) cell.append(', ');
        const span = document.createElementNS(figure.namespaceURI, 'tspan');
        span.setAttribute('fill', player === 0 ? topColor : leftColor);
        span.textContent = value;
        cell.append(span);
      });
    }));
  }

  function select(game) {
    active = game;
    byId('title').textContent = game.title;
    byId('hint').textContent = 'Column player: ' + game.players[0] + ' · Row player: ' + game.players[1];
    for (const [item, {figure, button}] of charts) {
      figure.toggleAttribute('hidden', item !== game);
      button.classList.toggle('active', item === game);
      button.setAttribute('aria-pressed', String(item === game));
    }
  }

  function addChart(game, template) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'graph';
    button.textContent = game.title;
    button.onclick = () => select(game);
    byId('matrices').append(button);
    const figure = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    figure.setAttribute('class', 'matrix-chart');
    figure.setAttribute('viewBox', '0 0 720 410');
    figure.setAttribute('role', 'img');
    figure.setAttribute('fill', '#233b47');
    figure.setAttribute('font-family', 'Segoe UI, Arial, sans-serif');
    byId('charts').append(figure);
    charts.set(game, {figure, button, template});
    if (!active) active = game;
    draw(game);
  }
  games.forEach(template => addChart(load(template), template));

  function addStoredChart(key) {
    const template = {id: key.slice(prefix.length)};
    const game = load(template);
    if (game) addChart(game, template);
  }
  try {
    Object.keys(localStorage).filter(key => key.startsWith(customPrefix)).sort().forEach(addStoredChart);
  } catch { byId('saved').textContent = 'Storage unavailable'; }
  select(active);

  const inputs = byId('inputs');
  const editor = byId('editor');
  byId('edit').onclick = () => {
    byId('edit-title').textContent = 'Edit ' + active.title.toLowerCase();
    byId('edit-help').textContent = 'Enter whole numbers for ' + active.unit + '.';
    inputs.replaceChildren();
    active.values.forEach((row, r) => row.forEach((pair, c) => {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = active.players[1] + ' ' + active.choices[1][r] + ' · ' + active.players[0] + ' ' + active.choices[0][c];
      const fields = document.createElement('div');
      fields.className = 'pair';
      group.append(legend, fields);
      pair.forEach((value, i) => {
        const label = document.createElement('label');
        label.textContent = active.players[i];
        const input = document.createElement('input');
        Object.assign(input, {type: 'number', step: '1', min: '-1000000000000', max: '1000000000000', value: value ?? ''});
        label.append(input);
        fields.append(label);
      });
      inputs.append(group);
    }));
    editor.showModal();
  };
  editor.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const fields = [...inputs.querySelectorAll('input')];
    const values = active.values.map((row, r) => row.map((pair, c) =>
      pair.map((_, i) => {
        const input = fields[r * 4 + c * 2 + i];
        return input.value === '' ? null : input.valueAsNumber;
      })));
    if (!valid(values)) return;
    active.values = values;
    saveActive();
    editor.close();
  };
  function saveActive() {
    draw(active);
    select(active);
    try {
      localStorage.setItem(storageKey(active), JSON.stringify(active));
      byId('saved').textContent = 'Saved on this device';
    } catch { byId('hint').textContent = 'Browser storage unavailable. Export the chart to keep this edit.'; }
  }
  byId('clear-payoffs').onclick = () => {
    inputs.querySelectorAll('input').forEach(input => { input.value = ''; });
  };
  const labelsDialog = byId('labels-dialog');
  const labelForm = labelsDialog.querySelector('form');
  let draft;
  function openLabels(game, creating) {
    draft = creating ? game : null;
    byId('labels-title').textContent = creating ? 'New matrix' : 'Edit chart labels';
    labelForm.querySelector('[type=submit]').textContent = creating ? 'Create matrix' : 'Apply labels';
    const values = [game.title, ...game.players, ...game.choices.flat()];
    labelForm.querySelectorAll('input').forEach((input, i) => { input.value = values[i]; });
    labelForm.elements.unit.value = game.unit;
    labelsDialog.showModal();
    const title = labelForm.querySelector('input');
    title.focus();
    title.select();
  }
  byId('edit-labels').onclick = () => openLabels(active, false);
  byId('new-matrix').onclick = () => openLabels({
    id: 'custom-' + Date.now() + '-' + crypto.getRandomValues(new Uint32Array(2)).join('-'),
    title: 'Untitled matrix', players: ['Player 1', 'Player 2'],
    choices: [['A', 'B'], ['A', 'B']], unit: 'points',
    values: Array.from({length: 2}, () => [[null, null], [null, null]])
  }, true);
  labelForm.onsubmit = event => {
    event.preventDefault();
    const fields = [...labelForm.querySelectorAll('input')];
    for (const field of fields) {
      if (!field.value.trim()) { field.value = ''; field.reportValidity(); return; }
    }
    const [title, top, left, a, b, c, d] = fields.map(field => field.value.trim());
    const game = draft || active;
    Object.assign(game, {title, players: [top, left], choices: [[a, b], [c, d]], unit: labelForm.elements.unit.value});
    if (draft) {
      addChart(game, {id: game.id});
      select(game);
      draft = null;
    }
    saveActive();
    labelsDialog.close();
  };
  byId('cancel-labels').onclick = () => labelsDialog.close();
  byId('cancel').onclick = () => editor.close();
  window.addEventListener('storage', event => {
    let found = false;
    for (const [game, chart] of charts) {
      if (event.key !== null && event.key !== storageKey(game)) continue;
      found = true;
      const stored = load(chart.template);
      if (stored) {
        Object.assign(game, stored);
        draw(game);
      } else {
        chart.figure.remove();
        chart.button.remove();
        charts.delete(game);
      }
    }
    if (!found && event.key?.startsWith(customPrefix)) addStoredChart(event.key);
    select(charts.has(active) ? active : charts.keys().next().value);
  });

  byId('object-menu').onclick = async event => {
    const action = event.target.closest('button')?.dataset.export;
    if (!action) return;
    byId('object-menu').hidePopover();
    const {figure} = charts.get(active);
    const filename = active.title + ' payoff matrix';
    if (action === 'print' || action === 'both') {
      document.body.classList.toggle('print-both', action === 'both');
      window.print();
    } else if (action === 'svg') {
      FigureExport.download(FigureExport.vector(figure), filename + '.svg');
      byId('hint').textContent = 'SVG exported.';
    } else {
      try {
        byId('hint').textContent = await FigureExport.savePng(figure, filename + '.png', action === 'copy');
      } catch { byId('hint').textContent = 'PNG export failed. Use Download SVG or Print to PDF.'; }
    }
  };
  window.addEventListener('afterprint', () => document.body.classList.remove('print-both'));
})();
