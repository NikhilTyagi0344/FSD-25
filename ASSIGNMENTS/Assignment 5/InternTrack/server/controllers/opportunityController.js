import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Company } from '../models/Company.js';
import { Opportunity } from '../models/Opportunity.js';
import { SavedOpportunity } from '../models/SavedOpportunity.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';
import { notifyStudentsBulk } from '../services/notificationService.js';
import { evaluateEligibility, scoreOpportunityForStudent } from '../services/recommendationService.js';

export const getPlatformStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [openInternships, openPlacements, companiesCount, studentsCount, applicationsCount] =
    await Promise.all([
      Opportunity.countDocuments({ opportunityType: 'Internship', status: 'Open', deadline: { $gte: now } }),
      Opportunity.countDocuments({ opportunityType: 'Placement', status: 'Open', deadline: { $gte: now } }),
      Company.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'student', isActive: true }),
      Application.countDocuments(),
    ]);

  const categoryBreakdown = await Opportunity.aggregate([
    { $match: { status: 'Open', deadline: { $gte: now } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      openInternships,
      openPlacements,
      companiesCount,
      studentsCount,
      applicationsCount,
    },
    categories: categoryBreakdown.map((item) => ({
      name: item._id,
      count: item.count,
    })),
  });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q || q.length < 2) {
    return res.status(200).json({ success: true, suggestions: [] });
  }

  const regex = new RegExp(q, 'i');
  const matches = await Opportunity.find({
    status: 'Open',
    $or: [{ title: regex }, { companyName: regex }, { requiredSkills: regex }, { location: regex }],
  })
    .select('title companyName category location opportunityType')
    .limit(8)
    .lean();

  const suggestions = matches.map((item) => ({
    id: item._id,
    label: `${item.title} — ${item.companyName}`,
    category: item.category,
    type: item.opportunityType,
  }));

  res.status(200).json({ success: true, suggestions });
});

export const getOpportunities = asyncHandler(async (req, res) => {
  const {
    q = '',
    type = '',
    category = '',
    location = '',
    workMode = '',
    employmentType = '',
    company = '',
    skill = '',
    minStipend = '',
    maxDuration = '',
    branch = '',
    minCgpa = '',
    eligibleOnly = 'false',
    includeExpired = 'false',
    featured = '',
    sort = 'recent',
    page = '1',
    limit = '12',
  } = req.query;

  const filter = {};
  const isAdmin = req.user?.role === 'admin';

  if (!(isAdmin && includeExpired === 'true')) {
    filter.status = 'Open';
    filter.deadline = { $gte: new Date() };
  }

  if (type && ['Internship', 'Placement'].includes(type)) {
    filter.opportunityType = type;
  }
  if (category.trim()) {
    filter.category = category.trim();
  }
  if (workMode.trim()) {
    filter.workMode = workMode.trim();
  }
  if (employmentType.trim()) {
    filter.employmentType = employmentType.trim();
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (location.trim() && location.trim().toLowerCase() !== 'all') {
    filter.location = new RegExp(location.trim(), 'i');
  }
  if (company.trim()) {
    if (mongoose.Types.ObjectId.isValid(company.trim())) {
      filter.company = company.trim();
    } else {
      filter.companyName = new RegExp(company.trim(), 'i');
    }
  }
  if (skill.trim()) {
    filter.requiredSkills = new RegExp(skill.trim(), 'i');
  }
  if (minStipend !== '' && !Number.isNaN(Number(minStipend))) {
    filter.stipendMonthly = { $gte: Number(minStipend) };
  }
  if (maxDuration !== '' && !Number.isNaN(Number(maxDuration))) {
    filter.durationMonths = { $lte: Number(maxDuration) };
  }
  if (branch.trim()) {
    filter.eligibleBranches = { $in: [new RegExp(`^${branch.trim()}$`, 'i'), /^all$/i] };
  }
  if (minCgpa !== '' && !Number.isNaN(Number(minCgpa))) {
    filter.minCgpa = { $lte: Number(minCgpa) };
  }
  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { title: regex },
      { companyName: regex },
      { description: regex },
      { requiredSkills: regex },
      { category: regex },
      { location: regex },
    ];
  }

  // Enforce student profile eligibility filter when requested by a logged-in student
  if (eligibleOnly === 'true' && req.user?.role === 'student') {
    if (req.user.cgpa !== null && req.user.cgpa !== undefined) {
      filter.minCgpa = { $lte: Number(req.user.cgpa) };
    }
    if (req.user.branch) {
      filter.eligibleBranches = {
        $in: [new RegExp(`^${req.user.branch.trim()}$`, 'i'), /^all$/i],
      };
    }
    if (req.user.graduationYear) {
      filter.eligibleGraduationYears = Number(req.user.graduationYear);
    }
  }

  const sortMap = {
    recent: { isFeatured: -1, createdAt: -1 },
    deadline: { deadline: 1 },
    stipend: { stipendMonthly: -1, salaryPackageLpa: -1, createdAt: -1 },
  };
  const sortCriteria = sortMap[sort] || sortMap.recent;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(60, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Opportunity.find(filter)
      .populate('company', 'name slug logoInitials logoColor location industry')
      .sort(sortCriteria)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Opportunity.countDocuments(filter),
  ]);

  let savedSet = new Set();
  if (req.user?.role === 'student' && items.length > 0) {
    const saved = await SavedOpportunity.find({
      student: req.user._id,
      opportunity: { $in: items.map((i) => i._id) },
    }).distinct('opportunity');
    savedSet = new Set(saved.map(String));
  }

  const enriched = items.map((item) => ({
    ...item,
    isSaved: savedSet.has(String(item._id)),
    recommendation:
      req.user?.role === 'student' ? scoreOpportunityForStudent(req.user, item) : null,
  }));

  res.status(200).json({
    success: true,
    total,
    page: pageNum,
    totalPages: Math.max(1, Math.ceil(total / limitNum)),
    items: enriched,
  });
});

