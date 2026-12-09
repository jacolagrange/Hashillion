'use strict';

/**
 * Sample question bank, loaded into the database the first time the server starts.
 *
 * Compact answer format: "Answer|alias|alias:weight" (the weight is after the last colon)
 *   - aliases are other spellings that count as the same answer
 *   - weight estimates how often players say it (100 = everyone, 1 = experts only);
 *     it is used for scoring until enough real players have answered.
 */

function q(prompt, category, difficulty, list) {
  return {
    prompt,
    category,
    difficulty,
    answers: list.map((s) => {
      const cut = s.lastIndexOf(':');
      const [names, w] = cut > 0 ? [s.slice(0, cut), s.slice(cut + 1)] : [s, '1'];
      const [answer, ...aliases] = names.split('|');
      return { answer, aliases, weight: Number(w) || 1 };
    }),
  };
}

const questions = [
  q('Name a sorting algorithm', 'Algorithms', 'easy', [
    'Bubble sort:60', 'Quicksort|quick sort:55', 'Merge sort|mergesort:50', 'Insertion sort:25',
    'Selection sort:20', 'Heapsort|heap sort:15', 'Radix sort:8', 'Counting sort:6', 'Bucket sort:5',
    'Shell sort|shellsort:4', 'Timsort|tim sort:4', 'Bogosort|bogo sort|monkey sort:5', 'Cocktail shaker sort|cocktail sort|shaker sort|bidirectional bubble sort:1.5',
    'Gnome sort|stupid sort:1', 'Comb sort:1', 'Introsort|introspective sort:1.5', 'Cycle sort:0.5',
    'Pancake sort|pancake sorting:1', 'Odd-even sort|brick sort|odd even transposition sort:0.5', 'Bitonic sort|bitonic sorter:0.8',
    'Tree sort:1', 'Smoothsort|smooth sort:0.5', 'Block sort|wikisort:0.3', 'Patience sort|patience sorting:0.4',
    'Strand sort:0.3', 'Library sort|gapped insertion sort:0.2', 'Stooge sort:0.6', 'Sleep sort:1',
    'Spaghetti sort:0.2', 'Pigeonhole sort:0.5', 'Flashsort|flash sort:0.3', 'Cubesort:0.2', 'Slowsort|slow sort:0.3',
    'Bead sort|gravity sort:0.4', 'Binary insertion sort:0.5', 'Pdqsort|pattern defeating quicksort:0.4', 'Dual-pivot quicksort:0.3',
  ]),
  q('Name a programming language released before 1980', 'Languages', 'medium', [
    'C:40', 'Fortran:35', 'COBOL:30', 'Lisp:15', 'BASIC:15', 'Pascal:15', 'Assembly|assembly language:8',
    'ALGOL|algol 60|algol 58|algol 68:6', 'Smalltalk:6', 'Prolog:6', 'APL:3', 'Simula|simula 67:3', 'ML:2', 'Scheme:3',
    'Forth:2', 'Logo:2', 'PL/I|pl1:1.5', 'SQL|sequel:5', 'Ada:2', 'AWK:2', 'sh|bourne shell:1', 'B:2', 'BCPL:1.5',
    'Snobol|snobol4:0.8', 'MUMPS|m:0.5', 'RPG:0.5', 'JOSS:0.3', 'Modula|modula 2:0.8', 'CLU:0.4', 'Lucid:0.2',
    'IPL|information processing language:0.2', 'FLOW-MATIC|flowmatic:0.4', 'JOVIAL:0.2', 'Speedcoding:0.1',
    'Plankalkül|plankalkul:0.5', 'CPL:0.4', 'Planner:0.2', 'TECO:0.2', 'MAD|michigan algorithm decoder:0.1', 'BLISS:0.2',
    'Icon:0.2', 'S:0.3', 'Mesa:0.2', 'Sed:0.5', 'PILOT:0.2', 'Euler:0.1', 'POP-2|pop2:0.1', 'Short Code:0.1',
  ]),
  q('Name a data structure', 'Data structures', 'easy', [
    'Array:50', 'Linked list|list:45', 'Stack:40', 'Queue:35', 'Hash table|hash map|hashmap|dictionary|map:35',
    'Binary tree|tree:30', 'Heap|binary heap|priority queue:15', 'Graph:15', 'Binary search tree|bst:10', 'Trie|prefix tree:6',
    'Doubly linked list:4', 'Deque|double ended queue:4', 'Set|hash set:5', 'AVL tree:4', 'Red-black tree|red black tree:4',
    'B-tree|btree:3', 'Circular buffer|ring buffer|circular queue:2', 'Segment tree:1.5', 'Fenwick tree|binary indexed tree:1',
    'Skip list:1.5', 'Bloom filter:2', 'Disjoint set|union find|union-find:1.5', 'Suffix tree:1', 'Suffix array:0.8',
    'B+ tree|b plus tree:1', 'Splay tree:0.8', 'Treap:0.5', 'Fibonacci heap:0.8', 'Binomial heap:0.5', 'K-d tree|kd tree:0.8',
    'Quadtree|quad tree:0.8', 'Octree:0.4', 'R-tree|r tree:0.4', 'Rope:0.3', 'Adjacency list:1', 'Adjacency matrix:1',
    'Matrix|2d array:1', 'Tuple:1', 'Bit array|bitset|bitmap:0.8', 'Sparse matrix:0.3', 'Directed acyclic graph|dag:0.8',
    'Radix tree|patricia tree|compact prefix tree:0.4', 'Count-min sketch:0.2', 'HyperLogLog:0.2', 'Cuckoo hash table|cuckoo hashing:0.2',
    'Van Emde Boas tree|veb tree:0.1', 'Interval tree:0.3', 'Pairing heap:0.2', 'Leftist heap:0.2', 'Skew heap:0.1',
    'Merkle tree|hash tree:0.5', 'Persistent array:0.1', 'Dynamic array|vector|arraylist:3', '2-3 tree:0.3', 'Scapegoat tree:0.1',
    'Cartesian tree:0.1', 'Gap buffer:0.1', 'Piece table:0.1', 'Zipper:0.1', 'Multiset|bag:0.2', 'Struct|record:0.5',
  ]),
  q('Name a software design pattern', 'Software engineering', 'medium', [
    'Singleton:60', 'Factory method|factory:40', 'Observer:35', 'Strategy:20', 'Adapter:15', 'Decorator:15',
    'Builder:12', 'Abstract factory:10', 'Facade:8', 'Command:8', 'Iterator:8', 'Proxy:8', 'Prototype:5', 'Composite:5',
    'State:5', 'Template method:4', 'Visitor:5', 'Bridge:3', 'Mediator:3', 'Chain of responsibility:3', 'Flyweight:3',
    'Memento:2', 'Interpreter:2',
    'Model-view-controller|mvc:15', 'Dependency injection|di|inversion of control|ioc:8', 'Repository:4', 'Active record:1', 'Data mapper:0.5',
    'Null object:1', 'RAII|resource acquisition is initialization:3', 'Pimpl|pointer to implementation|opaque pointer:1', 'CRTP|curiously recurring template pattern:1',
    'Object pool:2', 'Lazy initialization|lazy loading:2', 'Double-checked locking:0.8', 'Thread pool:3', 'Producer-consumer|producer consumer:3',
    'Reactor:0.8', 'Proactor:0.3', 'Monitor object:0.3', 'Half-sync/half-async:0.1', 'Leader/followers:0.1', 'Active object:0.3',
    'Pipes and filters|pipeline:1', 'Event sourcing:1', 'CQRS|command query responsibility segregation:1', 'Saga:0.5', 'Circuit breaker:1',
    'Publish-subscribe|pub/sub|pubsub:3', 'Specification:0.2', 'Unit of work:0.5', 'Service locator:0.5', 'Module:0.5', 'Mixin:1',
    'Type erasure:0.5', 'Model-view-viewmodel|mvvm:4', 'Model-view-presenter|mvp:2', 'Entity component system|ecs:2', 'Blackboard:0.2',
    'Interceptor:0.3', 'Marker interface:0.2', 'Multiton:0.3', 'Twin:0.05', 'Servant:0.05', 'Delegation|delegate:1', 'Policy-based design|policy:0.3',
    'Execute-around|execute around method:0.1', 'Copy-on-write|cow:1', 'Flux|unidirectional data flow:0.2', 'Microkernel|plug-in architecture:0.3',
    'Layered architecture|n-tier:1', 'Hexagonal architecture|ports and adapters:0.5', 'Clean architecture|onion architecture:0.5', 'Event loop:0.5',
    'Double dispatch:0.5', 'Fluent interface|method chaining:0.5', 'Guard clause:0.3', 'Retry|retry with backoff:0.3', 'Bulkhead:0.1', 'Sidecar:0.2',
    'Strangler fig|strangler:0.2', 'Anti-corruption layer:0.1', 'Scheduler pattern:0.05', 'Balking:0.1', 'Guarded suspension:0.1',
    'Read-write lock pattern:0.05', 'Lock object:0.05', 'Thread-specific storage|thread local storage:0.1', 'Futures and promises|future pattern:0.2',
  ]),
  q('Name a winner of the Turing Award', 'History', 'hard', [
    'Alan Kay|kay:4', 'Donald Knuth|knuth:20', 'Tim Berners-Lee|tim berners lee|berners-lee:20', 'Edsger Dijkstra|dijkstra:15',
    'Dennis Ritchie|ritchie:8', 'Ken Thompson|thompson:6', 'Geoffrey Hinton|hinton:10', 'Yann LeCun|lecun:6', 'Yoshua Bengio|bengio:5',
    'John McCarthy|mccarthy:4', 'Marvin Minsky|minsky:3', 'Tony Hoare|c a r hoare|hoare:4', 'Barbara Liskov|liskov:4',
    'Whitfield Diffie|diffie:3', 'Martin Hellman|hellman:2', 'Ron Rivest|ronald rivest|rivest:3', 'Adi Shamir|shamir:2', 'Leonard Adleman|adleman:2',
    'Vint Cerf|vinton cerf|cerf:3', 'Bob Kahn|robert kahn:2', 'John Backus|backus:2', 'Niklaus Wirth|wirth:3', 'Leslie Lamport|lamport:2',
    'Michael Stonebraker|stonebraker:1', 'Edgar Codd|e f codd|ted codd|codd:2', 'Frances Allen|fran allen:1', 'Shafi Goldwasser|goldwasser:1',
    'Silvio Micali|micali:0.5', 'Judea Pearl|pearl:1', 'Robert Tarjan|tarjan:1', 'John Hopcroft|hopcroft:1', 'Stephen Cook|cook:1',
    'Richard Karp|karp:1', 'Juris Hartmanis|hartmanis:0.3', 'Richard Stearns|stearns:0.2', 'Manuel Blum|blum:0.5',
    'Andrew Yao|andrew chi-chih yao|yao:0.5', 'Robin Milner|milner:0.5', 'Butler Lampson|lampson:0.5', 'Fred Brooks|frederick brooks|brooks:1',
    'Douglas Engelbart|engelbart:1', 'Alan Perlis|perlis:0.5', 'Maurice Wilkes|wilkes:0.5', 'Richard Hamming|hamming:1',
    'Herbert Simon|simon:0.5', 'Allen Newell|newell:0.5', 'Robert Floyd|floyd:0.8', 'Dana Scott|scott:0.3', 'Michael Rabin|rabin:0.5',
    'Kenneth Iverson|iverson:0.3', 'James Wilkinson|wilkinson:0.1', 'Charles Bachman|bachman:0.2', 'Ole-Johan Dahl|dahl:0.3',
    'Kristen Nygaard|nygaard:0.3', 'Jim Gray|gray:0.3', 'Edmund Clarke|clarke:0.2', 'Allen Emerson|emerson:0.1', 'Joseph Sifakis|sifakis:0.1',
    'Amir Pnueli|pnueli:0.2', 'William Kahan|kahan:0.2', 'Ivan Sutherland|sutherland:0.5', 'Raj Reddy|reddy:0.2',
    'Edward Feigenbaum|feigenbaum:0.2', 'Charles Thacker|chuck thacker|thacker:0.2', 'Leslie Valiant|valiant:0.3',
    'John Hennessy|hennessy:0.8', 'David Patterson|patterson:0.8', 'Jack Dongarra|dongarra:0.3', 'Alfred Aho|aho:0.8',
    'Jeffrey Ullman|ullman:0.8', 'Ed Catmull|edwin catmull|catmull:0.5', 'Pat Hanrahan|hanrahan:0.3', 'Avi Wigderson|wigderson:0.3',
    'Richard Sutton|sutton:0.5', 'Andrew Barto|barto:0.3', 'Peter Naur|naur:0.3', 'Corbató|fernando corbato|corbato:0.2',
  ]),
  q('Name a git subcommand', 'Tools', 'easy', [
    'commit:60', 'push:50', 'pull:40', 'clone:25', 'add:25', 'merge:20', 'status:15', 'checkout:15', 'branch:12',
    'init:10', 'rebase:10', 'log:8', 'fetch:8', 'diff:6', 'stash:6', 'reset:5', 'cherry-pick|cherry pick:3', 'revert:3',
    'tag:2', 'switch:2', 'restore:1.5', 'remote:2', 'blame:2', 'bisect:1.5', 'show:1', 'rm:1', 'mv:0.8', 'reflog:1',
    'config:2', 'clean:0.8', 'submodule:0.8', 'worktree:0.5', 'grep:0.5', 'gc:0.4', 'archive:0.3', 'shortlog:0.3',
    'describe:0.3', 'apply:0.4', 'am:0.2', 'format-patch:0.2', 'notes:0.1', 'fsck:0.2', 'prune:0.3', 'sparse-checkout:0.1',
    'rerere:0.2', 'filter-branch:0.2', 'bundle:0.1', 'help:0.5', 'mergetool:0.2', 'range-diff:0.1', 'maintenance:0.1',
    'ls-files:0.2', 'cat-file:0.2', 'rev-parse:0.2', 'hash-object:0.1', 'instaweb:0.1', 'request-pull:0.1', 'send-email:0.1',
    'whatchanged:0.1', 'difftool:0.2', 'gui:0.2', 'citool:0.1', 'version:0.3', 'replace:0.1', 'svn:0.1',
  ]),
  q('Name a relational database system', 'Databases', 'easy', [
    'MySQL:60', 'PostgreSQL|postgres:45', 'SQLite:30', 'Oracle|oracle database:30', 'Microsoft SQL Server|sql server|mssql:25',
    'MariaDB:10', 'IBM Db2|db2:4', 'Microsoft Access|access|ms access:4', 'Amazon Aurora|aurora:2', 'CockroachDB:1.5',
    'Teradata:1', 'Sybase|sap ase|adaptive server enterprise:1', 'SAP HANA|hana:1', 'Firebird:0.5', 'Informix:0.5',
    'H2:0.5', 'HSQLDB|hypersql:0.3', 'Apache Derby|derby|java db:0.3', 'Ingres:0.3', 'TiDB:0.5', 'YugabyteDB:0.3',
    'Google Spanner|spanner|cloud spanner:1', 'DuckDB:1.5', 'Snowflake:1', 'Amazon Redshift|redshift:1', 'Vertica:0.3',
    'Greenplum:0.2', 'SingleStore|memsql:0.2', 'VoltDB:0.1', 'NuoDB:0.1', 'Percona Server:0.2', 'FoxPro|visual foxpro:0.3',
    'dBase:0.3', 'Paradox:0.1', 'FileMaker:0.3', 'Netezza:0.1', 'Exasol:0.1', 'MonetDB:0.1', 'Citus:0.2', 'Neon:0.2',
    'PlanetScale:0.3', 'Supabase:0.5', 'Microsoft Azure SQL Database|azure sql:0.5', 'Postgres-XL:0.1', 'System R:0.2',
  ]),
  q('Name a CPU instruction set architecture', 'Computer architecture', 'medium', [
    'x86:50', 'ARM|aarch64|arm64:45', 'RISC-V|riscv:25', 'x86-64|amd64|x64:15', 'MIPS:10', 'PowerPC|power isa|ppc:6',
    'SPARC:4', 'IA-64|itanium:2', 'Motorola 68000|68k|m68k:2', 'AVR:2', 'Alpha|dec alpha:1.5', 'PA-RISC:0.8', 'z/Architecture|s390x|ibm z:0.8',
    'System/360|ibm 360:0.5', '6502|mos 6502:2', 'Z80|zilog z80:1.5', '8051|intel 8051|mcs-51:0.8', 'PIC:0.8', 'SuperH|sh-4:0.3',
    'VAX:0.5', 'PDP-11:0.5', 'LoongArch:0.3', 'OpenRISC:0.2', 'MSP430:0.3', 'Xtensa:0.2', 'Thumb|thumb-2:0.5', 'Elbrus|e2k:0.1',
    'Hexagon|qualcomm hexagon:0.1', 'ARC:0.1', 'ESA/390:0.1', 'IA-32|i386:1', 'MMIX:0.3', 'LC-3:0.3', 'WebAssembly|wasm:0.5',
    'JVM bytecode|java bytecode:0.3', 'Blackfin:0.1', 'Transputer:0.1', 'Intel 8080|8080:0.5', 'Intel 8086|8086:1', 'TriCore:0.1', 'MicroBlaze:0.1',
  ]),
  q('Name an NP-complete problem', 'Theory', 'hard', [
    'Boolean satisfiability|sat|satisfiability:30', 'Travelling salesman problem|traveling salesman|tsp:35', 'Knapsack problem|knapsack|0-1 knapsack:20',
    '3-SAT|3sat:10', 'Graph coloring|graph colouring|vertex coloring:10', 'Hamiltonian cycle|hamiltonian path:8', 'Clique problem|clique|max clique:6',
    'Vertex cover:6', 'Subset sum:6', 'Set cover:3', 'Independent set:3', 'Partition problem|number partitioning:2', '3-coloring|3 coloring:2',
    'Bin packing:3', 'Exact cover:1', 'Sudoku|generalized sudoku:2', 'Minesweeper|minesweeper consistency:1', 'Tetris:0.5', 'Battleship:0.2',
    'Dominating set:1', 'Feedback vertex set:0.5', 'Steiner tree:0.8', 'Job shop scheduling|job-shop scheduling:0.8', 'Longest path:0.8',
    'Circuit satisfiability|circuit sat:1', '3-dimensional matching|3d matching:0.5', 'Subgraph isomorphism:0.5', 'Max cut|maximum cut:0.8',
    'Integer linear programming|integer programming|ilp:1', 'Set packing:0.3', 'Hitting set:0.3', 'Graph bandwidth|bandwidth problem:0.1',
    'Quadratic assignment problem:0.2', 'Nonogram|nonograms:0.3', 'Kakuro:0.1', 'Lemmings:0.1', 'Candy Crush:0.2', 'Super Mario Bros:0.1',
    'Shortest common supersequence:0.1', 'Multiprocessor scheduling:0.2', 'Exact cover by 3-sets|x3c:0.1', 'Edge dominating set:0.1',
    'Monochromatic triangle:0.1', 'Graph partitioning:0.3', '3-partition|3 partition:0.2', 'Planar 3-SAT|planar sat:0.1', 'Not-all-equal 3-SAT|nae-3sat:0.1',
    'Clique cover:0.2', 'Max-2-SAT|max 2sat:0.2', 'Minimum maximal matching:0.1', 'Feedback arc set:0.1',
  ]),
  q('Name an application-layer internet protocol', 'Networking', 'medium', [
    'HTTP:60', 'HTTPS:30', 'FTP:30', 'SMTP:25', 'DNS:20', 'SSH:20', 'DHCP:10', 'IMAP:10', 'POP3|pop:10', 'Telnet:8',
    'SNMP:5', 'SFTP:4', 'NTP:4', 'LDAP:3', 'WebSocket|websockets:3', 'MQTT:3', 'RDP|remote desktop protocol:2', 'SIP:2',
    'XMPP|jabber:1.5', 'IRC:2', 'TFTP:2', 'BGP:2', 'SMB|cifs:2', 'NFS:1', 'gRPC:1.5', 'RTSP:1', 'RTP:1', 'Gopher:1',
    'NNTP:0.5', 'CoAP:0.5', 'AMQP:0.5', 'QUIC:1', 'HTTP/3:0.5', 'Kerberos:0.5', 'RADIUS:0.5', 'mDNS|multicast dns:0.3',
    'SMPP:0.1', 'RIP:0.5', 'Syslog:0.3', 'WebDAV:0.3', 'STUN:0.2', 'TURN:0.1', 'Finger:0.2', 'Whois:0.3', 'BitTorrent:1',
    'Gemini:0.2', 'SOAP:0.5', 'DoH|dns over https:0.2', 'RTMP:0.3', 'Modbus:0.2', 'OPC UA:0.1', 'Matrix:0.1', 'ActivityPub:0.2', 'LPD:0.1', 'IPP:0.1', 'X11|x window system:0.1',
  ]),
  q('Name a functional programming language', 'Languages', 'medium', [
    'Haskell:60', 'Lisp|common lisp:20', 'Scala:15', 'Erlang:12', 'Elixir:12', 'Clojure:12', 'F#|fsharp:10', 'OCaml:10',
    'Scheme:8', 'Racket:4', 'Elm:5', 'ML|standard ml|sml:4', 'Idris:1', 'Agda:0.8', 'Coq|rocq:0.8', 'Lean:1', 'PureScript:0.8',
    'Miranda:0.5', 'Gleam:1', 'Roc:0.3', 'Unison:0.2', 'Koka:0.2', 'Clean:0.3', 'Hope:0.1', 'ReasonML|reason:0.5', 'ReScript:0.3',
    'Futhark:0.1', 'Nix:0.3', 'Mercury:0.1', 'Curry:0.1', 'Lean 4:0.1', 'Joy:0.1', 'Factor:0.1', 'Gofer:0.1', 'Hugs:0.1',
    'Clojurescript:0.3', 'LFE|lisp flavored erlang:0.1', 'Frege:0.1', 'Eta:0.1', 'Grain:0.1', 'Fennel:0.1', 'Hy:0.1', 'APL:0.1', 'J:0.1', 'Q:0.1',
  ]),
  q('Name an operating system', 'Systems', 'easy', [
    'Windows|microsoft windows:60', 'Linux:55', 'macOS|mac os|os x|osx:45', 'Android:20', 'iOS:20', 'Ubuntu:12', 'Unix:8',
    'Chrome OS|chromeos:4', 'FreeBSD:4', 'MS-DOS|dos:4', 'Debian:4', 'Fedora:3', 'Arch Linux|arch:3', 'Solaris:2', 'OpenBSD:2',
    'NetBSD:1', 'Red Hat Enterprise Linux|rhel|red hat:2', 'CentOS:2', 'Haiku|beos:1', 'ReactOS:1', 'Plan 9|plan 9 from bell labs:1',
    'Minix:1', 'AIX:0.8', 'HP-UX:0.5', 'z/OS:0.5', 'OS/2:1', 'AmigaOS:0.5', 'RISC OS:0.3', 'QNX:0.5', 'FreeRTOS:0.8', 'Zephyr:0.3',
    'VxWorks:0.3', 'Fuchsia:0.5', 'HarmonyOS:0.5', 'Tizen:0.3', 'Symbian:0.8', 'BlackBerry OS:0.3', 'Palm OS:0.3', 'webOS:0.3',
    'TempleOS:1', 'Gentoo:1', 'Slackware:0.5', 'Linux Mint|mint:1', 'Kali Linux|kali:1', 'openSUSE|suse:1', 'Alpine Linux|alpine:0.5',
    'NixOS:0.5', 'DragonFly BSD:0.2', 'illumos:0.1', 'OpenVMS|vms:0.3', 'Multics:0.5', 'CP/M:0.5', 'Inferno:0.1', 'SerenityOS:0.3',
    'Redox:0.2', 'seL4:0.2', 'KolibriOS:0.1', 'MenuetOS:0.1', 'GNU Hurd|hurd:0.2', 'Xenix:0.1', 'BSD:1', 'watchOS:0.3', 'tvOS:0.2',
    'iPadOS:0.5', 'visionOS:0.2', 'Windows Phone:0.3', 'Sailfish OS:0.1', 'KaiOS:0.1', 'ChromeOS Flex:0.1', 'Pop!_OS|pop os:0.3', 'Manjaro:0.3',
  ]),
  q('Name a cryptographic hash function', 'Security', 'medium', [
    'SHA-256|sha256:45', 'MD5:40', 'SHA-1|sha1:25', 'SHA-512|sha512:10', 'SHA-3|sha3|keccak:8', 'bcrypt:6', 'BLAKE2|blake2b|blake2s:3',
    'BLAKE3:2', 'SHA-384|sha384:2', 'SHA-224|sha224:1', 'RIPEMD-160|ripemd:1.5', 'Whirlpool:1', 'MD4:1', 'MD2:0.5', 'Argon2:3',
    'scrypt:2', 'PBKDF2:2', 'Tiger:0.3', 'Streebog:0.2', 'SM3:0.2', 'SHAKE128|shake256|shake:0.3', 'Skein:0.3', 'Grøstl|groestl:0.1',
    'JH:0.1', 'HAVAL:0.1', 'Snefru:0.1', 'GOST|gost r 34.11-94:0.1', 'Poseidon:0.1', 'LM hash|lanman:0.2', 'NTLM:0.3', 'Yescrypt:0.1',
    'SHA-0:0.2', 'KangarooTwelve|k12:0.1', 'SipHash:0.2', 'MD6:0.2', 'HMAC:0.5', 'SHA-512/256:0.1', 'Lyra2:0.1', 'Balloon hashing:0.1', 'FSB:0.1',
  ]),
  q('Name a C keyword or standard type', 'Languages', 'hard', [
    'int:50', 'if:30', 'return:25', 'for:25', 'while:20', 'char:15', 'void:15', 'else:10', 'struct:12', 'float:10', 'double:8',
    'break:6', 'const:6', 'switch:5', 'case:4', 'static:5', 'unsigned:4', 'long:4', 'typedef:4', 'do:3', 'continue:3',
    'sizeof:4', 'default:2', 'enum:3', 'short:2', 'signed:1.5', 'union:2', 'extern:2', 'goto:3', 'volatile:2', 'register:1',
    'auto:1', 'inline:1', 'restrict:0.5', 'bool|_Bool:0.8', '_Complex:0.1', '_Imaginary:0.1', 'alignas|_Alignas:0.2', 'alignof|_Alignof:0.2',
    '_Atomic:0.2', '_Generic:0.2', '_Noreturn:0.1', 'static_assert|_Static_assert:0.2', 'thread_local|_Thread_local:0.2', 'true:0.3', 'false:0.3',
    'nullptr:0.2', 'constexpr:0.2', 'typeof:0.2', 'typeof_unqual:0.1',
  ]),
  q('Name a built-in Python function', 'Languages', 'medium', [
    'print:60', 'len:40', 'range:30', 'input:20', 'int:15', 'str:12', 'type:8', 'list:8', 'sum:6', 'max:6', 'min:6',
    'sorted:5', 'abs:4', 'open:5', 'enumerate:5', 'zip:5', 'map:4', 'filter:3', 'round:3', 'float:4', 'dict:3', 'set:2',
    'tuple:2', 'isinstance:3', 'bool:1.5', 'any:1.5', 'all:1.5', 'reversed:1.5', 'ord:1.5', 'chr:1.5', 'id:1', 'help:1',
    'dir:1', 'eval:1.5', 'exec:1', 'hash:0.8', 'hex:0.8', 'bin:0.8', 'oct:0.5', 'pow:1', 'divmod:0.5', 'iter:0.8', 'next:0.8',
    'getattr:0.8', 'setattr:0.5', 'hasattr:0.5', 'delattr:0.2', 'callable:0.3', 'super:0.8', 'property:0.5', 'staticmethod:0.3',
    'classmethod:0.3', 'format:0.5', 'repr:0.5', 'vars:0.3', 'globals:0.3', 'locals:0.3', 'issubclass:0.3', 'object:0.3',
    'slice:0.3', 'frozenset:0.3', 'bytes:0.3', 'bytearray:0.2', 'memoryview:0.1', 'complex:0.3', 'compile:0.2', 'ascii:0.2',
    'breakpoint:0.2', '__import__:0.2', 'aiter:0.1', 'anext:0.1',
  ]),
  q('Name a well-known TCP or UDP port number', 'Networking', 'hard', [
    '80:50', '443:40', '22:25', '21:15', '8080:15', '25:8', '53:8', '3306:5', '23:4', '3000:3', '5432:3', '110:2', '143:2',
    '3389:2', '27017:1.5', '6379:1.5', '67:1', '68:0.5', '69:0.5', '123:0.8', '161:0.8', '162:0.3', '389:0.8', '636:0.5',
    '445:1', '139:0.5', '137:0.3', '138:0.2', '993:0.8', '995:0.5', '587:0.8', '465:0.5', '1433:0.8', '1521:0.5', '5000:1',
    '8000:1', '8443:0.8', '9090:0.3', '9200:0.3', '5672:0.2', '1883:0.3', '8883:0.1', '6443:0.2', '2375:0.1', '2376:0.1',
    '11211:0.1', '5900:0.3', '179:0.3', '514:0.2', '520:0.1', '1194:0.2', '51820:0.1', '500:0.2', '4500:0.1', '119:0.2',
    '194:0.1', '6667:0.3', '25565:0.5', '27015:0.2', '3478:0.1', '5060:0.2', '5061:0.1', '554:0.1', '873:0.1', '2049:0.2',
    '111:0.1', '88:0.2', '464:0.1', '9418:0.1', '7:0.2', '9:0.1', '13:0.1', '17:0.1', '19:0.1', '20:0.5', '70:0.1', '79:0.1',
    '1080:0.2', '3128:0.1', '5353:0.1', '5222:0.1', '9092:0.2', '2181:0.1', '8888:0.3', '4200:0.3', '5173:0.2',
  ]),
  q('Name a CPU scheduling or page replacement algorithm', 'Systems', 'medium', [
    'Round robin|rr:35', 'First come first served|fcfs|fifo|first in first out:35', 'Shortest job first|sjf|shortest job next|sjn:20', 'LRU|least recently used:30',
    'Priority scheduling:10', 'Shortest remaining time first|srtf|shortest remaining time:6', 'Optimal|opt|belady|beladys algorithm|min:6', 'Clock|second chance:4',
    'LFU|least frequently used:5', 'Multilevel queue|mlq:3', 'Multilevel feedback queue|mlfq:3', 'Completely Fair Scheduler|cfs:2',
    'Earliest deadline first|edf:2', 'Rate monotonic|rate-monotonic scheduling|rms:1', 'Lottery scheduling:1', 'Stride scheduling:0.3',
    'MRU|most recently used:1', 'NRU|not recently used:1', 'Aging:0.5', 'WSClock:0.3', 'Working set:0.5', 'Random replacement|random:0.8',
    'Highest response ratio next|hrrn:0.8', 'Fair share scheduling:0.3', 'EEVDF:0.3', 'O(1) scheduler:0.3', 'Brain Fuck Scheduler|bfs:0.2',
    'ARC|adaptive replacement cache:0.3', 'CAR|clock with adaptive replacement:0.1', 'LIRS:0.1', '2Q:0.1', 'CLOCK-Pro:0.1',
    'Least slack time|lst|least laxity first|llf:0.3', 'Deadline monotonic:0.2', 'Gang scheduling:0.1', 'Work stealing:0.2', 'Guaranteed scheduling:0.1',
  ]),
  q('Name a logic gate', 'Computer architecture', 'easy', [
    'AND:55', 'OR:50', 'NOT|inverter:40', 'XOR|exclusive or:25', 'NAND:25', 'NOR:20', 'XNOR|equivalence gate:8',
    'Buffer:2', 'IMPLY|implication gate:0.5', 'NIMPLY|inhibition:0.2', 'Majority gate|majority:0.3', 'Toffoli gate|toffoli|ccnot:0.5',
    'Fredkin gate|fredkin|cswap:0.3', 'CNOT|controlled not:0.5', 'Hadamard gate|hadamard:0.5', 'Tri-state buffer|tristate buffer:0.3',
    'Pauli-X gate|pauli x:0.2', 'Pauli-Y gate|pauli y:0.1', 'Pauli-Z gate|pauli z:0.1', 'SWAP gate|swap:0.2', 'Phase gate|s gate:0.1', 'T gate:0.1',
  ]),
  q('Name a version control system', 'Tools', 'medium', [
    'Git:70', 'Subversion|svn:20', 'Mercurial|hg:8', 'CVS|concurrent versions system:5', 'Perforce|helix core:3', 'Team Foundation Version Control|tfvc|tfs:1.5',
    'Bazaar|bzr:1', 'Fossil:0.8', 'Darcs:0.5', 'RCS|revision control system:0.8', 'SCCS|source code control system:0.5', 'BitKeeper:0.8',
    'ClearCase|rational clearcase:0.5', 'Visual SourceSafe|sourcesafe|vss:0.8', 'Plastic SCM|unity version control:0.3', 'Pijul:0.2',
    'Jujutsu|jj:0.5', 'Sapling:0.3', 'GNU arch|arch|tla:0.1', 'Monotone:0.1', 'AccuRev:0.1', 'Vault|sourcegear vault:0.1', 'Dolt:0.1',
    'DVC|data version control:0.2', 'Piper:0.1', 'Gitless:0.05', 'Codeville:0.05', 'Veracity:0.05',
  ]),
  q('Name a machine learning algorithm or model type', 'AI', 'medium', [
    'Neural network|artificial neural network|ann:40', 'Linear regression:35', 'Decision tree:25', 'K-means|k means|kmeans:20', 'Random forest:20',
    'Logistic regression:15', 'Support vector machine|svm:15', 'K-nearest neighbors|knn|k nearest neighbours:12', 'Naive Bayes:8',
    'Convolutional neural network|cnn:8', 'Transformer:8', 'Gradient boosting|gbm|gradient boosted trees:4', 'XGBoost:4',
    'Recurrent neural network|rnn:4', 'LSTM|long short-term memory:4', 'Principal component analysis|pca:4', 'Q-learning:2', 'Perceptron:3',
    'Generative adversarial network|gan:3', 'Autoencoder:2', 'DBSCAN:1.5', 'Hierarchical clustering:1', 'AdaBoost:1', 'LightGBM:1',
    'CatBoost:0.5', 'Gaussian mixture model|gmm:1', 'Hidden Markov model|hmm:1', 'Variational autoencoder|vae:1', 'Diffusion model:1.5',
    't-SNE|tsne:1', 'UMAP:0.5', 'Ridge regression:0.8', 'Lasso|lasso regression:0.8', 'Elastic net:0.3', 'Gaussian process:0.5',
    'Bayesian network:0.5', 'Expectation-maximization|em algorithm|em:0.5', 'Isolation forest:0.3', 'Self-organizing map|som|kohonen map:0.3',
    'Restricted Boltzmann machine|rbm:0.3', 'Boltzmann machine:0.2', 'Hopfield network:0.3', 'Deep Q-network|dqn:0.5', 'Policy gradient|reinforce:0.3',
    'PPO|proximal policy optimization:0.5', 'Actor-critic:0.3', 'Graph neural network|gnn:0.5', 'GRU|gated recurrent unit:0.5', 'Mean shift:0.2',
    'Spectral clustering:0.2', 'Linear discriminant analysis|lda:0.5', 'Latent Dirichlet allocation:0.3', 'Conditional random field|crf:0.2',
    'Word2vec:0.5', 'Extreme learning machine:0.1', 'Kernel ridge regression:0.1', 'Polynomial regression:0.5', 'Monte Carlo tree search|mcts:0.3',
    'Multilayer perceptron|mlp:1', 'ResNet:0.5', 'U-Net:0.3', 'Mixture of experts|moe:0.3', 'Large language model|llm:2', 'Bagging:0.3', 'Stacking:0.1',
  ]),
  q('Name a pipeline hazard, or a technique to deal with one', 'Computer architecture', 'hard', [
    'Data hazard:35', 'Control hazard|branch hazard:30', 'Structural hazard:25', 'Forwarding|bypassing|operand forwarding:25',
    'Stalling|stall|pipeline stall|bubble|pipeline bubble:25', 'Branch prediction|branch predictor:20', 'RAW|read after write|true dependency:8',
    'WAR|write after read|anti-dependency|antidependence:5', 'WAW|write after write|output dependency:5', 'Load-use hazard|load use hazard:3',
    'Register renaming:5', 'Out-of-order execution|out of order execution|ooo execution:5', 'Delayed branch|branch delay slot|delay slot:4',
    'Pipeline flush|flush:4', 'NOP insertion|nop|inserting nops:4', 'Scoreboarding|scoreboard:3', "Tomasulo's algorithm|tomasulo:3",
    'Speculative execution|speculation:3', 'Branch target buffer|btb:2', 'Instruction reordering|instruction scheduling|code scheduling:2',
    'Predication|predicated execution:1', 'Loop unrolling:1', 'Reorder buffer|rob:1.5', 'Reservation station|reservation stations:1',
    'Static branch prediction|predict not taken|predict taken:1', 'Dynamic branch prediction|two-bit predictor|2-bit saturating counter:1',
    'Separate instruction and data memory|harvard architecture|split cache:1', 'Return address stack|return stack buffer:0.3',
    'Branch history table|pattern history table:0.5', 'Tournament predictor:0.2', 'Interlock|pipeline interlock|hardware interlock:0.5',
    'Duplicate hardware|resource duplication:0.3', 'Memory disambiguation:0.2', 'Store buffer|store forwarding|store-to-load forwarding:0.3',
    'Hazard detection unit:0.8', 'Compiler scheduling:0.3', 'Value prediction:0.1', 'Control dependence:0.2', 'Name dependence:0.2',
  ]),

  q('Name a component inside a CPU', 'Computer architecture', 'easy', [
    'ALU|arithmetic logic unit:55', 'Control unit|cu:35', 'Registers|register:35', 'Cache|cpu cache:25', 'Program counter|pc|instruction pointer:15',
    'L1 cache|l1:6', 'L2 cache|l2:3', 'L3 cache|l3|last level cache|llc:3', 'FPU|floating point unit:8', 'MMU|memory management unit:5',
    'TLB|translation lookaside buffer:4', 'Instruction register|ir|current instruction register:6', 'Instruction decoder|decoder|decode unit:5',
    'Branch predictor|branch prediction unit:4', 'Clock|clock generator|cpu clock:5', 'Register file:3', 'Accumulator:3',
    'MAR|memory address register:4', 'MDR|memory data register|mbr|memory buffer register:4', 'Stack pointer|sp:2',
    'Status register|flags register|flag register|psw|program status word:2', 'Bus interface unit|biu:1', 'Load/store unit|load store unit|lsu:1',
    'AGU|address generation unit:0.5', 'Reorder buffer|rob:0.8', 'Reservation station:0.5', 'Prefetcher|hardware prefetcher:0.5',
    'Instruction queue|instruction buffer|prefetch queue:0.5', 'Microcode ROM|microcode|control store:0.5', 'Barrel shifter|shifter:0.5',
    'Multiplexer|mux:0.5', 'Branch target buffer|btb:0.4', 'Micro-op cache|uop cache|decoded icache:0.3', 'Retirement unit|commit unit:0.2',
    'Integer multiplier|multiplier:0.3', 'Divider|integer divider:0.2', 'Vector unit|simd unit|avx unit:0.5', 'Write buffer|store buffer:0.3',
    'Execution unit|functional unit:1', 'Scheduler|instruction scheduler|dispatch unit:0.3', 'Fetch unit|instruction fetch unit:0.5',
    'Return stack buffer|return address stack:0.2', 'Local APIC|apic|interrupt controller:0.2', 'Memory controller|integrated memory controller|imc:0.5',
    'Page table walker|page walker:0.1', 'Physical register file:0.1', 'Loop stream detector|loop buffer:0.1', 'Cores|core:2',
    'Thermal sensor|digital thermal sensor:0.1', 'Ring bus|interconnect:0.1', 'Instruction cache|icache|i-cache:1', 'Data cache|dcache|d-cache:1',
  ]),

  q('Name a C++ standard library header', 'C and C++', 'medium', [
    '<iostream>|iostream:60', '<vector>|vector:45', '<string>|string:30', '<algorithm>|algorithm:20', '<map>|map:15', '<cmath>|cmath:10',
    '<memory>|memory:8', '<unordered_map>|unordered_map:6', '<set>|set:5', '<fstream>|fstream:5', '<sstream>|sstream:4', '<iomanip>|iomanip:3',
    '<cstdio>|cstdio:4', '<cstdlib>|cstdlib:4', '<cstring>|cstring:3', '<array>|array:3', '<list>|list:3', '<queue>|queue:3', '<stack>|stack:3',
    '<deque>|deque:2', '<utility>|utility:2', '<functional>|functional:2', '<thread>|thread:3', '<mutex>|mutex:2', '<chrono>|chrono:2',
    '<atomic>|atomic:1.5', '<bits/stdc++.h>|bits/stdc++.h|stdc++.h:4', '<numeric>|numeric:1', '<iterator>|iterator:1', '<tuple>|tuple:1',
    '<optional>|optional:1', '<variant>|variant:1', '<any>|any:0.5', '<random>|random:1.5', '<regex>|regex:1', '<filesystem>|filesystem:1',
    '<limits>|limits:1', '<climits>|climits:1', '<cstdint>|cstdint:1', '<cassert>|cassert:1', '<cctype>|cctype:0.5', '<ctime>|ctime:0.5',
    '<exception>|exception:0.5', '<stdexcept>|stdexcept:0.5', '<typeinfo>|typeinfo:0.3', '<type_traits>|type_traits:0.5', '<initializer_list>|initializer_list:0.3',
    '<bitset>|bitset:0.8', '<complex>|complex:0.3', '<valarray>|valarray:0.2', '<forward_list>|forward_list:0.3', '<unordered_set>|unordered_set:1',
    '<condition_variable>|condition_variable:0.5', '<future>|future:0.5', '<shared_mutex>|shared_mutex:0.2', '<semaphore>|semaphore:0.2', '<latch>|latch:0.1',
    '<barrier>|barrier:0.1', '<stop_token>|stop_token:0.05', '<span>|span:0.5', '<ranges>|ranges:0.5', '<concepts>|concepts:0.3', '<coroutine>|coroutine:0.3',
    '<format>|format:0.5', '<numbers>|numbers:0.1', '<bit>|bit:0.2', '<compare>|compare:0.2', '<source_location>|source_location:0.1', '<version>|version:0.05',
    '<expected>|expected:0.2', '<print>|print:0.3', '<generator>|generator:0.1', '<mdspan>|mdspan:0.1', '<flat_map>|flat_map:0.2', '<flat_set>|flat_set:0.1',
    '<stacktrace>|stacktrace:0.1', '<spanstream>|spanstream:0.05', '<stdfloat>|stdfloat:0.05', '<inplace_vector>|inplace_vector:0.05', '<hive>|hive:0.02',
    '<linalg>|linalg:0.02', '<text_encoding>|text_encoding:0.02', '<debugging>|debugging:0.01', '<rcu>|rcu:0.01', '<hazard_pointer>|hazard_pointer:0.01',
    '<simd>|simd:0.02', '<contracts>|contracts:0.01', '<scoped_allocator>|scoped_allocator:0.05', '<memory_resource>|memory_resource:0.1', '<new>|new:0.2',
    '<locale>|locale:0.1', '<codecvt>|codecvt:0.1', '<charconv>|charconv:0.2', '<string_view>|string_view:0.5', '<system_error>|system_error:0.1',
    '<ratio>|ratio:0.1', '<typeindex>|typeindex:0.05', '<execution>|execution:0.2', '<istream>|istream:0.3', '<ostream>|ostream:0.3', '<ios>|ios:0.2',
    '<iosfwd>|iosfwd:0.05', '<streambuf>|streambuf:0.05', '<syncstream>|syncstream:0.05', '<strstream>|strstream:0.02', '<cfloat>|cfloat:0.1',
    '<cstddef>|cstddef:0.2', '<csignal>|csignal:0.05', '<csetjmp>|csetjmp:0.05', '<cstdarg>|cstdarg:0.05', '<cwchar>|cwchar:0.05', '<cwctype>|cwctype:0.02',
    '<clocale>|clocale:0.02', '<cerrno>|cerrno:0.05', '<cfenv>|cfenv:0.02', '<cinttypes>|cinttypes:0.05', '<cuchar>|cuchar:0.02',   ]),

  q('Name a function from the C standard library', 'C and C++', 'medium', [
    'printf:60', 'scanf:30', 'malloc:30', 'free:15', 'strlen:15', 'strcpy:10', 'strcmp:10', 'puts:6', 'gets:4', 'fopen:8', 'fclose:5',
    'fprintf:5', 'sprintf:5', 'snprintf:3', 'fgets:4', 'fputs:1', 'getchar:4', 'putchar:4', 'fread:3', 'fwrite:3', 'fscanf:2', 'sscanf:2',
    'calloc:4', 'realloc:4', 'memcpy:6', 'memset:4', 'memmove:1.5', 'memcmp:1', 'strcat:4', 'strncpy:2', 'strncmp:1.5', 'strncat:0.8',
    'strchr:1.5', 'strrchr:0.5', 'strstr:1.5', 'strtok:1.5', 'strdup:1', 'strspn:0.2', 'strcspn:0.3', 'strpbrk:0.2', 'strerror:0.5', 'strcoll:0.05',
    'strxfrm:0.05', 'atoi:5', 'atof:1', 'atol:0.5', 'strtol:1.5', 'strtoul:0.5', 'strtod:0.5', 'strtoll:0.2', 'rand:6', 'srand:3', 'abs:3',
    'labs:0.2', 'div:0.2', 'qsort:3', 'bsearch:0.8', 'exit:4', 'abort:1', 'atexit:0.5', 'system:1', 'getenv:0.8', 'sqrt:6', 'pow:5', 'sin:2',
    'cos:2', 'tan:1', 'atan2:0.5', 'exp:1', 'log:1', 'log10:0.3', 'floor:1.5', 'ceil:1.5', 'fabs:1', 'fmod:0.5', 'round:0.5', 'hypot:0.2',
    'time:2', 'clock:1', 'difftime:0.2', 'localtime:0.3', 'gmtime:0.2', 'mktime:0.2', 'strftime:0.5', 'asctime:0.1', 'ctime:0.2',
    'isalpha:1', 'isdigit:1', 'isspace:0.5', 'isupper:0.5', 'islower:0.5', 'isalnum:0.5', 'ispunct:0.2', 'toupper:1.5', 'tolower:1.5',
    'fseek:1', 'ftell:0.8', 'rewind:0.3', 'feof:1', 'ferror:0.3', 'fflush:1', 'setvbuf:0.1', 'setbuf:0.1', 'remove:0.3', 'rename:0.2',
    'tmpfile:0.1', 'tmpnam:0.05', 'perror:0.8', 'fgetc:0.8', 'fputc:0.5', 'getc:0.5', 'putc:0.3', 'ungetc:0.1', 'vprintf:0.2', 'vfprintf:0.1',
    'vsnprintf:0.2', 'setjmp|setjump|set jump:0.3', 'longjmp|longjump|long jump:0.3', 'signal:0.5', 'raise:0.2', 'assert:2', 'va_start:0.3', 'va_arg:0.3', 'va_end:0.2', 'va_copy:0.05',
    'aligned_alloc:0.1', 'quick_exit:0.02', 'at_quick_exit:0.01', 'thrd_create:0.05', 'mtx_lock:0.05', 'cnd_wait:0.02', 'call_once:0.02',
    'atomic_load:0.05', 'atomic_fetch_add:0.05', 'wcslen:0.05', 'mbstowcs:0.05', 'wctomb:0.02', 'mblen:0.02', 'setlocale:0.1', 'localeconv:0.02',
    'fegetround:0.01', 'feclearexcept:0.01', 'nan:0.02', 'isnan:0.2', 'isinf:0.1', 'fma:0.05', 'cbrt:0.05', 'erf:0.02', 'tgamma:0.02', 'lgamma:0.02',
    'nextafter:0.02', 'frexp:0.02', 'ldexp:0.02', 'modf:0.02', 'trunc:0.1', 'lround:0.02', 'copysign:0.02', 'fmax:0.1', 'fmin:0.1', 'imaxabs:0.01',
    'strtoimax:0.01', 'timespec_get:0.01', 'memccpy:0.02', 'strndup:0.05', 'memset_explicit:0.01', 'stdc_count_ones:0.01', 'ckd_add:0.01',
  ]),

  q('Name a C++ keyword or standard type', 'C and C++', 'medium', [
    'class:40', 'int:30', 'template:15', 'virtual:12', 'namespace:12', 'public:12', 'private:10', 'const:10', 'new:8', 'delete:6',
    'auto:8', 'return:8', 'void:6', 'struct:6', 'this:5', 'protected:4', 'nullptr:4', 'constexpr:4', 'static:4', 'using:4',
    'typename:3', 'friend:3', 'operator:3', 'bool:3', 'if:3', 'for:3', 'while:2', 'try:2', 'catch:2', 'throw:2', 'explicit:1.5',
    'inline:1.5', 'mutable:1', 'noexcept:1.5', 'decltype:1', 'static_cast:2', 'dynamic_cast:1.5', 'reinterpret_cast:1.5', 'const_cast:1',
    'typeid:0.5', 'enum:2', 'union:1', 'sizeof:1.5', 'concept:0.8', 'requires:0.5', 'co_await:0.5', 'co_yield:0.3', 'co_return:0.3',
    'consteval:0.5', 'constinit:0.3', 'char8_t:0.2', 'char16_t:0.2', 'char32_t:0.2', 'wchar_t:0.3', 'alignas:0.2', 'alignof:0.2',
    'static_assert:0.5', 'thread_local:0.3', 'volatile:0.8', 'extern:0.8', 'goto:0.8', 'register:0.2', 'export:0.3', 'asm:0.2',
    'true:1', 'false:1', 'switch:1', 'case:0.8', 'default:0.5', 'break:0.8', 'continue:0.5', 'do:0.5', 'else:0.8', 'char:1.5',
    'float:1', 'double:1.5', 'long:0.8', 'short:0.5', 'signed:0.3', 'unsigned:0.8', 'and:0.2', 'or:0.2', 'not:0.2', 'xor:0.1',
    'bitand:0.05', 'bitor:0.05', 'compl:0.05', 'and_eq:0.05', 'or_eq:0.05', 'xor_eq:0.05', 'not_eq:0.05', 'typedef:0.8',
  ]),

  q('Name an x86 instruction mnemonic', 'Assembly', 'hard', [
    'MOV:60', 'ADD:25', 'JMP:25', 'PUSH:15', 'POP:12', 'CALL:12', 'RET:10', 'SUB:10', 'CMP:10', 'NOP:8', 'XOR:6', 'JE|jz:6',
    'JNE|jnz:5', 'INC:5', 'DEC:4', 'MUL:4', 'IMUL:2', 'DIV:3', 'IDIV:1', 'LEA:4', 'AND:3', 'OR:2', 'NOT:1', 'NEG:0.5', 'SHL|sal:2',
    'SHR:1.5', 'SAR:0.5', 'ROL:0.5', 'ROR:0.5', 'TEST:2', 'INT:3', 'SYSCALL:3', 'HLT:2', 'LOOP:1', 'CMOV|cmovcc|cmove:0.5', 'XCHG:1',
    'CPUID:1', 'RDTSC:0.8', 'MOVZX:0.5', 'MOVSX|movsxd:0.5', 'LEAVE:0.5', 'ENTER:0.3', 'ADC:0.3', 'SBB:0.2', 'BSF:0.2', 'BSR:0.2',
    'POPCNT:0.5', 'LZCNT:0.2', 'TZCNT:0.2', 'CMPXCHG:0.5', 'CLI:0.5', 'STI:0.3', 'IRET|iretq:0.3', 'IN:0.3', 'OUT:0.3', 'PUSHF|pushfq:0.2',
    'POPF|popfq:0.1', 'SETE|setcc|setz:0.2', 'JG:0.5', 'JL:0.5', 'JGE:0.3', 'JLE:0.3', 'JA:0.2', 'JB:0.2', 'CDQ:0.2', 'CQO:0.1', 'CBW:0.1',
    'BSWAP:0.2', 'MFENCE:0.2', 'LFENCE:0.1', 'SFENCE:0.1', 'PAUSE:0.1', 'UD2:0.1', 'SYSENTER:0.1', 'RDRAND:0.1', 'AESENC:0.1', 'PXOR:0.1',
    'MOVAPS:0.1', 'ADDPS:0.1', 'VADDPS:0.05', 'MOVSB|movs|movsd:0.2', 'STOSB|stos:0.1', 'LODSB|lods:0.1', 'SCASB|scas:0.1', 'CLFLUSH:0.1',
    'PREFETCHT0|prefetch:0.1', 'RDMSR:0.1', 'WRMSR:0.1', 'INVLPG:0.1', 'LGDT:0.1', 'LIDT:0.1', 'VMCALL:0.05', 'XADD:0.1', 'BT:0.1', 'CLC:0.1', 'STC:0.1', 'CLD:0.1', 'STD:0.1', 'FLD:0.1', 'FSTP:0.1',
  ]),

  q('Name an x86-64 register', 'Assembly', 'hard', [
    'RAX:30', 'EAX:25', 'AX:6', 'AL:5', 'AH:2', 'RBX:8', 'EBX:6', 'BX:2', 'BL:1', 'BH:0.5', 'RCX:6', 'ECX:5', 'CX:1.5', 'CL:1', 'CH:0.3',
    'RDX:5', 'EDX:4', 'DX:1.5', 'DL:0.8', 'DH:0.3', 'RSP|stack pointer:12', 'ESP:4', 'SP:1', 'SPL:0.05', 'RBP|base pointer|frame pointer:8', 'EBP:4',
    'BP:0.5', 'BPL:0.05', 'RIP|instruction pointer:8', 'EIP:3', 'IP:0.5', 'RSI:4', 'ESI:2', 'SI:0.5', 'SIL:0.05', 'RDI:4', 'EDI:2', 'DI:0.5', 'DIL:0.05',
    'R8:3', 'R8D:0.3', 'R8W:0.1', 'R8B:0.1', 'R9:1.5', 'R10:1', 'R11:0.8', 'R12:0.8', 'R13:0.5', 'R14:0.5', 'R15:0.8', 'R9D:0.1', 'R10D:0.05',
    'R11D:0.05', 'R12D:0.05', 'R13D:0.05', 'R14D:0.05', 'R15D:0.05', 'RFLAGS|flags:3', 'EFLAGS:1.5', 'CS:0.8', 'DS:0.8', 'SS:0.5', 'ES:0.5', 'FS:1',
    'GS:1', 'CR0:0.5', 'CR2:0.2', 'CR3:0.8', 'CR4:0.2', 'CR8:0.05', 'XMM0|xmm|xmm registers:2', 'XMM1:0.3', 'XMM15:0.1', 'XMM31:0.02',
    'YMM0|ymm|ymm registers:0.5', 'ZMM0|zmm|zmm registers:0.3', 'ST0|st(0)|x87 registers:0.2', 'MM0|mmx registers|mm registers:0.1',
    'DR7|dr0|debug registers:0.1', 'K0|opmask registers|k1:0.05', 'MXCSR:0.05', 'GDTR:0.05', 'IDTR:0.05', 'TR|task register:0.05', 'LDTR:0.05',
    'EFER:0.02', 'XCR0:0.02', 'IA32_LSTAR|lstar:0.01', 'FS_BASE|fsbase:0.02', 'GS_BASE|gsbase|kernel_gs_base:0.02', 'TSC|time stamp counter:0.1',
    'PKRU:0.01', 'TMM0|amx tile registers:0.01', 'BND0|mpx bounds registers:0.01', 'SSP|shadow stack pointer:0.01',
  ]),

  q('Name a CPU cache concept or term', 'Memory', 'medium', [
    'Cache hit|hit:30', 'Cache miss|miss:30', 'Cache line|cache block|line|block:15', 'Write-back|write back:10', 'Write-through|write through:10',
    'Direct-mapped|direct mapped:8', 'Set-associative|set associative|n-way set associative:8', 'Fully associative:5', 'LRU|least recently used:6',
    'Tag:5', 'Index:3', 'Offset|block offset:3', 'Dirty bit:4', 'Valid bit:3', 'Compulsory miss|cold miss:3', 'Capacity miss:3', 'Conflict miss:3',
    'Coherence miss:0.5', 'Spatial locality:4', 'Temporal locality:4', 'Locality|principle of locality:2', 'MESI:3', 'MOESI:0.8', 'MSI:0.8',
    'MESIF:0.3', 'Cache coherence|coherence:3', 'Snooping|bus snooping|snoopy protocol:1.5', 'Directory-based coherence|directory protocol:0.8',
    'False sharing:2', 'Prefetching|prefetch:2', 'Victim cache:1', 'Inclusive cache|inclusive:0.8', 'Exclusive cache|exclusive:0.5',
    'Write-allocate|write allocate:1', 'No-write-allocate|write-around|write no allocate:0.5', 'Eviction|cache eviction:1.5', 'Replacement policy:1',
    'Hit rate|hit ratio:2', 'Miss rate:1.5', 'Miss penalty:1.5', 'AMAT|average memory access time:1', 'Cache thrashing|thrashing:1',
    'Non-blocking cache|lockup-free cache:0.3', 'MSHR|miss status holding register:0.1', 'Way prediction:0.1', 'Write buffer:0.5',
    'Cache flush|flush:0.5', 'Invalidation|invalidate:0.5', 'Multilevel cache|cache hierarchy:1', 'Critical word first|early restart:0.1',
    'Hit time:0.5', 'Cache associativity|associativity|ways:1', 'Pseudo-LRU|plru|tree plru:0.2', 'Cache-oblivious algorithm:0.1', 'Sector cache|subblock:0.05',
    'Virtually indexed physically tagged|vipt:0.3', 'Write combining:0.1', 'Memory wall:0.1', 'Cache warming|warm cache:0.2', 'Victim buffer:0.05',
  ]),

  q('Name a type of computer memory or storage technology', 'Memory', 'easy', [
    'RAM|random access memory:45', 'DRAM:20', 'SRAM:15', 'ROM|read only memory:20', 'SSD|solid state drive:20', 'HDD|hard disk|hard drive|hard disk drive:20',
    'Flash memory|flash:10', 'Cache:8', 'Registers|register:5', 'EEPROM:6', 'EPROM:4', 'PROM:3', 'DDR SDRAM|ddr|ddr4|ddr5|ddr3:6', 'SDRAM:3',
    'NAND flash|nand:3', 'NOR flash|nor:1.5', 'Magnetic tape|tape:4', 'Optical disc|cd|dvd|blu-ray|cd-rom:4', 'Floppy disk|floppy:3',
    'Magnetic-core memory|core memory|magnetic core:1', 'HBM|high bandwidth memory:1', 'GDDR|gddr6|gddr6x:1', 'LPDDR|lpddr5:0.5', 'VRAM|video ram:2',
    'NVMe|nvme ssd:2', 'Optane|3d xpoint:0.5', 'MRAM|magnetoresistive ram:0.3', 'FeRAM|fram|ferroelectric ram:0.2', 'Phase-change memory|pcm|pram:0.2',
    'ReRAM|rram|resistive ram:0.1', 'NVRAM|non-volatile ram:0.5', 'eDRAM:0.1', 'Drum memory|magnetic drum:0.3', 'Delay-line memory|delay line memory|mercury delay line:0.2',
    'Williams tube:0.1', 'Punched card|punch card|punched cards:0.5', 'Punched tape|paper tape:0.2', 'Bubble memory|magnetic bubble memory:0.1',
    'SD card|microsd:1', 'USB flash drive|usb stick|thumb drive:1', 'Virtual memory|swap:1', 'CMOS memory|cmos ram|nvram cmos:0.1', 'Twistor memory:0.02',
    'SRAM cache:0.01', 'Content-addressable memory|cam|tcam:0.3', 'Rambus|rdram:0.1', 'Shingled magnetic recording|smr:0.05', 'Holographic storage:0.05',
  ]),

  q('Name a C or POSIX function for working with memory', 'C and C++', 'medium', [
    'malloc:60', 'free:35', 'calloc:15', 'realloc:15', 'memcpy:15', 'memset:10', 'memmove:4', 'memcmp:3', 'mmap:4', 'munmap:1.5',
    'alloca:1', 'aligned_alloc:0.8', 'posix_memalign:0.5', 'memalign:0.3', 'brk:0.8', 'sbrk:1', 'mprotect:0.5', 'mlock:0.2', 'munlock:0.1',
    'madvise:0.2', 'memchr:0.5', 'strdup:0.5', 'strndup:0.2', 'memccpy:0.1', 'memset_explicit|explicit_bzero:0.1', 'bzero:0.3', 'bcopy:0.1',
    'valloc:0.1', 'pvalloc:0.05', 'malloc_usable_size:0.05', 'mallopt:0.05', 'free_sized:0.05', 'shm_open:0.2', 'shmget:0.2', 'shmat:0.1',
    'msync:0.1', 'mremap:0.1', 'memfd_create:0.05', 'mincore:0.05', 'reallocarray:0.05',
  ]),

  q('Name a computer bus or interconnect', 'Computer architecture', 'medium', [
    'USB:40', 'PCIe|pci express:30', 'SATA:20', 'PCI:8', 'I2C|i²c|iic:6', 'SPI:5', 'UART:4', 'Thunderbolt:5', 'AGP:2', 'ISA bus|isa:2',
    'IDE|pata|ata|parallel ata:3', 'SCSI:2', 'SAS|serial attached scsi:1', 'CAN bus|can:2', 'NVMe:3', 'HyperTransport:0.5', 'QPI|quickpath interconnect:0.5',
    'UPI|ultra path interconnect:0.2', 'Infinity Fabric:0.5', 'NVLink:1', 'CXL|compute express link:0.5', 'AXI:0.5', 'AHB:0.2', 'APB:0.2',
    'AMBA:0.3', 'Wishbone:0.1', 'Front-side bus|fsb:1', 'DMI|direct media interface:0.2', 'FireWire|ieee 1394:1', 'LPC|low pin count:0.1',
    'SMBus:0.1', 'Address bus:2', 'Data bus:2', 'Control bus:1', 'Memory bus:0.8', 'System bus:1', 'VESA local bus|vlb:0.1', 'EISA:0.1',
    'MCA|micro channel:0.05', 'S-100 bus|s100:0.05', 'Unibus:0.05', 'VMEbus|vme:0.05', 'InfiniBand:0.5', '1-Wire|one wire:0.1', 'MIPI:0.1',
    'JTAG:0.3', 'HDMI:0.5', 'DisplayPort:0.3', 'CHI|amba chi:0.02', 'Omni-Path:0.02', 'UCIe:0.05', 'Mesh interconnect|ring bus:0.05',
  ]),

  q('Name a compiler optimization', 'Compilers', 'hard', [
    'Inlining|function inlining|inline expansion:30', 'Loop unrolling:25', 'Constant folding:20', 'Dead code elimination|dce:20', 'Constant propagation:8',
    'Common subexpression elimination|cse:8', 'Tail call optimization|tail call elimination|tco:8', 'Loop-invariant code motion|licm|loop invariant code motion|hoisting:5',
    'Strength reduction:4', 'Register allocation:4', 'Instruction scheduling:2', 'Vectorization|auto-vectorization|simd vectorization:4',
    'Loop fusion|loop jamming:1', 'Loop fission|loop distribution:0.5', 'Loop interchange:0.5', 'Loop tiling|loop blocking|tiling:0.8',
    'Peephole optimization:2', 'Copy propagation:1', 'Global value numbering|gvn|value numbering:0.5', 'Partial redundancy elimination|pre:0.3',
    'Scalar replacement of aggregates|sroa:0.2', 'Escape analysis:0.5', 'Devirtualization:0.5', 'Link-time optimization|lto:1',
    'Profile-guided optimization|pgo|feedback-directed optimization:1', 'Jump threading:0.2', 'Loop peeling:0.3', 'Software pipelining:0.3',
    'Return value optimization|rvo|copy elision|nrvo:1.5', 'Branch elimination|if-conversion:0.3', 'Code hoisting:0.2', 'Code sinking:0.1',
    'Algebraic simplification:0.5', 'Unreachable code elimination:0.5', 'Loop unswitching:0.2', 'Mem2reg|promote memory to register:0.2',
    'Interprocedural optimization|ipo:0.3', 'Function cloning|specialization:0.1', 'Bounds check elimination:0.2', 'Induction variable elimination:0.2',
    'Rematerialization:0.05', 'Instruction combining|instcombine:0.1', 'Sparse conditional constant propagation|sccp:0.1', 'Dead store elimination|dse:0.3',
    'Loop-invariant hoisting:0.01', 'Polyhedral optimization:0.05', 'Superoptimization:0.05', 'Basic block reordering|code layout:0.1', 'Tail duplication:0.05',
  ]),

  q('Name a synchronization primitive or technique', 'Concurrency', 'medium', [
    'Mutex|mutual exclusion lock:50', 'Semaphore:40', 'Lock:15', 'Spinlock|spin lock:10', 'Condition variable|condvar:8', 'Monitor:5',
    'Barrier:4', 'Read-write lock|rwlock|readers-writer lock|shared mutex:4', 'Atomic operations|atomics|atomic:4', 'Compare-and-swap|cas|compare and swap|cmpxchg:5',
    'Test-and-set|test and set|tas:3', 'Fetch-and-add|fetch and add|faa:1', 'Futex:1', 'Memory barrier|memory fence|fence:2',
    'Load-linked/store-conditional|ll/sc|ll sc|load linked store conditional:0.5', 'Binary semaphore:2', 'Counting semaphore:1', 'Critical section:2',
    'Latch|countdown latch:0.5', 'Event|event object:0.3', 'RCU|read-copy-update:0.5', 'Seqlock:0.2', 'Ticket lock:0.3', 'MCS lock:0.1',
    'Recursive mutex|reentrant lock|reentrant mutex:0.5', "Peterson's algorithm|peterson:1", "Dekker's algorithm|dekker:0.5", "Lamport's bakery algorithm|bakery algorithm:0.3",
    'Channel|channels:0.5', 'Future|promise:0.3', 'Transactional memory|stm|htm:0.2', 'Message passing:0.5', 'Rendezvous:0.1', 'Interrupt disabling|disable interrupts:0.3',
    'Double-checked locking:0.1', 'Hazard pointers:0.05', 'Lock-free|lock free:0.5', 'Wait-free:0.1', 'Thread join|join:0.3', 'Signal|signals:0.2',
  ]),

  q('Name a common bug or vulnerability in C programs', 'C and C++', 'medium', [
    'Buffer overflow:50', 'Memory leak:30', 'Null pointer dereference|null pointer|segfault|segmentation fault:25', 'Use-after-free|use after free:12',
    'Double free:8', 'Dangling pointer:8', 'Off-by-one error|off by one|off-by-one:8', 'Integer overflow:8', 'Stack overflow:5',
    'Format string vulnerability|format string attack|format string bug:3', 'Uninitialized variable|uninitialized memory|uninitialised variable:4',
    'Race condition:4', 'Heap overflow|heap buffer overflow:2', 'Out-of-bounds read|buffer over-read|buffer overread:2', 'Integer underflow:1',
    'Signedness bug|signed/unsigned mismatch|sign conversion:0.5', 'Data race:1', 'Deadlock:1', 'Wild pointer:0.3', 'Stack smashing:1',
    'TOCTOU|time-of-check to time-of-use:0.5', 'Strict aliasing violation|strict aliasing:0.3', 'Division by zero|divide by zero:1',
    'Missing null terminator|unterminated string:0.5', 'Returning address of local variable|returning pointer to local:0.3', 'Type confusion:0.3',
    'Undefined behavior|ub:1.5', 'Shift overflow|invalid shift:0.1', 'Unsequenced modification|sequence point violation|i = i++:0.1',
    'Memory corruption:1', 'Array index out of bounds|out of bounds:3', 'Integer truncation|truncation:0.2', 'Uncontrolled format string:0.05',
    'Heap spraying:0.05', 'Return-oriented programming|rop:0.1', 'Gets usage|gets:0.3', 'Mismatched malloc/free|mismatched free:0.1', 'Invalid free:0.2',
    'Misaligned access|unaligned access:0.1', 'Variable shadowing|shadowing:0.1', 'Missing break in switch|fallthrough:0.2', 'Assignment in condition|= instead of ==:0.3',
  ]),

  q('Name a digital logic circuit or building block', 'Digital logic', 'medium', [
    'Flip-flop|flip flop:40', 'Multiplexer|mux:25', 'Adder:15', 'Full adder:12', 'Half adder:12', 'Latch:10', 'Register:8',
    'Decoder:8', 'Encoder:5', 'Demultiplexer|demux:6', 'Counter:6', 'Shift register:5', 'D flip-flop|d-flip-flop|d flip flop:4',
    'JK flip-flop|jk flip flop:3', 'T flip-flop|t flip flop|toggle flip-flop:2', 'SR latch|sr flip-flop|rs latch:3', 'D latch:1',
    'Ripple-carry adder|ripple carry adder:2', 'Carry-lookahead adder|carry lookahead adder|cla:1.5', 'Comparator|magnitude comparator:2',
    'ALU:3', 'Priority encoder:0.8', 'Barrel shifter:0.5', 'Carry-save adder:0.3', 'Wallace tree|wallace multiplier:0.3', 'Booth multiplier|booth encoding:0.3',
    'Array multiplier|multiplier:1', 'Tri-state buffer|tristate buffer:0.5', 'Ring counter:0.3', 'Johnson counter:0.2', 'Ripple counter:0.3',
    'Clock divider|frequency divider:0.2', 'Finite state machine|fsm|state machine:2', 'Parity generator|parity checker:0.3', 'Carry-select adder:0.2',
    'Kogge-Stone adder:0.1', 'Subtractor|half subtractor|full subtractor:1', 'Linear feedback shift register|lfsr:0.3', 'Seven-segment decoder|bcd to 7 segment:0.3',
    'SRAM cell|6t cell:0.1', 'PLA|programmable logic array:0.2', 'Look-up table|lut:0.2', 'Schmitt trigger:0.2', 'Crossbar switch|crossbar:0.1',
    'Arbiter:0.1', 'Synchronizer|two flip-flop synchronizer:0.05', 'Mealy machine:0.3', 'Moore machine:0.3', 'Gray code counter:0.05',
  ]),

  q('Name a graph algorithm', 'Algorithms', 'medium', [
    "Dijkstra's algorithm|dijkstra|dijkstras:45", 'Breadth-first search|bfs|breadth first search:35', 'Depth-first search|dfs|depth first search:30',
    'A*|a star|a-star:12', 'Bellman-Ford|bellman ford:10', 'Floyd-Warshall|floyd warshall|floyd:6', "Kruskal's algorithm|kruskal:8", "Prim's algorithm|prim:8",
    'Topological sort|topological sorting|toposort:5', "Tarjan's algorithm|tarjan|tarjan scc:2", "Kosaraju's algorithm|kosaraju:1", 'Ford-Fulkerson|ford fulkerson:2',
    'Edmonds-Karp|edmonds karp:1', "Dinic's algorithm|dinic|dinitz:0.5", "Johnson's algorithm|johnson:0.5", "Borůvka's algorithm|boruvka:0.3",
    'Hopcroft-Karp|hopcroft karp:0.3', 'Hungarian algorithm|kuhn-munkres:0.5', "Kahn's algorithm|kahn:0.8", "Hierholzer's algorithm|hierholzer:0.2",
    "Fleury's algorithm|fleury:0.2", 'Bron-Kerbosch|bron kerbosch:0.1', 'PageRank:0.5', 'Push-relabel|preflow push:0.1', 'Iterative deepening|iddfs:0.3',
    'Bidirectional search:0.2', "Karger's algorithm|karger|karger min cut:0.2", 'Stoer-Wagner:0.05', 'Union-find|disjoint set union|dsu:0.3',
    'Bipartite check|bipartiteness test|two-coloring:0.2', 'Cycle detection:0.3', 'Greedy coloring|welsh-powell:0.1', "Chu-Liu/Edmonds' algorithm|edmonds algorithm:0.05",
    'Shortest path faster algorithm|spfa:0.1', 'Lowest common ancestor|lca|binary lifting:0.2', 'Euler tour technique:0.05', 'Christofides algorithm|christofides:0.1',
    "Yen's algorithm|yen:0.05", 'Contraction hierarchies:0.05', 'Louvain method|louvain:0.05', 'Minimum spanning tree|mst:0.01',
  ]),

  q('Name a Linux command-line tool', 'Tools', 'easy', [
    'ls:50', 'cd:40', 'grep:25', 'cat:20', 'sudo:15', 'cp:12', 'mv:10', 'rm:12', 'mkdir:10', 'chmod:8', 'pwd:6', 'echo:6', 'touch:5',
    'find:6', 'sed:4', 'awk:4', 'ps:4', 'top:4', 'htop:3', 'kill:3', 'man:4', 'ssh:5', 'vim|vi:5', 'nano:4', 'curl:4', 'wget:3', 'tar:3',
    'chown:2', 'less:2', 'more:1', 'head:2', 'tail:2', 'sort:1.5', 'uniq:0.8', 'wc:1', 'diff:1.5', 'gcc:2', 'make:2', 'gdb:1.5', 'strace:0.8',
    'ltrace:0.2', 'valgrind:0.8', 'objdump:0.5', 'readelf:0.3', 'nm:0.3', 'ldd:0.3', 'file:0.5', 'xargs:0.5', 'tee:0.5', 'cut:0.5', 'tr:0.3',
    'df:1', 'du:1', 'free:0.8', 'mount:0.8', 'umount:0.3', 'ln:0.8', 'dd:0.8', 'lsof:0.5', 'netstat:0.8', 'ss:0.3', 'ip:0.5', 'ifconfig:1',
    'ping:2', 'traceroute:0.5', 'nc|netcat:0.5', 'tmux:1', 'screen:0.3', 'watch:0.3', 'which:0.5', 'whoami:1', 'uname:0.5', 'crontab:0.3',
    'systemctl:1', 'journalctl:0.3', 'dmesg:0.3', 'lscpu:0.2', 'lsblk:0.2', 'perf:0.3', 'time:0.2', 'jq:0.3', 'rsync:0.5', 'scp:0.5',
    'zip:0.3', 'unzip:0.3', 'gzip:0.3', 'emacs:0.8', 'git:3', 'apt|apt-get:2', 'pacman:0.5', 'clear:1', 'history:0.5', 'neofetch:0.5',
    'hexdump:0.2', 'xxd:0.2', 'strings:0.2', 'tree:0.3', 'stat:0.1', 'nohup:0.1', 'nice:0.1', 'bc:0.1', 'cal:0.1', 'date:0.3', 'shutdown:0.3', 'reboot:0.3', 'killall:0.2', 'pkill:0.2', 'yes:0.1',
  ]),

  q('Name a Linux system call', 'Systems', 'hard', [
    'read:30', 'write:30', 'fork:25', 'open:20', 'close:12', 'exec|execve:15', 'exit|exit_group:8', 'wait|waitpid|wait4:6', 'mmap:6',
    'kill:4', 'pipe|pipe2:4', 'brk:2', 'ioctl:2', 'dup|dup2|dup3:2', 'getpid:3', 'socket:3', 'bind:1', 'listen:1', 'accept|accept4:1',
    'connect:1', 'send|sendto|sendmsg:0.8', 'recv|recvfrom|recvmsg:0.8', 'select|pselect6:0.8', 'poll|ppoll:0.5', 'epoll_wait|epoll_pwait:0.5',
    'epoll_create|epoll_create1:0.3', 'epoll_ctl:0.3', 'clone|clone3:1', 'futex:0.5', 'nanosleep:0.3', 'stat|newfstatat|statx:0.8', 'fstat:0.3',
    'lstat:0.2', 'lseek:0.5', 'chdir:0.3', 'mkdir:0.5', 'rmdir:0.2', 'unlink|unlinkat:0.3', 'rename|renameat2:0.2', 'chmod|fchmod:0.3',
    'chown|fchown:0.2', 'getuid:0.3', 'setuid:0.2', 'munmap:0.3', 'mprotect:0.3', 'madvise:0.1', 'openat:0.3', 'ptrace:0.5', 'reboot:0.1',
    'sync:0.1', 'fsync:0.2', 'umask:0.1', 'uname:0.1', 'gettimeofday:0.2', 'clock_gettime:0.2', 'sched_yield:0.2', 'io_uring_setup|io_uring_enter|io_uring_register:0.2',
    'prctl:0.1', 'arch_prctl:0.05', 'getrandom:0.1', 'pread64|pread:0.1', 'pwrite64|pwrite:0.1', 'readv:0.1', 'writev:0.1', 'vfork:0.2',
    'rt_sigaction|sigaction:0.3', 'rt_sigreturn|sigreturn:0.1', 'tgkill:0.05', 'set_tid_address:0.05', 'mount:0.2', 'umount2|umount:0.1', 'chroot:0.2',
    'pivot_root:0.05', 'getppid:0.2', 'setsid:0.1', 'getcwd:0.1', 'sendfile:0.1', 'splice:0.05', 'shmget:0.1', 'eventfd|eventfd2:0.05', 'inotify_init|inotify_add_watch:0.05', 'bpf:0.1', 'seccomp:0.05', 'unshare:0.05', 'setns:0.05',
  ]),

  q('Name a file system', 'Systems', 'medium', [
    'NTFS:40', 'FAT32:35', 'ext4:30', 'exFAT:10', 'APFS:8', 'FAT|fat16|fat12:6', 'ext3:4', 'ext2:3', 'HFS+|hfs plus|mac os extended:4',
    'Btrfs|butter fs|b-tree file system:4', 'ZFS:4', 'XFS:2', 'NFS|network file system:2', 'tmpfs:1', 'procfs|proc|/proc:1', 'sysfs:0.5',
    'ReiserFS|reiser4:0.5', 'JFS:0.3', 'F2FS:0.5', 'ISO 9660|iso9660:0.5', 'UDF:0.3', 'ReFS:0.5', 'bcachefs:0.3', 'SquashFS:0.3',
    'OverlayFS|overlay:0.3', 'HAMMER|hammer2:0.05', 'UFS|unix file system:0.3', 'FFS|berkeley fast file system:0.1', 'Minix file system|minix fs:0.1',
    'HFS|hierarchical file system:0.5', 'devtmpfs:0.05', 'ramfs:0.1', 'FUSE|sshfs:0.3', 'CIFS|smb:0.3', 'GlusterFS:0.05', 'Ceph|cephfs:0.1',
    'Lustre:0.05', 'HDFS:0.2', 'GFS|google file system:0.1', 'VFAT:0.2', 'JFFS2:0.05', 'YAFFS:0.05', 'UBIFS:0.05', 'EROFS:0.05', 'cgroupfs|cgroup:0.05', 'debugfs:0.05', 'NILFS:0.05', 'OCFS2:0.02', 'VMFS:0.05', 'Plan 9 9P|9p:0.05', 'BeFS|be file system:0.05',
  ]),

  q('Name a way to represent numbers or characters in binary', 'Data representation', 'medium', [
    "Two's complement|twos complement:40", 'IEEE 754|ieee-754|floating point:30', 'ASCII:25', 'UTF-8|utf8:20', 'Unsigned binary|unsigned integer|binary:10',
    "One's complement|ones complement:10", 'Sign-magnitude|sign and magnitude|signed magnitude:8', 'Hexadecimal|hex:8', 'BCD|binary-coded decimal|binary coded decimal:6',
    'Fixed point|fixed-point:5', 'Gray code:4', 'Octal:3', 'Unicode:6', 'UTF-16|utf16:3', 'UTF-32|utf32|ucs-4:1', 'Double precision|double|float64|binary64:3',
    'Single precision|float|float32|binary32:3', 'Half precision|fp16|float16|binary16:1', 'bfloat16|bf16:0.8', 'Excess-K|offset binary|biased representation|excess-3:1',
    'EBCDIC:1', 'Base64:2', 'Big-endian|big endian:1.5', 'Little-endian|little endian:1.5', 'Extended precision|x87 80-bit|long double:0.3',
    'Quadruple precision|float128|binary128:0.2', 'Decimal floating point|decimal64|decimal128:0.1', 'Posit|unum:0.1', 'FP8|e4m3|e5m2:0.1',
    'Zigzag encoding|zigzag:0.05', 'Varint|leb128|vlq:0.1', 'Run-length encoding|rle:0.3', 'UCS-2:0.1', 'ISO 8859-1|latin-1:0.3',
    'Windows-1252|cp1252:0.05', 'Morse code:0.3', 'Balanced ternary:0.1', 'Negabinary|base -2:0.05', 'Johnson code:0.02', 'One-hot encoding|one-hot:0.3',
    'Thermometer code|unary coding|unary:0.1', 'Packed BCD:0.05', 'Hamming code:0.3', 'Manchester encoding|manchester code:0.1', 'Bit field|bitfield:0.1', 'Denormal numbers|subnormal|denormals:0.1',
  ]),
];

