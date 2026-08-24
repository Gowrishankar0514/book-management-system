const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        username: username,
        password: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      document.getElementById("loginMessage").textContent = data.message;

      return;
    }

    localStorage.setItem("token", data.token);

    window.location.href = "index.html";
  } catch (error) {
    document.getElementById("loginMessage").textContent =
      "Unable to connect to server";
  }
});
