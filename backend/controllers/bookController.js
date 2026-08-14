const books = require("../data/books");

const bookOwners = require("../data/bookOwners");

// GET ALL BOOKS
const getBooks = (req, res) => {
  if (req.user.role === "admin") {
    return res.json(books);
  }
  // Get logged-in user's ID
  const userId = req.user.id;

  // Find the book ownership information
  const owner = bookOwners.find((owner) => owner.userId === userId);

  // If user has no books
  if (!owner) {
    return res.json([]);
  }

  // Get only the books belonging to this user
  const userBooks = books.filter((book) => owner.bookIds.includes(book.id));

  res.json(userBooks);
};

// GET BOOK BY ID
const getBookById = (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "Invalid book ID",
    });
  }

  const book = books.find((book) => book.id === id);

  if (!book) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  // Admin can access any book
  if (req.user.role === "admin") {
    return res.json(book);
    // Find the logged-in user's books
    const owner = bookOwners.find((owner) => owner.userId === req.user.id);
  }

  const owner = bookOwners.find((owner) => owner.userId === req.user.id);

  // User has no books
  if (!owner) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  // Check whether this book belongs to the logged-in user \\false means it does not enter to the if block
  if (!owner.bookIds.includes(book.id)) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  res.json(book);
};

// POST - CREATE BOOK
const createBook = (req, res) => {
  const { title, author, year, journal, quantity, sold } = req.body;

  // Required field validation
  if (
    !title ||
    !author ||
    year === undefined ||
    !journal ||
    quantity === undefined ||
    sold === undefined
  ) {
    return res.status(400).json({
      message: "Title, author, year, journal, quantity and sold are required",
    });
  }

  // Number validation
  if (
    typeof year !== "number" ||
    typeof quantity !== "number" ||
    typeof sold !== "number"
  ) {
    return res.status(400).json({
      message: "Year, quantity and sold must be numbers",
    });
  }

  // Negative value validation
  if (quantity < 0 || sold < 0) {
    return res.status(400).json({
      message: "Quantity and sold cannot be negative",
    });
  }

  // Sold cannot exceed quantity
  if (sold > quantity) {
    return res.status(400).json({
      message: "Sold copies cannot exceed total copies",
    });
  }

  // Generate new ID
  const newId =
    books.length > 0 ? Math.max(...books.map((book) => book.id)) + 1 : 1;

  // Calculate status
  const available = quantity - sold;

  const newBook = {
    id: newId,
    title,
    author,
    year,
    journal,
    quantity,
    sold,
    status: available > 0 ? "Available" : "Sold Out",
  };

  books.push(newBook);

  res.status(201).json(newBook);
};

// PUT - UPDATE COMPLETE BOOK
const updateBook = (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "Invalid book ID",
    });
  }

  const book = books.find((book) => book.id === id);

  if (!book) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  const { title, author, year, journal, quantity, sold } = req.body;

  // PUT requires all fields
  if (
    !title ||
    !author ||
    year === undefined ||
    !journal ||
    quantity === undefined ||
    sold === undefined
  ) {
    return res.status(400).json({
      message: "Title, author, year, journal, quantity and sold are required",
    });
  }

  // Number validation
  if (
    typeof year !== "number" ||
    typeof quantity !== "number" ||
    typeof sold !== "number"
  ) {
    return res.status(400).json({
      message: "Year, quantity and sold must be numbers",
    });
  }

  // Negative value validation
  if (quantity < 0 || sold < 0) {
    return res.status(400).json({
      message: "Quantity and sold cannot be negative",
    });
  }

  // Sold cannot exceed quantity
  if (sold > quantity) {
    return res.status(400).json({
      message: "Sold copies cannot exceed total copies",
    });
  }

  // Update complete book
  book.title = title;
  book.author = author;
  book.year = year;
  book.journal = journal;
  book.quantity = quantity;
  book.sold = sold;

  // Calculate status again
  const available = quantity - sold;

  book.status = available > 0 ? "Available" : "Sold Out";

  res.json(book);
};

// PATCH - UPDATE BOOK PARTIALLY
const patchBook = (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "Invalid book ID",
    });
  }

  const book = books.find((book) => book.id === id);

  if (!book) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  // Update only the fields provided

  if (req.body.title !== undefined) {
    book.title = req.body.title;
  }

  if (req.body.author !== undefined) {
    book.author = req.body.author;
  }

  if (req.body.year !== undefined) {
    if (typeof req.body.year !== "number") {
      return res.status(400).json({
        message: "Year must be a number",
      });
    }

    book.year = req.body.year;
  }

  if (req.body.journal !== undefined) {
    book.journal = req.body.journal;
  }

  if (req.body.quantity !== undefined) {
    if (typeof req.body.quantity !== "number") {
      return res.status(400).json({
        message: "Quantity must be a number",
      });
    }

    book.quantity = req.body.quantity;
  }

  if (req.body.sold !== undefined) {
    if (typeof req.body.sold !== "number") {
      return res.status(400).json({
        message: "Sold must be a number",
      });
    }

    book.sold = req.body.sold;
  }

  // Validate quantity and sold
  if (book.quantity < 0 || book.sold < 0) {
    return res.status(400).json({
      message: "Quantity and sold cannot be negative",
    });
  }

  if (book.sold > book.quantity) {
    return res.status(400).json({
      message: "Sold copies cannot exceed total copies",
    });
  }

  // Recalculate status
  const available = book.quantity - book.sold;

  book.status = available > 0 ? "Available" : "Sold Out";

  res.json(book);
};

// DELETE BOOK
const deleteBook = (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "Invalid book ID",
    });
  }

  const index = books.findIndex((book) => book.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "Book not found",
    });
  }

  books.splice(index, 1);

  res.json({
    message: "Book deleted successfully",
  });
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  patchBook,
  deleteBook,
};
