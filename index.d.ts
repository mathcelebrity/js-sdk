/** Calls the MathCelebrity API with an API key, or with an OAuth access token. */
declare class MathCelebrityAPI {
  constructor(keyOrToken: string, baseURL?: string, options?: { /** Milliseconds. Default 30000. */ timeout?: number });

  apiKey: string;
  baseURL: string;
  timeout: number;

  /** Calls any endpoint with POST, such as `request("trend")`. */
  request<T = MathCelebrityAPI.ApiReply>(endpoint: string, data?: object): Promise<T>;

  /** Solves a problem with steps. Permission: math:solve */
  solve(problem: string): Promise<MathCelebrityAPI.SolveReply>;
  /** One practice problem. All filters are optional. Permission: math:solve */
  random(filters?: MathCelebrityAPI.PracticeFilters): Promise<MathCelebrityAPI.PracticeProblem>;
  /** Plain-text answer and steps. Permission: math:solve */
  solution(problem: string): Promise<MathCelebrityAPI.DataReply<MathCelebrityAPI.Solution>>;
  /** One random quiz question. Permission: quiz:generate */
  quiz(options?: object): Promise<MathCelebrityAPI.ApiReply>;
  /** 1 to 20 questions of one calculator. Default 5. Permission: quiz:generate */
  quizQuestions(calculatorId: number, count?: number): Promise<MathCelebrityAPI.DataReply<MathCelebrityAPI.Quiz>>;
  /** A sudoku puzzle. Permission: puzzle:generate */
  sudoku(): Promise<MathCelebrityAPI.ApiReply>;
  /** A math word, its anagram and its definition. Permission: puzzle:generate */
  anagram(): Promise<MathCelebrityAPI.MathAnagram>;
  /** Defines a math term. Permission: math:read */
  define(word: string): Promise<MathCelebrityAPI.ApiReply>;
  /** The math subjects, with the number of calculators in each. Permission: math:read */
  subjects(): Promise<MathCelebrityAPI.SubjectList>;
  /** All calculators and what they can do. Permission: math:read */
  calculators(): Promise<MathCelebrityAPI.CalculatorList>;
  /** Permission: catalog:read */
  products(): Promise<MathCelebrityAPI.ApiReply>;
}

declare namespace MathCelebrityAPI {
  export { MathCelebrityAPI };

  /** Fields the API can add to a reply. Some endpoints answer HTTP 200 with an `error_code`, so check for it. */
  export interface ReplyStatus {
    /** Only when the call found nothing or could not be read, such as 404 or 422. */
    error_code?: number;
    error?: string;
  }

  /** A reply whose fields depend on the endpoint. */
  export interface ApiReply extends ReplyStatus {
    [field: string]: unknown;
  }

  export interface SolveReply extends ApiReply {
    title?: string;
    answer?: string;
    /** The steps, numbered from "1". */
    mathsteps?: Record<string, string>;
    subject?: string;
    grade_level?: string;
  }

  /** The reply of the /v1 endpoints. */
  export interface DataReply<T> {
    data: T;
    request_id: string;
  }

  export interface Solution {
    problem: string;
    answer: string;
    steps: string[];
    calculator: string;
    subject: string;
    grade_level: string;
    method: string;
    check: string;
  }

  export type Choice = "A" | "B" | "C" | "D";

  export interface QuizQuestion {
    question_id: number;
    question: string;
    choices: Record<Choice, string>;
    correct_choice: Choice;
    solution_url: string;
  }

  export interface Quiz {
    calculator_id: number;
    calculator: string;
    question_count: number;
    questions: QuizQuestion[];
  }

  export type Grade = "K" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12" | "high school" | "college";

  export interface PracticeFilters {
    /** One or a few simple words, such as "ratio". */
    topic?: string;
    grade?: Grade;
    difficulty?: "beginner" | "intermediate" | "advanced";
    /** A Common Core, TEKS, BEST, CES or SOL code, or its start, such as "6.RP". */
    standard?: string;
  }

  export interface PracticeProblem extends ReplyStatus {
    random_problem?: string;
    /** The worked solution. */
    solution_url?: string;
    calculator_id?: number;
    /** The calculator that solves it. */
    title?: string;
    subject?: string;
    grade_level?: string;
    difficulty_level?: string;
    common_core_state_standards?: string[];
    teks_standards?: string[];
    best_standards?: string[];
    ces_standards?: string[];
    sol_standards?: string[];
    keywords?: string[];
    prerequisite_skills?: string[];
    calculation_steps?: string[];
    common_mistakes?: string[];
    real_world_uses?: string[];
    related_concepts?: string[];
    problemID?: string;
    result?: string;
  }

