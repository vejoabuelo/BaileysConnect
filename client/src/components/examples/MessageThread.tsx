import MessageThread, { Message } from "../MessageThread";
import { useState } from "react";

export default function MessageThreadExample() {
  const [messages, setMessages] = useState<Message[]>([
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
      text: "Excelente escolha! O produto X tem as seguintes características...",
      timestamp: "Hoje 14:32",
      fromMe: true,
      status: "delivered",
    },
  ]);

  const handleSendMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      timestamp: `Hoje ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`,
      fromMe: true,
      status: "sent",
    };
    setMessages([...messages, newMessage]);
    console.log("Sent message:", text);
  };

  return (
    <div className="h-[600px] w-full bg-background border border-border rounded-md overflow-hidden">
      <MessageThread
        contactName="João Silva"
        phoneNumber="+55 11 98765-4321"
        messages={messages}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}
