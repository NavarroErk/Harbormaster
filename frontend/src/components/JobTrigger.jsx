import { ToastContainer, toast } from "react-toastify";
import { normalizeScriptName, apiFetch } from "../functions";

function JobTrigger({ type, label, task }) {
  function handleOnClickAssignment(scriptName) {
    if (type.includes("trigger-bar")) {
      return runJob(scriptName);
    } else {
      return runScript(scriptName);
    }
  }

  async function runJob() {
    // const endpoint = ""
    // fetch(`${baseUrl}`).then(res => res.json()).then(data => console.log(data)).catch(error => console.error("error:", error))
    // console.log("run job");
  }

  async function runScript(scriptName) {
    const res = await apiFetch(`/scripts/${scriptName}`, {
      method: "POST",
      body: JSON.stringify({ scriptName, arguments: ["bust"] }),
    });
    const data = await res.json();
    notify(data["Result"]);
    console.log(data["Result"]);
  }

  const notify = (output) => {
    toast(output);
  };

  return (
    <>
      <button
        style={{ color: "white" }}
        className={type}
        onClick={() => handleOnClickAssignment(label)}
      >
        {normalizeScriptName(label)}
      </button>
      <ToastContainer />
    </>
  );
}

export default JobTrigger;
