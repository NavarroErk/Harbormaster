import { useState, useEffect } from "react";
import "./styles/App.css";

import axios from "axios";

import type { ConfigServer, PrometheusServer, DockerContainer } from "./types";

import Homelab from "./components/Homelab";
import Logs from "./components/Logs";
import Services from "./components/Services";
import Graph from "./components/Graph";

function App() {
  const [configServers, setConfigServers] = useState<ConfigServer[]>([]);
  const [prometheusServers, setPrometheusServers] = useState<PrometheusServer[]>([]);
  const [dockerContainers, setDockerContainers] = useState<DockerContainer[]>([]);

  useEffect(() => {
    async function getServersFromConfig() {
      try {
        const res = await axios.get<ConfigServer[]>("/api/servers_config");
        setConfigServers(res.data);
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    async function getServersFromPrometheus() {
      try {
        const res = await axios.get<PrometheusServer[]>("/api/servers_prometheus");
        setPrometheusServers(res.data);
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    async function getDockerContainers(){
      try {
        const res = await axios.get<DockerContainer[]>("/api/docker_containers")
        setDockerContainers(res.data)
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    getServersFromConfig();
    getServersFromPrometheus();
    getDockerContainers();

    const liveServersRefreshInterval = setInterval(() => {
      getServersFromPrometheus();
    }, 5000);

    const dockerContainersRefreshInterval = setInterval(() => {
      getDockerContainers();
    }, 5000);

    return () => {
      clearInterval(liveServersRefreshInterval);
      clearInterval(dockerContainersRefreshInterval);
    };
  }, []);

  return (
    <main>
      <div className="top-row">
        <Homelab
          configServers={configServers}
          prometheusServers={prometheusServers}
        />
        <Services dockerContainers={dockerContainers} />
        <Logs setConfigServers={setConfigServers} />
      </div>

      <div className="bottom-row">
        <Graph
          title="CPU"
          endpoint="cpu_usages_prometheus"
          configServers={configServers}
        ></Graph>
        <Graph
          title="Memory"
          endpoint="memory_usages_prometheus"
          configServers={configServers}
        ></Graph>
        <Graph
          title="Disk"
          endpoint="disk_usages_prometheus"
          configServers={configServers}
        ></Graph>
      </div>
    </main>
  );
}

export default App;
