-- Créer un utilisateur MySQL dédié pour RecyCongo
-- Exécute ces commandes en tant que root MySQL :
--   mysql -u root -p < server/sql/create-user.sql

CREATE USER IF NOT EXISTS 'recycongo_user'@'localhost'
  IDENTIFIED BY 'change_this_password';

GRANT SELECT, INSERT, UPDATE, DELETE ON recycongo.*
  TO 'recycongo_user'@'localhost';

FLUSH PRIVILEGES;

-- Usage : copie server/.env.example vers server/.env
-- puis modifie DB_USER=recycongo_user et DB_PASSWORD=change_this_password
