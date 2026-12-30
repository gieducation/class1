import {UnitLesson} from '../../types/curriculum';

export const u7_measure: UnitLesson = {
  id: 'ma-u7',
  subject: 'maths',
  number: 'Unit 7',
  title: 'మనం కొలుద్దాం / Let us Measure',
  subtitle: 'పొడవు, బరువు మరియు పరిమాణం / Length, Weight & Capacity',
  month: 'Jan',
  pages: 'Pages 171–176',
  focusBadge: 'కొలతలు · బరువు · Measure',
  lang: 'te-IN',
  steps: [
    {
      id: 'length',
      label: 'పొడవు కొలతలు / Length',
      emoji: '📏',
      block: {
        type: 'match',
        title: 'సాంప్రదాయ కొలతలను జతపరచండి / Match Traditional Measures',
        instruction: 'ఇంగ్లీష్ మరియు తెలుగు కొలతల పేర్లను కలపండి. / Match each English measure with its Telugu name.',
        pairs: [
          {id: 'l1', left: 'Cubit', right: 'మూర', leftEmoji: '💪'},
          {id: 'l2', left: 'Finger span', right: 'బెత్త', leftEmoji: '✋'},
          {id: 'l3', left: 'Hand span', right: 'జాన', leftEmoji: '🖐️'},
          {id: 'l4', left: 'Foot span', right: 'అడుగు', leftEmoji: '🦶'},
        ],
      },
    },
    {
      id: 'weight',
      label: 'బరువు & తేలిక / Heavy & Light',
      emoji: '⚖️',
      block: {
        type: 'sort',
        title: 'బరువైనవి & తేలికైనవి వేరు చేయండి / Sort Heavy & Light Objects',
        instruction: 'ప్రతి వస్తువును సరైన బుట్టలో వేయండి. / Put each object in the right basket.',
        buckets: [
          {id: 'heavy', label: 'బరువు / Heavy', hint: 'ఎత్తడం కష్టం / Hard to lift'},
          {id: 'light', label: 'తేలిక / Light', hint: 'సులభంగా ఎత్తవచ్చు / Easy to lift'},
        ],
        items: [
          {id: '1', label: 'పుచ్చకాయ / Watermelon', bucketId: 'heavy', emoji: '🍉'},
          {id: '2', label: 'ఈక / Feather', bucketId: 'light', emoji: '🪶'},
          {id: '3', label: 'ఏనుగు / Elephant', bucketId: 'heavy', emoji: '🐘'},
          {id: '4', label: 'ఆకు / Leaf', bucketId: 'light', emoji: '🍃'},
          {id: '5', label: 'ఇటుక / Brick', bucketId: 'heavy', emoji: '🧱'},
          {id: '6', label: 'బెలూన్ / Balloon', bucketId: 'light', emoji: '🎈'},
        ],
      },
    },
    {
      id: 'quiz',
      label: 'చిన్న పరీక్ష / Mini Quiz',
      emoji: '❓',
      block: {
        type: 'quiz',
        title: 'పొడవు, బరువు & పరిమాణం క్విజ్ / Length, Weight & Capacity Quiz',
        questions: [
          {id: 'q1', prompt: 'బకెట్ & గ్లాసు — దేనిలో నీళ్లు ఎక్కువ పడతాయి? / Bucket & Glass — which holds more water?', emoji: '🪣', options: ['బకెట్ / Bucket', 'గ్లాసు / Glass'], correctIndex: 0},
          {id: 'q2', prompt: 'పుచ్చకాయ & కాగితం — ఏది ఎక్కువ బరువుగా ఉంటుంది? / Watermelon & Paper — which is heavier?', emoji: '⚖️', options: ['పుచ్చకాయ / Watermelon', 'కాగితం / Paper'], correctIndex: 0},
          {id: 'q3', prompt: 'చెంచా & కప్పు — దేనిలో తక్కువ పాలు పడతాయి? / Spoon & Cup — which holds less milk?', emoji: '🥄', options: ['చెంచా / Spoon', 'కప్పు / Cup'], correctIndex: 0},
          {id: 'q4', prompt: 'నల్లబల్ల పొడవు కొలవడానికి దేనిని వాడతాం? / Which do we use to measure a blackboard?', emoji: '🖐️', options: ['జాన / Hand span', 'బకెట్ / Bucket'], correctIndex: 0},
        ],
      },
    },
  ],
};
