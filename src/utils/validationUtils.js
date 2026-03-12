function validateScore(score) {
  if (typeof score !== "number" || score < 0 || score > 100) {
    throw new Error("Invalid score");
  }
}

function ensureCandidate(candidate) {
  if (!candidate) {
    throw new Error("Candidate not found");
  }
}

module.exports = { validateScore, ensureCandidate };
