import { useEffect, useState } from "react";
import ControlPanel from "./components/ControlPanel";
import GraphContainer from "./components/GraphContainer";
import Login from "./components/Login";
import { apiFetch, getToken, clearToken } from "./functions";
import "./styles/App.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [dashConfig, setDashConfig] = useState(null);

  useEffect(() => {
    if (!loggedIn) return;
    const fetchConfig = async () => {
      try {
        const res = await apiFetch("/config");
        const data = await res.json();
        setDashConfig(data["dashboard"]);
      } catch (err) {
        console.error("Failed to load config:", err);
      }
    };
    fetchConfig();
  }, [loggedIn]);

  async function handleLogout() {
    await apiFetch("/logout", { method: "POST" });
    clearToken();
    setDashConfig(null);
    setLoggedIn(false);
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  return (
    <>
      <button className="logout-button" onClick={handleLogout}>
        Log out
      </button>
      <div className="graph-container">
        <GraphContainer dashConfig={dashConfig}></GraphContainer>
      </div>
      <div className="control-panel">
        <ControlPanel dashConfig={dashConfig}></ControlPanel>
      </div>
    </>
  );
}

export default App;
