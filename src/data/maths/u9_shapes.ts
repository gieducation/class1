import {UnitLesson} from '../../types/curriculum';

export const u9_shapes: UnitLesson = {
  id: 'ma-u9',
  subject: 'maths',
  number: 'Unit 9',
  title: 'మన చుట్టూ ఉన్న ఆకారాలు / Shapes Around Us',
  subtitle: '3D ఆకారాలు, దొర్లు-జారు వస్తువులు & నమూనాలు / 3D Shapes, Roll-Slide Objects & Patterns',
  month: 'Mar',
  pages: 'Pages 185–193',
  focusBadge: 'ఆకారాలు · నమూనాలు · Shapes',
  lang: 'te-IN',
  steps: [
    {
      id: 'match',
      label: '3D ఆకారాలు / 3D Shapes',
      emoji: '🎲',
      block: {
        type: 'match',
        title: 'వస్తువును దాని ఆకారంతో జతపరచండి / Match Objects with 3D Shapes',
        instruction: 'ప్రతి వస్తువు ఏ 3D ఆకారాన్ని పోలి ఉంటుందో కలపండి. / Match each object with the 3D shape it looks like.',
        pairs: [
          {id: 's1', left: 'బంతి / Ball', right: 'గోళం / Sphere', leftEmoji: '⚽'},
          {id: 's2', left: 'పాచిక / Dice', right: 'ఘనం / Cube', leftEmoji: '🎲'},
          {id: 's3', left: 'పుస్తకం / Book', right: 'దీర్ఘఘనం / Cuboid', leftEmoji: '📘'},
          {id: 's4', left: 'ఐస్‌క్రీం కోన్ / Ice cream cone', right: 'శంఖువు / Cone', leftEmoji: '🍦'},
        ],
      },
    },
    {
      id: 'sort',
      label: 'దొర్లు & జారు / Roll & Slide',
      emoji: '🎢',
      block: {
        type: 'sort',
        title: 'దొర్లుతాయి · జారుతాయి · రెండూ / Roll · Slide · Both',
        instruction: 'వస్తువును జార్చితే ఎలా కదులుతుందో సరిగ్గా వేరు చేయండి. / Sort each object by how it moves on a slope.',
        buckets: [
          {id: 'roll', label: 'దొర్లుతాయి / Roll', hint: 'గుండ్రనివి / Round'},
          {id: 'slide', label: 'జారుతాయి / Slide', hint: 'చదునైనవి / Flat'},
          {id: 'both', label: 'రెండూ / Both', hint: 'గుండ్రం + చదును / Round + Flat'},
        ],
        items: [
          {id: '1', label: 'బంతి / Ball', bucketId: 'roll', emoji: '⚽'},
          {id: '2', label: 'పుస్తకం / Book', bucketId: 'slide', emoji: '📘'},
          {id: '3', label: 'నాణెం / Coin', bucketId: 'both', emoji: '🪙'},
          {id: '4', label: 'నారింజ / Orange', bucketId: 'roll', emoji: '🍊'},
          {id: '5', label: 'పెట్టె / Box', bucketId: 'slide', emoji: '📦'},
          {id: '6', label: 'డబ్బా / Tin can', bucketId: 'both', emoji: '🥫'},
        ],
      },
    },
    {
      id: 'patterns',
      label: 'నమూనాలు & రైలు / Patterns & Train',
      emoji: '🚂',
      block: {
        type: 'patterns',
        title: 'నమూనాలను పూర్తి చేయండి / Complete the Patterns',
        instruction: 'తర్వాత వచ్చే సరైన అంకె లేదా గుర్తును ఎంచుకోండి. / Pick the number or shape that comes next.',
        items: [
          {id: 'pt1', prompt: 'ఆకారాల నమూనా / Shape pattern:', sequence: ['🔴', '🟡', '🔴', '🟡', '?'], options: ['🔴', '🟡', '🔵'], correctIndex: 0},
          {id: 'pt2', prompt: '10ల గంతుల రైలు / Skip-count by 10s train:', sequence: ['10', '20', '30', '40', '?'], options: ['45', '50', '60'], correctIndex: 1},
          {id: 'pt3', prompt: 'వరుస సంఖ్యలు / Numbers in order:', sequence: ['15', '16', '17', '18', '?'], options: ['19', '20', '14'], correctIndex: 0},
          {id: 'pt4', prompt: '2ల లెక్క / Skip-count by 2s:', sequence: ['10', '12', '14', '?'], options: ['15', '16', '18'], correctIndex: 1},
          {id: 'pt5', prompt: 'వెనక్కి లెక్కింపు / Backward counting:', sequence: ['87', '86', '85', '?'], options: ['84', '88', '83'], correctIndex: 0},
          {id: 'pt6', prompt: 'వెనక్కి లెక్కింపు / Backward counting:', sequence: ['48', '47', '46', '?'], options: ['49', '45', '44'], correctIndex: 1},
        ],
      },
    },
  ],
};
