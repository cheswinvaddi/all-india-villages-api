const express = require("express");
const cors = require("cors");

const stateRoutes = require("./routes/stateRoutes");
const villageRoutes = require("./routes/villageRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Village API Running");
});

app.use("/states", stateRoutes);
app.use("/villages", villageRoutes);
// Search should be /search?q=... or /villages/search?q=...
// The prompt requires: GET /search?q=
app.get("/search", require("./controllers/villageController").searchVillages);

module.exports = app;