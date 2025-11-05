import QRCodeModal from "../QRCodeModal";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function QRCodeModalExample() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const mockQRCode = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  const handleOpen = () => {
    setOpen(true);
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <div>
      <Button onClick={handleOpen}>Mostrar QR Code</Button>
      <QRCodeModal
        open={open}
        onClose={() => setOpen(false)}
        qrCode={loading ? undefined : mockQRCode}
        loading={loading}
      />
    </div>
  );
}
