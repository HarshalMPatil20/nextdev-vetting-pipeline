const { STAGES } = require("../constants/pipelineConstants");

function getNextStage(currentStage) {
  const index = STAGES.indexOf(currentStage);
  return STAGES[index + 1] || currentStage;
}

module.exports = { getNextStage };
