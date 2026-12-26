// A small web app that connects a MathCelebrity member.
// Register it at https://www.mathcelebrity.com/developer-apps.php as an app without a secret, with the return address below.
const http = require("http");
const MathCelebrityAPI = require("mathcelebrity-sdk");
const { MathCelebrityOAuth } = MathCelebrityAPI;

const oauth = new MathCelebrityOAuth({ clientId: "YOUR_CLIENT_ID", redirectUri: "http://127.0.0.1:3000/callback" });
let kept = null; // a real app keeps this in the session of each person

http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/callback") && kept) {
      const mine = kept;
      kept = null;
      const tokens = await oauth.exchange(req.url, mine);
      const result = await new MathCelebrityAPI(tokens.access_token).solve("2x + 5 = 15");
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(result, null, 2));
    }
    kept = await oauth.authorizationUrl(["math:solve"]);
    res.writeHead(302, { Location: kept.url });
    res.end();
  } catch (error) {
    res.statusCode = 500;
    res.end(error.message);
  }
}).listen(3000, "127.0.0.1", () => console.log("Open http://127.0.0.1:3000"));
