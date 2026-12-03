// src/init-db.ts : (re)crée les tables et les données de départ (npm run db:init)
import { readFileSync } from 'node:fs';
import { db } from './db.ts';

db.exec(readFileSync('schema.sql', 'utf8'));
console.log('Base initialisée :', db.prepare('SELECT COUNT(*) AS n FROM projets').get());
