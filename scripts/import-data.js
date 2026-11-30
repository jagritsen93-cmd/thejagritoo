import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const statements = [];

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
}

function sql(value) {
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function addItems(collection, items) {
  items.forEach((item, index) => {
    statements.push(
      `INSERT OR REPLACE INTO content_items (collection, id, sort_order, data_json) VALUES (${sql(collection)}, ${sql(item.id ?? `${collection}-${index}`)}, ${index}, ${sql(JSON.stringify(item))});`
    );
  });
}

const movies = readJson("server/data/movies.json");
const videos = readJson("server/data/videos.json");
const music = readJson("server/data/music.json");
const status = readJson("server/data/personal-status.json");
const projects = readJson("server/data/projects.json");
const watchlist = readJson("server/data/watchlist.json");
const recommendations = readJson("server/recommendations.json");

addItems("movies", movies);
addItems("videos", videos);
addItems("songs", music.songs || []);
addItems("albums", music.albums || []);
addItems("projects", projects);
addItems("watchlist", watchlist);

statements.push(
  `INSERT OR REPLACE INTO app_state (key, data_json) VALUES ('personalStatus', ${sql(JSON.stringify(status))});`
);

const recommendationItems = Array.isArray(recommendations)
  ? recommendations
  : recommendations.recommendations || [];

recommendationItems.forEach((item, index) => {
  statements.push(
    `INSERT OR REPLACE INTO recommendations (id, data_json, created_at) VALUES (${sql(item.id ?? `recommendation-${index}`)}, ${sql(JSON.stringify(item))}, ${sql(item.date || new Date().toISOString())});`
  );
});

const output = path.join(root, "migrations", "0002_import_data.sql");
fs.writeFileSync(output, statements.join("\n") + "\n", "utf8");

console.log("SQL import file created successfully.");
console.log("Movies:", movies.length);
console.log("Videos:", videos.length);
console.log("Songs:", (music.songs || []).length);
console.log("Albums:", (music.albums || []).length);
console.log("Projects:", projects.length);
console.log("Watchlist:", watchlist.length);
console.log("Recommendations:", recommendationItems.length);
console.log("Output:", output);
