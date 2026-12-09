'use strict';

/** Extra accepted answers, part 5: the obvious answers that were missing. */
module.exports = {
  'Name a Linux kernel subsystem or feature': [
    'Memory management|mm|memory manager:30', 'Virtual memory:25', 'Page tables|page table:20', 'Paging|demand paging:15', 'Process management|processes:20',
    'Interrupt handling|interrupts|irq handling:15', 'System calls|syscalls|syscall interface:15', 'Device drivers|drivers:20', 'File systems|filesystem:15',
    'Networking stack|network stack|tcp/ip stack:12', 'IPC|inter-process communication:8', 'Signals:6', 'Pipes:4', 'Sockets:4', 'Context switching|context switch:8',
    'Threads|kernel threading|nptl:5', 'Spinlocks|spinlock:4', 'Mutexes|kernel mutex:2', 'Semaphores:2', 'Locking:2', 'kmalloc:2', 'vmalloc:1', 'DMA|dma engine:2',
    'Block devices|block device layer:2', 'Character devices|char devices:2', 'TTY layer|tty|terminal subsystem:1.5', 'Console|virtual console:0.5', 'Boot process|init:2',
    'mmap|memory mapping:2', 'Copy-on-write|cow:2', 'TLB|tlb shootdown:2', 'Huge pages|hugepages:1', 'NUMA:1', 'SMP|symmetric multiprocessing:1', 'Preemption|kernel preemption:1',
    'PREEMPT_RT|real-time linux|rt patch:0.5', 'Power management|suspend|hibernation:1.5', 'Clock source|clocksource:0.2', 'Timer wheel|timers|jiffies:0.5',
    'Page fault handler|page faults:2', 'MMU|memory management unit:2', 'Address space|virtual address space:1', 'Process control block|task_struct:1', 'Run queue|runqueue:0.5',
    'Load balancing|scheduler load balancing:0.2', 'Wait queues|waitqueue:0.3', 'Completion variables:0.05', 'Per-CPU variables|percpu:0.2', 'Kernel stack:0.3',
    'User space|userspace:0.5', 'Kernel space:0.5', 'Ring 0|protection rings:0.5', 'Bridge|linux bridge:0.2', 'Bonding|link aggregation:0.1',
    'Virtio:0.5', 'vhost:0.1', 'VFIO:0.2', 'IOMMU:0.3', 'GPIO subsystem|gpio:0.3', 'I2C subsystem|i2c:0.3', 'SPI subsystem|spi:0.2', 'Thermal subsystem|thermal:0.1',
    'Crypto API|kernel crypto api:0.2', 'Audit|auditd|linux audit:0.2', 'Integrity|ima|evm:0.05', 'dm-crypt|luks:0.3', 'Overlay filesystem|overlayfs:0.3', 'FUSE:0.5',
    'Page reclaim|lru lists|memory reclaim:0.2', 'Writeback|dirty page writeback:0.2', 'Readahead:0.1', 'Direct I/O|o_direct:0.1', 'Async I/O|aio:0.2',
  ],
  'Name a Linux system call': [
    'time:1', 'link:0.3', 'symlink:0.3', 'readlink:0.2', 'access:0.3', 'truncate:0.2', 'ftruncate:0.2', 'fcntl:0.5', 'flock:0.2', 'sched_setaffinity:0.1', 'getdents|getdents64:0.2',
    'alarm:0.3', 'pause:0.2', 'rt_sigprocmask|sigprocmask:0.2', 'shutdown:0.2', 'setsockopt:0.2', 'getsockopt:0.1', 'creat:0.2', 'sysinfo:0.05', 'times:0.05', 'getrusage:0.1',
    'setpgid:0.05', 'getpgid:0.05', 'personality:0.02', 'syslog:0.05', 'sendmmsg:0.02', 'recvmmsg:0.02', 'socketpair:0.1', 'getsockname:0.05', 'getpeername:0.05', 'execveat:0.02',
    'wait3:0.02', 'waitid:0.05', 'setgid:0.1', 'getgid:0.1', 'geteuid:0.1', 'mknod:0.1', 'fchdir:0.05', 'sched_getaffinity:0.02',
    'getpriority:0.05', 'setpriority:0.05', 'mlock:0.1', 'msync:0.1', 'mremap:0.1', 'membarrier:0.02', 'process_vm_readv:0.02', 'perf_event_open:0.1', 'fanotify_init:0.02',
    'timerfd_create:0.05', 'signalfd:0.05', 'memfd_create:0.05', 'copy_file_range:0.02', 'statfs:0.05', 'sync_file_range:0.01', 'fallocate:0.05', 'utimensat:0.02', 'kexec_load:0.02',
    'init_module|finit_module:0.05', 'delete_module:0.02', 'swapon:0.05', 'swapoff:0.02', 'sethostname:0.02', 'capget|capset:0.02', 'landlock_create_ruleset:0.01', 'openat2:0.01',
  ],
  'Name a Linux command-line tool': [
    'chgrp:0.2', 'passwd:0.5', 'su:1', 'useradd|adduser:0.5', 'id:0.3', 'env:0.3', 'export:0.5', 'alias:0.3', 'source:0.3', 'sleep:0.3', 'seq:0.1', 'printf:0.2', 'test:0.05',
    'basename:0.1', 'dirname:0.1', 'realpath:0.1', 'readlink:0.05', 'md5sum:0.2', 'sha256sum:0.2', 'base64:0.2', 'od:0.05', 'split:0.05', 'paste:0.05', 'join:0.02', 'comm:0.05',
    'column:0.05', 'fmt:0.02', 'fold:0.02', 'nl:0.02', 'rev:0.05', 'shuf:0.05', 'xdg-open:0.05', 'mkfs:0.1', 'fdisk:0.3', 'parted:0.1', 'fsck:0.2', 'blkid:0.05', 'lspci:0.2',
    'lsusb:0.2', 'lsmod:0.1', 'modprobe:0.2', 'insmod:0.1', 'rmmod:0.05', 'iptables:0.3', 'nft:0.05', 'ufw:0.2', 'dig:0.3', 'nslookup:0.3', 'host:0.05', 'whois:0.1', 'tcpdump:0.3',
    'nmap:0.5', 'telnet:0.2', 'ftp:0.1', 'sftp:0.1', 'mtr:0.05', 'arp:0.05', 'route:0.05', 'hostname:0.2', 'uptime:0.2', 'w:0.05', 'who:0.1', 'last:0.05', 'dmidecode:0.05',
    'sensors:0.05', 'iostat:0.05', 'vmstat:0.1', 'mpstat:0.02', 'sar:0.02', 'nproc:0.05', 'ulimit:0.1', 'renice:0.05', 'bg:0.1', 'fg:0.1', 'jobs:0.1', 'disown:0.02', 'trap:0.02',
    'at:0.02', 'timeout:0.05', 'tac:0.05', 'locate:0.2', 'updatedb:0.02', 'whereis:0.1', 'type:0.05', 'zcat:0.05', 'bzip2:0.05', 'xz:0.1', 'zstd:0.05', '7z:0.1',
    'ssh-keygen:0.2', 'gpg:0.2', 'openssl:0.3', 'cmake:0.3', 'clang:0.3', 'ld:0.1', 'as:0.05', 'ar:0.05', 'strip:0.05', 'objcopy:0.02', 'addr2line:0.02', 'pstree:0.05', 'fuser:0.02',
  ],
  'Name a CPU cache concept or term': [
    'TLB|translation lookaside buffer:3', 'Read miss:0.5', 'Write miss:0.5', 'Cache size:0.5', 'Block size|line size:0.5', 'Latency|cache latency:1', 'L1 cache|l1:4', 'L2 cache|l2:3',
    'L3 cache|l3|last-level cache|llc:3', 'Instruction cache|icache|i-cache:1', 'Data cache|dcache|d-cache:1', 'Unified cache:0.3', 'Cache controller:0.3', 'Cache bank|banking:0.1',
  ],
  'Name a component inside a CPU': [
    'Pipeline|instruction pipeline:3', 'Integrated GPU|igpu|integrated graphics:1', 'NPU|neural processing unit:0.3', 'Bus|internal bus:1',
  ],
  'Name a data structure': [
    'Tree map|treemap|sorted map:0.5', 'Bit field:0.05',
  ],
};
