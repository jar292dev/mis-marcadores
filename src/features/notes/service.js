import { notesRepository } from './repository.js';
import { AppError } from '../../core/errors/AppError.js';

function ensureOwned(note, profileId) {
  if (!note) throw AppError.notFound('Nota no encontrada');
  if (note.profile_id !== Number(profileId)) throw AppError.forbidden('Nota ajena al perfil');
  return note;
}

export const notesService = {
  list(profileId, q) {
    return notesRepository.findByProfile(Number(profileId), q || undefined);
  },

  get(id, profileId) {
    return ensureOwned(notesRepository.findById(Number(id)), profileId);
  },

  create(profileId, { title, body }) {
    return notesRepository.create({ profile_id: Number(profileId), title, body: body ?? '' });
  },

  update(id, profileId, fields) {
    ensureOwned(notesRepository.findById(Number(id)), profileId);
    return notesRepository.update(Number(id), fields);
  },

  remove(id, profileId) {
    ensureOwned(notesRepository.findById(Number(id)), profileId);
    notesRepository.remove(Number(id));
  },
};
