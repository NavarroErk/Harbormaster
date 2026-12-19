import ServerUnit from "./ServerUnit";
import { servers } from "../servers";
import "../styles/Homelab.css";

// The Homelab box - a heading, and a rack with one unit per server
function Homelab() {
  return (
    <div className="homelab">
      <div className="top-bar">
        <h2>Homelab</h2>
      </div>
      <div className="rack">
        {servers.map((server) => (
          <ServerUnit key={server.job} server={server} />
        ))}
      </div>
    </div>
  );
}

export default Homelab;
