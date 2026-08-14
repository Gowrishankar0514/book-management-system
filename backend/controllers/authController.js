const jwt = require("jsonwebtoken");

const users = require("../data/user");

const login = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required",
    });
  }

  const user = users.find(
    (user) => user.username === username && user.password === password,
  );

  if (!user) {
    return res.status(401).json({
      message: "Invalid username or password",
    });
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
    },
    "mysecretkey",
    {
      expiresIn: "1h",
    },
  );

  res.json({
    message: "Login successful",
    token: token,
  });
};

module.exports = {
  login,
};
