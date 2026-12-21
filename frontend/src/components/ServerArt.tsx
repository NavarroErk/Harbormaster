// These are only drawings. There is no logic in this file.

// "currentColor" means: use the text color from the CSS.
// That is how the power button turns red when a server is down.
export function PowerButton() {
  return (
    <svg
      className="power-button"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="10" cy="10" r="8.5" strokeWidth="1.8" />
      <path d="M10 5v5M6.8 7.5a4.3 4.3 0 106.4 0" strokeWidth="1.4" />
    </svg>
  );
}

// Front of the ThinkCentre: two USB ports, USB-C and a headphone jack
export function Ports() {
  return (
    <svg className="ports" viewBox="0 0 34 24" fill="#050505" stroke="#8b8b92">
      <rect x="1" y="2" width="15" height="8" rx="1" />
      <path d="M4 6h9" />
      <rect x="1" y="14" width="15" height="8" rx="1" />
      <path d="M4 18h9" />
      <rect x="22" y="3.5" width="10" height="5" rx="2.5" />
      <circle cx="27" cy="18" r="3" />
    </svg>
  );
}

// One USB port on the back of the mini-ITX
function Usb({ x, y } : {
  x: number;
  y: number;
}) {
  return (
    <>
      <rect x={x} y={y} width="13" height="6" rx="1" />
      <path d={`M${x + 2.5} ${y + 3.5}h8`} stroke="#e5484d" />
    </>
  );
}

// One round audio jack on the back of the mini-ITX
function Jack({ x, y, color = "#c9a24a" } : {
  x: number;
  y: number;
  color?: string;
}) {
  return <circle cx={x} cy={y} r="3.7" stroke={color} strokeWidth="1.7" />;
}

// The long panel of ports on the back of the mini-ITX
export function IoShield() {
  return (
    <svg
      className="io-shield"
      viewBox="-1 -1 152 45"
      fill="#050505"
      stroke="#8b8b92"
      strokeWidth="0.8"
    >
      <rect
        x="0"
        y="0"
        width="150"
        height="43"
        rx="1.5"
        stroke="#b9b9be"
        strokeWidth="1.3"
      />

      {/* USB ports */}
      <Usb x={6} y={21} />
      <Usb x={6} y={28.5} />
      <Usb x={46} y={21} />
      <Usb x={46} y={28.5} />
      <Usb x={65} y={18.5} />
      <Usb x={65} y={26} />
      <Usb x={65} y={33.5} />

      {/* DisplayPort and HDMI */}
      <path d="M24 8h16v7h-13l-3-3z" />
      <path d="M24 26h16v4l-3 4h-10l-3-4z" />

      {/* Ethernet */}
      <rect x="65" y="6" width="13" height="10" rx="1" />
      <path d="M68 14V9h7v5" stroke="#e5484d" />

      {/* Wi-Fi antenna posts */}
      <circle cx="90" cy="12" r="4" stroke="#c9a24a" strokeWidth="1.5" />
      <circle cx="90" cy="31" r="4" stroke="#c9a24a" strokeWidth="1.5" />

      {/* Audio */}
      <Jack x={123} y={9} />
      <Jack x={138} y={9} />
      <Jack x={123} y={21.5} />
      <Jack x={138} y={21.5} color="#e5484d" />
      <rect x="119" y="30" width="8" height="8" rx="1" />
      <Jack x={138} y={34} />
    </svg>
  );
}

// The mini-ITX power supply: fan, switch and power socket
export function PowerSupply() {
  return (
    <svg
      className="power-supply"
      viewBox="-1 -1 48 92"
      fill="#050505"
      stroke="#77777d"
    >
      <rect x="0" y="0" width="46" height="90" rx="2" fill="#101011" />

      {/* Fan */}
      <circle cx="23" cy="21" r="16" strokeWidth="1.5" />
      <path d="M23 21 L35.0 21.0" strokeWidth="2.2" />
      <path d="M23 21 L30.5 30.4" strokeWidth="2.2" />
      <path d="M23 21 L20.3 32.7" strokeWidth="2.2" />
      <path d="M23 21 L12.2 26.2" strokeWidth="2.2" />
      <path d="M23 21 L12.2 15.8" strokeWidth="2.2" />
      <path d="M23 21 L20.3 9.3" strokeWidth="2.2" />
      <path d="M23 21 L30.5 11.6" strokeWidth="2.2" />

      {/* Switch */}
      <rect x="11" y="42" width="24" height="11" rx="1.5" />
      <path d="M17 45v5" stroke="#f4f4f4" strokeWidth="1.5" />
      <circle cx="29" cy="47.5" r="2.2" stroke="#f4f4f4" />

      {/* Power socket */}
      <path d="M9 59h28v18l-6 7h-16l-6-7z" />
      <path d="M17 67v7M23 64v7M29 67v7" stroke="#b9b9be" strokeWidth="2" />
    </svg>
  );
}
