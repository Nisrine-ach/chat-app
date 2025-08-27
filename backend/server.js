const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Configuration Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// ----------- Storage pour les images -------------
const storageImage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'chat_images',
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp']
  },
});
const uploadImage = multer({ storage: storageImage });

// ----------- Storage pour les fichiers (PDF, docs, etc.) -------------
const storageFile = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'chat_files',
    resource_type: 'raw',  // ⚡ très important pour les PDF/docs
    allowed_formats: ['pdf', 'doc', 'docx', 'txt']
  },
});
const uploadFile = multer({ storage: storageFile });

// ✅ Route upload image
app.post('/upload/image', uploadImage.single('file'), (req, res) => {
  try {
    res.json({ url: req.file.path });
  } catch (error) {
    console.error("Erreur upload image :", error);
    res.status(500).json({ error: "Erreur upload image" });
  }
});

// ✅ Route upload fichier (PDF)
app.post('/upload/file', uploadFile.single('file'), (req, res) => {
  try {
    res.json({ url: req.file.path });
  } catch (error) {
    console.error("Erreur upload fichier :", error);
    res.status(500).json({ error: "Erreur upload fichier" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Serveur en écoute sur le port ${PORT}`));
