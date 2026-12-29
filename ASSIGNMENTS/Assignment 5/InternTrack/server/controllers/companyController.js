import mongoose from 'mongoose';
import { Company } from '../models/Company.js';
import { Opportunity } from '../models/Opportunity.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const getCompanies = asyncHandler(async (req, res) => {
  const { q = '', industry = '', includeInactive = 'false' } = req.query;
  const filter = {};

  if (includeInactive !== 'true' || req.user?.role !== 'admin') {
    filter.isActive = true;
  }

  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { industry: regex }, { location: regex }];
  }

  if (industry.trim()) {
    filter.industry = new RegExp(industry.trim(), 'i');
  }

  const companies = await Company.find(filter).sort({ name: 1 }).lean();

  const openCounts = await Opportunity.aggregate([
    { $match: { status: 'Open', deadline: { $gte: new Date() } } },
    { $group: { _id: '$company', openCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(openCounts.map((c) => [String(c._id), c.openCount]));

  const enriched = companies.map((company) => ({
    ...company,
    openOpportunitiesCount: countMap.get(String(company._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    count: enriched.length,
    companies: enriched,
  });
});

export const getCompanyById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

  const company = await Company.findOne(query).lean();
  if (!company) {
    throw new ApiError(404, 'Company profile not found.');
  }

  const opportunities = await Opportunity.find({
    company: company._id,
    status: 'Open',
    deadline: { $gte: new Date() },
  })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    company,
    opportunities,
  });
});

export const createCompany = asyncHandler(async (req, res) => {
  const { name, industry, location, website, description, companySize, foundedYear, logoColor } =
    req.body;

  const slug = slugify(name);
  const existing = await Company.findOne({ $or: [{ name: name.trim() }, { slug }] }).lean();
  if (existing) {
    throw new ApiError(409, 'A company with this name already exists.');
  }

  const words = name.trim().split(/\s+/);
  const logoInitials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : name.trim().slice(0, 2).toUpperCase();

  const company = await Company.create({
    name: name.trim(),
    slug,
    industry: industry.trim(),
    location: location.trim(),
    website: website?.trim() || '',
    description: description.trim(),
    companySize: companySize?.trim() || '50-200 employees',
    foundedYear: foundedYear ? Number(foundedYear) : 2020,
    logoColor: logoColor?.trim() || '#2563EB',
    logoInitials,
  });

  await logActivity({
    actor: req.user,
    action: 'COMPANY_CREATED',
    entityType: 'Company',
    entityId: company._id,
    details: `Created company profile: ${company.name}`,
  });

  res.status(201).json({
    success: true,
    message: 'Company created successfully.',
    company,
  });
});

export const updateCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid company ID.');
  }

  const updates = { ...req.body };
  if (updates.name) {
    updates.slug = slugify(updates.name);
  }

  const company = await Company.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  if (updates.name) {
    await Opportunity.updateMany({ company: company._id }, { companyName: company.name });
  }

  res.status(200).json({
    success: true,
    message: 'Company updated successfully.',
    company,
  });
});

export const deleteCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid company ID.');
  }

  const company = await Company.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  await Opportunity.updateMany({ company: company._id, status: 'Open' }, { status: 'Closed' });

  res.status(200).json({
    success: true,
    message: 'Company archived and associated open listings closed.',
  });
});
