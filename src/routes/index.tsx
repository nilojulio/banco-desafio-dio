import { createFileRoute } from "@tanstack/react-router";
import { ChatApp } from "@/components/chat/ChatApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Banco Desafio DIO · Converse com o Nilo" },
      { name: "description", content: "Chat de estudo para consultar contas, saldos e gastos com dados fictícios do Plaid Sandbox." },
    ],
  }),
  component: Index,
});

function Index() {
  return <ChatApp />;
}
