import { useState, useEffect } from "react";
import "../styles/EditServers.css";
import axios from "axios";

// The colors you can pick for a server
const colors = [
  { name: "Orange", value: "#ff8a1f" },
  { name: "Cream", value: "#ffe0a3" },
  { name: "Green", value: "#7ccf7a" },
  { name: "Purple", value: "#d77bd0" },
];

function EditServers({ setEditServersIsShowing }) {
  // The servers picked, order here is the order in the homelab
  const [selectedServers, setSelectedServers] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    async function getJobs() {
      try {
        const res = await axios.get("/api/servers");
        setJobs(res.data);
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }
    getJobs();
  }, []);

  // The top list only shows jobs you haven't picked yet
  const availableJobs = jobs.filter(
    (job) => !selectedServers.some((server) => server.job === job.job),
  );

  // Add a job to the end of the bottom list
  function addServer(job) {
    const newServer = {
      job: job.job,
      name: job.job,
      size: 1,
      color: colors[0].value,
    };
    setSelectedServers([...selectedServers, newServer]);
  }

  function removeServer(job) {
    setSelectedServers(selectedServers.filter((server) => server.job !== job));
  }

  // Change one thing about one server, like its name or color
  function changeServer(job, field, value) {
    setSelectedServers(
      selectedServers.map((server) =>
        server.job === job ? { ...server, [field]: value } : server,
      ),
    );
  }

  // Swap server with the one above it (-1) or below it (1)
  function moveServer(index, direction) {
    const newList = [...selectedServers];
    const otherIndex = index + direction;
    newList[index] = selectedServers[otherIndex];
    newList[otherIndex] = selectedServers[index];
    setSelectedServers(newList);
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
          {selectedServers.map((server, index) => (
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
                  disabled={index === selectedServers.length - 1}
                  onClick={() => moveServer(index, 1)}
                >
                  ↓
                </button>
                <button onClick={() => removeServer(server.job)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EditServers;
