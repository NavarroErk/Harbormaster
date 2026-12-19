import { useState, useEffect } from "react";
import Homelab from "./components/Homelab";
import Logs from "./components/Logs";
import "./styles/App.css";
import axios from "axios";

function App() {
  const [configServers, setConfigServers] = useState([]);
  const [prometheusServers, setPrometheusServers] = useState([]);

  useEffect(() => {
    async function getServersFromConfig() {
      try {
        const res = await axios.get("/api/servers_config");
        setConfigServers(res.data);
        // Toast here
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    async function getServersFromPrometheus() {
      try {
        const res = await axios.get("/api/servers_prometheus");
        setPrometheusServers(res.data);
        // Toast here
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    getServersFromConfig();
    getServersFromPrometheus();
  }, []);

  return (
    <main>
      <div className="top-row">
        <Homelab
          configServers={configServers}
          prometheusServers={prometheusServers}
        />
        <div className="services">
          <h2>Services</h2>
        </div>
        <Logs setConfigServers={setConfigServers} />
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
