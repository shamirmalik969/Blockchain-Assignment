// app.js — MetaMask + ethers v6
let provider, signer, contract;
const ABI = [{"inputs": [{"internalType": "string", "name": "nickname", "type": "string"}], "name": "setNickname", "outputs": [], "stateMutability": "nonpayable", "type": "function"}, {"inputs": [{"internalType": "string", "name": "note_", "type": "string"}], "name": "setNote", "outputs": [], "stateMutability": "nonpayable", "type": "function"}, {"inputs": [{"internalType": "address", "name": "user", "type": "address"}], "name": "getNickname", "outputs": [{"internalType": "string", "name": "", "type": "string"}], "stateMutability": "view", "type": "function"}, {"inputs": [{"internalType": "address", "name": "user", "type": "address"}], "name": "getNoteOf", "outputs": [{"internalType": "string", "name": "", "type": "string"}], "stateMutability": "view", "type": "function"}, {"inputs": [], "name": "getMyNote", "outputs": [{"internalType": "string", "name": "", "type": "string"}], "stateMutability": "view", "type": "function"}, {"inputs": [], "name": "noteCount", "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}], "stateMutability": "view", "type": "function"}, {"anonymous": false, "inputs": [{"indexed": true, "internalType": "address", "name": "user", "type": "address"}, {"indexed": false, "internalType": "string", "name": "nickname", "type": "string"}], "name": "NicknameUpdated", "type": "event"}, {"anonymous": false, "inputs": [{"indexed": true, "internalType": "address", "name": "user", "type": "address"}, {"indexed": false, "internalType": "string", "name": "note", "type": "string"}], "name": "NoteUpdated", "type": "event"}];

const $ = id => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };

async function connect() {
  if (!window.ethereum) { alert("MetaMask not found"); return; }
  try {
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    const net = await provider.getNetwork();
    setText("status","Connected");
    setText("account", accounts[0]);
    setText("network", net.name + " (" + net.chainId + ")");
  } catch (e) {
    setText("status","Error: " + (e.reason || e.message));
  }
}

function ensureContract() {
  const addr = $("contractAddress").value.trim();
  if (!addr) throw new Error("Paste your deployed contract address");
  if (!provider || !signer) throw new Error("Connect MetaMask first");
  contract = new ethers.Contract(addr, ABI, signer);
  return contract;
}

async function setNickname() {
  try {
    ensureContract();
    const nick = $("nicknameInput").value;
    const tx = await contract.setNickname(nick);
    setText("nickTx","Pending " + tx.hash);
    const r = await tx.wait();
    setText("nickTx","Confirmed in block " + r.blockNumber);
  } catch (e) { setText("nickTx","Error: " + (e.reason || e.message)); }
}

async function setNote() {
  try {
    ensureContract();
    const note = $("noteInput").value;
    const tx = await contract.setNote(note);
    setText("noteTx","Pending " + tx.hash);
    const r = await tx.wait();
    setText("noteTx","Confirmed in block " + r.blockNumber);
  } catch (e) { setText("noteTx","Error: " + (e.reason || e.message)); }
}

async function readMine() {
  try {
    ensureContract();
    const mine = await contract.getMyNote();
    setText("myNote", mine || "—");
  } catch (e) { setText("myNote","Error: " + (e.reason || e.message)); }
}

async function lookup() {
  try {
    ensureContract();
    const addr = $("lookupAddr").value.trim();
    const nick = await contract.getNickname(addr);
    const note = await contract.getNoteOf(addr);
    setText("theirNick", nick || "—");
    setText("theirNote", note || "—");
  } catch (e) { setText("theirNote","Error: " + (e.reason || e.message)); }
}

async function refresh() {
  try {
    ensureContract();
    const count = await contract.noteCount();
    setText("noteCount", count.toString());
    setText("refreshMsg","✓ Refreshed at " + new Date().toLocaleTimeString());
  } catch (e) { setText("refreshMsg","Error: " + (e.reason || e.message)); }
}

window.addEventListener("DOMContentLoaded", () => {
  $("btnConnect").onclick = connect;
  $("btnSetNick").onclick = setNickname;
  $("btnSetNote").onclick = setNote;
  $("btnReadMine").onclick = readMine;
  $("btnLookup").onclick = lookup;
  $("btnRefresh").onclick = refresh;
});
