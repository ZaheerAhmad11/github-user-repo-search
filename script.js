'use strict';
const searchInput = document.querySelector(".search-bar");
const output = document.querySelector(".output");

let timeout;

searchInput.addEventListener("input", () => {
  clearTimeout(timeout);

  timeout = setTimeout(() => {
    const query = searchInput.value.trim();
    if (!query) {
      output.innerHTML = "";
      return;
    }

    searchGitHub(query);
  }, 500);
});

async function searchGitHub(query) {
  output.innerHTML = "Searching... ⏳";

  try {
    // Pehle check karo if it's a username
    const userRes = await fetch(`https://api.github.com/users/${query}`);
    if (userRes.ok) {
      const user = await userRes.json();

      // Fetch top 5 repos of this user
      const reposRes = await fetch(`https://api.github.com/users/${query}/repos?sort=updated&per_page=5`);
      const userRepos = await reposRes.json();

      displayUser(user, userRepos);
    } else {
      // Agar username nahi mila, search global repos
      const repoRes = await fetch(`https://api.github.com/search/repositories?q=${query}&per_page=5`);
      const repoData = await repoRes.json();

      displayRepos(repoData.items);
    }
  } catch (err) {
    output.innerHTML = "Error ⚠️";
  }
}

function displayUser(user, repos) {
  output.innerHTML = `
    <div class="user-info">
      <img src="${user.avatar_url}" alt="${user.login}" width="80" height="80">
      <h3>${user.login}</h3>
      <a href="${user.html_url}" target="_blank">View Profile</a>
    </div>
    <h4>Top Repositories:</h4>
  `;

  repos.forEach(repo => {
    output.insertAdjacentHTML(
      "beforeend",
      `<div class="repo">
         <a href="${repo.html_url}" target="_blank">${repo.name}</a>
       </div>`
    );
  });
}

function displayRepos(repos) {
  output.innerHTML = `<h4>Repository Search Results:</h4>`;

  if (!repos || repos.length === 0) {
    output.insertAdjacentHTML("beforeend", `<p>No repositories found.</p>`);
    return;
  }

  repos.forEach(repo => {
    output.insertAdjacentHTML(
      "beforeend",
      `<div class="repo">
         <a href="${repo.html_url}" target="_blank">${repo.full_name}</a>
         <span>⭐ ${repo.stargazers_count}</span>
       </div>`
    );
  });
}