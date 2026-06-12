// src/controllers/internship.controller.js
const prisma = require('../config/db');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const { getCache, setCache, deleteCachePattern } = require('../config/redis');

const createInternship = async (req, res, next) => {
  try {
    const { title, description, stipend, location, skillsRequired, deadline, status } = req.body;

    const internship = await prisma.internship.create({
      data: {
        title, description, stipend, location,
        skillsRequired, deadline: new Date(deadline),
        status: status || 'OPEN',
        recruiterId: req.user.id,
      },
    });

    await deleteCachePattern('internships:*');
    return successResponse(res, { internship }, 'Internship created', 201);
  } catch (err) {
    next(err);
  }
};

const getInternships = async (req, res, next) => {
  try {
    const {
      location, skills, status,
      page = 1, limit = 10,
      sortBy = 'createdAt', order = 'desc',
      search,
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build filters
    const where = {};
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (status) where.status = status.toUpperCase();
    if (skills) where.skillsRequired = { hasSome: skills.split(',').map(s => s.trim()) };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const cacheKey = `internships:${JSON.stringify({ where, skip, limitNum, sortBy, order })}`;
    const cached = await getCache(cacheKey);
    if (cached) return paginatedResponse(res, cached.internships, cached.pagination, 'Internships fetched (cached)');

    const [internships, total] = await Promise.all([
      prisma.internship.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortBy]: order },
        include: {
          recruiter: { select: { id: true, name: true, email: true } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.internship.count({ where }),
    ]);

    const pagination = {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };

    await setCache(cacheKey, { internships, pagination }, 300);
    return paginatedResponse(res, internships, pagination, 'Internships fetched');
  } catch (err) {
    next(err);
  }
};

const getInternshipById = async (req, res, next) => {
  try {
    const internship = await prisma.internship.findUnique({
      where: { id: req.params.id },
      include: {
        recruiter: { select: { id: true, name: true, email: true } },
        _count: { select: { applications: true } },
      },
    });
    if (!internship) return errorResponse(res, 'Internship not found', 404);
    return successResponse(res, { internship });
  } catch (err) {
    next(err);
  }
};

const updateInternship = async (req, res, next) => {
  try {
    const internship = await prisma.internship.findUnique({ where: { id: req.params.id } });
    if (!internship) return errorResponse(res, 'Internship not found', 404);

    if (internship.recruiterId !== req.user.id && req.user.role !== 'ADMIN') {
      return errorResponse(res, 'Not authorized to update this internship', 403);
    }

    const { title, description, stipend, location, skillsRequired, deadline, status } = req.body;
    const updated = await prisma.internship.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(stipend !== undefined && { stipend }),
        ...(location && { location }),
        ...(skillsRequired && { skillsRequired }),
        ...(deadline && { deadline: new Date(deadline) }),
        ...(status && { status }),
      },
    });

    await deleteCachePattern('internships:*');
    return successResponse(res, { internship: updated }, 'Internship updated');
  } catch (err) {
    next(err);
  }
};

const deleteInternship = async (req, res, next) => {
  try {
    const internship = await prisma.internship.findUnique({ where: { id: req.params.id } });
    if (!internship) return errorResponse(res, 'Internship not found', 404);

    if (internship.recruiterId !== req.user.id && req.user.role !== 'ADMIN') {
      return errorResponse(res, 'Not authorized to delete this internship', 403);
    }

    await prisma.internship.delete({ where: { id: req.params.id } });
    await deleteCachePattern('internships:*');
    return successResponse(res, {}, 'Internship deleted');
  } catch (err) {
    next(err);
  }
};

const getInternshipApplicants = async (req, res, next) => {
  try {
    const internship = await prisma.internship.findUnique({ where: { id: req.params.id } });
    if (!internship) return errorResponse(res, 'Internship not found', 404);

    if (internship.recruiterId !== req.user.id && req.user.role !== 'ADMIN') {
      return errorResponse(res, 'Not authorized', 403);
    }

    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = { internshipId: req.params.id };
    if (status) where.status = status.toUpperCase();

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          candidate: { select: { id: true, name: true, email: true, phone: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.application.count({ where }),
    ]);

    const pagination = { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) };
    return paginatedResponse(res, applications, pagination, 'Applicants fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createInternship, getInternships, getInternshipById,
  updateInternship, deleteInternship, getInternshipApplicants,
};
