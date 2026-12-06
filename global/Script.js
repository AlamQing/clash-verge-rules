function main(config, profileName) {
  const directRules = [
    // Keep WeChat / WeCom direct so image/file transfers never detour through proxy.
    "PROCESS-NAME,WeChat,DIRECT",
    "PROCESS-NAME,WeChatAppEx,DIRECT",
    "PROCESS-NAME,WeChatAppEx Helper,DIRECT",
    "PROCESS-NAME,WeChatHelper,DIRECT",
    "PROCESS-NAME,XPlayer,DIRECT",
    "PROCESS-NAME,企业微信,DIRECT",
    // Keep NoMachine connections direct, including when an explicit proxy is used.
    "PROCESS-NAME,nxplayer,DIRECT",
    "PROCESS-NAME,nxplayer.bin,DIRECT",
    "PROCESS-NAME,nxnode,DIRECT",
    "PROCESS-NAME,nxnode.bin,DIRECT",
    "PROCESS-NAME,nxserver,DIRECT",
    "PROCESS-NAME,nxserver.bin,DIRECT",
    "PROCESS-NAME,nxd,DIRECT",
    "PROCESS-NAME,nxrunner,DIRECT",
    "PROCESS-NAME,nxdock,DIRECT",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
    "IP-CIDR6,fe80::/10,DIRECT,no-resolve",
    "IP-CIDR,199.68.217.91/32,DIRECT,no-resolve",
    "IP-CIDR,38.244.6.34/32,DIRECT,no-resolve",
    "IP-CIDR,179.253.250.20/32,DIRECT,no-resolve",
    "IP-CIDR,173.242.125.129/32,DIRECT,no-resolve",
    "IP-CIDR,154.36.158.245/32,DIRECT,no-resolve",
  ];

  const existingRules = config.rules || [];
  config.rules = [
    ...directRules,
    ...existingRules.filter((rule) => !directRules.includes(rule)),
  ];

  const directDns = [
    "https://doh.pub/dns-query#DIRECT",
    "https://dns.alidns.com/dns-query#DIRECT",
  ];
  const wechatDnsPolicy = {
    "+.weixin.qq.com": directDns,
    "+.wechat.com": directDns,
    "+.weixin.com": directDns,
    "+.wx.qq.com": directDns,
    "+.qpic.cn": directDns,
    "+.qlogo.cn": directDns,
  };
  config.dns = {
    ...(config.dns || {}),
    ipv6: false,
    "nameserver-policy": {
      ...((config.dns && config.dns["nameserver-policy"]) || {}),
      ...wechatDnsPolicy,
    },
  };

  return config;
}
