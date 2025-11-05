import { useState } from "react";
import ConnectionStatus from "@/components/ConnectionStatus";
import ConversationList, { Conversation } from "@/components/ConversationList";
import MessageThread, { Message } from "@/components/MessageThread";
import QRCodeModal from "@/components/QRCodeModal";
import EmptyState from "@/components/EmptyState";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "connecting" | "disconnected">("connected");
  const [phoneNumber] = useState("+55 11 98765-4321");
  const [showQR, setShowQR] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>("1");

  const [conversations] = useState<Conversation[]>([
    {
      id: "1",
      contactName: "João Silva",
      phoneNumber: "+55 11 98765-4321",
      lastMessage: "Obrigado pelo atendimento!",
      timestamp: "14:32",
      unreadCount: 2,
    },
    {
      id: "2",
      contactName: "Maria Santos",
      phoneNumber: "+55 21 99876-5432",
      lastMessage: "Quando chega meu pedido?",
      timestamp: "13:15",
      unreadCount: 0,
    },
    {
      id: "3",
      contactName: "Pedro Oliveira",
      phoneNumber: "+55 31 91234-5678",
      lastMessage: "Gostaria de mais informações sobre o produto",
      timestamp: "Ontem",
      unreadCount: 5,
    },
    {
      id: "4",
      contactName: "Ana Costa",
      phoneNumber: "+55 41 97654-3210",
      lastMessage: "Qual o prazo de entrega?",
      timestamp: "Ontem",
      unreadCount: 0,
    },
    {
      id: "5",
      contactName: "Carlos Mendes",
      phoneNumber: "+55 51 96543-2109",
      lastMessage: "Pode me enviar o catálogo completo?",
      timestamp: "Seg",
      unreadCount: 1,
    },
  ]);

  const [messagesByConversation] = useState<{ [key: string]: Message[] }>({
    "1": [
      {
        id: "1",
        text: "Olá! Gostaria de saber mais sobre seus produtos.",
        timestamp: "Hoje 14:30",
        fromMe: false,
      },
      {
        id: "2",
        text: "Olá! Claro, ficarei feliz em ajudar. Qual produto te interessa?",
        timestamp: "Hoje 14:31",
        fromMe: true,
        status: "read",
      },
      {
        id: "3",
        text: "Estou procurando informações sobre o produto X.",
        timestamp: "Hoje 14:32",
        fromMe: false,
      },
      {
        id: "4",
        text: "Excelente escolha! O produto X tem as seguintes características: alta qualidade, garantia de 2 anos e entrega rápida.",
        timestamp: "Hoje 14:32",
        fromMe: true,
        status: "delivered",
      },
      {
        id: "5",
        text: "Quanto custa?",
        timestamp: "Hoje 14:33",
        fromMe: false,
      },
      {
        id: "6",
        text: "O valor é R$ 299,90 com frete grátis para sua região!",
        timestamp: "Hoje 14:33",
        fromMe: true,
        status: "read",
      },
      {
        id: "7",
        text: "Obrigado pelo atendimento!",
        timestamp: "Hoje 14:34",
        fromMe: false,
      },
    ],
    "2": [
      {
        id: "1",
        text: "Quando chega meu pedido?",
        timestamp: "Hoje 13:15",
        fromMe: false,
      },
      {
        id: "2",
        text: "Deixe-me verificar para você! Qual o número do seu pedido?",
        timestamp: "Hoje 13:16",
        fromMe: true,
        status: "read",
      },
    ],
    "3": [
      {
        id: "1",
        text: "Gostaria de mais informações sobre o produto",
        timestamp: "Ontem 16:20",
        fromMe: false,
      },
    ],
  });

  const handleShowQR = () => {
    setShowQR(true);
    console.log("Show QR modal");
  };

  const handleLogout = () => {
    setConnectionStatus("disconnected");
    setActiveConversationId(undefined);
    console.log("Logout clicked");
  };

  const handleSendMessage = (text: string) => {
    console.log("Send message:", text);
  };

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-card-border">
        <h1 className="text-lg font-semibold">WhatsApp Atendimento</h1>
        <ThemeToggle />
      </div>

      <ConnectionStatus
        status={connectionStatus}
        phoneNumber={connectionStatus === "connected" ? phoneNumber : undefined}
        onShowQR={handleShowQR}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 bg-sidebar border-r border-sidebar-border flex-shrink-0">
          <ConversationList
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={setActiveConversationId}
          />
        </div>

        <div className="flex-1 bg-background">
          {activeConversation ? (
            <MessageThread
              contactName={activeConversation.contactName}
              phoneNumber={activeConversation.phoneNumber}
              messages={messagesByConversation[activeConversation.id] || []}
              onSendMessage={handleSendMessage}
            />
          ) : (
            <EmptyState type="no-messages" />
          )}
        </div>
      </div>

      <QRCodeModal
        open={showQR}
        onClose={() => setShowQR(false)}
        qrCode="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
      />
    </div>
  );
}
