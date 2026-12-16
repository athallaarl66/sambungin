-- Sambung CMS schema (TiDB Cloud Serverless, MySQL compatible). Run with: npm run migrate
CREATE TABLE IF NOT EXISTS site_content (
  id TINYINT PRIMARY KEY,
  data JSON NOT NULL,
  version CHAR(64) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_assets (
  sha256 CHAR(64) PRIMARY KEY,
  mime VARCHAR(32) NOT NULL,
  ext VARCHAR(8) NOT NULL,
  data MEDIUMTEXT NOT NULL,
  size_bytes INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'editor',
  created_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_sessions (
  token_hash CHAR(64) PRIMARY KEY,
  csrf_token CHAR(64) NOT NULL,
  authenticated TINYINT(1) NOT NULL DEFAULT 0,
  username VARCHAR(64) NULL,
  role VARCHAR(20) NULL,
  ip VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  INDEX idx_sessions_expires (expires_at),
  INDEX idx_sessions_ip (ip, created_at)
);

CREATE TABLE IF NOT EXISTS cms_login_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ip VARCHAR(64) NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_attempts_time (attempted_at),
  INDEX idx_attempts_ip (ip, attempted_at)
);
