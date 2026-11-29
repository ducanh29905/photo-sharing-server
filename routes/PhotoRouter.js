const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
router.post("/", async (request, response) => {
  try {
    const newPhoto = await Photo.create(request.body);
    response.status(201).json(newPhoto);
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
});
router.get("/", async (request, response) => {
  try {
    const photos = await Photo.find();
    response.json(photos);
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
});
router.get("/photosOfUser/:id", async (request, response) => {
  try {
    const userId = request.params.id;
    const user = await User.findById(userId);
    if (!user) {
      return response.status(400).json({
        message: "User not found",
      });
    }
    const photos = await Photo.find({ user_id: userId });
    const result = await Promise.all(
      photos.map(async (photo) => {
        const comments = await Promise.all(
          photo.comments.map(async (comment) => {
            const commentUser = await User.findById(comment.user_id).select(
              "_id first_name last_name"
            );
            return {
              _id: comment._id,
              comment: comment.comment,
              date_time: comment.date_time,
              user: commentUser,
            };
          })
        );
        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments: comments,
        };
      })
    );
    response.json(result);
  } catch (error) {
    response.status(400).json({
      message: "Invalid user ID",
    });
  }
});
module.exports = router;
