const express = require("express");
const { getVillages, searchVillages } = require("../controllers/villageController");

const router = express.Router();

router.get("/", getVillages);
router.get("/search", searchVillages);

module.exports = router;
