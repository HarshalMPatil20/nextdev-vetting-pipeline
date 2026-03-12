function average(scores) {
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

function roundTwo(value) {
  return Number(value.toFixed(2));
}

module.exports = { average, roundTwo };
