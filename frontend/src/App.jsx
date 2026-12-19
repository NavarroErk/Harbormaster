import Homelab from "./components/Homelab";
import Logs from "./components/Logs";
import "./styles/App.css";

function App() {
  return (
    <main>
      <div className="top-row">
        <Homelab />
        <div className="services">
          <h2>Services</h2>
        </div>
        <Logs />
      </div>

      <div className="bottom-row">
        <div className="cpu"></div>
        <div className="memory"></div>
        <div className="disk"></div>
      </div>
    </main>
  );
}

export default App;
