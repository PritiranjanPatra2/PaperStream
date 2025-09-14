import express from "express";
import { showAllNewspapers, getNewspaperById } from "../controllers/newspaperController.js";

const newspaperRoute = express.Router();
newspaperRoute.get("/", showAllNewspapers);
newspaperRoute.get("/:id", getNewspaperById);

export default newspaperRoute;
