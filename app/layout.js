import './globals.css'

export const metadata = {
  title: 'DAMA Investimentos - Gerador de Relatórios',
  description: 'Plataforma de geração de relatórios de carteira para Private Banking',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
