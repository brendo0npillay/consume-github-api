const { getPullRequests } = require("../src/consume_github_api");
const { errorMessages } = require("../src/error_messages");

describe("getPullRequests function", () => {
  let mockResponse;
  let expectedResponse;
  let isRateLimitReached;
  let testData;
  beforeEach(() => {
    testData = {
      owner: "testOwner",
      repo: "testRepo",
      startDate: "2021-12-30",
      endDate: "2022-01-10",
    };
    mockResponse = [
      {
        id: 1,
        user: { login: "test user" },
        title: "test title",
        state: "open",
        created_at: "2022-01-01",
      },
    ];

    expectedResponse = [
      {
        id: 1,
        user: "test user",
        title: "test title",
        state: "open",
        created_at: "2022-01-01",
      },
    ];

    isRateLimitReached = false;

    spyOn(global, "fetch").and.callFake((url) => {
      if (isRateLimitReached) {
        return Promise.resolve({
          ok: false,
          status: 403,
          json: () => ({ message: "API rate limit exceeded" }),
        });
      }
      if (url.includes("nonexistentRepo")) {
        return Promise.resolve({
          ok: false,
          status: 404,
          json: () => ({ message: "Repository not found" }),
        });
      }
      if (url.includes("nonexistentOwner")) {
        return Promise.resolve({
          ok: false,
          status: 404,
          json: () => ({ message: "Owner not found" }),
        });
      }

      return Promise.resolve({
        json: () => Promise.resolve(mockResponse),
      });
    });
  });

  it("Should fetch data from the api", async () => {
    const data = await getPullRequests(testData);

    expect(data).toEqual(expectedResponse);
    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.github.com/repos/testOwner/testRepo/pulls?state=all&per_page=100&page=1",
      jasmine.objectContaining({})
    );
  });

  it("Should throw an error if the owner is not a valid string", async () => {
    testData.owner = true;
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.invalidOwner
    );
  });

  it("Should throw an error if the repository name is not a valid string", async () => {
    testData.repo = 42;
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.invalidRepo
    );
  });

  it("Should throw an error if the start date exceeds the end date", async () => {
    testData.startDate = "2023-12-30";
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.startExceedsEnd
    );
  });

  it("Should throw an error if date format is invalid", async () => {
    testData.startDate = "2021-a word-30";
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.invalidDate
    );
  });

  it("Should throw an error if date is greater than current date", async () => {
    testData.endDate = "2025-01-10";
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.dateExceedsCurrentDate
    );
  });

  it("Should throw an error if the owner does not exist", async () => {
    testData.owner = "nonexistentOwner";
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.ownerNotFound(testData.owner)
    );
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      `https://api.github.com/users/${testData.owner}`,
      jasmine.objectContaining({})
    );
  });

  it("Should throw an error if the repo does not exist", async () => {
    testData.repo = "nonexistentRepo";
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.repoNotFound(testData.repo, testData.owner)
    );
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch).toHaveBeenCalledWith(
      `https://api.github.com/repos/${testData.owner}/${testData.repo}`,
      jasmine.objectContaining({})
    );
  });

  it("Should throw an error if the rate limit is exceeded", async () => {
    isRateLimitReached = true;
    await expectAsync(getPullRequests(testData)).toBeRejectedWithError(
      errorMessages.rateLimit
    );
  });
});