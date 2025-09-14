import express from 'express';
import { login, getProfile, isAuth ,uploadNewspaper,deleteNewspaper} from '../controllers/adminController.js';
import upload from '../configs/multer.js';  

const adminRoute = express.Router();

adminRoute.post('/login', login);
adminRoute.get('/profile', isAuth, getProfile);
adminRoute.post('/upload', isAuth, upload.single('file'), uploadNewspaper);
adminRoute.delete("/delete", isAuth, deleteNewspaper);

export default adminRoute;
