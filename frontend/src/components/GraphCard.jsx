function GraphCard({ label, srcUrl }) {
  return (
    <div className="graph-card">
      <iframe src={srcUrl}></iframe>
    </div>
  );
}

export default GraphCard;
