"use strict";

const VERSION = "1.2.0";
const API = "https://api.mathcelebrity.com";

/** Thrown when the API refuses a call. `status` is the HTTP status, `body` the decoded reply, `retryAfter` the seconds to wait after a 429. */
class MathCelebrityError extends Error {
  constructor(status, body, headers) {
    const b = body && typeof body === "object" ? body : {};
    const why = b.error_description || b.detail || b.error || b.title || "";
    super(`API Error: ${status}${why ? ` ${why}` : ""}`);
    this.name = "MathCelebrityError";
    this.status = status;
    this.code = b.code || b.error || null;
    this.body = body;
    const wait = parseInt((headers && headers.get("retry-after")) || "", 10);
    this.retryAfter = Number.isNaN(wait) ? null : wait;
  }
}

async function send(url, options, timeout) {
  const headers = { Accept: "application/json", ...options.headers };
  // Browsers set their own User-Agent
  if (typeof process !== "undefined" && process.versions && process.versions.node) headers["User-Agent"] = `MathCelebrity-JS-SDK/${VERSION}`;
  // A redirect is never followed, so a key or token cannot travel to another address
  const response = await fetch(url, { ...options, headers, redirect: "error", signal: AbortSignal.timeout(timeout) });
  const text = await response.text();
  let body = null;
  try { body = text === "" ? null : JSON.parse(text); } catch { body = text; }
  if (!response.ok) throw new MathCelebrityError(response.status, body, response.headers);
  if (typeof body === "string") throw new MathCelebrityError(response.status, { error: "The reply was not JSON" }, response.headers);
  return body;
}

/** Calls the API with an API key, or with an OAuth access token. */
class MathCelebrityAPI {
  constructor(keyOrToken, baseURL = API, { timeout = 30000 } = {}) {
    this.apiKey = keyOrToken;
    this.baseURL = baseURL.replace(/\/+$/, "");
    this.timeout = timeout;
  }

  async request(endpoint, data = {}) {
    return send(`${this.baseURL}/${endpoint}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }, this.timeout);
  }

  /** math:solve */
  solve(problem) { return this.request("solve", { problem }); }
  /** math:solve. One practice problem. All filters are optional: { topic, grade, difficulty, standard } */
  random(filters = {}) { return this.request("random", filters); }
  /** math:solve. Plain-text answer and steps. */
  solution(problem) { return this.request("v1/solutions", { problem }); }
  /** quiz:generate. One random quiz question. */
  quiz(options = {}) { return this.request("randomquiz", options); }
  /** quiz:generate. 1 to 20 questions of one calculator. */
  quizQuestions(calculatorId, count = 5) { return this.request("v1/quizzes", { calculator_id: calculatorId, count }); }
  /** puzzle:generate */
  sudoku() { return this.request("sudoku"); }
  anagram() { return this.request("anagram"); }
  /** math:read */
  define(word) { return this.request("define", { word }); }
  subjects() { return this.request("subjects"); }
  calculators() { return this.request("calculators"); }
  /** catalog:read */
  products() { return this.request("products"); }
}

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomText = (n) => base64url(crypto.getRandomValues(new Uint8Array(n)));

/** Connects a MathCelebrity member to your app: OAuth 2.0 authorization code with PKCE. Leave clientSecret out in browser, mobile and desktop apps. */
class MathCelebrityOAuth {
  constructor({ clientId, clientSecret = null, redirectUri = null, baseURL = API, timeout = 30000 }) {
    Object.assign(this, { clientId, clientSecret, redirectUri, baseURL: baseURL.replace(/\/+$/, ""), timeout });
  }

  /** Returns { url, state, codeVerifier }. Keep state and codeVerifier in this person's session, then send the person to url. */
  async authorizationUrl(scopes) {
    const state = randomText(24);
    const codeVerifier = randomText(48);
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codeVerifier));
    const query = new URLSearchParams({
      response_type: "code", client_id: this.clientId, redirect_uri: this.redirectUri, scope: [].concat(scopes).join(" "),
      state, code_challenge: base64url(new Uint8Array(hash)), code_challenge_method: "S256"
    });
    return { url: `${this.baseURL}/oauth/authorize?${query}`, state, codeVerifier };
  }

  /** Give it the full address the person came back to, and the state and codeVerifier you kept. Returns the tokens. */
  async exchange(returnUrl, { state, codeVerifier }) {
    const q = new URL(returnUrl, "http://localhost").searchParams;
    if (!state || q.get("state") !== state) throw new Error("The state does not match. Start the connection again.");
    if (q.get("iss") !== this.baseURL) throw new Error("The answer did not come from MathCelebrity.");
    if (q.get("error")) throw new MathCelebrityError(400, { error: q.get("error"), error_description: q.get("error_description") || "" });
    if (!q.get("code")) throw new Error("There is no code in the address.");
    return this._post("token", { grant_type: "authorization_code", code: q.get("code"), redirect_uri: this.redirectUri, code_verifier: codeVerifier });
  }

  /** A refresh token works once. Save the new one before you use the new access token, and never refresh twice at the same time. */
  refresh(refreshToken) { return this._post("token", { grant_type: "refresh_token", refresh_token: refreshToken }); }

  /** For calls that belong to no person. Only for apps with a secret that MathCelebrity has allowed to do this. */
  clientCredentials(scopes) { return this._post("token", { grant_type: "client_credentials", scope: [].concat(scopes).join(" ") }); }

  /** Ends the connection the token belongs to. */
  async revoke(token) { await this._post("revoke", { token }); }

  _post(what, fields) {
    const headers = { "Content-Type": "application/x-www-form-urlencoded" };
    if (this.clientSecret) headers.Authorization = `Basic ${btoa(`${this.clientId}:${this.clientSecret}`)}`;
    else fields = { ...fields, client_id: this.clientId };
    return send(`${this.baseURL}/oauth/${what}`, { method: "POST", headers, body: new URLSearchParams(fields).toString() }, this.timeout);
  }
}

module.exports = MathCelebrityAPI;
module.exports.MathCelebrityAPI = MathCelebrityAPI;
module.exports.MathCelebrityOAuth = MathCelebrityOAuth;
module.exports.MathCelebrityError = MathCelebrityError;
