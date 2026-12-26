// Settings you may want to change later.
export const VERSION='0.4.0';

// Where players' browsers find each other. {} uses the free public PeerJS service, which is fine for testing.
// Before a public launch, run your own (see README) and fill in: {host:'play.example.com',port:443,path:'/',secure:true}
export let BROKER={};

// For testing on one computer only: ?broker=localhost:9000
const dev=/^(localhost|127\.0\.0\.1):(\d{2,5})$/.exec(new URLSearchParams(globalThis.location?.search||'').get('broker')||'');
if(dev)BROKER={host:dev[1],port:+dev[2],path:'/',secure:false,config:{iceServers:[]}};

export const TURN_SECONDS=25;     // online shot clock
export const REJOIN_SECONDS=30;   // how long a dropped player has to come back
export const ONLINE_PRIZE=150;    // coins for winning a ranked match
