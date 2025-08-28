const cloudinary = require('cloudinary').v2;

class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });
  }

  async uploadFile(buffer, fileName) {
    try {
      return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: 'raw',
            public_id: `owlmind/${Date.now()}_${fileName}`,
            use_filename: true
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }
}

module.exports = CloudinaryService;