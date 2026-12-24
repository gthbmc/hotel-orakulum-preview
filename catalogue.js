window.HOTEL = {
  "floors": [
    {
      "n": 1,
      "prop": "cap",
      "color": "#f0785a",
      "ids": [
        "ai",
        "ml",
        "tdata",
        "model",
        "train",
        "weights",
        "infer",
        "gen",
        "fm",
        "llm",
        "open",
        "token",
        "prompt",
        "ctx",
        "reason",
        "emb",
        "ft",
        "align",
        "dist",
        "hall",
        "nondet"
      ]
    },
    {
      "n": 2,
      "prop": "key",
      "color": "#3f9aa3",
      "ids": [
        "sys",
        "sprompt",
        "asst",
        "vdb",
        "rag",
        "tool",
        "agent",
        "mem",
        "mcp",
        "conn",
        "browser",
        "coder",
        "multi",
        "a2a",
        "hitl"
      ]
    },
    {
      "n": 3,
      "prop": "lamp",
      "color": "#e9b64c",
      "ids": [
        "safe",
        "surf",
        "bound",
        "blast",
        "least",
        "threat",
        "box",
        "shared",
        "sep",
        "asr"
      ]
    },
    {
      "n": 4,
      "prop": "mail",
      "color": "#e2523c",
      "ids": [
        "adv",
        "pi",
        "dpi",
        "ipi",
        "zpi",
        "mpi",
        "invis",
        "jail",
        "spl",
        "sid",
        "ioh",
        "exfil",
        "agency",
        "misinfo",
        "dow"
      ]
    },
    {
      "n": 5,
      "prop": "poison",
      "color": "#8d2f4b",
      "ids": [
        "life",
        "dprov",
        "dpois",
        "back",
        "mpois",
        "fta",
        "ragp",
        "aires",
        "rlhf",
        "emis"
      ]
    },
    {
      "n": 6,
      "prop": "diary",
      "color": "#5b6fb5",
      "ids": [
        "theft",
        "extr",
        "distat",
        "tdx",
        "memb",
        "attr",
        "inv",
        "einv"
      ]
    },
    {
      "n": 7,
      "prop": "crate",
      "color": "#c98a3c",
      "ids": [
        "chain",
        "hub",
        "malm",
        "mprov",
        "sign",
        "card",
        "bom",
        "slop",
        "vibe",
        "third",
        "shadow"
      ]
    },
    {
      "n": 8,
      "prop": "case",
      "color": "#2f7f6d",
      "ids": [
        "agid",
        "trif",
        "goal",
        "toolm",
        "deputy",
        "uce",
        "mempois",
        "toolp",
        "rug",
        "inter",
        "worm",
        "casc",
        "trust",
        "rogue"
      ]
    },
    {
      "n": 9,
      "prop": "mask",
      "color": "#d0548a",
      "ids": [
        "deep",
        "voice",
        "phish",
        "mal",
        "jack",
        "orch",
        "vuln",
        "persona"
      ]
    },
    {
      "n": 10,
      "prop": "button",
      "color": "#3b7dc4",
      "ids": [
        "did",
        "guard",
        "inf",
        "outf",
        "hier",
        "design",
        "perm",
        "sand",
        "egress",
        "gate",
        "rate",
        "kill",
        "obs",
        "ir",
        "red",
        "eval",
        "advt",
        "dp",
        "water"
      ]
    },
    {
      "n": 11,
      "prop": "seal",
      "color": "#6b2a3f",
      "ids": [
        "gov",
        "rai",
        "invt",
        "risk",
        "impact",
        "expl",
        "nist",
        "i42001",
        "i23894",
        "i27090",
        "act",
        "role",
        "high",
        "gpai",
        "audit",
        "owasp",
        "atlas",
        "aup"
      ]
    }
  ],
  "terms": {
    "ai": {
      "en": "Artificial intelligence (AI)",
      "x": [],
      "n": [
        "ml",
        "gen",
        "fm",
        "llm",
        "model"
      ]
    },
    "ml": {
      "en": "Machine learning (ML)",
      "x": [],
      "n": [
        "ai"
      ]
    },
    "tdata": {
      "en": "Training data",
      "x": [
        "weights"
      ],
      "n": []
    },
    "model": {
      "en": "Model",
      "x": [
        "weights",
        "sys"
      ],
      "n": [
        "fm",
        "llm",
        "open",
        "ai"
      ]
    },
    "train": {
      "en": "Training",
      "x": [
        "infer",
        "ft"
      ],
      "n": []
    },
    "weights": {
      "en": "Parameters (weights)",
      "x": [
        "tdata",
        "token"
      ],
      "n": [
        "model"
      ]
    },
    "infer": {
      "en": "Inference",
      "x": [
        "train"
      ],
      "n": []
    },
    "gen": {
      "en": "Generative AI",
      "x": [
        "ml"
      ],
      "n": [
        "ai",
        "llm",
        "fm"
      ]
    },
    "fm": {
      "en": "Foundation model",
      "x": [
        "open",
        "gpai"
      ],
      "n": [
        "llm",
        "model",
        "gpai"
      ]
    },
    "llm": {
      "en": "Large language model (LLM)",
      "x": [
        "reason",
        "emb"
      ],
      "n": [
        "fm",
        "model",
        "ai",
        "gen"
      ]
    },
    "open": {
      "en": "Open-weight model",
      "x": [
        "fm"
      ],
      "n": [
        "model"
      ]
    },
    "token": {
      "en": "Token",
      "x": [
        "emb",
        "weights"
      ],
      "n": []
    },
    "prompt": {
      "en": "Prompt",
      "x": [
        "ctx",
        "sprompt"
      ],
      "n": []
    },
    "ctx": {
      "en": "Context window",
      "x": [
        "mem",
        "prompt"
      ],
      "n": []
    },
    "reason": {
      "en": "Reasoning model",
      "x": [
        "ft"
      ],
      "n": [
        "llm"
      ]
    },
    "emb": {
      "en": "Embedding",
      "x": [
        "token",
        "vdb"
      ],
      "n": []
    },
    "ft": {
      "en": "Fine-tuning",
      "x": [
        "train",
        "rag",
        "dist"
      ],
      "n": []
    },
    "align": {
      "en": "Alignment (safety training)",
      "x": [
        "guard",
        "ft"
      ],
      "n": []
    },
    "dist": {
      "en": "Distillation",
      "x": [
        "distat",
        "ft"
      ],
      "n": []
    },
    "hall": {
      "en": "Hallucination",
      "x": [
        "misinfo",
        "nondet"
      ],
      "n": []
    },
    "nondet": {
      "en": "Non-determinism",
      "x": [
        "hall",
        "asr"
      ],
      "n": []
    },
    "sys": {
      "en": "AI system",
      "x": [
        "model",
        "asst"
      ],
      "n": []
    },
    "sprompt": {
      "en": "System prompt",
      "x": [
        "prompt",
        "guard"
      ],
      "n": []
    },
    "asst": {
      "en": "AI assistant",
      "x": [
        "agent",
        "sys"
      ],
      "n": []
    },
    "vdb": {
      "en": "Vector database",
      "x": [
        "emb",
        "rag"
      ],
      "n": []
    },
    "rag": {
      "en": "Retrieval-augmented generation (RAG)",
      "x": [
        "ft",
        "vdb"
      ],
      "n": []
    },
    "tool": {
      "en": "Tool (function calling)",
      "x": [
        "conn",
        "agent"
      ],
      "n": []
    },
    "agent": {
      "en": "AI agent",
      "x": [
        "asst",
        "tool",
        "multi"
      ],
      "n": []
    },
    "mem": {
      "en": "Agent memory",
      "x": [
        "ctx",
        "vdb"
      ],
      "n": []
    },
    "mcp": {
      "en": "Model Context Protocol (MCP)",
      "x": [
        "a2a",
        "conn"
      ],
      "n": []
    },
    "conn": {
      "en": "Connector (plugin)",
      "x": [
        "tool",
        "mcp"
      ],
      "n": []
    },
    "browser": {
      "en": "Agentic browser",
      "x": [
        "asst"
      ],
      "n": [
        "agent"
      ]
    },
    "coder": {
      "en": "AI coding assistant",
      "x": [
        "vibe"
      ],
      "n": [
        "agent",
        "asst"
      ]
    },
    "multi": {
      "en": "Multi-agent system",
      "x": [
        "a2a"
      ],
      "n": [
        "agent"
      ]
    },
    "a2a": {
      "en": "Agent-to-agent protocol (A2A)",
      "x": [
        "mcp",
        "multi"
      ],
      "n": []
    },
    "hitl": {
      "en": "Human-in-the-loop",
      "x": [
        "kill",
        "trust"
      ],
      "n": []
    },
    "safe": {
      "en": "AI safety and AI security",
      "x": [],
      "n": []
    },
    "surf": {
      "en": "AI attack surface",
      "x": [
        "blast",
        "bound"
      ],
      "n": []
    },
    "bound": {
      "en": "Trust boundary",
      "x": [
        "sep",
        "surf"
      ],
      "n": []
    },
    "blast": {
      "en": "Blast radius",
      "x": [
        "surf",
        "least"
      ],
      "n": []
    },
    "least": {
      "en": "Least privilege (for AI)",
      "x": [
        "blast",
        "perm"
      ],
      "n": []
    },
    "threat": {
      "en": "AI threat modelling",
      "x": [
        "red",
        "risk"
      ],
      "n": []
    },
    "box": {
      "en": "White-box and black-box attacks",
      "x": [],
      "n": []
    },
    "shared": {
      "en": "Shared responsibility model (for AI)",
      "x": [
        "third",
        "role"
      ],
      "n": []
    },
    "sep": {
      "en": "Instruction and data separation",
      "x": [
        "bound",
        "hier"
      ],
      "n": []
    },
    "asr": {
      "en": "Attack success rate (ASR)",
      "x": [
        "eval",
        "nondet"
      ],
      "n": []
    },
    "adv": {
      "en": "Adversarial example (evasion attack)",
      "x": [
        "pi",
        "dpois"
      ],
      "n": []
    },
    "pi": {
      "en": "Prompt injection",
      "x": [
        "jail"
      ],
      "n": [
        "dpi",
        "ipi",
        "zpi",
        "mpi",
        "invis",
        "goal"
      ]
    },
    "dpi": {
      "en": "Direct prompt injection",
      "x": [
        "ipi",
        "jail"
      ],
      "n": [
        "pi"
      ]
    },
    "ipi": {
      "en": "Indirect prompt injection",
      "x": [
        "dpi",
        "ragp"
      ],
      "n": [
        "pi",
        "zpi",
        "mpi",
        "invis"
      ]
    },
    "zpi": {
      "en": "Zero-click prompt injection",
      "x": [
        "ipi",
        "exfil"
      ],
      "n": [
        "pi",
        "ipi"
      ]
    },
    "mpi": {
      "en": "Multimodal prompt injection",
      "x": [
        "invis",
        "adv"
      ],
      "n": [
        "pi",
        "ipi"
      ]
    },
    "invis": {
      "en": "Invisible text",
      "x": [
        "mpi"
      ],
      "n": [
        "pi",
        "ipi"
      ]
    },
    "jail": {
      "en": "Jailbreak",
      "x": [
        "dpi",
        "fta"
      ],
      "n": []
    },
    "spl": {
      "en": "System prompt leakage",
      "x": [
        "sid"
      ],
      "n": []
    },
    "sid": {
      "en": "Sensitive information disclosure",
      "x": [
        "spl",
        "tdx"
      ],
      "n": [
        "exfil"
      ]
    },
    "ioh": {
      "en": "Improper output handling",
      "x": [
        "exfil",
        "outf",
        "uce"
      ],
      "n": []
    },
    "exfil": {
      "en": "Link and image exfiltration",
      "x": [
        "ioh",
        "zpi"
      ],
      "n": [
        "sid"
      ]
    },
    "agency": {
      "en": "Excessive agency",
      "x": [
        "toolm",
        "least"
      ],
      "n": []
    },
    "misinfo": {
      "en": "Misinformation",
      "x": [
        "hall",
        "trust"
      ],
      "n": []
    },
    "dow": {
      "en": "Unbounded consumption (denial of wallet)",
      "x": [
        "jack",
        "rate"
      ],
      "n": []
    },
    "life": {
      "en": "AI lifecycle",
      "x": [
        "chain"
      ],
      "n": []
    },
    "dprov": {
      "en": "Data provenance",
      "x": [
        "mprov",
        "card"
      ],
      "n": []
    },
    "dpois": {
      "en": "Data poisoning",
      "x": [
        "mpois",
        "ragp"
      ],
      "n": [
        "back",
        "rlhf"
      ]
    },
    "back": {
      "en": "Backdoor (trojan model)",
      "x": [
        "jail",
        "emis"
      ],
      "n": [
        "dpois",
        "mpois"
      ]
    },
    "mpois": {
      "en": "Model poisoning",
      "x": [
        "dpois",
        "fta"
      ],
      "n": [
        "back"
      ]
    },
    "fta": {
      "en": "Fine-tuning attack",
      "x": [
        "jail",
        "emis",
        "mpois"
      ],
      "n": []
    },
    "ragp": {
      "en": "RAG poisoning",
      "x": [
        "dpois",
        "aires",
        "ipi"
      ],
      "n": []
    },
    "aires": {
      "en": "AI result poisoning",
      "x": [
        "ragp"
      ],
      "n": []
    },
    "rlhf": {
      "en": "Preference data poisoning (RLHF poisoning)",
      "x": [
        "dpois",
        "align"
      ],
      "n": [
        "back"
      ]
    },
    "emis": {
      "en": "Emergent misalignment",
      "x": [
        "fta",
        "back"
      ],
      "n": []
    },
    "theft": {
      "en": "Model theft",
      "x": [
        "extr",
        "distat"
      ],
      "n": []
    },
    "extr": {
      "en": "Model extraction",
      "x": [
        "theft",
        "distat"
      ],
      "n": [
        "distat"
      ]
    },
    "distat": {
      "en": "Distillation attack",
      "x": [
        "dist",
        "theft"
      ],
      "n": [
        "extr"
      ]
    },
    "tdx": {
      "en": "Training data extraction",
      "x": [
        "inv",
        "memb"
      ],
      "n": []
    },
    "memb": {
      "en": "Membership inference",
      "x": [
        "attr",
        "tdx"
      ],
      "n": []
    },
    "attr": {
      "en": "Attribute inference",
      "x": [
        "memb",
        "inv"
      ],
      "n": []
    },
    "inv": {
      "en": "Model inversion",
      "x": [
        "tdx",
        "einv"
      ],
      "n": []
    },
    "einv": {
      "en": "Embedding inversion",
      "x": [
        "inv",
        "tdx"
      ],
      "n": []
    },
    "chain": {
      "en": "AI supply chain",
      "x": [
        "life",
        "third"
      ],
      "n": []
    },
    "hub": {
      "en": "Model hub",
      "x": [
        "mprov",
        "chain"
      ],
      "n": []
    },
    "malm": {
      "en": "Malicious model file",
      "x": [
        "mpois",
        "back"
      ],
      "n": []
    },
    "mprov": {
      "en": "Model provenance",
      "x": [
        "dprov",
        "sign",
        "card"
      ],
      "n": []
    },
    "sign": {
      "en": "Model signing",
      "x": [
        "mprov",
        "water"
      ],
      "n": []
    },
    "card": {
      "en": "Model card",
      "x": [
        "bom",
        "mprov"
      ],
      "n": []
    },
    "bom": {
      "en": "AI bill of materials (AI-BOM)",
      "x": [
        "card",
        "invt"
      ],
      "n": []
    },
    "slop": {
      "en": "Package hallucination (slopsquatting)",
      "x": [
        "hall",
        "vibe"
      ],
      "n": []
    },
    "vibe": {
      "en": "Vibe coding",
      "x": [
        "coder",
        "shadow"
      ],
      "n": []
    },
    "third": {
      "en": "Third-party AI risk",
      "x": [
        "shadow",
        "chain",
        "shared"
      ],
      "n": []
    },
    "shadow": {
      "en": "Shadow AI",
      "x": [
        "third",
        "aup",
        "invt"
      ],
      "n": []
    },
    "agid": {
      "en": "Agent identity (non-human identity)",
      "x": [
        "least",
        "deputy"
      ],
      "n": []
    },
    "trif": {
      "en": "Lethal trifecta",
      "x": [
        "agency"
      ],
      "n": []
    },
    "goal": {
      "en": "Agent goal hijacking (ASI01)",
      "x": [
        "deputy",
        "toolm",
        "rogue"
      ],
      "n": [
        "ipi",
        "pi"
      ]
    },
    "toolm": {
      "en": "Tool misuse (ASI02)",
      "x": [
        "agency",
        "rogue",
        "goal"
      ],
      "n": []
    },
    "deputy": {
      "en": "Confused deputy",
      "x": [
        "goal",
        "toolm",
        "agid"
      ],
      "n": []
    },
    "uce": {
      "en": "Unexpected code execution (ASI05)",
      "x": [
        "ioh",
        "toolm",
        "malm"
      ],
      "n": []
    },
    "mempois": {
      "en": "Memory poisoning (ASI06)",
      "x": [
        "ragp",
        "mem",
        "dpois"
      ],
      "n": []
    },
    "toolp": {
      "en": "Tool poisoning",
      "x": [
        "rug",
        "toolm"
      ],
      "n": [
        "ipi",
        "pi"
      ]
    },
    "rug": {
      "en": "MCP rug pull",
      "x": [
        "toolp"
      ],
      "n": [
        "chain"
      ]
    },
    "inter": {
      "en": "Insecure inter-agent communication (ASI07)",
      "x": [
        "worm",
        "a2a",
        "casc"
      ],
      "n": []
    },
    "worm": {
      "en": "AI worm",
      "x": [
        "casc",
        "inter"
      ],
      "n": []
    },
    "casc": {
      "en": "Cascading failure (ASI08)",
      "x": [
        "worm",
        "inter"
      ],
      "n": []
    },
    "trust": {
      "en": "Human-agent trust exploitation (ASI09)",
      "x": [
        "hitl",
        "misinfo"
      ],
      "n": []
    },
    "rogue": {
      "en": "Rogue agent (ASI10)",
      "x": [
        "goal",
        "toolm"
      ],
      "n": []
    },
    "deep": {
      "en": "Deepfake",
      "x": [
        "voice",
        "persona"
      ],
      "n": []
    },
    "voice": {
      "en": "Voice cloning",
      "x": [
        "deep"
      ],
      "n": []
    },
    "phish": {
      "en": "AI-enabled phishing",
      "x": [
        "persona",
        "voice"
      ],
      "n": []
    },
    "mal": {
      "en": "LLM-powered malware",
      "x": [
        "orch",
        "vuln"
      ],
      "n": []
    },
    "jack": {
      "en": "LLMjacking",
      "x": [
        "dow",
        "theft"
      ],
      "n": []
    },
    "orch": {
      "en": "AI-orchestrated cyberattack",
      "x": [
        "mal",
        "vuln"
      ],
      "n": []
    },
    "vuln": {
      "en": "AI-assisted vulnerability discovery",
      "x": [
        "orch",
        "red"
      ],
      "n": []
    },
    "persona": {
      "en": "Synthetic persona",
      "x": [
        "deep",
        "phish"
      ],
      "n": []
    },
    "did": {
      "en": "Defence in depth",
      "x": [
        "guard"
      ],
      "n": []
    },
    "guard": {
      "en": "Guardrails",
      "x": [
        "align",
        "did"
      ],
      "n": [
        "inf",
        "outf"
      ]
    },
    "inf": {
      "en": "Input filtering",
      "x": [
        "outf",
        "hier"
      ],
      "n": [
        "guard"
      ]
    },
    "outf": {
      "en": "Output filtering",
      "x": [
        "inf",
        "egress",
        "ioh"
      ],
      "n": [
        "guard"
      ]
    },
    "hier": {
      "en": "Instruction hierarchy",
      "x": [
        "sep",
        "align"
      ],
      "n": []
    },
    "design": {
      "en": "Injection-resistant design patterns",
      "x": [
        "sep",
        "sand",
        "inf"
      ],
      "n": []
    },
    "perm": {
      "en": "Permission-aware retrieval",
      "x": [
        "least",
        "rag"
      ],
      "n": []
    },
    "sand": {
      "en": "Sandboxing",
      "x": [
        "egress",
        "design"
      ],
      "n": []
    },
    "egress": {
      "en": "Egress control",
      "x": [
        "outf",
        "sand",
        "gate"
      ],
      "n": []
    },
    "gate": {
      "en": "AI gateway",
      "x": [
        "egress",
        "obs",
        "rate"
      ],
      "n": []
    },
    "rate": {
      "en": "Rate limiting",
      "x": [
        "dow",
        "gate"
      ],
      "n": []
    },
    "kill": {
      "en": "Kill switch",
      "x": [
        "hitl",
        "ir"
      ],
      "n": []
    },
    "obs": {
      "en": "AI observability",
      "x": [
        "gate",
        "eval"
      ],
      "n": []
    },
    "ir": {
      "en": "AI incident response",
      "x": [
        "kill",
        "obs"
      ],
      "n": []
    },
    "red": {
      "en": "AI red teaming",
      "x": [
        "eval",
        "threat"
      ],
      "n": []
    },
    "eval": {
      "en": "Model evaluation (evals)",
      "x": [
        "red",
        "asr"
      ],
      "n": []
    },
    "advt": {
      "en": "Adversarial training",
      "x": [
        "red",
        "align"
      ],
      "n": []
    },
    "dp": {
      "en": "Differential privacy",
      "x": [
        "memb"
      ],
      "n": []
    },
    "water": {
      "en": "Watermarking and content provenance",
      "x": [
        "sign",
        "deep"
      ],
      "n": []
    },
    "gov": {
      "en": "AI governance",
      "x": [
        "rai",
        "aup"
      ],
      "n": []
    },
    "rai": {
      "en": "Responsible AI",
      "x": [
        "gov"
      ],
      "n": []
    },
    "invt": {
      "en": "AI inventory",
      "x": [
        "bom",
        "shadow"
      ],
      "n": []
    },
    "risk": {
      "en": "AI risk assessment",
      "x": [
        "impact",
        "threat"
      ],
      "n": []
    },
    "impact": {
      "en": "AI impact assessment",
      "x": [
        "risk",
        "i23894"
      ],
      "n": []
    },
    "expl": {
      "en": "Explainability and transparency",
      "x": [
        "card",
        "rai"
      ],
      "n": []
    },
    "nist": {
      "en": "NIST AI RMF",
      "x": [
        "i42001",
        "i23894"
      ],
      "n": []
    },
    "i42001": {
      "en": "ISO/IEC 42001",
      "x": [
        "i27090",
        "i23894",
        "nist"
      ],
      "n": []
    },
    "i23894": {
      "en": "ISO/IEC 23894 and ISO/IEC 42005",
      "x": [
        "i42001",
        "i27090"
      ],
      "n": []
    },
    "i27090": {
      "en": "ISO/IEC 27090",
      "x": [
        "i42001",
        "atlas"
      ],
      "n": []
    },
    "act": {
      "en": "EU AI Act",
      "x": [
        "high",
        "nist"
      ],
      "n": []
    },
    "role": {
      "en": "Provider and deployer",
      "x": [
        "shared",
        "high"
      ],
      "n": []
    },
    "high": {
      "en": "High-risk AI system",
      "x": [
        "gpai",
        "act"
      ],
      "n": []
    },
    "gpai": {
      "en": "General-purpose AI model (GPAI)",
      "x": [
        "fm",
        "high",
        "role"
      ],
      "n": []
    },
    "audit": {
      "en": "AI assurance and AI audit",
      "x": [
        "eval",
        "red"
      ],
      "n": []
    },
    "owasp": {
      "en": "OWASP Top 10 for LLM and Agentic Applications",
      "x": [
        "atlas",
        "nist"
      ],
      "n": []
    },
    "atlas": {
      "en": "MITRE ATLAS",
      "x": [
        "owasp",
        "i27090"
      ],
      "n": []
    },
    "aup": {
      "en": "AI acceptable use policy",
      "x": [
        "gov",
        "shadow"
      ],
      "n": []
    }
  },
  "duels": [
    {
      "id": "pi-jail",
      "a": "Prompt injection",
      "b": "Jailbreak",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "dpi-ipi",
      "a": "Direct injection",
      "b": "Indirect injection",
      "answers": [
        0,
        1,
        1,
        0
      ]
    },
    {
      "id": "theft-extr",
      "a": "Model theft",
      "b": "Model extraction",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "dpois-mpois",
      "a": "Data poisoning",
      "b": "Model poisoning",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "ragp-aires",
      "a": "RAG poisoning",
      "b": "AI result poisoning",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "agency-toolm",
      "a": "Excessive agency",
      "b": "Tool misuse",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "memb-attr",
      "a": "Membership inference",
      "b": "Attribute inference",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "inv-tdx",
      "a": "Model inversion",
      "b": "Training data extraction",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "safe-sec",
      "a": "AI safety",
      "b": "AI security",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "prov-depl",
      "a": "Provider",
      "b": "Deployer",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "risk-impact",
      "a": "Risk assessment",
      "b": "Impact assessment",
      "answers": [
        0,
        1,
        1,
        0
      ]
    },
    {
      "id": "hall-mis",
      "a": "Hallucination",
      "b": "Misinformation",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "toolp-rug",
      "a": "Tool poisoning",
      "b": "MCP rug pull",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "dep-goal",
      "a": "Confused deputy",
      "b": "Goal hijacking",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "align-guard",
      "a": "Alignment",
      "b": "Guardrails",
      "answers": [
        0,
        1,
        0,
        1
      ]
    },
    {
      "id": "expl-trans",
      "a": "Explainability",
      "b": "Transparency",
      "answers": [
        0,
        1,
        1,
        0
      ]
    },
    {
      "id": "spl-sid",
      "a": "System prompt leakage",
      "b": "Sensitive info disclosure",
      "answers": [
        0,
        1,
        1,
        0
      ]
    },
    {
      "id": "mcp-a2a",
      "a": "MCP",
      "b": "A2A",
      "answers": [
        0,
        1,
        1,
        0
      ]
    }
  ],
  "meeting": [
    0,
    1,
    1,
    0,
    1,
    1,
    0,
    1,
    0,
    0,
    1,
    0,
    0,
    1,
    0,
    1,
    0,
    0,
    1,
    0,
    0,
    1,
    1,
    1,
    0,
    1,
    0,
    1,
    0,
    1
  ],
  "languages": {}
};
