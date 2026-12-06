import { PDFDocument, rgb, degrees, LineCapStyle, StandardFonts } from 'pdf-lib';
import { getCustomGridSetup, getGridSetup, calculateSheetSlots } from './gridCalculator.js';

/**
 * Creates an instant sample A4 lecture notes PDF for testing (10 pages)
 */
export async function createSampleLecturePdf(pageCount = 10) {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  
  const sampleTopics = [
    {
      title: "Data Structures & Big-O Complexity",
      subtitle: "Arrays, Linked Lists, Trees, Heaps, and Hash Tables",
      sections: [
        { h: "1. Time & Space Complexity", items: ["Array Access: O(1) | Search: O(N) | Insertion: O(N)", "Binary Search Tree: Avg O(log N), Worst O(N)", "Hash Map: Avg O(1), Worst O(N) collision handling", "Merge Sort: O(N log N) time, O(N) auxiliary space", "Quick Sort: Avg O(N log N), Worst O(N^2) with bad pivot"] },
        { h: "2. Key Tree Algorithms", items: ["In-order Traversal: Left -> Root -> Right (Yields sorted order in BST)", "Dijkstra: Single-source shortest path with non-negative weights: O((V+E) log V)", "Floyd-Warshall: All-pairs shortest path dynamic programming: O(V^3)"] },
        { h: "3. Exam Memory Tips", items: ["Always check edge cases: empty input, single node, duplicate values", "Cycle detection in Linked List: Floyd's Tortoise and Hare (slow & fast pointer)"] }
      ]
    },
    {
      title: "Operating Systems & Concurrency",
      subtitle: "Processes, Threads, CPU Scheduling, Virtual Memory",
      sections: [
        { h: "1. Process vs Thread", items: ["Process: Independent execution unit, own address space, high context switch cost", "Thread: Lightweight entity sharing heap & code, own stack & registers", "IPC mechanisms: Pipes, Message Queues, Shared Memory, Sockets"] },
        { h: "2. Deadlock - Coffman Conditions", items: ["1. Mutual Exclusion: At least 1 non-shareable resource", "2. Hold and Wait: Process holding resource requests another", "3. No Preemption: Resources cannot be forcibly taken", "4. Circular Wait: P0 waits for P1, P1 waits for P0"] },
        { h: "3. Virtual Memory & Paging", items: ["Page fault occurs when page table entry valid bit is 0", "LRU (Least Recently Used) replacement policy vs FIFO / Clock algorithm", "Thrashing: Excessive paging when working set exceeds physical RAM"] }
      ]
    },
    {
      title: "Computer Networks & OSI Model",
      subtitle: "TCP/IP, Routing, DNS, HTTP/3, and Security",
      sections: [
        { h: "1. 7 Layers of OSI", items: ["L7 Application (HTTP, DNS) | L6 Presentation | L5 Session", "L4 Transport (TCP, UDP) | L3 Network (IP, ICMP, Routing)", "L2 Data Link (Ethernet, MAC) | L1 Physical (Bits, Cables)"] },
        { h: "2. TCP 3-Way Handshake", items: ["Step 1: Client -> SYN (seq = x)", "Step 2: Server -> SYN-ACK (seq = y, ack = x+1)", "Step 3: Client -> ACK (ack = y+1) -> Connection Established!", "TCP Tear down: 4-way FIN -> ACK -> FIN -> ACK"] },
        { h: "3. Subnetting & CIDR", items: ["/24 gives 256 IPs (254 usable: 1 network, 1 broadcast)", "/28 gives 16 IPs (14 usable hosts, mask 255.255.255.240)"] }
      ]
    },
    {
      title: "Database Management & SQL",
      subtitle: "Normalization, ACID Properties, Indexing & Transactions",
      sections: [
        { h: "1. ACID Properties", items: ["Atomicity: All operations succeed or all roll back", "Consistency: Database transitions from one valid state to another", "Isolation: Concurrent transactions execute without interference (Read Committed, Serializable)", "Durability: Committed transactions survive system crashes"] },
        { h: "2. Normalization Forms", items: ["1NF: Atomic values, no repeating groups", "2NF: 1NF + No partial dependency on composite primary key", "3NF: 2NF + No transitive dependencies (X -> Y, Y -> Z)", "BCNF: For every functional dependency X -> Y, X must be a super key"] },
        { h: "3. B+ Tree Indexing", items: ["All data pointers stored in leaf nodes, linked for fast range scans", "Internal nodes only store routing keys, shallow depth O(log N)"] }
      ]
    },
    {
      title: "Calculus & Linear Algebra Formulas",
      subtitle: "Derivatives, Integrals, Eigenvalues & Matrix Decompositions",
      sections: [
        { h: "1. Fundamental Derivatives", items: ["d/dx [sin(x)] = cos(x) | d/dx [cos(x)] = -sin(x)", "d/dx [tan(x)] = sec^2(x) | d/dx [ln(x)] = 1/x", "Product rule: (uv)' = u'v + uv' | Quotient: (u/v)' = (u'v - uv')/v^2", "Chain rule: d/dx [f(g(x))] = f'(g(x)) * g'(x)"] },
        { h: "2. Matrices & Eigenvalues", items: ["Characteristic equation: det(A - lambda*I) = 0", "Trace(A) = Sum of eigenvalues | Det(A) = Product of eigenvalues", "Orthogonal matrix: Q^T * Q = I, preserves Euclidean norm"] }
      ]
    },
    {
      title: "Digital Logic & Computer Architecture",
      subtitle: "Boolean Algebra, K-Maps, Pipelining & Cache Memory",
      sections: [
        { h: "1. Boolean Laws & DeMorgan's", items: ["DeMorgan 1: (A . B)' = A' + B'", "DeMorgan 2: (A + B)' = A' . B'", "Absorption law: A + A.B = A | A.(A + B) = A", "XOR: A (+) B = A'B + AB' | XNOR: (A (+) B)' = AB + A'B'"] },
        { h: "2. CPU Pipelining Hazards", items: ["Structural Hazard: Hardware resource conflict (memory, ALU)", "Data Hazard: RAW (Read-After-Write), WAR, WAW - solve with forwarding", "Control Hazard: Branch prediction & delay slots"] }
      ]
    },
    {
      title: "Physics: Mechanics & Electromagnetism",
      subtitle: "Kinematics, Newton Laws, Maxwell Equations & Thermodynamics",
      sections: [
        { h: "1. Mechanics Essentials", items: ["v = u + at | s = ut + 0.5*a*t^2 | v^2 = u^2 + 2as", "F = dp/dt = m*a | Work W = F . d * cos(theta)", "Kinetic Energy = 0.5*m*v^2 | Potential Energy = m*g*h", "Conservation of Momentum: m1*u1 + m2*u2 = m1*v1 + m2*v2"] },
        { h: "2. Electromagnetism", items: ["Coulomb's Law: F = k * (q1*q2)/r^2", "Ohm's Law: V = I*R | Power P = V*I = I^2*R", "Capacitor: Q = C*V | Inductor EMF: V = -L * (dI/dt)"] }
      ]
    },
    {
      title: "Software Engineering & Clean Architecture",
      subtitle: "SOLID Principles, Design Patterns, CI/CD & Testing",
      sections: [
        { h: "1. SOLID Principles", items: ["S - Single Responsibility: One class, one reason to change", "O - Open/Closed: Open for extension, closed for modification", "L - Liskov Substitution: Subclasses must be substitutable for base", "I - Interface Segregation: No client forced to depend on unused methods", "D - Dependency Inversion: Depend on abstractions, not concretions"] },
        { h: "2. Design Patterns", items: ["Singleton: Ensure only one instance globally", "Factory Method: Delegate object instantiation to subclasses", "Observer: One-to-many dependency, pub/sub notification", "Strategy: Encapsulate interchangeable algorithms into classes"] }
      ]
    },
    {
      title: "Web Development & RESTful APIs",
      subtitle: "HTTP Status Codes, React Lifecycle, JWT & Caching",
      sections: [
        { h: "1. HTTP Status & Methods", items: ["GET (Idempotent read) | POST (Create) | PUT (Replace) | PATCH (Modify)", "200 OK | 201 Created | 400 Bad Request | 401 Unauthorized | 403 Forbidden", "404 Not Found | 429 Too Many Requests | 500 Internal Server Error"] },
        { h: "2. Security & Performance", items: ["JWT: Header.Payload.Signature (stateless auth in Authorization header)", "CORS: Access-Control-Allow-Origin verifies cross-origin client requests", "Optimizations: Code splitting, CDN edge caching, gzip/brotli compression"] }
      ]
    },
    {
      title: "Discrete Mathematics & Graph Theory",
      subtitle: "Set Theory, Combinatorics, Euler & Hamiltonian Graphs",
      sections: [
        { h: "1. Combinatorics & Pigeonhole", items: ["Permutations P(n,r) = n!/(n-r)! | Combinations C(n,r) = n!/[r!(n-r)!]", "Pigeonhole Principle: If n+1 items put in n boxes, >=1 box has >=2 items", "Handshaking Lemma: Sum of degrees of all vertices = 2 * |Edges|"] },
        { h: "2. Graph Properties", items: ["Euler Circuit exists iff graph is connected and every vertex has EVEN degree", "Planar Graph (Euler Formula): V - E + F = 2 (connected planar graph)", "Bipartite Graph: 2-colorable iff it contains NO odd-length cycles"] }
      ]
    }
  ];

  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([595.28, 841.89]); // A4 Portrait
    const topic = sampleTopics[i % sampleTopics.length];
    const padX = 16;
    const boxW = 595.28 - padX * 2;
    
    // Draw page header box (compact side margins)
    page.drawRectangle({
      x: padX,
      y: 774,
      width: boxW,
      height: 48,
      color: rgb(0.94, 0.96, 1.0),
      borderColor: rgb(0.5, 0.4, 0.9),
      borderWidth: 1.5,
    });

    page.drawText(topic.title, {
      x: padX + 10,
      y: 802,
      size: 16,
      font: fontBold,
      color: rgb(0.15, 0.1, 0.5)
    });

    page.drawText(topic.subtitle + `  •  Page ${i + 1} of ${pageCount}`, {
      x: padX + 10,
      y: 784,
      size: 9,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.5)
    });

    let currentY = 744;

    topic.sections.forEach((sec) => {
      // Section header
      page.drawText(sec.h, {
        x: padX + 4,
        y: currentY,
        size: 12.5,
        font: fontBold,
        color: rgb(0.1, 0.1, 0.2)
      });
      currentY -= 19;

      sec.items.forEach((item) => {
        // Bullet
        page.drawCircle({
          x: padX + 10,
          y: currentY + 3,
          size: 2,
          color: rgb(0.4, 0.3, 0.8)
        });

        page.drawText(item, {
          x: padX + 20,
          y: currentY,
          size: 10,
          font: fontRegular,
          color: rgb(0.2, 0.2, 0.25)
        });
        currentY -= 17;
      });

      currentY -= 14;
    });

    // Add study note box at bottom
    page.drawRectangle({
      x: padX,
      y: 32,
      width: boxW,
      height: 58,
      color: rgb(0.98, 0.98, 0.98),
      borderColor: rgb(0.8, 0.8, 0.8),
      borderWidth: 1,
    });

    page.drawText("EXAM QUICK RECALL CHECKLIST:", {
      x: padX + 10,
      y: 72,
      size: 8.5,
      font: fontBold,
      color: rgb(0.3, 0.3, 0.3)
    });

    page.drawText("1. Write units clearly.  2. State initial boundary conditions.  3. Double check powers of 10 and log base.", {
      x: padX + 10,
      y: 54,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.4, 0.4, 0.4)
    });

    page.drawText(`MicroPrint Reference Sheet Sample  |  Original Page #${i + 1}`, {
      x: padX + 10,
      y: 38,
      size: 7.5,
      font: fontRegular,
      color: rgb(0.6, 0.6, 0.6)
    });
  }

  return await doc.save();
}

