import React, { createContext, useState, useEffect, useContext } from "react";
import { getApiBaseUrl } from "../services/apiConfig";

const GithubStarsContext = createContext<string>("24+");

export const GithubStarsProvider = ({ children }: { children: React.ReactNode }) => {
  const [stars, setStars] = useState<string>("24+");

  useEffect(() => {
    // Clean base URL to ensure /api/v1 is never duplicated
    const rawBase = (typeof getApiBaseUrl === "function" ? getApiBaseUrl() : "") || "https://gcrawlai.com/gc";
    const cleanBase = rawBase.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
    const starsUrl = `${cleanBase}/api/v1/github-stars`.replace(/\/api\/v1\/api\/v1/g, "/api/v1");

    fetch(starsUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const count = typeof data?.stars === "number" ? data.stars : (typeof data?.stargazers_count === "number" ? data.stargazers_count : null);
        if (typeof count === "number") {
          if (count >= 1000) {
            setStars((count / 1000).toFixed(1) + "K+");
          } else {
            setStars(`${count}+`);
          }
        }
      })
      .catch((err) => console.error("Error fetching github stars:", err));
  }, []);

  return (
    <GithubStarsContext.Provider value={stars}>
      {children}
    </GithubStarsContext.Provider>
  );
};

export const useGithubStars = () => useContext(GithubStarsContext);
