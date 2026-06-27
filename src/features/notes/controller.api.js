import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { notesService } from './service.js';
import { noteCreateSchema, noteUpdateSchema } from './schema.js';

export const notesApiController = {
  list: asyncHandler(async (req, res) => {
    res.json({ data: notesService.list(req.profile.id, req.query.q) });
  }),

  get: asyncHandler(async (req, res) => {
    res.json({ data: notesService.get(req.params.id, req.profile.id) });
  }),

  create: asyncHandler(async (req, res) => {
    const data = noteCreateSchema.parse(req.body);
    res.status(201).json({ data: notesService.create(req.profile.id, data) });
  }),

  update: asyncHandler(async (req, res) => {
    const data = noteUpdateSchema.parse(req.body);
    res.json({ data: notesService.update(req.params.id, req.profile.id, data) });
  }),

  remove: asyncHandler(async (req, res) => {
    notesService.remove(req.params.id, req.profile.id);
    res.status(204).end();
  }),
};
