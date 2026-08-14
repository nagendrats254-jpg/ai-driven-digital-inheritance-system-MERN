const mongoose = require('mongoose');

const blockchainTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    transfer: { type: mongoose.Schema.Types.ObjectId, ref: 'Transfer', index: true },
    transactionId: { type: String, required: true, unique: true },
    txHash: { type: String, required: true },
    asset: { type: String, required: true },
    sender: { type: String, required: true },
    recipient: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'FAILED'], default: 'CONFIRMED' },
    // Prototype Simulation: no real chain is used.
    network: { type: String, default: 'PROTOTYPE_SIMULATED_CHAIN' },
    blockNumber: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlockchainTransaction', blockchainTransactionSchema);
