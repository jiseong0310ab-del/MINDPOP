export default {
  "title": "How easily are you fooled?",
  "short": "Fact Check",
  "hook": "Ten persuasive claims. Can you spot the catch?",
  "intro": "Read ten fictional ads, posts and news claims, then pick the best-supported judgment. This is not an intelligence or personality diagnosis.",
  "seo": "A free ten-question challenge in spotting misleading claims, statistics and missing evidence.",
  "areas": {
    "numbers": "Numbers",
    "evidence": "Evidence",
    "source": "Sources"
  },
  "q": {
    "q1": {
      "prompt": "How much cheaper is it than yesterday?",
      "card": {
        "title": "Half price!",
        "body": "Yesterday: $10. Today: list price $20, 50% off, pay $10.",
        "user": "Half price!",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "$5",
      "b": "$10",
      "c": "$0",
      "d": "$20",
      "exp": "The amount paid is $10 on both days."
    },
    "q2": {
      "prompt": "What does this study establish?",
      "card": {
        "title": "Coffee and grades",
        "body": "Students with higher grades were more likely to drink coffee.",
        "user": "Coffee and grades",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "An association was observed.",
      "b": "Coffee improves grades.",
      "c": "Grades change the taste of coffee.",
      "d": "Avoiding coffee lowers grades.",
      "exp": "An association alone does not establish cause."
    },
    "q3": {
      "prompt": "Can we say 95% of all consumers recommend it?",
      "card": {
        "title": "Overwhelming approval",
        "body": "95 of 100 members of a product fan club recommend the product.",
        "user": "Overwhelming approval",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "100 people represent everyone.",
      "b": "Fans are always objective.",
      "c": "95% makes sampling irrelevant.",
      "d": "The fan-club sample may not represent all consumers.",
      "exp": "The sample was selected from a fan club."
    },
    "q4": {
      "prompt": "What is the absolute increase in rate?",
      "card": {
        "title": "Risk doubles",
        "body": "An adverse event rises from 1 in 10,000 to 2 in 10,000.",
        "user": "Risk doubles",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "1 percentage point",
      "b": "0.01 percentage points",
      "c": "2 percentage points",
      "d": "100 percentage points",
      "exp": "The additional 1 in 10,000 equals 0.01 percentage points."
    },
    "q5": {
      "prompt": "What is the flaw?",
      "card": {
        "title": "Only two options",
        "body": "If you don't use our service, you have no desire to succeed.",
        "user": "Only two options",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "It ignores other possibilities.",
      "b": "Every successful person uses it.",
      "c": "It means the price is low.",
      "d": "It proves nobody uses it.",
      "exp": "You can want success without using this service."
    },
    "q6": {
      "prompt": "What should you do first?",
      "card": {
        "title": "Celebrity quote",
        "body": "A screenshot claims a celebrity endorsed a new wellness method. No original link.",
        "user": "Celebrity quote",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "Believe it because they're famous.",
      "b": "Like the screenshot.",
      "c": "Check the original quote and its context.",
      "d": "Dismiss every opposing opinion.",
      "exp": "A screenshot can be edited or misquoted."
    },
    "q7": {
      "prompt": "Does that establish the app works for everyone?",
      "card": {
        "title": "One friend's review",
        "body": "A friend's exam score rose 20 points after using a study app.",
        "user": "One friend's review",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "Everyone gains 20 points.",
      "b": "One example cannot establish general effectiveness.",
      "c": "The app never works.",
      "d": "The friend definitely lied.",
      "exp": "Other causes and a comparison group matter."
    },
    "q8": {
      "prompt": "How do the observed recovery rates compare?",
      "card": {
        "title": "Hospital outcomes",
        "body": "Hospital A: 90 of 100 recovered. B: 9 of 10 recovered.",
        "user": "Hospital outcomes",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "A is ten times higher.",
      "b": "B is 10% higher.",
      "c": "A is 81 percentage points higher.",
      "d": "Both are 90%.",
      "exp": "Divide each numerator by its denominator. The rates match; sample sizes differ."
    },
    "q9": {
      "prompt": "What would strengthen the endorsement?",
      "card": {
        "title": "Expert approved",
        "body": "An ad says 'expert recommended' but gives no name or research.",
        "user": "Expert approved",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "Check the expert's credentials and evidence.",
      "b": "Use larger type.",
      "c": "Play famous music.",
      "d": "Repeat the slogan three times.",
      "exp": "Relevant expertise and verifiable evidence matter."
    },
    "q10": {
      "prompt": "Chance of tails on the next independent toss?",
      "card": {
        "title": "A coin remembers?",
        "body": "Five heads in a row with a fair coin.",
        "user": "A coin remembers?",
        "src": "MindPop",
        "tag": "MindPop"
      },
      "a": "Almost 100%",
      "b": "50%",
      "c": "10%",
      "d": "0%",
      "exp": "For independent fair tosses, past outcomes do not change the next probability."
    }
  },
  "r": {
    "impulse": {
      "name": "Gut Explorer",
      "line": "Believe now. Check later.",
      "summary": "Several persuasive claims caught you in this round.",
      "strengths": [
        "Decide quickly",
        "Try unfamiliar problems"
      ],
      "snags": [
        "May miss denominators",
        "May skip sources"
      ],
      "tip": "Next time you see a striking claim, check the original source, denominator and comparison."
    },
    "curious": {
      "name": "Curious Collector",
      "line": "Wait, where did that number come from?",
      "summary": "You spotted some traps; comparisons and sources deserve another look.",
      "strengths": [
        "Ask questions",
        "Take in new information"
      ],
      "snags": [
        "Big numbers may distract",
        "Anecdotes can mislead"
      ],
      "tip": "Next time you see a striking claim, check the original source, denominator and comparison."
    },
    "checker": {
      "name": "Evidence Checker",
      "line": "Denominators before drama.",
      "summary": "You avoided most traps. Review the explanations for the rest.",
      "strengths": [
        "Seek comparisons",
        "Examine evidence"
      ],
      "snags": [
        "Complex wording can mislead",
        "Checking takes time"
      ],
      "tip": "Next time you see a striking claim, check the original source, denominator and comparison."
    },
    "inspector": {
      "name": "Fact Detective",
      "line": "Source link, please.",
      "summary": "You caught nearly all the traps in this set. The score applies only to these questions.",
      "strengths": [
        "Distinguish cause from association",
        "Check sources and denominators"
      ],
      "snags": [
        "Some questions have no clear answer",
        "Confidence still needs verification"
      ],
      "tip": "Next time you see a striking claim, check the original source, denominator and comparison."
    }
  }
};
