import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { isAuth, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  if (isAuth) {
    return <Navigate to="/" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();

    const ok = await handleLogin(username, password);

    if (ok) navigate("/");
    else alert("Use admin / admin");
  };

  return (
    <div className="page login-page">
      <form onSubmit={submit} className="login-form">
        <h2>Login</h2>
        <p className="login-hint">Use admin / admin to sign in.</p>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          aria-label="Username"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          aria-label="Password"
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
