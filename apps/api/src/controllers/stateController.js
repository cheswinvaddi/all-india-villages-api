const prisma = require("../prisma");

const getStates = async (req, res) => {
  try {
    const states = await prisma.state.findMany({
      orderBy: { name: "asc" }
    });
    res.json(states);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch states", details: error.message });
  }
};

const getDistrictsByState = async (req, res) => {
  try {
    const { code } = req.params;
    const districts = await prisma.district.findMany({
      where: { stateCode: code },
      orderBy: { name: "asc" }
    });
    res.json(districts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch districts", details: error.message });
  }
};

module.exports = {
  getStates,
  getDistrictsByState
};
