import { useState } from "react";
import { apiFetch, setToken } from "../functions";

function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await apiFetch("/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Wrong password");
      return;
    }
    const data = await res.json();
    setToken(data.token);
    onLogin();
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h1>Harbormaster</h1>
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus
      />
      <button type="submit">Log in</button>
      {error && <p className="login-error">{error}</p>}
    </form>
  );
}

export default Login;
