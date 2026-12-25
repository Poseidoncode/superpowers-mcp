#!/usr/bin/env bash
# Start the brainstorm server and output connection info
# Usage: start-server.sh [--project-dir <path>] [--host <bind-host>] [--url-host <display-host>] [--foreground] [--background]
#
# Starts server on a random high port, outputs JSON with URL.
# Each session gets its own directory to avoid conflicts.
#
# Options:
#   --project-dir <path>  Store session files under <path>/.superpowers/brainstorm/
#                         instead of /tmp. Files persist after server stops.
#   --host <bind-host>    Loopback host/interface to bind (default: 127.0.0.1).
#                         Use an SSH tunnel or TLS reverse proxy for remote access.
#   --url-host <host>     Loopback hostname shown in returned URL JSON.
#   --idle-timeout-minutes <n>  Shut down after n minutes idle (default 240 = 4h).
#   --open                Auto-open the browser on the first screen (use only
#                         after the user approves the visual companion).
#   --allow-multiple      Keep an existing project session alive (default:
#                         restart it so the project has one active companion).
#   --foreground          Run server in the current terminal (no backgrounding).
#   --background          Force background mode (overrides Codex auto-foreground).

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

require_flag_value() {
  if [[ $# -lt 2 || -z "${2:-}" || "${2:-}" == --* ]]; then
    echo "{\"error\": \"Missing value for $1\"}"
    exit 1
  fi
}

# Parse arguments
PROJECT_DIR=""
FOREGROUND="false"
FORCE_BACKGROUND="false"
ALLOW_MULTIPLE="false"
START_LOCK_DIR=""
BIND_HOST="${BRAINSTORM_HOST:-127.0.0.1}"
URL_HOST="${BRAINSTORM_URL_HOST:-}"
IDLE_TIMEOUT_MINUTES=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project-dir)
      require_flag_value "$@"
      PROJECT_DIR="$2"
      shift 2
      ;;
    --host)
      require_flag_value "$@"
      BIND_HOST="$2"
      shift 2
      ;;
    --url-host)
      require_flag_value "$@"
      URL_HOST="$2"
      shift 2
      ;;
    --idle-timeout-minutes)
      require_flag_value "$@"
      IDLE_TIMEOUT_MINUTES="$2"
      shift 2
      ;;
    --open)
      export BRAINSTORM_OPEN=1
      shift
      ;;
    --allow-multiple)
      ALLOW_MULTIPLE="true"
      shift
      ;;
    --foreground|--no-daemon)
      FOREGROUND="true"
      shift
      ;;
    --background|--daemon)
      FORCE_BACKGROUND="true"
      shift
      ;;
    *)
      echo '{"error": "Unknown argument"}'
      exit 1
      ;;
  esac
done

if [[ -z "$URL_HOST" ]]; then
  if [[ "$BIND_HOST" == "127.0.0.1" || "$BIND_HOST" == "localhost" ]]; then
    URL_HOST="localhost"
  else
    URL_HOST="$BIND_HOST"
  fi
fi

