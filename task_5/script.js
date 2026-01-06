const TMDB_ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkYzAyNTEzOTk1MWRmMGNjYTU5MTRmMmE2YzZmYzIyNCIsIm5iZiI6MTc2NzAwOTc1Mi43MDU5OTk5LCJzdWIiOiI2OTUyNmRkODE5OGFiYWIwMzNkNzliMTUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.zCoyUDdCPYKCNQLB1VPkX_XhIVP_rp9s2b0bi1iStYU";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
async function tmdbRequest(endpoint) {
  const url = `${TMDB_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
      "Content-Type": "application/json;charset=utf-8",
    },
  });

  if (!response.ok) {
    console.error("TMDB error:", response.status, response.statusText);
    throw new Error("Failed to fetch data from TMDB");
  }

  const data = await response.json();
  return data.results || [];
}
function createMovieCard(movie) {
  const posterPath = movie.poster_path || movie.backdrop_path;
  const imgSrc = posterPath
    ? `${TMDB_IMAGE_BASE}${posterPath}`
    : "https://via.placeholder.com/500x750?text=No+Image";

  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  const card = document.createElement("article");
  card.className = "movie-card";

  card.innerHTML = `
    <img src="${imgSrc}" alt="${movie.title}" loading="lazy" />
    <div class="rating-badge">
      <span>★</span> ${movie.vote_average.toFixed(1)}
    </div>
    <div class="movie-info">
      <h3 class="movie-title" title="${movie.title}">${movie.title}</h3>
      <p class="movie-meta">${releaseYear} • ⭐ ${movie.vote_count} votes</p>
    </div>
  `;
  card.addEventListener("click", () => {
    updateHero(movie);
  });

  return card;
}

function renderMovies(movies, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  if (!movies || movies.length === 0) {
    container.textContent = "No movies found.";
    return;
  }

  movies.forEach((movie) => {
    const card = createMovieCard(movie);
    container.appendChild(card);
  });
}

function updateHero(movie) {
  const titleEl = document.getElementById("hero-title");
  const overviewEl = document.getElementById("hero-overview");
  const heroSection = document.querySelector(".hero");

  titleEl.textContent = movie.title || movie.name || "Untitled Movie";
  overviewEl.textContent =
    movie.overview || "No description available for this movie.";

  const backdrop = movie.backdrop_path || movie.poster_path;
  if (backdrop) {
    heroSection.style.backgroundImage = `url(${TMDB_IMAGE_BASE}${backdrop})`;
    heroSection.style.backgroundSize = "cover";
    heroSection.style.backgroundPosition = "center";
  } else {
    heroSection.style.backgroundImage = "none";
  }
}
async function loadHomePage() {
  try {
    // Fetch all sections in parallel (faster)
    const [trending, popular, upcoming] = await Promise.all([
      tmdbRequest("/trending/movie/week?language=en-US"),
      tmdbRequest("/movie/popular?language=en-US&page=1"),
      tmdbRequest("/movie/upcoming?language=en-US&page=1"),
    ]);

    renderMovies(trending, "trending");
    renderMovies(popular, "popular");
    renderMovies(upcoming, "upcoming");

    // Set an initial hero movie (first trending movie)
    if (trending && trending.length > 0) {
      updateHero(trending[0]);
    }
  } catch (error) {
    console.error(error);
    alert(
      "Something went wrong while loading movies. " +
        "Open the browser console for more details."
    );
  }
}
async function handleSearch() {
  const input = document.getElementById("search-input");
  const query = input.value.trim();

  const searchSection = document.getElementById("search-section");
  const searchLabel = document.getElementById("search-query-label");

  if (!query) {
    searchSection.style.display = "none";
    return;
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const results = await tmdbRequest(
      `/search/movie?language=en-US&query=${encodedQuery}&page=1&include_adult=false`
    );

    renderMovies(results, "search-results");
    searchLabel.textContent = `for "${query}"`;
    searchSection.style.display = "block";
  } catch (error) {
    console.error(error);
    alert("Could not perform search. Check the console for details.");
  }
}

function setupEvents() {
  const searchBtn = document.getElementById("search-btn");
  const searchInput = document.getElementById("search-input");

  searchBtn.addEventListener("click", handleSearch);

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupEvents();
  loadHomePage();
});

