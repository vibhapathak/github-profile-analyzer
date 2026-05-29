CREATE DATABASE IF NOT EXISTS github_analyzer;
USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  username        VARCHAR(100)  NOT NULL UNIQUE,
  name            VARCHAR(200),
  bio             TEXT,
  location        VARCHAR(200),
  company         VARCHAR(200),
  blog            VARCHAR(300),
  email           VARCHAR(200),
  avatar_url      VARCHAR(500),
  github_url      VARCHAR(300),
  account_type    VARCHAR(50),

  -- Core insights
  public_repos    INT DEFAULT 0,
  public_gists    INT DEFAULT 0,
  followers       INT DEFAULT 0,
  following       INT DEFAULT 0,

  -- Derived insights
  top_languages   JSON,        -- e.g. ["JavaScript","Python","Go"]
  top_repos       JSON,        -- top 5 repos by stars
  total_stars     INT DEFAULT 0,
  total_forks     INT DEFAULT 0,

  -- Activity
  hireable        BOOLEAN,
  account_age_days INT,
  github_created_at DATETIME,
  github_updated_at DATETIME,

  -- Record timestamps
  first_analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_analyzed_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);