function MachineCard({ title, children }) {
  return (
    <div className="machine-card">
      <p>{title}</p>
      {children}
    </div>
  );
}

export default MachineCard;
