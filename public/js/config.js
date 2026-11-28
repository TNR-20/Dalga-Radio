// Settings for the online (static) version of Dalga.
//
// RELAY_URL: the address of your Dalga relay, the small Cloudflare Worker in relay/worker.js that reads
// the program guides of TRT, NTV Radyo, BBC and WNYC (their sites don't let web pages read them).
// Example: 'https://dalga-relay.your-name.workers.dev'. Leave it empty to use the guides saved by
// tools/build_static.py instead. With server.py running, this setting isn't used.
export const RELAY_URL = 'https://dalga-relay.h-tnr20.workers.dev';
