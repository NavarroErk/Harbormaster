import { useState, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import "../styles/EditServers.css";
import axios from "axios";
import type { ConfigServer, PrometheusServer } from "../types";

// The colors you can pick for a server
const colors = [
  { name: "Orange", value: "#ff8a1f" },
  { name: "Cream", value: "#ffe0a3" },
  { name: "Green", value: "#7ccf7a" },
  { name: "Purple", value: "#d77bd0" },
];

function EditServers({ setEditServersIsShowing, setConfigServers } : {
  setEditServersIsShowing: Dispatch<SetStateAction<boolean>>;
  setConfigServers: Dispatch<SetStateAction<ConfigServer[]>>;
}) {
  // The servers picked, order here is the order in the homelab
  const [selectedEditServers, setSelectedEditServers] = useState<ConfigServer[]>([]);
  const [prometheusServers, setPrometheusServers] = useState<PrometheusServer[]>([]);

  useEffect(() => {
    async function getServersFromPrometheus() {
      try {
        const res = await axios.get<PrometheusServer[]>("/api/servers_prometheus");
        setPrometheusServers(res.data);
        // Toast here
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    async function getServersFromConfig() {
      try {
        const res = await axios.get<ConfigServer[]>("/api/servers_config");
        setSelectedEditServers(res.data);
        // Toast here
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    getServersFromPrometheus();
    getServersFromConfig();
  }, []);

  // The top list only shows jobs you haven't picked yet
  const availableJobs = prometheusServers.filter(
    (job) => !selectedEditServers.some((server) => server.job === job.job),
  );

  // Add a job to the end of the bottom list
  function addServer(prometheusServer: PrometheusServer) {
    const newServer = {
      job: prometheusServer.job,
      name: prometheusServer.job,
      size: 1,
      color: colors[0].value,
    };
    setSelectedEditServers([...selectedEditServers, newServer]);
  }

  function removeServer(serverName: string) {
    setSelectedEditServers(
      selectedEditServers.filter((server) => server.job !== serverName),
    );
  }

  // Change one thing about one server, like its name or color
  function changeServer(
    serverName: string, 
    field: "name" | "size" | "color", 
    value: string | number
  ) {
    setSelectedEditServers(
      selectedEditServers.map((server) =>
        server.job === serverName ? { ...server, [field]: value } : server,
      ),
    );
  }

  // Swap server with the one above it (-1) or below it (1)
  function moveServer(index: number, direction: -1 | 1) {
    const newList = [...selectedEditServers];
    const otherIndex = index + direction;
    newList[index] = selectedEditServers[otherIndex];
    newList[otherIndex] = selectedEditServers[index];
    setSelectedEditServers(newList);
  }

  async function applyServerChanges(serverList: ConfigServer[]) {
    try {
      const res = await axios.put<ConfigServer[]>("/api/servers_config", serverList);
      setConfigServers(res.data);
      // Toast here
    } catch (error) {
      // Toast here
      console.log(error);
    }
  }

  return (
    <div
      className="settings-overlay"
      onClick={() => setEditServersIsShowing(false)}
    >
      <div className="settings" onClick={(e) => e.stopPropagation()}>
        <div className="settings-row">
          <h2>Edit Servers</h2>
          <button onClick={() => setEditServersIsShowing(false)}>Close</button>
        </div>

        {/* Top list - jobs from Prometheus */}
        <div className="settings-list">
          {availableJobs.map((job) => (
            <div className="settings-row" key={job.job}>
              <div className="settings-text">
                <p>name: {job.job}</p>
                <p>instance: {job.instance}</p>
                <p>active: {String(job.active)}</p>
                <p>uptime: {job.uptime ?? "none"}</p>
              </div>
              <button onClick={() => addServer(job)}>+</button>
            </div>
          ))}
        </div>
        <hr />

        {/* Bottom list - the servers you picked */}
        <div className="settings-list">
          {selectedEditServers.map((server, index) => (
            <div className="selected-server" key={server.job}>
              {/* First line - user's name for it, then the Prometheus name */}
              <div className="selected-server-line">
                <input
                  aria-label="Name"
                  value={server.name}
                  onChange={(e) =>
                    changeServer(server.job, "name", e.target.value)
                  }
                />
                <p>{server.job}</p>
              </div>

              {/* Second line - size, color, move and remove */}
              <div className="selected-server-line">
                <select
                  aria-label="Size"
                  value={server.size}
                  onChange={(e) =>
                    changeServer(server.job, "size", Number(e.target.value))
                  }
                >
                  <option value={1}>1U</option>
                  <option value={2}>2U</option>
                </select>

                <select
                  aria-label="Color"
                  value={server.color}
                  onChange={(e) =>
                    changeServer(server.job, "color", e.target.value)
                  }
                >
                  {colors.map((color) => (
                    <option key={color.value} value={color.value}>
                      {color.name}
                    </option>
                  ))}
                </select>

                <button
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => moveServer(index, -1)}
                >
                  ↑
                </button>
                <button
                  aria-label="Move down"
                  disabled={index === selectedEditServers.length - 1}
                  onClick={() => moveServer(index, 1)}
                >
                  ↓
                </button>
                <button onClick={() => removeServer(server.job)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <button onClick={() => applyServerChanges(selectedEditServers)}>
          Apply
        </button>
      </div>
    </div>
  );
}

export default EditServers;
