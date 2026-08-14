const crypto = require('crypto');
const BlockchainTransaction = require('../models/BlockchainTransaction');

/**
 * Blockchain Transaction Simulation (Prototype Mode).
 * Produces a deterministic, verifiable-looking record in MongoDB.
 * NOTHING is broadcast to a real chain and no value is moved.
 * Replace `submit()` with ethers.js / web3.js against Ethereum or Polygon later.
 */
function randomHash(seed) {
  return '0x' + crypto.createHash('sha256').update(seed + Date.now() + Math.random()).digest('hex');
}

async function submit(payload) {
  return {
    txHash: randomHash(JSON.stringify(payload)),
    blockNumber: Math.floor(1_000_000 + Math.random() * 9_000_000),
    status: 'CONFIRMED',
    network: 'PROTOTYPE_SIMULATED_CHAIN',
  };
}

async function recordTransfer({ user, transfer }) {
  const count = await BlockchainTransaction.countDocuments();
  const transactionId = `TX-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  const receipt = await submit({ transactionId, asset: transfer.assetName });

  return BlockchainTransaction.create({
    user: user._id,
    transfer: transfer._id,
    transactionId,
    txHash: receipt.txHash,
    asset: transfer.assetName,
    sender: transfer.previousOwner,
    recipient: `${transfer.nomineeName} <${transfer.nomineeEmail}>`,
    status: receipt.status,
    network: receipt.network,
    blockNumber: receipt.blockNumber,
  });
}

module.exports = { recordTransfer };
