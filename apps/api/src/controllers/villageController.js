const prisma = require("../prisma");

const getVillages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Optional filter by district
    const districtCode = req.query.districtCode;
    const where = districtCode ? { districtCode } : {};

    const [villages, total] = await Promise.all([
      prisma.village.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: "asc" },
        include: { district: true }
      }),
      prisma.village.count({ where })
    ]);

    res.json({
      data: villages,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch villages", details: error.message });
  }
};

const searchVillages = async (req, res) => {
  try {
    const q = req.query.q || "";
    if (!q) {
      return res.json([]);
    }

    const results = await prisma.village.findMany({
      where: {
        name: {
          contains: q,
          mode: "insensitive"
        }
      },
      take: 20, // Limit search results
      orderBy: { name: "asc" },
      include: {
        district: {
          include: {
            state: true
          }
        }
      }
    });
    
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Failed to search villages", details: error.message });
  }
};

module.exports = {
  getVillages,
  searchVillages
};
