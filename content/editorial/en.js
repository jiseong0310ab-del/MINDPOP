// Localized hooks, reading notes and score-preserving question edits.
export default {
  "ui": {
    "evidence": "A clue in your answers",
    "first": "First scene",
    "later": "Later scene",
    "choice": "Your choice",
    "revisit": "One question to revisit",
    "before": "Before",
    "after": "After"
  },
  "tests": {
    "shadow": {
      "siteHook": "You said “congrats.” How much of you meant it?",
      "review": "These are the answers closest to what you thought, not just what you would say out loud."
    },
    "love": {
      "siteHook": "You’re bold about a crush. Are you still that bold when a text hurts?",
      "review": "This looks at three separate habits: showing affection, setting the pace, and handling tension."
    },
    "loop": {
      "siteHook": "You texted “all good.” Mentally, you’d already rolled the end credits.",
      "review": "Look for the small reply you keep repeating, not the fight you remember most."
    },
    "fear": {
      "siteHook": "The lights are off. Which thought keeps you awake?",
      "review": "This reflects what felt most unsettling in these scenes. It isn’t a diagnosis."
    },
    "impression": {
      "siteHook": "Ice-cold on day one. Group-chat menace by month two?",
      "review": "Compare what you show a room at first with what comes out once you’re comfortable."
    },
    "charm": {
      "siteHook": "Five seconds of silence with strangers. What do you do with it?",
      "review": "The tell is a small thing another person would remember, not a generic compliment."
    },
    "motive": {
      "siteHook": "Same pay. Would you rather have your time back, a safety net, or your name on the work?",
      "review": "Watch what you picked when every reward came with the cost of losing another one."
    },
    "moral": {
      "siteHook": "Back your friend, or enforce a rule that will hurt them. What gives?",
      "review": "This is about what you protect when values collide, not whether you are a good person."
    },
    "startup": {
      "siteHook": "A hundred likes or one paying customer. Which signal would you chase?",
      "review": "Try this at zero cost: pick one person who would use the result before building another feature."
    },
    "restart": {
      "siteHook": "Three months of living expenses left. What do you protect on day one?",
      "review": "Compare the thing you held onto first with the kind of life you wanted a year later. This isn’t financial advice."
    },
    "novel": {
      "siteHook": "A dead queen left you a key. Do you go looking for its lock?",
      "review": "Read your first choice and the ending you wanted told about you as two bookends."
    },
    "genius": {
      "siteHook": "When everyone hits a wall, do you flip the rules or start trying parts?",
      "review": "There’s no right-answer score here. This looks at what you try first when you get stuck."
    },
    "brain": {
      "siteHook": "The lift stopped at 2, 6, and 12. Would you trust your gut on the next stop?",
      "review": "Look at why a wrong answer felt convincing. That’s often more useful than the score."
    },
    "observe": {
      "siteHook": "One object will move. Will you notice which one?",
      "review": "Use the before-and-after boards in the review to see whether position, color, or sequence slipped."
    },
    "gullible": {
      "siteHook": "It’s “half off” and costs exactly what it did yesterday. What changed?",
      "review": "Separate a convincing claim from an actual reason to believe it. Check whether prices, numbers, or sources caught you."
    }
  },
  "questions": {
    "shadow.q1": {
      "s": "The acceptance message in the group chat",
      "ctx": "You and a friend applied for the same program. They got in; you didn’t. The group chat is already throwing confetti.",
      "a": "Send “CONGRATS!!” and quietly open the next application",
      "c": "Mean the congratulations. Still remember that time they passed off your idea as theirs"
    },
    "moral.q1": {
      "s": "The padded group expense",
      "ctx": "A close friend added a little extra transport cost to a claim from the money your group pools.",
      "a": "Shared money is shared money. Tell the person who keeps the accounts what happened",
      "b": "Let it slide. You know what things have been like for your friend lately",
      "c": "The group loses very little. You’re not sure it’s worth the fallout",
      "d": "Ask them privately to correct the claim themselves"
    },
    "motive.q2": {
      "s": "Four projects, same pay",
      "ctx": "You can take one three-month paid project. All four pay the same.",
      "prompt": "Which offer gets a yes?",
      "a": "The less exciting team that guarantees more work afterward",
      "b": "A small team where you build the thing from scratch",
      "c": "Full control over when and where you work",
      "d": "The role where you set the direction and rules for several teams"
    },
    "fear.q2": {
      "s": "The night before joining a group",
      "ctx": "Tomorrow is your first day with a group you’ll be part of for months. The lights are out, but you’re still awake.",
      "b": "Messing up on day one and seeing someone think, ‘Who let them in?’",
      "d": "Realizing it isn’t for you, but being stuck there for months"
    },
    "impression.q1": {
      "s": "First day with a new group",
      "ctx": "First meeting. You’ve just introduced yourself to the people you’ll be working with.",
      "prompt": "What do they say when you step away?",
      "d": "“They look like someone who could handle anything you hand them.”"
    },
    "impression.q2": {
      "s": "Lunch with the same group, two months later",
      "ctx": "Two months on, the same group is heading out for lunch together."
    },
    "brain.q3": {
      "ctx": "A friend flips two fair, independent coins and covers them. They peek and tell you only this: at least one came up heads. By rule, they announce this only when there is at least one head.",
      "prompt": "Given that clue, what’s the probability both are heads?",
      "exp": "“Both heads” and “just one head” sound like two equal options. But just one head can be HT or TH. Excluding TT leaves HH, HT, TH: only one out of three is HH. That’s *1/3*."
    },
    "novel.q10": {
      "text": "In a flooded passage beneath the palace, you find a door with a brass lock. The key the council recovered this evening is in it. Inside lies the queen’s real will. It names a successor: you."
    },
    "loop.q1": {
      "prompt": "You still like them. What do you actually text back right now?"
    },
    "charm.q1": {
      "prompt": "In those first five quiet seconds, what do you do?"
    },
    "genius.q1": {
      "prompt": "With everyone rushing toward the same answer, what do you check first?"
    },
    "startup.q3": {
      "ctx": "You found thirty people complaining about the same thing. Nobody has said they would pay to fix it yet."
    },
    "restart.q12": {
      "prompt": "Your first free weekend in a year. What do you want to make room for?"
    },
    "observe.q5": {
      "study": "Take one look at where everything is. On the next board, exactly one object moves."
    },
    "gullible.q1": {
      "prompt": "Ignore the “50%” sign. How much lower is today’s checkout price than yesterday’s?"
    },
    "love.profile12": {
      "prompt": "Clear the air now, or wait and talk tomorrow?"
    }
  }
};
