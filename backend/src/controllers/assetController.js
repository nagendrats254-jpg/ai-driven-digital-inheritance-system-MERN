const { z } = require('zod');
const Asset = require('../models/Asset');
const { ASSET_TYPES } = require('../models/Asset');
const { ApiError, asyncHandler } = require('../utils/ApiError');

const assetSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(ASSET_TYPES),
  description: z.string().trim().max(1000).optional().default(''),
  estimatedValue: z.coerce.number().min(0).max(1e12).optional().default(0),
  referenceInfo: z.string().trim().max(200).optional().default(''),
});

const list = asyncHandler(async (req, res) => {
  const assets = await Asset.find({ user: req.user._id }).sort('-createdAt');
  res.json({ success: true, data: assets });
});

const getOne = asyncHandler(async (req, res) => {
  const asset = await Asset.findOne({ _id: req.params.id, user: req.user._id });
  if (!asset) throw new ApiError(404, 'Asset not found');
  res.json({ success: true, data: asset });
});

const create = asyncHandler(async (req, res) => {
  const asset = await Asset.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: asset });
});

const update = asyncHandler(async (req, res) => {
  const asset = await Asset.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!asset) throw new ApiError(404, 'Asset not found');
  res.json({ success: true, data: asset });
});

const remove = asyncHandler(async (req, res) => {
  const asset = await Asset.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!asset) throw new ApiError(404, 'Asset not found');
  res.json({ success: true, data: { id: req.params.id } });
});

module.exports = { list, getOne, create, update, remove, assetSchema, ASSET_TYPES };