# Resolve a relative --project-dir against the caller's cwd up front. Later
# steps cd into SCRIPT_DIR, and a relative session path would then resolve
# against the wrong directory (or the server would inherit a relative
# BRAINSTORM_DIR it can't locate).
if [[ -n "$PROJECT_DIR" && "$PROJECT_DIR" != /* ]]; then
  requested_project_dir="$PROJECT_DIR"
  if [[ -d "$requested_project_dir" ]]; then
    resolved_project_dir="$(cd "$requested_project_dir" 2>/dev/null && pwd -P || true)"
    if [[ -n "$resolved_project_dir" ]]; then
      PROJECT_DIR="$resolved_project_dir"
    else
      # cd failed (e.g. permission) — fall back to a lexical join against the
      # caller's cwd instead of silently dropping the requested project dir.
      PROJECT_DIR="$(pwd -P 2>/dev/null || pwd)/${requested_project_dir#./}"
    fi
  else
    PROJECT_DIR="$(pwd -P 2>/dev/null || pwd)/$requested_project_dir"
  fi
fi

if [[ -n "$IDLE_TIMEOUT_MINUTES" ]]; then
  if ! [[ "$IDLE_TIMEOUT_MINUTES" =~ ^[0-9]+$ ]] || [[ "$IDLE_TIMEOUT_MINUTES" -lt 1 ]]; then
    echo "{\"error\": \"--idle-timeout-minutes must be a positive integer\"}"
    exit 1
  fi
  export BRAINSTORM_IDLE_TIMEOUT_MS=$(( IDLE_TIMEOUT_MINUTES * 60 * 1000 ))
fi

is_windows_like_shell() {
  case "${OSTYPE:-}" in
    msys*|cygwin*|mingw*) return 0 ;;
  esac
  if [[ -n "${MSYSTEM:-}" ]]; then
    return 0
  fi
  local uname_s
  uname_s="$(uname -s 2>/dev/null || true)"
  case "$uname_s" in
    MSYS*|MINGW*|CYGWIN*) return 0 ;;
  esac
  return 1
}

is_cursor_agent() {
  # Cursor sets these in agent Shell tool environments. Detached/nohup children
  # are reaped when the launching tool call exits — same failure mode as Codex.
  if [[ -n "${CURSOR_AGENT:-}" ]]; then
    return 0
  fi
  if [[ "${CURSOR_EXTENSION_HOST_ROLE:-}" == "agent-exec" ]]; then
    return 0
  fi
  return 1
}

# Some environments reap detached/background processes. Auto-foreground when detected.
if [[ -n "${CODEX_CI:-}" && "$FOREGROUND" != "true" && "$FORCE_BACKGROUND" != "true" ]]; then
  FOREGROUND="true"
fi

# Cursor reaps nohup children after the Shell tool call completes. Auto-foreground.
if [[ "$FOREGROUND" != "true" && "$FORCE_BACKGROUND" != "true" ]] && is_cursor_agent; then
  FOREGROUND="true"
fi

# Windows/Git Bash reaps nohup background processes. Auto-foreground when detected.
if [[ "$FOREGROUND" != "true" && "$FORCE_BACKGROUND" != "true" ]]; then
  if is_windows_like_shell; then
    FOREGROUND="true"
  fi
fi

# Session files (server.log and server-info) embed the session key — keep
# everything this script and the server create owner-only.
umask 077

release_start_lock() {
  [[ -n "$START_LOCK_DIR" ]] || return 0
  local owner=""
  owner="$(cat "$START_LOCK_DIR/owner" 2>/dev/null || true)"
  if [[ "$owner" == "$$" ]]; then
    rm -f "$START_LOCK_DIR/owner"
    rmdir "$START_LOCK_DIR" 2>/dev/null || true
  fi
  START_LOCK_DIR=""
}
trap release_start_lock EXIT

# kill -0 reports EPERM for a live process owned by another user, so fall back
# to ps, which can see every process.
pid_alive() {
  kill -0 "$1" 2>/dev/null || ps -p "$1" >/dev/null 2>&1
}

# Remove a stale lock without racing other waiters. rmdir-ing it in place could
# delete a lock that another waiter has just re-created, so atomically rename it
# away first and only discard it if it still holds the owner we saw. If we
# grabbed a freshly created lock by mistake, put it back (mkdir is atomic, so we
# never clobber a newer lock).
reap_start_lock() {
  local lock="$1" seen_owner="$2"
  local grave="$lock.reap.$$"
  mv "$lock" "$grave" 2>/dev/null || return 0
  local got=""
  got="$(cat "$grave/owner" 2>/dev/null || true)"
  if [[ "$got" == "$seen_owner" ]]; then
    rm -f "$grave/owner"
    rmdir "$grave" 2>/dev/null || true
  elif mkdir "$lock" 2>/dev/null; then
    [[ -f "$grave/owner" ]] && mv "$grave/owner" "$lock/owner" 2>/dev/null
    rmdir "$grave" 2>/dev/null || true
  else
    rm -rf "$grave"
  fi
}

acquire_start_lock() {
  local root="$1"
  local deadline=$(( $(date +%s) + 20 ))
  local lock="$root/.start-lock"
  while true; do
    if mkdir "$lock" 2>/dev/null; then
      printf '%s\n' "$$" > "$lock/owner"
      START_LOCK_DIR="$lock"
      return 0
    fi
    local owner=""
    owner="$(cat "$lock/owner" 2>/dev/null || true)"
    if [[ ! "$owner" =~ ^[0-9]+$ ]]; then
      if [[ "$(date +%s)" -ge "$deadline" ]]; then
        reap_start_lock "$lock" "$owner"
        continue
      fi
      sleep 0.1
      continue
    fi
    if ! pid_alive "$owner"; then
      reap_start_lock "$lock" "$owner"
      continue
    fi
    if [[ "$(date +%s)" -ge "$deadline" ]]; then
      echo '{"error": "Another brainstorm companion is still starting for this project"}'
      return 1
    fi
    sleep 0.1
  done
}

# Generate unique session directory. $PID plus seconds collide when two starts
# share a second from one shell, so take the next free directory (mirror
# start-server.ps1) using atomic mkdir without -p plus a suffix retry loop.
BASE_SESSION_ID="$$-$(date +%s)"
SESSION_ID="$BASE_SESSION_ID"
SESSION_SUFFIX=2

if [[ -n "$PROJECT_DIR" ]]; then
  # Reuse the last bound port and session key so a restart keeps an
  # already-open browser tab connected to the same URL with a valid cookie.
  export BRAINSTORM_PORT_FILE="${PROJECT_DIR}/.superpowers/brainstorm/.last-port"
  export BRAINSTORM_TOKEN_FILE="${PROJECT_DIR}/.superpowers/brainstorm/.last-token"
  mkdir -p "${PROJECT_DIR}/.superpowers/brainstorm" || { echo '{"error": "Failed to create brainstorm session directory"}'; exit 1; }
  acquire_start_lock "${PROJECT_DIR}/.superpowers/brainstorm" || exit 1

  # A project normally has one active companion. Stop only sessions that can
  # prove their PID belongs to this server; stop-server.sh handles stale PID
  # files and keeps the persistent session directory for later inspection.
  if [[ "$ALLOW_MULTIPLE" != "true" ]]; then
    for previous_session in "${PROJECT_DIR}/.superpowers/brainstorm"/*; do
      [[ -d "$previous_session/state" ]] || continue
      [[ -f "$previous_session/state/server.pid" || -f "$previous_session/state/server-info" ]] || continue
      if ! "$SCRIPT_DIR/stop-server.sh" "$previous_session" >/dev/null 2>&1; then
        echo '{"error": "Failed to stop the previous brainstorm companion"}'
        exit 1
      fi
    done
  fi
fi

while true; do
  if [[ -n "$PROJECT_DIR" ]]; then
    SESSION_DIR="${PROJECT_DIR}/.superpowers/brainstorm/${SESSION_ID}"
  else
    SESSION_DIR="/tmp/brainstorm-${SESSION_ID}"
  fi
  if mkdir "$SESSION_DIR" 2>/dev/null; then
    break
  fi
  # mkdir failed for another reason (e.g. permission) — not a collision.
  if [[ ! -e "$SESSION_DIR" ]]; then
    echo '{"error": "Failed to create brainstorm session directory"}'
    exit 1
  fi
  SESSION_ID="${BASE_SESSION_ID}-${SESSION_SUFFIX}"
  SESSION_SUFFIX=$((SESSION_SUFFIX + 1))
done

STATE_DIR="${SESSION_DIR}/state"
PID_FILE="${STATE_DIR}/server.pid"
LOG_FILE="${STATE_DIR}/server.log"
SERVER_ID_FILE="${STATE_DIR}/server-instance-id"

# Create fresh session directory with content and state peers
if ! mkdir -p "${SESSION_DIR}/content" "$STATE_DIR"; then
  echo '{"error": "Failed to create brainstorm session directory"}'
  exit 1
fi

# --- Process identity verification (shared with stop-server.sh) -----------
# A stale server.pid may point at an unrelated process after a reboot or PID
# wraparound. Before signalling a PID, prove it is actually a brainstorm
# server belonging to this session via the per-start server-instance-id.

read_expected_server_id() {
  [[ -f "$SERVER_ID_FILE" ]] || return 1
  local id
  id="$(tr -d '\r\n' < "$SERVER_ID_FILE" 2>/dev/null || true)"
  [[ "$id" =~ ^[A-Za-z0-9_-]{32,64}$ ]] || return 1
  printf '%s\n' "$id"
}

command_has_server_id() {
  local pid="$1"
  local expected="$2"
  local expected_arg="--brainstorm-server-id=$expected"
  if [[ -r "/proc/$pid/cmdline" ]]; then
    local arg
    while IFS= read -r -d '' arg || [[ -n "$arg" ]]; do
      [[ "$arg" == "$expected_arg" ]] && return 0
    done < "/proc/$pid/cmdline"
    return 1
  fi
  local command_line
  command_line="$(ps -ww -p "$pid" -o command= 2>/dev/null || ps -f -p "$pid" 2>/dev/null | sed '1d' || true)"
  [[ -n "$command_line" ]] || return 1
  case " $command_line " in
    *" $expected_arg "*) return 0 ;;
    *) return 1 ;;
  esac
}

is_brainstorm_server() {
  kill -0 "$1" 2>/dev/null || return 1
  local expected_id
  expected_id="$(read_expected_server_id)" || return 1
  command_has_server_id "$1" "$expected_id" || return 1
  return 0
}

process_start_token() {
  local pid="$1"
  if [[ -r "/proc/$pid/stat" ]]; then
    local stat_line
    stat_line="$(cat "/proc/$pid/stat" 2>/dev/null || true)"
    # After the comm field, /proc/<pid>/stat field 20 is the process start
    # time (the original field 22), measured in clock ticks since boot.
    [[ -n "$stat_line" ]] || return 1
    printf '%s\n' "${stat_line##*) }" | awk '{print $20}'
    return 0
  fi
  ps -ww -p "$pid" -o lstart= 2>/dev/null | sed 's/^ *//' || true
}

# Kill any existing server — only after proving the PID and its process start
# identity are ours. The final identity re-check narrows the PID-reuse window.
# This must run before the new server-instance-id overwrites SERVER_ID_FILE.
if [[ -f "$PID_FILE" ]]; then
  old_pid=$(cat "$PID_FILE")
  old_start_token=""
  if [[ "$old_pid" =~ ^[0-9]+$ ]] && is_brainstorm_server "$old_pid"; then
    old_start_token="$(process_start_token "$old_pid")"
  fi
  if [[ -n "$old_start_token" ]] && is_brainstorm_server "$old_pid" &&
     [[ "$(process_start_token "$old_pid")" == "$old_start_token" ]]; then
    kill "$old_pid" 2>/dev/null
  else
    echo '{"warn": "stale server.pid ignored: PID is not a running brainstorm server"}' >&2
  fi
  rm -f "$PID_FILE"
fi

SERVER_ID=""
if [[ -r /dev/urandom ]]; then
  SERVER_ID="$(od -An -N24 -tx1 /dev/urandom 2>/dev/null | tr -d ' \n' || true)"
fi
if ! [[ "$SERVER_ID" =~ ^[A-Za-z0-9_-]{32,64}$ ]]; then
  SERVER_ID="$(printf '%08x%08x%08x%08x' "$$" "$(date +%s)" "${RANDOM:-0}" "${RANDOM:-0}")"
fi
printf '%s\n' "$SERVER_ID" > "$SERVER_ID_FILE"
chmod 600 "$SERVER_ID_FILE" 2>/dev/null || true

cd "$SCRIPT_DIR" || exit 1

# Resolve the harness PID (grandparent of this script).
# $PPID is the ephemeral shell the harness spawned to run us — it dies
# when this script exits. The harness itself is $PPID's parent.
OWNER_PID="$(ps -o ppid= -p "$PPID" 2>/dev/null | tr -d ' ')"
if [[ -z "$OWNER_PID" || "$OWNER_PID" == "1" ]]; then
  OWNER_PID="$PPID"
fi

# Windows/MSYS2: Node.js cannot see POSIX PIDs from the MSYS2 namespace.
# Passing a PID node cannot verify causes server to log owner-pid-invalid
# and self-terminate at the 60-second lifecycle check. Clear it so the
# watchdog is disabled and the idle timeout becomes the only shutdown trigger.
if is_windows_like_shell; then
  OWNER_PID=""
fi

# Foreground mode for environments that reap detached/background processes.
if [[ "$FOREGROUND" == "true" ]]; then
  env BRAINSTORM_DIR="$SESSION_DIR" BRAINSTORM_HOST="$BIND_HOST" BRAINSTORM_URL_HOST="$URL_HOST" BRAINSTORM_OWNER_PID="$OWNER_PID" node server.cjs "--brainstorm-server-id=$SERVER_ID" &
  SERVER_PID=$!
  echo "$SERVER_PID" > "$PID_FILE"
  for _ in {1..150}; do
    if [[ -f "$STATE_DIR/server-info" ]]; then
      release_start_lock
      break
    fi
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      release_start_lock
      wait "$SERVER_PID"
      exit $?
    fi
    sleep 0.1
  done
  if [[ -n "$START_LOCK_DIR" ]]; then
    echo '{"error": "Server failed to start within 15 seconds"}'
    kill "$SERVER_PID" 2>/dev/null || true
    exit 1
  fi
  wait "$SERVER_PID"
  exit $?
fi

# Start server, capturing output to log file
# Use nohup to survive shell exit; disown to remove from job table
nohup env BRAINSTORM_DIR="$SESSION_DIR" BRAINSTORM_HOST="$BIND_HOST" BRAINSTORM_URL_HOST="$URL_HOST" BRAINSTORM_OWNER_PID="$OWNER_PID" node server.cjs "--brainstorm-server-id=$SERVER_ID" > "$LOG_FILE" 2>&1 &
SERVER_PID=$!
disown "$SERVER_PID" 2>/dev/null
echo "$SERVER_PID" > "$PID_FILE"

# Wait for server-started message (check log file)
for _ in {1..150}; do
  if grep -q "server-started" "$LOG_FILE" 2>/dev/null; then
    # Verify the process survives a short handoff window. Process reapers
    # (sandboxes, agent harnesses) kill background children shortly after the
    # launcher returns, and server-started being logged does not rule that out.
    alive="true"
    for _ in {1..10}; do
      if ! kill -0 "$SERVER_PID" 2>/dev/null; then
        alive="false"
        break
      fi
      sleep 0.1
    done
    if [[ "$alive" != "true" ]]; then
      echo "{\"error\": \"Server started but was killed. Retry in a persistent terminal with: $SCRIPT_DIR/start-server.sh${PROJECT_DIR:+ --project-dir $PROJECT_DIR} --host $BIND_HOST --url-host $URL_HOST --foreground\"}"
      exit 1
    fi
    grep "server-started" "$LOG_FILE" | head -1
    release_start_lock
    exit 0
  fi
  # A dead process will never log server-started: report it now instead of
  # waiting out the deadline. Re-check the log first, because the server may
  # have started and exited between the grep above and this check.
  if ! kill -0 "$SERVER_PID" 2>/dev/null && ! grep -q "server-started" "$LOG_FILE" 2>/dev/null; then
    echo '{"error": "Server exited before startup"}'
    exit 1
  fi
  sleep 0.1
done

# Timeout - server didn't start
echo '{"error": "Server failed to start within 15 seconds"}'
exit 1