// More questions, kept in their own files.
for (const file of ['./questions-2', './questions-3']) {
  for (const x of require(file)) {
    const question = q(x.prompt, x.category, x.difficulty, x.answers);
    const pin = question.answers.find((a) => a.answer === x.pinned);
    if (!pin) throw new Error(`Pinned answer "${x.pinned}" not found in "${x.prompt}"`);
    pin.pinned = true;
    questions.push(question);
  }
}

// The big question bank (data/bank/*.js), in a compact format:
//   { p: prompt, c: category, d: difficulty, pin: 'O(1) answer', rule?: 'prime'|...,
//     a: 'Most common|alias; Next answer; ...; Rarest', info?: { answer: 'sentence' } }
// Answers are listed from most to least common; weights follow from the order.
const fs = require('node:fs');
const path = require('node:path');
const bankDir = path.join(__dirname, 'bank');
for (const file of fs.readdirSync(bankDir).filter((f) => f.endsWith('.js')).sort()) {
  for (const x of require(path.join(bankDir, file))) {
    const list = x.a.split(';').map((t) => t.trim()).filter(Boolean);
    const answers = list.map((t, i) => {
      const [answer, ...aliases] = t.split('|').map((v) => v.trim()).filter(Boolean);
      return { answer, aliases, weight: Math.max(0.02, Math.round(60 * 0.88 ** i * 100) / 100) };
    });
    const pin = answers.find((a) => a.answer === x.pin);
    if (!pin) throw new Error(`${file}: pinned answer "${x.pin}" not found in "${x.p}"`);
    pin.pinned = true;
    for (const [name, text] of Object.entries(x.info || {})) {
      const a = answers.find((y) => y.answer === name);
      if (!a) throw new Error(`${file}: explanation for unknown answer "${name}" in "${x.p}"`);
      a.info = text;
    }
    if (questions.some((y) => y.prompt === x.p)) throw new Error(`${file}: duplicate prompt "${x.p}"`);
    const question = { prompt: x.p, category: x.c, difficulty: x.d, answers };
    if (x.rule) question.rule = x.rule;
    questions.push(question);
  }
}

