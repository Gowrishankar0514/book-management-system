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

router.get("/", getBooks);

router.get("/:id", getBookById);

router.post("/", createBook);

router.put("/:id", updateBook);

router.patch("/:id", patchBook);

router.delete("/:id", deleteBook);

module.exports = router;
