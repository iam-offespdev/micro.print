import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export const SAMPLE_SYLLABI = {
  computerScience: {
    title: "CS301: Core Systems & Algorithms",
    subtitle: "Data Structures, Algorithms, OS, DBMS & Networks",
    content: `## Unit 1: Data Structures & Big-O Complexity
- Array: O(1) random index access, O(N) insert/delete. Memory contiguous cache-friendly.
- Linked List: O(1) insert at head, O(N) search. Extra pointer memory overhead.
- Stack (LIFO): push/pop O(1). Applications: function recursion, syntax parsing, undo buffers.
- Queue (FIFO): enqueue/dequeue O(1). Circular queue with (rear+1)%size avoids wasted space.
- Binary Search Tree (BST): Search/Insert avg O(log N), worst O(N) skewed.
- AVL Tree: Self-balancing BST. Balance factor = |h_left - h_right| <= 1. Rotations: LL, RR, LR, RL.
- Red-Black Tree: Guarantees search O(log N). Root and leaves black, no two consecutive red nodes.
- Binary Heap: Min/Max heap. Insert/Extract O(log N). Array representation: parent=(i-1)/2.
- Hash Table: O(1) average lookup. Collisions: Separate chaining vs Open addressing (Linear/Quadratic).

## Unit 2: Classic Algorithms & Dynamic Programming
- Sorting: QuickSort O(N log N) avg, MergeSort O(N log N) stable, HeapSort O(N log N) in-place.
- Binary Search: O(log N) on sorted array. Middle = low + (high - low) / 2 prevents integer overflow.
- Graph BFS: Queue based, finds shortest path in unweighted graph O(V+E). Level order traversal.
- Graph DFS: Recursion/stack based, topological sorting on DAG, cycle detection O(V+E).
- Dijkstra: Greedy single-source shortest path with non-negative edge weights: O((V+E) log V).
- Bellman-Ford: Handles negative edge weights, detects negative weight cycles in O(V * E) time.
- MST: Kruskal with Disjoint Set Union (DSU) O(E log V); Prim with min-priority queue O(E log V).
- Dynamic Programming: 0/1 Knapsack (DP table), Longest Common Subsequence (LCS), Matrix Chain Mult.

## Unit 3: Operating Systems & Virtual Memory
- Process States: New -> Ready -> Running -> Waiting -> Terminated. State stored in PCB.
- Threads: Kernel vs User level. Threads share Code, Data, Heap; maintain private Stack & Registers.
- CPU Scheduling: FCFS (convoy effect), SJF (optimal average wait time), Round Robin (time quantum).
- Deadlock 4 Coffman Conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.
- Deadlock Avoidance: Banker's Algorithm checks safe state before allocating requested resources.
- Paging & TLB: Translation Lookaside Buffer caches page table entries. Effective Access Time calculation.
- Page Replacement: FIFO (Belady anomaly), LRU (stack implementation), Optimal (future knowledge).
- Thrashing: Occurs when sum of working set sizes exceeds total physical frame capacity.

## Unit 4: Database Management & ACID Transactions
- Relational Keys: Super Key, Candidate Key, Primary Key (minimal non-null), Foreign Key (referential).
- ACID: Atomicity (all-or-nothing rollback), Consistency (valid state), Isolation, Durability (WAL log).
- Normalization: 1NF (atomic values), 2NF (no partial key dep), 3NF (no transitive dep), BCNF.
- B+ Tree Indexing: High fanout, shallow tree O(log_B N). Leaves doubly-linked for efficient range scans.
- Transaction Schedules: Conflict serializability verified via Precedence (Serialization) Graph cycle test.
- Two-Phase Locking (2PL): Growing phase (acquire locks), Shrinking phase (release locks). Strict 2PL avoids cascading aborts.

## Unit 5: Computer Networks & TCP/IP Protocol Suite
- OSI 7 Layers: Physical -> Data Link (MAC, framing) -> Network (IP) -> Transport (TCP/UDP) -> App (HTTP).
- TCP 3-Way Handshake: Client SYN (seq=x) -> Server SYN-ACK (ack=x+1, seq=y) -> Client ACK (ack=y+1).
- TCP Flow Control: Sliding window advertised by receiver (rwnd). Congestion control: cwnd, slow start, AIMD.
- UDP: Connectionless, unreliable, low latency header (8 bytes). Used in DNS, VoIP, streaming, DHCP.
- Routing Algorithms: Distance Vector (RIP, count-to-infinity split horizon) vs Link State (OSPF, Dijkstra).
- DNS & HTTP: DNS over UDP port 53. HTTP/1.1 keep-alive, HTTP/2 multiplexing, HTTP/3 QUIC over UDP.

## Unit 6: Software Engineering & System Design
- SOLID Principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.
- Design Patterns: Singleton, Factory Method, Observer (Pub/Sub event bus), Strategy, Adapter, Decorator.
- Microservices vs Monolith: CAP Theorem (Consistency, Availability, Partition Tolerance - pick 2).
- Caching Strategies: Cache-Aside, Write-Through, Write-Behind. Eviction: LRU, LFU, TTL expiration.
- Load Balancing: Round Robin, Least Connections, IP Hash. Reverse proxy with Nginx/HAProxy.

## Unit 7: Information Security & Cryptography
- Symmetric Encryption: Same secret key for encrypt/decrypt (AES-256, ChaCha20). Fast bulk data.
- Asymmetric Encryption: Public key encrypts, private key decrypts (RSA-2048, ECC Curve25519).
- Hashing: One-way cryptographic digest (SHA-256, SHA-3). Salted passwords with bcrypt/Argon2.
- Digital Signatures: Sender signs hash with private key; receiver verifies with sender's public key.
- TLS/SSL Handshake: Negotiates cipher suite, verifies X.509 certificate chain, establishes symmetric session key.

## Unit 8: Compiler Design & Theory of Computation
- Phases of Compiler: Lexical (Tokens, Lex/Flex) -> Syntax (Parse Tree, Yacc/Bison) -> Semantic -> IR -> Code Gen.
- Chomsky Hierarchy: Type 3 Regular (DFA/NFA) -> Type 2 Context-Free (PDA) -> Type 1 Context-Sensitive -> Type 0 Turing.
- Grammar Parsing: LL(1) top-down predictive; LR(0), SLR(1), LALR(1), LR(1) bottom-up shift-reduce parsing.
- P vs NP: P is solvable in polynomial time; NP is verifiable in polynomial time. NP-Complete is both in NP and NP-Hard.`
  },

  engineeringMath: {
    title: "MATH201: Engineering Mathematics & Formulas",
    subtitle: "Calculus, Linear Algebra, Differential Equations & Probability",
    content: `## Unit 1: Limits, Derivatives & Series Expansion
- Standard Limits: lim(x->0) sin(x)/x = 1, lim(x->0) (e^x - 1)/x = 1, lim(x->inf) (1 + 1/x)^x = e.
- L'Hopital Rule: If lim f(x)/g(x) yields 0/0 or inf/inf, then lim = lim f'(x)/g'(x).
- Standard Derivatives: d/dx[x^n] = n*x^(n-1), d/dx[e^x] = e^x, d/dx[ln x] = 1/x, d/dx[sin x] = cos x.
- Product Rule: (uv)' = u'v + uv'. Quotient Rule: (u/v)' = (u'v - uv') / v^2.
- Chain Rule: d/dx[f(g(x))] = f'(g(x)) * g'(x).
- Taylor Series: f(x) = sum_{n=0}^inf [f^(n)(a) / n!] * (x - a)^n. Maclaurin series has a = 0.

## Unit 2: Integral Calculus & Vector Theorems
- Integration by Parts: int(u * v' dx) = u*v - int(u' * v dx). ILATE priority for choosing u.
- Standard Integrals: int(1 / (x^2 + a^2)) dx = (1/a)*arctan(x/a). int(1 / sqrt(a^2 - x^2)) dx = arcsin(x/a).
- Polar Transformation: dx dy = r dr dtheta. Spherical: dx dy dz = rho^2 * sin(phi) d_rho d_phi d_theta.
- Green's Theorem: oint (P dx + Q dy) = iint (dQ/dx - dP/dy) dx dy over enclosed plane region.
- Divergence Theorem (Gauss): iint F . n dS = iiint (div F) dV over solid volume.
- Stokes' Theorem: oint F . dr = iint (curl F) . n dS over open surface bounded by curve C.

## Unit 3: Linear Algebra & Matrix Eigenvalues
- Matrix Determinant: 2x2: ad - bc. Inverse: A^-1 = (1 / det A) * adj(A). Exists iff det(A) != 0.
- Rank: Number of non-zero rows in row-echelon form. Rank-Nullity: Rank(A) + Nullity(A) = n.
- Linear System Ax = b: Unique solution if rank(A) = rank(A|b) = n; Infinite if < n; Inconsistent if rank(A) != rank(A|b).
- Characteristic Equation: det(A - lambda * I) = 0 yields eigenvalues lambda.
- Eigenvector: Solve (A - lambda * I) * v = 0 for each eigenvalue.
- Trace & Determinant: Tr(A) = sum of eigenvalues; Det(A) = product of eigenvalues.
- Cayley-Hamilton Theorem: Every square matrix satisfies its own characteristic equation: P(A) = 0.

## Unit 4: Ordinary & Partial Differential Equations
- 1st Order Linear: dy/dx + P(x)y = Q(x). Integrating Factor IF = e^(int P dx). Solution: y * IF = int(Q * IF dx) + C.
- Exact DE: M dx + N dy = 0 is exact iff dM/dy = dN/dx. Solution: int M dx (y const) + int (terms of N free of x) dy = C.
- 2nd Order Constant Coeff: a*y'' + b*y' + c*y = 0. Aux equation: a*m^2 + b*m + c = 0.
  - Distinct Real Roots: y = c1*e^(m1*x) + c2*e^(m2*x).
  - Repeated Root: y = (c1 + c2*x) * e^(m*x).
  - Complex Roots alpha +- i*beta: y = e^(alpha*x) * [c1*cos(beta*x) + c2*sin(beta*x)].
- Particular Integral PI: 1/f(D) [e^(ax)] = e^(ax)/f(a) if f(a) != 0.

## Unit 5: Probability Distributions & Statistics
- Conditional Probability: P(A|B) = P(A and B) / P(B). Bayes' Theorem: P(Ai|B) = [P(B|Ai)*P(Ai)] / sum[P(B|Aj)*P(Aj)].
- Expectation & Variance: E[X] = sum(x * P(x)). Var(X) = E[X^2] - (E[X])^2. Var(aX + b) = a^2 * Var(X).
- Binomial Distribution: P(X=k) = C(n,k) * p^k * (1-p)^(n-k). Mean = n*p, Variance = n*p*(1-p).
- Poisson Distribution: P(X=k) = (lambda^k * e^-lambda) / k!. Mean = lambda, Variance = lambda.
- Normal Distribution: Z = (X - mu) / sigma. 68.2% within 1 sigma, 95.4% within 2 sigma, 99.7% within 3 sigma.`
  },

  physicsChemistry: {
    title: "PHY-CHEM: Physics & Chemistry Quick Reference",
    subtitle: "Mechanics, Electromagnetism, Thermodynamics, Organic & Physical Chem",
    content: `## Unit 1: Mechanics & Newton's Laws
- Kinematics: v = u + at | s = ut + 0.5*a*t^2 | v^2 = u^2 + 2as. Projectile range: R = (u^2 * sin 2*theta) / g.
- Newton 2nd Law: F = dp/dt = m*a. Linear momentum p = m*v. Impulse J = delta_p = F_avg * delta_t.
- Work-Energy Theorem: Work done W = int F . ds = delta_K. Kinetic Energy K = 0.5*m*v^2.
- Gravitation: Universal Law F = G*(m1*m2)/r^2. Orbital velocity v_o = sqrt(GM/R). Escape vel v_e = sqrt(2GM/R).
- Simple Harmonic Motion: a = -omega^2 * x. Period of pendulum T = 2*pi*sqrt(L/g). Spring T = 2*pi*sqrt(m/k).

## Unit 2: Electromagnetism & DC/AC Circuits
- Coulomb's Law: F = (1 / 4*pi*eps0) * (q1*q2 / r^2). Electric field E = F/q = -dV/dr.
- Gauss's Law: Closed surface flux Phi = oint E . dA = Q_enclosed / eps0.
- Capacitance: C = eps0 * A / d. Stored energy U = 0.5*C*V^2 = 0.5*Q*V. In parallel: C_eq = sum(C_i).
- Ohm's Law: V = I*R. Power dissipation P = V*I = I^2 * R = V^2 / R.
- Magnetic Force: F = q * (v x B) on charge; F = I * (L x B) on straight wire.
- Faraday's Law: Induced EMF = -N * (dPhi_B / dt). Lenz's law gives opposing polarity direction.

## Unit 3: Thermodynamics & Heat Engines
- First Law: delta_U = Q - W (where W = int P dV is work done by system).
- Ideal Gas Law: P*V = n*R*T (R = 8.314 J/mol.K). Work in isothermal expansion: W = n*R*T * ln(V2/V1).
- Adiabatic Process: P*V^gamma = constant (gamma = Cp / Cv = 1 + 2/f, where f = degrees of freedom).
- Second Law: Total entropy of isolated system never decreases: delta_S >= 0. Clausius: dS = dQ_rev / T.
- Carnot Heat Engine: Maximum theoretical efficiency eta = 1 - (T_cold / T_hot).

## Unit 4: Physical Chemistry & Reaction Kinetics
- Rate Law: Rate = k * [A]^m * [B]^n. Overall reaction order = m + n.
- Integrated Rate Laws: Zero order: [A] = [A]0 - k*t. First order: ln[A] = ln[A]0 - k*t (t_1/2 = 0.693 / k).
- Arrhenius Equation: k = A * e^(-Ea / (R*T)). Plot ln(k) vs 1/T yields slope = -Ea / R.
- Chemical Equilibrium: delta_G_standard = -R*T * ln(K_eq). Le Chatelier shifts equilibrium to relieve stress.
- Acid-Base Buffer: Henderson-Hasselbalch equation: pH = pKa + log([Conjugate Base] / [Weak Acid]).`
  }
};

