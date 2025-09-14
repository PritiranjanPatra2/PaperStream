import NewsPaper from "../models/NewsPaper.js";

// Get all newspapers
export const showAllNewspapers = async (req, res) => {
  try {
    const newspapers = await NewsPaper.find().sort({ date: -1 }); // latest first

    res.status(200).json({
      success: true,
      message: "All newspapers fetched successfully",
      data: newspapers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Optional: Get a single newspaper by ID
export const getNewspaperById = async (req, res) => {
  try {
    const { id } = req.params;
    const newspaper = await NewsPaper.findById(id);

    if (!newspaper) {
      return res.status(404).json({ success: false, message: "Newspaper not found" });
    }

    res.status(200).json({ success: true, data: newspaper });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
