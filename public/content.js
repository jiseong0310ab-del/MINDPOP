export const tests = [
  {
    "id": "brain",
    "category": "brain",
    "kind": "quiz",
    "minutes": 5,
    "title": {
      "ko": "당신의 두뇌는 얼마나 날카로울까?",
      "en": "How sharp is your reasoning?"
    },
    "desc": {
      "ko": "12개의 논리, 패턴, 확률 문제에 도전해 봐.",
      "en": "12 challenges in logic, patterns and probability."
    },
    "next": "startup",
    "questions": [
      {
        "prompt": {
          "ko": "다음 수는? 2, 6, 12, 20, ?",
          "en": "Next number: 2, 6, 12, 20, ?"
        },
        "choices": [
          {
            "label": {
              "ko": "24",
              "en": "24"
            }
          },
          {
            "label": {
              "ko": "28",
              "en": "28"
            }
          },
          {
            "label": {
              "ko": "30",
              "en": "30"
            }
          },
          {
            "label": {
              "ko": "32",
              "en": "32"
            }
          }
        ],
        "correct": 2,
        "explanation": {
          "ko": "차이가 4, 6, 8, 10으로 증가한다.",
          "en": "Differences increase: 4, 6, 8, 10."
        },
        "area": "pattern"
      },
      {
        "prompt": {
          "ko": "모든 A는 B다. 어떤 B는 C다. 반드시 참인 것은?",
          "en": "All A are B. Some B are C. What must be true?"
        },
        "choices": [
          {
            "label": {
              "ko": "모든 A는 C",
              "en": "All A are C"
            }
          },
          {
            "label": {
              "ko": "어떤 A는 C",
              "en": "Some A are C"
            }
          },
          {
            "label": {
              "ko": "모든 C는 A",
              "en": "All C are A"
            }
          },
          {
            "label": {
              "ko": "모든 A는 B",
              "en": "All A are B"
            }
          }
        ],
        "correct": 3,
        "explanation": {
          "ko": "첫 번째 전제만 반드시 참이다. A와 C의 겹침은 알 수 없다.",
          "en": "Only the stated premise is guaranteed; overlap with C is unknown."
        },
        "area": "logic"
      },
      {
        "prompt": {
          "ko": "공정한 동전 2개를 던져 정확히 하나만 앞면일 확률은?",
          "en": "Two fair coins: probability of exactly one head?"
        },
        "choices": [
          {
            "label": {
              "ko": "1/4",
              "en": "1/4"
            }
          },
          {
            "label": {
              "ko": "1/2",
              "en": "1/2"
            }
          },
          {
            "label": {
              "ko": "3/4",
              "en": "3/4"
            }
          },
          {
            "label": {
              "ko": "1",
              "en": "1"
            }
          }
        ],
        "correct": 1,
        "explanation": {
          "ko": "HT와 TH, 네 가지 중 두 가지다.",
          "en": "HT and TH: two of four equally likely outcomes."
        },
        "area": "probability"
      },
      {
        "prompt": {
          "ko": "기계 5대가 5분에 물건 5개를 만든다. 같은 속도라면 20대가 20개 만드는 시간은?",
          "en": "Five machines make five items in five minutes. How long for 20 machines to make 20 items?"
        },
        "choices": [
          {
            "label": {
              "ko": "1분",
              "en": "1 min"
            }
          },
          {
            "label": {
              "ko": "5분",
              "en": "5 min"
            }
          },
          {
            "label": {
              "ko": "20분",
              "en": "20 min"
            }
          },
          {
            "label": {
              "ko": "100분",
              "en": "100 min"
            }
          }
        ],
        "correct": 1,
        "explanation": {
          "ko": "각 기계가 5분에 1개씩 만든다.",
          "en": "Each machine makes one item in five minutes."
        },
        "area": "logic"
      },
      {
        "prompt": {
          "ko": "다음 수는? 1, 1, 2, 3, 5, 8, ?",
          "en": "Next number: 1, 1, 2, 3, 5, 8, ?"
        },
        "choices": [
          {
            "label": {
              "ko": "11",
              "en": "11"
            }
          },
          {
            "label": {
              "ko": "12",
              "en": "12"
            }
          },
          {
            "label": {
              "ko": "13",
              "en": "13"
            }
          },
          {
            "label": {
              "ko": "15",
              "en": "15"
            }
          }
        ],
        "correct": 2,
        "explanation": {
          "ko": "앞의 두 수를 더하면 다음 수가 된다.",
          "en": "Each term is the sum of the previous two."
        },
        "area": "pattern"
      },
      {
        "prompt": {
          "ko": "주사위 하나를 두 번 던진다. 두 눈의 합이 2일 확률은?",
          "en": "Roll a fair die twice. Probability the sum is 2?"
        },
        "choices": [
          {
            "label": {
              "ko": "1/6",
              "en": "1/6"
            }
          },
          {
            "label": {
              "ko": "1/12",
              "en": "1/12"
            }
          },
          {
            "label": {
              "ko": "1/18",
              "en": "1/18"
            }
          },
          {
            "label": {
              "ko": "1/36",
              "en": "1/36"
            }
          }
        ],
        "correct": 3,
        "explanation": {
          "ko": "36가지 중 (1,1)만 가능하다.",
          "en": "Only (1,1) out of 36 equally likely pairs."
        },
        "area": "probability"
      },
      {
        "prompt": {
          "ko": "A는 B보다 먼저, C는 A보다 먼저, D는 B보다 나중에 도착했다. 두 번째는?",
          "en": "A arrived before B; C before A; D after B. Who was second?"
        },
        "choices": [
          {
            "label": {
              "ko": "A",
              "en": "A"
            }
          },
          {
            "label": {
              "ko": "B",
              "en": "B"
            }
          },
          {
            "label": {
              "ko": "C",
              "en": "C"
            }
          },
          {
            "label": {
              "ko": "D",
              "en": "D"
            }
          }
        ],
        "correct": 0,
        "explanation": {
          "ko": "순서는 C, A, B, D다.",
          "en": "The order is C, A, B, D."
        },
        "area": "logic"
      },
      {
        "prompt": {
          "ko": "다음 수는? 3, 9, 27, 81, ?",
          "en": "Next number: 3, 9, 27, 81, ?"
        },
        "choices": [
          {
            "label": {
              "ko": "162",
              "en": "162"
            }
          },
          {
            "label": {
              "ko": "216",
              "en": "216"
            }
          },
          {
            "label": {
              "ko": "243",
              "en": "243"
            }
          },
          {
            "label": {
              "ko": "324",
              "en": "324"
            }
          }
        ],
        "correct": 2,
        "explanation": {
          "ko": "각 수에 3을 곱한다.",
          "en": "Multiply each term by three."
        },
        "area": "pattern"
      },
      {
        "prompt": {
          "ko": "빨강 3개, 파랑 2개인 주머니에서 복원 없이 2개를 뽑는다. 둘 다 빨강일 확률은?",
          "en": "A bag has 3 red and 2 blue balls. Draw two without replacement. Both red?"
        },
        "choices": [
          {
            "label": {
              "ko": "1/5",
              "en": "1/5"
            }
          },
          {
            "label": {
              "ko": "3/10",
              "en": "3/10"
            }
          },
          {
            "label": {
              "ko": "9/25",
              "en": "9/25"
            }
          },
          {
            "label": {
              "ko": "3/5",
              "en": "3/5"
            }
          }
        ],
        "correct": 1,
        "explanation": {
          "ko": "3/5 × 2/4 = 3/10.",
          "en": "3/5 × 2/4 = 3/10."
        },
        "area": "probability"
      },
      {
        "prompt": {
          "ko": "어떤 수의 20%를 더한 뒤 그 결과의 20%를 빼면 원래 수의 몇 %인가?",
          "en": "Increase a number by 20%, then decrease the result by 20%. What percent remains?"
        },
        "choices": [
          {
            "label": {
              "ko": "80%",
              "en": "80%"
            }
          },
          {
            "label": {
              "ko": "96%",
              "en": "96%"
            }
          },
          {
            "label": {
              "ko": "100%",
              "en": "100%"
            }
          },
          {
            "label": {
              "ko": "104%",
              "en": "104%"
            }
          }
        ],
        "correct": 1,
        "explanation": {
          "ko": "1.2 × 0.8 = 0.96.",
          "en": "1.2 × 0.8 = 0.96."
        },
        "area": "logic"
      },
      {
        "prompt": {
          "ko": "다음 수는? 1, 4, 9, 16, 25, ?",
          "en": "Next number: 1, 4, 9, 16, 25, ?"
        },
        "choices": [
          {
            "label": {
              "ko": "30",
              "en": "30"
            }
          },
          {
            "label": {
              "ko": "32",
              "en": "32"
            }
          },
          {
            "label": {
              "ko": "35",
              "en": "35"
            }
          },
          {
            "label": {
              "ko": "36",
              "en": "36"
            }
          }
        ],
        "correct": 3,
        "explanation": {
          "ko": "1²부터 6²까지의 제곱수다.",
          "en": "These are consecutive squares, 1² through 6²."
        },
        "area": "pattern"
      },
      {
        "prompt": {
          "ko": "100명 중 10명이 조건 X에 해당한다. X인 사람 10명 모두 양성, 나머지 중 10명도 양성이다. 양성 중 실제 X의 비율은?",
          "en": "Of 100 people, 10 have X. All 10 test positive, and 10 others also test positive. Among positives, what fraction have X?"
        },
        "choices": [
          {
            "label": {
              "ko": "10%",
              "en": "10%"
            }
          },
          {
            "label": {
              "ko": "20%",
              "en": "20%"
            }
          },
          {
            "label": {
              "ko": "50%",
              "en": "50%"
            }
          },
          {
            "label": {
              "ko": "90%",
              "en": "90%"
            }
          }
        ],
        "correct": 2,
        "explanation": {
          "ko": "양성 20명 중 실제 X는 10명이다.",
          "en": "10 of the 20 positives have X."
        },
        "area": "probability"
      }
    ]
  },
  {
    "id": "shadow",
    "category": "shadow",
    "kind": "type",
    "minutes": 4,
    "title": {
      "ko": "내 안에 숨겨진 어두운 자아는?",
      "en": "What's your hidden dark side?"
    },
    "desc": {
      "ko": "평소 드러내지 않는 반응을 발견하는 10가지 장면.",
      "en": "Ten moments that reveal your less visible reactions."
    },
    "next": "love",
    "types": [
      {
        "name": {
          "ko": "침묵의 심판자",
          "en": "Silent Judge"
        },
        "line": {
          "ko": "용서는 해도 삭제는 안 함.",
          "en": "Forgiven. Not deleted."
        },
        "strength": {
          "ko": "상대의 말과 행동이 일치하는지 오래 관찰한다.",
          "en": "You notice whether actions match words."
        },
        "snag": {
          "ko": "서운함을 말하지 않으면 상대는 이유를 모를 수 있다.",
          "en": "Unspoken disappointment can leave others guessing."
        }
      },
      {
        "name": {
          "ko": "웃는 경쟁자",
          "en": "Smiling Rival"
        },
        "line": {
          "ko": "축하해! (나도 곧 간다.)",
          "en": "Congrats! (I'm coming for that spot.)"
        },
        "strength": {
          "ko": "비교를 동력으로 바꾸는 데 능하다.",
          "en": "You turn comparison into momentum."
        },
        "snag": {
          "ko": "쉬어야 할 때도 경쟁의 기준으로 자신을 평가할 수 있다.",
          "en": "Competition can become your yardstick even when you need rest."
        }
      },
      {
        "name": {
          "ko": "감정의 철벽",
          "en": "Emotional Firewall"
        },
        "line": {
          "ko": "내 마음에도 접근 권한이 필요함.",
          "en": "Access to my feelings requires permission."
        },
        "strength": {
          "ko": "불편한 상황에서 경계를 세울 줄 안다.",
          "en": "You can set boundaries in uncomfortable situations."
        },
        "snag": {
          "ko": "거리 두기가 길어지면 대화할 기회도 사라질 수 있다.",
          "en": "Distance can outlast the chance to talk."
        }
      },
      {
        "name": {
          "ko": "완벽주의적 통제자",
          "en": "Control Architect"
        },
        "line": {
          "ko": "계획 B가 아니라 계획 F까지 있음.",
          "en": "Plan B? I have a plan F."
        },
        "strength": {
          "ko": "변수를 미리 발견하고 준비한다.",
          "en": "You anticipate variables and prepare."
        },
        "snag": {
          "ko": "예상 밖의 변화까지 통제하려 하면 지칠 수 있다.",
          "en": "Trying to control every surprise can exhaust you."
        }
      }
    ],
    "questions": [
      {
        "prompt": {
          "ko": "친구가 네가 원하던 기회를 먼저 얻었다.",
          "en": "A friend gets the opportunity you wanted."
        },
        "choices": [
          {
            "label": {
              "ko": "다음 기회를 노릴 계획을 세운다",
              "en": "Plan my next shot"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "한동안 소식을 덜 본다",
              "en": "Mute updates for a while"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "어떤 준비를 했는지 분석한다",
              "en": "Analyze how they prepared"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "축하하고 조용히 기억해 둔다",
              "en": "Congratulate them and quietly remember"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "단체 약속에서 네 의견만 반영되지 않았다.",
          "en": "Your idea is the only one ignored in a group plan."
        },
        "choices": [
          {
            "label": {
              "ko": "다음엔 의견을 덜 낸다",
              "en": "Offer fewer ideas next time"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "더 좋은 제안으로 증명한다",
              "en": "Prove myself with a better idea"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "그 모임에 잠시 거리를 둔다",
              "en": "Take a break from the group"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "결정 과정을 다시 정리한다",
              "en": "Review how the decision was made"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "누군가 네 비밀을 가볍게 농담했다.",
          "en": "Someone jokes about something you told them in confidence."
        },
        "choices": [
          {
            "label": {
              "ko": "어떤 말은 금지인지 분명히 정한다",
              "en": "Set explicit boundaries"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "앞으로 알려줄 정보를 줄인다",
              "en": "Remember to share less with them"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "가볍게 받아치며 흐름을 바꾼다",
              "en": "Joke back and change the dynamic"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "화제를 끝내고 자리를 피한다",
              "en": "End the topic and step away"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "열심히 만든 작업물이 예상보다 반응이 없다.",
          "en": "Something you worked hard on gets little attention."
        },
        "choices": [
          {
            "label": {
              "ko": "알림을 끄고 쉬어 간다",
              "en": "Turn off notifications and rest"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "원인을 나눠 하나씩 점검한다",
              "en": "Break down and inspect the causes"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "반응한 사람을 기억한다",
              "en": "Remember who did respond"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "더 눈에 띄는 다음 작업을 한다",
              "en": "Make the next thing stand out"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "친구가 너와 한 약속을 두 번 취소했다.",
          "en": "A friend cancels on you twice."
        },
        "choices": [
          {
            "label": {
              "ko": "내 일정을 더 재미있게 채운다",
              "en": "Fill my schedule with better plans"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "당분간 약속을 잡지 않는다",
              "en": "Stop making plans for a while"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "앞으로 확인 시간을 정한다",
              "en": "Set a confirmation deadline"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "다음에 먼저 연락하나 본다",
              "en": "See whether they reach out first"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "팀원이 자신의 몫을 네게 넘겼다.",
          "en": "A teammate hands you their share of the work."
        },
        "choices": [
          {
            "label": {
              "ko": "기여 내용을 기억한다",
              "en": "Keep track of contributions"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "결과로 내 실력을 보여준다",
              "en": "Let the outcome prove my skill"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "추가 부탁은 거절한다",
              "en": "Decline extra requests"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "업무 분담을 문서로 정리한다",
              "en": "Document the division of work"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "예상하지 못한 비판을 공개적으로 받았다.",
          "en": "You receive unexpected criticism in public."
        },
        "choices": [
          {
            "label": {
              "ko": "비판을 구체적인 항목으로 바꾼다",
              "en": "Turn criticism into specific points"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "말한 사람과 표현을 기억한다",
              "en": "Remember the person and wording"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "다음 성과로 답한다",
              "en": "Answer with my next achievement"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "혼자 생각할 시간을 갖는다",
              "en": "Take time alone to process"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "가까운 사람이 답장을 미룬다.",
          "en": "Someone close to you leaves you waiting for a reply."
        },
        "choices": [
          {
            "label": {
              "ko": "채팅방을 잠시 닫는다",
              "en": "Close the chat for a while"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "답이 필요한 시점을 명확히 한다",
              "en": "Clarify when I need an answer"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "연락 빈도의 변화를 관찰한다",
              "en": "Observe changes in contact frequency"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "내 할 일에 몰입한다",
              "en": "Focus on my own goals"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "갑자기 일정이 모두 바뀌었다.",
          "en": "Your entire schedule changes suddenly."
        },
        "choices": [
          {
            "label": {
              "ko": "새 상황에서 앞설 기회를 본다",
              "en": "Look for a chance in the new situation"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "잠깐 혼자 정리한다",
              "en": "Take a moment alone"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "새 시간표를 만든다",
              "en": "Build a new schedule"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "누가 변경했는지 확인한다",
              "en": "Check who made the change"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "서운했던 사람이 사과한다.",
          "en": "Someone who disappointed you apologizes."
        },
        "choices": [
          {
            "label": {
              "ko": "사과와 다음 행동을 따로 본다",
              "en": "Separate the apology from future actions"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "더 나은 관계를 만들 기회로 본다",
              "en": "See a chance to improve the relationship"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "천천히 다시 가까워지고 싶다",
              "en": "Prefer to reconnect slowly"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "앞으로 어떻게 할지 합의한다",
              "en": "Agree on what changes next"
            },
            "type": 3
          }
        ]
      }
    ]
  },
  {
    "id": "love",
    "category": "love",
    "kind": "type",
    "minutes": 3,
    "title": {
      "ko": "사랑에 빠지면 나는 어떤 인간일까?",
      "en": "Who do you become when you fall in love?"
    },
    "desc": {
      "ko": "썸과 연애 속에서 드러나는 나의 캐릭터.",
      "en": "Meet the character you become when romance begins."
    },
    "next": "shadow",
    "types": [
      {
        "name": {
          "ko": "비밀 연애 전략가",
          "en": "Secret Strategist"
        },
        "line": {
          "ko": "연락은 우연. 타이밍은 계획적.",
          "en": "Accidental text. Carefully planned timing."
        },
        "strength": {
          "ko": "상대와 분위기의 작은 변화를 잘 알아차린다.",
          "en": "You notice subtle changes in the mood."
        },
        "snag": {
          "ko": "계획에 집중하면 솔직한 표현이 늦어질 수 있다.",
          "en": "Planning can delay honest expression."
        }
      },
      {
        "name": {
          "ko": "직진 로맨티스트",
          "en": "Straight-Line Romantic"
        },
        "line": {
          "ko": "보고 싶으면 보고 싶다고 함.",
          "en": "If I miss you, I say it."
        },
        "strength": {
          "ko": "호감을 명료하게 전달한다.",
          "en": "You communicate affection clearly."
        },
        "snag": {
          "ko": "상대에게도 생각할 시간을 남겨 두면 좋다.",
          "en": "Leave room for the other person's pace."
        }
      },
      {
        "name": {
          "ko": "능청스러운 장난꾼",
          "en": "Playful Flirt"
        },
        "line": {
          "ko": "농담인데 왜 이렇게 진심이지?",
          "en": "Just kidding. Unless...?"
        },
        "strength": {
          "ko": "대화의 긴장을 재미로 풀어 준다.",
          "en": "You ease tension with humor."
        },
        "snag": {
          "ko": "중요한 감정까지 농담으로 전달하면 오해가 생긴다.",
          "en": "Joking about important feelings can create confusion."
        }
      },
      {
        "name": {
          "ko": "조용한 디테일 수집가",
          "en": "Quiet Detail Keeper"
        },
        "line": {
          "ko": "네가 한 말은 내가 더 잘 기억함.",
          "en": "I remember what you said better than you do."
        },
        "strength": {
          "ko": "사소한 취향을 기억하고 배려한다.",
          "en": "You remember small preferences and act on them."
        },
        "snag": {
          "ko": "배려가 말로도 드러나야 상대가 알아차릴 수 있다.",
          "en": "Care sometimes needs words to be noticed."
        }
      }
    ],
    "questions": [
      {
        "prompt": {
          "ko": "새벽 1시, 좋아하는 사람이 ‘자?’라고 보냈다.",
          "en": "At 1 a.m., your crush texts 'Awake?'"
        },
        "choices": [
          {
            "label": {
              "ko": "바로 보고 싶었다고 말한다",
              "en": "Say I missed them right away"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "왜, 나 보고 싶어?",
              "en": "Why, miss me?"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "전에 힘들다던 일이 생각나서 괜찮냐고 묻는다",
              "en": "Ask if the thing they worried about is okay"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "조금 기다렸다 자연스럽게 답한다",
              "en": "Wait a little and reply casually"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "상대가 주말에 시간이 비었다고 한다.",
          "en": "They mention being free this weekend."
        },
        "choices": [
          {
            "label": {
              "ko": "자연스럽게 갈 곳을 화제에 올린다",
              "en": "Casually bring up a place"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "같이 만나자고 바로 제안한다",
              "en": "Ask to meet directly"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "나랑 놀 사람 모집 중이라고 농담한다",
              "en": "Joke that I'm recruiting a weekend buddy"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "전에 가고 싶다던 곳을 떠올린다",
              "en": "Remember where they wanted to go"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "대화가 잠시 끊겼다.",
          "en": "The conversation goes quiet."
        },
        "choices": [
          {
            "label": {
              "ko": "이전에 못다 한 이야기를 묻는다",
              "en": "Ask about an unfinished story"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "좋은 타이밍에 새 화제를 꺼낸다",
              "en": "Wait for a good moment to change topic"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "더 이야기하고 싶다고 말한다",
              "en": "Say I want to keep talking"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "재미있는 밈을 보낸다",
              "en": "Send a funny meme"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "처음 둘이 사진을 찍었다.",
          "en": "You take your first photo together."
        },
        "choices": [
          {
            "label": {
              "ko": "이 사진 유료 공개라고 농담한다",
              "en": "Joke about charging for the photo"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "사진을 소중히 저장한다",
              "en": "Save it carefully"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "올릴지 분위기를 먼저 본다",
              "en": "Read the mood before posting"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "좋은 추억이라고 바로 말한다",
              "en": "Say it's a lovely memory"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "상대가 새 옷을 입고 왔다.",
          "en": "They show up in a new outfit."
        },
        "choices": [
          {
            "label": {
              "ko": "잘 어울린다고 바로 말한다",
              "en": "Say they look great"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "오늘 모델 촬영 있냐고 묻는다",
              "en": "Ask if they have a modeling shoot"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "좋아하던 색을 입었다는 걸 알아챈다",
              "en": "Notice it's their favorite color"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "자연스럽게 스타일 이야기를 한다",
              "en": "Naturally bring up style"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "상대가 시험이나 일로 지쳐 있다.",
          "en": "They're exhausted after work or an exam."
        },
        "choices": [
          {
            "label": {
              "ko": "바쁜 시간이 끝난 뒤 연락한다",
              "en": "Text after their busy time ends"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "내가 도울 게 있냐고 묻는다",
              "en": "Ask how I can help"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "가볍게 웃을 이야기를 보낸다",
              "en": "Send something that makes them laugh"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "좋아하는 간식을 챙긴다",
              "en": "Bring their favorite snack"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "둘의 취향이 다른 영화를 고르게 됐다.",
          "en": "You have different tastes in movies."
        },
        "choices": [
          {
            "label": {
              "ko": "지난번 상대가 양보한 걸 기억한다",
              "en": "Remember they compromised last time"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "둘 다 괜찮은 후보를 찾는다",
              "en": "Find an option we both like"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "각자 보고 싶은 걸 솔직히 말하자 한다",
              "en": "Suggest we say what we want"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "진 사람은 팝콘 사기라고 한다",
              "en": "Joke that the loser buys popcorn"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "친구가 너희 둘이 사귀냐고 물었다.",
          "en": "A friend asks if you're dating."
        },
        "choices": [
          {
            "label": {
              "ko": "기자회견 때 발표한다고 한다",
              "en": "Say I'll announce it at a press conference"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "상대가 불편하지 않게 화제를 돌린다",
              "en": "Change topic so they aren't uncomfortable"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "상대 반응을 살핀다",
              "en": "Check their reaction"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "호감이 있다고 솔직히 말한다",
              "en": "Honestly say I'm interested"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "상대의 생일이 다가온다.",
          "en": "Their birthday is coming up."
        },
        "choices": [
          {
            "label": {
              "ko": "축하하고 싶다고 미리 이야기한다",
              "en": "Tell them I'd love to celebrate"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "재미있는 카드 문구를 준비한다",
              "en": "Prepare a funny card"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "전에 지나가듯 좋아했다던 걸 준비한다",
              "en": "Get something they once casually liked"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "일정과 선물 타이밍을 짠다",
              "en": "Plan the timing and gift"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "헤어질 시간이 됐는데 더 있고 싶다.",
          "en": "It's time to go, but you want to stay longer."
        },
        "choices": [
          {
            "label": {
              "ko": "다음에 만날 이유를 만든다",
              "en": "Find a reason to meet again"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "조금 더 같이 있자고 한다",
              "en": "Ask to stay a little longer"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "오늘 연장전 없냐고 묻는다",
              "en": "Ask if there's overtime"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "집에 잘 갔는지 나중에 확인한다",
              "en": "Check later that they got home safely"
            },
            "type": 3
          }
        ]
      }
    ]
  },
  {
    "id": "startup",
    "category": "ambition",
    "kind": "type",
    "minutes": 4,
    "title": {
      "ko": "자본금 0원, 당신이라면 어떻게 시작할까?",
      "en": "Zero budget: how would you start a business?"
    },
    "desc": {
      "ko": "스마트폰과 30일. 어떤 창업 전략을 선택할까?",
      "en": "One phone, 30 days. What's your startup play?"
    },
    "next": "brain",
    "types": [
      {
        "name": {
          "ko": "시장의 빈틈 사냥꾼",
          "en": "Niche Hunter"
        },
        "line": {
          "ko": "불평을 들으면 사업 아이디어가 생김.",
          "en": "Complaints sound like business ideas."
        },
        "strength": {
          "ko": "무료 실험: 한 분야의 불만 리뷰 30개를 정리하고 5명에게 문제를 확인한다.",
          "en": "Free experiment: sort 30 complaint reviews and validate a problem with five people."
        },
        "snag": {
          "ko": "자료 수집만 하다 출시를 미룰 수 있다.",
          "en": "Research can delay launching."
        }
      },
      {
        "name": {
          "ko": "한 기능 장인",
          "en": "One-Feature Maker"
        },
        "line": {
          "ko": "기능은 하나. 완성도는 백.",
          "en": "One feature. A hundred percent effort."
        },
        "strength": {
          "ko": "무료 실험: 핵심 기능 하나를 종이 또는 무료 웹 도구로 만들고 3명에게 써보게 한다.",
          "en": "Free experiment: build one feature on paper or a free web tool and test with three people."
        },
        "snag": {
          "ko": "고객 확인 전에 너무 오래 다듬지 않기.",
          "en": "Avoid polishing too long before validating demand."
        }
      },
      {
        "name": {
          "ko": "커뮤니티 설계자",
          "en": "Community Builder"
        },
        "line": {
          "ko": "사람이 모이면 가능성이 생김.",
          "en": "People first. Possibilities follow."
        },
        "strength": {
          "ko": "무료 실험: 관심사 글 3개를 발행하고 댓글에서 공통 관심사를 찾는다.",
          "en": "Free experiment: publish three interest posts and find common themes in replies."
        },
        "snag": {
          "ko": "참여자가 실제 필요한 것을 확인해야 한다.",
          "en": "Check what participants actually need."
        }
      },
      {
        "name": {
          "ko": "문제 수리공",
          "en": "Problem Fixer"
        },
        "line": {
          "ko": "복잡한 건 싫고 해결은 빠르게.",
          "en": "Less complexity. More fixes."
        },
        "strength": {
          "ko": "무료 실험: 한 사람의 반복 작업을 무료로 한 번 간소화하고 전후 시간을 기록한다.",
          "en": "Free experiment: streamline one person's recurring task once and record time saved."
        },
        "snag": {
          "ko": "개별 요구를 반복 가능한 형태로 정리할 필요가 있다.",
          "en": "Turn individual requests into repeatable solutions."
        }
      }
    ],
    "questions": [
      {
        "prompt": {
          "ko": "스마트폰과 30일, 자본금은 0. 첫날은?",
          "en": "A phone, 30 days, zero budget. Day one?"
        },
        "choices": [
          {
            "label": {
              "ko": "작은 제품 만들기",
              "en": "Make a tiny product"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "관심사 계정 시작",
              "en": "Start a niche account"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "지인의 불편 하나 해결",
              "en": "Fix a friend's problem"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "리뷰에서 빈틈 찾기",
              "en": "Find gaps in reviews"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "한 시간만 쓸 수 있다면?",
          "en": "You have only one hour. What do you do?"
        },
        "choices": [
          {
            "label": {
              "ko": "경쟁 제품 조사",
              "en": "Research competitors"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "기능을 더 쉽게 만들기",
              "en": "Make a feature easier"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "잠재 이용자와 이야기하기",
              "en": "Talk to potential users"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "수작업으로 서비스 제공",
              "en": "Deliver the service manually"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "첫 고객이 가격을 물었다.",
          "en": "Your first prospect asks about price."
        },
        "choices": [
          {
            "label": {
              "ko": "작은 범위의 작업을 제안한다",
              "en": "Offer a small scoped task"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "대안 가격을 비교한다",
              "en": "Compare alternatives"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "제공하는 기능을 설명한다",
              "en": "Explain the feature"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "어떤 점이 필요한지 대화를 이어간다",
              "en": "Discuss what they need"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "아무도 링크를 클릭하지 않았다.",
          "en": "Nobody clicks your link."
        },
        "choices": [
          {
            "label": {
              "ko": "사람들이 있는 커뮤니티에 의견을 묻는다",
              "en": "Ask a relevant community"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "직접 필요한 사람 한 명에게 보여준다",
              "en": "Show one person who needs it"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "대상과 제목을 바꿔 본다",
              "en": "Change audience and headline"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "첫 화면을 개선한다",
              "en": "Improve the first screen"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "경쟁자가 무료 서비스를 내놓았다.",
          "en": "A competitor launches a free service."
        },
        "choices": [
          {
            "label": {
              "ko": "특화 기능을 더 좋게 만든다",
              "en": "Improve my specialized feature"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "이용자 관계를 강화한다",
              "en": "Strengthen user relationships"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "더 빠른 맞춤 해결을 제공한다",
              "en": "Offer a faster tailored fix"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "그들이 놓친 고객을 찾는다",
              "en": "Find customers they missed"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "이용자 한 명이 기능 세 개를 부탁한다.",
          "en": "One user asks for three new features."
        },
        "choices": [
          {
            "label": {
              "ko": "같은 수요가 더 있는지 확인",
              "en": "Check whether demand is shared"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "핵심 기능과 맞는 하나만 선택",
              "en": "Choose one aligned with the core"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "다른 이용자 의견을 모음",
              "en": "Collect other users' opinions"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "당장 가장 불편한 것부터 해결",
              "en": "Solve the most painful issue first"
            },
            "type": 3
          }
        ]
      },
      {
        "prompt": {
          "ko": "첫 주의 성공 기준은?",
          "en": "What's success in week one?"
        },
        "choices": [
          {
            "label": {
              "ko": "시간을 절약한 고객 하나",
              "en": "One customer who saved time"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "수요가 있는 틈새 하나",
              "en": "One promising niche"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "작동하는 기능 하나",
              "en": "One working feature"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "대화에 참여한 사람들",
              "en": "People joining the conversation"
            },
            "type": 2
          }
        ]
      },
      {
        "prompt": {
          "ko": "홍보비 없이 새로운 이용자를 만나려면?",
          "en": "How do you reach new users without an ad budget?"
        },
        "choices": [
          {
            "label": {
              "ko": "공동 관심사 모임",
              "en": "A shared-interest group"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "필요한 사람에게 직접 제안",
              "en": "Directly offer help to someone"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "검색 질문에 맞는 콘텐츠",
              "en": "Content answering search questions"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "제품의 짧은 데모",
              "en": "A short product demo"
            },
            "type": 1
          }
        ]
      },
      {
        "prompt": {
          "ko": "반복 작업이 늘어나기 시작했다.",
          "en": "Repetitive work begins to pile up."
        },
        "choices": [
          {
            "label": {
              "ko": "자동화 기능을 만든다",
              "en": "Build automation"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "운영 방식을 참여자와 나눈다",
              "en": "Share operations with participants"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "자주 쓰는 해결법을 템플릿화한다",
              "en": "Template common solutions"
            },
            "type": 3
          },
          {
            "label": {
              "ko": "수익성 낮은 일을 줄인다",
              "en": "Cut low-value work"
            },
            "type": 0
          }
        ]
      },
      {
        "prompt": {
          "ko": "30일 뒤 다음 프로젝트를 결정한다면?",
          "en": "After 30 days, how do you choose the next project?"
        },
        "choices": [
          {
            "label": {
              "ko": "확인된 시장의 틈새",
              "en": "The validated market gap"
            },
            "type": 0
          },
          {
            "label": {
              "ko": "가장 잘 작동한 기능",
              "en": "The best-performing feature"
            },
            "type": 1
          },
          {
            "label": {
              "ko": "계속 찾아오는 사람들",
              "en": "The people who keep returning"
            },
            "type": 2
          },
          {
            "label": {
              "ko": "반복적으로 해결한 문제",
              "en": "The problem I repeatedly solved"
            },
            "type": 3
          }
        ]
      }
    ]
  }
];
