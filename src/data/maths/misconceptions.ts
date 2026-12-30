import {MisconceptionPoster} from '../../types/curriculum';

export const MATHS_MISCONCEPTIONS: MisconceptionPoster[] = [
  {
    id: 'ma-misc-1',
    subject: 'maths',
    subjectLabel: 'గణితంతో గమ్మత్తు / Maths Fun',
    question: '20 నుండి 10 వరకు వెనక్కి లెక్కించినప్పుడు, 15 కు ముందు వచ్చే సంఖ్య ఏది? / When counting backward from 20 to 10, which number comes before 15?',
    visualHint: '20, 19, 18, 17, 16, 15, ...',
    options: [
      {label: 'A', text: '16', pct: 53.1, isCorrect: true},
      {label: 'B', text: '14', pct: 36.8},
      {label: 'C', text: '17', pct: 5.6},
    ],
    mistakeSummary: '36.8% మంది పిల్లలు ముందుకు లెక్కింపు ఆలోచించి "14" అని తప్పు పెట్టారు. / 36.8% of children thought of counting forward and wrongly picked "14".',
    explanation: 'మనం 20 → 10 వెనక్కి లెక్కిస్తున్నాము కాబట్టి 15 చెప్పడానికి ముందు "16" వస్తుంది! / Since we are counting backward from 20 to 10, "16" comes right before 15!',
    correctionTips: [
      'తరగతిలో 20 నుండి 10 వరకు ఒక్కో అడుగు వెనక్కి వేస్తూ గట్టిగా లెక్కించండి. / Count aloud backward from 20 to 10, taking one step back each time.',
      'ప్రశ్నలో "వెనక్కి" అనే పదాన్ని ముందుగా గుర్తించమని చెప్పండి. / Ask children to spot the word "backward" in the question first.',
    ],
  },
  {
    id: 'ma-misc-2',
    subject: 'maths',
    subjectLabel: 'గణితంతో గమ్మత్తు / Maths Fun',
    question: 'నంబర్ స్ట్రిప్ సహాయంతో లెక్కించండి / Solve using the number strip: 74 − 5 = ?',
    visualHint: '68 · 69 · 70 · 71 · 72 · 73 · 74',
    options: [
      {label: 'A', text: '69', pct: 61.5, isCorrect: true},
      {label: 'B', text: '70', pct: 15.1},
      {label: 'C', text: '78', pct: 13.4},
    ],
    mistakeSummary: '15.1% మంది "74" ను కూడా ఒక గంతుగా లెక్కించి 70 అని పొరపడ్డారు. / 15.1% counted "74" itself as one jump and mistakenly got 70.',
    explanation: 'తీసివేత చేసేటప్పుడు 74 దగ్గర వేలు ఉంచి 5 అడుగులు వెనక్కి గెంతాలి: 73 (1), 72 (2), 71 (3), 70 (4), 69 (5). / To subtract, keep a finger on 74 and jump 5 steps back: 73 (1), 72 (2), 71 (3), 70 (4), 69 (5).',
    correctionTips: [
      'స్టార్ట్ చేసే అంకె దగ్గర "సున్నా" గంతు అని చెప్పి, పక్క అంకె నుండి 1, 2, 3, 4, 5 అని లెక్కించండి. / Say the starting number is "zero" jumps, then count 1, 2, 3, 4, 5 from the next number back.',
    ],
  },
  {
    id: 'ma-misc-3',
    subject: 'maths',
    subjectLabel: 'గణితంతో గమ్మత్తు / Maths Fun',
    question: 'ఈ క్రింది వాటిలో ఏ వస్తువు జారుతుంది? / Which of these objects slides?',
    visualHint: '📘 పుస్తకం / Book · ⚽ బంతి / Ball · 🍊 నారింజ / Orange',
    options: [
      {label: 'A', text: 'పుస్తకం / Book', pct: 54, isCorrect: true},
      {label: 'B', text: 'బంతి / Ball', pct: 42},
      {label: 'C', text: 'నారింజ / Orange', pct: 3},
    ],
    mistakeSummary: '42% మంది విద్యార్థులు "దొర్లడం" మరియు "జారడం" మధ్య గందరగోళ పడ్డారు. / 42% of students got confused between "roll" and "slide".',
    explanation: 'పుస్తకం ఉపరితలం చదునుగా ఉంటుంది కాబట్టి జారుతుంది. బంతి, నారింజ గుండ్రంగా ఉంటాయి కాబట్టి దొర్లుతాయి. / A book has a flat surface, so it slides. A ball and an orange are round, so they roll.',
    correctionTips: [
      'బల్లపై పుస్తకం మరియు బంతిని పెట్టి ప్రత్యక్షంగా వదిలి చూడండి. / Place a book and a ball on a desk and test how they move.',
      'చదునైన తలం = జారుతుంది · గుండ్రని తలం = దొర్లుతుంది అని గుర్తుపెట్టించండి. / Remember: flat surface = slides · round surface = rolls.',
    ],
  },
];
