import { GoogleGenAI } from '@google/genai';

/**
 * Built-in intelligent topics database for instant keyless generation
 */
export const POPULAR_AI_PROMPTS = [
  "Operating Systems: Deadlock, Paging, CPU Scheduling",
  "DBMS: Normalization, ACID, SQL Joins & B+ Trees",
  "Computer Networks: OSI Layers, TCP/IP & Routing",
  "Data Structures: Big-O, Trees, Graphs & Hash Tables",
  "Engineering Mathematics: Calculus, Matrices & Diff Equations",
  "Physics: Kinematics, Thermodynamics & Electromagnetism",
  "Chemistry: Reaction Mechanisms, Kinetics & Periodic Table",
  "Indian Polity: Fundamental Rights, Articles & Amendments",
  "Python Programming: OOPs, Decorators, Generators & Built-ins",
  "Web Development: React Lifecycle, State, DOM & CSS Grid",
];

/**
 * Subject-specific knowledge bases for instant realistic notes without API key
 */
const KNOWLEDGE_BASE = {
  os: [
    {
      title: "Process Management & CPU Scheduling",
      points: [
        "Process States: New -> Ready -> Running -> Waiting -> Terminated. PCB contains PID, PC, registers, state.",
        "Preemptive vs Non-Preemptive: Preemptive allows interruption (SRTF, Round Robin); Non-preemptive runs till completion (FCFS, SJF).",
        "Scheduling Criteria: Maximize CPU Utilization & Throughput; Minimize Turnaround, Waiting (TAT - Burst), Response Time.",
        "Round Robin: Time quantum (q) trade-off: Large q -> FCFS; Small q -> high context switch overhead.",
        "Multilevel Feedback Queue: Dynamic priority adjustment based on process behavior (I/O bound gets high priority)."
      ]
    },
    {
      title: "Deadlocks & Resource Allocation",
      points: [
        "4 Coffman Conditions (All must hold): Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
        "Prevention: Invalidate at least one Coffman condition (e.g., total resource ordering prevents circular wait).",
        "Avoidance (Banker's Algorithm): Check if state is SAFE. Safe sequence exists if Need <= Available (Need = Max - Allocation).",
        "Resource Allocation Graph (RAG): Cycle is NECESSARY condition for deadlock; SUFFICIENT only if single resource instance per type.",
        "Detection & Recovery: Wait-for graph for single units; Recovery via process termination or resource preemption with rollback."
      ]
    },
    {
      title: "Memory Management & Paging",
      points: [
        "Logical vs Physical Address: MMU translates logical (CPU generated) to physical (RAM) via base/relocation register.",
        "Paging: Logical memory divided into fixed Pages; Physical memory into Frames. Eliminates external fragmentation; has internal fragmentation.",
        "Page Table & TLB: TLB (Translation Lookaside Buffer) is fast associative cache. EAT = Hit_ratio*(TLB+RAM) + (1-Hit)*(TLB+2*RAM).",
        "Inverted Page Table: One entry per physical frame instead of logical page; reduces memory footprint for 64-bit architectures.",
        "Segmentation: Variable-size segments (code, stack, heap) matching programmer's view. Subject to external fragmentation."
      ]
    },
    {
      title: "Virtual Memory & Page Replacement",
      points: [
        "Demand Paging: Bring page into RAM only on reference. Page Fault triggers OS trap, disk I/O, frame update, restart instruction.",
        "FIFO Anomaly (Belady's Anomaly): More frames can paradoxically cause MORE page faults under FIFO.",
        "Optimal Replacement (MIN): Replace page not used for longest future time (theoretical benchmark, unachievable in practice).",
        "LRU (Least Recently Used): Stack algorithm; immune to Belady's anomaly. Implemented via counter or hardware reference bits (Second Chance).",
        "Thrashing: System spends more time paging than executing. Cause: Sum of working set sizes > Total physical frames. Fix: Working Set Model."
      ]
    },
    {
      title: "Synchronization & Concurrency",
      points: [
        "Critical Section Problem: Must satisfy Mutual Exclusion, Progress, and Bounded Waiting.",
        "Peterson's Solution: 2-process software lock using flag[2] array and turn variable. Works with atomic memory access.",
        "Hardware Atomic Instructions: Test-And-Set (TAS) and Compare-And-Swap (CAS) prevent race conditions without disabling interrupts.",
        "Semaphores: Integer variable with atomic wait() (P) and signal() (V). Counting (resource tracking) vs Binary (mutex 0/1).",
        "Classical Problems: Producer-Consumer (bounded buffer), Readers-Writers (starvation risk), Dining Philosophers (deadlock on dual chopstick hold)."
      ]
    },
    {
      title: "File Systems & Storage Hierarchy",
      points: [
        "File Allocation Methods: Contiguous (fast, external frag), Linked (no external frag, slow random access), Indexed (i-node, fast direct access).",
        "UNIX Inode Structure: 12 Direct blocks, 1 Single Indirect, 1 Double Indirect, 1 Triple Indirect block pointers.",
        "Disk Scheduling: FCFS (simple, poor seek time), SSTF (starvation risk), SCAN/Elevator (bidirectional sweep), C-SCAN (unidirectional return).",
        "RAID Levels: RAID 0 (Striping, no redundancy), RAID 1 (Mirroring, 50% capacity), RAID 5 (Block-level striping with distributed parity).",
        "Journaling: Writes file system changes to log before committing to disk; ensures fast crash recovery without full fsck."
      ]
    },
    {
      title: "Virtualization & Containers",
      points: [
        "Hypervisor Type 1 (Bare Metal): Runs directly on host hardware (ESXi, Xen, KVM). High performance and enterprise grade.",
        "Hypervisor Type 2 (Hosted): Runs inside host OS (VirtualBox, VMware Workstation). Slower due to OS translation layer.",
        "Containers (Docker): OS-level virtualization sharing host kernel via Linux namespaces (isolation) and cgroups (resource limits).",
        "Virtual Memory in VMs: Two-level paging: Guest Virtual -> Guest Physical -> Host Physical via Extended Page Tables (EPT/SLAT).",
        "Live Migration: Moving running VM between physical hosts with near-zero downtime by iterative pre-copy of dirty memory pages."
      ]
    },
    {
      title: "System Calls, I/O & Interrupts",
      points: [
        "User Mode vs Kernel Mode: Dual-mode CPU operation enforced by mode bit (0 = kernel, 1 = user). Privileged instructions run only in mode 0.",
        "System Call Flow: Application calls API -> Software Interrupt / Trap (sysenter/syscall) -> Vector Table -> Kernel Handler -> Context Switch.",
        "I/O Methods: Programmed I/O (CPU polling), Interrupt-Driven I/O (device signals ready), DMA (Direct Memory Access bypasses CPU for bulk transfer).",
        "Block vs Character Devices: Block devices transfer fixed blocks with random access (SSD, HDD); Character transfers raw stream (keyboard, mouse).",
        "Buffer Cache & Spooling: Buffer mitigates speed mismatch between producer/consumer; Spooling queues print/batch jobs on disk."
      ]
    }
  ],
  dbms: [
    {
      title: "Relational Model & Relational Algebra",
      points: [
        "Relational Terms: Relation = Table, Tuple = Row, Attribute = Column, Cardinality = Number of rows, Degree = Number of columns.",
        "Integrity Constraints: Domain (valid types), Entity (Primary Key != NULL), Referential (Foreign Key matches PK or is NULL).",
        "Fundamental Operators: Selection (sigma), Projection (pi), Cartesian Product (X), Union (cup), Set Difference (-), Rename (rho).",
        "Derived Operators: Natural Join (bowtie), Theta Join, Division (divides-by for 'for-all' queries), Intersection.",
        "Key Types: Super Key (unique identifier), Candidate Key (minimal super key), Primary Key (chosen CK), Alternate Key (remaining CKs)."
      ]
    },
    {
      title: "Normalization & Functional Dependencies",
      points: [
        "Functional Dependency (FD): X -> Y means X uniquely determines Y. Armstrong Axioms: Reflexivity, Augmentation, Transitivity.",
        "1NF: Atomic values only (no multivalued or composite attributes, no repeating groups).",
        "2NF: In 1NF and NO Partial Dependency (no non-prime attribute dependent on subset of candidate key).",
        "3NF: In 2NF and NO Transitive Dependency (For X -> Y: either X is Super Key OR Y is Prime Attribute).",
        "BCNF (Boyce-Codd): Stricter 3NF; for every non-trivial FD X -> Y, X MUST be a Super Key. Guarantees redundancy elimination."
      ]
    },
    {
      title: "SQL Mastery & Advanced Queries",
      points: [
        "DDL vs DML vs DCL: DDL (CREATE, ALTER, DROP, TRUNCATE), DML (SELECT, INSERT, UPDATE, DELETE), DCL (GRANT, REVOKE).",
        "Joins: INNER (matching rows), LEFT/RIGHT (preserve unmatched outer), FULL (all rows), CROSS (Cartesian), SELF (table with itself).",
        "GROUP BY & HAVING: WHERE filters rows before aggregation; HAVING filters groups after aggregation.",
        "Subqueries: Correlated (evaluates once per outer row, slower) vs Non-Correlated (evaluates once independently).",
        "Window Functions: ROW_NUMBER(), RANK() (gaps on ties), DENSE_RANK() (no gaps), OVER(PARTITION BY dept ORDER BY salary DESC)."
      ]
    },
    {
      title: "ACID Properties & Transactions",
      points: [
        "Atomicity: All operations succeed or all roll back (managed by Transaction Log / WAL).",
        "Consistency: Database transitions only between valid states satisfying all constraints.",
        "Isolation: Concurrent transactions execute without interfering with each other (managed by Concurrency Control).",
        "Durability: Committed data is permanently recorded even through power loss (flushed log buffers to disk).",
        "Transaction States: Active -> Partially Committed -> Committed; or Active -> Failed -> Aborted."
      ]
    },
    {
      title: "Concurrency Control & 2PL",
      points: [
        "Concurrency Anomalies: Dirty Read (uncommitted read), Non-repeatable Read (modified data), Phantom Read (inserted rows).",
        "Serializability: Conflict Serializability checked via Precedence Graph (Serialization Graph). Cycle = Non-serializable.",
        "Two-Phase Locking (2PL): Growing Phase (acquire locks, release none) and Shrinking Phase (release locks, acquire none).",
        "Strict 2PL & Rigorous 2PL: Strict holds Exclusive locks until commit; Rigorous holds ALL locks until commit (prevents cascading rollbacks).",
        "Timestamp Ordering Protocol: Uses Read-TS(X) and Write-TS(X). Guarantees conflict serializability without deadlock."
      ]
    },
    {
      title: "Indexing, B-Trees & B+ Trees",
      points: [
        "Index Types: Primary Index (ordered file on key), Clustering Index (ordered on non-key), Secondary Index (unordered file).",
        "Dense vs Sparse: Dense has entry for every record; Sparse has entry only for block anchors (requires ordered data).",
        "B-Tree: Self-balancing M-way search tree. Keys and record pointers stored in BOTH internal nodes and leaf nodes.",
        "B+ Tree: Data pointers stored ONLY in leaf nodes; leaves are linked in doubly-linked list for ultra-fast sequential range scans.",
        "Hash Indexing: O(1) equality lookups using hash buckets; unsuitable for range queries (<, >, BETWEEN)."
      ]
    },
    {
      title: "Crash Recovery & Logging",
      points: [
        "Write-Ahead Logging (WAL): Log record MUST be written to non-volatile disk before dirty data page is flushed to disk.",
        "Checkpointing: Periodically flushes dirty pages and active tx list to disk to bound crash recovery time.",
        "ARIES Recovery Algorithm: 1. Analysis (identify dirty pages & active tx); 2. Redo (repeats history to crash point); 3. Undo (reverses losers).",
        "Steal vs No-Steal: Steal allows frame buffer to write uncommitted pages to disk (requires Undo); No-Steal forbids (requires larger RAM).",
        "Force vs No-Force: Force writes all modified pages at commit (high I/O); No-Force writes only WAL log (requires Redo)."
      ]
    },
    {
      title: "NoSQL & Distributed Systems",
      points: [
        "CAP Theorem: In distributed partition (P), system can guarantee either Consistency (C) or Availability (A), never both simultaneously.",
        "BASE Architecture: Basically Available, Soft-state, Eventual consistency (contrasted with ACID).",
        "Document Stores (MongoDB): JSON/BSON hierarchical documents with flexible schemas and embedded arrays.",
        "Key-Value & Columnar: Redis (in-memory fast caching, pub/sub); Cassandra/HBase (wide-column, scalable for time-series and write-heavy loads).",
        "Sharding vs Replication: Sharding partitions data horizontally across nodes; Replication copies data for fault tolerance and read scaling."
      ]
    }
  ],
  networks: [
    {
      title: "OSI 7 Layers vs TCP/IP Stack",
      points: [
        "Layer Mnemonic: 'Please Do Not Throw Sausage Pizza Away' -> Physical, Data Link, Network, Transport, Session, Presentation, Application.",
        "Data Link (Frames, MAC): Hop-to-hop delivery, framing, error control (CRC), flow control (CSMA/CD).",
        "Network (Packets, IP): Host-to-host delivery, logical addressing, routing algorithms.",
        "Transport (Segments, Ports): End-to-end process-to-process delivery, reliable transmission (TCP), congestion control.",
        "PDU Mapping: Bits (L1) -> Frame (L2) -> Packet/Datagram (L3) -> Segment (L4) -> Message/Data (L5-7)."
      ]
    },
    {
      title: "IPv4, IPv6 & Subnetting",
      points: [
        "IPv4 Structure: 32-bit address, 4 octets. Classes: A (0-127), B (128-191), C (192-223), D (224-239 Multicast), E (Experimental).",
        "Private IP Ranges (RFC 1918): 10.0.0.0/8 (Class A), 172.16.0.0/12 (Class B), 192.168.0.0/16 (Class C).",
        "CIDR Subnetting: /24 has 256 IPs (254 usable); Subnet Mask 255.255.255.0. Formula: Usable Hosts = 2^(32 - prefix) - 2.",
        "IPv6: 128-bit hexadecimal address (8 groups of 4 hex digits). Solves IPv4 exhaustion, eliminates broadcast (uses multicast/anycast).",
        "NAT (Network Address Translation): Translates private internal IP to public IP; PAT/Overload uses distinct port numbers."
      ]
    },
    {
      title: "TCP vs UDP & Transport Protocols",
      points: [
        "TCP Characteristics: Connection-oriented, reliable, byte-stream, in-order delivery, flow control (sliding window), congestion control.",
        "TCP 3-Way Handshake: SYN (seq=x) -> SYN-ACK (seq=y, ack=x+1) -> ACK (ack=y+1). Teardown uses 4-way FIN/ACK.",
        "UDP Characteristics: Connectionless, lightweight, unreliable, no handshake, 8-byte minimal header. Ideal for DNS, VoIP, streaming, gaming.",
        "Flow Control: Receiver advertises Receive Window (rwnd) in header; prevents sender from overflowing receiver buffer.",
        "TCP Congestion Control: Slow Start (exponential cwnd doubling) -> Congestion Avoidance (additive increase) -> Fast Retransmit & Recovery."
      ]
    },
    {
      title: "Routing Protocols & Algorithms",
      points: [
        "Link State (Dijkstra): OSPF, IS-IS. Each router floods complete network topology; computes shortest path locally. Fast convergence, no loops.",
        "Distance Vector (Bellman-Ford): RIP. Routers share distance vectors only with immediate neighbors. Prone to Count-to-Infinity problem.",
        "BGP (Border Gateway Protocol): Path Vector protocol connecting Autonomous Systems (AS) across the global Internet.",
        "Count-to-Infinity Fixes: Split Horizon (never advertise route back on incoming interface) and Poison Reverse (advertise cost infinity).",
        "ICMP: Network layer error reporting protocol. Used by ping (Echo Request/Reply) and traceroute (TTL expired messages)."
      ]
    },
    {
      title: "Application Layer Protocols",
      points: [
        "DNS: Resolves domain name to IP (Port 53, UDP for queries, TCP for zone transfer). Hierarchy: Root (.) -> TLD (.com) -> Authoritative.",
        "HTTP/1.1 vs HTTP/2 vs HTTP/3: HTTP/1.1 (persistent conn, head-of-line blocking); HTTP/2 (binary framing, multiplexing); HTTP/3 (QUIC over UDP).",
        "HTTPS: HTTP over TLS/SSL (Port 443). Uses asymmetric encryption for handshake/key exchange, symmetric AES for bulk session data.",
        "DHCP (DORA): Discover (broadcast) -> Offer (unicast) -> Request (broadcast) -> Ack (unicast). Automatically leases IP/mask/gateway.",
        "Email Protocols: SMTP (Port 25/587, sending mail), POP3 (Port 110, downloads & deletes), IMAP (Port 143, two-way sync across devices)."
      ]
    },
    {
      title: "Data Link Layer & LAN Protocols",
      points: [
        "MAC Address: 48-bit hardware address (6 hex pairs). First 24 bits = OUI (vendor), last 24 bits = NIC identifier.",
        "ARP (Address Resolution Protocol): Resolves IP to MAC. Sends broadcast ARP Request; receives unicast ARP Reply.",
        "CSMA/CD (Ethernet): Carrier Sense Multiple Access with Collision Detection. Uses Binary Exponential Backoff on collision.",
        "VLAN & 802.1Q: Virtual LANs isolate broadcast domains at Layer 2. 802.1Q trunking inserts 4-byte tag with 12-bit VLAN ID (up to 4094).",
        "Spanning Tree Protocol (STP / 802.1D): Prevents Layer 2 broadcast storms by blocking redundant loop paths."
      ]
    },
    {
      title: "Network Security & Firewalls",
      points: [
        "Firewall Types: Packet Filtering (L3/L4 headers), Stateful Inspection (tracks TCP state table), Next-Gen / WAF (L7 deep packet inspection).",
        "Symmetric vs Asymmetric Encryption: Symmetric (AES, fast, shared secret); Asymmetric (RSA/ECC, public/private key pair).",
        "Digital Signatures: Hash message with SHA-256, encrypt hash with sender's PRIVATE key. Receiver decrypts with sender's PUBLIC key (authenticity + integrity).",
        "VPN Protocols: IPsec (Network layer tunnel with AH and ESP); OpenVPN / WireGuard (modern fast UDP tunneling with ChaCha20).",
        "Common Attacks: MITM (ARP spoofing), SYN Flood (DDoS against TCP queue), DNS Cache Poisoning, SQLi & XSS (application layer)."
      ]
    },
    {
      title: "Wireless & Modern Networking",
      points: [
        "Wi-Fi (802.11): Uses CSMA/CA (Collision Avoidance) with RTS/CTS handshake due to Hidden Terminal Problem.",
        "Wi-Fi Generations: Wi-Fi 4 (802.11n), Wi-Fi 5 (802.11ac, 5GHz), Wi-Fi 6/6E (802.11ax, OFDMA, MU-MIMO), Wi-Fi 7 (802.11be, 320MHz).",
        "SDN (Software-Defined Networking): Decouples Control Plane (OpenFlow controller) from Data Plane (packet forwarding switches).",
        "CDN (Content Delivery Network): Distributed edge proxy servers caching static assets geographically close to end users.",
        "QoS (Quality of Service): Prioritizes latency-sensitive traffic (VoIP, video) over bulk downloads using DiffServ DSCP bits."
      ]
    }
  ],
  math: [
    {
      title: "Linear Algebra & Matrices",
      points: [
        "Determinant Properties: det(AB) = det(A)det(B); det(A^T) = det(A); det(kA) = k^n * det(A) for n x n matrix.",
        "Eigenvalues & Eigenvectors: Characteristic equation: det(A - lambda*I) = 0. Trace(A) = sum of lambdas; Det(A) = product of lambdas.",
        "Rank of Matrix: Number of non-zero rows in row-echelon form. Rank(A) + Nullity(A) = Number of columns.",
        "System of Equations AX = B: Consistent if Rank(A) = Rank([A|B]). Unique solution if Rank = n; Infinite if Rank < n; Inconsistent if Rank(A) < Rank([A|B]).",
        "Orthogonal Matrix: A^T * A = I, meaning A^(-1) = A^T. Determinant is always +1 or -1."
      ]
    },
    {
      title: "Calculus & Derivatives",
      points: [
        "Fundamental Rules: Product (uv)' = u'v + uv'; Quotient (u/v)' = (u'v - uv')/v^2; Chain rule: d/dx f(g(x)) = f'(g(x)) * g'(x).",
        "L'Hopital's Rule: For 0/0 or inf/inf indeterminate forms: lim f(x)/g(x) = lim f'(x)/g'(x).",
        "Mean Value Theorem (MVT): If f(x) is continuous on [a,b] and differentiable on (a,b), then exists c such that f'(c) = [f(b)-f(a)]/(b-a).",
        "Taylor & Maclaurin Series: f(x) = f(0) + f'(0)x + f''(0)x^2/2! + ... + f^(n)(0)x^n/n!.",
        "Maxima & Minima: Critical points at f'(x) = 0. If f''(x) > 0 -> Local Min; if f''(x) < 0 -> Local Max; if f''(x) = 0 -> Test higher derivatives."
      ]
    },
    {
      title: "Integral Calculus & Definite Integrals",
      points: [
        "Integration by Parts: int(u * dv) = u*v - int(v * du). Choose u via ILATE (Inverse, Log, Algebraic, Trig, Exponential).",
        "Definite Integral Properties: int_a^b f(x)dx = int_a^b f(a+b-x)dx. If f(x) is odd: int_{-a}^a f(x)dx = 0; if even: 2*int_0^a f(x)dx.",
        "Leibniz Integral Rule: d/dx [int_{a(x)}^{b(x)} f(x,t)dt] = f(x,b(x))*b'(x) - f(x,a(x))*a'(x) + int (df/dx)dt.",
        "Gamma Function: Gamma(n) = (n-1)! for integers. Gamma(1/2) = sqrt(pi). Recurrence: Gamma(n+1) = n * Gamma(n).",
        "Double Integrals: Area = iint dx dy. Change to polar: dx dy = r dr dtheta."
      ]
    },
    {
      title: "Differential Equations & Transforms",
      points: [
        "First-Order Linear: dy/dx + P(x)y = Q(x). Integrating Factor IF = e^(int P dx). Solution: y * IF = int (Q * IF) dx + C.",
        "Exact Equations: M dx + N dy = 0 is exact if dM/dy = dN/dx. Solution: int M dx (treating y const) + int (terms of N free from x) dy = C.",
        "Second-Order Constant Coeffs: ay'' + by' + cy = 0. Auxiliary equation: am^2 + bm + c = 0. Real distinct, repeated, or complex roots.",
        "Laplace Transforms: L{1} = 1/s; L{t^n} = n!/s^(n+1); L{e^(at)} = 1/(s-a); L{sin(at)} = a/(s^2 + a^2); L{cos(at)} = s/(s^2 + a^2).",
        "First Shifting Theorem: If L{f(t)} = F(s), then L{e^(at) * f(t)} = F(s - a)."
      ]
    }
  ]
};

