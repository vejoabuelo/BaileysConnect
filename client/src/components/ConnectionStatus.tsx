import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QrCode, Phone, LogOut, Wifi, WifiOff } from "lucide-react";

interface ConnectionStatusProps {
  status: "connected" | "connecting" | "disconnected";
  phoneNumber?: string;
  onShowQR?: () => void;
  onLogout?: () => void;
}

export default function ConnectionStatus({
  status,
  phoneNumber,
  onShowQR,
  onLogout,
}: ConnectionStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "connected":
        return {
          color: "bg-status-online",
          text: "Conectado",
          icon: Wifi,
        };
      case "connecting":
        return {
          color: "bg-status-away",
          text: "Conectando...",
          icon: Wifi,
        };
      case "disconnected":
        return {
          color: "bg-status-offline",
          text: "Desconectado",
          icon: WifiOff,
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  return (
    <div className="flex items-center justify-between gap-3 h-12 px-4 bg-card border-b border-card-border">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${config.color}`} />
          <StatusIcon className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium" data-testid="text-connection-status">
            {config.text}
          </span>
        </div>
        {phoneNumber && status === "connected" && (
          <>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-mono" data-testid="text-phone-number">
                {phoneNumber}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        {status === "disconnected" && (
          <Button
            size="sm"
            variant="default"
            onClick={onShowQR}
            data-testid="button-show-qr"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Conectar
          </Button>
        )}
        {status === "connected" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Desconectar
          </Button>
        )}
      </div>
    </div>
  );
}
