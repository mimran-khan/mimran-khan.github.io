// Miniature, collision-free tables. IDs and vectors belong only to this illustration.
export const tokens = [['We', 'They'], ['ship', 'pack'], ['red', 'blue'], ['boxes']];
const bigrams = [
  [0.4, -0.2],
  [-0.3, 0.7],
];
const trigrams = [
  [0.1, 0.5],
  [-0.6, 0.2],
  [0.8, -0.3],
  [-0.2, -0.5],
];

/** @param {number[]} choices */
export function lookup(choices) {
  const words = tokens.map((options, i) => options[choices[i]]);
  const two = choices[2],
    three = 2 * choices[1] + choices[2];
  return [
    { pattern: words.slice(-2).join(' '), row: two, vector: bigrams[two] },
    { pattern: words.slice(-3).join(' '), row: three, vector: trigrams[three] },
  ];
}

/** @param {number[]} choices @param {number} gate */
export function blend(choices, gate) {
  const [a, b] = lookup(choices);
  // Round the teaching example to two decimals, including negative half steps.
  return [0.2, -0.1].map((v, i) => {
    const value = v + gate * (a.vector[i] + b.vector[i]);
    return (Math.sign(value) * Math.round(Math.abs(value) * 100 + 1e-9)) / 100 || 0;
  });
}
