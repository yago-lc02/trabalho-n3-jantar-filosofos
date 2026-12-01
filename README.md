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
Cada filósofo é tratado como uma **thread** que executa, linha a linha, o programa Java do modo escolhido
(`src/programas.js`). O motor (`src/motor.js`) é um pequeno interpretador: cada thread tem seu próprio
contador de programa e, a cada passo do relógio, executa uma linha. A tela mostra tudo ao vivo:

* **Cena 3D** (React Three Fiber): bonecos, garfos indo para a mão de quem os pega, linhas tracejadas de
  "espera por" (grafo de espera) e fichas douradas do semáforo.
* **Código em execução**: em qual linha cada thread está, com a explicação da linha.
* **Neste passo**: o que cada thread fez no último tique (acquire, bloqueio, tryAcquire, release…).
* **Recursos compartilhados**: dono de cada garfo, fila de bloqueados e contador do semáforo.
* **Condições de Coffman ao vivo**: quais das 4 condições de deadlock estão valendo naquele instante.

1. **Modo 1: Sem Solução (Deadlock)**
   * Cada filósofo faz `garfo[esq].acquire()` e depois `garfo[dir].acquire()`.
   * **"Forçar Deadlock"** deixa todos com fome no mesmo instante: todos pegam o esquerdo e travam no direito.
     O motor encontra o ciclo no grafo de espera (A → B → C → D → E → A) e mostra o alerta.
2. **Modo 2: Livelock**
   * Para evitar o deadlock, quem não consegue o 2º garfo (`tryAcquire`) devolve o 1º e tenta de novo.
   * **"Forçar Livelock"** sincroniza todos: eles pegam, falham e soltam juntos para sempre. Estão ativos, mas sem progresso.
   * O **backoff aleatório** (`esperar(aleatorio(1, 4))`) tira os filósofos de sincronia e resolve o livelock.
3. **Modo 3: Com Semáforo (Solução)**
   * `Semaphore garcom = new Semaphore(N - 1)` limita quantos disputam garfos ao mesmo tempo.
   * Com no máximo N-1 disputando N garfos, sempre sobra um: a espera circular é impossível.

**Atalhos:** `espaço` inicia/pausa · `→` passo a passo · `R` recomeça.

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
