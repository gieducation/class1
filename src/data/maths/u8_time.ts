import {UnitLesson} from '../../types/curriculum';

export const u8_time: UnitLesson = {
  id: 'ma-u8',
  subject: 'maths',
  number: 'Unit 8',
  title: 'కాలం / Time',
  subtitle: 'పగలు-రాత్రి, రోజువారీ పనులు & వారపు రోజులు / Day-Night, Daily Routine & Days of the Week',
  month: 'Feb',
  pages: 'Pages 177–184',
  focusBadge: 'కాలం · రోజులు · Time · Days',
  lang: 'te-IN',
  steps: [
    {
      id: 'sort',
      label: 'పగలు & రాత్రి / Day & Night',
      emoji: '🌗',
      block: {
        type: 'sort',
        title: 'పగలు & రాత్రి పనులు వేరు చేయండి / Sort Day & Night Activities',
        instruction: 'ఏ పని పగలు చేస్తాం, ఏది రాత్రి చేస్తాం? / Which happens in the day and which at night?',
        buckets: [
          {id: 'day', label: 'పగలు / Day', hint: 'సూర్యుడు ఉన్నప్పుడు / When the sun shines'},
          {id: 'night', label: 'రాత్రి / Night', hint: 'చంద్రుడు, నక్షత్రాలు / Moon and stars'},
        ],
        items: [
          {id: '1', label: 'పాఠశాలకు వెళ్లడం / Going to school', bucketId: 'day', emoji: '🏫'},
          {id: '2', label: 'నిద్రపోవడం / Sleeping', bucketId: 'night', emoji: '😴'},
          {id: '3', label: 'సూర్యుడు ఉదయించడం / Sunrise', bucketId: 'day', emoji: '☀️'},
          {id: '4', label: 'నక్షత్రాలు చూడడం / Seeing stars', bucketId: 'night', emoji: '⭐'},
          {id: '5', label: 'ఆడుకోవడం / Playing', bucketId: 'day', emoji: '⚽'},
          {id: '6', label: 'చంద్రుడు కనిపించడం / Seeing the moon', bucketId: 'night', emoji: '🌙'},
        ],
      },
    },
    {
      id: 'days',
      label: 'వారపు రోజులు / Days of the Week',
      emoji: '📅',
      block: {
        type: 'match',
        title: 'తెలుగు & ఇంగ్లీష్ వారపు రోజులు జతపరచండి / Match Telugu & English Days of the Week',
        instruction: 'ప్రతి రోజును దాని తెలుగు పేరుతో కలపండి. / Match each day with its Telugu name.',
        pairs: [
          {id: 'w1', left: 'Sunday', right: 'ఆదివారం'},
          {id: 'w2', left: 'Monday', right: 'సోమవారం'},
          {id: 'w3', left: 'Tuesday', right: 'మంగళవారం'},
          {id: 'w4', left: 'Wednesday', right: 'బుధవారం'},
          {id: 'w5', left: 'Thursday', right: 'గురువారం'},
          {id: 'w6', left: 'Friday', right: 'శుక్రవారం'},
          {id: 'w7', left: 'Saturday', right: 'శనివారం'},
        ],
      },
    },
    {
      id: 'quiz',
      label: 'సమయం క్విజ్ / Time Quiz',
      emoji: '❓',
      block: {
        type: 'quiz',
        title: 'ఎక్కువ-తక్కువ సమయం & నిన్న-నేడు-రేపు / More-Less Time & Yesterday-Today-Tomorrow',
        questions: [
          {id: 'q1', prompt: 'ఏ పనికి ఎక్కువ సమయం పడుతుంది? / Which takes more time?', emoji: '⏱️', options: ['పళ్ళు తోముకోవడం / Brushing teeth', 'రాత్రి నిద్రపోవడం / Sleeping at night'], correctIndex: 1},
          {id: 'q2', prompt: 'ఏ పనికి తక్కువ సమయం పడుతుంది? / Which takes less time?', emoji: '⚡', options: ['చేతులు కడుక్కోవడం / Washing hands', 'సెలవుల్లో ఊరు వెళ్లడం / Going on a holiday trip'], correctIndex: 0},
          {id: 'q3', prompt: 'నేడు బుధవారం అయితే, నిన్న ఏ వారం? / If today is Wednesday, what was yesterday?', emoji: '⬅️', options: ['మంగళవారం / Tuesday', 'గురువారం / Thursday', 'ఆదివారం / Sunday'], correctIndex: 0},
          {id: 'q4', prompt: 'నేడు శనివారం అయితే, రేపు ఏ వారం? / If today is Saturday, what is tomorrow?', emoji: '➡️', options: ['శుక్రవారం / Friday', 'ఆదివారం / Sunday', 'సోమవారం / Monday'], correctIndex: 1},
        ],
      },
    },
  ],
};
