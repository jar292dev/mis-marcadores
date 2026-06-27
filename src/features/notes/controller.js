import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { notesService } from './service.js';
import { noteCreateSchema, noteUpdateSchema } from './schema.js';

export const notesController = {
  renderList: asyncHandler(async (req, res) => {
    const q = req.query.q || '';
    const notes = notesService.list(req.profile.id, q);
    res.render('pages/notes', { notes, q });
  }),

  create: asyncHandler(async (req, res) => {
    const data = noteCreateSchema.parse(req.body);
    notesService.create(req.profile.id, data);
    res.redirect('/notes');
  }),

  update: asyncHandler(async (req, res) => {
    const data = noteUpdateSchema.parse(req.body);
    notesService.update(req.params.id, req.profile.id, data);
    res.redirect('/notes');
  }),

  remove: asyncHandler(async (req, res) => {
    notesService.remove(req.params.id, req.profile.id);
    res.redirect('/notes');
  }),
};
