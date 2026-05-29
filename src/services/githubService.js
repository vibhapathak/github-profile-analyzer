const axios = require('axios');
require('dotenv').config();

const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github.v3+json',
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    }),
  },
});

/**
 * Fetch raw profile + repos from GitHub, derive insights, return structured object.
 */
async function fetchAndAnalyze(username) {
  // 1. Fetch user profile
  const { data: user } = await githubClient.get(`/users/${username}`);

  // 2. Fetch up to 100 public repos (sorted by stars)
  const { data: repos } = await githubClient.get(`/users/${username}/repos`, {
    params: { per_page: 100, sort: 'pushed' },
  });

  // --- Derive insights ---

  // Language frequency count
  const langCount = {};
  for (const repo of repos) {
    if (repo.language) {
      langCount[repo.language] = (langCount[repo.language] || 0) + 1;
    }
  }
  const topLanguages = Object.entries(langCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([lang]) => lang);

  // Total stars & forks
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);

  // Top 5 repos by stars
  const topRepos = repos
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5)
    .map((r) => ({
      name: r.name,
      description: r.description,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      url: r.html_url,
    }));

  // Account age in days
  const createdAt = new Date(user.created_at);
  const accountAgeDays = Math.floor((Date.now() - createdAt.getTime()) / 86400000);

  return {
    username:           user.login,
    name:               user.name,
    bio:                user.bio,
    location:           user.location,
    company:            user.company,
    blog:               user.blog,
    email:              user.email,
    avatar_url:         user.avatar_url,
    github_url:         user.html_url,
    account_type:       user.type,
    public_repos:       user.public_repos,
    public_gists:       user.public_gists,
    followers:          user.followers,
    following:          user.following,
    top_languages:      topLanguages,
    top_repos:          topRepos,
    total_stars:        totalStars,
    total_forks:        totalForks,
    hireable:           user.hireable,
    account_age_days:   accountAgeDays,
   github_created_at:  new Date(user.created_at).toISOString().slice(0, 19).replace('T', ' '),
    github_updated_at:  new Date(user.updated_at).toISOString().slice(0, 19).replace('T', ' '),
  };
}

module.exports = { fetchAndAnalyze };