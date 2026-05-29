const db = require('../config/db');
const { fetchAndAnalyze } = require('../services/githubService');

// POST /api/profiles/analyze/:username
async function analyzeProfile(req, res) {
  const { username } = req.params;

  try {
    const insights = await fetchAndAnalyze(username);

    const sql = `
      INSERT INTO profiles (
        username, name, bio, location, company, blog, email,
        avatar_url, github_url, account_type,
        public_repos, public_gists, followers, following,
        top_languages, top_repos, total_stars, total_forks,
        hireable, account_age_days, github_created_at, github_updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name              = VALUES(name),
        bio               = VALUES(bio),
        location          = VALUES(location),
        company           = VALUES(company),
        blog              = VALUES(blog),
        email             = VALUES(email),
        avatar_url        = VALUES(avatar_url),
        account_type      = VALUES(account_type),
        public_repos      = VALUES(public_repos),
        public_gists      = VALUES(public_gists),
        followers         = VALUES(followers),
        following         = VALUES(following),
        top_languages     = VALUES(top_languages),
        top_repos         = VALUES(top_repos),
        total_stars       = VALUES(total_stars),
        total_forks       = VALUES(total_forks),
        hireable          = VALUES(hireable),
        account_age_days  = VALUES(account_age_days),
        github_created_at = VALUES(github_created_at),
        github_updated_at = VALUES(github_updated_at),
        last_analyzed_at  = CURRENT_TIMESTAMP
    `;

    const values = [
      insights.username,
      insights.name,
      insights.bio,
      insights.location,
      insights.company,
      insights.blog,
      insights.email,
      insights.avatar_url,
      insights.github_url,
      insights.account_type,
      insights.public_repos,
      insights.public_gists,
      insights.followers,
      insights.following,
      JSON.stringify(insights.top_languages),
      JSON.stringify(insights.top_repos),
      insights.total_stars,
      insights.total_forks,
      insights.hireable,
      insights.account_age_days,
      insights.github_created_at,
      insights.github_updated_at,
    ];

    await db.execute(sql, values);

    return res.status(200).json({
      success: true,
      message: `Profile for '${username}' analyzed and stored successfully.`,
      data: insights,
    });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ success: false, message: `GitHub user '${username}' not found.` });
    }
    if (err.response?.status === 403) {
      return res.status(429).json({ success: false, message: 'GitHub API rate limit reached. Add a GITHUB_TOKEN in .env.' });
    }
    console.error(err);
    return res.status(500).json({ success: false, message: 'Internal server error.', error: err.message });
  }
}

// GET /api/profiles
async function getAllProfiles(req, res) {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

   // AFTER — use query() instead, which handles integer params correctly
const [rows] = await db.query(
  `SELECT id, username, name, avatar_url, public_repos, followers, following,
          total_stars, top_languages, account_age_days, last_analyzed_at
   FROM profiles
   ORDER BY last_analyzed_at DESC
   LIMIT ? OFFSET ?`,
  [limit, offset]
);

    const [[{ total }]] = await db.execute('SELECT COUNT(*) AS total FROM profiles');

    // Parse JSON columns
    const profiles = rows.map((r) => ({
      ...r,
      top_languages: parseJSON(r.top_languages),
    }));

    return res.json({
      success: true,
      data: profiles,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Internal server error.', error: err.message });
  }
}

// GET /api/profiles/:username
async function getProfile(req, res) {
  const { username } = req.params;

  try {
    const [rows] = await db.execute('SELECT * FROM profiles WHERE username = ?', [username]);

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: `Profile for '${username}' not found. Analyze it first via POST /api/profiles/analyze/${username}`,
      });
    }

    const profile = rows[0];
    profile.top_languages = parseJSON(profile.top_languages);
    profile.top_repos     = parseJSON(profile.top_repos);

    return res.json({ success: true, data: profile });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Internal server error.', error: err.message });
  }
}

// DELETE /api/profiles/:username
async function deleteProfile(req, res) {
  const { username } = req.params;
  try {
    const [result] = await db.execute('DELETE FROM profiles WHERE username = ?', [username]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: `Profile '${username}' not found.` });
    }
    return res.json({ success: true, message: `Profile '${username}' deleted.` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

function parseJSON(val) {
  if (!val) return [];
  try { return typeof val === 'string' ? JSON.parse(val) : val; }
  catch { return []; }
}

module.exports = { analyzeProfile, getAllProfiles, getProfile, deleteProfile };