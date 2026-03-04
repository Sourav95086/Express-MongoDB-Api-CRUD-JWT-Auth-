const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const Note = require("../models/Note");

const router = express.Router();


// CREATE NOTE
router.post("/notes", authenticate, async (req, res) => {

  try {

    const note = new Note({
      title: req.body.title,
      content: req.body.content,
      userId: req.user.id
    });

    await note.save();

    res.json(note);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

});


// GET ALL NOTES OF LOGGED USER
router.get("/notes", authenticate, async (req, res) => {

  const notes = await Note.find({ userId: req.user.id });

  res.json(notes);

});


// UPDATE NOTE
router.put("/notes/:id", authenticate, async (req, res) => {

  const note = await Note.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  note.title = req.body.title;
  note.content = req.body.content;

  await note.save();

  res.json(note);

});


// DELETE NOTE
router.delete("/notes/:id", authenticate, async (req, res) => {

  await Note.findByIdAndDelete(req.params.id);

  res.json({ message: "Note deleted" });

});

module.exports = router;