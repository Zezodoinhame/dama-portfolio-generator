# DAMA Investimentos - Gerador de Relatórios de Carteira

Plataforma para geração de relatórios profissionais de carteira de investimentos com dados atualizados do Boletim Focus do Banco Central.

## 🚀 Deploy Rápido (Vercel)

### Passo 1: Suba para o GitHub
1. Crie um repositório no GitHub
2. Faça upload de todos os arquivos desta pasta

### Passo 2: Deploy na Vercel
1. Acesse [vercel.com](https://vercel.com)
2. Clique em "New Project"
3. Importe o repositório do GitHub
4. Clique em "Deploy"

**Pronto! Sua aplicação estará online em 2 minutos.**

## 📊 Funcionalidades

- ✅ Cadastro de ativos da carteira
- ✅ Dados do Boletim Focus atualizados automaticamente (toda segunda-feira)
- ✅ Cálculo automático de patrimônio e benefício fiscal
- ✅ Geração de relatório Word profissional
- ✅ Download direto no navegador
- ✅ Responsivo (funciona no celular)

## 🔗 APIs Utilizadas

- **Boletim Focus**: `https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/`
- **Taxa Selic**: `https://api.bcb.gov.br/dados/serie/bcdata.sgs.4189/dados/`

## 📁 Estrutura

```
dama-portfolio-app/
├── app/
│   ├── layout.js      # Layout principal
│   ├── page.js        # Aplicação completa
│   └── globals.css    # Estilos Tailwind
├── package.json       # Dependências
├── tailwind.config.js # Configuração Tailwind
├── postcss.config.js  # Configuração PostCSS
└── next.config.js     # Configuração Next.js
```

## 🛠️ Desenvolvimento Local

```bash
npm install
npm run dev
```

Acesse: http://localhost:3000

## 📝 Licença

Uso exclusivo DAMA Investimentos