/**
 * Generate multi-page A4 PDF from structured text/syllabus.
 * Supports splitByTopic (each Unit/Topic becomes its own A4 page, ideal for N-Up card grids)
 */
export async function generatePdfFromSyllabus({
  title = "Cheat Sheet",
  subtitle = "Quick Revision Notes",
  content = "",
  fontSizePt = 6,
  columns = 2,
  splitByTopic = true
}) {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;
  const MARGIN = 12;

  const usableWidth = A4_WIDTH - 2 * MARGIN;
  const usableHeight = A4_HEIGHT - 2 * MARGIN;

  // Parse lines into sections
  const lines = content.split('\n');
  const sections = [];
  let currentSection = { header: 'General Overview', items: [] };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('#') || trimmed.startsWith('Unit ') || trimmed.startsWith('Chapter ')) {
      if (currentSection.items.length > 0) {
        sections.push(currentSection);
      }
      currentSection = {
        header: trimmed.replace(/^#+\s*/, ''),
        items: []
      };
    } else {
      currentSection.items.push(trimmed.replace(/^[-*]\s*/, ''));
    }
  }
  if (currentSection.items.length > 0) {
    sections.push(currentSection);
  }

  const colGap = 8;
  const colWidth = (usableWidth - (columns - 1) * colGap) / columns;
  const headerHeight = 44;

  let currentPage = null;
  let currentColumn = 0;
  let cursorY = 0;
  let pageIndex = 0;

  function startNewPage(customTitle = null) {
    pageIndex++;
    currentPage = doc.addPage([A4_WIDTH, A4_HEIGHT]);

    // Top Header Banner
    currentPage.drawRectangle({
      x: MARGIN,
      y: A4_HEIGHT - MARGIN - headerHeight,
      width: usableWidth,
      height: headerHeight,
      color: rgb(0.95, 0.94, 1.0),
      borderColor: rgb(0.5, 0.35, 0.85),
      borderWidth: 1.5
    });

    currentPage.drawText(customTitle || title, {
      x: MARGIN + 12,
      y: A4_HEIGHT - MARGIN - 20,
      size: 13,
      font: fontBold,
      color: rgb(0.18, 0.1, 0.45)
    });

    currentPage.drawText(`${subtitle}  •  Card #${pageIndex}`, {
      x: MARGIN + 12,
      y: A4_HEIGHT - MARGIN - 36,
      size: 8,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.52)
    });

    currentColumn = 0;
    cursorY = A4_HEIGHT - MARGIN - headerHeight - 16;
  }

  function advanceColumn() {
    currentColumn++;
    if (currentColumn >= columns) {
      startNewPage();
    } else {
      cursorY = A4_HEIGHT - MARGIN - headerHeight - 16;
    }
  }

  const bodyLineHeight = fontSizePt * 1.38;
  const sectionHeaderSize = fontSizePt + 2.5;
  const avgCharWidth = fontSizePt * 0.48;
  const maxCharsPerLine = Math.floor((colWidth - 10) / avgCharWidth);

  if (splitByTopic && sections.length > 1) {
    // Each section gets its own dedicated card/page with auto-fitted typography and balanced columns
    sections.forEach((sec) => {
      startNewPage(`${sec.header}`);

      const effectiveCols = Math.min(columns, Math.max(1, sec.items.length));
      const effColWidth = (usableWidth - (effectiveCols - 1) * colGap) / effectiveCols;

      // Section intro banner
      const colX = MARGIN;
      currentPage.drawRectangle({
        x: colX,
        y: cursorY - sectionHeaderSize - 4,
        width: usableWidth,
        height: sectionHeaderSize + 8,
        color: rgb(0.92, 0.93, 0.98),
        borderColor: rgb(0.65, 0.6, 0.85),
        borderWidth: 0.75
      });

      currentPage.drawText(`KEY TOPICS & EXAM RECALL POINTS`, {
        x: colX + 8,
        y: cursorY - sectionHeaderSize + 2,
        size: sectionHeaderSize - 1,
        font: fontBold,
        color: rgb(0.2, 0.2, 0.4)
      });

      cursorY -= (sectionHeaderSize + 16);
      const colStartY = cursorY;
      const availableColHeight = colStartY - (MARGIN + 38);

      // Helper to wrap items at a candidate font size
      const wrapForSize = (pt) => {
        const lineH = pt * 1.38;
        const charW = pt * 0.49;
        const maxCh = Math.max(16, Math.floor((effColWidth - 12) / charW));
        const items = sec.items.map((item) => {
          const words = item.split(' ');
          let currentLine = '';
          const wrappedLines = [];

          for (const w of words) {
            if ((currentLine + ' ' + w).length > maxCh) {
              if (currentLine) wrappedLines.push(currentLine);
              currentLine = w;
            } else {
              currentLine = currentLine ? currentLine + ' ' + w : w;
            }
          }
          if (currentLine) wrappedLines.push(currentLine);

          return {
            lines: wrappedLines,
            height: wrappedLines.length * lineH + pt * 0.65
          };
        });
        return { items, lineH };
      };

      // Pick the largest comfortable font size up to 2.1x base fontSizePt that cleanly fits across effectiveCols
      const maxCandidatePt = Math.min(14.5, fontSizePt * 2.15);
      let chosenPt = fontSizePt;
      let chosenLayout = wrapForSize(fontSizePt);

      for (let testPt = maxCandidatePt; testPt >= fontSizePt; testPt -= 0.75) {
        const layout = wrapForSize(testPt);
        const totalH = layout.items.reduce((s, it) => s + it.height, 0);
        // Simulate greedy column balance height
        const targetH = totalH / effectiveCols;
        let colIdx = 0;
        let colUsed = 0;
        let maxUsed = 0;
        for (const it of layout.items) {
          if (colIdx < effectiveCols - 1 && colUsed > 0 && (colUsed >= targetH || colUsed + it.height > availableColHeight)) {
            maxUsed = Math.max(maxUsed, colUsed);
            colIdx++;
            colUsed = 0;
          }
          colUsed += it.height;
        }
        maxUsed = Math.max(maxUsed, colUsed);

        if (maxUsed <= availableColHeight * 0.96) {
          chosenPt = testPt;
          chosenLayout = layout;
          break;
        }
      }

      const wrappedItems = chosenLayout.items;
      const effLineHeight = chosenLayout.lineH;
      const totalHeight = wrappedItems.reduce((sum, it) => sum + it.height, 0);
      const targetColHeight = totalHeight / effectiveCols;
      let usedInCol = 0;

      // Lay out items evenly across columns
      wrappedItems.forEach((it) => {
        const overflowsBottom = cursorY - it.height < MARGIN + 38;
        const shouldBalanceNextCol =
          effectiveCols > 1 &&
          currentColumn < effectiveCols - 1 &&
          usedInCol > 0 &&
          usedInCol >= targetColHeight;

        if (overflowsBottom || shouldBalanceNextCol) {
          if (currentColumn < effectiveCols - 1) {
            currentColumn++;
            cursorY = colStartY;
            usedInCol = 0;
          }
        }

        const activeColX = MARGIN + currentColumn * (effColWidth + colGap);

        // Bullet point
        currentPage.drawCircle({
          x: activeColX + 5,
          y: cursorY - chosenPt * 0.55,
          size: Math.max(1.6, chosenPt * 0.18),
          color: rgb(0.5, 0.35, 0.85)
        });

        it.lines.forEach((wLine) => {
          currentPage.drawText(wLine, {
            x: activeColX + 12,
            y: cursorY - chosenPt,
            size: chosenPt,
            font: fontRegular,
            color: rgb(0.15, 0.15, 0.2)
          });
          cursorY -= effLineHeight;
        });

        cursorY -= chosenPt * 0.5;
        usedInCol += it.height;
      });

      // Bottom quick-exam tips box
      currentPage.drawRectangle({
        x: MARGIN,
        y: MARGIN + 4,
        width: usableWidth,
        height: 28,
        color: rgb(0.97, 0.98, 1.0),
        borderColor: rgb(0.8, 0.82, 0.9),
        borderWidth: 0.75
      });

      currentPage.drawText(`EXAM TIP: Memorize formulas and solve at least 2 previous year questions for this unit.`, {
        x: MARGIN + 8,
        y: MARGIN + 14,
        size: 7.5,
        font: fontBold,
        color: rgb(0.3, 0.3, 0.45)
      });
    });

  } else {
    // Continuous flow
    startNewPage();

    for (const section of sections) {
      if (cursorY - (sectionHeaderSize + 18) < MARGIN) {
        advanceColumn();
      }

      const colX = MARGIN + currentColumn * (colWidth + colGap);

      currentPage.drawRectangle({
        x: colX,
        y: cursorY - sectionHeaderSize - 2,
        width: colWidth,
        height: sectionHeaderSize + 6,
        color: rgb(0.9, 0.92, 0.98),
        borderColor: rgb(0.7, 0.75, 0.9),
        borderWidth: 0.5
      });

      const headerTitle = section.header.length > maxCharsPerLine ? section.header.slice(0, maxCharsPerLine - 2) + '..' : section.header;
      currentPage.drawText(headerTitle, {
        x: colX + 4,
        y: cursorY - sectionHeaderSize + 2,
        size: sectionHeaderSize,
        font: fontBold,
        color: rgb(0.1, 0.15, 0.4)
      });

      cursorY -= (sectionHeaderSize + 10);

      for (const item of section.items) {
        const words = item.split(' ');
        let currentLine = '';
        const wrappedLines = [];

        for (const w of words) {
          if ((currentLine + ' ' + w).length > maxCharsPerLine) {
            if (currentLine) wrappedLines.push(currentLine);
            currentLine = w;
          } else {
            currentLine = currentLine ? currentLine + ' ' + w : w;
          }
        }
        if (currentLine) wrappedLines.push(currentLine);

        const itemTotalHeight = wrappedLines.length * bodyLineHeight + 4;
        if (cursorY - itemTotalHeight < MARGIN) {
          advanceColumn();
        }

        const activeColX = MARGIN + currentColumn * (colWidth + colGap);

        currentPage.drawCircle({
          x: activeColX + 4,
          y: cursorY - 4,
          size: 1.5,
          color: rgb(0.5, 0.35, 0.85)
        });

        wrappedLines.forEach((wLine) => {
          currentPage.drawText(wLine, {
            x: activeColX + 9,
            y: cursorY - fontSizePt,
            size: fontSizePt,
            font: fontRegular,
            color: rgb(0.18, 0.18, 0.22)
          });
          cursorY -= bodyLineHeight;
        });

        cursorY -= 2;
      }

      cursorY -= 6;
    }
  }

  return await doc.save();
}
