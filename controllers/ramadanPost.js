const cloudinary = require("../config/cloudinary");
const express = require('express')
const router = express.Router()
const RamadanPost = require('../models/ramadanPost')
const upload = require('../middleware/upload')


router.post(
  "/",
  upload.fields([
    { name: "suhoorImage", maxCount: 1 },
    { name: "futoorImage", maxCount: 1 },
    { name: "micellImage", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        day,
        title,
        content,
        feelings,
        futoorName,
        suhoorName,
        micellName,
      } = req.body;

      // Helper function to upload one image
      const uploadToCloudinary = (file) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "ramadan-posts" },
            (error, result) => {
              if (error) reject(error);
              else resolve(result.secure_url);
            }
          );
          stream.end(file.buffer);
        });
      };

      let suhoorImage = null;
      let futoorImage = null;
      let micellImage = null;

      if (req.files?.suhoorImage) {
        suhoorImage = await uploadToCloudinary(
          req.files.suhoorImage[0]
        );
      }

      if (req.files?.futoorImage) {
        futoorImage = await uploadToCloudinary(
          req.files.futoorImage[0]
        );
      }

      if (req.files?.micellImage) {
        micellImage = await uploadToCloudinary(
          req.files.micellImage[0]
        );
      }

      const ramadanPost = await RamadanPost.create({
        day,
        title,
        content,
        feelings,
        futoorName,
        suhoorName,
        micellName,
        suhoorImage,
        futoorImage,
        micellImage,
        user: req.user._id,
      });

      return res.status(201).json({ ramadanPost });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ err: "Failed to create Ramadan Post" });
    }
  }
);


router.get('/', async(req,res)=>{
    try {
        const ramadanPost = await RamadanPost.find()
        return res.status(201).json({ramadanPost})
    } catch (error) {
        console.error(error)
        return res.status(500).json({ err: 'Failed to fetch application data' })
    }
})

// GET /ramadanPost/ids
router.get('/ids', async (req, res) => {
  try {
    const posts = await RamadanPost.find({}, '_id day').sort({ day: 1 }); // sort by day ascending
    const ids = posts.map((p) => p._id);
    return res.status(200).json({ ids });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ err: 'Failed to fetch post IDs' });
  }
});

router.get('/:RamadanPostId', async (req, res) => {
  res.set('Cache-Control', 'no-store'); // prevent caching
  try {
    const { RamadanPostId } = req.params;
    const ramadanPost = await RamadanPost.findById(RamadanPostId).populate('user');
    if (!ramadanPost) {
      return res.status(404).json({ err: 'Ramadan Post Not Found' });
    }
    return res.status(200).json({ ramadanPost });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ err: 'Failed to fetch Ramadan Post data' });
  }
});

router.put('/:RamadanPostId', async(req,res)=>{
    try {
        const {RamadanPostId}= req.params
        const ramadanPost = await RamadanPost.findById(RamadanPostId)
        if (!ramadanPost) return res.status(404).json({err: 'Ramadan Post Not Found'})

        const RamadanPostOwner = String(ramadanPost.user)
        if(RamadanPostOwner !== req.user._id) return res.status(403).json({ err: 'Only Ramadan Post creator can delete applications' })
        
        await RamadanPost.save()
        return res.status(200).json({ramadanPost})
    } catch (error) {
        console.error(error)
        return res.status(500).json({ err: 'Failed to fetch Ramadan Post data' })
    }
})

router.delete('/:RamadanPostId', async(req,res)=>{
    try {
        const {RamadanPostId}= req.params
        const findRamadanPost = await RamadanPost.findById(RamadanPostId)
        if (!findRamadanPost){
            return res.status(404).json({err: 'Ramadan Post Not Found'})
        }
        const RamadanPostOwner = String(findRamadanPost.user)
        if(RamadanPostOwner !== req.user._id){
            return res.status(403).json({ err: 'Only Ramadan Post creator can delete applications' })
        }
        const ramadanPost = await RamadanPost.findByIdAndDelete(RamadanPostId)
        return res.status(200).json({ramadanPost})
        
    } catch (error) {
        console.error(error)
        return res.status(500).json({ err: 'Failed to fetch Ramadan Post data' })
    }
})



module.exports = router;