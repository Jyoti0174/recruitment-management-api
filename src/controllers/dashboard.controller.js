// src/controllers/dashboard.controller.js
const prisma = require('../config/db');
const { successResponse } = require('../utils/response');
const { getCache, setCache } = require('../config/redis');

const recruiterDashboard = async (req, res, next) => {
  try {
    const cacheKey = `dashboard:recruiter:${req.user.id}`;
    const cached = await getCache(cacheKey);
    if (cached) return successResponse(res, cached, 'Dashboard data fetched (cached)');

    const [
      totalInternships,
      openInternships,
      totalApplicants,
      shortlisted,
      recentApplications,
    ] = await Promise.all([
      prisma.internship.count({ where: { recruiterId: req.user.id } }),
      prisma.internship.count({ where: { recruiterId: req.user.id, status: 'OPEN' } }),
      prisma.application.count({
        where: { internship: { recruiterId: req.user.id } },
      }),
      prisma.application.count({
        where: { internship: { recruiterId: req.user.id }, status: 'SHORTLISTED' },
      }),
      prisma.application.findMany({
        where: { internship: { recruiterId: req.user.id } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          candidate: { select: { name: true, email: true } },
          internship: { select: { title: true } },
        },
      }),
    ]);

    const data = {
      stats: { totalInternships, openInternships, totalApplicants, shortlisted },
      recentApplications,
    };

    await setCache(cacheKey, data, 120);
    return successResponse(res, data, 'Recruiter dashboard');
  } catch (err) {
    next(err);
  }
};

const adminDashboard = async (req, res, next) => {
  try {
    const cacheKey = 'dashboard:admin';
    const cached = await getCache(cacheKey);
    if (cached) return successResponse(res, cached, 'Dashboard data fetched (cached)');

    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalInternships,
      openInternships,
      totalApplications,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'CANDIDATE' } }),
      prisma.user.count({ where: { role: 'RECRUITER' } }),
      prisma.internship.count(),
      prisma.internship.count({ where: { status: 'OPEN' } }),
      prisma.application.count(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
    ]);

    const data = {
      stats: {
        totalUsers, totalCandidates, totalRecruiters,
        totalInternships, openInternships, totalApplications,
      },
      recentUsers,
    };

    await setCache(cacheKey, data, 120);
    return successResponse(res, data, 'Admin dashboard');
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (role) where.role = role.toUpperCase();

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return res.json({
      success: true,
      data: users,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    return successResponse(res, {}, 'User deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { recruiterDashboard, adminDashboard, getAllUsers, deleteUser };
