export default {
  title: 'Who are you when you’re in love?',
  short: 'Love Style',
  hook: 'Say it or show it? From the first spark to the first fight, 12 either-or moments decide your dating character.',
  intro: 'Do you confess first or wait for a sign? Bring up the hurt right away or sleep on it? Pick the side that is *more you* in 12 dating moments. If you split down the middle, up to 3 tiebreakers settle it. No right answers. Just very revealing ones.',
  seo: 'Free dating style test: how you show love, how fast you move and how you handle a fight. 12 either-or scenes, 8 dating characters, about 4 minutes, no sign-up.',
  peer: 'Jamie',
  q: {
    q1: {
      s: 'First text: “Did you get home okay?”', msg: ['Hey, it’s Jamie from the housewarming!', 'Did you get home okay?'], prompt: 'Your reply',
      a: '(Waits 20 minutes on purpose) Yep, made it! You?', b: 'I was hoping you’d text. Last night was really fun', c: 'Home safe. Two people survived that spicy dip, and I’m one of them', d: 'Yes! Your cat’s called Tofu, right? I need a Tofu photo',
    },
    q2: {
      s: 'A song they sent you', msg: ['I can’t stop playing this song', '[Music] June – 3 AM Corner Store'], prompt: 'After listening',
      a: 'Listened! The second verse is so good. That’s your favourite part, isn’t it?', b: 'Is it just me or is this song about us…? I already named our playlist', c: 'Nice one. (Sends a song of your own and waits to see how they react)', d: 'Side effect: now I want corner-store snacks. This is on you',
    },
    q3: {
      s: 'A reply after three hours', sys: 'Read · no reply for 3 hours', msg: ['Omg sorry, today was chaos'], prompt: 'Three hours later…',
      a: 'All good. Honestly though, I was kind of waiting', b: 'I fossilised a bit. Thanks for digging me up', c: '(Has already written ten scenarios in three hours) Everything okay?', d: '(Replies an hour later) Haha just saw this too',
    },
    q4: {
      s: '“Work was the absolute worst today”', msg: ['Work was the absolute worst today', 'Just say anything'], prompt: 'They need something, anything',
      a: 'I wish I could come over right now. Seriously', b: 'You said sweets help on bad days, right? There’s a slice of cake on its way to your door', c: 'Want me to call? I’d rather hear it in your voice', d: 'Announcing today’s worst moment: yours. Runner-up: me falling up the stairs',
    },
    q5: {
      s: '“What are you up to this weekend?”', msg: ['What are you up to this weekend?'], prompt: 'Weekend plans',
      a: 'Depends on what you’re doing, to be honest', b: 'Busy Saturday… Sunday afternoon is free (both are free)', c: 'That exhibition you wanted to see closes this week', d: 'I already have a list of places for us. One through seven',
    },
    q6: {
      s: 'The night after the first date', sys: 'After the first date · 11:40 PM', msg: ['Had a really good time today', 'Get home safe'], prompt: 'On your way home',
      a: 'Me too. I want to see you again. This week', b: 'I keep replaying today on the way home', c: 'Same, get home safe~ (Leaves the next plan for them to bring up)', d: 'Glad you liked the pasta. Noted: no spicy food for you',
    },
    q7: {
      s: '“Ran into my ex today”', msg: ['Ran into my ex today lol', 'Sooo awkward'], prompt: 'This one stings a little',
      a: '“Haha, really?” Plays it cool, then casually asks what they talked about', b: 'Sends an awkward-turtle meme. “But I’m better company, right?”', c: 'Honestly that bugs me a little. Are you okay?', d: '(Already looking up the ex’s profile) Oh… where?',
    },
    q8: {
      s: '“So what’s your type?”', msg: ['So what’s your type?'], prompt: 'A direct question',
      a: 'Someone whose left eye squints first when they laugh', b: 'Honestly? The person I’m texting right now', c: 'Someone who gives up the last bite of ice cream. Want to interview?', d: 'Tell me yours first',
    },
    q9: {
      s: '“Can we move tomorrow?”', msg: ['I’m so sorry, can we move tomorrow?', 'Something came up'], prompt: 'Plans just changed',
      a: '(Outfit already picked out) That’s okay… you must be really busy', b: 'Of course! Something came up for me too (nothing came up)', c: 'No worries. I’ll move the booking to next week. Eat something today, okay?', d: 'Bummer. When works? Let’s pick a day right now',
    },
    q10: {
      s: 'A cat photo at 1 AM', sys: '1:12 AM', msg: ['Can’t sleep', '[Photo] Tofu on the duvet'], prompt: 'A late-night text',
      a: 'Tofu’s face says “please go to sleep, human”', b: 'Is Tofu a little rounder than last time? New treats?', c: 'Both awake at the same hour. Isn’t that kind of fate?', d: 'I’m up too. Want to call?',
    },
    q11: {
      s: '“Oh btw, my birthday’s next week”', msg: ['Oh btw, my birthday’s next week haha'], prompt: 'Birthday news',
      a: 'Keep that evening free. I’m planning it', b: 'Practising now: happy birth— wait, not yet', c: 'Oh really? (Plays dumb, but the gift is already being wrapped)', d: 'I know. You mentioned it once and I wrote it down',
    },
    q12: {
      s: '“So… what are we?”', msg: ['So… what are we?'], prompt: 'Finally, the question',
      a: 'I’ve been waiting for you to ask since the day we met', b: 'I like you. I want us to be together', c: 'I’ve saved every message since the first one. Does that answer it?', d: 'Correct answer: if you reply to this, we’re dating. Submitting now',
    },
  },
  r: {
    strategist: {
      name: 'The Secret Strategist', line: 'Even reply timing is part of the plan.',
      summary: 'The more you like someone, the calmer you look. Your heart is already sprinting, but on the outside you *slow down one beat* to read the room. It is a clever plan built to avoid getting hurt. The catch is that the other person might not be able to read you at all.',
      pattern: 'In both moments you picked *timing* over feelings. That is a clear “I’ll move once I see your move.”',
      strengths: ['You rarely wreck a relationship on a wave of emotion.', 'You read their reactions accurately and match the pace.', 'You keep early-days tension alive for a long time.'],
      snags: ['If they are a strategist too, you both wait until it is over.', 'The rule “whoever says it first loses” makes your real feelings arrive late.'],
      tip: 'This week, reply once without calculating. Timing matters less than you think, and sincerity shows more than you think.',
    },
    direct: {
      name: 'The Straight-Shooting Romantic', line: 'Mind games? I’d rather just see you again.',
      summary: 'If you like them, you say so. If you miss them, you say that too. For you, love is a *choice*, not a puzzle, and your honesty leaves no room for anxiety. People who move at a different speed, though, can mistake your straight line for a sprint.',
      pattern: 'In both moments you sent *exactly what you felt*, no detours. You chose confirmation over waiting.',
      strengths: ['You never leave people guessing, so trust builds fast.', 'You don’t drag out an undefined relationship.', 'When there is a conflict, you want to talk it through right away.'],
      snags: ['A slow reply can make you conclude they don’t feel the same.', 'Someone who warms up slowly can feel rushed.'],
      tip: 'Next time, leave one question for them to answer. When you wait, they find the courage to go straight too.',
    },
    joker: {
      name: 'The Playful Joker', line: 'Butterflies, disguised as banter.',
      summary: 'The more serious the moment, the more jokes you make. Laughter is your *safest way to confess*. Time flies when people are with you, but in the moments that matter, your real feelings can hide behind the punchline.',
      pattern: 'In both moments you got through the nervous part with *a laugh*. The bigger the butterflies, the bigger the joke.',
      strengths: ['You can melt an awkward moment instantly.', 'People say being with you is easy and fun.', 'You have a knack for keeping fights short.'],
      snags: ['They can’t tell if it is a joke or a confession.', 'Laughing off small hurts can lead to one big blow-up.'],
      tip: 'Add one sentence after the joke: “But seriously.” It changes more than you’d expect.',
    },
    romantic: {
      name: 'The All-In Dreamer', line: 'Third date, and the wedding playlist is ready.',
      summary: 'One text and you are already directing a movie. Your love life is always *in high definition*, which makes the other person feel special. But when the script in your head runs too far ahead, small real-life signals can knock you off balance.',
      pattern: 'In both moments you imagined *the next scene* before this one finished.',
      strengths: ['You make people feel like the most special person in the world.', 'You treasure anniversaries, atmosphere and memories more than anyone.', 'Your sincerity about love is impossible to hide.'],
      snags: ['One late reply and you have mentally lived through a breakup.', 'When the real person differs from the imagined one, the drop hurts.'],
      tip: 'When an anxious scenario starts playing, write it down and reread it tomorrow. Most scripts never needed filming.',
    },
    keeper: {
      name: 'The Quiet Detail Keeper', line: 'Everything you mentioned once, I kept.',
      summary: 'You are more fluent in *confessing through memory* than in words. Throwaway comments, favourite dishes, foods they can’t eat: you saved them all. One day they suddenly realise how long you have been paying attention, and it floors them.',
      pattern: 'In both moments you offered *a small memory* instead of a big statement. You show interest with evidence.',
      strengths: ['You make people feel truly known.', 'Your care is quiet but unforgettable.', 'You build relationships slowly and solidly.'],
      snags: ['Without saying “I like you” out loud, your feelings arrive late.', 'When they miss your details, you feel hurt on your own.'],
      tip: 'Attach one line of feeling to the detail you remembered: “I remembered this. Because it’s you.” That’s enough.',
    },
  },
};
