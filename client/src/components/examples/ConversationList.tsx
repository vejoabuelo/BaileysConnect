import ConversationList, { Conversation } from "../ConversationList";
import { useState } from "react";

export default function ConversationListExample() {
  const [activeId, setActiveId] = useState("1");

  const conversations: Conversation[] = [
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
      lastMessage: "Gostaria de mais informações",
      timestamp: "Ontem",
      unreadCount: 5,
    },
  ];

  return (
    <div className="h-[600px] w-[360px] bg-sidebar border border-sidebar-border rounded-md overflow-hidden">
      <ConversationList
        conversations={conversations}
        activeConversationId={activeId}
        onSelectConversation={(id) => {
          console.log("Selected conversation:", id);
          setActiveId(id);
        }}
      />
    </div>
  );
}
