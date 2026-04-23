export const WORD_POOLS = {
  common_short: [
    'run', 'get', 'set', 'key', 'bug', 'log', 'net', 'web', 'app', 'ram',
    'cpu', 'bit', 'hex', 'raw', 'zip', 'tar', 'ssh', 'tcp', 'udp', 'dns',
    'api', 'sql', 'xml', 'url', 'php', 'css', 'jsx', 'git', 'bin', 'lib'
  ],
  common_medium: [
    'debug', 'cache', 'query', 'login', 'token', 'proxy', 'block', 'patch',
    'track', 'crash', 'flood', 'guard', 'shell', 'virus', 'worm', 'trojan',
    'stack', 'queue', 'array', 'parse', 'fetch', 'build', 'clone', 'merge',
    'rebase', 'commit', 'branch', 'deploy', 'socket', 'buffer', 'stream'
  ],
  common_long: [
    'network', 'program', 'payload', 'encrypt', 'decrypt', 'command', 'process',
    'scanner', 'malware', 'spyware', 'exploit', 'routine', 'pointer', 'runtime',
    'compile', 'package', 'latency', 'timeout', 'gateway', 'cluster', 'session'
  ],
  tech_short: [
    'hash', 'salt', 'pipe', 'fork', 'exec', 'kill', 'ping', 'root', 'sudo',
    'grep', 'curl', 'wget', 'chmod', 'chown', 'mkdir', 'rmdir', 'touch', 'echo'
  ],
  tech_medium: [
    'subnet', 'router', 'kernel', 'daemon', 'packet', 'cipher', 'botnet',
    'rootkit', 'firewall', 'backdoor', 'payload', 'sandbox', 'exploit',
    'phishing', 'spoofing', 'redirect', 'overflow', 'injection', 'keylogger'
  ],
  tech_long: [
    'protocol', 'algorithm', 'recursion', 'interrupt', 'bandwidth', 'localhost',
    'framework', 'container', 'hypervisor', 'blockchain', 'asymmetric', 'symmetric',
    'cryptography', 'enumeration', 'penetration', 'vulnerability', 'obfuscation'
  ],
  phrases: [
    'access denied',
    'system breach',
    'buffer overflow',
    'kernel panic',
    'sudo override',
    'root access',
    'decrypt payload',
    'firewall breach',
    'zero day exploit',
    'port scan active',
    'data exfiltration',
    'privilege escalation',
    'man in the middle',
    'distributed denial',
    'brute force attack',
    'reverse shell open',
    'payload injected',
    'system compromised',
    'backdoor installed',
    'mainframe breached'
  ]
}

export function getWordPool(levelId) {
  if (levelId <= 2) return [...WORD_POOLS.common_short, ...WORD_POOLS.common_medium]
  if (levelId <= 4) return [...WORD_POOLS.common_medium, ...WORD_POOLS.common_long, ...WORD_POOLS.tech_short]
  if (levelId <= 6) return [...WORD_POOLS.common_long, ...WORD_POOLS.tech_medium]
  if (levelId <= 8) return [...WORD_POOLS.tech_medium, ...WORD_POOLS.tech_long]
  return [...WORD_POOLS.tech_long, ...WORD_POOLS.phrases]
}

export function getRandomWord(pool, minLen = 3, maxLen = 20) {
  const filtered = pool.filter(w => w.length >= minLen && w.length <= maxLen)
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0]
}
