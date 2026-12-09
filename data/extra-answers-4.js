'use strict';

/** Extra accepted answers, part 4: topping up every question to well over 51 answers. */
module.exports = {
  'Name a pipeline hazard, or a technique to deal with one': [
    'Branch misprediction|misprediction|mispredict:3', 'Gshare|gshare predictor:0.2', 'Perceptron branch predictor|perceptron predictor:0.1', 'TAGE|tage predictor:0.1',
    'Two-level adaptive predictor|correlating predictor|global history predictor:0.3', 'Branch folding:0.05', 'Instruction prefetching|instruction prefetch:0.2',
    'Fine-grained multithreading|barrel processor|interleaved multithreading:0.2', 'Simultaneous multithreading|smt|hyper-threading|hyperthreading:0.5',
    'VLIW|very long instruction word:0.3', 'Software pipelining:0.2', 'Multi-ported register file|more register file ports:0.1', 'Pipelined functional units:0.05',
    'Split-cycle register access|write first half read second half:0.1', 'Load delay slot:0.2', 'Memory hazard|memory dependence:0.2', 'Precise exceptions|precise interrupts:0.1',
    'Load speculation|speculative load:0.05', 'Annulling branch|squashing|nullification:0.05', 'Bimodal predictor:0.05',
    'Loop predictor:0.02', 'Indirect branch predictor:0.05', 'Write-back forwarding|mem-to-ex forwarding:0.05',
    ],

  'Name a C or POSIX function for working with memory': [
    'mlockall:0.05', 'munlockall:0.02', 'posix_madvise:0.02', 'shm_unlink:0.05', 'shmdt:0.05', 'shmctl:0.05', 'memrchr:0.02', 'memmem:0.05',
    'wmemcpy:0.02', 'wmemset:0.02', 'wmemmove:0.01', 'wmemcmp:0.01', 'wmemchr:0.01', 'memcpy_s:0.05', 'memset_s:0.05', 'memmove_s:0.02',
    'reallocf:0.02', 'recallocarray:0.01', 'freezero:0.01', 'malloc_trim:0.02', 'malloc_stats:0.02', 'mallinfo|mallinfo2:0.02', 'getpagesize:0.05',
    'mlock2:0.01', 'pkey_mprotect:0.01', 'pkey_alloc:0.01', 'pkey_free:0.005', 'process_vm_readv:0.02', 'process_vm_writev:0.01', 'membarrier:0.01',
    'userfaultfd:0.02', 'mbind:0.02', 'set_mempolicy:0.01', 'get_mempolicy:0.01', 'swab:0.01', 'mmap64:0.01', 'mempcpy:0.02', ],

  'Name a synchronization primitive or technique': [
    'Exponential backoff|backoff:0.3', 'Lock elision|hardware lock elision|hle:0.05', 'Adaptive mutex:0.1', 'Timed mutex|timed_mutex:0.1',
    'Try-lock|trylock|try_lock:0.5', 'Atomic flag|atomic_flag:0.2', 'Eventcount:0.02', 'Phaser:0.05', 'Exchanger:0.05', 'CyclicBarrier:0.1',
    'Turnstile:0.05', 'CLH lock|queue lock:0.05', 'Anderson lock|array-based lock:0.02', 'Test-and-test-and-set|ttas:0.2', "Lamport's fast mutex:0.02",
    "Szymanski's algorithm:0.02", 'Eisenberg-McGuire algorithm:0.01', 'Filter lock:0.05', 'Acquire-release semantics|acquire release|load-acquire:0.2',
    'Optimistic concurrency control|occ|optimistic locking:0.3', 'MVCC|multiversion concurrency control:0.3', 'Two-phase locking|2pl:0.3',
    'Epoch-based reclamation|ebr:0.05', 'Fair lock:0.05', 'Priority ceiling protocol:0.05', 'Guarded suspension:0.05', 'Actor model|actors:0.3',
    'CSP|communicating sequential processes:0.2', 'Fork-join:0.2', 'Interlocked operations|interlockedincrement:0.1', 'Double compare-and-swap|dcas:0.05',
    'Wait queue|waitqueue:0.1', 'Completion|kernel completion:0.05', 'WaitGroup|sync.waitgroup:0.2', 'Once|call_once|pthread_once:0.2',
    'Lock guard|lock_guard|unique_lock|scoped_lock:0.3', 'Hand-over-hand locking|lock coupling:0.05', 'Lock striping:0.05', 'Big kernel lock|bkl:0.1',
    'Global interpreter lock|gil:0.3', 'Mutex with priority inheritance|pi mutex:0.02', 'Spin-wait|busy waiting:0.3', 'Disabling preemption|preempt_disable:0.05',
  ],

  'Name a graph algorithm': [
    'Edmonds blossom algorithm|blossom algorithm:0.2', 'Gomory-Hu tree:0.05', 'Min-cost max-flow|minimum cost flow|successive shortest path:0.2', 'Cycle canceling:0.02',
    'Network simplex:0.02', 'Reverse-delete algorithm|reverse delete:0.05', "Dial's algorithm:0.02", 'Delta-stepping:0.02', "Thorup's algorithm:0.01",
    "Suurballe's algorithm:0.02", 'D*|d star|d* lite:0.1', 'Theta*:0.02', 'Jump point search|jps:0.05', 'IDA*|iterative deepening a*:0.1',
    'Beam search:0.1', 'Best-first search|greedy best-first search:0.2', 'Uniform-cost search|ucs:0.2', "Floyd's cycle-finding|tortoise and hare:0.5",
    "Brent's cycle detection:0.05", 'DSatur:0.05', 'Havel-Hakimi:0.05', 'Held-Karp|bitmask dp tsp:0.1', 'Nearest neighbour heuristic|nearest neighbor tsp:0.1',
    '2-opt:0.1', 'Lin-Kernighan:0.05', 'Girvan-Newman:0.05', 'Label propagation:0.05', 'Leiden algorithm|leiden:0.02', 'HITS|hubs and authorities:0.05',
    "Brandes' algorithm|betweenness centrality:0.05", 'Eigenvector centrality:0.02', 'MPM algorithm:0.01', "Kuhn's algorithm|augmenting path matching:0.1",
    'Gale-Shapley|stable marriage|deferred acceptance:0.3', "Warshall's algorithm|transitive closure:0.2", 'Bridge finding|finding bridges:0.2',
    'Articulation points|cut vertices:0.2', 'Biconnected components:0.1', '2-SAT|2sat via scc:0.1', 'Heavy-light decomposition:0.05', 'Centroid decomposition:0.05',
    'Flood fill:0.3', 'Random walk:0.05',
  ],

  'Name a common bug or vulnerability in C programs': [
    'Infinite loop:1', 'Infinite recursion:0.5', 'Resource leak|file descriptor leak|handle leak:0.3', 'Double fetch:0.05', 'Sign extension bug|sign extension:0.1',
    'Floating-point equality comparison|comparing floats with ==:0.2', 'Macro side effects|macro double evaluation:0.2', 'Operator precedence bug|precedence error:0.2',
    'Dangling else:0.2', 'Missing return statement|missing return:0.2', 'Implicit function declaration|implicit declaration:0.1',
    'Format specifier mismatch|wrong printf format:0.2', 'Unchecked return value|ignoring malloc failure|unchecked malloc:0.3', 'Null byte injection|nul injection:0.05',
    'Path traversal|directory traversal:0.2', 'Command injection|shell injection:0.2', 'Realloc misuse|realloc memory leak:0.1', 'Buffer underflow|buffer underwrite:0.2',
    'Pointer arithmetic error:0.1', 'Information leak through padding|uninitialized struct padding:0.05', 'Signal handler race|non-async-signal-safe call:0.05',
    'Non-reentrant function|thread-unsafe function|strtok in threads:0.05', 'errno clobbering:0.02', 'sizeof on a pointer|sizeof pointer instead of array:0.3',
    'memset argument order|swapped memset arguments:0.05', 'Integer division truncation:0.1', 'VLA overflow|variable length array overflow:0.05', 'Stack clash:0.02',
    'Double close|double fclose:0.05', 'Missing unlock|lock not released:0.1', 'Uninitialized pointer:0.3', 'Use of freed stack memory|stack use after return:0.1',
    'Heap metadata corruption:0.02', 'Integer promotion bug|integer promotion:0.1', 'Narrowing conversion:0.05', ],

  'Name a logic gate': [
    'S-dagger gate|sdg|s dagger:0.02', 'T-dagger gate|tdg|t dagger:0.02', 'Square root of SWAP|sqrt swap|root swap:0.05', 'Controlled-Y|cy gate:0.02', 'CCZ|controlled-controlled-z:0.02',
    'Controlled-Hadamard|ch gate:0.02', 'U3 gate|u gate|universal single-qubit gate:0.05', 'U1 gate:0.02', 'U2 gate:0.01', 'ECR gate|echoed cross-resonance:0.01',
    'fSim gate:0.01', 'Sycamore gate:0.01', 'Margolus gate:0.01', 'Barenco gate:0.01', 'XY gate:0.01', 'Givens rotation gate:0.01', 'Global phase gate:0.01',
    'Clock gate|integrated clock gating cell:0.05', ],

  'Name a way to represent numbers or characters in binary': [
    'Extended ASCII:0.5', 'Code page 437|cp437:0.05', 'KOI8-R:0.02', 'Shift JIS|sjis:0.05', 'GB18030|gbk|gb2312:0.05', 'Big5:0.02', 'EUC-JP:0.02',
    'UTF-7:0.05', 'UTF-EBCDIC:0.01', 'Punycode:0.05', 'Baudot code|ita2:0.1', 'Hollerith code|punched card code:0.05', 'Aiken code|2421 code:0.02',
    'Bi-quinary|biquinary:0.02', 'Chen-Ho encoding:0.01', 'Densely packed decimal|dpd:0.01', 'Microsoft Binary Format|mbf:0.01', 'IBM hexadecimal floating point|ibm hfp:0.02',
    'Minifloat:0.05', 'TensorFloat-32|tf32:0.05', 'Block floating point|microscaling|mx formats:0.02', 'Logarithmic number system|lns:0.02', 'Residue number system|rns:0.02',
    'Fibonacci coding|zeckendorf representation:0.05', 'Elias gamma coding|elias gamma:0.05', 'Elias delta coding:0.02', 'Golomb coding|rice coding:0.05',
    'Huffman coding:0.5', 'Base32:0.2', 'Base85|ascii85:0.1', 'Uuencoding|uuencode:0.05', 'Quoted-printable:0.05', 'Arbitrary-precision|bignum:0.2',
    'Q number format|q15|q31:0.05', 'NaN boxing:0.05', 'Tagged pointer|pointer tagging:0.05', ],

  'Name a type of computer memory or storage technology': [
    'SGRAM:0.05', 'EDO RAM|edo dram:0.1', 'FPM DRAM|fast page mode:0.05', 'Z-RAM:0.01', 'T-RAM|thyristor ram:0.01', '1T-SRAM:0.01',
    'SLC flash:0.1', 'MLC flash:0.1', 'TLC flash:0.1', 'QLC flash:0.1', '3D NAND|v-nand:0.2', 'Selectron tube:0.02', 'Magnetic stripe:0.05',
    'Racetrack memory:0.02', 'Millipede memory:0.01', 'Nanotube RAM|nram:0.01', 'Memristor:0.05', 'DNA data storage|dna storage:0.1',
    '5D optical storage|glass storage|project silica:0.02', 'Zip disk:0.2', 'Jaz drive:0.02', 'SuperDisk|ls-120:0.02', 'MiniDisc:0.05',
    'DAT|digital audio tape:0.05', 'LTO|linear tape-open:0.2', 'Compact cassette|cassette tape:0.2', 'M-DISC:0.02', 'Magneto-optical drive|mo disk:0.05',
    'Bernoulli box:0.01', 'CompactFlash|cf card:0.1', 'Memory Stick:0.05', 'SmartMedia:0.02', 'xD-Picture Card:0.02', 'eMMC:0.2', 'UFS storage|universal flash storage:0.05',
    'Hybrid drive|sshd:0.1', 'RAM disk|ramdisk:0.2', 'Persistent memory|pmem|nvdimm:0.1', 'Plated wire memory:0.01', 'Rope memory|core rope memory:0.05',
  ],

  'Name a compiler optimization': [
    'SLP vectorization|superword level parallelism:0.05', 'Function outlining|outlining:0.05', 'Hot/cold splitting:0.05', 'Dead argument elimination:0.05',
    'Redundant load elimination:0.1', 'Tail merging|cross jumping:0.05', 'Branch folding:0.05', 'Loop rotation:0.05', 'Loop reversal:0.05', 'Loop skewing:0.05',
    'Loop splitting:0.05', 'Loop collapsing|loop coalescing:0.05', 'Loop deletion:0.05', 'Loop idiom recognition:0.02', 'Partial inlining:0.05', 'Inline caching:0.1',
    'Trace scheduling:0.05', 'Superblock formation:0.02', 'Hyperblock formation:0.01', 'Register coalescing|copy coalescing:0.05', 'Global code motion|gcm:0.05',
    'Lazy code motion:0.02', 'Value range propagation:0.05', 'Null check elimination:0.05', 'Scalar promotion|scalar replacement:0.05', 'Array contraction:0.02',
    'Software prefetching|data prefetching:0.1', 'Automatic parallelization|auto-parallelization:0.2', 'Reassociation:0.05', 'Fast-math|ffast-math:0.1',
    'Stack slot coloring:0.01', 'Shrink wrapping:0.02', 'Frame pointer omission|omit frame pointer:0.1', ],

  'Name a digital logic circuit or building block': [
    'BCD adder:0.2', 'Carry-skip adder|carry-bypass adder:0.1', 'Brent-Kung adder:0.05', 'Han-Carlson adder:0.02', 'Sklansky adder:0.02', 'Conditional sum adder:0.02',
    'Dadda multiplier:0.1', 'Restoring divider:0.05', 'Non-restoring divider:0.05', 'SRT divider|srt division:0.05', 'Phase-locked loop|pll:0.3',
    'Clock gating cell|integrated clock gate:0.05', 'Debouncer|switch debouncer:0.1', 'Edge detector:0.1', 'Monostable multivibrator|one-shot:0.1',
    'Astable multivibrator|555 timer:0.2', 'Ring oscillator:0.1', 'Binary to Gray converter|gray code converter:0.1', 'CRC generator:0.1', 'Hamming encoder:0.05',
    'Up/down counter:0.2', 'Modulo-N counter|mod-n counter:0.2', 'Decade counter|bcd counter:0.2', 'Universal shift register:0.1', 'SIPO register|serial-in parallel-out:0.2',
    'PISO register|parallel-in serial-out:0.2', 'FIFO buffer|fifo:0.3', 'Register file:0.3', 'DRAM cell|1t1c cell:0.05', 'Master-slave flip-flop:0.2',
    'Scan flip-flop:0.02', 'Bus driver|line driver:0.05', 'Level shifter:0.05', 'Address decoder:0.2', 'Majority voter|tmr voter:0.05', 'PAL|programmable array logic:0.1',
    'CPLD:0.1', 'FPGA:0.5', 'GAL|generic array logic:0.05', 'Content-addressable memory|cam:0.1', 'Pulse generator:0.05', 'Clock domain crossing fifo|async fifo:0.05',
  ],

  'Name a file system': [
    'ext:0.05', 'Xiafs:0.01', 'VxFS|veritas file system:0.02', 'GPFS|ibm spectrum scale:0.02', 'BeeGFS:0.01', 'OrangeFS|pvfs:0.01', 'MooseFS:0.01',
    'SeaweedFS:0.01', 'JuiceFS:0.01', 'Coda:0.01', 'AFS|andrew file system:0.05', 'DFS|distributed file system:0.05', 'LittleFS:0.02', 'SPIFFS:0.02',
    'LogFS:0.01', 'NOVA:0.01', 'WAFL:0.02', 'OneFS:0.01', 'HPFS:0.05', 'Files-11:0.02', 'ProDOS:0.02', 'Amiga FFS|amiga fast file system|ofs:0.02',
    's3fs:0.02', 'EncFS:0.02', 'eCryptfs:0.02', 'gocryptfs:0.01', 'aufs:0.02', 'UnionFS:0.02', 'configfs:0.01', 'hugetlbfs:0.02', 'pipefs:0.01',
    'sockfs:0.005', 'bpffs|bpf filesystem:0.01', 'tracefs:0.01', 'efivarfs:0.01', 'autofs:0.02', 'ISO 9660 Joliet|joliet:0.02',
  ],

  'Name a component inside a CPU': [
    'Clock tree|clock distribution network:0.05', 'Power management unit|pmu:0.1', 'Performance monitoring unit|performance counters:0.1', 'Snoop filter:0.02',
    'Coherence directory:0.02', 'L0 cache:0.05', 'Instruction length decoder:0.02', 'Register alias table|rat|rename unit|register renamer:0.2',
    'Load-store queue|lsq|load queue|store queue:0.2', 'Memory order buffer|mob:0.02', 'Scoreboard:0.1', 'Common data bus|cdb:0.1', 'Vector register file:0.05',
    'Tensor core|matrix unit|amx unit:0.1', 'Crypto engine|aes unit:0.05', 'Voltage regulator|fivr:0.05', 'Uncore|system agent:0.05', 'Microcode sequencer:0.05',
    'Trace cache:0.05', 'Pipeline registers|pipeline latches:0.2', 'Forwarding unit|bypass network:0.2', 'Hazard detection unit:0.1', 'Time stamp counter|tsc:0.05',
    'Segmentation unit:0.05', 'Branch unit|branch execution unit:0.1', 'Floating-point register file:0.05', 'Interrupt descriptor table register|idtr:0.01',
    'Transistors|transistor:0.5', ],

  'Name a computer bus or interconnect': [
    'PC/104:0.02', 'CompactPCI:0.02', 'PCI-X:0.1', 'Mini PCIe|mini pci express:0.1', 'ExpressCard:0.05', 'PCMCIA|pc card:0.2', 'CardBus:0.02', 'SATA Express:0.02',
    'U.2:0.05', 'M.2:0.3', 'eSATA:0.1', 'Fibre Channel:0.2', 'MDIO:0.01', 'SPMI:0.01', 'I3C:0.05', 'PMBus:0.02', 'LIN bus|lin:0.05', 'FlexRay:0.05', 'MOST bus:0.01',
    'Profibus:0.02', 'Modbus:0.1', 'RS-232|serial port:0.5', 'RS-485:0.2', 'RS-422:0.05', 'GPIB|ieee-488:0.05', 'Parallel port|centronics:0.2', 'Game port:0.02',
    'ADB|apple desktop bus:0.05', 'PS/2:0.3', 'Q-bus|qbus:0.02', 'Multibus:0.02', 'NuBus:0.02', 'SBus:0.02', 'Zorro:0.02', 'Gen-Z:0.02', 'OpenCAPI|capi:0.02',
    'CCIX:0.02', 'Network-on-chip|noc:0.1', 'TileLink:0.02', 'Avalon:0.02', 'CoreConnect:0.01', 'Open Core Protocol|ocp:0.01',
  ],

  'Name a version control system': [
    'Dimensions CM|serena dimensions:0.01', 'Team Coherence:0.005', 'QVCS:0.005', 'Razor:0.005', 'Git Annex|git-annex:0.05', 'DataLad:0.01', 'Quilt:0.05', 'Stacked Git|stgit:0.02', 'TopGit:0.01', ],


  'Name a C keyword or standard type': [
    'size_t:8', 'uint8_t|uint8|u8:4', 'uint16_t|uint16|u16:2', 'uint32_t|uint32|u32:4', 'uint64_t|uint64|uint_64|u64:4', 'int8_t|int8|i8:2', 'int16_t|int16:1.5',
    'int32_t|int32|i32:3', 'int64_t|int64|int_64|i64:3', 'ssize_t:1', 'ptrdiff_t:0.8', 'intptr_t:0.8', 'uintptr_t:0.8', 'intmax_t:0.3', 'uintmax_t:0.3',
    'int_fast32_t|int_fast8_t|int_fast16_t|int_fast64_t:0.1', 'int_least32_t|int_least8_t|int_least16_t|int_least64_t:0.05', 'uint_fast32_t|uint_fast8_t|uint_fast64_t:0.05',
    'uint_least32_t|uint_least8_t|uint_least64_t:0.03', 'wchar_t:0.8', 'char16_t:0.2', 'char32_t:0.2', 'char8_t:0.1', 'FILE:2', 'va_list:0.5', 'time_t:1', 'clock_t:0.5',
    'off_t:0.3', 'pid_t:0.5', 'max_align_t:0.1', 'nullptr_t:0.1', 'float_t:0.05', 'double_t:0.05', 'jmp_buf:0.2', 'sig_atomic_t:0.1', 'fpos_t:0.05', 'div_t:0.1',
    'ldiv_t:0.03', 'mbstate_t:0.03', 'wint_t:0.05', 'atomic_int:0.2', 'mtx_t:0.05', 'thrd_t:0.05', 'cnd_t:0.02', 'errno_t:0.05', 'rsize_t:0.02', 'pthread_t:0.5',
    'pthread_mutex_t:0.3', 'socklen_t:0.1', 'mode_t:0.1', 'uid_t:0.1', 'struct tm|tm:0.2', 'long long:2', 'long double:1', 'unsigned int|unsigned long:1', 'signed char:0.3',
    'unsigned char:1', '__int128:0.2', '_Float16:0.05', '__fp16:0.02',
  ],
  'Name a C++ keyword or standard type': [
    'std::string|string:10', 'size_t|std::size_t:6', 'uint64_t|uint64|uint_64|u64:3', 'uint32_t|uint32|u32:3', 'uint8_t|uint8|u8:2', 'uint16_t|uint16:1', 'int64_t|int64|int_64:2',
    'int32_t|int32:2', 'int16_t|int16:0.8', 'int8_t|int8:0.8', 'std::byte|byte:0.5', 'std::nullptr_t|nullptr_t:0.2', 'ptrdiff_t:0.5', 'intptr_t:0.3', 'uintptr_t:0.3',
    'std::string_view|string_view:1', 'std::vector|vector:8', 'std::map|map:3', 'std::array|array:2', 'std::pair|pair:2', 'std::tuple|tuple:1', 'std::optional|optional:1',
    'std::variant|variant:0.8', 'std::any|any:0.3', 'std::unique_ptr|unique_ptr:2', 'std::shared_ptr|shared_ptr:2', 'std::weak_ptr|weak_ptr:0.5', 'std::function|function:1',
    'std::span|span:0.3', 'std::thread|thread:0.8', 'std::mutex|mutex:0.8', 'std::atomic|atomic:0.5', 'std::initializer_list|initializer_list:0.3', 'std::ostream|ostream:0.3',
    'std::istream|istream:0.2', 'std::max_align_t|max_align_t:0.03', 'std::float16_t|float16_t:0.02', 'std::bfloat16_t|bfloat16_t:0.01', 'std::expected|expected:0.2',
    'std::bitset|bitset:0.5', 'std::complex|complex:0.2', 'std::chrono::duration|duration:0.1', 'std::deque|deque:0.5', 'std::set|set:1', 'std::unordered_map|unordered_map:1.5',
    'long long:1', 'long double:0.5', 'unsigned int:0.5', 'signed char:0.1', 'unsigned char:0.3',
  ],
};
