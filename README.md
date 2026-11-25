# 🍝 O Jantar dos Filósofos
> **Atividade Avaliativa N3**  
> **Disciplina:** ESW440 - Desenvolvimento de Software para Concorrência  
> **Professor:** Gabriel Garcia Pavan  
> **Instituição:** Universidade de Rio Verde (UniRV)  
> **Alunos (Dupla):** Yago Lemes da Cruz e Guilherme Vieira Nicodemos  

---

## 📋 Descrição do Trabalho

Software web simples e didático desenvolvido para demonstrar o problema clássico do **Jantar dos Filósofos** e sua solução utilizando conceitos de concorrência com **Semáforos** em **Java**.

### Como Funciona:
1. **Modo 1: Sem Solução (Causa Deadlock)**
   * Cada filósofo tenta pegar o garfo esquerdo e depois o garfo direito usando semáforos simples.
   * Ao clicar no botão **"Forçar Deadlock"**, todos os 5 pegam o garfo esquerdo ao mesmo tempo, gerando o impasse fatal (Deadlock).
2. **Modo 2: Com Solução (Semáforo de Controle)**
   * Utiliza um semáforo contador inicializado com 4 (N-1) para limitar a quantidade de filósofos disputando garfos ao mesmo tempo.
   * Evita a espera circular e garante que o sistema nunca trave.

---

## 🚀 Como Executar

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Rodar localmente:**
   ```bash
   npm run dev
   ```
   Abra o link exibido no terminal (`http://localhost:3000`).

3. **Gerar build de produção:**
   ```bash
   npm run build
   ```

---

## 👨‍💻 Dupla
* **Yago Lemes da Cruz**
* **Guilherme Vieira Nicodemos**
* **Professor:** Gabriel Garcia Pavan