/**
 * System prompt designed specifically for microscopic cheat sheet packing
 */
function createPrompt(topic, unitsCount = 4, targetExam = "College / Semester Exam") {
  return `You are an elite exam preparation specialist and micro cheat-sheet creator.
Your goal is to generate ultra-dense, high-yield, exam-winning micro revision notes on the topic: "${topic}".
Target Level: ${targetExam}.

INSTRUCTIONS:
1. Divide the entire topic into EXACTLY ${unitsCount} structured Units/Cards.
2. For each unit, start with a markdown header: "## Unit X: Title (Clear & Specific)"
3. Under each unit, provide 4 to 6 concise bullet points starting with "- ".
4. Each bullet point should be dense with key definitions, standard formulas, mnemonics, or crucial exam traps.
5. Keep sentences brief, punchy, and highly information-dense (no conversational filler, no intro, no conclusion).

EXAMPLE FORMAT:
## Unit 1: Key Topic Name
- Definition: Concise core explanation and principle.
- Formula: Exact mathematical equation and variable definitions.
- Property: Critical rule or condition tested in exams.
- Mnemonic / Trick: Fast way to recall in exam hall.

Generate EXACTLY ${unitsCount} units now:`;
}

/**
 * Query available models from user's Google Gemini API key
 */
export async function fetchAvailableModels(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey.trim()}`);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = errData?.error?.message || `HTTP ${res.status}`;
      return { models: [], error: msg };
    }
    const data = await res.json();
    const list = (data.models || [])
      .filter(m => {
        const methods = m.supportedGenerationMethods || m.supportedActions || [];
        return methods.includes('generateContent');
      })
      .map(m => m.name.replace(/^models\//, ''));
    return { models: list, error: null };
  } catch (err) {
    return { models: [], error: err.message };
  }
}

/**
 * Generates notes using Google Gemini API with dynamic model discovery
 */
export async function generateNotesWithGemini({
  topic,
  apiKey,
  unitsCount = 4,
  model = "gemini-2.5-flash",
  targetExam = "University / Semester Exam"
}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error("Gemini API key is required. Get a free key from Google AI Studio.");
  }

  const prompt = createPrompt(topic, unitsCount, targetExam);
  const trimmedKey = apiKey.trim();

  // 1. Discover models available for this user's API key
  const { models: availableModels, error: listError } = await fetchAvailableModels(trimmedKey);

  if (listError && listError.toLowerCase().includes('api key not valid')) {
    throw new Error("Invalid Gemini API Key. Please verify your key from Google AI Studio or use Instant Smart Engine.");
  }

  // Modern 2025/2026 priority patterns (Fast, high token limit, responsive)
  const priorityRegexes = [
    /2\.5-flash-lite/i,
    /2\.5-flash/i,
    /2\.0-flash/i,
    /3\.[0-9]-flash/i,
    /flash-lite/i,
    /flash/i,
    /2\.5-pro/i,
    /gemini/i
  ];

  let candidateModels = [];
  if (availableModels.length > 0) {
    // Sort user's available models by best speed & capability
    candidateModels = [...availableModels].sort((a, b) => {
      const scoreA = priorityRegexes.findIndex(r => r.test(a));
      const scoreB = priorityRegexes.findIndex(r => r.test(b));
      return (scoreA === -1 ? 999 : scoreA) - (scoreB === -1 ? 999 : scoreB);
    });
  } else {
    // Current active 2025/2026 model candidates (No deprecated models)
    candidateModels = [
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
      "gemini-3.6-flash",
      "gemini-3.1-flash-lite",
      "gemini-2.5-pro"
    ];
  }

  if (model && !candidateModels.includes(model) && availableModels.length === 0) {
    candidateModels.unshift(model);
  }

  let lastError = null;

  for (const m of candidateModels) {
    try {
      const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${trimmedKey}`;
      const restRes = await fetch(restUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 2048
          }
        })
      });

      if (restRes.ok) {
        const data = await restRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim().length > 0) {
          return {
            content: text.trim(),
            modelUsed: m,
            isAi: true
          };
        }
      } else {
        const errJson = await restRes.json().catch(() => ({}));
        const rawMsg = errJson?.error?.message || `HTTP ${restRes.status}`;
        console.warn(`Model ${m} failed:`, rawMsg);

        if (rawMsg.toLowerCase().includes('api key not valid')) {
          throw new Error("Invalid Gemini API Key. Please verify your key from Google AI Studio.");
        }
        if (rawMsg.toLowerCase().includes('quota') || rawMsg.toLowerCase().includes('resourceexhausted')) {
          throw new Error("Gemini API quota exceeded for your key. Use the Instant Smart Engine (No Key) to generate right now.");
        }

        lastError = new Error(rawMsg);
      }
    } catch (err) {
      if (err.message.includes('Invalid Gemini API Key') || err.message.includes('quota exceeded')) {
        throw err;
      }
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to generate notes with Gemini API. Please use the Instant Smart Engine.");
}

