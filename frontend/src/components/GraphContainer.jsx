import GraphCard from "./GraphCard";

function GraphContainer({ dashConfig }) {
  // console.log(dashConfig);

  if (!dashConfig) return <p>Loading Graphs...</p>;

  return (
    <>
      {Object.keys(dashConfig["graph-cards"]).map((key) => (
        <GraphCard
          label={key}
          srcUrl={dashConfig["graph-cards"][key]["src-url"]}
        ></GraphCard>
      ))}
    </>
  );
}

export default GraphContainer;
