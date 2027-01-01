# Checks the game in WebKit, Safari's engine: run.sh [steps|town] [port]. Needs webkit2gtk-driver and xvfb, and this project served on port 8123. Look at the b*.png and c*.png pictures.
cd "$(dirname "$0")"; export WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 no_proxy=127.0.0.1 S=${1:-steps} PORT=${2:-4455}
xvfb-run -a -s "-screen 0 1400x1100x24" bash -c 'WebKitWebDriver --port=$PORT >/dev/null 2>&1 & P=$!; sleep 1; timeout 70 node w.cjs $S; kill $P'
