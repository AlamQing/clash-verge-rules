#!/bin/bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLASH_DIR="$HOME/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev"
PROFILES_YAML="$CLASH_DIR/profiles.yaml"

fail() {
    printf 'Error: %s\n' "$1" >&2
    exit 1
}

# Resolve the active profile's script/rules filenames from profiles.yaml without exposing subscriptions.
active_profile_field() {
    local field="$1"
    ruby -ryaml -e '
        data = YAML.load_file(ARGV[0])
        current = data["current"]
        items = data["items"] || []
        item = items.find { |i| i["uid"] == current }
        uid = item && item["option"] && item["option"][ARGV[1]]
        target = uid && items.find { |i| i["uid"] == uid }
        puts target["file"] if target && target["file"]
    ' "$PROFILES_YAML" "$field" 2>/dev/null || true
}

cmd_pull() {
    [[ -d "$CLASH_DIR" ]] || fail "Clash Verge directory not found: $CLASH_DIR"
    mkdir -p "$REPO_DIR/global" "$REPO_DIR/profile"

    cp "$CLASH_DIR/config.yaml" "$REPO_DIR/config.yaml"
    cp "$CLASH_DIR/profiles/Merge.yaml" "$REPO_DIR/global/Merge.yaml"
    cp "$CLASH_DIR/profiles/Script.js" "$REPO_DIR/global/Script.js"

    if [[ -f "$PROFILES_YAML" ]]; then
        local script_file rules_file
        script_file="$(active_profile_field script)"
        rules_file="$(active_profile_field rules)"
        if [[ -n "$script_file" && -f "$CLASH_DIR/profiles/$script_file" ]]; then
            cp "$CLASH_DIR/profiles/$script_file" "$REPO_DIR/profile/cn-routing.js"
        fi
        if [[ -n "$rules_file" && -f "$CLASH_DIR/profiles/$rules_file" ]]; then
            cp "$CLASH_DIR/profiles/$rules_file" "$REPO_DIR/profile/uuremote-rules.yaml"
        fi
    fi

    printf 'Pulled latest rules from Clash Verge into %s\n' "$REPO_DIR"
}

cmd_apply() {
    [[ -d "$CLASH_DIR" ]] || fail "Clash Verge directory not found: $CLASH_DIR"

    if pgrep -x clash-verge >/dev/null 2>&1; then
        printf 'Warning: Clash Verge is currently running. Quit it before applying so config.yaml is not overwritten.\n' >&2
        exit 1
    fi

    local backup_dir="$HOME/.clash-verge-rules-backup/$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$backup_dir"
    cp "$CLASH_DIR/config.yaml" "$backup_dir/" 2>/dev/null || true
    cp "$CLASH_DIR/profiles/Merge.yaml" "$backup_dir/" 2>/dev/null || true
    cp "$CLASH_DIR/profiles/Script.js" "$backup_dir/" 2>/dev/null || true

    cp "$REPO_DIR/config.yaml" "$CLASH_DIR/config.yaml"
    cp "$REPO_DIR/global/Merge.yaml" "$CLASH_DIR/profiles/Merge.yaml"
    cp "$REPO_DIR/global/Script.js" "$CLASH_DIR/profiles/Script.js"

    if [[ -f "$PROFILES_YAML" ]]; then
        local script_file rules_file
        script_file="$(active_profile_field script)"
        rules_file="$(active_profile_field rules)"
        if [[ -n "$script_file" ]]; then
            cp "$CLASH_DIR/profiles/$script_file" "$backup_dir/$script_file" 2>/dev/null || true
            cp "$REPO_DIR/profile/cn-routing.js" "$CLASH_DIR/profiles/$script_file"
        fi
        if [[ -n "$rules_file" ]]; then
            cp "$CLASH_DIR/profiles/$rules_file" "$backup_dir/$rules_file" 2>/dev/null || true
            cp "$REPO_DIR/profile/uuremote-rules.yaml" "$CLASH_DIR/profiles/$rules_file"
        fi
    fi

    printf 'Backup saved to: %s\n' "$backup_dir"
    printf 'Applied rules to Clash Verge. Launch Clash Verge to take effect.\n'
}

case "${1:-}" in
    pull)  cmd_pull ;;
    apply) cmd_apply ;;
    *)
        printf 'Usage: %s {pull|apply}\n' "$0" >&2
        exit 2
        ;;
esac
