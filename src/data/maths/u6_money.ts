import {UnitLesson} from '../../types/curriculum';

export const u6_money: UnitLesson = {
  id: 'ma-u6',
  subject: 'maths',
  number: 'Unit 6',
  title: 'డబ్బు / Money',
  subtitle: 'నాణేలు, నోట్లు, పాఠశాల దుకాణం & చిరుతిళ్ల దుకాణం లెక్కలు / Coins, Notes, School Shop & Snack Shop',
  month: 'Jan',
  pages: 'Pages 162–170',
  focusBadge: '₹ నాణేలు · నోట్లు · Coins · Notes',
  lang: 'te-IN',
  steps: [
    {
      id: 'sort',
      label: 'నాణేలు & నోట్లు / Coins & Notes',
      emoji: '💰',
      block: {
        type: 'sort',
        title: 'నాణేలు & నోట్లు వేరు చేయండి / Sort Coins & Notes',
        instruction: 'భారత రూపాయి నాణేలను, కాగితపు నోట్లను వేరుగా ఉంచండి. / Put Indian rupee coins and paper notes in the right baskets.',
        buckets: [
          {id: 'coin', label: 'నాణేలు / Coins', hint: '₹1, ₹2, ₹5, ₹10, ₹20'},
          {id: 'note', label: 'నోట్లు / Notes', hint: '₹10, ₹20, ₹50, ₹100'},
        ],
        items: [
          {id: '1', label: '₹1 నాణెం / coin', bucketId: 'coin', emoji: '🪙'},
          {id: '2', label: '₹50 నోటు / note', bucketId: 'note', emoji: '💵'},
          {id: '3', label: '₹2 నాణెం / coin', bucketId: 'coin', emoji: '🪙'},
          {id: '4', label: '₹100 నోటు / note', bucketId: 'note', emoji: '💵'},
          {id: '5', label: '₹5 నాణెం / coin', bucketId: 'coin', emoji: '🪙'},
          {id: '6', label: '₹20 నోటు / note', bucketId: 'note', emoji: '💵'},
        ],
      },
    },
    {
      id: 'school-shop',
      label: 'పాఠశాల దుకాణం / School Shop',
      emoji: '🏫',
      block: {
        type: 'shop',
        title: 'పాఠశాల దుకాణం / School Shop',
        instruction: 'ధరలను చూసి మొత్తం ఎంత అవుతుందో లెక్కించండి! / Look at the prices and find the total cost!',
        image: '/images/maths/school_shop.jpg',
        catalog: [
          {name: 'పెన్ / Pen', price: 3, emoji: '🖊️'},
          {name: 'షార్పనర్ / Sharpener', price: 5, emoji: '🔪'},
          {name: 'పెన్సిల్ / Pencil', price: 5, emoji: '✏️'},
          {name: 'రబ్బరు / Eraser', price: 5, emoji: '🧽'},
          {name: 'చిక్కీ / Chikki', price: 5, emoji: '🥜'},
          {name: 'కేక్ / Cake', price: 10, emoji: '🧁'},
          {name: 'బెలూన్ / Balloon', price: 2, emoji: '🎈'},
          {name: 'చాక్లెట్ / Chocolate', price: 1, emoji: '🍫'},
        ],
        questions: [
          {prompt: 'ఒక పెన్సిల్ + ఒక రబ్బరు మొత్తం ధర ఎంత? / Total cost of 1 pencil + 1 eraser?', items: ['✏️ ₹5', '🧽 ₹5'], answer: 10},
          {prompt: 'ఒక పెన్ + ఒక బెలూన్ మొత్తం ధర ఎంత? / Total cost of 1 pen + 1 balloon?', items: ['🖊️ ₹3', '🎈 ₹2'], answer: 5},
          {prompt: 'ఒక కేక్ + ఒక చిక్కీ మొత్తం ధర ఎంత? / Total cost of 1 cake + 1 chikki?', items: ['🧁 ₹10', '🥜 ₹5'], answer: 15},
        ],
      },
    },
    {
      id: 'snack-shop',
      label: 'చిరుతిళ్ల దుకాణం / Snack Shop',
      emoji: '🍦',
      block: {
        type: 'shop',
        title: 'చిరుతిళ్ల దుకాణం / Snack Shop',
        instruction: 'మీరు కొన్న వస్తువుల మొత్తం వెల చెప్పండి. / Find the total cost of the items you buy.',
        image: '/images/maths/snack_shop.jpg',
        catalog: [
          {name: 'ఐస్‌క్రీం / Ice cream', price: 10, emoji: '🍦'},
          {name: 'లాలిపాప్ / Lollipop', price: 5, emoji: '🍭'},
          {name: 'చాక్లెట్ / Chocolate', price: 10, emoji: '🍫'},
          {name: 'నోట్‌బుక్ / Notebook', price: 20, emoji: '📓'},
          {name: 'బిస్కెట్లు / Biscuits', price: 10, emoji: '🍪'},
          {name: 'పెన్సిల్ / Pencil', price: 5, emoji: '✏️'},
        ],
        questions: [
          {prompt: 'ఒక ఐస్‌క్రీం + ఒక లాలిపాప్ మొత్తం ఎంత? / Total cost of 1 ice cream + 1 lollipop?', items: ['🍦 ₹10', '🍭 ₹5'], answer: 15},
          {prompt: 'ఒక నోట్‌బుక్ + ఒక పెన్సిల్ మొత్తం ఎంత? / Total cost of 1 notebook + 1 pencil?', items: ['📓 ₹20', '✏️ ₹5'], answer: 25},
          {prompt: 'ఒక చాక్లెట్ + ఒక బిస్కెట్ ప్యాకెట్ మొత్తం ఎంత? / Total cost of 1 chocolate + 1 biscuit pack?', items: ['🍫 ₹10', '🍪 ₹10'], answer: 20},
        ],
      },
    },
    {
      id: 'quiz',
      label: 'సరళ ₹20 క్విజ్ / Sarala ₹20 Quiz',
      emoji: '❓',
      block: {
        type: 'quiz',
        title: 'డబ్బు లెక్కల క్విజ్ / Money Quiz',
        questions: [
          {id: 'q1', prompt: 'సరళ ₹20 కొనుగోలు చేయాలనుకుంది. ఏ జత ₹20 అవుతుంది? / Sarala wants ₹20. Which pair makes ₹20?', emoji: '💵', options: ['₹10 + ₹10', '₹5 + ₹5', '₹10 + ₹5'], correctIndex: 0},
          {id: 'q2', prompt: '₹5 నాణేలు రెండు ఉంటే మొత్తం ఎంత? / Two ₹5 coins make how much?', emoji: '🪙', options: ['₹5', '₹10', '₹15'], correctIndex: 1},
          {id: 'q3', prompt: '₹10 లో ₹3 పెన్ కొంటే ఎంత చిల్లర వస్తుంది? / If you pay ₹10 for a ₹3 pen, how much change is left?', emoji: '🖊️', options: ['₹6', '₹7', '₹8'], correctIndex: 1},
        ],
      },
    },
  ],
};
