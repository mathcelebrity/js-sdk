# MathCelebrity JavaScript SDK

Solve math problems with step-by-step solutions, and generate quizzes and practice problems, from Node.js. This is the official client for the [MathCelebrity math solver API](https://github.com/mathcelebrity/api).

[API documentation](https://www.mathcelebrity.com/apidocs.php) · [API release notes](https://api.mathcelebrity.com/release-notes.php)

Needs Node.js 20 or newer. It has no other dependencies.

## Install

```bash
npm install mathcelebrity-sdk
```

## Use it with an API key

```js
const MathCelebrityAPI = require("mathcelebrity-sdk");

const api = new MathCelebrityAPI("YOUR_API_KEY");
const result = await api.solve("2x + 5 = 15");
```

It has TypeScript types built in, so there is no `@types` package to install. In TypeScript or an ES module, import it like this:

```ts
import { MathCelebrityAPI } from "mathcelebrity-sdk";
```

| Permission | Methods |
|---|---|
| `math:solve` | `solve(problem)`, `solution(problem)`, `random(filters)` |
| `math:read` | `define(word)`, `subjects()`, `calculators()` |
| `quiz:generate` | `quiz()`, `quizQuestions(calculatorId, count)` |
| `puzzle:generate` | `sudoku()`, `anagram()` |
| `catalog:read` | `products()` |

An API key can use all of them. An app connected with OAuth can use the ones it was given permission for.

## Practice problems

`random()` returns one practice problem with its standards, common mistakes and a link to the worked solution. All filters are optional.

```js
const practice = await api.random({ topic: "ratio", grade: "6" });
console.log(practice.random_problem, practice.solution_url);
```

- `topic`: one or a few simple words, such as `ratio`
- `grade`: `K`, `1` to `12`, `high school` or `college`
- `difficulty`: `beginner`, `intermediate` or `advanced`
- `standard`: a Common Core, TEKS, BEST, CES or SOL code, or its start, such as `6.RP`

When nothing fits, the reply has `error_code` 404 and an `error` message. A wrong value gives `error_code` 422.

## Connect a member with OAuth 2.0

Use OAuth when your app works for other people. They sign in at MathCelebrity and agree, and your app never sees their password or an API key.
[Register your app](https://www.mathcelebrity.com/developer-apps.php) first. It works for your own account at once, and for other people after MathCelebrity has reviewed it.

```js
const { MathCelebrityOAuth } = MathCelebrityAPI;
const oauth = new MathCelebrityOAuth({ clientId, clientSecret, redirectUri }); // no clientSecret for apps without a server

// 1. Keep state and codeVerifier in this person's session, then send the person to url
const { url, state, codeVerifier } = await oauth.authorizationUrl(["math:solve", "math:read"]);

// 2. On your return address
const tokens = await oauth.exchange(req.url, { state, codeVerifier });
const api = new MathCelebrityAPI(tokens.access_token);

// 3. Later
const newer = await oauth.refresh(tokens.refresh_token);
await oauth.revoke(newer.refresh_token); // ends the connection
```

- An access token works for 10 minutes. You get a refresh token only if your app was registered to stay connected.
- A refresh token works once. Save the new one before you use the new access token, and never refresh twice at the same time.
- After `invalid_grant`, send the person through the connection again.
- Never put a client secret or an API key in a browser, mobile or desktop app.

A complete small app is in [example-oauth.js](example-oauth.js).

## Errors

A refused call throws `MathCelebrityError` with `status`, `code`, `body` and, after a 429, `retryAfter` in seconds.

Some older endpoints answer a missing or unreadable problem with HTTP 200 and an `error_code` in the reply, so check for that too.

## More

There are also SDKs for [Python](https://github.com/mathcelebrity/python-sdk) and [PHP](https://github.com/mathcelebrity/php-sdk). AI assistants can connect to the [MCP server](https://github.com/mathcelebrity/api#mcp-server-for-ai-assistants).

## How to cite

Use the details in [CITATION.cff](CITATION.cff), or "Cite this repository" in the About box on GitHub. Give the version that you used, such as v1.3.0.

## License

[MIT](LICENSE)
