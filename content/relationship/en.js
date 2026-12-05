// Love test, 8 types. Axis order: [says/shows, asks early/takes it slow, talks now/sorts it out first].
// scenes[i] = [scene, left (first label) choice, right choice]. Type i bits: (i>>2)&1, (i>>1)&1, i&1.
export default {
  axes: [
    ['Says it', 'Shows it'],
    ['Asks early', 'Takes it slow'],
    ['Talks it out now', 'Sorts it out first'],
  ],
  // Dialogue for message scenes, shown only during play. The scored scene and choices stay as they are.
  // lead replaces the scene line on screen when the bubbles already carry its quote.
  sceneMeta: {
    profile2: { lead: 'A text from someone you’ve seen a few times. You feel it too.', mine: 'Had fun today haha get home safe', msg: 'I think I like you' },
    profile3: { mine: 'Could we do Sunday instead of Saturday? I’m kind of busy that day', msg: 'oh ok' },
    profile8: { lead: 'A friend asks in the group chat. You couldn’t answer.', msg: 'wait so what are you two? lol' },
    profile9: { lead: 'Something you said carelessly keeps bugging you.', mine: 'Did what I said earlier upset you? I’m sorry', msg: 'Yeah… thanks for saying sorry. It did sting a bit though' },
    profile11: { mine: 'Was looking at the trip photos again lol', msg: 'Same haha. You free next week?' },
    profile12: { mine: 'So wiped out today', msg: 'Are we texting way less lately, or is it just me?' },
  },
  scenes: [
    ['Heading home after a first date. It went really well. How do you let them know?', 'Text right away: “My cheeks hurt from laughing today.”', 'Bring the book they mentioned in passing next time you meet.'],
    ['Someone you’ve seen a few times says, “I think I like you.” You feel it too. What now?', '“Me too!” Then talk about what you both want next.', 'Say you’re happy to hear it and suggest a few more dates to take it slow.'],
    ['While rescheduling, your message came out wrong. Their replies just got very short. What do you do?', '“Quick call?” Clear up the misunderstanding right now.', '“Let’s talk in a bit,” then sort out what you meant in your notes app.'],
    ['The most chaotic week ever is finally over. When you meet up, what would make you happier?', '“Missed you. How was your week?” And they actually listen.', 'Without a word, they’re waiting with your favorite drink.'],
    ['There’s a concert next month you’d love to see together. You haven’t defined things yet. How do you ask?', 'Make it clear: “Just so you know, this is a date.”', 'Just go together, have fun and see how you feel.'],
    ['You’re out on a walk, and a joke they made earlier keeps bugging you. What do you do?', 'As soon as the street gets quiet: “That comment earlier kind of stung.”', 'Figure out at home why it bugged you, then ask to talk tonight.'],
    ['The person you like just hit a small goal. Where does your celebration show up first?', '“I watched you work so hard for this. You’re amazing.”', 'Clear your evening to celebrate and have their favorite dessert ready.'],
    ['A friend asks, “So what are you two?” You couldn’t answer. Next time you meet, you…?', 'Ask them straight: “What do you think we are right now?”', 'Wait until you’re more part of each other’s lives, then bring it up.'],
    ['Something you said carelessly hurt them. You’ve apologized. Then what?', '“Can we keep talking now?” Get everything out, including what you both need.', 'Thank them for telling you and ask to talk again tonight, once you’ve thought it through.'],
    ['During a stretch apart, which moment kept you going most?', 'The call that ended with them listing exactly what they love about you.', 'The morning of your big presentation, when your favorite coffee arrived before you did.'],
    ['You met someone on a trip, and you’ve texted every day since. Planning the next meetup, you…?', 'Say it now: “I want us to get closer.”', 'Meet a few more times to see if you click without the vacation filter.'],
    ['You’re both exhausted and disagree about how often to text. You both have the energy to talk. What do you do?', '“Let’s take ten minutes and say what we each want.” Settle it now.', 'Figure out what you really want on your own, then talk tomorrow.'],
    ['You have something big tomorrow and you’re nervous. Which support would stay with you longer?', 'A voice walking through everything you did to prepare.', 'Breakfast left ready so you can leave the house without stress.'],
    ['You’re moving to another city next month. Saying goodbye to someone you’ve been getting close to, you…?', 'Tell them how you feel before you go and agree on how you’ll stay in touch.', 'Keep meeting up naturally after the move and see what feels right.'],
    ['You disagree about where to post photos of the two of you. For now, they’re just for you two. Next, you…?', 'Talk right now about where each of your lines is.', 'Think about when it makes you uncomfortable, then talk later.'],
  ],
  types: [
    {
      name: 'The Live Broadcaster', line: 'If I like you, you’ll hear it. Live. Right now.',
      summary: 'Your feelings come with *live commentary*. Excited? You say it. Curious where this is going? You ask. Hurt? You talk it out on the spot. Mind games feel like a waste of time to you, so nobody around you lies awake wondering what you’re thinking.',
      strengths: ['Nobody has to guess how you feel. You come with subtitles.', 'Misunderstandings end the same day. The silent treatment is not your genre.'],
      snags: ['Your pace can sound like “answer me right now” to someone slower.', 'With people who need time to think, you can turn into a question machine gun.'],
      tip: 'This week, before diving in, ask one thing first: “Is now a good time to talk?” Even live shows have a standby screen.',
    },
    {
      name: 'The 2 a.m. Letter Writer', line: 'Liking you? Said it already. Being upset? Still drafting.',
      summary: 'You say “I like you” fast and clearly. But when there’s conflict, you switch into *editing mode*. You wait until the feelings settle and the sentences are right, then deliver a polished, honest message. Your apologies are long and weirdly moving.',
      strengths: ['You make your feelings clear, so there’s no room for anxiety.', 'You never blow things up with something said in the heat of the moment.'],
      snags: ['While you edit, they may feel completely left on read.', 'Waiting for the perfect wording can mean missing the moment.'],
      tip: 'If you need time, send one line first: “Let me sort my thoughts. Can we talk at 10 tonight?” Every draft needs a deadline.',
    },
    {
      name: 'The Slow-Sipping Chatterbox', line: 'Labels can wait. Today’s stuff, we talk about now.',
      summary: 'You say what you like and bring up what bugs you right away, but you’re *in no rush to define things*. You get closer the way you finish a long cup of tea: one easy conversation at a time. “What are we?” matters less to you than “How was your day?”',
      strengths: ['Small annoyances get talked through before they pile up.', 'No pressure, no drama. People relax around you.'],
      snags: ['They may get anxious not knowing where this is heading.', 'You talk a lot but keep postponing the one sentence that matters.'],
      tip: 'This week, slip one question in between the small talk: “What would you like us to be?” You can take your time with the answer.',
    },
    {
      name: 'The Daydreamer with a Quill', line: 'Currently rewriting “I like you” for the 40th time.',
      summary: 'You want to say it in words, but you want the words to be *perfect*. Defining the relationship, bringing up a hurt: it all gets rehearsed in your head first. When it finally comes out, it’s 100% sincere, and they remember that one sentence for a long time.',
      strengths: ['Your words carry weight, because you never say things lightly.', 'You almost never wreck a relationship in the heat of the moment.'],
      snags: ['Your mental rehearsals run so long that they may get zero signals.', 'You can spend so long timing the confession that the whole season passes.'],
      tip: 'This week, send a 70-out-of-100 sentence anyway: “Thought of you today.” The final draft can come later.',
    },
    {
      name: 'The Go-Getter', line: 'Few words, fast plans. Next date already booked.',
      summary: 'When you like someone, your hands move before your mouth. You set the next date, bring what’s needed and clear up the gray zone fast. When something goes wrong, you show up with “OK, let’s do this” and a solution. To you, *half of dating is momentum*.',
      strengths: ['You prove you mean it with actions, not just talk.', 'You don’t drag out the maybe-zone, so nobody’s left confused.'],
      snags: ['They might still be thinking while you’re already at the next step.', 'Leading with solutions can sting when they just wanted to be heard.'],
      tip: 'This week, ask before you fix: “Do you want help, or should I just listen?”',
    },
    {
      name: 'The Promise Keeper', line: 'Instead of “I love you”: “Can we share calendars?”',
      summary: 'You believe love is proven by *the number of promises kept*. You want things clear, but when there’s conflict you think about what you can actually do before reacting. You show up on time and do what you said. For you, being reliable is flirting.',
      strengths: ['You keep your word. Around you, plans just work.', 'In a fight you focus on fixing things, so it rarely escalates.'],
      snags: ['You say so little that they may wonder if you’re even into them.', 'While you think things over alone, they may feel the conversation died.'],
      tip: 'This week, attach one sentence to a promise you keep: “I wanted to keep this one because it’s with you.”',
    },
    {
      name: 'The Everyday Sweetheart', line: 'Grocery runs together beat any grand gesture.',
      summary: 'To you, the real thing isn’t the big confession or the surprise party. It’s *eating together and swapping stories about your day*. You don’t rush the relationship, but you fix small frictions on the spot. Date you, and ordinary Tuesdays become the best days.',
      strengths: ['Sharing everyday life is your love language.', 'Small hurts get handled as they come, so big fights are rare.'],
      snags: ['Your low-key style can feel like a lack of sparks.', 'Putting off the “what are we” talk can leave them confused.'],
      tip: 'This week, add one line to an ordinary day: “This, right here, is my favorite.” Coming from someone low-key, it hits harder.',
    },
    {
      name: 'The Walking Notebook', line: 'That thing you mentioned three weeks ago? It’s your gift next week.',
      summary: 'You *remember everything* they mention in passing: the snack they love, the song they hate, the café they want to try someday. You show your heart through those details instead of words, and you take it slow, both in getting closer and in bringing up hurt. Quiet, but you like people deeply.',
      strengths: ['You keep creating “wait, you remembered that?” moments.', 'You don’t speak on impulse, so the relationship feels steady.'],
      snags: ['If they miss the details, you can end up quietly disappointed.', 'Hurts pile up unspoken, and they find out much later.'],
      tip: 'This week, add the reason when you do something thoughtful: “You said you liked these.” Even a notebook should be read out loud sometimes.',
    },
  ],
};
