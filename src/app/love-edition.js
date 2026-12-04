// Stable question IDs distinguish the original chat and the relationship profiles.
export function relationshipRoute(test, answers) {
  const edition = test.relationship;
  if (!edition || Object.keys(answers).some(id => /^q\d+$/.test(id))) return test;
  const votes = relationshipVotes(edition.base, answers);
  const complete = edition.base.every(q => Object.hasOwn(q.sides, answers[q.id]));
  const extra = complete ? edition.extra.filter(q => votes[q.axis][0] === 2 && votes[q.axis][1] === 2) : [];
  return { ...test, play: 'scene', axes: true, results: edition.results, questions: edition.base.concat(extra) };
}

export function relationshipVotes(questions, answers) {
  const votes = [[0, 0], [0, 0], [0, 0]];
  for (const q of questions) {
    if (q.sides && Object.hasOwn(q.sides, answers[q.id])) votes[q.axis][q.sides[answers[q.id]]]++;
  }
  return votes;
}

export function outcomes(test) {
  return test.relationship ? test.results.concat(test.relationship.results) : test.results;
}
