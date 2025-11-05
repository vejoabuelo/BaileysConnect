import ConnectionStatus from "../ConnectionStatus";

export default function ConnectionStatusExample() {
  return (
    <div className="space-y-4">
      <ConnectionStatus
        status="connected"
        phoneNumber="+55 11 98765-4321"
        onShowQR={() => console.log("Show QR clicked")}
        onLogout={() => console.log("Logout clicked")}
      />
      <ConnectionStatus
        status="connecting"
        onShowQR={() => console.log("Show QR clicked")}
      />
      <ConnectionStatus
        status="disconnected"
        onShowQR={() => console.log("Show QR clicked")}
      />
    </div>
  );
}
