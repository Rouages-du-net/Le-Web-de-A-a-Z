-- schema.sql : la structure de la base, puis quelques données de départ
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS commentaires;
DROP TABLE IF EXISTS projets_tags;
DROP TABLE IF EXISTS tags;
DROP TABLE IF EXISTS projets;

CREATE TABLE projets (
  id    INTEGER PRIMARY KEY,
  titre TEXT    NOT NULL,
  annee INTEGER NOT NULL CHECK (annee >= 2000)
);

CREATE TABLE commentaires (
  id        INTEGER PRIMARY KEY,
  projet_id INTEGER NOT NULL REFERENCES projets(id),
  auteur    TEXT    NOT NULL,
  texte     TEXT    NOT NULL
);

CREATE TABLE tags (
  id  INTEGER PRIMARY KEY,
  nom TEXT    NOT NULL UNIQUE
);

-- Table d'association : une ligne par couple (projet, tag)
CREATE TABLE projets_tags (
  projet_id INTEGER NOT NULL REFERENCES projets(id),
  tag_id    INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (projet_id, tag_id)
);

INSERT INTO projets (id, titre, annee) VALUES (1, 'Portfolio', 2025), (2, 'Blog tech', 2026), (3, 'Quiz musical', 2026);
INSERT INTO tags (id, nom) VALUES (1, 'CSS'), (2, 'TypeScript'), (3, 'API');
INSERT INTO projets_tags (projet_id, tag_id) VALUES (1, 1), (2, 2), (2, 3), (3, 2);
INSERT INTO commentaires (projet_id, auteur, texte) VALUES (2, 'Léa', 'Très clair, merci !'), (2, 'Sam', 'Le mode sombre est réussi.');
