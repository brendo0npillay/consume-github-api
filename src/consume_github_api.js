const {
  fetchPulls,
  validateData,
  ownerCheck,
  repoCheck,
} = require("./helper_functions");

async function getPullRequests({ owner, repo, startDate, endDate }) {
  const pullRequests = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setDate(end.getDate() + 1);

  validateData(owner, repo, startDate, endDate);
  await ownerCheck(owner);
  await repoCheck(repo, owner);
  await fetchPulls({
    owner: owner,
    repo: repo,
    startDate: start,
    endDate: end,
    prs: pullRequests,
  });

  return pullRequests;
}

module.exports = { getPullRequests };
