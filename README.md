# Clash Verge Rules (Private)

个人 macOS Clash Verge Rev 规则与扩展配置备份仓库。**仅存放分流规则、DNS 与 TUN 配置，不包含任何订阅链接或节点密钥。**

## 文件结构

| 文件 | Clash Verge 对应位置 | 说明 |
| --- | --- | --- |
| `config.yaml` | `config.yaml` | Clash 基础配置：关闭 IPv6、TUN `mixed` 堆栈、局域网与远程控制 IP 路由排除 |
| `global/Merge.yaml` | `profiles/Merge.yaml`（全局扩展配置） | 关闭 DNS IPv6，将 UU 远程与微信域名加入 `fake-ip-filter` |
| `global/Script.js` | `profiles/Script.js`（全局扩展脚本） | 微信 / 企业微信 / NoMachine 进程直连、私网及指定 IP 直连、微信域名走国内 DoH |
| `profile/cn-routing.js` | 当前订阅的扩展脚本 | 自动加载 MetaCubeX CN 域名/IP 规则集直连，非国内域名 DNS 走 `1.1.1.1#PROXY` |
| `profile/uuremote-rules.yaml` | 当前订阅的扩展规则 | UU 远程进程 / 域名 / 网段直连 |

## 使用方法

Clash Verge Rev（macOS）配置目录默认为：
`~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`

### 1. 将本机最新规则同步到本仓库（准备提交）

```sh
./sync.sh pull
git status
git diff
```

### 2. 将本仓库规则应用到本机 Clash Verge

应用前会自动备份本机现有配置，建议先退出 Clash Verge 再执行，避免 `config.yaml` 被内存中的旧设置覆盖：

```sh
./sync.sh apply
```

执行完成后重新打开 Clash Verge 即可生效。
