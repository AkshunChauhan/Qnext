
import * as functions from "firebase-functions/v1";
import next from "next";
import * as path from "path";

const dev = process.env.NODE_ENV !== "production";
const app = next({
  dev,
  conf: { distDir: path.join(".next") },
  dir: path.resolve(__dirname, "../"),
});
const handle = app.getRequestHandler();

export const nextServer = functions.https.onRequest((req, res) => {
  // log the page.js file that is being requested
  console.log("File: " + req.originalUrl);
  return app.prepare().then(() => handle(req, res));
});
