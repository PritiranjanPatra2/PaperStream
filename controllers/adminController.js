import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import NewsPaper from '../models/NewsPaper.js';
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if email matches the one in .env
    if (email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ success: false, message: "Invalid email" });
    }

    // Compare password with hashed .env password
    const isMatch = password === process.env.ADMIN_PASSWORD;
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        admin: {
          email: process.env.ADMIN_EMAIL
        },
        token
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Middleware to protect routes
export const isAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if token email matches .env email
    if (decoded.email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    req.admin = { email: process.env.ADMIN_EMAIL };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

// Get admin profile
export const getProfile = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin is authenticated",
    data: { email: process.env.ADMIN_EMAIL,token:req.headers.authorization?.split(" ")[1] }
  });
};
export const uploadNewspaper = async (req, res) => {
  try {
    const file = req.file;
    const { title, date, category } = req.body;

    if (!file || !title || !date) {
      return res.status(400).json({ success: false, message: "Title, date, and file are required" });
    }

    const streamUpload = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { resource_type: "auto", folder: "PaperStream/Newspapers" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        streamifier.createReadStream(fileBuffer).pipe(stream);
      });
    };

    const result = await streamUpload(file.buffer);

    // Determine resource type from Cloudinary result
    const resourceType = result.resource_type || "raw"; // PDFs = raw, images = image, etc.

    const newspaper = new NewsPaper({
      title,
      date,
      category: category || "General",
      fileUrl: result.secure_url,
      publicId: result.public_id,
      resourceType
    });

    await newspaper.save();

    res.status(201).json({ success: true, message: "Newspaper uploaded successfully", data: newspaper });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const deleteNewspaper = async (req, res) => {
  try {
    const publicId = req.query.publicId; // get from query

    if (!publicId) {
      return res.status(400).json({ success: false, message: "Public ID is required" });
    }

    const existingNewspaper = await NewsPaper.findOne({ publicId });
    if (!existingNewspaper) {
      return res.status(404).json({ success: false, message: "Newspaper not found in database" });
    }

    // Use stored resourceType
    const cloudinaryResult = await cloudinary.uploader.destroy(existingNewspaper.publicId, {
      resource_type: existingNewspaper.resourceType
    });

    if (cloudinaryResult.result !== "ok" && cloudinaryResult.result !== "not found") {
      return res.status(400).json({ success: false, message: `Failed to delete from Cloudinary: ${cloudinaryResult.result}` });
    }

    const deletedNewspaper = await NewsPaper.findOneAndDelete({ publicId });

    res.status(200).json({
      success: true,
      message: "Newspaper deleted successfully",
      data: deletedNewspaper,
      cloudinaryResult: cloudinaryResult.result
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};