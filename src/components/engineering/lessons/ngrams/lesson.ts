import Diagram from './Diagram.astro';
import Prediction from './Prediction.astro';
import Experiment from './Experiment.astro';

export default {
  task: [
    'Find the repeated phrase',
    'Type a sentence or edit the example. Tap any word to trace the last two and three words ending there. Can you make the two-word ending repeat while the longer one stays unique?',
    'This small lookup table uses words as tokens and assigns a row to each distinct phrase. Your text stays in this tab.',
    'Trace my own sentence',
  ],
  Diagram,
  Prediction,
  Experiment,
  predictionTitle: 'Which word can change?',
  exploreTitle: 'Inspect the lookups',
  experimentTitle: 'Adjust the gate',
  intro:
    'Here’s a new sentence. Treat each word as one token, a piece of text the model reads. Focus on the two endings that finish at “boxes”.',
  predictionNote: 'A real tokenizer can split one word into several pieces.',
  labNote: 'I made up these numbers to show how the lookup works. Each pattern gets one row here.',
  label: 'How a token selects rows',
  recap:
    'The ending selects a row. The gate controls how much it contributes. Earlier words can still matter elsewhere in the model.',
  captions: [
    'A token is a piece of text. For this example, we’ll treat each word as one token.',
    'At “tea”, the last two tokens form “hot tea”. This pair selects a row of numbers.',
    'The last three tokens form “brew hot tea”. That longer pattern selects another row.',
    'Swap “brew” for “sell”. The pair still says “hot tea”. Only the three-token lookup moves.',
  ],
  cases: [
    {
      situation: 'They bake fresh bread',
      question: 'Treat each word as one token. Which edit changes only the three-token lookup at “bread”?',
      choices: [
        ['They → We', 'Both endings start after “They”. Try a word that belongs to just one ending.'],
        ['bake → sell', '“Fresh bread” stays put. “Bake fresh bread” becomes “sell fresh bread”.'],
        ['fresh → brown', 'Both endings include “fresh”, so both rows would change.'],
      ],
      correct: 1,
    },
    {
      situation: 'Same last three tokens. Different opening.',
      question: 'The two rows stayed the same. Must the whole model give the same answer?',
      choices: [
        [
          'Yes, it saw the same rows',
          'The table is just one part of the model. What else could use the earlier words?',
        ],
        [
          'No, other parts can use earlier tokens',
          'Local lookups can stay fixed while the rest of the model uses the changed opening.',
        ],
      ],
      correct: 1,
    },
    {
      situation: 'The new row contains different numbers.',
      question: 'The gate is closed at zero. What reaches the output in our example?',
      choices: [
        [
          'Only the starting numbers',
          'Zero times any lookup signal is zero. The starting numbers survive unchanged.',
        ],
        [
          'The new row replaces the starting numbers',
          'A closed gate multiplies the lookup contribution by zero. Try the slider again.',
        ],
        [
          'Everything becomes zero',
          'Only the extra contribution goes through the gate. The starting numbers have their own path.',
        ],
      ],
      correct: 0,
    },
  ],
};
