import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { socketService } from "@/lib/socket";
import ConnectionStatus from "@/components/ConnectionStatus";
import ConversationList from "@/components/ConversationList";
import MessageThread from "@/components/MessageThread";
import QRCodeModal from "@/components/QRCodeModal";
import EmptyState from "@/components/EmptyState";
import ThemeToggle from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  conversationId: string;
  text: string;
  timestamp: string;
  fromMe: boolean;
  status?: "sent" | "delivered" | "read";
}

interface Conversation {
  id: string;
  contactName: string;
  phoneNumber: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

interface ConnectionStatusType {
  status: "connected" | "connecting" | "disconnected";
  phoneNumber?: string;
  qrCode?: string;
}

export default function Home() {
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>();
  const [showQR, setShowQR] = useState(false);
  const [qrCodeData, setQRCodeData] = useState<string | undefined>();
  const { toast } = useToast();

  const { data: statusData } = useQuery<ConnectionStatusType>({
    queryKey: ["/api/whatsapp/status"],
    refetchInterval: 5000,
  });

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    refetchInterval: 3000,
  });

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/conversations", activeConversationId, "messages"],
    enabled: !!activeConversationId,
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/whatsapp/connect");
    },
    onSuccess: () => {
      setShowQR(true);
      toast({
        title: "Conectando...",
        description: "Escaneie o QR Code para conectar",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/whatsapp/logout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whatsapp/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(undefined);
      toast({
        title: "Desconectado",
        description: "WhatsApp desconectado com sucesso",
      });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, text }: { conversationId: string; text: string }) => {
      return await apiRequest("POST", "/api/messages/send", { conversationId, text });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", activeConversationId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      return await apiRequest("POST", `/api/conversations/${conversationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  useEffect(() => {
    const socket = socketService.connect();

    socket.on("whatsapp:status", (status: ConnectionStatusType) => {
      queryClient.setQueryData(["/api/whatsapp/status"], status);
      
      if (status.status === "connected") {
        setShowQR(false);
        setQRCodeData(undefined);
        toast({
          title: "Conectado!",
          description: `WhatsApp conectado: ${status.phoneNumber}`,
        });
      } else if ((status as any).error) {
        setShowQR(false);
        setQRCodeData(undefined);
        toast({
          title: "Erro na conexão",
          description: "Falha ao conectar ao WhatsApp. Tente novamente.",
          variant: "destructive",
        });
      }
    });

    socket.on("whatsapp:qr", (qrCode: string) => {
      setQRCodeData(qrCode);
    });

    socket.on("whatsapp:message", () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId) {
        queryClient.invalidateQueries({ queryKey: ["/api/conversations", activeConversationId, "messages"] });
      }
    });

    return () => {
      socket.off("whatsapp:status");
      socket.off("whatsapp:qr");
      socket.off("whatsapp:message");
    };
  }, [activeConversationId, toast]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (socket) {
      socket.emit("set-active-conversation", activeConversationId || null);
    }
  }, [activeConversationId]);

  useEffect(() => {
    if (activeConversationId) {
      markAsReadMutation.mutate(activeConversationId);
    }
  }, [activeConversationId]);

  const handleShowQR = () => {
    connectMutation.mutate();
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleSendMessage = (text: string) => {
    if (activeConversationId) {
      sendMessageMutation.mutate({ conversationId: activeConversationId, text });
    }
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  const formattedConversations = conversations.map((conv) => ({
    ...conv,
    timestamp: formatTimestamp(conv.lastMessageTime),
  }));

  const formattedMessages = messages.map((msg) => ({
    ...msg,
    timestamp: formatMessageTimestamp(msg.timestamp),
  }));

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-card-border">
        <h1 className="text-lg font-semibold">WhatsApp Atendimento</h1>
        <ThemeToggle />
      </div>

      <ConnectionStatus
        status={statusData?.status || "disconnected"}
        phoneNumber={statusData?.phoneNumber}
        onShowQR={handleShowQR}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 bg-sidebar border-r border-sidebar-border flex-shrink-0">
          <ConversationList
            conversations={formattedConversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
          />
        </div>

        <div className="flex-1 bg-background">
          {activeConversation ? (
            <MessageThread
              contactName={activeConversation.contactName}
              phoneNumber={activeConversation.phoneNumber}
              messages={formattedMessages}
              onSendMessage={handleSendMessage}
            />
          ) : (
            <EmptyState type={conversations.length === 0 ? "no-conversations" : "no-messages"} />
          )}
        </div>
      </div>

      <QRCodeModal
        open={showQR}
        onClose={() => setShowQR(false)}
        qrCode={qrCodeData}
        loading={connectMutation.isPending && !qrCodeData}
      />
    </div>
  );
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  } else if (days === 1) {
    return "Ontem";
  } else if (days < 7) {
    return date.toLocaleDateString("pt-BR", { weekday: "short" });
  } else {
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  }
}

function formatMessageTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const dateStr = isToday
    ? "Hoje"
    : isYesterday
    ? "Ontem"
    : date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

  const timeStr = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  return `${dateStr} ${timeStr}`;
}
