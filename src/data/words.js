// Word banks used across practice modes. Kept intentionally varied so sessions
// never feel repetitive.

export const COMMON_WORDS = `the be to of and a in that have I it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us` .split(' ')

export const DIFFICULT_WORDS = `accommodate acknowledgeadelphia aquifer bureaucrat camouflage chassis colossus conscientious consecutive decipher deference diligent embarrass epitome exquisite facade fiscal glyph hierarchy idiosyncrasy jeopardy kaleidoscope labyrinth lacquer meticulous negligible notorious obscure omnipotent paradigm parchment perseverance façade quaint queue recessive resilient rhetoric intricate silhouette succinct synonymous tenacious transfusion unassuming ubiquitous vernacular whimsical xenon yearning zephyr` .split(' ')

export const LONG_WORDS = `adventurous astonishing bewildering complimentary consequential counterintuitive decentralized extraordinary flabbergasting.githubusercontent incomprehensible industriousness juxtaposition kindergarten-like magnificent mesmerize multifaceted notwithstanding ostentatious picturesque quintessential remarkable sentimental straightforward tremendous understanding versatile waterfalling xenobiotic yesterday's zestful` .split(' ')

export const MISSPELLED_WORDS = `absence exacerbate accommodate achievement awkward beginning believe calendar catalogue ceiling committee conscience convenient crucial decision definite desperate diphtheria embarrass environment existence approximately familiar finally fluorescent foreign government grammar guarantee harass independent indispensable intelligence interrupt irresistible judgment laboratory leisure liaison maintenance millennium miniature minute necessary noticeable occurrence omission original outrageous parliament pastime persistent questionnaire receive recommend reference refrigerator rhythm ridiculous sincere slightly succeed supersede surprise tongue twelfth Tuesday vacuum vehicle Wednesday weird welfare writing` .split(' ')

export const CAPITALIZATION_WORDS = `London Paris Tokyo Berlin Moscow Canada Mexico Brazil Egypt Japan India China Friday Monday January December Christmas Easter Shakespeare Einstein Napoleon Picasso Beethoven Instagram Microsoft Google Amazon NASA UNESCO HTML CSS JavaScript TypeScript Monday morning Central Park Golden Gate Bridge United States Atlantic Ocean Mount Everest Sahara Desert Pacific Rim` .split(' ')

export const PUNCTUATION_SENTENCES = [
  'Wait, what? I said, "Let\'s go!"',
  'She paused, then whispered: "It\'s time."',
  'Buy milk, eggs, bread; and don\'t forget the coffee!',
  'The meeting starts at 9:30 a.m. — please be on time.',
  '"I can\'t believe it," he said, shaking his head.',
  'Numbers: 42, 1,024; 3.14; and 7!',
  'Wow! That was incredible, wasn\'t it?',
  'Dear Sir/Madam: Your order (#4821) has shipped.',
  'We\'ll meet at 5 p.m. (sharp) — bring the docs!',
  'One small step; one giant leap for mankind.',
]

export const PROGRAMMING_WORDS = `array async await boolean break cache callback class closure component constant constructor continue database debugger default delete destructuring dictionary document element export extends fetch filter final function getter hooks import index interface iterate javascript json key lambda let loop map module mutation null object operator package parameter promise prototype public query reducer ref return runtime scope setter spreadsheet statement string struct style switch syntax template ternary this throw try typescript undefined variable void while yield` .split(' ')

export const SPECIAL_CHARS = `! @ # $ % ^ & * ( ) _ + - = { } [ ] | \\ : ; " ' < > , . ? / ~ \`` .split(' ')

export const COMMON_PHRASES = [
  'the quick brown fox jumps over the lazy dog',
  'practice makes progress not perfection',
  'every keystroke brings you closer to mastery',
  'focus on accuracy and the speed will follow',
  'a journey of a thousand keystrokes begins with one key',
  'keep your fingers on the home row',
  'type with rhythm and confidence every day',
  'small consistent practice beats rare long sessions',
]

export const PARAGRAPHS = [
  `Typing is a skill that rewards patience and consistency. When you practice every day, your fingers gradually learn where each key lives without you having to think about it. This is called muscle memory, and it is the foundation of touch typing. At first the process feels slow and deliberate, but after a few weeks the rhythm becomes natural and your speed increases almost without effort.`,
  `The modern world runs on written communication. From emails and reports to code and messages, the ability to type quickly and accurately saves time and reduces frustration. Learning to type with all ten fingers is not difficult, but it does require a willingness to unlearn old habits. The rewards, however, are well worth the effort for students, professionals, and anyone who spends time at a keyboard.`,
  `Good posture matters when you type. Sit up straight with your feet flat on the floor and your wrists relaxed. Keep your eyes on the screen rather than the keys, and trust your fingers to find their way. Short, frequent practice sessions are more effective than occasional long ones because they keep your mind fresh and your movements precise.`,
  `Numbers can be the trickiest part of typing because they sit far from the home row. With regular practice, however, reaching for the number row becomes second nature. Try typing sequences of increasing length, then mix digits with punctuation to simulate real-world data entry. Accuracy always comes before speed, so correct errors calmly and keep a steady rhythm.`,
  `Technology changes quickly, but the fundamentals of typing remain the same. Whether you are writing an essay, composing an email, or building software, the keyboard is your primary tool. Treat it with care and learn its layout well. A few minutes of focused practice each day can transform the way you work and open doors to new opportunities.`,
]

export const SENTENCES = [
  'The sun rose slowly over the quiet little town.',
  'She opened the window to let in the morning air.',
  'A single idea can change the course of a life.',
  'We walked along the river until the light faded.',
  'His notebook was filled with sketches and plans.',
  'Every morning begins with a fresh opportunity.',
  'The old clock on the wall had stopped at noon.',
  'They shared a meal and told stories late into the night.',
  'Rain tapped gently against the kitchen window.',
  'The garden had grown wild during the long summer.',
]

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

export function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