/**
 * Smart instant offline generator if user doesn't have an API key
 */
export function generateSmartNotesOffline(topic, unitsCount = 4) {
  const clean = topic.trim();
  const lower = clean.toLowerCase();

  // Check if topic matches known domain
  let matchedDomain = null;
  if (lower.includes('os') || lower.includes('operating system') || lower.includes('deadlock') || lower.includes('paging') || lower.includes('scheduling')) {
    matchedDomain = KNOWLEDGE_BASE.os;
  } else if (lower.includes('dbms') || lower.includes('database') || lower.includes('sql') || lower.includes('normaliz') || lower.includes('acid')) {
    matchedDomain = KNOWLEDGE_BASE.dbms;
  } else if (lower.includes('network') || lower.includes('tcp') || lower.includes('osi') || lower.includes('ip') || lower.includes('routing')) {
    matchedDomain = KNOWLEDGE_BASE.networks;
  } else if (lower.includes('math') || lower.includes('calculus') || lower.includes('matrix') || lower.includes('matrices') || lower.includes('integral')) {
    matchedDomain = KNOWLEDGE_BASE.math;
  }

  const units = [];

  if (matchedDomain && matchedDomain.length >= unitsCount) {
    for (let i = 0; i < unitsCount; i++) {
      const unit = matchedDomain[i];
      const pointsStr = unit.points.map(p => `- ${p}`).join('\n');
      units.push(`## Unit ${i + 1}: ${unit.title}\n${pointsStr}`);
    }
  } else if (matchedDomain) {
    // Fill with as many as available, then synthesize remainder
    for (let i = 0; i < unitsCount; i++) {
      if (i < matchedDomain.length) {
        const unit = matchedDomain[i];
        const pointsStr = unit.points.map(p => `- ${p}`).join('\n');
        units.push(`## Unit ${i + 1}: ${unit.title}\n${pointsStr}`);
      } else {
        units.push(`## Unit ${i + 1}: Advanced ${clean} Case Studies
- Core Rule: In-depth synthesis of theoretical principles and practical boundary conditions.
- Standard Equation / Architecture: Key algebraic representation and state-transition model.
- High-Yield Trap: Common misconception tested in previous competitive exam papers.
- Fast Recall Mnemonic: Memorize key acronyms, parameter constraints, and default constants.`);
      }
    }
  } else {
    // Intelligent general domain synthesis
    const sections = [
      { name: "Core Principles & Definitions", aspect: "Foundational definitions, historical laws, and basic axioms." },
      { name: "Key Formulas & Governing Equations", aspect: "Mathematical expressions, variable dependencies, and unit dimensionalities." },
      { name: "Mechanisms & Workflow Architecture", aspect: "Step-by-step procedures, phase transitions, and state changes." },
      { name: "Critical Properties & Boundary Conditions", aspect: "Edge cases, constraint checks, and essential preconditions." },
      { name: "Practical Applications & Real-World Use", aspect: "Implementation models, engineering trade-offs, and industrial examples." },
      { name: "High-Frequency Exam Traps & Pitfalls", aspect: "Common mistakes, trick questions, and counter-intuitive results." },
      { name: "Comparison & Trade-off Matrix", aspect: "Pros vs cons, efficiency metrics, and benchmark standards." },
      { name: "Rapid Revision Summary & Mnemonics", aspect: "Memory hooks, essential tables, and final exam checklist points." }
    ];

    for (let i = 0; i < unitsCount; i++) {
      const sec = sections[i % sections.length];
      units.push(`## Unit ${i + 1}: ${clean} — ${sec.name}
- Definition & Scope: ${sec.aspect}
- Primary Formulation: Essential equation, variable definitions, and constant boundaries for ${clean}.
- Golden Rule / Principle: Non-negotiable condition required when solving problems in Unit ${i + 1}.
- Examination Trap: Common student error regarding assumptions, sign conventions, or edge conditions.
- Quick Exam Memory Trick: Memorize standard notation, diagram layout, and SI units.`);
    }
  }

  return {
    content: units.join('\n\n'),
    modelUsed: 'Smart Study Engine (Instant Offline)',
    isAi: false
  };
}