// Merge the extra answer lists (kept in separate files so they are easy to extend).
const extras = {};
for (const file of ['./extra-answers-1', './extra-answers-2', './extra-answers-3', './extra-answers-4', './extra-answers-5', './extra-answers-6']) {
  for (const [prompt, list] of Object.entries(require(file))) extras[prompt] = [...(extras[prompt] || []), ...list];
}
for (const question of questions) {
  const more = extras[question.prompt];
  if (more) question.answers.push(...q('', '', '', more).answers);
}
// One-sentence explanations shown in the answer list after a dive.
const info = require('./answer-info');
for (const question of questions) {
  for (const [name, text] of Object.entries(info[question.prompt] || {})) {
    const a = question.answers.find((x) => x.answer === name);
    if (!a) throw new Error(`Explanation for unknown answer "${name}" in "${question.prompt}"`);
    a.info = text;
  }
}
// The one answer per question that is always O(1).
const pinned = require('./pinned');
for (const question of questions) {
  if (question.answers.some((a) => a.pinned)) continue;
  const name = pinned[question.prompt];
  if (!name) throw new Error(`No pinned O(1) answer for "${question.prompt}"`);
  const a = question.answers.find((x) => x.answer === name);
  if (!a) throw new Error(`Pinned answer "${name}" not found in "${question.prompt}"`);
  a.pinned = true;
}
for (const prompt of Object.keys(extras)) {
  if (!questions.some((x) => x.prompt === prompt)) throw new Error(`Extra answers for unknown prompt: ${prompt}`);
}
// Answers approved from player suggestions on GitHub.
require('./community').applyCommunity(questions, require('./community.json'));

// Topic overrides.
const categories = require('./categories');
for (const [prompt, category] of Object.entries(categories)) {
  const question = questions.find((x) => x.prompt === prompt);
  if (!question) throw new Error(`Category override for unknown prompt: ${prompt}`);
  question.category = category;
}

module.exports = questions;
