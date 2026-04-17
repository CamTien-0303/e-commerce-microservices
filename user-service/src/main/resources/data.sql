IF NOT EXISTS (SELECT 1 FROM user_role WHERE role_name = 'ROLE_USER') INSERT INTO user_role (role_name) VALUES ('ROLE_USER');
IF NOT EXISTS (SELECT 1 FROM user_role WHERE role_name = 'ROLE_ADMIN') INSERT INTO user_role (role_name) VALUES ('ROLE_ADMIN');
