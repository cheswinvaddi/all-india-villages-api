const express = require("express");
const { getStates, getDistrictsByState } = require("../controllers/stateController");

const router = express.Router();

router.get("/", getStates);
router.get("/:code/districts", getDistrictsByState);

module.exports = router;
