#!/usr/bin/env bash
# Usage: bash check.sh [provider] [model]
#   bash check.sh openrouter openai/gpt-4o-mini
#   bash check.sh gemini gemini-flash-latest
# Tests the live Worker the same way the app does. Never prints your token or keys.
URL="${WORKER_URL:-https://pixel-ai.lindokuhlerojasmabika.workers.dev}"
PROVIDER="${1:-openrouter}"
MODEL="${2:-}"
[ -z "$MODEL" ] && { [ "$PROVIDER" = gemini ] && MODEL="gemini-flash-latest" || MODEL="openai/gpt-4o-mini"; }
TF="$HOME/.pixel-ai-token"
[ -f "$TF" ] || { echo "FAIL: no token file at $TF (run: openssl rand -hex 24 > $TF, then wrangler secret put APP_TOKEN < $TF)"; exit 1; }
T=$(tr -d '\n' < "$TF")
echo "Worker : $URL"
echo "Using  : $PROVIDER / $MODEL   (token length ${#T}, should be 48)"
OUT=$(curl -s -m 45 -w $'\n%{http_code}' "$URL" \
  -H "Origin: https://pixelprotech-za.github.io" -H "X-App-Token: $T" -H "Content-Type: application/json" \
  -d "{\"provider\":\"$PROVIDER\",\"model\":\"$MODEL\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with the single word OK\"}],\"max_tokens\":20}")
CODE="${OUT##*$'\n'}"; BODY="${OUT%$'\n'*}"
MSG=$(printf '%s' "$BODY" | grep -o '"message":"[^"]*"\|"error":"[^"]*"' | head -1)
case "$CODE" in
  200) if printf '%s' "$BODY" | grep -q '"content"'; then echo "PASS: everything works (Worker, token, key, model)."; else echo "WARN: HTTP 200 but no reply. $MSG"; fi ;;
  000) echo "FAIL: could not reach the Worker. Check the URL / your internet." ;;
  401) if printf '%s' "$BODY" | grep -qi 'app token'; then echo "FAIL (401): the APP TOKEN does not match the Worker. Re-run: npx wrangler secret put APP_TOKEN < ~/.pixel-ai-token"; else echo "FAIL (401): the $PROVIDER KEY was rejected. Replace it: npx wrangler secret put $( [ $PROVIDER = gemini ] && echo GEMINI_API_KEY || echo OPENROUTER_API_KEY )"; fi; echo "  $MSG" ;;
  402) echo "FAIL (402): out of credit on $PROVIDER. Raise the key limit / add credit, or use a free model."; echo "  $MSG" ;;
  404) echo "FAIL (404): model '$MODEL' not found for $PROVIDER."; echo "  $MSG" ;;
  429) echo "FAIL (429): rate limit / free quota reached. Wait a minute or change model."; echo "  $MSG" ;;
  500) echo "FAIL (500): $MSG"; echo "  (the Worker is missing that provider's key secret)" ;;
  *)   echo "FAIL ($CODE): $MSG" ;;
esac
