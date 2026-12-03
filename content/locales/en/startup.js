export default {
  title: 'If you started a business with zero money, what kind of founder would you be?',
  short: 'Zero-Budget Startup Sim',
  hook: 'No money, one laptop, 30 days. Twelve decisions reveal your founder style.',
  intro: 'Your bank balance is zero. You have a laptop, a phone and 30 days. Between day one and the final tally, 12 *very realistic events* come your way. Each choice moves your reach, your proof that it works, and your energy. At the end you get your founder type, plus *an experiment you can run this week for free*.',
  seo: 'A 30-day zero-budget startup simulation. Twelve events reveal your founder type and give you a real experiment that costs nothing. Free, no sign-up, about 5 minutes.',
  hud: { reach: 'Reach', proof: 'Proof', energy: 'Energy' },
  q: {
    q1: {
      s: 'Day one, first move', ev: 'DAY 1', ctx: 'Zero budget, one laptop, 30 days. You are a founder starting today.', prompt: 'What do you do first?',
      a: 'Find the most annoying chore someone near you hates, and do it for them', b: 'Dig through reviews and searches for problems people already pay to fix', c: 'Post entry #1 of a “30-day zero-budget startup” diary', d: 'Open a group chat for people who share the same problem',
    },
    q2: {
      s: '“Who would pay for that?”', ev: 'DAY 3', ctx: 'You pitch the idea. A friend laughs: “Who would actually pay for that?”', prompt: 'Your response?',
      a: '“Then help me figure it out.” Your friend becomes member number one', b: 'Skip the argument. Build the first screen tonight with a no-code tool and show them', c: 'Offer to solve their problem yourself. They will see', d: 'Turn the conversation into content: “My friend laughed at my idea”',
    },
    q3: {
      s: 'Thirty complaint posts', ev: 'DAY 5', ctx: 'On one forum you find 30 posts complaining about the same thing.', prompt: 'What do you do with it?',
      a: 'Put all 30 in a sheet and pull out the top three complaints', b: 'Write a short, relatable post about the pain. The comments are your market research', c: 'Build a page that fixes the single most common complaint', d: 'DM one of the posters: “I’ll fix this for you, free”',
    },
    q4: {
      s: '“You need branding first”', ev: 'DAY 8', ctx: 'No name, no logo. An acquaintance says, very seriously, “You need proper branding first.”', prompt: 'Your call?',
      a: 'Names can wait. A working version comes first', b: 'Let your first members vote on the name', c: 'Send three name options to 20 people and keep the most memorable one', d: 'Why you started is the brand. Write it in one sentence',
    },
    q5: {
      s: 'First 10 customers, zero ad budget', ev: 'DAY 10', ctx: 'You need your first 10 customers. Your ad budget is zero.', prompt: 'How do you find them?',
      a: 'Post a “looking for my first 10” call on the account you’ve been updating daily', b: 'Personally message the 10 people you know who struggle most with this', c: 'Ask every group-chat member to invite exactly one person', d: 'Add a feature that rewards people for sharing it with a friend',
    },
    q6: {
      s: '“I’d pay if it had this”', ev: 'DAY 12', ctx: 'A user says, “I would pay today if it had this one feature.” You don’t have it.', prompt: 'What now?',
      a: 'First count how many people ask for it. If it’s just one, park it', b: 'Build it tonight and show them tomorrow morning', c: 'No feature yet, but handle their task by hand in the meantime', d: 'Post it in the group chat and see if other members want it too',
    },
    q7: {
      s: 'A funded competitor appears', ev: 'DAY 15', ctx: 'A team with the same idea just raised money. There is even a press article.', prompt: 'Your next move?',
      a: 'Dig deeper into a small customer group they are ignoring', b: 'Make content out of it: “$0 vs. a funded team”', c: 'Read their reviews and map where the complaints cluster', d: 'Do the one thing they can’t, faster and simpler than anyone',
    },
    q8: {
      s: 'The burnout day', ev: 'DAY 18', ctx: 'You’ve been running on four hours of sleep. Today you don’t want to do anything.', prompt: 'How does today go?',
      a: 'Tell the members honestly and let them run things for a day', b: 'Look at the numbers and cut three things that aren’t working', c: 'Document today’s burnout as it is and post it', d: 'Take care of just one customer today. If they smile, that’s enough',
    },
    q9: {
      s: 'Free tool hits its limit', ev: 'DAY 20', ctx: 'Your free tool just hit its limit. Keeping it costs $20 a month.', prompt: 'What about the zero-budget rule?',
      a: 'Trim features and rebuild it to fit inside the free tier', b: 'Pause the automation and do that part by hand', c: 'Ask a member who knows the tool well for help', d: 'Check whether five users would prepay enough to cover it',
    },
    q10: {
      s: 'A public complaint', ev: 'DAY 23', ctx: 'A user posted a complaint about you on social media. It is getting a lot of views.', prompt: 'How do you respond?',
      a: 'Apologise right under the post and share the fix as it happens', b: 'Invite that user to your next improvement meeting', c: 'Fix the cause today and publish an update note', d: 'First find out how many people share the same complaint',
    },
    q11: {
      s: 'A 5-minute pitch slot', ev: 'DAY 26', ctx: 'A small founder meetup offers you five minutes on stage.', prompt: 'What fills your five minutes?',
      a: 'Numbers: what you validated in 30 days and your next hypothesis', b: 'Start with the failures. People remember stories', c: 'One customer’s before-and-after, told as a single case', d: 'End with a QR code: “Looking for people to build this with”',
    },
    q12: {
      s: 'The 30-day tally', ev: 'DAY 30', ctx: 'Thirty days are up. Your bank balance is still hovering around zero.', prompt: 'What are you proudest of?',
      a: 'A product that actually works', b: 'Proof that people will pay', c: 'Fifty people helping each other', d: 'An audience who watched it all, and the record you built',
    },
  },
  r: {
    hunter: {
      name: 'The Market Hunter', line: 'Find the buyer before you build.',
      summary: 'You trust *demand* before ideas. While others wonder what to build, you look for who is already reaching for their wallet. You know, by instinct, the surest way to lower the odds of failure.',
      pattern: 'In both moments you *counted and checked* before moving. You collect evidence before trusting a hunch.',
      strengths: ['You filter out dead ends before spending time or money.', 'You can read market size from a single complaint post.', 'You explain things in numbers, which makes partners easier to win over.'],
      snags: ['You may not move until it is proven, and miss the timing.', 'You can underestimate new markets that don’t show up in data yet.'],
      tip: 'This week’s experiment: pick one idea and make a “notify me when it launches” page with a free form tool. If 10 people sign up in 7 days, go to the next step. Fewer than 3? Pick a different problem. Cost: $0.',
    },
    maker: {
      name: 'The One-Feature Maker', line: 'One feature. Shipping today.',
      summary: 'You believe *a working screen* is more convincing than any argument. When others hold meetings, you build something to show. You know a product that hits reality fast beats a perfect one.',
      pattern: 'In both moments you chose *to build right away* over deliberating. Your hands move before your head.',
      strengths: ['You turn an idea into something real within a day.', 'You have a knack for shrinking a big problem into one feature.', 'Feedback today shows up in the product tomorrow.'],
      snags: ['You can quickly build something no one wants.', 'Absorbed in building, you forget to tell anyone about it.'],
      tip: 'This week’s experiment: in 48 hours, build a one-feature version with a free no-code tool and give it to 5 people. If 2 or more say they would use it again, that feature is your product.',
    },
    community: {
      name: 'The Community Architect', line: 'People gather before the product does.',
      summary: 'Your first asset is not code or cash. It is *people*. Gather those who share a problem and ideas, customers and helping hands all appear inside the group. You don’t start a company alone. You design a table everyone sits at.',
      pattern: 'In both moments, instead of deciding alone, you *brought people into it*.',
      strengths: ['People bring people, with no ad budget.', 'When burnout hits, you have teammates to lean on.', 'You hear the customer’s voice up close.'],
      snags: ['Listening to everyone can slow decisions down.', 'Sometimes the people are there, but the reason to pay is fuzzy.'],
      tip: 'This week’s experiment: gather 10 people with the same problem in a free group chat and ask one question a day for a week. If the conversation never dies, there is a market in there.',
    },
    fixer: {
      name: 'The Problem Fixer', line: 'Automation later. Today, by hand.',
      summary: 'You rescue *the one person in front of you* before building anything grand. Even when it doesn’t scale, you solve it by hand and learn what is truly needed. Most of the sturdiest businesses started exactly this way.',
      pattern: 'In both moments you grabbed *one person’s real problem* before any system.',
      strengths: ['You know what customers actually want better than anyone.', 'Your first customers often turn into fans.', 'Without money, you create value with time and effort.'],
      snags: ['You can’t let go of the manual work, and your body tires first.', 'Tailoring everything to one customer can hide the others.'],
      tip: 'This week’s experiment: solve one person’s annoying chore by hand for a week. On the last day, ask: “Would you pay me to keep doing this?” Their answer is your business plan.',
    },
    storyteller: {
      name: 'The Story Amplifier', line: 'Before you sell, make them watch.',
      summary: 'You share *the process* before the product. Failures, mockery, burnout: it all becomes story. People follow a story that is growing, not a finished product, and that audience becomes your first customers.',
      pattern: 'In both moments you *turned what happened into a story* and shared it with the world.',
      strengths: ['You are exceptional at earning attention without ads.', 'You turn even failure into an asset.', 'People naturally start rooting for you.'],
      snags: ['Energy spent on showing can leave the product behind.', 'A quiet day can shake your motivation hard.'],
      tip: 'This week’s experiment: post a daily log of “building something with $0” for 7 days. The topic of your best-performing day is what people actually want.',
    },
  },
};
