const express = require("express");

const app = express();

const PORT = 3000;

const bookRoutes = require("./routes/bookRoutes");
const authRoutes = require("./routes/authRoutes");

app.use(express.json());

app.use("/api/books", bookRoutes);
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
