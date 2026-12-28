import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import "../styles/Services.css";
import "../styles/Settings.css";
import type { DockerContainer } from "../types";
import axios from "axios";

// The Services box - a heading, and a tile for each service
function Services({ dockerContainers } : {
  dockerContainers: DockerContainer[];
}) {
  // Docker service modal is open, or null when none is
  const [dockerServiceShowing, setDockerServiceShowing] = useState<string | null>(null);

  // Docker containers to map to be rendered as ServiceTile(s)
  const groupedDockerContainers: Record<string, DockerContainer[]> = {};

  // loop through passed in dockerContainers and group them by project (use name if not created via compose)
  dockerContainers.forEach(container => {
    const project = container.project ?? container.name;
    if (!groupedDockerContainers[project]) groupedDockerContainers[project] = [];
    groupedDockerContainers[project].push(container)
  });

  return (
    <div className="services">
      <div className="top-bar">
        <h2>Services</h2>
      </div>

      {dockerServiceShowing && (
        <ServiceModal
          project={dockerServiceShowing}
          groupedDockerContainers={groupedDockerContainers[dockerServiceShowing]}
          setDockerServiceShowing={setDockerServiceShowing}
        />
      )}

      {/* Grid containing the Docker service tiles */}
      <div className="service-grid">
        {
          Object.entries(groupedDockerContainers).map(([project, containerList]) => (
            <ServiceTile
              key={project}
              project={project}
              onClick={() => setDockerServiceShowing(project)}
            ></ServiceTile>
          ))
        }
      </div>
    </div>
  );
}






// One service in the grid
function ServiceTile({ project, onClick } : {
  project: string;
  onClick: () => void;
}) {
  return (
    <button className="service-tile" onClick={onClick}>
      <div className="service-icon"></div>
      <span className="service-name">{project}</span>
    </button>
  );
}







// The modal for one service, opened by tapping its tile
function ServiceModal({ project, groupedDockerContainers, setDockerServiceShowing } : {
  project: string;
  /** List of 'DockerContainer' that belong to 1 single project */
  groupedDockerContainers: DockerContainer[];
  setDockerServiceShowing: Dispatch<SetStateAction<string | null>>;
}) {

  console.log(groupedDockerContainers)
  const [containerActionPending, setContainerActionPending] = useState(false);

  // Which server the containers are on, and its address - they are all on the same one
  const server = groupedDockerContainers[0].server;
  const hostIp = groupedDockerContainers[0].host_ip;

  // The first published port in this project, used as the service's main one
  const port = groupedDockerContainers
    .map((container) => getContainerPorts(container))
    .find((port) => port !== null);

  // "up" when every container is ACTIVE, "down" when none are, "partial" otherwise
  const activeCount = groupedDockerContainers.filter(
    (container) => container.status === "ACTIVE",
  ).length;


  let statusClass = "partial";
  if (activeCount === 0) statusClass = "down";
  if (activeCount === groupedDockerContainers.length) statusClass = "up";

  function getContainerPorts(container: DockerContainer){
    for (const port in container.ports) {
      const bindings = container.ports[port]
      if (!bindings) continue;
      return bindings[0].HostPort;
    }
    return null;
  }

  async function executeDockerProjectAction(
    action: "start" | "stop" | "restart", 
  ){
    let body = {
      project_name: groupedDockerContainers[0].project,
      action: action,
      server: groupedDockerContainers[0].server
    }

    try {
      setContainerActionPending(true);
      const res = await axios.post("/api/container_action", body, {timeout: 60000}) // longer timeout for waiting for docker container actions
      if (res.data.ok) {
        //"Success toast"
      } else {
        // "error toast", res.data.message
      }
    } catch (error) {
      // toast here
      console.log(error);
    } finally {
      setContainerActionPending(false);
    } 
  }


  return (
    <div className="settings-overlay" onClick={() => setDockerServiceShowing(null)}>
      <div className="settings" onClick={(e) => e.stopPropagation()}>
        <div className="settings-row">
          <h2>{project}</h2>
          <div className="modal-top-buttons">
            <button className="favorite-button">Star</button>
            <button onClick={() => setDockerServiceShowing(null)}>Close</button>
          </div>
        </div>

        {/* Status dot, which server it runs on, and where to reach it */}
        <div className="service-modal-status">
          <span className={`service-dot ${statusClass}`}></span>
          <span>Running on {server}</span>
          {hostIp && (
            <>
              <span className="service-pipe">|</span>
              <span>{hostIp}{port && `:${port}`}</span>
            </>
          )}
        </div>

        {/* Start, restart or stop every container in this project */}
        <div className="action-row">
          <button disabled={containerActionPending} onClick={() => executeDockerProjectAction("start")}>Start</button>
          <button disabled={containerActionPending} onClick={() => executeDockerProjectAction("stop")}>Stop</button>
          <button disabled={containerActionPending} onClick={() => executeDockerProjectAction("restart")}>Restart</button>
        </div>

        {/* One row per container in this project */}
        <div className="container-list">
          {groupedDockerContainers.map((container) => (
            <div className="container-row" key={container.name}>
              <span className={`service-dot ${container.status === "ACTIVE" ? "up" : "down"}`}></span>
              <span className="container-name">
                {container.name} {getContainerPorts(container)}
              </span>
            </div>
          ))}
        </div>

        {/* The newest lines from this service's containers */}
        <div className="logs-section">
          <h3>Recent logs</h3>
          <div className="logs-box"></div>
        </div>
      </div>
    </div>
  );
}

export default Services;