/**
 * Main N-Up PDF Converter
 * Converts an input PDF into a custom Horizontal × Vertical micro-printing layout
 */
export async function generateNUpPdf({
  sourcePdfBytes,
  cols = null,
  rows = null,
  sheetsPerPage = 4,
  orientation = 'auto',
  configId = null,
  marginMm = 2,
  gapMm = 1,
  cutLinesStyle = 'dashed', // 'dashed', 'dotted', 'solid', 'none'
  isDuplexMirror = false,
  showPageNumbers = true,
  autoRotate = false,
  pageOrder = 'horizontal', // 'horizontal' or 'vertical'
  selectedPages = null // null means all pages
}) {
  const sourceDoc = await PDFDocument.load(sourcePdfBytes);
  const totalSrcPages = sourceDoc.getPageCount();

  // Determine active pages
  let pagesToProcess = [];
  if (Array.isArray(selectedPages) && selectedPages.length > 0) {
    pagesToProcess = selectedPages.filter(p => p >= 1 && p <= totalSrcPages).map(p => p - 1);
  } else {
    pagesToProcess = Array.from({ length: totalSrcPages }, (_, i) => i);
  }

  if (pagesToProcess.length === 0) {
    throw new Error("No pages selected to convert.");
  }

  const targetDoc = await PDFDocument.create();
  const fontBadge = await targetDoc.embedFont(StandardFonts.Helvetica);
  const fontBadgeBold = await targetDoc.embedFont(StandardFonts.HelveticaBold);

  // Embed source pages into target doc first so we know exact source aspect ratio
  const embeddedPages = await targetDoc.embedPdf(sourceDoc, pagesToProcess);
  const firstPage = embeddedPages[0];
  const sourceAspectRatio = firstPage ? (firstPage.width / firstPage.height) : (595.28 / 841.89);

  // Get grid configuration from explicit cols × rows or legacy sheetsPerPage
  const gridSetup = (cols && rows)
    ? getCustomGridSetup({ cols, rows, orientation, marginMm, gapMm, sourceAspectRatio, autoRotate })
    : getGridSetup(sheetsPerPage, orientation, configId);

  const effectiveSheetsPerPage = gridSetup.cols * gridSetup.rows;
  const slotsPerSheet = effectiveSheetsPerPage;
  const totalSheets = Math.ceil(embeddedPages.length / slotsPerSheet);

  for (let sheetIdx = 0; sheetIdx < totalSheets; sheetIdx++) {
    // Add new A4 sheet
    const targetPage = targetDoc.addPage([gridSetup.pageSize.width, gridSetup.pageSize.height]);

    // Calculate slot coordinates for this sheet
    const slotInfo = calculateSheetSlots({
      cols: gridSetup.cols,
      rows: gridSetup.rows,
      pageSize: gridSetup.pageSize,
      marginMm,
      gapMm,
      sheetIndex: sheetIdx,
      isDuplexMirror,
      flow: pageOrder
    });

    const startIdx = sheetIdx * slotsPerSheet;
    const endIdx = Math.min(startIdx + slotsPerSheet, embeddedPages.length);

    // Place each page into its slot
    for (let slotPos = 0; slotPos < (endIdx - startIdx); slotPos++) {
      const pageIndexInProcess = startIdx + slotPos;
      const embedded = embeddedPages[pageIndexInProcess];
      const origPageNum = pagesToProcess[pageIndexInProcess] + 1;
      const slot = slotInfo.slots[slotPos];

      const embWidth = embedded.width;
      const embHeight = embedded.height;

      // Compute upright scale vs 90-deg rotated scale to eliminate side whitespace
      const scaleNormal = Math.min(slot.width / embWidth, slot.height / embHeight);
      const areaNormal = (embWidth * scaleNormal) * (embHeight * scaleNormal);

      const scaleRot = Math.min(slot.width / embHeight, slot.height / embWidth);
      const areaRot = (embHeight * scaleRot) * (embWidth * scaleRot);

      const shouldRotate = autoRotate && (areaRot > areaNormal * 1.15);

      const scaledW = shouldRotate ? (embHeight * scaleRot) : (embWidth * scaleNormal);
      const scaledH = shouldRotate ? (embWidth * scaleRot) : (embHeight * scaleNormal);

      // Center within slot
      const posX = slot.x + (slot.width - scaledW) / 2;
      const posY = slot.y + (slot.height - scaledH) / 2;

      // Draw background card outline / white background
      targetPage.drawRectangle({
        x: posX,
        y: posY,
        width: scaledW,
        height: scaledH,
        color: rgb(1, 1, 1),
        borderColor: rgb(0.85, 0.85, 0.88),
        borderWidth: 0.5
      });

      // Draw embedded source page (upright or rotated -90 deg cleanly inside box)
      if (shouldRotate) {
        targetPage.drawPage(embedded, {
          x: posX,
          y: posY + scaledH,
          width: scaledH,
          height: scaledW,
          rotate: degrees(-90),
        });
      } else {
        targetPage.drawPage(embedded, {
          x: posX,
          y: posY,
          width: scaledW,
          height: scaledH,
        });
      }

      // Optional compact page index badge in top-right corner (avoids overlapping card title on left)
      if (showPageNumbers) {
        const badgeLabel = `P.${origPageNum}`;
        const badgeW = origPageNum >= 10 ? 23 : 19;
        const badgeH = 9;
        targetPage.drawRectangle({
          x: posX + scaledW - badgeW - 2,
          y: posY + scaledH - badgeH - 2,
          width: badgeW,
          height: badgeH,
          color: rgb(0.92, 0.92, 0.97),
          borderColor: rgb(0.7, 0.7, 0.82),
          borderWidth: 0.4
        });
        targetPage.drawText(badgeLabel, {
          x: posX + scaledW - badgeW,
          y: posY + scaledH - badgeH + 0.5,
          size: 5.5,
          font: fontBadgeBold,
          color: rgb(0.2, 0.2, 0.45)
        });
      }
    }

    // Draw cut lines
    if (cutLinesStyle !== 'none') {
      const isDashed = cutLinesStyle === 'dashed';
      const isDotted = cutLinesStyle === 'dotted';
      const dashArray = isDashed ? [6, 4] : isDotted ? [2, 3] : undefined;
      const lineColor = rgb(0.65, 0.65, 0.7);

      // Vertical cut lines
      slotInfo.cutLines.vertical.forEach(vl => {
        targetPage.drawLine({
          start: { x: vl.x, y: vl.y1 },
          end: { x: vl.x, y: vl.y2 },
          thickness: 0.75,
          color: lineColor,
          dashArray,
          lineCap: LineCapStyle.Round
        });
      });

      // Horizontal cut lines
      slotInfo.cutLines.horizontal.forEach(hl => {
        targetPage.drawLine({
          start: { x: hl.x1, y: hl.y },
          end: { x: hl.x2, y: hl.y },
          thickness: 0.75,
          color: lineColor,
          dashArray,
          lineCap: LineCapStyle.Round
        });
      });
    }

    // Sheet footer indicator (very small at margin bottom)
    targetPage.drawText(
      `MicroPrint Sheet ${sheetIdx + 1} of ${totalSheets}  •  ${gridSetup.cols}×${gridSetup.rows} (${effectiveSheetsPerPage} Pages/Sheet)  •  Created by Abhishek`,
      {
        x: slotInfo.marginPt,
        y: Math.max(4, slotInfo.marginPt / 2),
        size: 5.5,
        font: fontBadge,
        color: rgb(0.55, 0.55, 0.6)
      }
    );
  }

  const outputBytes = await targetDoc.save({ useObjectStreams: false });
  const blob = typeof Blob !== 'undefined' ? new Blob([outputBytes], { type: 'application/pdf' }) : null;
  const blobUrl = blob && typeof URL !== 'undefined' ? URL.createObjectURL(blob) : null;

  return {
    pdfBytes: outputBytes,
    blob,
    blobUrl,
    totalSheets,
    totalSrcPages: embeddedPages.length,
    sheetsPerPage: effectiveSheetsPerPage,
    gridSetup
  };
}