  export interface MathAnagram extends ReplyStatus {
    id?: string;
    month?: string;
    day?: string;
    year?: string;
    word?: string;
    anagram?: string;
    /** Unix seconds. */
    tstamp?: number;
    /** 0 to 100: up to 33 is easy, up to 66 is medium, above is hard. */
    difficulty_score?: number | null;
    concept_id?: number | null;
    definition?: string | null;
    api_description?: string;
    result?: string;
  }

  export interface Subject {
    id?: string;
    subject_name?: string;
    subject_code?: string;
    /** A number written as text. */
    calculator_count?: string;
    subject_definition?: string;
  }

  export interface SubjectList extends ReplyStatus {
    api_description?: string;
    subjects?: Subject[];
    result?: string;
  }

  export interface Calculator {
    /** A number written as text. Use `Number(calculator_id)` for `quizQuestions`. */
    calculator_id?: string;
    subject_name?: string;
    subject_code?: string;
    /** The page of the calculator. */
    url?: string;
    title?: string;
    description?: string;
    /** Empty when it is not known. */
    grade_level?: string;
    example_problems?: string[];
    keywords?: string[];
    /** Can have HTML, such as <sup>2</sup>. */
    formulas?: string[];
    common_core_state_standards?: string[];
    teks_standards?: string[];
    best_standards?: string[];
    ces_standards?: string[];
    sol_standards?: string[];
    input_fields?: string[];
    /** Up to three, under the keys 1, 2 and 3. */
    related_calculators?: Record<string, { title?: string; url?: string }>;
    real_world_uses?: string[];
    prerequisites?: string[];
    difficulty?: string;
    common_mistakes?: string[];
    calculation_steps?: string[];
  }

  export interface CalculatorList extends ReplyStatus {
    api_description?: string;
    subject?: { subject_name?: string; subject_code?: string } | null;
    calculator_count?: number;
    calculator?: Calculator[];
    result?: string;
  }

  export type Scope = "math:solve" | "math:read" | "quiz:generate" | "puzzle:generate" | "catalog:read";
  export type Scopes = Scope | (string & {}) | readonly (Scope | (string & {}))[];

  export interface OAuthOptions {
    clientId: string;
    /** Leave it out in browser, mobile and desktop apps. */
    clientSecret?: string | null;
    redirectUri?: string | null;
    baseURL?: string;
    /** Milliseconds. Default 30000. */
    timeout?: number;
  }

  export interface OAuthTokens {
    access_token: string;
    token_type: "Bearer";
    /** Seconds. */
    expires_in: number;
    /** Only when the app was registered to stay connected. */
    refresh_token?: string;
    scope: string;
  }

  /** Connects a MathCelebrity member to your app: OAuth 2.0 authorization code with PKCE. */
  export class MathCelebrityOAuth {
    constructor(options: OAuthOptions);

    clientId: string;
    clientSecret: string | null;
    redirectUri: string | null;
    baseURL: string;
    timeout: number;

    /** Keep state and codeVerifier in this person's session, then send the person to url. */
    authorizationUrl(scopes: Scopes): Promise<{ url: string; state: string; codeVerifier: string }>;
    /** Give it the full address the person came back to, and the state and codeVerifier you kept. */
    exchange(returnUrl: string, kept: { state: string; codeVerifier: string }): Promise<OAuthTokens>;
    /** A refresh token works once. Save the new one before you use the new access token. */
    refresh(refreshToken: string): Promise<OAuthTokens>;
    /** For calls that belong to no person. Only for apps with a secret that MathCelebrity has allowed to do this. */
    clientCredentials(scopes: Scopes): Promise<OAuthTokens>;
    /** Ends the connection the token belongs to. */
    revoke(token: string): Promise<void>;
  }

  /** Thrown when the API refuses a call. */
  export class MathCelebrityError extends Error {
    constructor(status: number, body: unknown, headers?: { get(name: string): string | null });
    /** The HTTP status. */
    status: number;
    code: string | null;
    /** The decoded reply. */
    body: unknown;
    /** Seconds to wait after a 429. */
    retryAfter: number | null;
  }
}

export = MathCelebrityAPI;
