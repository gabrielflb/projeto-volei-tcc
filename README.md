# Vôlei para Vencer (VPV)

Sistema web completo desenvolvido como Trabalho de Conclusão de Curso (TCC) para gestão de alunos, professores, frequências, pré-cadastros, campeonatos, notícias e materiais esportivos do projeto social **Vôlei para Vencer (VPV)**.

## Stack Tecnológica

- **Backend:** Java 21, Spring Boot 3.4.1, Spring Security (JWT RSA), Spring Data JPA, PostgreSQL + pgvector, MapStruct, Lombok, Mockito, HTTPS/SSL (TLS 1.3/1.2) e criptografia híbrida RSA-OAEP + AES-GCM.
- **Frontend:** Angular 21, Tailwind CSS v4, Dark Mode, layout responsivo em Flexbox, Onboarding interativo e Motion Design.
- **Infraestrutura:** Docker e Docker Compose (`postgres`, `backend`, `frontend` com Nginx).

## Principais Módulos

- **Autenticação & Segurança:** Login JWT RSA com perfis `PROFESSOR` (Master) e `ALUNO`, trafegando sobre HTTPS/SSL.
- **Pré-cadastro por Código (48h):** Professor gera código de convite com expiração em 2 dias; aluno envia ficha e foto para aprovação.
- **Alunos & Frequência:** Perfil do aluno com edição de foto, endereço, e-mail e telefone, além de dashboard com gráficos de presença.
- **Campeonatos:** Filtros por idade, nível (`INICIANTES`, `INTERMEDIARIOS`, `AVANCADOS`) e turma (`FEMININO`, `MASCULINO`), com notificações por e-mail e WhatsApp API.
- **Portal de Notícias:** Site público do VPV com onboarding interativo, motion design e publicação de notícias pelos professores.
- **Materiais Esportivos:** Controle de estoque de bolas, redes, carrinhos, antenas e uniformes (exclusivo do Professor Master).

## Como Executar com Docker (Recomendado)

```bash
cp .env.example .env
docker compose up --build -d
```

- **Frontend (HTTP):** http://localhost:4200
- **Frontend (HTTPS):** https://localhost:4443
- **Backend (HTTPS):** https://localhost:8443

## Como Executar Localmente (Desenvolvimento)

### 1. Banco de Dados (PostgreSQL + pgvector)
```bash
docker compose up -d postgres
```

### 2. Backend (Spring Boot)
```bash
mvn spring-boot:run
```

### 3. Testes Unitários (Mockito)
```bash
mvn test -Dtest="*ServiceTest"
```

### 4. Frontend (Angular)
```bash
cd frontend
npm install
npm start
```

## Demonstração Online (GitHub Pages)

- **Site / Frontend Demo:** https://gabrielflb.github.io/projeto-volei-tcc/

## Credenciais de Demonstração (Seed Inicial / Modo Demo)

- **Professor Master:** `professor@projetovolei.com` / `123456`
- **Aluno (Mock):** `mariana.costa@vpv.org.br` / `123456`
