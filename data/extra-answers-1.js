'use strict';

/**
 * Extra accepted answers, merged into the sample questions by prompt.
 * Same compact format: "Answer|alias|alias:weight".
 */
module.exports = {
  'Name a sorting algorithm': [
    'Stalin sort|dropsort|drop sort:1.5', 'Miracle sort:0.5', 'Quantum bogosort:0.4', 'Bogobogosort:0.2', 'Bozosort|bozo sort:0.3',
    'Intelligent design sort:0.2', 'Thanos sort:0.4', 'Merge-insertion sort|ford-johnson|ford johnson algorithm:0.2', 'Tournament sort:0.3',
    'Polyphase merge sort:0.1', 'Cascade merge sort:0.05', 'Oscillating merge sort:0.05', 'External merge sort|external sort|external sorting:0.4',
    'Proxmap sort|proxmapsort:0.05', 'Spreadsort:0.05', 'Burstsort:0.05', 'American flag sort:0.05', 'Samplesort|sample sort:0.2',
    "Batcher's odd-even mergesort|odd-even merge sort|batcher sort:0.2", 'Natural merge sort:0.1', 'Bottom-up merge sort:0.2',
    '3-way quicksort|three-way quicksort|dutch national flag sort|three way partitioning:0.3', 'Randomized quicksort|random pivot quicksort:0.3',
    'Bingo sort:0.05', 'Exchange sort:0.1', 'Postman sort:0.05', 'Parallel merge sort:0.1', 'Shear sort|shearsort:0.05', 'Columnsort:0.02',
    'Weak-heap sort|weak heapsort:0.05', 'Ternary heapsort:0.05', 'Interpolation sort:0.1', 'Powersort:0.05', 'Glidesort:0.05', 'Fluxsort:0.02',
    'Quadsort:0.05', 'Ska sort:0.02', 'Crumsort:0.02', 'Driftsort:0.02', 'Ipnsort:0.02', 'Grailsort|grail sort:0.05', 'AKS sorting network|aks sort:0.05',
    'Poplar sort:0.02', 'Cartesian tree sort:0.05', 'Splaysort:0.02', 'Unshuffle sort:0.02', 'LSD radix sort|least significant digit radix sort:0.3',
    'MSD radix sort|most significant digit radix sort:0.2', 'Topological sort:0.3', 'Hybrid quicksort|quicksort with insertion sort:0.05', 'Median-of-medians quicksort:0.05',
    'Lomuto quicksort|lomuto partition:0.1', 'Hoare quicksort|hoare partition:0.1', 'Parallel quicksort:0.05', 'Sorting network|sorting networks:0.2',
    'Double selection sort|bidirectional selection sort:0.05', 
    'Multi-key quicksort|three-way radix quicksort:0.05', 'Pairwise sorting network:0.02', 
    'Histogram sort:0.05', 'Distribution sort:0.05', 
    
    'Worst sort|worstsort:0.05', 
  ],

  'Name a data structure': [
    'Singly linked list:2', 'Circular linked list:1', 'XOR linked list:0.3', 'Unrolled linked list:0.2', 'Self-organizing list:0.1',
    'Min-heap|min heap:2', 'Max-heap|max heap:2', 'D-ary heap|d ary heap:0.2', 'Soft heap:0.05', 'Brodal queue:0.05', 'Weak heap:0.05',
    'Min-max heap:0.1', 'Beap|bi-parental heap:0.02', 'Radix heap:0.05', 'AA tree:0.1', 'Weight-balanced tree:0.05', 'Tango tree:0.02',
    'Top tree:0.02', 'Link-cut tree:0.1', 'Euler tour tree:0.02', 'Order statistic tree:0.1', 'Ternary search tree:0.2', 'Suffix automaton:0.05',
    'DAWG|directed acyclic word graph:0.05', 'Wavelet tree:0.05', 'Sparse table:0.2', 'Li Chao tree:0.02', 'Persistent segment tree:0.05',
    'Binary decision diagram|bdd:0.1', 'Finger tree:0.05', 'Hash array mapped trie|hamt:0.05', 'Judy array:0.02', 'Bitboard:0.1',
    'Quotient filter:0.02', 'Cuckoo filter:0.05', 'XOR filter:0.02', 'Log-structured merge tree|lsm tree|lsm-tree:0.2', 'Fractal tree index|fractal tree:0.02',
    'Bw-tree:0.02', 'B* tree|b star tree:0.1', 'Range tree:0.05', 'Bounding volume hierarchy|bvh:0.1', 'BSP tree|binary space partitioning tree:0.1',
    'Ball tree:0.02', 'Vantage-point tree|vp tree:0.02', 'Cover tree:0.02', 'M-tree:0.01', 'Associative array:1', 'Linked hash map:0.3',
    'Distributed hash table|dht:0.1', 'Incidence matrix:0.1', 'Edge list:0.2', 'Hypergraph:0.05', 'Multigraph:0.05', 'Monotonic stack|monotonic queue:0.1',
    'Skew binomial heap:0.01', '2-3-4 tree|2-4 tree:0.1', 'Left-leaning red-black tree|llrb:0.05', 'Randomized binary search tree:0.02',
    'Counting Bloom filter:0.05', 'Inverted index:0.2', 'Dancing links|dlx:0.05', 'Sparse set:0.02', 'Tagged union|variant|discriminated union:0.2',
    'String:1', 'Double-ended priority queue|depq:0.02', 'Heap-ordered binary tree|tournament tree|winner tree:0.05',
    'Hash trie:0.02', 'Doubly connected edge list|dcel|half-edge:0.05', 'Spatial hash|spatial hashing:0.05', 'Hash list:0.01',
    'Persistent data structure:0.1', 'Zip tree:0.01', 'Y-fast trie:0.02', 'X-fast trie:0.02', 'Fusion tree:0.02', 'Succinct data structure:0.02',
    'Rank-select bit vector|rank select:0.01', 'Lookup table|lut:0.1', 'Free list:0.05', 'Circular doubly linked list:0.1','Jagged array:0.05', 'Parallel array:0.02', 'Hashed array tree:0.01', 'Optimal binary search tree:0.05', 'Threaded binary tree:0.1',
    'Complete binary tree:0.2', 'Full binary tree:0.1', 'Perfect binary tree:0.05', 'Balanced binary tree|balanced tree|self-balancing bst:0.3',
    'N-ary tree|k-ary tree|multiway tree:0.2', 'General tree:0.05', 'Forest:0.05', 
  ],

  'Name a CPU instruction set architecture': [
    'ARMv8|armv8-a:0.5', 'ARMv7:0.3', 'ARMv9:0.2', 'RV32I|rv64i|rv64gc:0.2', 'IA-16|x86-16|16-bit x86:0.1', 
    'MIPS64:0.1', 'microMIPS:0.02', 'nanoMIPS:0.01', 'SPARC V9|sparc64:0.1', 'Motorola 6800|6800:0.2', 'Motorola 6809|6809:0.1',
    'Intel 4004|4004:0.3', 'Intel 8008|8008:0.1', 'Intel 8085|8085:0.3', 'Intel 8048|mcs-48:0.05', 'Intel i860|i860:0.05', 'Intel i960|i960:0.05',
    'Intel iAPX 432|iapx 432:0.02', 'NS32000|ns32k:0.02', 'Z8000|zilog z8000:0.02', 'eZ80:0.01', 'WDC 65816|65816|65c816:0.1', '65C02:0.05',
    'HP Saturn|saturn:0.01', 'Am29000|amd 29000|29k:0.02', 'Clipper:0.01', 'Motorola 88000|88k|m88k:0.05', 'AVR32:0.02',
    'H8|renesas h8:0.02', 'RX|renesas rx:0.01', 'RL78:0.01', 'M32R:0.01', 'V850:0.01', 'SH-2|superh 2:0.02', 'CRIS|etrax cris:0.01',
    'Nios II:0.05', 'LatticeMico32|lm32:0.01', 'C-SKY|csky:0.01', 'Andes|andestar|nds32:0.01', 'Kalimba:0.01', 'TMS320|c6000|c64x:0.05',
    'SHARC:0.02', 'TMS9900:0.02', 'CDC 6600:0.05', 'PDP-8:0.2', 'PDP-10|dec-10:0.1', 'IBM 701:0.02', 'IBM 7090:0.02', 'Burroughs B5000|b5000:0.05',
    'ICL 1900:0.01', 'Cray-1|cray:0.1', 'Transmeta Crusoe:0.02', 'Mill|mill architecture:0.05', 
    'eBPF|bpf:0.2', 'PTX|nvidia ptx:0.1', 'AMD GCN|gcn:0.05', 'RDNA:0.05', 'CUDA SASS|sass:0.02', 'MOS 6510|6510:0.05',
    'Hitachi 6309|6309:0.01', 'MicroVAX:0.01', 'OpenRISC 1000|or1k:0.01',
    'Sunway|sw64:0.01', 'MCS-96|8096:0.01', 'RCA 1802|cosmac:0.05', 'Signetics 2650:0.01', 'F8|fairchild f8:0.01', 
    'ARMv6-M|cortex-m0:0.05', 'ARMv7-M|cortex-m:0.1', 'CHIP-8:0.2', 'MIX:0.1', 'Y86|y86-64:0.2', 'LC-2:0.02', 'MARIE:0.1',
    'Hack|hack computer|nand2tetris:0.2', 'SIC|simplified instructional computer:0.02', 'DLX:0.1', 'Little Man Computer|lmc:0.1', 'RISC I|berkeley risc:0.05',
    'Stanford MIPS:0.02', 'ARM2:0.05', 'ARMv4|armv4t:0.02', 'LEG|legv8:0.1', 'IBM 1401:0.05',
  ],

  'Name a C keyword or standard type': [
    'asm:0.2', '_Decimal32:0.01', '_Decimal64:0.01', '_Decimal128:0.01', '_BitInt:0.05', 
  ],

  'Name a CPU scheduling or page replacement algorithm': [
    'Non-preemptive priority:0.1', 'Preemptive priority:0.1', 'Enhanced second chance|enhanced clock|nru clock:0.05', 'Not frequently used|nfu:0.3',
    'Page fault frequency|pff:0.1', 'Longest job first|ljf:0.2', 'Longest remaining time first|lrtf:0.1', 'Proportional share scheduling:0.05',
    'Weighted round robin|wrr:0.2', 'Cooperative scheduling|cooperative multitasking:0.2',
    'Preemptive scheduling|preemptive multitasking:0.2', 'Two-level scheduling:0.05', 'Real-time scheduling:0.05', 'Sporadic server:0.01', 'Priority inheritance:0.1',
    'Priority ceiling protocol:0.05', 'GCLOCK|generalized clock:0.02',
    'ULE scheduler|ule:0.02', 
    'Least frequently used with aging|lfu aging:0.02', 'Most frequently used|mfu:0.3', 'Segmented LRU|slru:0.05', 'TinyLFU|w-tinylfu:0.05', 'S3-FIFO:0.02',
    'Pseudo-LRU|plru:0.2', 
  ],

  'Name a logic gate': [
    'Converse implication:0.1', 'Schmitt trigger inverter:0.05', 'Open-collector gate|open drain:0.05',
    'Transmission gate:0.2', 'C-element|muller c-element:0.1', 'AND-OR-Invert|aoi gate:0.1', 'OR-AND-Invert|oai gate:0.05', 'Threshold gate:0.05',
    'Peres gate:0.05', 'Controlled-Z|cz gate:0.1', 'Controlled phase gate|cphase:0.05', 'Square root of NOT|sqrt not|sqrt x:0.1', 'Rotation gate|rx|ry|rz:0.1',
    'iSWAP:0.05', 'Deutsch gate:0.02', 'Ising gate|xx gate|molmer-sorensen:0.02', 'Wired-AND|wired and:0.05', 'Wired-OR|wired or:0.05',
    'Pass gate|pass transistor:0.1', 'Identity gate|identity:0.1', 
    'Diode logic gate|diode-resistor logic:0.02', 'Phase shift gate|r gate|p gate:0.02',
  ],
};
