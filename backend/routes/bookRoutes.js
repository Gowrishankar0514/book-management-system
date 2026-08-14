const express = require("express");

const router = express.Router();

const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  patchBook,
  deleteBook,
} = require("../controllers/bookController");

const verifyToken = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

router.get("/", verifyToken, getBooks);

router.get("/:id", verifyToken, getBookById);

router.post("/", verifyToken, adminOnly, createBook);

router.put("/:id", verifyToken, adminOnly, updateBook);

router.patch("/:id", verifyToken, adminOnly, patchBook);

router.delete("/:id", verifyToken, adminOnly, deleteBook);

module.exports = router;
