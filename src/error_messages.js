const errorMessages = {
  ownerNotFound: (owner) => `User ${owner} not found.`,
  repoNotFound: (repo, owner) => `Repository ${repo} not found for owner ${owner}.`,
  rateLimit:
    "API rate limit exceeded, please wait before making more requests.",
  startExceedsEnd: "Starting date cannot be greater than end date.",
  invalidOwner: "Owner name should be a valid string.",
  invalidRepo: "Repository name should be a valid string.",
  invalidDate: "Incorrect date format, use format YYYY-MM-DD or check date data.",
  dateExceedsCurrentDate:
    "Starting date or end date cannot exceed the current date.",
};

module.exports = { errorMessages };