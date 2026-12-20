import "./globals.css";

export const metadata = {
  title: "Mundo Pet — Agendamento",
  description: "Agenda de atendimentos do Mundo Pet.",
};

export const viewport = { colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
