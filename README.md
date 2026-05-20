# 🏨 Grand Portal - Portaria & Recepção de Hotel

O **Grand Portal** é um sistema completo e de alto padrão estético para controle e gestão operacional de portarias e recepções de hotéis. O sistema permite gerenciar quartos, hóspedes, hospedagens (check-in/check-out com lançamento de comandas), registros de acesso na portaria, recebimento e entrega de encomendas, e a gestão de operadores com níveis de acesso diferenciados (Administrador e Operador).

A interface foi projetada com uma estética **Indigo Slate Glassmorphism** premium, totalmente responsiva para desktop e dispositivos móveis (modo retrato).

---

## 🚀 Arquitetura & Tecnologias

O projeto utiliza uma arquitetura robusta e moderna, segmentada em três camadas principais:

1. **Frontend (Angular 18 Standalone SPA):**
   * Interface moderna com estilo translúcido (`backdrop-filter`), gradientes suaves e micro-animações interativas.
   * Totalmente responsivo para celulares (menu lateral em gaveta/drawer deslizante no modo retrato).
   * Renderização de dados ultrarrápida com detecção de mudança forçada (`ChangeDetectorRef`).
2. **Backend (ASP.NET Core 10 Web API):**
   * API REST estruturada em C# com persistência via **Entity Framework Core**.
   * CORS dinâmico configurado para permitir acessos locais e externos na mesma rede de desenvolvimento.
   * Vinculação de rede Kestrel configurada para ouvir em todas as interfaces (`0.0.0.0:5000`).
3. **Banco de Dados (PostgreSQL + Docker):**
   * Banco relacional rodando em um contêiner Docker para portabilidade absoluta.
   * Inicialização e seeding automáticos de dados de simulação ricos e operadores de teste no primeiro início.

---

## 📂 Módulos do Sistema

* **📊 Dashboard:** Painel em tempo real com KPIs (ocupação, hóspedes ativos, encomendas) e logs recentes de fluxo de portaria.
* **👥 Hóspedes:** Cadastro completo com dados de contato, CPF e placa do veículo (essencial para triagem na portaria).
* **🛏️ Quartos:** Grade visual intuitiva categorizada por andares e diferenciada por status de ocupação (Livre, Ocupado, Limpeza e Manutenção).
* **🔑 Hospedagens:** Fluxo de check-in dinâmico, comanda digital de consumo de quartos (frigobar, restaurante, serviços) e cálculo automático de diárias e faturamento no check-out.
* **🛡️ Portaria (Controle de Acesso):** Registro de entrada e saída de hóspedes, visitantes, funcionários e prestadores de serviço com controle ativo de pessoas presentes.
* **📦 Encomendas:** Gestão de pacotes recebidos por transportadoras (Amazon, Correios) com alertas visuais de pendência e assinatura de retirada.
* **⚙️ Operadores (Exclusivo Admins):** Painel para gerenciamento, cadastro e exclusão de contas de operadores/recepcionistas do sistema.

---

## 🛠️ Pré-requisitos para Instalação

Para rodar este projeto em qualquer máquina, você precisará apenas de:

1. **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** (para subir o banco de dados PostgreSQL).
2. **[.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)** (para compilar e rodar o backend em C#).
3. **Git** (para clonar e gerenciar o repositório).

> [!NOTE]
> **Node.js não é obrigatório!** O projeto possui uma pasta portátil de Node (`.bin/node-portable`) e scripts que configuram as variáveis automaticamente para o Angular. Se você já possuir o Node.js instalado globalmente na máquina, ele será utilizado normalmente.

---

## 📦 Passo a Passo para Execução

Siga os passos abaixo no seu terminal (PowerShell ou Bash) dentro da pasta raiz do projeto:

### Passo 1: Iniciar o Banco de Dados (PostgreSQL no Docker)
O banco de dados roda em segundo plano em um contêiner Docker. Para iniciá-lo:
```powershell
docker compose up -d
```
*Isso criará um contêiner chamado `hotel-postgres` exposto na porta padrão `5432`.*

---

### Passo 2: Executar o Backend API (C#)
1. Navegue até a pasta do backend:
   ```powershell
   cd backend
   ```
2. Execute o servidor API utilizando o perfil HTTP (configurado para ouvir em `0.0.0.0:5000` para acesso local/externo):
   ```powershell
   dotnet run --launch-profile http
   ```
*O Entity Framework detectará o banco, aplicará as migrações e inserirá a massa de dados inicial (Seed). O console exibirá: `Banco de dados PostgreSQL inicializado e populado com sucesso!`.*

---

### Passo 3: Executar o Frontend (Angular)
1. Abra um **novo terminal** na pasta raiz do projeto.
2. Caso vá utilizar o **Node portátil do projeto** (recomendado para Windows), configure o PATH com o script abaixo:
   ```powershell
   $env:PATH = "C:\Caminho\Ate\O\Projeto\PortariadeHotel.api\.bin\node-portable;" + $env:PATH
   ```
3. Navegue até a pasta do frontend e suba o servidor Angular ouvindo na rede local:
   ```powershell
   cd frontend
   npx ng serve --host 0.0.0.0 --port 4200
   ```
*A aplicação iniciará o build rápido e exibirá as URLs de acesso local e de rede (ex: `http://10.1.3.3:4200`).*

---

## 🔑 Credenciais de Acesso (Teste)

Ao abrir a aplicação pela primeira vez no navegador, o sistema exigirá a autenticação. Utilize as credenciais padrões criadas automaticamente pelo banco de dados:

| Perfil | Usuário | Senha | O que pode fazer? |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin` | `admin123` | Acesso total + Painel de Gestão de Operadores (`/operators`). |
| **Operador** | `operador` | `operador123` | Operações diárias (Check-in, Portaria, Encomendas), aba de Operadores fica oculta. |

---

## 🌐 Acessando de Dispositivos Móveis / Outros Computadores

Como o projeto está configurado com binding dinâmico, você pode testar a experiência mobile ou usabilidade em outros computadores na mesma rede:

1. Obtenha o IP de rede exibido no console do Angular (ex: `http://10.1.3.3:4200`).
2. Abra o navegador do celular, digite esse endereço IP e divirta-se com a usabilidade mobile 100% responsiva (retrato e paisagem)!
