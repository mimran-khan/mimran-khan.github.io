import { game } from '../../play.mjs';
export function rowsFor(words, end, size) {
  const rows = new Map();
  for (let j = size - 1; j < words.length; j++) {
    const phrase = words
      .slice(j + 1 - size, j + 1)
      .join(' ')
      .toLowerCase();
    if (!rows.has(phrase)) rows.set(phrase, []);
    rows.get(phrase).push(j);
  }
  const pair = [...rows].findIndex(([, list]) => list.includes(end));
  if (pair < 0) return;
  const [phrase, list] = [...rows][pair];
  return { row: pair, phrase, list };
}
export default game(({ board, $, on, score, tell }) => {
  board.innerHTML = `<label>Write up to 24 words<textarea spellcheck="false" rows="2" maxlength="180">We ship red boxes and they ship red boxes</textarea></label>
 <div class="flow" data-strip></div><div class="seq" style="display:grid;gap:.7rem"></div>
 <div class="flow"><button data-prev>← Earlier</button><button class="go" data-next>Next ending →</button></div>`;
  let index;
  function draw(reset = false) {
    const words = ($('textarea').value.match(/[^\s,.!?]+/gu) || []).slice(0, 24);
    if (reset) index = words.length - 1;
    const maps = [2, 3].map((n) => rowsFor(words, index, n));
    $('[data-strip]').replaceChildren(
      ...words.map((w, j) => {
        const b = document.createElement('button');
        b.textContent = w;
        b.style.overflowWrap = 'anywhere';
        b.setAttribute('aria-pressed', String(j === index));
        if (j < index && j > index - 3) b.style.borderColor = 'var(--ink)';
        else if (maps[0]?.list.includes(j) && j !== index) b.style.borderStyle = 'dashed';
        b.onclick = () => {
          index = j;
          draw();
          $('[data-strip]').children[j].focus({ preventScroll: true });
        };
        return b;
      }),
    );
    $('.seq').replaceChildren(
      ...maps.map((m, j) => {
        const el = document.createElement('div');
        el.className = 'tray pop';
        const title = document.createElement('small'),
          phrase = document.createElement('div');
        title.textContent =
          j +
          2 +
          ' words' +
          (m
            ? '  →  Row ' + m.row + '  ·  ' + m.list.length + ' occurrence' + (m.list.length === 1 ? '' : 's')
            : '');
        phrase.style.overflowWrap = 'anywhere';
        phrase.className = 'readout';
        phrase.textContent = m?.phrase || 'Need more words';
        el.append(title, phrase);
        return el;
      }),
    );
    $('[data-prev]').disabled = index <= 0;
    $('[data-next]').disabled = index >= words.length - 1;
    score(words.length ? 'Ending at ' + (index + 1) + ' / ' + words.length : 'Enter a sentence');
    const won = maps[0]?.list.length >= 2 && maps[1]?.list.length === 1;
    tell(
      won
        ? 'You separated the two lookups. The shorter phrase still repeats. Its neighbour gives the longer phrase a row of its own.'
        : 'Try changing the second “ship” to “pack”. The dashed word marks another occurrence of your two-word ending.',
      won,
    );
  }
  $('textarea').oninput = () => draw(true);
  on('[data-prev]', () => {
    index--;
    draw();
  });
  on('[data-next]', () => {
    index++;
    draw();
  });
  draw(true);
});