export const getOpportunityById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid opportunity ID.');
  }

  const opportunity = await Opportunity.findById(id)
    .populate('company', 'name slug industry location website description logoInitials logoColor companySize')
    .lean();

  if (!opportunity) {
    throw new ApiError(404, 'Opportunity listing not found.');
  }

  let studentContext = null;
  if (req.user?.role === 'student') {
    const [existingApp, savedDoc] = await Promise.all([
      Application.findOne({ student: req.user._id, opportunity: opportunity._id })
        .select('_id status createdAt')
        .lean(),
      SavedOpportunity.findOne({ student: req.user._id, opportunity: opportunity._id }).lean(),
    ]);

    studentContext = {
      alreadyApplied: Boolean(existingApp),
      application: existingApp,
      isSaved: Boolean(savedDoc),
      eligibility: evaluateEligibility(req.user, opportunity),
      recommendation: scoreOpportunityForStudent(req.user, opportunity),
    };
  }

  res.status(200).json({
    success: true,
    opportunity,
    studentContext,
  });
});

export const createOpportunity = asyncHandler(async (req, res) => {
  const { company: companyId, requiredSkills, eligibleBranches, eligibleGraduationYears } = req.body;
  if (!mongoose.Types.ObjectId.isValid(companyId)) {
    throw new ApiError(400, 'Valid company ID is required.');
  }

  const company = await Company.findById(companyId);
  if (!company) {
    throw new ApiError(404, 'Selected company does not exist.');
  }

  const normalizeList = (val) =>
    Array.isArray(val)
      ? val.map((x) => String(x).trim()).filter(Boolean)
      : String(val || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

  const opportunity = await Opportunity.create({
    ...req.body,
    company: company._id,
    companyName: company.name,
    requiredSkills: normalizeList(requiredSkills),
    eligibleBranches: normalizeList(eligibleBranches).length
      ? normalizeList(eligibleBranches)
      : ['CSE', 'IT', 'ECE', 'AI & DS'],
    eligibleGraduationYears: Array.isArray(eligibleGraduationYears)
      ? eligibleGraduationYears.map(Number)
      : [2026, 2027, 2028],
    createdBy: req.user._id,
  });

  if (opportunity.status === 'Open') {
    const eligibleStudents = await User.find({
      role: 'student',
      isActive: true,
      $or: [{ cgpa: null }, { cgpa: { $gte: opportunity.minCgpa } }],
    })
      .select('_id')
      .limit(25)
      .lean();

    await notifyStudentsBulk(
      eligibleStudents.map((s) => s._id),
      () => ({
        type: 'new_opportunity',
        title: `New ${opportunity.opportunityType}: ${opportunity.title}`,
        message: `${company.name} posted ${opportunity.title} (${opportunity.location}). Apply before ${new Date(
          opportunity.deadline
        ).toLocaleDateString('en-IN')}.`,
        link:
          opportunity.opportunityType === 'Placement'
            ? `/placement-drives/${opportunity._id}`
            : `/internships/${opportunity._id}`,
        dedupeKey: `opp_${opportunity._id}`,
      })
    );
  }

  await logActivity({
    actor: req.user,
    action: 'OPPORTUNITY_CREATED',
    entityType: 'Opportunity',
    entityId: opportunity._id,
    details: `Published ${opportunity.opportunityType}: ${opportunity.title} at ${company.name}`,
  });

  res.status(201).json({
    success: true,
    message: `${opportunity.opportunityType} published successfully.`,
    opportunity,
  });
});

export const updateOpportunity = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid opportunity ID.');
  }

  const updates = { ...req.body };
  if (updates.company && mongoose.Types.ObjectId.isValid(updates.company)) {
    const comp = await Company.findById(updates.company);
    if (comp) updates.companyName = comp.name;
  }

  if (typeof updates.requiredSkills === 'string') {
    updates.requiredSkills = updates.requiredSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof updates.eligibleBranches === 'string') {
    updates.eligibleBranches = updates.eligibleBranches
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const updated = await Opportunity.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(404, 'Opportunity not found.');
  }

  await logActivity({
    actor: req.user,
    action: 'OPPORTUNITY_UPDATED',
    entityType: 'Opportunity',
    entityId: updated._id,
    details: `Updated ${updated.title}`,
  });

  res.status(200).json({
    success: true,
    message: 'Opportunity updated successfully.',
    opportunity: updated,
  });
});

export const deleteOpportunity = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid opportunity ID.');
  }

  const deleted = await Opportunity.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Opportunity not found.');
  }

  await SavedOpportunity.deleteMany({ opportunity: id });

  await logActivity({
    actor: req.user,
    action: 'OPPORTUNITY_DELETED',
    entityType: 'Opportunity',
    entityId: id,
    details: `Deleted opportunity: ${deleted.title}`,
  });

  res.status(200).json({
    success: true,
    message: 'Opportunity deleted successfully.',
  });
});
