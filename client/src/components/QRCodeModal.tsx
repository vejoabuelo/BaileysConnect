import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

interface QRCodeModalProps {
  open: boolean;
  onClose: () => void;
  qrCode?: string;
  loading?: boolean;
}

export default function QRCodeModal({
  open,
  onClose,
  qrCode,
  loading = false,
}: QRCodeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-qr-code">
        <DialogHeader>
          <DialogTitle>Conectar WhatsApp</DialogTitle>
          <DialogDescription>
            Escaneie o QR Code abaixo com seu WhatsApp para conectar
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center py-6">
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-16 h-16 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Gerando QR Code...
              </p>
            </div>
          ) : qrCode ? (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border-2 border-border">
                <img
                  src={qrCode}
                  alt="QR Code"
                  className="w-64 h-64"
                  data-testid="img-qr-code"
                />
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Como conectar:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Abra o WhatsApp no seu celular</li>
                  <li>Toque em Menu ou Configurações</li>
                  <li>Toque em Aparelhos conectados</li>
                  <li>Escaneie este código QR</li>
                </ol>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Erro ao gerar QR Code
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
