import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Cookies from "js-cookie";
import { ROUTE } from "../../routes/const";
import { FiSearch, FiFile, FiMenu, FiX, FiChevronDown, FiMessageCircle, FiUserCheck, FiUserPlus, FiCpu, FiCompass, FiLayers, FiPackage, FiMapPin, FiActivity } from "react-icons/fi";
import { FaBug } from "react-icons/fa6";
import { FiCamera } from "react-icons/fi";
import { FiShield, FiFileText, FiShuffle, FiBookOpen, FiCode } from "react-icons/fi";
import { LiaLinkSolid } from "react-icons/lia";
import { IoLogoGithub } from "react-icons/io";
import { useGithubStars } from "../../context/GithubStarsContext";
import { clearPlaygroundState } from "../../utils/playgroundStorage";
import { authStorage } from "../../utils/auth";
import GcrawlAILogo from "../../assets/GcrawlAILogo.png";

interface NavbarProps {
  activePage?: "product" | "home" | "playground" | "docs" | "pricing" | "blog" | "domain-checker" | "uule-generator" | "custom-request" | "extractors" | "use-cases" | "guide" | "compare";
}

export default function Navbar({ activePage }: NavbarProps) {
  const routerNavigate = useNavigate();
  const navigate = (to: string, options?: any) => {
    if (to === ROUTE.GOOGLE_PLACES || to === ROUTE.GOOGLE_PLACES_INTELLIGENCE) {
      routerNavigate("/", options);
      return;
    }
    if (to.startsWith("http://") || to.startsWith("https://")) {
      window.location.href = to;
      return;
    }
    window.location.href = `https://gcrawlai.com${to.startsWith("/") ? to : `/${to}`}`;
  };
  const [showProductsDropdown, setShowProductsDropdown] = useState(false);
  const [showUseDropdown, setShowUseDropdown] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!authStorage.getToken());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [mobileusecaseOpen, setMobileusecaseOpen] = useState(false);
  const stars = useGithubStars();

  const productsRef = useRef<HTMLDivElement>(null);
  const useCasesRef = useRef<HTMLDivElement>(null);
  const productsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const useTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleProductsEnter = () => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    setShowProductsDropdown(true);
  };

  const handleProductsLeave = () => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    productsTimeoutRef.current = setTimeout(() => {
      setShowProductsDropdown(false);
    }, 200);
  };

  const handleUseEnter = () => {
    if (useTimeoutRef.current) clearTimeout(useTimeoutRef.current);
    setShowUseDropdown(true);
  };

  const handleUseLeave = () => {
    if (useTimeoutRef.current) clearTimeout(useTimeoutRef.current);
    useTimeoutRef.current = setTimeout(() => {
      setShowUseDropdown(false);
    }, 200);
  };

  // Close dropdowns on outside click or escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (productsRef.current && !productsRef.current.contains(target)) {
        setShowProductsDropdown(false);
      }
      if (useCasesRef.current && !useCasesRef.current.contains(target)) {
        setShowUseDropdown(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProductsDropdown(false);
        setShowUseDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
      if (useTimeoutRef.current) clearTimeout(useTimeoutRef.current);
    };
  }, []);

  const handleLogout = () => {
    authStorage.clear();
    Cookies.remove("user_email");
    Cookies.remove("user_email", { path: "/" });
    Cookies.remove("token");
    Cookies.remove("token", { path: "/" });
    setIsLoggedIn(false);
    clearPlaygroundState();
    toast.success("Logged out successfully");
    navigate(ROUTE.LANDING);
  };

  const navLinkStyle = (pageKey?: string) =>
    `text-sm font-medium transition-colors cursor-pointer ${activePage === pageKey
      ? "text-[var(--primary)] font-semibold"
      : "text-[var(--text-secondary)] hover:text-[var(--primary)]"
    }`;

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[1000] px-4 sm:px-6 py-3.5 bg-[var(--navbar-bg)] backdrop-blur-md border-b border-[var(--border-navbar)] transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
            onClick={() => navigate(ROUTE.LANDING)}
          >
            <img src={GcrawlAILogo} alt="GcrawlAI" className="h-8 w-auto" />
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            <div
              ref={productsRef}
              className="relative py-2 nav-products-container"
              onMouseEnter={handleProductsEnter}
              onMouseLeave={handleProductsLeave}
            >
              <button
                className={`flex items-center gap-1.5 ${navLinkStyle("product")} ${showProductsDropdown ? "text-[var(--primary)] font-semibold" : ""
                  }`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowProductsDropdown((prev) => !prev);
                  setShowUseDropdown(false);
                }}
              >
                <span>Products</span>
                <FiChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${showProductsDropdown ? "rotate-180 text-[var(--primary)]" : ""
                    }`}
                />
              </button>

              {showProductsDropdown && (
                <div
                  className="absolute top-full left-0 pt-2 w-[590px] z-50 transition-opacity duration-150"
                  onMouseEnter={handleProductsEnter}
                  onMouseLeave={handleProductsLeave}
                >
                  {/* Invisible bridge over gap between button and menu */}
                  <div className="absolute -top-2 left-0 right-0 h-4 bg-transparent" />
                  <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-xl p-3 grid grid-cols-2 gap-2">
                    {/* Column 1 (Vertical 5 items) */}
                    <div className="flex flex-col gap-1">
                      {[
                        {
                          icon: <FiSearch className="text-[var(--primary)] text-base" />,
                          title: "Search",
                          desc: "Discover web content & details",
                          tab: "search",
                        },
                        {
                          icon: <FiFile className="text-emerald-500 text-base" />,
                          title: "Scrape",
                          desc: "Vibrant high-speed page scraper",
                          tab: "scrape",
                        },
                        {
                          icon: <LiaLinkSolid className="text-blue-500 text-base" />,
                          title: "Map",
                          desc: "Generate interactive sitemaps",
                          tab: "map",
                        },
                        {
                          icon: <FaBug className="text-rose-500 text-base" />,
                          title: "Crawl",
                          desc: "Automated stealth web crawling",
                          tab: "crawl",
                        },
                        {
                          icon: <FiLayers className="text-cyan-500 text-base" />,
                          title: "Batch",
                          desc: "Parallel high-volume batch scraping",
                          tab: "batch",
                        },
                        {
                          icon: <FiCamera className="text-purple-500 text-base" />,
                          title: "Screenshot",
                          desc: "Capture website screenshots",
                          tab: "screenshot",
                        },
                      ].map((item) => (
                        <div
                          key={item.tab}
                          onClick={() => {
                            navigate(`/${item.tab}`, { state: { tab: item.tab } });
                            setShowProductsDropdown(false);
                          }}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--pill-bg)] cursor-pointer transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border)] shrink-0">
                            {item.icon}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {item.title}
                            </span>
                            <span className="text-xs text-[var(--text-secondary)] font-normal">
                              {item.desc}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Column 2 (Vertical 5 items) */}
                    <div className="flex flex-col gap-1">
                      {[
                        {
                          icon: <FiLayers className="text-teal-500 text-base" />,
                          title: "Extractors",
                          desc: "Zero-code web data extractors",
                          tab: "extractors",
                          path: ROUTE.AUTO_ROBOTS,
                        },
                        {
                          icon: <FiPackage className="text-purple-600 text-base" />,
                          title: "Offline Bundle",
                          desc: "Download complete offline website archives",
                          tab: "offlinebundle",
                          path: ROUTE.OFFLINE_BUNDLE_PAGE,
                        },
                        {
                          icon: <FiActivity className="text-emerald-500 text-base" />,
                          title: "Monitor",
                          desc: "Track webpage and sitemap changes on schedule",
                          tab: "monitor",
                          path: ROUTE.CONSOLE_PAGE_MONITOR,
                          requiresAuth: true,
                        },
                        {
                          icon: <FiCompass className="text-sky-500 text-base" />,
                          title: "Flight Price Intelligence",
                          desc: "Real-time airline fare tracking & analytics",
                          tab: "flight-price-intelligence",
                          path: ROUTE.FLIGHT_PRICE_INTELLIGENCE,
                        },
                        {
                          icon: <FiMapPin className="text-emerald-500 text-base" />,
                          title: "Local Business Intelligence",
                          desc: "Programmatic Google Maps entity extraction",
                          tab: "google-places",
                          path: ROUTE.GOOGLE_PLACES,
                        },
                        // {
                        //   icon: <FiShield className="text-amber-500 text-base" />,
                        //   title: "Free Proxy List",
                        //   desc: "Live verified HTTP, SOCKS4 & SOCKS5 proxies",
                        //   tab: "free-proxy-list",
                        //   path: ROUTE.FREE_PROXY_LIST,
                        // },
                      ].map((item: any) => (
                        <div
                          key={item.tab}
                          onClick={() => {
                            if (item.path) {
                              if (item.requiresAuth && !authStorage.getToken()) {
                                navigate(`${ROUTE.LOGIN}?redirect=${encodeURIComponent(item.path)}`);
                              } else {
                                navigate(item.path, { state: { tab: item.tab === "offlinebundle" ? "offline-bundle" : item.tab } });
                              }
                            } else {
                              navigate(`/${item.tab}`, { state: { tab: item.tab } });
                            }
                            setShowProductsDropdown(false);
                          }}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--pill-bg)] cursor-pointer transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border)] shrink-0">
                            {item.icon}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {item.title}
                            </span>
                            <span className="text-xs text-[var(--text-secondary)] font-normal">
                              {item.desc}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate(ROUTE.PLAYGROUND)}
              className={navLinkStyle("playground")}
              type="button"
            >
              Playground
            </button>
            <button
              onClick={() => navigate(ROUTE.AUTO_ROBOTS)}
              className={navLinkStyle("extractors")}
              type="button"
            >
              Extractors
            </button>
            <button
              onClick={() => navigate(ROUTE.DOCS)}
              className={navLinkStyle("docs")}
              type="button"
            >
              Docs
            </button>
            <button
              onClick={() => navigate(ROUTE.PRICING)}
              className={navLinkStyle("pricing")}
              type="button"
            >
              Pricing
            </button>
            <a
              href="https://blog.gcrawlai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={navLinkStyle("blog")}
            >
              Blog
            </a>
            {/* Guide Dropdown */}
            {/* <div
              className="relative py-2"
              onMouseEnter={() => setShowGuideDropdown(true)}
              onMouseLeave={() => setShowGuideDropdown(false)}
            >
              <button
                className={`flex items-center gap-1.5 ${navLinkStyle("guide")}`}
                type="button"
              >
                <span>Guide</span>
                <FiChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${showGuideDropdown ? "rotate-180 text-[var(--primary)]" : ""
                    }`}
                />
              </button>

              {showGuideDropdown && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-80 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-xl p-2 flex flex-col gap-1 z-50 animate-fade-in">
                  {[
                    {
                      icon: <FiShield className="text-orange-500 text-base" />,
                      title: "Bypass Anti-Bot Guide",
                      desc: "Guide to bypassing anti-bot protections",
                      tab: "bypass-anti-bot-guide",
                      path: "/guide/bypass-anti-bot-guide",
                    },
                    {
                      icon: <FiFileText className="text-[var(--primary)] text-base" />,
                      title: "Documentation",
                      desc: "Full API and product documentation",
                      tab: "documentation",
                      path: "/guide/documentation",
                    },
                    {
                      icon: <FiShuffle className="text-blue-500 text-base" />,
                      title: "Scraping vs Crawling",
                      desc: "Understand the key differences",
                      tab: "scraping-vs-crawling",
                      path: "/guide/scraping-vs-crawling",
                    },
                    {
                      icon: <FiCpu className="text-emerald-500 text-base" />,
                      title: "Web Scraping for RAG",
                      desc: "Feed clean data into your RAG pipeline",
                      tab: "scraping-for-rag",
                      path: "/guide/web-scraping-for-rag",
                    },
                    {
                      icon: <FiBookOpen className="text-rose-500 text-base" />,
                      title: "Web Scraping Glossary",
                      desc: "Key terms explained simply",
                      tab: "scraping-glossary",
                      path: "/guide/web-scraping-glossary",
                    },
                    {
                      icon: <FiCode className="text-purple-500 text-base" />,
                      title: "Web Scraping with Python",
                      desc: "Step-by-step Python scraping guide",
                      tab: "scraping-with-python",
                      path: "/guide/web-scraping-with-python",
                    },
                  ].map((item) => (
                    <div
                      key={item.tab}
                      onClick={() => {
                        navigate(item.path);
                        setShowGuideDropdown(false);
                      }}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--pill-bg)] cursor-pointer transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border)] shrink-0">
                        {item.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)] font-normal">
                          {item.desc}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div> */}

            {/* Use Cases Dropdown */}
            <div
              ref={useCasesRef}
              className="relative py-2 nav-usecases-container"
              onMouseEnter={handleUseEnter}
              onMouseLeave={handleUseLeave}
            >
              <button
                className={`flex items-center gap-1.5 ${navLinkStyle("use-cases")} ${showUseDropdown ? "text-[var(--primary)] font-semibold" : ""
                  }`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUseDropdown((prev) => !prev);
                  setShowProductsDropdown(false);
                }}
              >
                <span>Use Cases</span>
                <FiChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${showUseDropdown ? "rotate-180 text-[var(--primary)]" : ""
                    }`}
                />
              </button>

              {showUseDropdown && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-80 z-50 transition-opacity duration-150"
                  onMouseEnter={handleUseEnter}
                  onMouseLeave={handleUseLeave}
                >
                  {/* Invisible bridge over gap between button and menu */}
                  <div className="absolute -top-2 left-0 right-0 h-4 bg-transparent" />
                  <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-xl p-2 flex flex-col gap-1">
                    {[
                      {
                        icon: <FiCpu className="text-[var(--primary)] text-base" />,
                        title: "AI Training",
                        desc: "Train your AI on scraped data",
                        tab: "ai-training",
                        path: "/usecase/ai-training",
                      },
                      {
                        icon: <FiSearch className="text-emerald-500 text-base" />,
                        title: "Deep Research",
                        desc: "Extract actionable insights",
                        tab: "deep-research",
                        path: "/usecase/deep-research",
                      },
                      {
                        icon: <FiUserPlus className="text-blue-500 text-base" />,
                        title: "Lead Enrichment",
                        desc: "Enrich lead data with external data",
                        tab: "lead-enrichment",
                        path: "/usecase/lead-enrichment",
                      },
                      {
                        icon: <FiUserCheck className="text-rose-500 text-base" />,
                        title: "Onboarding",
                        desc: "Guide for getting started",
                        tab: "onboarding",
                        path: "/usecase/onboarding",
                      },
                      {
                        icon: <FiMessageCircle className="text-purple-500 text-base" />,
                        title: "SmarterAI Chat",
                        desc: "Ask questions about scraped data",
                        tab: "smarterai-chat",
                        path: "/usecase/smarterai-chat",
                      },
                    ].map((item) => (
                      <div
                        key={item.tab}
                        onClick={() => {
                          navigate(item.path);
                          setShowUseDropdown(false);
                        }}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--pill-bg)] cursor-pointer transition-colors"
                      >
                        <div className="p-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border)] shrink-0">
                          {item.icon}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                          <span className="text-xs text-[var(--text-secondary)] font-normal">
                            {item.desc}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Custom Request (Last Position) */}
            <button
              onClick={() => navigate(ROUTE.CUSTOM_REQUEST)}
              className={navLinkStyle("custom-request")}
              type="button"
            >
              Custom Request
            </button>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.open("https://github.com/GramosoftAI/GcrawlAI", "_blank")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all shadow-sm active:scale-95"
              type="button"
            >
              <IoLogoGithub className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>{stars}</span>
            </button>

            {isLoggedIn ? (
              <>
                <button
                  onClick={handleLogout}
                  className="hidden sm:inline-block text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors px-2 py-1"
                  type="button"
                >
                  Logout
                </button>
                <button
                  onClick={() => navigate(ROUTE.DASHBOARD || "/dashboard")}
                  className="hidden sm:inline-block bg-[var(--primary)] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all !text-white"
                  type="button"
                >
                  Console
                </button>
              </>
            ) : (
              <>
                {/* <button
                  onClick={() => {
                    try {
                      sessionStorage.setItem("gcrawl_landing_playground_mode", "general");
                    } catch (e) { }
                    const currentPath = window.location.pathname + window.location.search;
                    navigate(`${ROUTE.LOGIN || "/auth/login"}?redirect=${encodeURIComponent(currentPath)}`);
                  }}
                  className="hidden sm:inline-block text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors px-2 py-1"
                  type="button"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    try {
                      sessionStorage.setItem("gcrawl_landing_playground_mode", "general");
                    } catch (e) { }
                    const currentPath = window.location.pathname + window.location.search;
                    navigate(`${ROUTE.SIGNUP || "/auth/signup"}?redirect=${encodeURIComponent(currentPath)}`);
                  }}
                  className="hidden sm:inline-block bg-[var(--primary)] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all"
                  type="button"
                >
                  Sign Up
                </button> */}
              </>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-lg transition-colors"
              aria-label="Toggle menu"
              type="button"
            >
              {isMobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[1001] lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-[var(--bg-card)] border-l border-[var(--border)] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-slide-up z-[1002]">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-6 border-b border-[var(--border)] mb-4">
                <img
                  src={GcrawlAILogo}
                  alt="GcrawlAI"
                  className="h-8 w-auto cursor-pointer"
                  onClick={() => {
                    navigate(ROUTE.LANDING);
                    setIsMobileMenuOpen(false);
                  }}
                />
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg"
                  aria-label="Close menu"
                  type="button"
                >
                  <FiX size={22} />
                </button>
              </div>

              {/* Navigation Items */}
              <div className="flex flex-col gap-2">
                {/* Products Collapsible */}
                <div>
                  <button
                    onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-xl transition-colors"
                    type="button"
                  >
                    <span>Products</span>
                    <FiChevronDown
                      className={`transition-transform duration-200 ${mobileProductsOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {mobileProductsOpen && (
                    <div className="pl-4 py-1 flex flex-col gap-1">
                      {[
                        { icon: <FiSearch className="text-[var(--primary)]" />, label: "Search", tab: "search" },
                        { icon: <FiFile className="text-emerald-500" />, label: "Scrape", tab: "scrape" },
                        { icon: <LiaLinkSolid className="text-blue-500" />, label: "Map", tab: "map" },
                        { icon: <FaBug className="text-rose-500" />, label: "Crawl", tab: "crawl" },
                        { icon: <FiLayers className="text-cyan-500" />, label: "Batch", tab: "batch" },
                        { icon: <FiCamera className="text-purple-500" />, label: "Screenshot", tab: "screenshot" },
                        { icon: <FiLayers className="text-teal-500" />, label: "Extractors", tab: "extractors", path: ROUTE.AUTO_ROBOTS },
                        { icon: <FiPackage className="text-purple-600" />, label: "Offline Bundle", tab: "offlinebundle", path: ROUTE.OFFLINE_BUNDLE_PAGE },
                        { icon: <FiActivity className="text-emerald-500" />, label: "Monitor", tab: "monitor", path: ROUTE.CONSOLE_PAGE_MONITOR, requiresAuth: true },

                        { icon: <FiCompass className="text-sky-500" />, label: "Flight Price Intelligence", tab: "flight-price-intelligence", path: ROUTE.FLIGHT_PRICE_INTELLIGENCE },
                        { icon: <FiMapPin className="text-emerald-500" />, label: "Local Business Intelligence", tab: "google-places", path: ROUTE.GOOGLE_PLACES },
                        { icon: <FiShield className="text-amber-500" />, label: "Free Proxy List", tab: "free-proxy-list", path: ROUTE.FREE_PROXY_LIST },
                      ].map(({ icon, label, tab, path, requiresAuth }: any) => (
                        <div
                          key={tab}
                          onClick={() => {
                            if (path) {
                              if (requiresAuth && !authStorage.getToken()) {
                                navigate(`${ROUTE.LOGIN}?redirect=${encodeURIComponent(path)}`);
                              } else {
                                navigate(path, { state: { tab: tab === "offlinebundle" ? "offline-bundle" : tab } });
                              }
                            } else {
                              navigate(`/${tab}`, { state: { tab } });
                            }
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-2.5 py-2 px-3 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--pill-bg)] rounded-lg cursor-pointer transition-colors"
                        >
                          {icon}
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => setMobileGuideOpen(!mobileGuideOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-xl transition-colors"
                    type="button"
                  >
                    <span>Guide</span>
                    <FiChevronDown
                      className={`transition-transform duration-200 ${mobileGuideOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {mobileGuideOpen && (
                    <div className="pl-4 py-1 flex flex-col gap-1">
                      {[
                        {
                          icon: <FiShield className="text-orange-500 text-base" />,
                          title: "Bypass Anti-Bot Guide",
                          desc: "Guide to bypassing anti-bot protections",
                          tab: "bypass-anti-bot-guide",
                          path: "/guide/bypass-anti-bot-guide",
                        },
                        {
                          icon: <FiFileText className="text-[var(--primary)] text-base" />,
                          title: "Documentation",
                          desc: "Full API and product documentation",
                          tab: "documentation",
                          path: "/guide/documentation",
                        },
                        {
                          icon: <FiShuffle className="text-blue-500 text-base" />,
                          title: "Scraping vs Crawling",
                          desc: "Understand the key differences",
                          tab: "scraping-vs-crawling",
                          path: "/guide/scraping-vs-crawling",
                        },
                        {
                          icon: <FiCpu className="text-emerald-500 text-base" />,
                          title: "Web Scraping for RAG",
                          desc: "Feed clean data into your RAG pipeline",
                          tab: "scraping-for-rag",
                          path: "/guide/web-scraping-for-rag",
                        },
                        {
                          icon: <FiBookOpen className="text-rose-500 text-base" />,
                          title: "Web Scraping Glossary",
                          desc: "Key terms explained simply",
                          tab: "scraping-glossary",
                          path: "/guide/web-scraping-glossary",
                        },
                        {
                          icon: <FiCode className="text-purple-500 text-base" />,
                          title: "Web Scraping with Python",
                          desc: "Step-by-step Python scraping guide",
                          tab: "scraping-with-python",
                          path: "/guide/web-scraping-with-python",
                        },
                      ].map((item) => (
                        <div
                          key={item.tab}
                          onClick={() => {
                            navigate(item.path);
                            setMobileGuideOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-2.5 py-2 px-3 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--pill-bg)] rounded-lg cursor-pointer transition-colors"
                        >
                          {item.icon}
                          <span>{item.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Use Case Collapsible */}
                <div>
                  <button
                    onClick={() => setMobileusecaseOpen(!mobileusecaseOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-xl transition-colors"
                    type="button"
                  >
                    <span>Use Cases</span>
                    <FiChevronDown
                      className={`transition-transform duration-200 ${mobileusecaseOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {mobileusecaseOpen && (
                    <div className="pl-4 py-1 flex flex-col gap-1">
                      {[
                        {
                          icon: <FiCpu className="text-[var(--primary)]" />,
                          title: "AI Training",
                          tab: "ai-training",
                          path: "/usecase/ai-training",
                        },
                        {
                          icon: <FiSearch className="text-emerald-500" />,
                          title: "Deep Research",
                          tab: "deep-research",
                          path: "/usecase/deep-research",
                        },
                        {
                          icon: <FiUserPlus className="text-blue-500" />,
                          title: "Lead Enrichment",
                          tab: "lead-enrichment",
                          path: "/usecase/lead-enrichment",
                        },
                        {
                          icon: <FiUserCheck className="text-rose-500" />,
                          title: "Onboarding",
                          tab: "onboarding",
                          path: "/usecase/onboarding",
                        },
                        {
                          icon: <FiMessageCircle className="text-purple-500" />,
                          title: "Smarter AI Chat",
                          tab: "smaterai-chat",
                          path: "/usecase/smarterai-chat",
                        },
                        {
                          icon: <FiCompass className="text-sky-500" />,
                          title: "Flight Price Intelligence",
                          tab: "flight-price-intelligence",
                          path: ROUTE.FLIGHT_PRICE_INTELLIGENCE,
                        },
                      ].map((item) => (
                        <div
                          key={item.tab}
                          onClick={() => {
                            navigate(item.path);
                            setMobileusecaseOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-2.5 py-2 px-3 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--pill-bg)] rounded-lg cursor-pointer transition-colors"
                        >
                          {item.icon}
                          <span>{item.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Resources Collapsible */}
                <div>
                  <button
                    onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-xl transition-colors"
                    type="button"
                  >
                    <span>Resources</span>
                    <FiChevronDown
                      className={`transition-transform duration-200 ${mobileResourcesOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {mobileResourcesOpen && (
                    <div className="pl-4 py-1 flex flex-col gap-1">
                      <div
                        onClick={() => {
                          navigate(ROUTE.DOCS);
                          setIsMobileMenuOpen(false);
                        }}
                        className="py-2 px-3 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--pill-bg)] rounded-lg cursor-pointer"
                      >
                        Documentation
                      </div>
                      <div
                        onClick={() => {
                          window.open("https://blog.gcrawlai.com/", "_blank");
                        }}
                        className="py-2 px-3 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--pill-bg)] rounded-lg cursor-pointer"
                      >
                        Blog
                      </div>
                    </div>
                  )}
                </div>

                {/* Standard Links */}
                {[
                  { label: "Extractors", action: () => navigate(ROUTE.AUTO_ROBOTS) },
                  { label: "Pricing", action: () => navigate(ROUTE.PRICING) },
                  { label: "Docs", action: () => navigate(ROUTE.DOCS) },
                  { label: "Playground", action: () => navigate(ROUTE.PLAYGROUND) },
                  { label: "Custom Request", action: () => navigate(ROUTE.CUSTOM_REQUEST) },
                ].map(({ label, action, badge }: any) => (
                  <button
                    key={label}
                    onClick={() => {
                      action();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--pill-bg)] rounded-xl transition-colors text-left"
                    type="button"
                  >
                    <span>{label}</span>
                    {badge && (
                      <span className="text-[10px] font-bold text-white bg-[var(--primary)] rounded-full px-2 py-0.5">
                        {badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-[var(--border)] flex flex-col gap-2.5">
              {isLoggedIn ? (
                <>
                  <button
                    onClick={() => {
                      navigate(ROUTE.DASHBOARD || "/dashboard");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl border border-[var(--border)] font-semibold text-sm text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors"
                    type="button"
                  >
                    Console
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-rose-500/10 text-rose-600 font-semibold text-sm hover:bg-rose-500/20 transition-colors"
                    type="button"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      try {
                        sessionStorage.setItem("gcrawl_landing_playground_mode", "general");
                      } catch (e) { }
                      const currentPath = window.location.pathname + window.location.search;
                      navigate(`${ROUTE.LOGIN || "/auth/login"}?redirect=${encodeURIComponent(currentPath)}`);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl border border-[var(--border)] font-semibold text-sm text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors"
                    type="button"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      try {
                        sessionStorage.setItem("gcrawl_landing_playground_mode", "general");
                      } catch (e) { }
                      const currentPath = window.location.pathname + window.location.search;
                      navigate(`${ROUTE.SIGNUP || "/auth/signup"}?redirect=${encodeURIComponent(currentPath)}`);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
                    type="button"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
