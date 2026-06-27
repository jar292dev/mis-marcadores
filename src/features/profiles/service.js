import bcrypt from 'bcrypt';
import { profilesRepository } from './repository.js';
import { AppError } from '../../core/errors/AppError.js';

const SALT_ROUNDS = 10;

export const profilesService = {
  list() {
    return profilesRepository.findAll();
  },

  getById(id) {
    const profile = profilesRepository.findById(Number(id));
    if (!profile) throw AppError.notFound('Perfil no encontrado');
    return profile;
  },

  create({ name, password }) {
    if (profilesRepository.findByName(name)) {
      throw AppError.conflict('Ya existe un perfil con ese nombre');
    }
    const passwordHash = password ? bcrypt.hashSync(password, SALT_ROUNDS) : null;
    return profilesRepository.create({ name, passwordHash });
  },

  rename(id, name) {
    this.getById(id);
    const existing = profilesRepository.findByName(name);
    if (existing && existing.id !== Number(id)) {
      throw AppError.conflict('Ya existe un perfil con ese nombre');
    }
    return profilesRepository.updateName(Number(id), name);
  },

  setPassword(id, password) {
    this.getById(id);
    const hash = bcrypt.hashSync(password, SALT_ROUNDS);
    return profilesRepository.updatePassword(Number(id), hash);
  },

  removePassword(id) {
    this.getById(id);
    return profilesRepository.clearPassword(Number(id));
  },

  remove(id) {
    this.getById(id);
    profilesRepository.remove(Number(id));
  },

  verifyPassword(id, plain) {
    const hash = profilesRepository.getPasswordHash(Number(id));
    if (!hash) return true;
    if (!plain) return false;
    return bcrypt.compareSync(plain, hash);
  },

  hasPassword(id) {
    return Boolean(this.getById(id).password_hash);
  },

  safe(profile) {
    if (!profile) return null;
    const { password_hash: _omit, ...rest } = profile;
    return rest;
  },
};
