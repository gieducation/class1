import {UnitLesson} from '../../types/curriculum';

export const u5_numbers21_100: UnitLesson = {
  id: 'ma-u5',
  subject: 'maths',
  number: 'Unit 5',
  title: '21 నుండి 100 వరకు సంఖ్యలు / Numbers 21 to 100',
  subtitle: 'నంబర్ స్ట్రిప్ గంతులు మరియు సంఖ్యల పేర్లు / Number Strip Jumps & Number Names',
  month: 'Dec',
  pages: 'Pages 147–161',
  focusBadge: '21–100 · + / −',
  lang: 'te-IN',
  steps: [
    {
      id: 'match',
      label: 'పదుల జత / Match Tens',
      emoji: '🔟',
      block: {
        type: 'match',
        title: 'పదులను తెలుగు & ఇంగ్లీష్ పేర్లతో జతపరచండి / Match Tens with Telugu & English Names',
        instruction: 'సరైన సంఖ్యను దాని పేరుతో కలపండి. / Match each number with its name.',
        pairs: [
          {id: 'm1', left: '30', right: 'ముప్పై / Thirty'},
          {id: 'm2', left: '40', right: 'నలభై / Forty'},
          {id: 'm3', left: '50', right: 'యాభై / Fifty'},
          {id: 'm4', left: '60', right: 'అరవై / Sixty'},
          {id: 'm5', left: '80', right: 'ఎనభై / Eighty'},
          {id: 'm6', left: '100', right: 'వంద / Hundred'},
        ],
      },
    },
    {
      id: 'strip',
      label: 'నంబర్ స్ట్రిప్ / Number Strip (+ / −)',
      emoji: '🦘',
      block: {
        type: 'number-strip',
        title: 'నంబర్ స్ట్రిప్‌పై గంతులు వేద్దాం / Jump on the Number Strip (1–20)',
        instruction: 'కూడిక (+) కు ముందుకు, తీసివేత (−) కు వెనక్కి గెంతండి. / Jump forward for addition (+) and backward for subtraction (−).',
        max: 20,
        tasks: [
          {start: 6, delta: 4, prompt: '6 నుండి 4 ముందుకు వెళ్ళండి / Jump 4 forward from 6 (6 + 4 = ?)'},
          {start: 11, delta: 5, prompt: '11 నుండి 5 ముందుకు వెళ్ళండి / Jump 5 forward from 11 (11 + 5 = ?)'},
          {start: 14, delta: -4, prompt: '14 నుండి 4 వెనక్కి వెళ్ళండి / Jump 4 backward from 14 (14 − 4 = ?)'},
          {start: 18, delta: -6, prompt: '18 నుండి 6 వెనక్కి వెళ్ళండి / Jump 6 backward from 18 (18 − 6 = ?)'},
        ],
      },
    },
    {
      id: 'quiz',
      label: 'చిన్న పరీక్ష / Mini Quiz',
      emoji: '❓',
      block: {
        type: 'quiz',
        title: 'కూడిక, తీసివేత & సంఖ్యల పేర్ల క్విజ్ / Addition, Subtraction & Number Names Quiz',
        questions: [
          {id: 'q1', prompt: 'రాము దగ్గర 12 మామిడి పండ్లు ఉన్నాయి. ఇంకా 5 ఇచ్చారు. మొత్తం ఎన్ని? / Ramu has 12 mangoes and gets 5 more. How many in all?', emoji: '🥭', options: ['16', '17', '18'], correctIndex: 1},
          {id: 'q2', prompt: '15 బెలూన్లలో 3 పగిలిపోయాయి. ఎన్ని మిగిలాయి? / Out of 15 balloons, 3 burst. How many are left?', emoji: '🎈', options: ['12', '13', '18'], correctIndex: 0},
          {id: 'q3', prompt: '45 ను ఏమంటారు? / What is the name for 45?', emoji: '🔢', options: ['యాభై నాలుగు / Fifty-four', 'నలభై ఐదు / Forty-five', 'నలభై నాలుగు / Forty-four'], correctIndex: 1},
          {id: 'q4', prompt: '99 తర్వాత వచ్చే సంఖ్య ఏది? / Which number comes after 99?', emoji: '💯', options: ['98', '100', '90'], correctIndex: 1},
        ],
      },
    },
  ],
};
