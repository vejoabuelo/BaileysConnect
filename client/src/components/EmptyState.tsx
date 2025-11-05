import { MessageSquare, Inbox } from "lucide-react";

interface EmptyStateProps {
  type: "no-conversations" | "no-messages";
}

export default function EmptyState({ type }: EmptyStateProps) {
  const config = {
    "no-conversations": {
      icon: Inbox,
      title: "Nenhuma conversa ainda",
      description:
        "As conversas com seus clientes aparecerão aqui assim que você receber a primeira mensagem.",
    },
    "no-messages": {
      icon: MessageSquare,
      title: "Selecione uma conversa",
      description:
        "Escolha uma conversa na lista ao lado para visualizar as mensagens e responder seus clientes.",
    },
  };

  const { icon: Icon, title, description } = config[type];

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium mb-2" data-testid="text-empty-title">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm" data-testid="text-empty-description">
        {description}
      </p>
    </div>
  );
}
