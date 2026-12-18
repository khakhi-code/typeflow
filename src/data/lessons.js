// Progressive touch-typing curriculum: 10 Beginner, 10 Intermediate, 10 Advanced (30 total).
// Each lesson includes `texts` (multiple practice passages) so learners can switch texts within a lesson.

function buildTenPassages(primary, extra1, extra2) {
  const base = [primary, extra1, extra2].filter(Boolean)
  const out = [...base]
  const pool = base.join(' ').split(/\s+/).filter(Boolean)

  // Generate additional distinct, deterministic practice variations from the lesson's own vocabulary/keys
  for (let variant = out.length; variant < 10; variant++) {
    const rotated = pool.map((_, i) => pool[(i * (variant + 2) + variant) % pool.length])
    // Keep passage length comfortable (~12-18 tokens) and avoid duplicating existing passages
    const slice = rotated.slice(0, Math.min(16, Math.max(10, pool.length))).join(' ')
    out.push(slice)
  }
  return out
}

function withTexts(lesson, extra1, extra2) {
  return {
    ...lesson,
    texts: buildTenPassages(lesson.text, extra1, extra2),
  }
}

export const LESSONS = [
  // ---------------- BEGINNER (10 lessons) ----------------
  withTexts(
    {
      id: 1, tier: 'Beginner', title: 'Introduction to the Keyboard',
      description: 'Get comfortable with the keyboard layout and learn the home row position where your fingers always return.',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
      text: 'a s d f j k l ; a s d f j k l ; f j f j d k d k s l s l a ; a ;',
      wpmReq: 8, accuracyReq: 80, focus: 'Left hand: A S D F · Right hand: J K L ;',
    },
    'f f j j d d k k s s l l a a ; ; f j d k s l a ; f d s a j k l ;',
    'a j s k d l f ; a j s k d l f ; f j f j a ; a ; s l s l d k d k',
  ),
  withTexts(
    {
      id: 2, tier: 'Beginner', title: 'Home Row: ASDF & JKL;',
      description: 'Anchor your left fingers on A S D F and your right fingers on J K L ;. Type without looking at the keys.',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
      text: 'asdf jkl; asdf jkl; fdsa ;lkj asdf jkl; fdsa ;lkj a s d f j k l ;',
      wpmReq: 10, accuracyReq: 85, focus: 'Keep fingers resting on the home row',
    },
    'asdf ;lkj fdsa jkl; asdf jkl; fdsa ;lkj aa ss dd ff jj kk ll ;;',
    'fjfj dkdk slsl a;a; asdf jkl; fjfj dkdk slsl a;a; fdsa ;lkj',
  ),
  withTexts(
    {
      id: 3, tier: 'Beginner', title: 'Left Hand Reach: E & R',
      description: 'Reach up with your left hand to type E and R, then return to the home row.',
      targetKeys: ['a', 's', 'd', 'f', 'e', 'r'],
      text: 'dad sad dad sad era era red red a f d s a f d s r e r e s d f a',
      wpmReq: 12, accuracyReq: 85, focus: 'E and R are typed by the left middle and index fingers',
    },
    'dear fear read feed seed reed deaf leaf area dare fare rare',
    'red dress fed deer free reed safe sea era ear are far',
  ),
  withTexts(
    {
      id: 4, tier: 'Beginner', title: 'Right Hand Reach: I & O',
      description: 'Reach up with your right hand to type I and O, then return home.',
      targetKeys: ['j', 'k', 'l', ';', 'i', 'o'],
      text: 'jik okl jik okl oi oi klik jl ;o ;o lik jok ilo kjo ;l',
      wpmReq: 12, accuracyReq: 85, focus: 'I and O are typed by the right middle and ring fingers',
    },
    'oil kid lid look soil foil boil coil joke folk silk milk',
    'jok ilo kil oik oil look like kid lid old sold fold',
  ),
  withTexts(
    {
      id: 5, tier: 'Beginner', title: 'Home Row Combinations',
      description: 'Mix left and right home row keys in short combinations to build rhythm.',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
      text: 'ad jk sf l; dj ks fa ;l ad jk sf l; fjdk sl; ajsd klf;',
      wpmReq: 15, accuracyReq: 88, focus: 'Alternate hands smoothly and keep a steady rhythm',
    },
    'ask lad fad jak flask salad falls lass asks dad had',
    'ja ka la ;a fa da sa aa jkl; asdf fjdk sl;a dksj fl;a',
  ),
  withTexts(
    {
      id: 6, tier: 'Beginner', title: 'Basic Real Words',
      description: 'Type simple real words using only the keys you have learned so far.',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';', 'e', 'r', 'i', 'o'],
      text: 'dad sad sad dad era era red red air air fair fair less less sell sell',
      wpmReq: 15, accuracyReq: 88, focus: 'Read the whole word before you type it',
    },
    'side ride life like door floor road load deal real feel seal',
    'kids read old books; dads sell fair silk; a leaf falls',
  ),
  withTexts(
    {
      id: 7, tier: 'Beginner', title: 'Spacebar & Rhythm',
      description: 'Learn to use your thumb for the spacebar without breaking your rhythm.',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ' ', 'e', 'r', 'i', 'o'],
      text: 'a s d f j k l ; a s d f j k l ; dad sad fair era red oil ink',
      wpmReq: 18, accuracyReq: 90, focus: 'Use your thumb lightly for the spacebar',
    },
    'red leaf old road fair deal side door safe life real feel',
    'a kid likes a red bike; a dad reads a fair book',
  ),
  withTexts(
    {
      id: 8, tier: 'Beginner', title: 'Center Keys: G & H',
      description: 'Stretch your index fingers inward to hit G and H, then snap back to F and J.',
      targetKeys: ['f', 'g', 'h', 'j'],
      text: 'fgf jhj fgf jhj glad half high sigh flag glass flash laugh',
      wpmReq: 18, accuracyReq: 88, focus: 'Left index types G; right index types H',
    },
    'gh gh fg jh high hill hall fall glad had has she he',
    'she had a high glass; half a flag fell; he laughs',
  ),
  withTexts(
    {
      id: 9, tier: 'Beginner', title: 'Top Center Keys: T & Y',
      description: 'Reach up and inward with your index fingers for T and Y.',
      targetKeys: ['f', 't', 'j', 'y'],
      text: 'ftf jyj ftf jyj try yet toy day say stay tray play style',
      wpmReq: 18, accuracyReq: 88, focus: 'Left index reaches T; right index reaches Y',
    },
    'today yesterday they that this style story early ready',
    'try to stay steady today; they say yes to daily study',
  ),
  withTexts(
    {
      id: 10, tier: 'Beginner', title: 'Beginner Review Passage',
      description: 'Combine all beginner keys into smooth, natural phrases.',
      targetKeys: [],
      text: 'a good start helps every day; keep your fingers steady and eyes ahead',
      wpmReq: 20, accuracyReq: 90, focus: 'Stay relaxed and prioritize accuracy over speed',
    },
    'she likes to read early; he stays ready for the daily test',
    'great habits grow slowly; steady practice leads to real skill',
  ),

  // ---------------- INTERMEDIATE (10 lessons) ----------------
  withTexts(
    {
      id: 11, tier: 'Intermediate', title: 'The Top Row: QWERTY',
      description: 'Learn Q W E R T and Y U I O P. Reach up from the home row and return immediately.',
      targetKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      text: 'qwerty qwerty uiop uiop word work type type quiet quiet power',
      wpmReq: 20, accuracyReq: 90, focus: 'Reach up, strike, and return to home row',
    },
    'write paper quite true pour your route output quote tower',
    'we type our true story with quiet power and pure focus',
  ),
  withTexts(
    {
      id: 12, tier: 'Intermediate', title: 'The Bottom Row: ZXCV & BNM',
      description: 'Learn Z X C V and B N M , . / from the home row.',
      targetKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
      text: 'zxcv zxcv bnm, bnm, can van man ban can van man, z x c v b n m',
      wpmReq: 20, accuracyReq: 90, focus: 'Reach down carefully to the bottom row',
    },
    'calm zebra box next cave move vine name menu moon beam',
    'max can move seven boxes; ben came back from the cave.',
  ),
  withTexts(
    {
      id: 13, tier: 'Intermediate', title: 'Capital Letters',
      description: 'Use the left shift for right-hand letters and the right shift for left-hand letters.',
      targetKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L'],
      text: 'Ada Ada Sam Sam Fred Fred Jake Jake Alice Alice Bob Bob Carol Carol',
      wpmReq: 22, accuracyReq: 90, focus: 'Pinkie on Shift, letter with the opposite hand',
    },
    'London Paris Tokyo Cairo Lahore Karachi Islamabad Dhaka',
    'Monday Tuesday Wednesday Thursday Friday Saturday Sunday',
  ),
  withTexts(
    {
      id: 14, tier: 'Intermediate', title: 'The Shift Key & Symbols',
      description: 'Combine Shift with punctuation to type symbols like ! ? : and ".',
      targetKeys: ['!', '?', ':', '"', '(', ')'],
      text: 'Wow! Really? Yes: "Hello" (ok) Wow! Really? Yes: "Hello" (ok)',
      wpmReq: 22, accuracyReq: 90, focus: 'Hold Shift with the pinkie while the other hand types',
    },
    'Wait! Who is there? "It is me," she said. Note: (check twice!)',
    'Ready? Let us begin! "Focus on accuracy," the coach wrote.',
  ),
  withTexts(
    {
      id: 15, tier: 'Intermediate', title: 'The Numbers Row',
      description: 'Reach up to the number row and build familiarity with all ten digits.',
      targetKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      text: '1234567890 1234567890 2026 42 100 365 1234 5678 9012',
      wpmReq: 22, accuracyReq: 90, focus: 'Numbers sit directly above the top letter row',
    },
    '10 25 38 49 56 67 74 82 91 100 2026 1995 3040 8800',
    'Room 402 opens at 09:30 with 15 seats and 28 laptops.',
  ),
  withTexts(
    {
      id: 16, tier: 'Intermediate', title: 'Basic Punctuation',
      description: 'Practice commas, periods, apostrophes and question marks in natural sentences.',
      targetKeys: [',', '.', "'", '?', '!'],
      text: "I said, 'Wait!' Is it time? Yes, it is. Don't stop. Wow! Let's go.",
      wpmReq: 25, accuracyReq: 90, focus: 'Punctuation follows the word with no space before it',
    },
    "It's a sunny morning, isn't it? Yes, we're ready to start!",
    "Don't rush; take your time, breathe, and watch your accuracy.",
  ),
  withTexts(
    {
      id: 17, tier: 'Intermediate', title: 'Common Letter Combinations',
      description: 'Drill high-frequency English bigrams like th, he, in, er, an, re, and on.',
      targetKeys: [],
      text: 'the there their then them other another into under over never every',
      wpmReq: 26, accuracyReq: 91, focus: 'Roll smoothly through common letter pairs',
    },
    'thing think thank through thought those these within without',
    'starting working learning thinking reading writing running',
  ),
  withTexts(
    {
      id: 18, tier: 'Intermediate', title: 'Common Words & Sentences',
      description: 'Bring everything together with short, everyday sentences.',
      targetKeys: [],
      text: 'The quick brown fox jumps over the lazy dog. Practice makes progress every single day.',
      wpmReq: 28, accuracyReq: 92, focus: 'Focus on fluid, continuous motion',
    },
    'Small daily habits create lasting results over time.',
    'Keep your shoulders relaxed and let your fingers glide.',
  ),
  withTexts(
    {
      id: 19, tier: 'Intermediate', title: 'Error Reduction Drill',
      description: 'Slow down just enough to eliminate double-strikes and missed spaces.',
      targetKeys: [],
      text: 'clarity precedes speed; every clean keystroke builds reliable muscle memory.',
      wpmReq: 26, accuracyReq: 95, focus: 'Aim for zero backspaces on every line',
    },
    'steady hands and calm focus prevent careless typing mistakes.',
    'read one word ahead while your fingers finish the current word.',
  ),
  withTexts(
    {
      id: 20, tier: 'Intermediate', title: 'Intermediate Mastery Check',
      description: 'Type a balanced paragraph with capitals, punctuation, and mixed rows.',
      targetKeys: [],
      text: 'Learning to type well saves hours every week. When you stop looking down at your hands, writing becomes effortless and natural.',
      wpmReq: 30, accuracyReq: 92, focus: 'Maintain consistent rhythm across sentences',
    },
    'Good posture, steady breathing, and daily practice turn beginners into confident typists.',
    'Every word you type cleanly reinforces the map of the keyboard in your mind.',
  ),

  // ---------------- ADVANCED (10 lessons) ----------------
  withTexts(
    {
      id: 21, tier: 'Advanced', title: 'Long Paragraphs',
      description: 'Sustain accuracy and rhythm over a longer passage of text.',
      targetKeys: [],
      text: 'Typing is a skill that rewards patience and consistency. When you practice every day, your fingers gradually learn where each key lives without you having to think about it. This is called muscle memory, and it is the foundation of touch typing.',
      wpmReq: 35, accuracyReq: 94, focus: 'Maintain posture and rhythm for the whole passage',
    },
    'Fluency at the keyboard frees your attention for deeper thinking. Instead of hunting for letters, you can focus on structure, clarity, and ideas while your hands keep pace effortlessly.',
    'Consistent ten-minute sessions outperform occasional marathons. Over weeks of calm practice, both your speed and your confidence rise together.',
  ),
  withTexts(
    {
      id: 22, tier: 'Advanced', title: 'Difficult & Long Words',
      description: 'Tackle long and unusual words that slow most typists down.',
      targetKeys: [],
      text: 'accommodate conscientious meticulous perseverance idiosyncrasy quintessential incomprehensible',
      wpmReq: 35, accuracyReq: 92, focus: 'Break long words into smaller syllable chunks',
    },
    'entrepreneurship acknowledgeable miscellaneous extraordinary characteristic accountability',
    'unbelievable rhythm psychological architecture synchronization responsibility',
  ),
  withTexts(
    {
      id: 23, tier: 'Advanced', title: 'Programming & Shifted Symbols',
      description: 'Master shifted symbols used in code and technical writing.',
      targetKeys: ['@', '#', '$', '%', '^', '&', '*', '_', '+', '=', '{', '}'],
      text: 'user@example.com #tag $100 50% 2^3 a&b a*b name_var a+b a=b {key: value}',
      wpmReq: 35, accuracyReq: 92, focus: 'Learn symbol locations by muscle memory',
    },
    'const total = (price * qty) - discount; // 15% off -> $42.50',
    'if (status === "ok" && count >= 10) { return [id, name]; }',
  ),
  withTexts(
    {
      id: 24, tier: 'Advanced', title: 'Numbers & Punctuation Mix',
      description: 'Mix digits and punctuation the way real data and reports do.',
      targetKeys: [],
      text: 'Order #4821 totals $1,024.50 (tax 8.25%). Call 555-0199 by 5:30 p.m.!',
      wpmReq: 38, accuracyReq: 92, focus: 'Keep your eyes on the text, not the number row',
    },
    'Invoice #9034: 12 items @ $19.95 = $239.40; due 12/31/2026.',
    'Flight PK-304 departs Gate B-12 at 07:45 with 184 passengers.',
  ),
  withTexts(
    {
      id: 25, tier: 'Advanced', title: 'High-Speed Burst Training',
      description: 'Push your WPM with a fast, focused drill of familiar words.',
      targetKeys: [],
      text: 'speed speed faster faster quick quick rapid rapid swift swift rush rush dash dash sprint sprint',
      wpmReq: 50, accuracyReq: 92, focus: 'Relax your hands and let speed build naturally',
    },
    'light bright right night sight might tight flight height weight',
    'move flow grow glow show slow know throw follow window',
  ),
  withTexts(
    {
      id: 26, tier: 'Advanced', title: 'Precision & Zero-Error Drill',
      description: 'Slow down and aim for a near-perfect result.',
      targetKeys: [],
      text: 'precision precision accuracy accuracy careful careful exact exact steady steady steady',
      wpmReq: 32, accuracyReq: 98, focus: 'Zero errors is the primary goal here',
    },
    'measure twice, type once; clean keystrokes beat frantic corrections.',
    'calm rhythm produces exact results under every condition.',
  ),
  withTexts(
    {
      id: 27, tier: 'Advanced', title: 'Business & Email Writing',
      description: 'Practice clear, professional correspondence at high speed.',
      targetKeys: [],
      text: 'Hello Team, please find the updated schedule attached for Monday morning. Let me know if any adjustments are needed before noon.',
      wpmReq: 42, accuracyReq: 94, focus: 'Flow smoothly through greetings and formal phrasing',
    },
    'Thank you for sending the proposal promptly. We have reviewed all three options and would like to schedule a brief call on Thursday.',
    'Best regards, please confirm your availability for the 2:00 p.m. review session so we can finalize the project milestones.',
  ),
  withTexts(
    {
      id: 28, tier: 'Advanced', title: 'Quotes & Literature',
      description: 'Type expressive prose with varied punctuation and cadence.',
      targetKeys: [],
      text: 'Simplicity is about subtracting the obvious and adding the meaningful. Good habits, once formed, carry you forward effortlessly.',
      wpmReq: 44, accuracyReq: 94, focus: 'Match your typing cadence to natural sentence phrasing',
    },
    'We are what we repeatedly do. Excellence, then, is not an act, but a steady habit built one day at a time.',
    'Patience and persistence conquer obstacles that speed alone can never overcome.',
  ),
  withTexts(
    {
      id: 29, tier: 'Advanced', title: 'Technical Documentation',
      description: 'Type technical terms, hyphenated words, and inline references cleanly.',
      targetKeys: [],
      text: 'Configure the client-side cache, verify read-only permissions, and run the end-to-end test suite before deploying to production.',
      wpmReq: 45, accuracyReq: 94, focus: 'Watch hyphens, parentheses, and technical vocabulary',
    },
    'Ensure environment variables remain private, validate user input on the server, and log errors without exposing sensitive tokens.',
    'A well-structured API returns predictable status codes, clear error messages, and consistent JSON payloads.',
  ),
  withTexts(
    {
      id: 30, tier: 'Advanced', title: 'Professional Typing Challenge',
      description: 'A realistic workplace passage combining words, numbers and punctuation.',
      targetKeys: [],
      text: 'Dear Team: The Q3 report is due Friday, October 9th. Please review the attached spreadsheet (v2.4), confirm the figures in column D, and email your notes to director@example.com before 4:00 p.m. Thank you for your prompt attention.',
      wpmReq: 48, accuracyReq: 95, focus: 'Type like it is a real deadline',
    },
    'Summary for 2026-Q4: Total throughput rose 18.5% (from 4,200 to 4,977 units/hr), while error rates dropped below 0.4%. Great work, everyone!',
    'Final checklist: 1) Verify backups, 2) Confirm SSL renewal, 3) Publish release notes (v3.1.0), and 4) Notify support@example.com.',
  ),
]

export const TIERS = ['Beginner', 'Intermediate', 'Advanced']

export function getLesson(id) {
  return LESSONS.find((l) => l.id === id)
}

export function isLessonUnlocked(id, completed) {
  if (id === 1) return true
  return Boolean(completed[id - 1])
}
