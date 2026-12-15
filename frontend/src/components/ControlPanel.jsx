import MachineCard from "./MachineCard";
import JobTrigger from "./JobTrigger";

import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { useState, useEffect } from "react";
import { normalizeScriptName } from "../functions";

function ControlPanel({ dashConfig }) {
  const [allScripts, setAllScripts] = useState([]);

  function returnMachineCards() {
    return Object.keys(dashConfig["machine-cards"]);
  }

  function returnJobTriggers(key) {
    return Object.keys(dashConfig["machine-cards"][key]["job-triggers"]);
  }

  function returnJobType(key, jobLabel) {
    return dashConfig["machine-cards"][key]["job-triggers"][jobLabel]["type"];
  }

  function returnJobTask(key, jobLabel) {
    return dashConfig["machine-cards"][key]["job-triggers"][jobLabel]["task"];
  }

  useEffect(() => {
    function returnScripts() {
      if (!dashConfig) return;

      let tempArr = [];
      for (const scriptCategory in dashConfig["scripts"]) {
        const categoryObj = {};
        categoryObj[scriptCategory] = [];
        for (const script in dashConfig["scripts"][scriptCategory]) {
          categoryObj[scriptCategory].push(script);
          // tempArr.push(script);
        }
        tempArr.push(categoryObj);
      }

      setAllScripts(tempArr);
      console.log("tempArr:", tempArr);
    }

    returnScripts();
  }, [dashConfig]);

  return (
    <>
      <div className="service-trigger-container">
        {dashConfig ? (
          returnMachineCards().map((key) => (
            <MachineCard title={key}>
              <Menu>
                <MenuButton className="trigger-bar trigger-restart">
                  Restart
                </MenuButton>
                <MenuItems anchor="bottom" className="dropdown-menu">
                  {returnJobTriggers(key).map((jobLabel) =>
                    returnJobTask(key, jobLabel) == "restart" ? (
                      <JobTrigger
                        type={returnJobType(key, jobLabel)}
                        task={returnJobTask(key, jobLabel)}
                        className="trigger-bar trigger-restart"
                        label={jobLabel}
                      ></JobTrigger>
                    ) : (
                      <></>
                    ),
                  )}
                </MenuItems>
              </Menu>
              {
                // Object.keys(dashConfig["machine-cards"][key]["job-triggers"]).map((jobLabel) => (
                //   <JobTrigger type={dashConfig["machine-cards"][key]["job-triggers"][jobLabel]["type"]} label={jobLabel}></JobTrigger>
                // ))
              }
            </MachineCard>
          ))
        ) : (
          <p>Loading Machines...</p>
        )}
      </div>
      <div className="job-trigger-container">
        <Tabs>
          <TabList>
            <Tab>All</Tab>
            <Tab>Favorites</Tab>
            {allScripts.map((category) => (
              <Tab>{normalizeScriptName(Object.keys(category)[0])}</Tab>
            ))}

            <button onClick={() => location.reload()}>Refresh</button>
            {/* <button onClick={() => alert("click")}>Add Category</button> */}
          </TabList>

          <TabPanel>
            {allScripts.flatMap((object) =>
              Object.keys(object).flatMap((category) =>
                object[category].map((script) => (
                  <JobTrigger key={script} label={script} type="trigger-tile" />
                )),
              ),
            )}
          </TabPanel>
          <TabPanel>
            <button>Favorites</button>
          </TabPanel>
          {allScripts.flatMap((object) =>
            Object.keys(object).flatMap((category) => (
              <TabPanel>
                {object[category].map((script) => (
                  <JobTrigger
                    key={script}
                    label={script}
                    type="trigger-tile"
                  ></JobTrigger>
                ))}
              </TabPanel>
            )),
          )}
        </Tabs>
      </div>
    </>
  );
}

export default ControlPanel;
