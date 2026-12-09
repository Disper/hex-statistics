.PHONY: run

# Run the web UI locally with the current stats (http://localhost:5173/hex-stats/).
run:
	cd web && npm install && npm run sync-stats && npm run dev
