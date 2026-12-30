# Consume GitHub API

A small Node.js module that fetches the pull requests of a GitHub repository within a date range, using the GitHub REST API.

Project brief: http://syllabus.africacode.net/projects/github-api-consume/part1/

## Requirements

- Node.js 18 or later (uses the built-in `fetch`)
- npm

## Installation

```bash
git clone https://github.com/brendo0npillay/consume-github-api.git
cd consume-github-api
npm install
```

## Configuration

A GitHub token is optional, but raises your API rate limit. To use one, create a `.env` file in the project root:

```
GITHUB_API_TOKEN=your_token_here
```

`.env` is listed in `.gitignore`, so it isn't committed.

## Usage

```js
const { getPullRequests } = require("./src/consume_github_api");

getPullRequests({
  owner: "octocat",
  repo: "Hello-World",
  startDate: "2024-01-01",
  endDate: "2024-01-31",
})
  .then((pullRequests) => console.log(pullRequests))
  .catch((error) => console.error(error.message));
```

### Parameters

| Name        | Type   | Description                              |
| ----------- | ------ | ---------------------------------------- |
| `owner`     | string | Repository owner                         |
| `repo`      | string | Repository name                          |
| `startDate` | string | Start of the range, `YYYY-MM-DD`         |
| `endDate`   | string | End of the range (inclusive), `YYYY-MM-DD` |

### Output

A pull request is included if it was created, updated, closed or merged within the range.

```json
[
  {
    "id": 1,
    "user": "username",
    "title": "Pull request title",
    "state": "open",
    "created_at": "2024-01-15"
  }
]
```

### Errors

The function rejects with a descriptive error when:

- the owner or repository name isn't a string, or can't be found
- a date is invalid or in the future
- the start date is after the end date
- the API rate limit is exceeded

## Testing

Tests use [Jasmine](https://jasmine.github.io/) with a mocked `fetch`, so no network calls are made.

```bash
npm test
```

## Project structure

```
src/
  consume_github_api.js   # getPullRequests entry point
  helper_functions.js     # validation and API requests
  error_messages.js       # error message definitions
spec/
  consume_github_api_spec.js
  support/jasmine.mjs
```

## License

ISC
