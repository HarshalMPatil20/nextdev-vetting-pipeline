class Candidate {
  constructor(id, email, name, skills, rate, maxHours) {
    this.id = id;
    this.email = email;
    this.name = name;
    this.skills = skills;
    this.rate = rate;
    this.maxHours = maxHours;
    this.stage = "linkedin";
  }
}

module.exports = Candidate;
