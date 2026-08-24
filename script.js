let books = [
  {
    id: 1,
    title: "The Alchemist",
    author: "Paulo Coelho",
    year: 1988,
    journal: "HarperOne",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    year: 2018,
    journal: "Penguin",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 3,
    title: "Clean Code",
    author: "Robert C. Martin",
    year: 2008,
    journal: "Prentice Hall",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 4,
    title: "Think and Grow Rich",
    author: "Napoleon Hill",
    year: 1937,
    journal: "Ralston",
    quantity: 10,
    sold: 10,
    status: "Sold Out",
  },
  {
    id: 5,
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    year: 1997,
    journal: "Plata",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 6,
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    year: 2018,
    journal: "No Starch",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 7,
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    year: 2020,
    journal: "O'Reilly",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 8,
    title: "Design Patterns",
    author: "Gang of Four",
    year: 1994,
    journal: "Addison Wesley",
    quantity: 10,
    sold: 10,
    status: "Sold Out",
  },
  {
    id: 9,
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    year: 2008,
    journal: "O'Reilly",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
  {
    id: 10,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    year: 2009,
    journal: "MIT Press",
    quantity: 10,
    sold: 0,
    status: "Available",
  },
];

const bookList = document.getElementById("bookList");
const bookDetails = document.getElementById("bookDetails");
function getUserFromToken() {
  const token = localStorage.getItem("token");

  if (!token) {
    return null;
  }

  const payload = token.split(".")[1];

  const user = JSON.parse(atob(payload));

  return user;
}
const user = getUserFromToken();

console.log(user);

const addBookBtn = document.getElementById("addBookBtn");

if (user && user.role !== "admin") {
  addBookBtn.style.display = "none";
}
async function apiRequest(url, options = {}) {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const response = await fetch(url, {
    ...options,

    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "login.html";
    return;
  }

  return response;
}

function logout() {
  localStorage.removeItem("token");

  window.location.href = "login.html";
}

async function loadBooks() {
  try {
    const response = await apiRequest("http://localhost:3000/api/books", {
      method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        return;
      }

      alert(data.message);
      return;
    }

    books = data;

    displayBooks();
  } catch (error) {
    console.error("Error loading books:", error);
  }
}

function displayBooks() {
  let output = "";
  const isAdmin = user && user.role === "admin";

  for (let i = 0; i < books.length; i++) {
    output += `
      <div class="book-card"
           onclick="showBookDetails(${books[i].id})">

        <div class="book-title">
          📘 ${books[i].title}
        </div>

       <div class="action-buttons" style="${isAdmin ? "" : "visibility: hidden;"}">

  <button class="edit-btn"
          onclick="event.stopPropagation(); editBook(${i})">
    <i class="fa-solid fa-pen"></i>
  </button>

  <button class="delete-btn"
          onclick="event.stopPropagation(); deleteBook(${i})">
    <i class="fa-solid fa-trash"></i>
  </button>

</div>
      </div>
    `;
  }

  document.getElementById("bookList").innerHTML = output;

  updateAvailableCount();
}

async function showBookDetails(id) {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  try {
    const response = await fetch(`http://localhost:3000/api/books/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    const book = data;

    const availableCopies = Math.max(book.quantity - book.sold, 0);

    document.getElementById("bookDetails").innerHTML = `
      <h2>Book Details</h2>

      <hr>

      <table class="details-table">

        <tr>
          <td><b>ID</b></td>
          <td>${book.id}</td>
        </tr>

        <tr>
          <td><b>Title</b></td>
          <td>${book.title}</td>
        </tr>

        <tr>
          <td><b>Author</b></td>
          <td>${book.author}</td>
        </tr>

        <tr>
          <td><b>Year</b></td>
          <td>${book.year}</td>
        </tr>

        <tr>
          <td><b>Journal</b></td>
          <td>${book.journal}</td>
        </tr>

        <tr>
          <td><b>Total Copies</b></td>
          <td>${book.quantity}</td>
        </tr>

        <tr>
          <td><b>Sold Copies</b></td>
          <td>${book.sold}</td>
        </tr>

        <tr>
          <td><b>Available Copies</b></td>
          <td>${availableCopies}</td>
        </tr>

        <tr>
          <td><b>Status</b></td>

          <td class="${book.status === "Available" ? "available" : "sold"}">

            ${book.status}

          </td>
        </tr>

      </table>
    `;
  } catch (error) {
    console.error("Error fetching book:", error);
  }
}
loadBooks();

function updateAvailableCount(displayedBooks = books) {
  const availableCopies = displayedBooks.reduce(
    (sum, book) => sum + Math.max(book.quantity - book.sold, 0),
    0,
  );

  document.getElementById("availableCount").textContent = availableCopies;
}

function searchBook() {
  const searchAuthor = document
    .getElementById("searchAuthor")
    .value.toLowerCase()
    .trim();

  let output = "";

  let found = false;

  const filteredBooks = [];

  const isAdmin = user && user.role === "admin";

  for (let i = 0; i < books.length; i++) {
    if (
      books[i].title.toLowerCase().includes(searchAuthor) ||
      books[i].author.toLowerCase().includes(searchAuthor)
    ) {
      filteredBooks.push(books[i]);

      output += `
        <div class="book-card"
             onclick="showBookDetails(${books[i].id})">

          <div class="book-title">
            📘 ${books[i].title}
          </div>

          <div class="action-buttons"
               style="${isAdmin ? "" : "visibility: hidden;"}">

            <button class="edit-btn"
                    onclick="event.stopPropagation(); editBook(${i})">
              <i class="fa-solid fa-pen"></i>
            </button>

            <button class="delete-btn"
                    onclick="event.stopPropagation(); deleteBook(${i})">
              <i class="fa-solid fa-trash"></i>
            </button>

          </div>

        </div>
      `;

      found = true;
    }
  }

  if (!found) {
    output = "<h3>No Book Found</h3>";
  }

  document.getElementById("bookList").innerHTML = output;

  updateAvailableCount(filteredBooks);
}

function showAllBooks() {
  document.getElementById("searchAuthor").value = "";
  displayBooks();
}

function updateAvailableField() {
  const quantity = Number(document.getElementById("bookQuantity").value);
  const sold = Number(document.getElementById("bookSold").value);
  const available = Math.max(quantity - sold, 0);

  document.getElementById("bookAvailable").value = available;
  const status = available > 0 ? "Available" : "Sold Out";
  document.getElementById("bookStatus").value = status;
}

let editIndex = -1;

function openAddForm() {
  editIndex = -1;

  document.getElementById("formTitle").innerHTML = "Add Book";

  document.getElementById("bookId").value = "";
  document.getElementById("bookTitle").value = "";
  document.getElementById("bookAuthor").value = "";
  document.getElementById("bookYear").value = "";
  document.getElementById("bookJournal").value = "";
  document.getElementById("bookQuantity").value = 0;
  document.getElementById("bookSold").value = 0;
  document.getElementById("bookAvailable").value = 0;
  document.getElementById("bookStatus").value = "Available";

  document.getElementById("bookForm").style.display = "";
}

function closeForm() {
  document.getElementById("bookForm").style.display = "none";
}

async function saveBook() {
  const id = Number(document.getElementById("bookId").value);

  const title = document.getElementById("bookTitle").value.trim();

  const author = document.getElementById("bookAuthor").value.trim();

  const year = Number(document.getElementById("bookYear").value);

  const journal = document.getElementById("bookJournal").value.trim();

  const quantity = Number(document.getElementById("bookQuantity").value);
  const sold = Number(document.getElementById("bookSold").value);

  if (
    !id ||
    title === "" ||
    author === "" ||
    !year ||
    journal === "" ||
    quantity < 0 ||
    sold < 0
  ) {
    alert("Please fill all fields and use valid quantities.");
    return;
  }
  if (sold > quantity) {
    alert("Sold copies cannot exceed total copies.");
    return;
  }

  const bookStatus = quantity - sold > 0 ? "Available" : "Sold Out";

  const newBook = {
    id,
    title,
    author,
    year,
    journal,
    quantity,
    sold,
    status: bookStatus,
  };

  if (editIndex === -1) {
    const response = await apiRequest("http://localhost:3000/api/books", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(newBook),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("Book created successfully");

    closeForm();

    await loadBooks();

    return;
  } else {
    const bookId = books[editIndex].id;

    const response = await apiRequest(
      `http://localhost:3000/api/books/${bookId}`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          id,
          title,
          author,
          year,
          journal,
          quantity,
          sold,
          status: bookStatus,
        }),
      },
    );

    if (!response) {
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("Book updated successfully");

    closeForm();

    await loadBooks();

    return;
  }
  closeForm();

  displayBooks();
}

