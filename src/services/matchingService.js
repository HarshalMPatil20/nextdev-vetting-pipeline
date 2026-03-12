function matchCandidate(candidate, role, commitments, vettingScore) {
  const vetted = candidate.stage === "vetted";

  const matchedSkills = role.requiredSkills.filter((skill) =>
    candidate.skills.includes(skill),
  );

  const skillCoverage =
    role.requiredSkills.length === 0
      ? 0
      : matchedSkills.length / role.requiredSkills.length;

  const skillOk = skillCoverage >= 0.7;

  let budgetOk = true;

  if (candidate.rate !== "negotiable") {
    budgetOk = candidate.rate <= role.budget;
  }

  const committed = (commitments[candidate.id] || []).reduce(
    (sum, c) => sum + c.hours,
    0,
  );

  const available = candidate.maxHours - committed;

  const availabilityOk = available >= role.hoursNeeded;

  const matched = vetted && skillOk && budgetOk && availabilityOk;

  return {
    matched,
    score: vettingScore,
    details: {
      vetted,
      skillCoverage,
      budgetOk,
      availabilityOk,
    },
  };
}

module.exports = matchCandidate;
