import express from "express";
import "dotenv/config";
import connectDb from "./db/db.js";

import cors from "cors";
import adminRoute from "./routes/adminRoute.js";
import connectCloudinary from "./configs/cloudinary.js";
import newspaperRoute from "./routes/newsPaperRoute.js";

const app = express();
const port = process.env.PORT || 5173;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*", credentials: true }));

app.get("/", (req, res) => {
  res.send("Server is running");
});

await connectCloudinary();
await connectDb();

app.use('/api/admin', adminRoute);
app.use('/api/newspapers', newspaperRoute);

app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
});
