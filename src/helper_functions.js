const { errorMessages } = require("./error_messages");
const dotenv = require("dotenv");
dotenv.config();

const githubToken = process.env.GITHUB_API_TOKEN;

const tokenCheck = (token) => {
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
};

function validateDate(date) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  const fullDate = new Date(date);
  const day = parseInt(date.slice(8, 10));
  if (
    !regex.test(date) ||
    fullDate.toString() === "Invalid Date" ||
    day !== fullDate.getDate()
  ) {
    return false;
  }
  return true;
}

function validateData(owner, repo, startDate, endDate) {
  const currDate = new Date();
  if (startDate > endDate) {
    throw new Error(errorMessages.startExceedsEnd);
  }
  if (typeof owner !== "string") {
    throw new Error(errorMessages.invalidOwner);
  }
  if (typeof repo !== "string") {
    throw new Error(errorMessages.invalidRepo);
  }
  if (!validateDate(startDate) || !validateDate(endDate)) {
    throw new Error(errorMessages.invalidDate);
  }
  if (new Date(startDate) > currDate || new Date(endDate) > currDate) {
    throw new Error(errorMessages.dateExceedsCurrentDate);
  }
}

async function ownerCheck(owner) {
  const headers = tokenCheck(githubToken);
  const response = await fetch(`https://api.github.com/users/${owner}`, {
    method: "GET",
    headers,
  });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(errorMessages.ownerNotFound(owner));
    } else if (response.status === 403) {
      throw new Error(errorMessages.rateLimit);
    }
  }
}

async function repoCheck(repo, owner) {
  const headers = tokenCheck(githubToken);
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}`,
    {
      method: "GET",
      headers,
    }
  );
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(errorMessages.repoNotFound(repo, owner));
    } else if (response.status === 403) {
      throw new Error(errorMessages.rateLimit);
    }
  }
}

async function fetchPulls({ owner, repo, startDate, endDate, prs, page = 1 }) {
  const headers = tokenCheck(githubToken);
  const per_page = 100;
  const data = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls?state=all&per_page=${per_page}&page=${page}`,
    {
      method: "GET",
      headers,
    }
  );

  const responseData = await data.json();

  responseData.forEach((pr) => {
    const prStart = new Date(pr.created_at);
    const prUpdated = new Date(pr.updated_at);
    const prClosed = pr.closed_at ? new Date(pr.closed_at) : null;
    const prMerged = pr.merged_at ? new Date(pr.merged_at) : null;

    if (
      (prStart >= startDate && prStart < endDate) ||
      (prUpdated >= startDate && prUpdated < endDate) ||
      (prClosed && prClosed >= startDate && prClosed && prClosed < endDate) ||
      (prMerged && prMerged >= startDate && prMerged && prMerged < endDate)
    ) {
      prs.push({
        id: pr.id,
        user: pr.user.login,
        title: pr.title,
        state: pr.state,
        created_at: pr.created_at.slice(0, 10),
      });
    }
  });

  if (responseData.length === per_page) {
    await fetchPulls({ owner, repo, startDate, endDate, prs, page: page + 1 });
  }
  return prs;
}

module.exports = { fetchPulls, validateData, ownerCheck, repoCheck };
