'use strict';

/**
 * Sample question bank, loaded into the database the first time the server starts.
 *
 * Compact answer format: "Answer|alias|alias:weight"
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
      const [names, w] = s.split(':');
      const [answer, ...aliases] = names.split('|');
      return { answer, aliases, weight: Number(w) || 1 };
    }),
  };
}

module.exports = [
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

  q('Name an HTTP status code (the number)', 'Networking', 'easy', [
    '404:80', '200:60', '500:40', '403:25', '401:20', '301:15', '302:10', '418:12', '400:12', '503:10', '502:8',
    '201:6', '204:5', '304:5', '429:4', '100:3', '504:3', '409:2', '422:2', '405:2', '307:2', '308:1.5', '206:1',
    '101:1', '202:1', '410:1', '415:1', '408:1', '501:1', '412:0.5', '413:0.5', '414:0.4', '416:0.4', '417:0.3',
    '411:0.3', '406:0.5', '407:0.4', '402:0.8', '421:0.2', '423:0.2', '424:0.1', '425:0.1', '426:0.2', '428:0.2',
    '431:0.3', '451:0.8', '103:0.3', '102:0.2', '203:0.2', '205:0.2', '207:0.2', '208:0.1', '226:0.1', '300:0.5',
    '303:0.4', '305:0.2', '505:0.3', '506:0.1', '507:0.2', '508:0.1', '510:0.1', '511:0.2',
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

  q('Name a design pattern from the "Gang of Four" book', 'Software engineering', 'medium', [
    'Singleton:60', 'Factory method|factory:40', 'Observer:35', 'Strategy:20', 'Adapter:15', 'Decorator:15',
    'Builder:12', 'Abstract factory:10', 'Facade:8', 'Command:8', 'Iterator:8', 'Proxy:8', 'Prototype:5', 'Composite:5',
    'State:5', 'Template method:4', 'Visitor:5', 'Bridge:3', 'Mediator:3', 'Chain of responsibility:3', 'Flyweight:3',
    'Memento:2', 'Interpreter:2',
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

  q('Name a JavaScript framework or library', 'Web', 'easy', [
    'React|reactjs|react.js:60', 'Angular|angularjs:35', 'Vue|vue.js|vuejs:35', 'jQuery:25', 'Next.js|nextjs|next:15', 'Svelte:10',
    'Node.js|node|nodejs:12', 'Express|express.js:8', 'Ember|ember.js:3', 'Backbone|backbone.js:2', 'D3|d3.js:3', 'Three.js|threejs:3',
    'Lodash:3', 'Nuxt|nuxt.js:3', 'SolidJS|solid:2', 'Preact:1.5', 'Alpine.js|alpine:1', 'Remix:1', 'Astro:1.5', 'Gatsby:1',
    'Redux:3', 'RxJS:1', 'Axios:2', 'Moment.js|moment:1', 'Chart.js:1', 'Underscore|underscore.js:0.8', 'Knockout|knockout.js:0.5',
    'Meteor:0.8', 'Lit|lit-element:0.5', 'Qwik:0.5', 'htmx:1', 'Mithril:0.3', 'Aurelia:0.3', 'Polymer:0.3', 'Dojo|dojo toolkit:0.3',
    'MooTools:0.3', 'Prototype|prototype.js:0.2', 'Ext JS|extjs:0.3', 'Electron:1', 'React Native:2', 'Ionic:0.5', 'Hono:0.3',
    'Fastify:0.3', 'NestJS|nest:0.8', 'Koa:0.3', 'Hapi:0.2', 'Socket.IO|socket.io:0.8', 'TensorFlow.js:0.3', 'PixiJS|pixi.js:0.3',
    'Phaser:0.3', 'Babylon.js:0.3', 'GSAP:0.3', 'Zod:0.3', 'Zustand:0.3', 'MobX:0.3', 'Stimulus:0.2', 'Inferno:0.1', 'Marko:0.1',
    'Riot.js|riot:0.1', 'SvelteKit:0.5', 'Vite:0.5', 'Jest:0.8', 'Mocha:0.3', 'Leaflet:0.3', 'Highcharts:0.2', 'Immer:0.1', 'date-fns:0.2',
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

  q('Name a C keyword', 'Languages', 'hard', [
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
];
