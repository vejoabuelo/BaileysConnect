import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Phone, MoreVertical, Check, CheckCheck } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export interface Message {
  id: string;
  text: string;
  timestamp: string;
  fromMe: boolean;
  status?: "sent" | "delivered" | "read";
}

interface MessageThreadProps {
  contactName: string;
  phoneNumber: string;
  messages: Message[];
  onSendMessage: (text: string) => void;
}

export default function MessageThread({
  contactName,
  phoneNumber,
  messages,
  onSendMessage,
}: MessageThreadProps) {
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (messageText.trim()) {
      onSendMessage(messageText);
      setMessageText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusIcon = (status?: string) => {
    if (status === "read") {
      return <CheckCheck className="w-3.5 h-3.5 text-primary" />;
    }
    if (status === "delivered") {
      return <CheckCheck className="w-3.5 h-3.5 text-muted-foreground" />;
    }
    return <Check className="w-3.5 h-3.5 text-muted-foreground" />;
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    messages.forEach((msg) => {
      const date = msg.timestamp.split(" ")[0];
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between h-16 px-4 bg-card border-b border-card-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              {getInitials(contactName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-medium text-base" data-testid="text-contact-name">
              {contactName}
            </h2>
            <p className="text-xs text-muted-foreground font-mono" data-testid="text-contact-phone">
              {phoneNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" data-testid="button-call">
            <Phone className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="ghost" data-testid="button-more">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Object.entries(messageGroups).map(([date, msgs]) => (
          <div key={date} className="space-y-2">
            <div className="flex justify-center my-3">
              <div className="bg-muted px-3 py-1 rounded-md text-xs text-muted-foreground">
                {date}
              </div>
            </div>
            {msgs.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.fromMe ? "justify-end" : "justify-start"} animate-slide-in`}
              >
                <div
                  className={`max-w-md rounded-2xl px-3 py-2 ${
                    message.fromMe
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                  data-testid={`message-${message.id}`}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {message.text}
                  </p>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className="text-xs opacity-70">
                      {message.timestamp.split(" ")[1]}
                    </span>
                    {message.fromMe && getStatusIcon(message.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-end gap-2 p-4 bg-card border-t border-card-border flex-shrink-0">
        <Textarea
          placeholder="Digite sua mensagem..."
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyDown={handleKeyDown}
          className="resize-none min-h-[44px] max-h-32"
          rows={1}
          data-testid="input-message"
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={!messageText.trim()}
          data-testid="button-send"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