function editBook(index) {
  editIndex = index;

  const book = books[index];

  document.getElementById("formTitle").innerHTML = "Edit Book";

  document.getElementById("bookId").value = book.id;

  document.getElementById("bookTitle").value = book.title;

  document.getElementById("bookAuthor").value = book.author;

  document.getElementById("bookYear").value = book.year;

  document.getElementById("bookJournal").value = book.journal;

  document.getElementById("bookQuantity").value = book.quantity;
  document.getElementById("bookSold").value = book.sold;
  document.getElementById("bookAvailable").value = Math.max(
    book.quantity - book.sold,
    0,
  );
  document.getElementById("bookStatus").value = book.status;

  document.getElementById("bookForm").style.display = "flex";
}
async function deleteBook(index) {
  const book = books[index];

  if (!confirm(`Are you sure you want to delete "${book.title}"?`)) {
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  try {
    const response = await apiRequest(
      `http://localhost:3000/api/books/${book.id}`,
      {
        method: "DELETE",
      },
    );

    if (!response) {
      return;
    }

    alert("Book deleted successfully");

    await loadBooks();

    return;
  } catch (error) {
    console.error("Error deleting book:", error);
  }
}

function resetBookDetails() {
  document.getElementById("bookDetails").innerHTML = `
        <h2>Book Details</h2>
        <hr>
        <p>Click a book title to open its details.</p>
    `;
}

window.onclick = function (event) {
  const modal = document.getElementById("bookForm");

  if (event.target === modal) {
    closeForm();
  }
};

document
  .getElementById("searchAuthor")
  .addEventListener("keyup", function (event) {
    if (event.key === "Enter") {
      searchBook();
    }
  });

function clearSearch() {
  document.getElementById("searchAuthor").value = "";

  displayBooks();
}

function sortBooksByTitle() {
  books.sort(function (a, b) {
    return a.title.localeCompare(b.title);
  });

  displayBooks();
}

function sortBooksByAuthor() {
  books.sort(function (a, b) {
    return a.author.localeCompare(b.author);
  });

  displayBooks();
}

function sortBooksByYear() {
  books.sort(function (a, b) {
    return a.year - b.year;
  });

  displayBooks();
}

function showAvailableBooks() {
  bookList.innerHTML = "";

  const filteredBooks = [];

  books.forEach(function (book, index) {
    if (book.status === "Available") {
      filteredBooks.push(book);
      const card = document.createElement("div");

      card.className = "book-card";

      card.innerHTML = `

                <div class="book-title">

                    📘 ${book.title}

                </div>

                <div class="action-buttons">

                    <button
                        class="edit-btn"
                        onclick="editBook(${index})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteBook(${index})">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </div>

            `;

      card.addEventListener("click", function () {
        showBookDetails(index);
      });

      bookList.appendChild(card);
    }
  });
  updateAvailableCount(filteredBooks);
}

function showSoldBooks() {
  bookList.innerHTML = "";

  let foundSold = false;

  books.forEach(function (book, index) {
    if (book.status === "Sold Out") {
      foundSold = true;

      const availableCopies = Math.max(book.quantity - book.sold, 0);
      const card = document.createElement("div");

      card.className = "book-card";

      card.innerHTML = `

                <div class="book-title">

                    📘 ${book.title}

                </div>

                <div class="action-buttons">

                    <button
                        class="edit-btn"
                        onclick="editBook(${index})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteBook(${index})">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </div>

            `;

      card.addEventListener("click", function () {
        showBookDetails(index);
      });

      bookList.appendChild(card);
    }
  });

  updateAvailableCount(books.filter((book) => book.status === "Sold Out"));

  if (!foundSold) {
    bookList.innerHTML = "<h3>No Sold Out Books Found</h3>";
  }
}

resetBookDetails();

displayBooks();

document.getElementById("bookForm").style.display = "none";
