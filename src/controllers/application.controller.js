// src/controllers/application.controller.js
const prisma = require('../config/db');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const { sendEmail, emailTemplates } = require('../utils/email');

const applyForInternship = async (req, res, next) => {
  try {
    const { internshipId, resumeUrl, coverLetter } = req.body;

    const internship = await prisma.internship.findUnique({ where: { id: internshipId } });
    if (!internship) return errorResponse(res, 'Internship not found', 404);
    if (internship.status !== 'OPEN') return errorResponse(res, 'This internship is no longer accepting applications', 400);
    if (new Date(internship.deadline) < new Date()) return errorResponse(res, 'Application deadline has passed', 400);

    const existing = await prisma.application.findUnique({
      where: { candidateId_internshipId: { candidateId: req.user.id, internshipId } },
    });
    if (existing) return errorResponse(res, 'You have already applied for this internship', 409);

    const application = await prisma.application.create({
      data: { candidateId: req.user.id, internshipId, resumeUrl, coverLetter },
      include: {
        internship: { select: { title: true } },
        candidate: { select: { name: true, email: true } },
      },
    });

    // Send email notification
    const template = emailTemplates.applicationSubmitted(
      application.candidate.name,
      application.internship.title
    );
    sendEmail({ to: application.candidate.email, ...template });

    return successResponse(res, { application }, 'Application submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = { candidateId: req.user.id };
    if (status) where.status = status.toUpperCase();

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          internship: {
            select: { id: true, title: true, location: true, stipend: true, deadline: true, status: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.application.count({ where }),
    ]);

    const pagination = { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) };
    return paginatedResponse(res, applications, pagination, 'Applications fetched');
  } catch (err) {
    next(err);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        candidate: { select: { id: true, name: true, email: true, phone: true } },
        internship: { select: { id: true, title: true, location: true, recruiterId: true } },
      },
    });
    if (!application) return errorResponse(res, 'Application not found', 404);

    const isOwner = application.candidateId === req.user.id;
    const isRecruiter = application.internship.recruiterId === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isRecruiter && !isAdmin) {
      return errorResponse(res, 'Not authorized', 403);
    }

    return successResponse(res, { application });
  } catch (err) {
    next(err);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'REJECTED', 'SELECTED'];

    if (!validStatuses.includes(status)) {
      return errorResponse(res, 'Invalid status', 400);
    }

    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        internship: { select: { recruiterId: true, title: true } },
        candidate: { select: { name: true, email: true } },
      },
    });

    if (!application) return errorResponse(res, 'Application not found', 404);

    if (application.internship.recruiterId !== req.user.id && req.user.role !== 'ADMIN') {
      return errorResponse(res, 'Not authorized', 403);
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: { status },
    });

    // Send email notifications
    if (status === 'SHORTLISTED') {
      const tmpl = emailTemplates.candidateShortlisted(
        application.candidate.name, application.internship.title
      );
      sendEmail({ to: application.candidate.email, ...tmpl });
    } else if (status === 'INTERVIEW_SCHEDULED') {
      const tmpl = emailTemplates.interviewScheduled(
        application.candidate.name, application.internship.title
      );
      sendEmail({ to: application.candidate.email, ...tmpl });
    }

    return successResponse(res, { application: updated }, 'Application status updated');
  } catch (err) {
    next(err);
  }
};

const withdrawApplication = async (req, res, next) => {
  try {
    const application = await prisma.application.findUnique({ where: { id: req.params.id } });
    if (!application) return errorResponse(res, 'Application not found', 404);
    if (application.candidateId !== req.user.id) return errorResponse(res, 'Not authorized', 403);
    if (['INTERVIEW_SCHEDULED', 'SELECTED'].includes(application.status)) {
      return errorResponse(res, 'Cannot withdraw at this stage', 400);
    }

    await prisma.application.delete({ where: { id: req.params.id } });
    return successResponse(res, {}, 'Application withdrawn');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  applyForInternship, getMyApplications, getApplicationById,
  updateApplicationStatus, withdrawApplication,
};
