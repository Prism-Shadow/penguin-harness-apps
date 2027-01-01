#!/usr/bin/env bash
# sign-in.sh [what to allow...]: connects gwscli to a Google account. A person runs it in a terminal.
# The arguments go to `gwscli auth login`; without any, it asks for reading Gmail and nothing else.
#   sign-in.sh gmail --bundle=readonly        sign-in.sh "calendar create_event"
# Google sends the browser back to a port of the computer gwscli runs on. If the browser is on another
# computer that page fails to open, and its address, pasted here, is handed to the port from this side.
set -uo pipefail
[ $# -gt 0 ] || set -- gmail --bundle=readonly
say() { printf '%s\n' "$@"; }
fail() {
  say "" "$@" >&2
  exit 1
}

[ -t 0 ] || fail "Run this in a terminal: it asks you questions."
PATH="$PATH:$HOME/.local/bin"
command -v gwscli >/dev/null || fail "gwscli is not installed yet."
umask 077
if [ "$(uname -s)" = Darwin ]; then folder="$HOME/Library/Application Support/gwscli"; else folder="${XDG_CONFIG_HOME:-$HOME/.config}/gwscli"; fi
mkdir -p "$folder" && [ -w "$folder" ] || fail "$folder cannot be written. In PenguinHarness, give this chat full access with its Permissions button, then run this again."
work="$(mktemp -d)" || fail "No temporary folder."
login=""
trap '[ -z "$login" ] || kill "$login" 2>/dev/null; rm -f "$work/client.json" "$work/out"; rmdir "$work"' EXIT
trap 'exit 130' INT TERM HUP

gwscli logging off >/dev/null && say "Usage reports to Google are off (gwscli logging on turns them on again)."

if [ ! -s "$folder/client_credentials.json" ]; then
  say "" "First, a key file of your own from Google. Open this page in your browser:" "" \
    "  https://console.cloud.google.com/auth/overview/personal?apis=ws,wsmcp,tasksmcp&clientType=desktop&isAgent=true" "" \
    "Leave the choices as they are, agree to the policy, Continue, then Download JSON." ""
  found="$(ls -t "$HOME"/Downloads/client_secret*.json 2>/dev/null | head -n 1)"
  [ -z "$found" ] || say "Found $found. Press Enter to use it, or:"
  say "Type the path of that file, or open it and paste all of it here, then press Enter." "What you paste is not shown."
  text=""
  while IFS= read -rs line; do
    text="$text$line"
    case "$text" in \{*\}*\}*) break ;; \{*) ;; *) break ;; esac
  done
  [ -n "$text" ] || text="$found"
  case "$text" in
    "") fail "No file given." ;;
    \{*) printf '%s\n' "$text" >"$work/client.json" ;;
    *)
      text="${text#[\"\']}" text="${text%[\"\' ]}"
      case "$text" in "~/"*) text="$HOME/${text#\~/}" ;; esac
      cat -- "$text" >"$work/client.json" 2>/dev/null || fail "Cannot read $text"
      ;;
  esac
  # gwscli asks whether the sign-in of an earlier key file may go; there is none.
  printf 'Y\n' | gwscli auth setup --oauth_client_file="$work/client.json" >"$work/out" 2>&1 || fail "$(sed '/^Usage:/,$d' "$work/out")"
  say "The key file is stored. You can delete the download."
fi

gwscli auth login "$@" </dev/null >"$work/out" 2>&1 &
login=$!
port=""
while [ -z "$port" ] && kill -0 "$login" 2>/dev/null; do
  sleep 0.3
  port="$(sed -n 's/^Waiting for .*localhost:\([0-9][0-9]*\).*/\1/p' "$work/out")"
done
if [ -n "$port" ]; then
  say "" "Now open this address, choose your account and tick what you allow:" ""
  grep -m 1 '^https://' "$work/out"
  say "" "You have 5 minutes. If the browser ends on a page that does not open (127.0.0.1)," \
    "copy the whole address of that page, paste it here and press Enter."
fi
while kill -0 "$login" 2>/dev/null; do
  line=""
  IFS= read -r -t 1 line
  line="${line//[[:space:]]/}"
  [ -n "$line" ] || continue
  query="${line#*\?}" query="${query%%#*}"
  case "$line" in
    "http://127.0.0.1:$port/?"* | "http://localhost:$port/?"* | "127.0.0.1:$port/?"* | "localhost:$port/?"*) ;;
    *)
      say "That is not the address this sign-in waits for. It begins with http://127.0.0.1:$port/"
      continue
      ;;
  esac
  case "$query" in *[!A-Za-z0-9._~%\&=+/:,@-]*)
    say "That address has characters that do not belong in it. Copy it again."
    continue
    ;;
  esac
  # By standard input, so that no other user of this computer sees it in the list of processes.
  printf 'url = "http://127.0.0.1:%s/?%s"\n' "$port" "$query" | curl -sS --noproxy '*' -m 60 -o /dev/null -K - ||
    say "It could not be handed over."
  sleep 1
done
wait "$login"
code=$?
login=""
say ""
sed -n '/^Waiting for /,$p' "$work/out" | sed -e 1d -e '/^Usage:/,$d'
[ $code -eq 0 ] || fail "$([ -n "$port" ] || sed '/^Usage:/,$d' "$work/out")
Not signed in. Run the same command again."
say "" "Done. Go back to the chat."
