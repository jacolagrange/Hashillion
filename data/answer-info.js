'use strict';

/**
 * One-sentence explanations, shown to players in the full answer list after a dive.
 * Keyed by prompt, then by the answer's exact name. Mostly for rare answers that
 * players may not know.
 */
module.exports = {
  'Name a sorting algorithm': {
    'Stalin sort': 'A joke algorithm that "sorts" a list by deleting every element that is out of order.',
    'Bogosort': 'Shuffles the list at random until it happens to be sorted; expected running time is O(n·n!).',
    'Sleep sort': 'Starts one thread per number that sleeps for that long and then prints it, so smaller numbers come out first.',
    'Miracle sort': 'Checks whether the list is sorted and, if not, waits for a miracle (such as a cosmic ray flipping bits) and checks again.',
    'Thanos sort': 'Removes a random half of the list until what is left is sorted.',
    'Spaghetti sort': 'An analog method: cut spaghetti rods to each value, stand them up and repeatedly take the tallest one.',
    'Timsort': 'A hybrid of merge sort and insertion sort that exploits existing runs; the default sort in Python and Java for objects.',
    'Introsort': 'Starts as quicksort and switches to heapsort when recursion gets too deep, guaranteeing O(n log n); used by C++ std::sort.',
    'Smoothsort': "Dijkstra's heapsort variant built on Leonardo heaps that runs in O(n) on already sorted input.",
    'Pancake sort': 'Sorts using only prefix reversals, like flipping a stack of pancakes with a spatula.',
    'Stooge sort': 'Recursively sorts the first two thirds, the last two thirds, then the first two thirds again; about O(n^2.7).',
    'Bitonic sort': 'A parallel sorting network that builds bitonic sequences and merges them; popular on GPUs.',
    'Patience sort': 'Deals cards into piles like the solitaire game Patience, then merges the piles; also finds the longest increasing subsequence.',
    'Bead sort': 'Models beads sliding down vertical rods under gravity; sorts positive integers.',
    'Pdqsort': 'Pattern-defeating quicksort: a quicksort variant that recognises patterns in the input and falls back to heapsort when needed; used by Rust and Go.',
    'Library sort': 'Insertion sort that leaves gaps in the array, like shelves in a library, so inserts are cheap.',
    'Cycle sort': 'An in-place sort that performs the minimum possible number of writes to memory.',
    'Gnome sort': 'Like insertion sort, but moves an element back with a series of swaps, as a garden gnome sorting flower pots.',
    'Powersort': 'A run-merging policy that replaced Timsort\'s merge rules in CPython 3.11 because it merges more evenly.',
    'Slowsort': 'A deliberately terrible "multiply and surrender" algorithm, a parody of divide and conquer.',
    'Worst sort': 'A sorting algorithm designed to be as slow as possible while still always terminating.',
  },

  'Name a data structure': {
    'Bloom filter': 'A compact probabilistic set that can say "definitely not present" or "probably present", with no false negatives.',
    'Skip list': 'A sorted linked list with extra express lanes of pointers, giving O(log n) expected search.',
    'Fenwick tree': 'A binary indexed tree that answers prefix sums and point updates in O(log n) using clever bit tricks.',
    'Treap': 'A binary search tree on keys that is also a heap on random priorities, which keeps it balanced on average.',
    'Rope': 'A tree of short strings used to edit very long texts efficiently, as in text editors.',
    'Van Emde Boas tree': 'A tree over integer keys that supports search, insert and successor in O(log log U) time.',
    'HyperLogLog': 'A tiny structure that estimates how many distinct items a huge stream contains.',
    'Count-min sketch': 'A grid of counters that estimates how often each item appears in a stream, using little memory.',
    'Merkle tree': 'A tree of hashes where each node hashes its children, so any change to the data is detectable; used in Git and blockchains.',
    'Fibonacci heap': 'A heap with O(1) amortised decrease-key, which speeds up Dijkstra and Prim in theory.',
    'XOR linked list': 'A doubly linked list that stores prev XOR next in a single pointer field to save memory.',
    'Dancing links': "Knuth's trick of removing and restoring nodes in circular doubly linked lists, used to solve exact cover problems such as Sudoku.",
    'Cuckoo hash table': 'A hash table with two hash functions where a new key can kick an existing key to its other slot, like a cuckoo chick.',
    'Gap buffer': 'An array with a movable gap at the cursor, so typing in a text editor is fast.',
    'Piece table': 'Represents an edited document as pieces of the original and an append-only buffer; used by many editors including VS Code.',
    'Log-structured merge tree': 'Buffers writes in memory and merges sorted files on disk in the background; the core of LevelDB and RocksDB.',
    'Wavelet tree': 'A succinct structure that answers rank and select queries over sequences of symbols.',
    'Link-cut tree': 'Represents a forest of trees and supports linking, cutting and path queries in O(log n) amortised time.',
    'Splay tree': 'A self-adjusting binary search tree that moves each accessed node to the root.',
    'Judy array': 'A highly cache-optimised associative array from HP, built as a 256-ary trie.',
  },

  'Name a CPU instruction set architecture': {
    'MMIX': "Donald Knuth's 64-bit RISC architecture, designed for teaching in The Art of Computer Programming.",
    'LoongArch': 'A RISC ISA from China\'s Loongson, introduced in 2021 to replace its MIPS-based designs.',
    'VAX': "DEC's 32-bit CISC architecture from 1977, famous for very complex instructions such as polynomial evaluation.",
    'Mill': 'A proposed belt-machine architecture with no general-purpose registers, designed by Mill Computing.',
    'Transputer': 'An 1980s British microprocessor designed for parallel computing with built-in serial links.',
    'CHIP-8': 'A simple interpreted virtual machine from the 1970s, a popular first emulator project.',
    'Hack': 'The tiny 16-bit computer you build from NAND gates in the book and course Nand2Tetris.',
    'LC-3': 'Little Computer 3, a 16-bit educational ISA used in many introductory computer architecture courses.',
    'eBPF': 'A small instruction set the Linux kernel runs safely inside itself for networking, tracing and security.',
    'Elbrus': 'A Russian VLIW architecture whose compiler schedules instructions explicitly.',
    'Burroughs B5000': 'A 1961 stack machine designed to be programmed only in high-level languages, without an assembler.',
    'Y86': 'A simplified x86-like ISA used for teaching in the textbook Computer Systems: A Programmer\'s Perspective.',
  },

  'Name a C keyword or standard type': {
    'restrict': 'A C99 pointer qualifier promising the compiler that no other pointer accesses the same object, enabling optimisations.',
    '_Generic': 'A C11 keyword for compile-time type-based selection, used to write type-generic macros.',
    'volatile': 'Tells the compiler a variable may change outside the program\'s control, so every read and write must really happen.',
    'register': 'An old hint to keep a variable in a CPU register; compilers ignore it, and you cannot take its address.',
    'auto': 'In C, the default storage class for local variables (nothing to do with C++ type deduction until C23).',
    '_Noreturn': 'Marks a function that never returns, like exit(); C11.',
    '_BitInt': 'A C23 keyword for bit-precise integers such as _BitInt(7).',
    'typeof': 'A C23 keyword (long a GCC extension) giving the type of an expression.',
  },

  'Name a CPU scheduling or page replacement algorithm': {
    'Optimal': "Belady's algorithm: evict the page that will not be used for the longest time. Ideal but needs knowledge of the future.",
    'Clock': 'An approximation of LRU that sweeps a circular list and gives pages with their reference bit set a second chance.',
    'EEVDF': 'Earliest Eligible Virtual Deadline First, the scheduler that replaced CFS in Linux 6.6.',
    'Lottery scheduling': 'Gives each process lottery tickets and picks a random winning ticket for each time slice.',
    'ARC': 'Adaptive Replacement Cache, which balances recency and frequency; used in ZFS.',
    'Brain Fuck Scheduler': 'A simple desktop-oriented Linux scheduler by Con Kolivas, later succeeded by MuQSS.',
    'Rate monotonic': 'A fixed-priority real-time policy where tasks with shorter periods get higher priority.',
    'Multilevel feedback queue': 'Several queues of different priorities; processes move between them based on how they used their last time slice.',
    'Priority inheritance': 'Temporarily raises a lock holder\'s priority to that of the highest-priority waiter, avoiding priority inversion.',
  },

  'Name a logic gate': {
    'Toffoli gate': 'A reversible three-bit gate that flips the third bit only when the first two are 1; universal for classical reversible computing.',
    'Fredkin gate': 'A reversible controlled-swap gate: when the control bit is 1, the other two bits swap.',
    'Majority gate': 'Outputs 1 when most of its inputs are 1; the basic element of quantum-dot cellular automata.',
    'C-element': 'The Muller C-element: its output follows the inputs only when they agree, essential in asynchronous circuits.',
    'IMPLY': 'Material implication: the output is 0 only when A is 1 and B is 0.',
    'Hadamard gate': 'A quantum gate that turns a basis state into an equal superposition of 0 and 1.',
    'Transmission gate': 'A CMOS switch made of an nMOS and pMOS transistor in parallel that passes signals in both directions.',
  },

  'Name a git subcommand': {
    'bisect': 'Binary-searches your history to find the commit that introduced a bug.',
    'reflog': 'Shows where HEAD and branches have pointed, so you can recover "lost" commits.',
    'rerere': '"Reuse recorded resolution": remembers how you resolved a conflict and reapplies it next time.',
    'worktree': 'Checks out several branches at once in separate directories sharing one repository.',
    'range-diff': 'Compares two versions of a series of commits, for example before and after a rebase.',
    'instaweb': 'Starts a local web server to browse the repository in gitweb.',
    'fsck': 'Checks the integrity of the object database.',
    'notes': 'Attaches extra notes to commits without changing their hashes.',
    'filter-branch': 'Rewrites history across many commits, for example to remove a file everywhere; now discouraged in favour of filter-repo.',
    'sparse-checkout': 'Checks out only part of the working tree, useful in huge monorepos.',
  },

  'Name a relational database system': {
    'DuckDB': 'An embedded analytical (OLAP) database, often described as "SQLite for analytics".',
    'System R': "IBM's 1970s research prototype that introduced SQL and cost-based query optimisation.",
    'Ingres': 'An early relational system from UC Berkeley whose successor project became PostgreSQL.',
    'Google Spanner': 'A globally distributed SQL database that uses atomic clocks and GPS (TrueTime) for consistency.',
    'CockroachDB': 'A distributed SQL database inspired by Spanner and built to survive datacentre failures.',
    'Umbra': 'A research database from TU Munich that compiles queries to machine code.',
    'H-Store': 'A research in-memory database for transaction processing that later became VoltDB.',
  },

  'Name an NP-complete problem': {
    'Minesweeper': 'Deciding whether a Minesweeper board is consistent is NP-complete, as Richard Kaye proved in 2000.',
    'Tetris': 'Offline Tetris (knowing all pieces in advance) is NP-complete to optimise.',
    'Subgraph isomorphism': 'Does one graph occur inside another? NP-complete, unlike plain graph isomorphism whose status is open.',
    '3-partition': 'Split numbers into triples with equal sums; NP-complete even when the numbers are small (strongly NP-complete).',
    'Exact cover': 'Choose subsets that cover every element exactly once; Sudoku and pentomino puzzles reduce to it.',
    'Hashiwokakero': 'A Japanese bridge-building logic puzzle that is NP-complete to solve in general.',
    'Register allocation': 'Assigning variables to a limited number of registers reduces to graph coloring, which is NP-complete.',
    'Protein folding': 'Finding the lowest-energy fold even in the simplified HP lattice model is NP-complete.',
  },

  'Name an application-layer internet protocol': {
    'Gopher': 'A menu-based document retrieval protocol from 1991, a rival of the early Web.',
    'Finger': 'A 1970s protocol for looking up information about users on a remote machine.',
    'Gemini': 'A modern, deliberately minimal alternative to the Web, sitting between Gopher and HTTP.',
    'QUIC': 'A UDP-based transport with built-in encryption, the foundation of HTTP/3.',
    'CoAP': 'A lightweight REST-style protocol for tiny IoT devices.',
    'STUN': 'Helps a device behind NAT discover its public address, for example for video calls.',
    'ActivityPub': 'The protocol behind the fediverse, including Mastodon.',
  },

  'Name a functional programming language': {
    'Miranda': "David Turner's lazy functional language from 1985, a direct inspiration for Haskell.",
    'Agda': 'A dependently typed language that is also a proof assistant.',
    'Unison': 'A language that identifies code by the hash of its syntax tree, so there are no build conflicts.',
    'Koka': 'A research language from Microsoft Research built around algebraic effect handlers.',
    'Futhark': 'A purely functional array language that compiles to efficient GPU code.',
    'Roc': 'A fast, friendly functional language inspired by Elm, started by Richard Feldman.',
    'BQN': 'A modern array language in the APL family.',
  },

  'Name an operating system': {
    'TempleOS': 'A one-person 64-bit OS written by Terry A. Davis in his own language, HolyC.',
    'Plan 9': "Bell Labs' successor to Unix, where everything, including network resources, is a file.",
    'Multics': 'The 1960s time-sharing OS whose complexity inspired Unix.',
    'seL4': 'A microkernel with a machine-checked mathematical proof of correctness.',
    'xv6': 'A small teaching re-implementation of Unix V6 from MIT, used in many OS courses.',
    'Singularity': 'A Microsoft Research OS written in managed code that isolated processes using the type system instead of hardware.',
    'Redox': 'A Unix-like microkernel operating system written in Rust.',
    'Inferno': 'A distributed OS from Bell Labs, a successor to Plan 9, running programs in the Dis virtual machine.',
  },

  'Name a cryptographic hash function': {
    'BLAKE3': 'A very fast hash built as a Merkle tree, so it can use all CPU cores.',
    'Argon2': 'The password-hashing winner of the 2015 Password Hashing Competition; deliberately memory-hard.',
    'Whirlpool': 'A 512-bit hash designed by Vincent Rijmen, co-designer of AES.',
    'SHA-0': 'The original 1993 SHA, withdrawn by the NSA shortly after publication because of a flaw.',
    'Poseidon': 'A hash designed for zero-knowledge proof systems, cheap to compute inside arithmetic circuits.',
    'SipHash': 'A fast keyed hash used to protect hash tables from flooding attacks, for example in Rust and Python.',
  },

  'Name a built-in Python function': {
    'breakpoint': 'Drops into the debugger (pdb by default) at that line; added in Python 3.7.',
    'memoryview': 'Gives zero-copy access to the bytes of another object, such as a bytearray.',
    'aiter': 'Returns an asynchronous iterator; added in Python 3.10 together with anext.',
    'vars': 'Returns the __dict__ of an object, or the local variables if called without arguments.',
    '__import__': 'The low-level function that the import statement calls.',
  },

  'Name a well-known TCP or UDP port number': {
    '25565': 'The default port of a Minecraft Java Edition server.',
    '6667': 'The traditional port for IRC chat servers.',
    '11211': 'The default port of the memcached cache server.',
    '51820': 'The default port of WireGuard VPN.',
    '31337': '"Eleet" in leetspeak; historically used by the Back Orifice backdoor.',
    '9418': "The port of Git's own git:// protocol.",
    '179': 'BGP, the protocol that routes traffic between networks on the internet.',
  },

  'Name a version control system': {
    'Pijul': 'A version control system based on a mathematical theory of patches, so commutative changes merge cleanly.',
    'Darcs': 'An early patch-based distributed VCS written in Haskell.',
    'Fossil': 'A VCS by the author of SQLite that bundles a wiki, bug tracker and forum, all stored in one SQLite file.',
    'BitKeeper': 'The proprietary VCS the Linux kernel used until 2005; losing access to it led Linus Torvalds to write Git.',
    'Jujutsu': 'A Git-compatible VCS from Google where the working copy is itself a commit.',
    'SCCS': 'The Source Code Control System from Bell Labs, 1972, one of the first version control systems.',
  },

  'Name a machine learning algorithm or model type': {
    'Hopfield network': 'A recurrent network that stores patterns as energy minima, acting as an associative memory.',
    'Self-organizing map': 'A neural network that maps high-dimensional data onto a 2D grid while keeping similar items close.',
    'Isolation forest': 'Detects anomalies by how quickly random splits isolate a point.',
    'Mixture of experts': 'A model where a router sends each input to a few specialised sub-networks.',
    'Kolmogorov-Arnold network': 'A network that puts learnable functions on the edges instead of fixed activations on the nodes.',
    'Echo state network': 'A recurrent network with a fixed random reservoir where only the output layer is trained.',
  },

  'Name a pipeline hazard, or a technique to deal with one': {
    'WAR': 'Write after read: a later instruction writes a register before an earlier one has read it; removed by register renaming.',
    'WAW': 'Write after write: two instructions write the same register and could finish in the wrong order.',
    'Delayed branch': 'The instruction right after a branch always executes, so the slot is not wasted; used in MIPS and SPARC.',
    "Tomasulo's algorithm": "IBM's 1967 algorithm for out-of-order execution using reservation stations and register renaming.",
    'Scoreboarding': 'A centralised table that tracks dependencies so instructions can execute out of order; used in the CDC 6600.',
    'Predication': 'Turns branches into conditional instructions so there is nothing to predict.',
    'Load-use hazard': 'An instruction needs a value that a load right before it has not delivered yet, forcing a one-cycle stall even with forwarding.',
  },

  'Name a component inside a CPU': {
    'Reorder buffer': 'Holds results of out-of-order instructions until they can be committed in program order.',
    'Micro-op cache': 'Stores already-decoded micro-operations so the decoders can be skipped in hot loops.',
    'Loop stream detector': 'Detects small loops and replays their decoded instructions without fetching them again.',
    'Return stack buffer': 'A small stack that predicts the target of return instructions.',
    'Barrel shifter': 'A circuit that shifts a word by any number of bits in a single cycle.',
    'AGU': 'Address generation unit: computes memory addresses for loads and stores.',
  },

  'Name a C++ standard library header': {
    '<bits/stdc++.h>': 'Not a standard header but a GCC-internal one that includes everything, popular in competitive programming.',
    '<flat_map>': 'C++23: a map adaptor that stores keys and values in sorted contiguous arrays for cache-friendly lookups.',
    '<hive>': 'C++26: a container (formerly plf::colony) with stable element addresses and fast insertion and erasure.',
    '<inplace_vector>': 'C++26: a vector with fixed capacity that stores its elements inside the object itself, with no heap allocation.',
    '<rcu>': 'C++26: read-copy-update support, for lock-free reading of shared data.',
    '<mdspan>': 'C++23: a non-owning multidimensional view over contiguous data.',
    '<stacktrace>': 'C++23: lets a program capture and print its own call stack.',
  },

  'Name a function from the C standard library': {
    'longjmp': 'Jumps back to a point saved earlier with setjmp, unwinding the stack: a primitive form of exceptions.',
    'ckd_add': 'C23: adds two integers and reports whether the result overflowed.',
    'stdc_count_ones': 'C23 (<stdbit.h>): counts the 1 bits in an integer.',
    'memset_explicit': 'C23: clears memory in a way the compiler may not optimise away, for wiping secrets.',
    'quick_exit': 'C11: exits the program without running atexit handlers or flushing streams.',
    'strtok': 'Splits a string into tokens; it keeps hidden state, so it is not thread-safe.',
  },

  'Name a C++ keyword or standard type': {
    'co_await': 'A C++20 coroutine keyword that suspends until an awaited operation is ready.',
    'consteval': 'C++20: marks an immediate function that must be evaluated at compile time.',
    'constinit': 'C++20: requires a static variable to be initialised at compile time.',
    'mutable': 'Lets a member be modified even inside a const object.',
    'bitand': 'An alternative spelling of the & operator.',
  },

  'Name an x86 instruction mnemonic': {
    'LEA': 'Load effective address: computes an address without accessing memory; often used for fast arithmetic.',
    'CPUID': 'Returns information about the processor, such as its vendor and supported features.',
    'RDTSC': 'Reads the time-stamp counter, the number of cycles since reset.',
    'UD2': 'An instruction that is guaranteed to be undefined, used to raise an invalid-opcode exception on purpose.',
    'CMPXCHG': 'Compare and exchange: the building block of lock-free algorithms.',
    'PAUSE': 'A hint inside spin-wait loops that saves power and improves performance on hyper-threaded cores.',
  },

  'Name an x86-64 register': {
    'CR3': 'Holds the physical address of the top-level page table; changed on every process switch.',
    'FS': 'A segment register that 64-bit operating systems use to point to thread-local storage.',
    'MXCSR': 'Control and status register for SSE floating-point rounding and exceptions.',
    'RIP': 'The instruction pointer: the address of the next instruction.',
  },

  'Name a CPU cache concept or term': {
    'False sharing': 'Two threads write different variables that happen to share a cache line, causing it to bounce between cores.',
    'Victim cache': 'A small fully associative cache holding lines recently evicted from L1.',
    'MOESI': 'A cache coherence protocol extending MESI with an Owned state; used by AMD.',
    'MSHR': 'Miss status holding register: tracks outstanding misses so a non-blocking cache can keep serving hits.',
    'Critical word first': 'On a miss, fetch the needed word first and let the CPU continue while the rest of the line arrives.',
    'Virtually indexed physically tagged': 'Indexes the cache with the virtual address while the TLB translates in parallel, then compares physical tags.',
  },

  'Name a type of computer memory or storage technology': {
    'Magnetic-core memory': 'RAM made of tiny magnetised ferrite rings, standard from the 1950s to the 1970s.',
    'Delay-line memory': 'Stored bits as pulses travelling through a tube of mercury or a wire, recirculated continuously.',
    'Williams tube': 'An early RAM that stored bits as charged spots on a cathode-ray tube screen.',
    'Drum memory': 'A rotating magnetic cylinder used as main memory in 1950s computers.',
    'Bubble memory': 'Non-volatile memory that stored bits as tiny magnetic domains moved through a thin film.',
    'Optane': "Intel's 3D XPoint memory, between DRAM and flash in speed; discontinued in 2022.",
  },

  'Name a C or POSIX function for working with memory': {
    'alloca': 'Allocates memory on the stack; it is freed automatically when the function returns.',
    'madvise': 'Tells the kernel how you will use a memory range, for example sequentially or not soon.',
    'memfd_create': 'Creates an anonymous file that lives only in memory, Linux-specific.',
    'memset_explicit': 'Clears memory in a way the compiler may not optimise away, for wiping secrets; also known as explicit_bzero.',
  },

  'Name a computer bus or interconnect': {
    'CXL': 'Compute Express Link, which runs over the PCIe physical layer and lets CPUs and devices share memory coherently.',
    'Wishbone': 'An open-source on-chip bus, common in open hardware projects.',
    'Unibus': "The bus of DEC's PDP-11, where memory and devices shared one address space.",
    'S-100 bus': 'The 100-pin bus of the Altair 8800 and other early microcomputers.',
    'UCIe': 'Universal Chiplet Interconnect Express, a standard for connecting chiplets inside one package.',
  },

  'Name a compiler optimization': {
    'Rematerialization': 'Recomputing a value instead of spilling it to memory and loading it back.',
    'Superoptimization': 'Searching exhaustively for the shortest possible instruction sequence for a piece of code.',
    'Polyhedral optimization': 'Models loop nests as polyhedra to reorder and parallelise them mathematically.',
    'Jump threading': 'When a branch\'s outcome is already known along a path, jump directly to the right target.',
    'Escape analysis': 'Finds objects that never leave a function so they can live on the stack instead of the heap.',
  },

  'Name a synchronization primitive or technique': {
    'RCU': 'Read-copy-update: readers take no locks while writers publish new versions and wait for old readers to finish; used throughout Linux.',
    'Seqlock': 'Readers retry if a sequence counter changed while they read; writers never wait for readers.',
    'Futex': 'A fast userspace mutex: no system call is made unless there is contention.',
    'Hazard pointers': 'Threads publish the pointers they are using so memory is not freed underneath them, in lock-free structures.',
    "Peterson's algorithm": 'A classic way for two threads to get mutual exclusion using only shared memory reads and writes.',
    'MCS lock': 'A queue-based spinlock where each waiter spins on its own variable, which scales well.',
  },

  'Name a common bug or vulnerability in C programs': {
    'TOCTOU': 'Time-of-check to time-of-use: the file or state changes between checking it and using it.',
    'Format string vulnerability': 'Passing user input as the format string of printf, which can read or even write memory.',
    'Strict aliasing violation': 'Accessing an object through a pointer of an incompatible type, which is undefined behaviour the optimiser can exploit.',
    'Type confusion': 'Treating memory as a different type than it really is.',
    'Return-oriented programming': 'An exploit technique that chains existing code fragments ending in ret to bypass non-executable memory.',
  },

  'Name a digital logic circuit or building block': {
    'Wallace tree': 'A fast multiplier that adds partial products with layers of carry-save adders.',
    'Kogge-Stone adder': 'A parallel-prefix adder with logarithmic depth, among the fastest adder designs.',
    'Linear feedback shift register': 'A shift register whose input is an XOR of some of its bits; used for pseudo-random numbers and CRCs.',
    'Johnson counter': 'A twisted ring counter where the inverted output feeds back into the input.',
    'Schmitt trigger': 'A comparator with hysteresis that turns noisy signals into clean digital ones.',
    'Synchronizer': 'Two or more flip-flops in a row that safely bring an asynchronous signal into a clock domain.',
  },

  'Name a graph algorithm': {
    "Karger's algorithm": 'A randomised minimum-cut algorithm that repeatedly contracts random edges.',
    'Bron-Kerbosch': 'Lists all maximal cliques in a graph using backtracking.',
    "Hierholzer's algorithm": 'Finds an Eulerian circuit, a path using every edge exactly once, in linear time.',
    'Christofides algorithm': 'An approximation for metric TSP that is guaranteed to be within 1.5 times the optimum.',
    'Contraction hierarchies': 'Preprocesses road networks so shortest-path queries take microseconds; used in route planners.',
    'Hopcroft-Karp': 'Finds a maximum matching in a bipartite graph in O(E√V).',
  },

  'Name a Linux command-line tool': {
    'strace': 'Shows every system call a program makes.',
    'lsof': 'Lists open files, including network sockets, and which processes hold them.',
    'xxd': 'Makes a hex dump of a file, or turns a hex dump back into binary.',
    'nohup': 'Runs a command that keeps going after you log out.',
    'yes': 'Prints "y" (or any text) forever, useful for answering prompts automatically.',
  },

  'Name a Linux system call': {
    'futex': 'A fast userspace locking primitive; the kernel is only involved when threads must sleep or wake.',
    'io_uring_setup': 'Sets up io_uring, Linux\'s shared-ring interface for asynchronous I/O with very few system calls.',
    'seccomp': 'Restricts which system calls a process may make, used for sandboxing.',
    'pivot_root': 'Changes the root filesystem of a process; used when containers start.',
    'splice': 'Moves data between a file descriptor and a pipe without copying it through user space.',
    'bpf': 'Loads and manages eBPF programs and maps in the kernel.',
  },

  'Name a file system': {
    'ZFS': 'A combined filesystem and volume manager with checksums on all data and snapshots, originally from Sun.',
    'Btrfs': 'A copy-on-write Linux filesystem with snapshots, checksums and built-in RAID.',
    'bcachefs': 'A copy-on-write Linux filesystem built on the bcache block cache.',
    'SquashFS': 'A compressed read-only filesystem used in live CDs, routers and Snap packages.',
    'HAMMER': "DragonFly BSD's filesystem with fine-grained history and snapshots.",
    'EROFS': 'Enhanced Read-Only File System, used for Android system partitions.',
  },

  'Name a way to represent numbers or characters in binary': {
    'Posit': 'An alternative to IEEE floating point with tapered precision, proposed by John Gustafson.',
    'Negabinary': 'Base −2: every integer, positive or negative, has a representation without a sign bit.',
    'Balanced ternary': 'Base 3 with digits −1, 0 and 1; used by the Soviet Setun computer.',
    'bfloat16': 'A 16-bit float with the same exponent range as float32, popular in machine learning hardware.',
    'Zigzag encoding': 'Maps signed integers to unsigned ones (0, −1, 1, −2, ...) so small negatives stay small; used in Protocol Buffers.',
    'Gray code': 'An ordering of binary numbers in which consecutive values differ in exactly one bit.',
  },

  'Name a winner of the Turing Award': {
    'Frances Allen': 'The first woman to receive the Turing Award (2006), for her pioneering work on compiler optimisation.',
    'Leslie Lamport': 'Turing Award 2013 for distributed systems: logical clocks, Paxos, and also the creator of LaTeX.',
    'Barbara Liskov': 'Turing Award 2008; known for the Liskov substitution principle and data abstraction.',
    'Ivan Sutherland': 'Turing Award 1988 for Sketchpad, the first graphical user interface program.',
    'John Cocke': 'Turing Award 1987; a pioneer of RISC architecture and optimising compilers at IBM.',
  },

  'Name a programming language released before 1980': {
    'Plankalkül': "Konrad Zuse's language designed in the 1940s, the first high-level programming language, implemented only decades later.",
    'Short Code': 'Proposed by John Mauchly in 1949, one of the first high-level languages for an electronic computer.',
    'FLOW-MATIC': "Grace Hopper's 1955 business language with English-like statements, a key ancestor of COBOL.",
    'APL': "Kenneth Iverson's array language with its own special symbols, from 1966.",
    'Simula': 'Norwegian language from 1967 that introduced classes and objects.',
    'ISWIM': "Peter Landin's 1966 abstract language that influenced every functional language after it.",
  },

  'Name a GCC or Clang compiler flag': {
    '-fwrapv': 'Makes signed integer overflow wrap around (two\'s complement) instead of being undefined behaviour.',
    '-ftrapv': 'Makes signed integer overflow abort the program instead of silently wrapping.',
    '-fno-strict-aliasing': 'Stops the compiler from assuming that pointers of different types never point to the same memory; the Linux kernel builds with it.',
    '-mno-red-zone': 'Disables the 128-byte area below the stack pointer, required for kernel code where interrupts can arrive at any time.',
  },
  'Name a debugger, profiler or reverse-engineering tool': {
    'SoftICE': 'A legendary 1990s kernel-mode debugger for DOS and Windows that could freeze the whole operating system.',
    'rr': "Mozilla's record-and-replay debugger: record a run once, then debug it backwards and forwards deterministically.",
    'DynamoRIO': 'A dynamic binary instrumentation framework that rewrites code as it runs, used to build analysis tools.',
  },
  'Name a CPU microarchitecture (codename)': {
    'NetBurst': "Intel's Pentium 4 design with a very long pipeline chasing high clock speeds, abandoned for the Core microarchitecture.",
    'Larrabee': "Intel's x86-based GPU project that was cancelled as a graphics card but lived on as Xeon Phi.",
    'Cell': 'The IBM/Sony/Toshiba processor in the PlayStation 3, with one PowerPC core and eight SPE vector cores.',
  },
  'Name a CPU exception, fault or interrupt': {
    'Triple fault': 'A fault while handling a double fault; an x86 CPU then resets itself, often used to reboot quickly.',
    'Double fault': 'Raised when the CPU hits an exception while trying to call the handler of an earlier one.',
    'System management interrupt': 'An invisible interrupt that switches the CPU into System Management Mode, run by firmware.',
  },
  'Name a Linux kernel subsystem or feature': {
    'Lockdep': 'The lock dependency validator that proves possible deadlocks from the order in which locks are taken.',
    'sched_ext': 'Lets schedulers be written as eBPF programs and loaded at runtime; merged in Linux 6.12.',
    'Landlock': 'An unprivileged sandboxing feature that lets a process restrict its own file and network access.',
  },
  'Name an ELF section or segment': {
    '.jcr': 'Java Class Registration: a legacy section that GCJ (the GNU Java compiler) used to register classes.',
    '.bss': 'Holds zero-initialised data; it takes no space in the file, only in memory. The name comes from "Block Started by Symbol".',
    'PT_GNU_STACK': 'A segment whose flags tell the loader whether the stack may be executable.',
  },
  'Name a GPU or GPU-programming term': {
    'Wavefront': "AMD's name for a group of 32 or 64 threads that execute in lockstep, like NVIDIA's warp.",
    'Bank conflict': 'When several threads of a warp access different addresses in the same shared-memory bank, so their accesses are serialised.',
    'TMA': 'Tensor Memory Accelerator: a Hopper-era unit that copies tiles between global and shared memory asynchronously.',
  },
  'Name a protocol or concept from the network stack below the application layer': {
    "Karn's algorithm": "Ignores round-trip time samples from retransmitted segments, because it's ambiguous which copy was acknowledged.",
    "Nagle's algorithm": 'Combines small TCP writes into fewer packets by waiting for outstanding data to be acknowledged.',
    'BBR': "Google's congestion control that models bottleneck bandwidth and round-trip time instead of reacting to packet loss.",
  },
  'Name a non-cryptographic hash function or hashing technique': {
    'Zobrist hashing': 'Hashes board positions in chess and Go engines by XOR-ing random numbers for each piece and square, so moves update the hash cheaply.',
    'Fibonacci hashing': 'Multiplies the key by 2^64 divided by the golden ratio and keeps the top bits, spreading keys evenly.',
    'Robin Hood hashing': 'Open addressing where a new key can steal the slot of a key that is closer to its home position, keeping probe lengths even.',
  },
  'Name a historic computer or computer model': {
    'Kenbak-1': 'Often called the first personal computer (1971): 256 bytes of memory, programmed with switches, about 50 were made.',
    'Setun': 'A Soviet computer from 1958 that used balanced ternary instead of binary.',
    'Apollo Guidance Computer': 'Flew to the Moon with 2,048 words of RAM and rope core memory woven by hand.',
  },
  'Name a shell or terminal emulator': {
    'Thompson shell': "The very first Unix shell, written by Ken Thompson in 1971; it introduced pipes and redirection.",
    'rc': 'The Plan 9 shell by Tom Duff, with a cleaner syntax than the Bourne shell.',
  },
  'Name a text editor or IDE that programmers use': {
    'TECO': 'Text Editor and Corrector from 1962; the first Emacs was a set of TECO macros.',
    'ed': 'The original Unix line editor, famously described as "the standard text editor".',
    'sam': "Rob Pike's editor for Plan 9, built around structural regular expressions.",
  },
  'Name a build system or build tool': {
    'redo': "Designed by Daniel J. Bernstein: every target is built by its own small shell script, and dependencies are recorded as they're used.",
    'tup': 'A build system that tracks file accesses to rebuild only what changed, without scanning the whole tree.',
  },
  'Name a virtual machine, emulator or hypervisor': {
    'SIMH': 'Emulates historic computers like the PDP-11, VAX and IBM 1401, so old operating systems can still run.',
    'Firecracker': "AWS's minimal virtual machine monitor that boots microVMs in milliseconds; it powers Lambda.",
    'gVisor': "Google's application kernel that intercepts a container's system calls for extra isolation.",
  },
  'Name a famous bug, vulnerability, worm or outage': {
    'Zune leap-year bug': 'On 31 December 2008 every Zune 30 froze because a loop converting days to years never ended on day 366.',
    'Therac-25': 'A radiation therapy machine whose race condition gave patients massive overdoses in the 1980s.',
    'Ariane 5': 'In 1996 a 64-bit float to 16-bit integer conversion overflowed and destroyed the rocket 37 seconds after launch.',
    'xz backdoor': 'A backdoor hidden in the xz compression library in 2024 by a maintainer who had gained trust over years.',
  },
  'Name a memory allocator or garbage collection technique': {
    "Cheney's algorithm": 'A copying collector that does a breadth-first copy of live objects using the to-space itself as the queue.',
    'TLSF': 'Two-Level Segregated Fit: an allocator with O(1) malloc and free, popular in real-time systems.',
    'Immix': 'A mark-region collector that combines fast bump allocation with defragmentation by small line-sized regions.',
  },
  'Name an ARM instruction mnemonic': {
    'RBIT': 'Reverses the order of the bits in a register.',
    'CBZ': 'Compare and branch if zero, in one instruction.',
    'ADRP': 'Forms the address of a 4 KB page relative to the program counter; usually followed by an ADD or LDR for the offset.',
  },
  'Name a file or directory on a Linux system': {
    '/proc/self/maps': 'Shows the memory map of the process that reads it: every mapped region with its permissions and file.',
    '/dev/full': 'A device that always reports "disk full" on write, handy for testing error handling.',
    '/lost+found': 'Where fsck puts recovered files that have lost their directory entry.',
  },
};
