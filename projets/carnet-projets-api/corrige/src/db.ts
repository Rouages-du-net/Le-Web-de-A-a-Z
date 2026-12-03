// src/db.ts : ouvre la base une seule fois, pour toute l'application
import Database from 'better-sqlite3';

export const db = new Database('carnet.db'); // un simple fichier, créé s'il n'existe pas
db.pragma('foreign_keys = ON');               // faire respecter les clés étrangères
