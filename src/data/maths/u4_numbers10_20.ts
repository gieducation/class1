import {UnitLesson} from '../../types/curriculum';

export const u4_numbers10_20: UnitLesson = {
  id: 'ma-u4',
  subject: 'maths',
  number: 'Unit 4',
  title: '10 నుండి 20 వరకు సంఖ్యలు / Numbers 10 to 20',
  subtitle: 'పది-ఫ్రేమ్, సంఖ్యా బంధాలు మరియు పదులు-ఒకట్లు / Ten-frame, Number Bonds & Tens-Ones',
  month: 'Nov',
  pages: 'Pages 136–146',
  focusBadge: '10–20 · పదులు/ఒకట్లు · Tens/Ones',
  lang: 'te-IN',
  steps: [
    {
      id: 'tenframe',
      label: 'పది-ఫ్రేమ్ / Ten-Frame (10–20)',
      emoji: '🔢',
      block: {
        type: 'ten-frame',
        title: '10 నుండి 20 వరకు పది-ఫ్రేమ్ చిత్రాలు / Ten-Frame Pictures (10 to 20)',
        instruction: 'ప్రతి సంఖ్యను నొక్కి తెలుగు మరియు ఇంగ్లీష్ పేర్లను వినండి. / Tap each number to hear its Telugu and English names.',
        items: [
          {number: 10, word: 'Ten', wordTe: 'పది', emoji: '🔟'},
          {number: 11, word: 'Eleven', wordTe: 'పదకొండు', emoji: '🍎'},
          {number: 12, word: 'Twelve', wordTe: 'పన్నెండు', emoji: '🍌'},
          {number: 13, word: 'Thirteen', wordTe: 'పదమూడు', emoji: '🥭'},
          {number: 14, word: 'Fourteen', wordTe: 'పద్నాలుగు', emoji: '⭐'},
          {number: 15, word: 'Fifteen', wordTe: 'పదిహేను', emoji: '🎈'},
          {number: 16, word: 'Sixteen', wordTe: 'పదహారు', emoji: '🌸'},
          {number: 17, word: 'Seventeen', wordTe: 'పదిహేడు', emoji: '🐦'},
          {number: 18, word: 'Eighteen', wordTe: 'పద్దెనిమిది', emoji: '🐟'},
          {number: 19, word: 'Nineteen', wordTe: 'పందొమ్మిది', emoji: '🍬'},
          {number: 20, word: 'Twenty', wordTe: 'ఇరవై', emoji: '💎'},
        ],
      },
    },
    {
      id: 'bonds',
      label: 'సంఖ్యా బంధాలు / Number Bonds (10)',
      emoji: '🧩',
      block: {
        type: 'number-bonds',
        title: '10 వచ్చేలా సంఖ్యలను నింపండి / Fill Numbers to Make 10',
        instruction: 'మొత్తం 10 కావడానికి ఖాళీ బాక్స్‌లో సరైన సంఖ్య రాయండి. / Type the missing number in each box to make 10.',
        rows: [
          {total: 10, a: 7},
          {total: 10, a: 4},
          {total: 10, b: 6},
          {total: 10, a: 5},
          {total: 10, a: 2},
          {total: 10, b: 1},
        ],
      },
    },
    {
      id: 'tens',
      label: 'పదులు & ఒకట్లు / Tens & Ones',
      emoji: '🥢',
      block: {
        type: 'match',
        title: 'పుల్లల కట్టలు — పదులు & ఒకట్లు జతపరచండి / Bundles — Match Tens & Ones',
        instruction: 'పదులు మరియు ఒకట్ల సంఖ్యను సరైన అంకెతో కలపండి. / Match each tens and ones group with the right number.',
        pairs: [
          {id: 't1', left: '1 పది + 2 ఒకట్లు / 1 ten + 2 ones', right: '12'},
          {id: 't2', left: '1 పది + 5 ఒకట్లు / 1 ten + 5 ones', right: '15'},
          {id: 't3', left: '1 పది + 8 ఒకట్లు / 1 ten + 8 ones', right: '18'},
          {id: 't4', left: '2 పదులు + 0 ఒకట్లు / 2 tens + 0 ones', right: '20'},
          {id: 't5', left: '1 పది + 4 ఒకట్లు / 1 ten + 4 ones', right: '14'},
        ],
      },
    },
    {
      id: 'quiz',
      label: 'చిన్న పరీక్ష / Mini Quiz',
      emoji: '❓',
      block: {
        type: 'quiz',
        title: 'ముందు, మధ్య, తర్వాత & పెద్ద, చిన్న / Before, Between, After & Big, Small',
        questions: [
          {id: 'q1', prompt: '14 కు ముందు వచ్చే సంఖ్య ఏది? / Which number comes before 14?', emoji: '⬅️', options: ['13', '15', '12'], correctIndex: 0},
          {id: 'q2', prompt: '16 మరియు 18 మధ్య వచ్చే సంఖ్య ఏది? / Which number is between 16 and 18?', emoji: '↔️', options: ['15', '17', '19'], correctIndex: 1},
          {id: 'q3', prompt: 'వీటిలో పెద్ద సంఖ్య ఏది? (12, 19) / Which is the bigger number? (12, 19)', emoji: '🐘', options: ['12', '19'], correctIndex: 1},
          {id: 'q4', prompt: 'వీటిలో చిన్న సంఖ్య ఏది? (11, 17) / Which is the smaller number? (11, 17)', emoji: '🐜', options: ['11', '17'], correctIndex: 0},
        ],
      },
    },
  ],
};
