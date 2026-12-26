# kb-mcp (SC-2026-047): what runs before main moves or is pushed: the types, the style and the review of the
# dependencies (npm run audit). Not the whole battery, which takes close to two hours: that one stays a criterion of
# each spec. Skipping it is only on purpose, with KB_SALTAR_GANCHO=1, and is said in the trace of the spec.
kb_comprobar() {
  if [ "$KB_SALTAR_GANCHO" = "1" ]; then
    echo "[kb] $1: gancho saltado a propósito (KB_SALTAR_GANCHO=1); dígalo en la traza de la spec." >&2
    return 0
  fi
  echo "[kb] $1: tipos, estilo y dependencias antes de seguir..." >&2
  if npm run --silent typecheck </dev/null >&2 && npm run --silent lint </dev/null >&2 && npm run --silent audit </dev/null >&2; then
    return 0
  fi
  echo "[kb] $1: rechazado. Corrija lo que se ve arriba y vuelva a intentarlo." >&2
  return 1
}
