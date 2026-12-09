'use strict';

/** Extra accepted answers, part 3. Same format as extra-answers-1.js. */
module.exports = {
  'Name an application-layer internet protocol': [
    'HTTP/2|http2:0.5', 'SMTPS:0.1', 'IMAPS:0.1', 'POP3S:0.05', 'FTPS:0.2', 'SCP|secure copy protocol:0.5', 'rsync protocol|rsync:0.3', 'DNS over TLS|dot:0.1',
    'LLMNR:0.05', 'NetBIOS:0.2', 'SSDP:0.05', 'UPnP:0.2', 'Zeroconf|bonjour:0.1', 'SNTP:0.05', 'PTP|precision time protocol:0.1',
    'MQTT-SN:0.01', 'STOMP:0.05', 'ZeroMQ|zmtp:0.05', 'DDS|data distribution service:0.05', 'Thrift:0.05', 'JSON-RPC:0.2',
    'XML-RPC:0.1', 'Diameter:0.05', 'TACACS+|tacacs:0.1', 'LDAPS:0.05', 'OCSP:0.05', 'ACME:0.05', 'EST|enrollment over secure transport:0.01',
    'SCEP:0.01', 'NETCONF:0.05', 'RESTCONF:0.01', 'gNMI:0.01', 'IPFIX|netflow:0.05', 'sFlow:0.02', 'ICAP:0.01', 'WebRTC:0.3', 'RTCP:0.1',
    'SRTP:0.05', 'H.323:0.1', 'MGCP:0.02', 'MSRP:0.01', 'IAX|iax2:0.02', 'SDP|session description protocol:0.1', 'Rlogin:0.1', 'Rsh:0.05', 'Rexec:0.02', 'X Display Manager Control Protocol|xdmcp:0.02', 'VNC|rfb|remote framebuffer:0.3', 'SPICE:0.02', 'ICA|citrix ica:0.02',
    'Mosh:0.05', 'AFP|apple filing protocol:0.1', 'iSCSI:0.2', 'NDMP:0.01', 'CalDAV:0.05', 'CardDAV:0.05', 'JMAP:0.02',
    'Sieve|managesieve:0.01', 'LMTP:0.02', 'UUCP:0.05', 'Archie:0.02', 'WAIS:0.02', 'Kademlia:0.05', 'IPFS:0.1', 'Nostr:0.02',
    'Tor protocol|onion routing:0.05', 'OpenVPN:0.2', 'WireGuard:0.2', 'IKE|ikev2:0.1', 'L2TP:0.1', 'PPTP:0.1', 'SOCKS|socks5:0.2', 'DNP3:0.02', 'BACnet:0.02', 'LwM2M:0.01', 'EtherNet/IP:0.01', 'Profinet:0.01',
    'DHCPv6:0.05', 'BOOTP:0.2', 'RARP:0.05', ],

  'Name a functional programming language': [
    'Standard ML of New Jersey|sml/nj:0.01', 'Moscow ML:0.01', 'MLton:0.01', 'Caml|caml light:0.05', 'Alice ML:0.01', 'Ur|ur/web:0.01', 'Links:0.01',
    'Wolfram Language|mathematica:0.1', 'Liquid Haskell:0.02', 'Cayenne:0.01',
    'Epigram:0.01', 'Twelf:0.01', 'Isabelle:0.05', 'F*|fstar:0.05', 'ATS:0.02', 'Kitten:0.01', 'Pony:0.02', 'Dhall:0.02', 'Jsonnet:0.02', 'Bosque:0.01', 'Effekt:0.01', 'Eff:0.01', 'Frank:0.01', 'Ante:0.01', 'Babashka:0.01', 'Janet:0.05', 'Carp:0.02', 'Chicken Scheme|chicken:0.05', 'Guile:0.1',
    'Chez Scheme:0.1', 'Gambit:0.02', 'MIT Scheme:0.05', 'Typed Racket:0.05', 'Arc:0.05', 'Shen:0.02', 'Qi:0.01', 'Pure:0.01', 'K|k language:0.05', 'Kdb+:0.01', 'BQN:0.05', 'Uiua:0.05', 'SequenceL:0.01', 'Sisal:0.02', 'Id:0.01', 'Lucid:0.05', 'Val:0.01', 'Charity:0.01',
    'Cogent:0.01', 'Oz|mozart:0.05', 'Cuneiform:0.01', ],

  'Name an operating system': [
    'Windows CE:0.1', 'DR-DOS:0.1', 'FreeDOS:0.2', 'PC DOS:0.05', 'OS/360:0.1', 'MVS:0.05', 'VM/CMS|z/vm:0.05', 'z/VSE|vse:0.02',
    'OS/400|ibm i:0.1', 'TOPS-10:0.05', 'TOPS-20:0.05', 'TENEX:0.02', 'ITS|incompatible timesharing system:0.05', 'CTSS:0.1', 'THE multiprogramming system:0.05',
    'RT-11:0.05', 'RSX-11:0.05', 'Ultrix:0.05', 'Tru64|digital unix:0.05', 'IRIX:0.1', 'SunOS:0.2', 'NeXTSTEP:0.3', 'OPENSTEP:0.05', 'Darwin:0.3',
    'Mac OS 9|classic mac os|system 7:0.3', 'A/UX:0.02', 'Coherent:0.02', 'UnixWare:0.05', 'SCO OpenServer|sco unix:0.05', 'GEOS:0.05', 'MorphOS:0.02', 'AROS:0.02', 'OS-9:0.05', 'LynxOS:0.02', 'INTEGRITY:0.02', 'ThreadX|azure rtos:0.05', 'RIOT|riot os:0.02', 'Contiki:0.05',
    'TinyOS:0.05', 'NuttX:0.05', 'Mbed OS:0.02', 'ChibiOS:0.02', 'RTEMS:0.02', 'eCos:0.02', 'uC/OS|micrium:0.05', 'L4|l4 microkernel:0.1',
    'Mach:0.2', 'Amoeba:0.05', 'Sprite:0.02', 'Chorus:0.01', 'Singularity:0.05', 'Midori:0.02', 'Barrelfish:0.02', 'Theseus:0.01', 'Genode:0.02',
    'Hubris:0.01', 'Tock:0.02', 'Oberon|oberon system:0.05', 'Pick|pick os:0.02', 'Xinu:0.1', 'xv6:0.3',
    'Pintos:0.1', 'Nachos:0.05', 'OS/161:0.05', 'JOS:0.02', 'Linux From Scratch|lfs:0.1', 'Raspberry Pi OS|raspbian:0.3', 'Rocky Linux:0.2', 'AlmaLinux:0.1',
    'Void Linux:0.1', 'Elementary OS:0.1', 'Zorin OS:0.05', 'EndeavourOS:0.1', 'Kubuntu:0.1', 'Xubuntu:0.05', 'Lubuntu:0.05', 'Qubes OS:0.1', 'Tails:0.1',
    'Whonix:0.02', 'Parrot OS:0.05', 'BlackArch:0.02', 'Puppy Linux:0.05', 'Tiny Core Linux:0.05', 'Damn Small Linux:0.02', 'Knoppix:0.05', 'Mageia:0.02',
    'PCLinuxOS:0.02', 'Solus:0.02', 'Clear Linux:0.02', 'Bazzite:0.02', 'SteamOS:0.2', 'Fedora Silverblue:0.02', 'CoreOS|fedora coreos:0.05', 'Talos Linux:0.02',
    'Bottlerocket:0.01', 'Flatcar:0.01', 'RancherOS:0.01', 'Amazon Linux:0.1', 'Oracle Linux:0.05', 'Scientific Linux:0.02', 'OpenWrt:0.2', 'DD-WRT:0.05',
    'pfSense:0.1', 'OPNsense:0.05', 'TrueNAS|freenas:0.1', 'Proxmox|proxmox ve:0.2', 'ESXi|vmware esxi:0.2', 'Xen:0.1', 'Junos:0.05', 'Cisco IOS:0.1',
    'NX-OS:0.02', 'EOS|arista eos:0.01', 'SONiC:0.02', 'Fire OS:0.05', 'LineageOS:0.2', 'GrapheneOS:0.1', 'CalyxOS:0.02', 'postmarketOS:0.05', 'Ubuntu Touch:0.05', 'Firefox OS:0.05', 'MeeGo:0.05', 'Maemo:0.05', 'Bada:0.02', 'Wear OS:0.05', 'Android TV|google tv:0.02',
    '9front:0.05', 'Research Unix|version 7 unix|v7:0.1', 'System V|svr4:0.2', 'BSD 4.4|4.4bsd:0.05', 'MidnightBSD:0.01',
    'GhostBSD:0.02', 'TrueOS|pc-bsd:0.02', ],

  'Name a cryptographic hash function': [
    'SHA-2|sha2:3', 'RIPEMD-128|ripemd128:0.05', 'RIPEMD-256:0.02', 'RIPEMD-320:0.02', 'MD5-crypt|md5crypt:0.05', 'SHA-crypt|sha512crypt|sha256crypt:0.05',
    'Kupyna:0.02', 'LSH:0.01', 'Ascon-Hash|ascon:0.05', 'Photon:0.01', 'Spongent:0.01', 'Quark:0.01', 'Lesamnta:0.001', 'ECHO:0.01',
    'Fugue:0.01', 'Hamsi:0.01', 'Luffa:0.01', 'Shabal:0.01', 'SHAvite-3:0.01', 'SIMD hash:0.01', 'CubeHash:0.02', 'BMW|blue midnight wish:0.01',
    'Radiogatún|radiogatun:0.02', 'Panama hash|panama:0.01', 'N-Hash:0.01', 'Haraka:0.01',
    'Rescue|rescue-prime:0.02', 'MiMC:0.02', 'Pedersen hash:0.02', 'Reinforced Concrete:0.01', 'Anemoi:0.01', 'Griffin:0.01', 'Tip5:0.01',
    'ParallelHash:0.02', 'TupleHash:0.01', 'cSHAKE:0.02', 'KMAC:0.05', 'Keccak-256|keccak256:0.5', 'Double SHA-256|sha256d:0.1',
    'Hash160:0.05', 'Equihash:0.02', 'Ethash:0.05', 'RandomX:0.05', 'X11:0.02', 'Catena:0.01', 'Makwa:0.01', 'Argon2id:0.3', 'Argon2i:0.1', 'Argon2d:0.1', ],

  'Name a built-in Python function': [
    'exit:0.3', 'quit:0.2', 'copyright:0.02', 'credits:0.02', 'license:0.02',
  ],

  'Name a well-known TCP or UDP port number': [
    '9100:0.05', '631:0.1', '1812:0.05', '1813:0.02', '3268:0.02', '3269:0.01', '5985:0.05', '5986:0.02',
    '8081:0.2', '8008:0.05', '8009:0.05', '9000:0.2', '9001:0.05', '9443:0.05', '10000:0.05', '11434:0.05', '15672:0.05', '2379:0.05', '2380:0.02',
    '10250:0.02', '30000:0.01', '4369:0.01', '6000:0.05', '6660:0.01', '7000:0.02', '7001:0.02', '7199:0.01', '8086:0.02', '8125:0.02', '8200:0.01',
    '8300:0.01', '8500:0.05', '8761:0.01', '9042:0.05', '9093:0.01', '9300:0.05', '9411:0.01', '50000:0.01', '50070:0.01', '5044:0.02',
    '5601:0.05', '5938:0.01', '6081:0.01', '4789:0.02', '4444:0.1', '31337:0.1', '1337:0.1', '6881:0.1', '3074:0.02', '27036:0.01', '19132:0.05',
    '7777:0.05', '28015:0.01', '2302:0.01', '9987:0.05', '64738:0.02', '1935:0.05', '8554:0.01', '3690:0.05', '2401:0.01', '5800:0.01', '5901:0.05',
    '3283:0.01', '548:0.05', '427:0.01', '1900:0.05', '5355:0.01', '853:0.05', '989:0.02', '990:0.05', '992:0.01', '1701:0.05', '1723:0.1',
    '1645:0.01', '1646:0.01', '2082:0.02', '2083:0.02', '2086:0.01', '2087:0.01', '2095:0.01', '2096:0.01', '3001:0.05', '4000:0.05',
    '4040:0.02', '4567:0.01', '4848:0.01', '5001:0.05', '5005:0.01', '5050:0.02', '5269:0.02', '5555:0.05', '5556:0.01', '6006:0.05',
    '6380:0.01', '6666:0.02', '7474:0.02', '7687:0.02', '8001:0.02', '8020:0.01', '8088:0.02', '8090:0.02', '8161:0.01', '8180:0.01', '8222:0.01',
    '8400:0.01', '8484:0.01', '8800:0.01', '8880:0.01', '8889:0.02', '9091:0.02', '9229:0.02', '9876:0.01', '9999:0.05', '12345:0.05',
    '24800:0.01', ],

  'Name a version control system': [
    'Code Co-op:0.01', 'Synergy|telelogic synergy|ibm synergy:0.01',
    'PVCS|serena pvcs:0.02', 'StarTeam:0.01', 'MKS Integrity|ptc integrity:0.01', 'Surround SCM:0.01', 'Kiln:0.01', 'Endevor:0.01', 'Panvalet:0.01',
    'CMVC|configuration management version control:0.01', 'Aegis:0.01', 'Vesta:0.01', 'SVK:0.02', 'OpenCVS:0.01', 'CVSNT:0.02', 'ArX:0.001',
    'Mononoke:0.01', 'Grace:0.01', 'Diversion:0.01', 'Oxen|oxen.ai:0.01', 'lakeFS:0.02',
    'Xet:0.01', 'Boar:0.01', 'IBM Rational Team Concert|rtc|jazz scm:0.01',
    'Source Depot:0.02', 'Got|game of trees:0.02', ],

  'Name a machine learning algorithm or model type': [
    'BERT:0.5', 'GPT|generative pre-trained transformer:1', 'Vision transformer|vit:0.3', 'CLIP:0.1', 'YOLO:0.3', 'AlexNet:0.2', 'VGG|vggnet:0.2', 'Inception|googlenet:0.1',
    'MobileNet:0.05', 'EfficientNet:0.05', 'DenseNet:0.05', 'LeNet:0.1', 'Mask R-CNN|r-cnn|faster r-cnn:0.1', 'SSD|single shot detector:0.02', 'DETR:0.02',
    'Stable Diffusion:0.1', 'NeRF|neural radiance field:0.05', 'Gaussian splatting:0.02', 'Normalizing flow|flow model:0.05', 'Energy-based model:0.02',
    'Deep belief network|dbn:0.1', 'Neural Turing machine:0.02', 'Capsule network|capsnet:0.05', 'Spiking neural network|snn:0.05', 'Echo state network|reservoir computing:0.02',
    'Liquid state machine:0.01', 'Kolmogorov-Arnold network|kan:0.02', 'State space model|mamba|s4:0.05', 'RWKV:0.02', 'Siamese network:0.05', 'Triplet network:0.01',
    'Seq2seq|sequence to sequence:0.1', 'Attention|attention mechanism:0.3', 'Encoder-decoder:0.1', 'Bidirectional LSTM|bilstm:0.05', 'Temporal convolutional network|tcn:0.02',
    'WaveNet:0.02', 'Pix2pix:0.02', 'CycleGAN:0.05', 'StyleGAN:0.05', 'DCGAN:0.02', 'Wasserstein GAN|wgan:0.02', 'Conditional GAN|cgan:0.02',
    'Denoising autoencoder:0.02', 'Sparse autoencoder:0.05', 'Contractive autoencoder:0.01', 'VQ-VAE:0.02', 'Masked autoencoder|mae:0.02', 'SimCLR:0.02', 'BYOL:0.01',
    'Word embeddings|glove:0.1', 'FastText:0.05', 'Doc2vec:0.02', 'TF-IDF:0.3', 'Bag of words:0.2', 'N-gram model|n-gram:0.2', 'Markov chain:0.3',
    'Markov decision process|mdp:0.1', 'SARSA:0.2', 'TD learning|temporal difference learning|td(lambda):0.2', 'Monte Carlo methods:0.05', 'Multi-armed bandit|bandit|ucb|thompson sampling:0.2',
    'A3C|a2c:0.1', 'DDPG:0.05', 'TD3:0.02', 'SAC|soft actor-critic:0.05', 'TRPO:0.05', 'AlphaZero|alphago:0.1', 'MuZero:0.02', 'RLHF:0.1', 'DPO|direct preference optimization:0.05',
    'Imitation learning|behavior cloning:0.05', 'Inverse reinforcement learning:0.02', 'Evolutionary algorithm|genetic algorithm:1', 'Particle swarm optimization|pso:0.2',
    'Simulated annealing:0.2', 'Gradient descent:2', 'Stochastic gradient descent|sgd:1', 'Adam|adam optimizer:0.5', 'Backpropagation:1', 'Kernel SVM|rbf svm:0.05', 'Support vector regression|svr:0.05', 'One-class SVM:0.02', 'Relevance vector machine:0.01', 'Kernel PCA:0.05', 'Independent component analysis|ica:0.1',
    'Non-negative matrix factorization|nmf:0.05', 'Singular value decomposition|svd:0.3', 'Matrix factorization|collaborative filtering:0.2', 'Factorization machine:0.02',
    'Apriori|association rules:0.2', 'FP-growth:0.05', 'K-medoids|pam:0.05', 'K-modes:0.01', 'Fuzzy c-means:0.05', 'OPTICS:0.05', 'HDBSCAN:0.05', 'BIRCH:0.02',
    'Affinity propagation:0.02', 'Agglomerative clustering:0.1', 'Divisive clustering:0.01', 'ID3:0.2', 'C4.5:0.2', 'CART:0.2', 'CHAID:0.02', 'M5 model tree:0.01',
    'Extra trees|extremely randomized trees:0.1', 'Gradient boosted decision trees|gbdt:0.05', 'Rotation forest:0.01', 'Bayesian optimization:0.05', 'Bayesian linear regression:0.05',
    'Quantile regression:0.02', 'Poisson regression:0.02', 'Generalized linear model|glm:0.05', 'Generalized additive model|gam:0.02', 'Locally weighted regression|loess|lowess:0.02',
    'Isotonic regression:0.02', 'Kernel density estimation|kde:0.05', 'Local outlier factor|lof:0.05', 'Learning vector quantization|lvq:0.02', 'Radial basis function network|rbf network:0.05',
    'Mixture density network:0.01', 'Neural ODE:0.02', 'Physics-informed neural network|pinn:0.02', 'Hypernetwork:0.01', 'Retrieval-augmented generation|rag:0.1', 'LoRA|low-rank adaptation:0.1', 'Knowledge distillation|distillation:0.05', 'Perceiver:0.01', 'Graph attention network|gat:0.05',
    'Graph convolutional network|gcn:0.05', 'GraphSAGE:0.02', 'Node2vec:0.02', 'DeepWalk:0.01', 'Maximum entropy classifier|maxent:0.02',
    'Winnow:0.01', 'Passive-aggressive:0.01', 'Online gradient descent:0.01', ],
};
