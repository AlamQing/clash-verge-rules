// Local routing for this subscription. Subscription refreshes retain this script.
function main(config, profileName) {
  const domainProvider = "local-cn-domain";
  const ipProvider = "local-cn-ip";
  const source = "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/";

  config["rule-providers"] = {
    ...(config["rule-providers"] || {}),
    [domainProvider]: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: source + "geosite/cn.mrs",
      path: "./rule-providers/local-cn-domain.mrs",
      interval: 86400,
      proxy: "PROXY"
    },
    [ipProvider]: {
      type: "http",
      behavior: "ipcidr",
      format: "mrs",
      url: source + "geoip/cn.mrs",
      path: "./rule-providers/local-cn-ip.mrs",
      interval: 86400,
      proxy: "PROXY"
    }
  };

  const chinaRules = [
    "RULE-SET," + domainProvider + ",DIRECT",
    "RULE-SET," + ipProvider + ",DIRECT"
  ];
  const rules = (config.rules || []).filter(rule => !chinaRules.includes(rule));
  const fallback = rules.findIndex(rule => /^(MATCH|FINAL),/i.test(rule));
  rules.splice(fallback < 0 ? rules.length : fallback, 0, ...chinaRules);
  config.rules = rules;

  const dns = config.dns || {};
  const bootstrapDns = "https://223.5.5.5/dns-query#DIRECT";
  config.dns = {
    ...dns,
    // Public domain queries use the selected node even when routing rules do not apply to DNS.
    "nameserver": [
      "https://1.1.1.1/dns-query#PROXY",
      "https://1.0.0.1/dns-query#PROXY"
    ],
    "default-nameserver": [bootstrapDns],
    "proxy-server-nameserver": [bootstrapDns],
    "nameserver-policy": {
      ...(dns["nameserver-policy"] || {}),
      ["rule-set:" + domainProvider]: [
        "https://doh.pub/dns-query#DIRECT",
        "https://dns.alidns.com/dns-query#DIRECT"
      ]
    }
  };
  return config;
}
