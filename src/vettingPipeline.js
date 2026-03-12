// /**
//  * VettingPipeline - Nextdev's engineer screening system
//  *
//  * Screens candidates through three stages: LinkedIn Analysis → Technical Screen → AI Interview.
//  */

const Candidate = require("./models/Candidate");
const { STAGES, SCORE_WEIGHTS } = require("./constants/pipelineConstants");
const { average, roundTwo } = require("./utils/scoreUtils");
const { validateScore, ensureCandidate } = require("./utils/validationUtils");
const { getNextStage } = require("./services/stageService");
const matchCandidate = require("./services/matchingService");

class VettingPipeline {
  constructor(options = {}) {
    this.candidates = [];
    this.scores = {};
    this.commitments = {};
    this.nextId = 0;
    this.passingScore = options.passingScore ?? 60;
  }

  /* -------------------------
     Candidate Registration
  -------------------------- */

  registerCandidate(candidateData) {
    const { email, name, skills, rate, maxHours } = candidateData;

    const existing = this.candidates.find((c) => c.email === email);

    if (existing) {
      existing.name = name;
      existing.skills = skills;
      existing.rate = rate;
      existing.maxHours = maxHours;
      return existing.id;
    }

    const id = this.nextId++;

    const candidate = new Candidate(id, email, name, skills, rate, maxHours);

    this.candidates.push(candidate);

    return id;
  }

  /* -------------------------
     Score Recording
  -------------------------- */

  recordScore(candidateId, stage, score) {
    const candidate = this.candidates.find((c) => c.id === candidateId);
    ensureCandidate(candidate);

    if (!STAGES.includes(stage) || stage === "vetted") {
      throw new Error("Invalid stage");
    }

    validateScore(score);

    if (!this.scores[candidateId]) {
      this.scores[candidateId] = {
        linkedin: [],
        technical: [],
        interview: [],
      };
    }

    this.scores[candidateId][stage].push(score);

    return { candidateId, stage, score, recorded: true };
  }

  /* -------------------------
     Stage Advancement
  -------------------------- */

  advanceStage(candidateId) {
    const candidate = this.candidates.find((c) => c.id === candidateId);
    ensureCandidate(candidate);

    if (candidate.stage === "vetted") {
      return "vetted";
    }

    const stageScores = this.scores[candidateId]?.[candidate.stage];

    if (!stageScores || stageScores.length === 0) {
      throw new Error("No scores recorded for stage");
    }

    const avg = average(stageScores);

    if (avg < this.passingScore) {
      throw new Error("Score below passing threshold");
    }

    const nextStage = getNextStage(candidate.stage);

    candidate.stage = nextStage;

    return nextStage;
  }

  /* -------------------------
     Vetting Score
  -------------------------- */

  calculateVettingScore(candidateId) {
    const candidateScores = this.scores[candidateId];
    if (!candidateScores) return 0;

    const averages = {};
    let totalWeight = 0;

    for (const stage in SCORE_WEIGHTS) {
      const scores = candidateScores[stage];

      if (scores && scores.length > 0) {
        averages[stage] = average(scores);
        totalWeight += SCORE_WEIGHTS[stage];
      }
    }

    if (totalWeight === 0) return 0;

    let finalScore = 0;

    for (const stage in averages) {
      const normalizedWeight = SCORE_WEIGHTS[stage] / totalWeight;
      finalScore += averages[stage] * normalizedWeight;
    }

    return roundTwo(finalScore);
  }

  /* -------------------------
     Role Matching
  -------------------------- */

  matchToRole(candidateId, role) {
    const candidate = this.candidates.find((c) => c.id === candidateId);
    ensureCandidate(candidate);

    const score = this.calculateVettingScore(candidateId);

    return matchCandidate(candidate, role, this.commitments, score);
  }

  /* -------------------------
     Leaderboard
  -------------------------- */

  getLeaderboard(stage) {
    const results = [];

    for (const candidate of this.candidates) {
      const stageScores = this.scores[candidate.id]?.[stage];

      if (!stageScores || stageScores.length === 0) continue;

      const avg = average(stageScores);

      if (avg < this.passingScore) continue;

      results.push({
        id: candidate.id,
        name: candidate.name,
        score: roundTwo(avg),
      });
    }

    return results.sort((a, b) => b.score - a.score);
  }

  /* -------------------------
     Project Commitments
  -------------------------- */

  commitMatch(candidateId, projectId, hours) {
    if (!this.commitments[candidateId]) {
      this.commitments[candidateId] = [];
    }

    this.commitments[candidateId].push({ projectId, hours });
  }
}

module.exports = VettingPipeline;
